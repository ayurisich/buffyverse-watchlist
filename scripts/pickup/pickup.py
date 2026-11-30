#!/usr/bin/env python3
"""Autonomous issue pickup for ayurisich/buffyverse-watchlist (Claude Code loop).

Claude analogue of sparkreel/kpi's scripts/cron/kpi_pickup.py. One tick:

  1. free slots = cap - (open issues at `phase:development`)
  2. candidates = open `ready-for-dev` issues without `blocked`, oldest first,
     dropping any whose native GitHub `Blocked by` target is not yet
     `phase:in-production`
  3. for each candidate (up to free slots): claim it (ready-for-dev ->
     phase:development), create a worktree off fresh origin/main, and launch a
     detached headless `claude -p` session seeded from .claude/prompts/implement.md

Run by launchd every 600 s (scripts/pickup/install-launchd.sh). Stdlib only.
Only network calls are `gh` (GitHub) and `git fetch`; nothing personal is sent.

Cap: env BUFFY_PICKUP_CAP (int, default 1, clamped to 1..3).
Env: GH_BIN, GIT_BIN, CLAUDE_BIN override binary lookup; BUFFY_PICKUP_STATE_DIR
overrides ~/.local/state/buffyverse-pickup;
BUFFY_TOKEN_FILE overrides ~/.config/buffyverse-pickup/oauth-token (from `claude setup-token`,
chmod 600; passed to sessions as CLAUDE_CODE_OAUTH_TOKEN); BUFFY_CLAUDE_ARGS adds extra flags
for claude (shell-split); BUFFY_PICKUP_DRY_RUN=1 prints what would be claimed.

State (first-seen-in-dev time, session pid, one-shot notices) lives in
<state dir>/state.json; session logs in <state dir>/logs/issue-<N>.log.
A session that dies without clearing the label leaves its slot held (fail-safe);
this script notifies once. A launch failure after claiming reverts the claim.
"""
import datetime
import glob
import json
import os
import shlex
import shutil
import subprocess
import sys
import tempfile

REPO = "ayurisich/buffyverse-watchlist"
REPO_PATH = os.path.realpath(os.path.join(os.path.dirname(__file__), "..", ".."))
PROMPT_TEMPLATE = os.path.join(REPO_PATH, ".claude", "prompts", "implement.md")
DEFAULT_CAP = 1
MAX_CAP = 3
STUCK_AFTER_S = 3 * 3600
BLOCKER_RESOLVED_LABEL = "phase:in-production"


def _warn(msg):
    print(f"WARN pickup: {msg}", flush=True)


def parse_cap(value):
    try:
        n = int(str(value or "").strip())
    except ValueError:
        return DEFAULT_CAP
    return DEFAULT_CAP if n < 1 else min(n, MAX_CAP)


def slugify(title):
    keep = "".join(c.lower() if c.isalnum() else "-" for c in title)
    while "--" in keep:
        keep = keep.replace("--", "-")
    return keep.strip("-")[:40] or "issue"


def render_prompt(template, **kv):
    for k, v in kv.items():
        template = template.replace("{{" + k + "}}", str(v))
    return template


def _resolve(env_name, name, extra):
    env = os.environ.get(env_name)
    if env and os.path.isfile(env) and os.access(env, os.X_OK):
        return env
    found = shutil.which(name)
    if found:
        return found
    for c in extra:
        if os.path.isfile(c) and os.access(c, os.X_OK):
            return c
    raise RuntimeError(f"could not find '{name}'; set {env_name} to its absolute path")


def _bins():
    home = os.path.expanduser("~")
    return (
        _resolve("GH_BIN", "gh", ["/opt/homebrew/bin/gh", "/usr/local/bin/gh"]),
        _resolve("GIT_BIN", "git", ["/opt/homebrew/bin/git", "/usr/bin/git"]),
        _resolve("CLAUDE_BIN", "claude", [f"{home}/.local/bin/claude", "/opt/homebrew/bin/claude",
                                          "/usr/local/bin/claude"]),
    )


