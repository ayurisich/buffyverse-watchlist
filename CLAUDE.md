# buffyverse-watchlist

A watch-order tracker for the Buffyverse (Buffy the Vampire Slayer, Angel, and
related material), sibling of `../arrowverse-watchlist`. The stack is decided by
the first feature issue.

All work follows the issue-driven workflow below. No change without an issue, a
PR with `Closes #N`, and a self-certification PR review.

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

## Design tooling (Impeccable)

The `impeccable` skill is installed (`.claude/skills/impeccable`, context in `PRODUCT.md`). Use it **only**
when the issue explicitly asks for an `/impeccable` command. Normal feature, bug and chore work must not
invoke it or redesign anything. Hooks and telemetry stay off; do not run `/impeccable hooks on`, `live`,
or sign in to impeccable.style.
