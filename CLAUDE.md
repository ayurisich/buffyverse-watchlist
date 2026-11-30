# buffyverse-watchlist

A watch-order tracker for the Buffyverse (Buffy the Vampire Slayer, Angel, and
related material), sibling of `../arrowverse-watchlist`. The stack is decided by
the first feature issue.

All work follows the issue-driven workflow below. No change without an issue, a
PR with `Closes #N`, and a self-certification comment.

@docs/issue-workflow.md

## Git rules

- Never push to `main`. Branch `issue-<N>-<slug>`, open a PR, squash-merge.
- Do NOT add `Co-Authored-By: Claude` lines to commits or "Generated with Claude
  Code" lines to PR descriptions (company metrics; the user's global rule).

## Testing policy

- Unit tests only. No integration, e2e, browser/Playwright, visual or snapshot
  tests.
- Tests must be small and fast, and simple: no heavy mocking or fixtures.
- Why: conserve free CI minutes and Claude credits.