# ---- state ------------------------------------------------------------------

def state_dir():
    return os.environ.get("BUFFY_PICKUP_STATE_DIR") or os.path.expanduser(
        "~/.local/state/buffyverse-pickup")


def load_state():
    base = {"dev_since": {}, "sessions": {}, "notified": []}
    try:
        with open(os.path.join(state_dir(), "state.json")) as fh:
            data = json.load(fh)
        if isinstance(data, dict):
            base.update(data)
    except FileNotFoundError:
        pass
    except (OSError, ValueError) as e:
        _warn(f"state unreadable ({e}); resetting")
    return base


def save_state(state):
    d = state_dir()
    try:
        os.makedirs(d, exist_ok=True)
        fd, tmp = tempfile.mkstemp(dir=d, prefix=".state.")
        with os.fdopen(fd, "w") as fh:
            json.dump(state, fh)
        os.replace(tmp, os.path.join(d, "state.json"))
    except (OSError, TypeError, ValueError) as e:
        _warn(f"could not save state: {e}")


def notify(msg):
    """Print and raise a local macOS notification (no network)."""
    print(msg, flush=True)
    try:
        script = f'display notification {json.dumps(msg[:200])} with title "buffyverse pickup"'
        subprocess.run(["osascript", "-e", script], capture_output=True, timeout=10)
    except (OSError, subprocess.SubprocessError):
        pass


# ---- github / git -----------------------------------------------------------

class Tools:
    def __init__(self):
        self.gh, self.git, self.claude = _bins()

    def run(self, argv, cwd=None, timeout=120):
        out = subprocess.run(argv, cwd=cwd, capture_output=True, text=True, timeout=timeout)
        if out.returncode != 0:
            raise RuntimeError(f"{' '.join(argv[:3])} failed: {out.stderr.strip() or out.stdout.strip()}")
        return out.stdout.strip()

    def issues(self, *args):
        out = self.run([self.gh, "issue", "list", "--repo", REPO, "--state", "open", "--json",
                        "number,title,labels,url", "--limit", "100", *args], timeout=60)
        return json.loads(out or "[]")

    def edit_labels(self, num, add=(), remove=()):
        argv = [self.gh, "issue", "edit", str(num), "--repo", REPO]
        for r in remove:
            argv += ["--remove-label", r]
        for a in add:
            argv += ["--add-label", a]
        self.run(argv, timeout=60)

    def git_(self, *args):
        return self.run([self.git, *args], cwd=REPO_PATH)

    def blocked_by(self, num):
        query = ("query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){issue(number:$n)"
                 "{blockedBy(first:50){nodes{number state labels(first:50){nodes{name}}}}}}}")
        owner, repo = REPO.split("/")
        out = subprocess.run([self.gh, "api", "graphql", "-f", f"query={query}", "-F", f"o={owner}",
                              "-F", f"r={repo}", "-F", f"n={num}"], capture_output=True, text=True, timeout=60)
        try:
            data = json.loads(out.stdout or "{}")
        except ValueError:
            data = {}
        issue = ((data.get("data") or {}).get("repository") or {}).get("issue")
        if issue is None:
            errs = data.get("errors") or []
            if errs and all(e.get("type") == "NOT_FOUND" for e in errs):
                return []
            raise RuntimeError(f"graphql failed for #{num}: {out.stderr.strip() or out.stdout.strip()}")
        nodes = (issue.get("blockedBy") or {}).get("nodes") or []
        return [{"number": n["number"],
                 "labels": {l["name"] for l in (n.get("labels") or {}).get("nodes") or []}} for n in nodes]

    def pickable(self, num):
        return all(BLOCKER_RESOLVED_LABEL in b["labels"] for b in self.blocked_by(num))


def worktree_path(num, slug):
    return os.path.join(os.path.dirname(REPO_PATH), f"buffyverse-watchlist-wt-issue-{num}-{slug}")


def branch_exists(t, branch):
    return subprocess.run([t.git, "rev-parse", "--verify", "--quiet", f"refs/heads/{branch}"],
                          cwd=REPO_PATH, capture_output=True).returncode == 0


