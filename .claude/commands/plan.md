---
description: Planning session — create issues and plan them through requirements, design and tasking
argument-hint: "[issue number | idea]"
---

You are running a **planning session** for ayurisich/buffyverse-watchlist.
Follow `docs/issue-workflow.md`; it outranks any skill. Input: $ARGUMENTS

If the input is an issue number, plan that issue. If it is an idea, create the
issue first. If empty, ask what to plan, or list open issues at `phase:requirements`,
`phase:design` or `phase:tasking` with `gh issue list` and ask which to continue.

## Creating an issue

`gh issue create` with a clear title, a Summary and Out-of-scope section, labels
`kind:<feature|bug|chore>` and `phase:requirements`. One issue = one PR-sized
change; split larger ideas into several issues and record order as native GitHub
`Blocked by` relationships (Relationships -> Blocked by), not labels.

## The three phases (interactive)

For each phase: ask the user the questions that phase needs (one at a time),
draft the document, show it, and on explicit approval post it as an issue comment
headed `## Requirements`, `## Design` or `## Tasks`, then move the label
(`phase:requirements` -> `phase:design` -> `phase:tasking`).

- **Requirements:** user-visible behaviour, acceptance criteria (testable,
  numbered), explicit out-of-scope.
- **Design:** approach, data/file changes, decisions and why, risks. Keep it as
  small as the change deserves.
- **Tasks:** ordered checklist an unattended session can execute without asking
  anything: exact files, commands, how to verify. If a decision is still open,
  resolve it now with the user; implementation cannot ask.

When tasks are approved, add `ready-for-dev`. That means "planning is done", even
if the issue depends on others. Implementation is picked up automatically by
`scripts/pickup/pickup.py`.

## Rules

- Planning sessions never write code, create branches or open PRs.
- Never advance a phase label or add `ready-for-dev` without the user's approval.
- Do not commit planning docs to the repo; the issue comments are the record.
- User feedback on shipped work becomes a NEW issue linked to the original.
