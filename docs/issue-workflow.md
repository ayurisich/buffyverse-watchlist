# Issue-driven workflow (ayurisich/buffyverse-watchlist)

GitHub issues are the source of truth for all work in this repo. Planning
documents (requirements, design, tasks) live **on the issue** as comments, not
in the repo.

## Required path for every change (no exceptions)

1. **Open an issue.** Every change starts as an issue.
2. **Open a PR** from branch `issue-<N>-<slug>` whose body contains `Closes #N`.
3. **Post a self-certification PR review** on the PR (format below), *after* the
   last commit is pushed and CI is green.
4. **Merge** with squash-and-merge. Code reaches `main` only this way; never push
   to `main` directly (branch protection enforces it, including for admins).

The `PR Gate` check fails until (2) and (3) are satisfied, and is required for
merge. The only commit made without this path is the repo bootstrap commit.

## Self-certification (PR review)

Posted as a PR review with `gh pr review <PR> --comment --body-file <file>` by the PR author (GitHub does not allow approving your own PR, so the state is COMMENTED). A plain PR or issue comment does not count. The first
line must be exactly `## Self-certification`. It must be newer than the PR's
last commit (a later push invalidates it; re-certify). Body:

```
## Self-certification
- Issue: #N
- Head commit: <short sha>
- CI: green on <short sha> (check names)
- Verified: <tests/build/manual checks actually run>
- Acceptance criteria: <each criterion from the issue -> met / evidence>
- Review comments: none open / all addressed
- Verdict: ready to merge
```

Only certify what you actually verified. If something is not met, do not
certify: fix it or block gracefully.

## Phases and labels

One `phase:*` label at a time:

| Label                 | Meaning                                              |
|-----------------------|------------------------------------------------------|
| `phase:requirements`  | Gather requirements, define what is out of scope.    |
| `phase:design`        | Design and decisions.                                |
| `phase:tasking`       | Ordered task list.                                   |
| `phase:development`   | Claimed by an implementation session.                |
| `phase:in-production` | Merged to `main`.                                    |

Gates: `ready-for-dev` (planning approved, available for pickup; removed on
claim), `blocked` (a human decision is needed; excluded from pickup).
Kind, one per issue: `kind:feature`, `kind:bug`, `kind:chore`.

## Planning sessions (interactive)

Run `/plan` in Claude Code (see `.claude/commands/plan.md`). A planning session
creates issues and takes each through requirements -> design -> tasking, posting
each phase as a comment and advancing the `phase:*` label only on the user's
approval. When tasking is approved it adds `ready-for-dev`. Planning sessions
never write code or open PRs.

## Implementation sessions (hands-off)

`scripts/pickup/pickup.py` runs every 10 minutes (launchd, see
`scripts/pickup/install-launchd.sh`). Each tick it:

1. counts issues at `phase:development`; free slots = cap - count (cap default 1,
   max 3, env `BUFFY_PICKUP_CAP`);
2. takes `ready-for-dev` issues without `blocked`, oldest first, skipping any with
   a native GitHub `Blocked by` target that is not yet `phase:in-production`;
3. claims each (swap `ready-for-dev` -> `phase:development`), creates a worktree
   `../buffyverse-watchlist-wt-issue-<N>-<slug>` off fresh `origin/main` on branch
   `issue-<N>-<slug>`, and launches a headless `claude -p` session seeded from
   `.claude/prompts/implement.md`.

The session implements the tasks from the issue comments, opens the PR, fixes CI,
posts the self-certification, waits for `PR Gate` green, squash-merges, sets
`phase:in-production`, and removes its worktree. It never asks questions: if it
cannot decide, it **blocks gracefully** (adds `blocked`, comments what decision is
needed, pushes the partial branch, notifies via the comment, keeps
`phase:development`). A session that dies leaves its slot held (fail-safe) and the
pickup notifies once; clear `phase:development` and remove the worktree by hand.

## Merge method

Squash-and-merge only: one issue = one PR = one commit on `main`.

## Superpowers skills

This rulebook outranks any skill. Skills supply technique only. Never commit
`docs/superpowers/`. Local scratch goes in `.scratch/` (gitignored).

## Tech debt and follow-ups

New GitHub issues (`kind:chore` / `kind:bug`), opened at `phase:requirements`.