def reap_stale_branch(t, branch):
    """Delete a leftover local branch only if it holds no unmerged work and no remote copy."""
    if not branch_exists(t, branch):
        return
    ahead = t.git_("rev-list", "--count", f"origin/main..{branch}")
    remote = t.git_("ls-remote", "--heads", "origin", branch)
    if ahead not in ("", "0") or remote:
        raise RuntimeError(f"refusing to reap stale branch '{branch}' (unmerged commits or remote copy "
                           "exist); resolve by hand before this issue can be re-claimed")
    t.git_("branch", "-D", branch)


def create_worktree(t, num, slug, branch):
    t.git_("fetch", "origin", "main")
    path = worktree_path(num, slug)
    if os.path.exists(path):
        try:
            t.git_("worktree", "remove", "--force", path)
        except RuntimeError:
            pass
    try:
        t.git_("worktree", "prune")
    except RuntimeError:
        pass
    reap_stale_branch(t, branch)
    t.git_("worktree", "add", "-b", branch, path, "origin/main")
    return path


def remove_worktree(t, num, slug, branch):
    path = worktree_path(num, slug)
    try:
        t.git_("worktree", "remove", "--force", path)
    except RuntimeError:
        pass
    try:
        t.git_("branch", "-D", branch)
    except RuntimeError:
        pass
    return not os.path.exists(path)


def _node_dir():
    """Directory of the node binary (PATH first, else the newest nvm install), or None."""
    found = shutil.which("node")
    if found:
        return os.path.dirname(found)
    cands = sorted(glob.glob(os.path.expanduser("~/.nvm/versions/node/*/bin/node")),
                   key=lambda p: [int(x) if x.isdigit() else 0 for x in
                                  p.split("/versions/node/")[1].split("/")[0].lstrip("v").split(".")])
    return os.path.dirname(cands[-1]) if cands else None


def token_file():
    return os.environ.get("BUFFY_TOKEN_FILE") or os.path.expanduser(
        "~/.config/buffyverse-pickup/oauth-token")


def session_env(t):
    """Environment for a launched session: tool dirs (incl. node) on PATH, and the
    unattended auth token from `claude setup-token` when its file exists."""
    env = dict(os.environ)
    dirs = [os.path.dirname(t.gh), os.path.dirname(t.git), os.path.dirname(t.claude),
            _node_dir(), "/opt/homebrew/bin", "/usr/local/bin", env.get("PATH", "")]
    env["PATH"] = os.pathsep.join(d for d in dirs if d)
    # Impeccable (design skill): no telemetry, no update-check calls from sessions.
    env["IMPECCABLE_NO_TELEMETRY"] = "1"
    env["IMPECCABLE_NO_UPDATE_CHECK"] = "1"
    env["DO_NOT_TRACK"] = "1"
    try:
        with open(token_file()) as fh:
            token = fh.read().strip()
        if token:
            env["CLAUDE_CODE_OAUTH_TOKEN"] = token
    except OSError:
        pass
    return env


def launch_session(t, num, title, slug, branch, worktree):
    with open(PROMPT_TEMPLATE) as fh:
        prompt = render_prompt(fh.read(), REPO=REPO, NUM=num, TITLE=title, SLUG=slug, BRANCH=branch,
                               WORKTREE=worktree, REPO_PATH=REPO_PATH)
    logs = os.path.join(state_dir(), "logs")
    os.makedirs(logs, exist_ok=True)
    log = open(os.path.join(logs, f"issue-{num}.log"), "ab")
    argv = [t.claude, "-p", prompt, "--permission-mode", "acceptEdits",
            *shlex.split(os.environ.get("BUFFY_CLAUDE_ARGS", ""))]
    env = session_env(t)
    proc = subprocess.Popen(argv, cwd=worktree, stdin=subprocess.DEVNULL, stdout=log, stderr=log,
                            env=env, start_new_session=True)
    return proc.pid


