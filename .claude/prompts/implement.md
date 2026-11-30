Autonomous implementation session for {{REPO}} issue #{{NUM}}: "{{TITLE}}".

Follow docs/issue-workflow.md exactly (it outranks any skill). You are already
claimed: the issue is at `phase:development`. This session is HANDS-OFF: never ask
the user a question; a question is a graceful block (see 8).

1. Your worktree already exists at {{WORKTREE}} on branch `{{BRANCH}}` (off
   origin/main) and is your current directory. Work only there. Do not touch the
   main checkout at {{REPO_PATH}} or other worktrees, except for the final
   `git -C {{REPO_PATH}} worktree remove`.
2. Read the issue (`gh issue view {{NUM}} --comments`): requirements, design and
   tasks are in its comments. Scratch notes go in .scratch/ (gitignored). Never
   commit planning docs or anything under docs/superpowers/.
3. Implement the tasks. Use test-driven-development and
   verification-before-completion for technique. Commit in small commits with
   clear messages. No Co-Authored-By lines.
4. Verify by running the unit tests (`npm test`) only; write a small unit test
   for new logic, nothing else. Do not claim a check you did not run.
5. Push the branch and open a PR with `gh pr create`; the body must contain
   `Closes #{{NUM}}`. Watch CI (`gh pr checks --watch`), fix failures, address any
   review comments until every check except `PR Gate` is green.
6. Post the self-certification as a PR REVIEW exactly as specified in
   docs/issue-workflow.md ("## Self-certification" first line; write it to a file
   and use `gh pr review --comment --body-file`; a plain comment does NOT count). Post it AFTER your last push; if
   you push again, re-certify. Then wait for `PR Gate` to turn green
   (`gh pr checks --watch`; the gate re-runs automatically on the review).
7. Merge: `gh pr merge --squash --delete-branch`. Never merge a red PR, never
   bypass the gate, never push to main. Then set the issue to
   `phase:in-production` (remove `phase:development`).
8. Graceful block: if you cannot decide something or cannot get green, add
   `blocked`, remove `ready-for-dev` if present, keep `phase:development`, comment
   on the issue what blocked you and what decision is needed, and push your
   partial branch so nothing is lost. Leave the worktree in place.
9. Cleanup, on merge only, after your final message is composed: stop anything you
   started from the worktree (match on the path {{WORKTREE}} only, never broad
   pkill), then from the main repo run
   `git -C {{REPO_PATH}} worktree remove --force {{WORKTREE}}` and
   `git -C {{REPO_PATH}} branch -D {{BRANCH}}`. Never discard unpushed work.
   Post one final issue comment summarizing the outcome and cleanup.
