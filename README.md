# Buffyverse Watchlist

A watch-order tracker for the Buffyverse (Buffy the Vampire Slayer, Angel and
related material). Sibling of arrowverse-watchlist. Built entirely through an
issue-driven Claude Code workflow.

## Workflow

Every change needs an **issue**, a **PR** (`Closes #N`) and a **self-certification
comment** before it merges. Rules: [docs/issue-workflow.md](docs/issue-workflow.md).

- **Plan:** run `/plan [idea or issue #]` in Claude Code to create and plan issues
  (requirements -> design -> tasking). Approved issues get `ready-for-dev`.
- **Implement:** `scripts/pickup/pickup.py` (launchd, every 10 min) claims
  `ready-for-dev` issues, creates a worktree and launches a headless Claude
  session that implements, opens the PR, self-certifies and squash-merges.

## Setup

    scripts/setup-labels.sh                       # workflow labels
    python3 -m unittest discover -s scripts/pickup   # pickup tests
    BUFFY_PICKUP_DRY_RUN=1 python3 scripts/pickup/pickup.py   # see what it would claim
    scripts/pickup/install-launchd.sh --cap 1     # start autonomous pickup
    scripts/pickup/install-launchd.sh --uninstall # stop it

The `PR Gate` check blocks merging until the PR links its issue and carries a fresh self-certification comment.

Episode data: see [DATA-LICENSE.md](DATA-LICENSE.md) for sources and licensing.