# ---- tick -------------------------------------------------------------------

def _now():
    return datetime.datetime.now(datetime.timezone.utc)


def _alive(pid):
    try:
        os.kill(int(pid), 0)
        return True
    except (ProcessLookupError, ValueError, TypeError):
        return False
    except PermissionError:
        return True


def check_slots(state, in_dev, now):
    """Notify once per issue when its slot looks stuck (> 3 h) or its session died."""
    nums = {str(i["number"]) for i in in_dev}
    state["dev_since"] = {k: v for k, v in state["dev_since"].items() if k in nums}
    state["sessions"] = {k: v for k, v in state["sessions"].items() if k in nums}
    state["notified"] = [n for n in state["notified"] if n.split(":")[0] in nums]
    for n in sorted(nums, key=int):
        state["dev_since"].setdefault(n, now.isoformat())
        pid = state["sessions"].get(n)
        if pid and not _alive(pid) and f"{n}:dead" not in state["notified"]:
            notify(f"SESSION DIED #{n}: still at phase:development. Check "
                   f"{state_dir()}/logs/issue-{n}.log, then clear the label and remove its worktree.")
            state["notified"].append(f"{n}:dead")
        try:
            started = datetime.datetime.fromisoformat(state["dev_since"][n])
        except ValueError:
            state["dev_since"][n] = now.isoformat()
            continue
        if (now - started).total_seconds() > STUCK_AFTER_S and f"{n}:stuck" not in state["notified"]:
            notify(f"SLOT STUCK #{n} since {started:%Y-%m-%d %H:%M UTC}: session may be stuck.")
            state["notified"].append(f"{n}:stuck")


def tick(t=None):
    t = t or Tools()
    cap = parse_cap(os.environ.get("BUFFY_PICKUP_CAP"))
    dry = os.environ.get("BUFFY_PICKUP_DRY_RUN") == "1"
    state = load_state()
    in_dev = t.issues("--label", "phase:development")
    check_slots(state, in_dev, _now())
    free = cap - len(in_dev)
    if free <= 0:
        save_state(state)
        print(f"no free slots ({len(in_dev)}/{cap} in development)")
        return 0
    cands = sorted(t.issues("--label", "ready-for-dev", "--search", "-label:blocked"),
                   key=lambda i: i["number"])
    cands = [i for i in cands if t.pickable(i["number"])]
    launched = 0
    for issue in cands[:free]:
        num, title = issue["number"], issue["title"]
        slug, branch = slugify(title), f"issue-{num}-{slugify(title)}"
        if dry:
            print(f"DRY RUN: would claim #{num} {title!r} -> {worktree_path(num, slug)}")
            continue
        t.edit_labels(num, add=["phase:development"], remove=["ready-for-dev"])
        worktree, step = None, "worktree"
        try:
            worktree = create_worktree(t, num, slug, branch)
            step = "launch"
            pid = launch_session(t, num, title, slug, branch, worktree)
        except Exception as e:  # noqa: BLE001
            removed = remove_worktree(t, num, slug, branch) if worktree else True
            note = "worktree removed" if removed else f"worktree NOT removed: {worktree_path(num, slug)}"
            try:
                t.edit_labels(num, add=["ready-for-dev"], remove=["phase:development"])
                msg = f"LAUNCH FAILED #{num} at {step}: {e}; claim reverted, {note}"
            except Exception as re_err:  # noqa: BLE001
                msg = f"LAUNCH FAILED #{num} at {step}: {e}; claim NOT reverted ({re_err}); {note}"
            save_state(state)
            notify(msg)
            return 1
        state["sessions"][str(num)] = pid
        state["dev_since"][str(num)] = _now().isoformat()
        launched += 1
        notify(f"claimed #{num} \"{title}\" (pid {pid}) {issue['url']}")
    save_state(state)
    print(f"launched {launched}; {len(in_dev) + launched}/{cap} in development")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(tick())
    except Exception as exc:  # noqa: BLE001
        notify(f"PICKUP ERROR: {exc}")
        sys.exit(1)
