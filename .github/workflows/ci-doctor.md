---
description: When the ci workflow fails, investigates the logs and opens one issue with the diagnosis and a proposed fix.
on:
  workflow_run:
    workflows: [ci]
    types: [completed]
if: github.event.workflow_run.conclusion == 'failure'
permissions:
  actions: read
  contents: read
  issues: read
  pull-requests: read
engine: copilot
tools:
  github:
    toolsets: [default, actions]
network:
  allowed: [defaults]
safe-outputs:
  create-issue:
    title-prefix: "[ci-doctor] "
    labels: [ci-failure]
    max: 1
    expires: 7d
timeout-minutes: 15
---

# CI doctor

The `ci` workflow run ${{ github.event.workflow_run.id }} failed on
`${{ github.event.workflow_run.head_branch }}`.

1. Read the failed jobs and their logs. Find the first real error.
2. Classify it: unit test, traceability gap, undefined Gherkin step, scenario
   assertion, accessibility violation, flaky (passes on rerun with no change),
   dependency install, or infrastructure.
3. Find the requirement involved (`@FR-NNN` tag or `FR-NNN` in the test name)
   and the file and line most likely responsible.
4. Open one issue with: the error class, the exact error lines, the command to
   reproduce locally, the likely cause and a proposed fix.

Never propose deleting, skipping or weakening a test or scenario. If the
failure is flaky, say so and recommend a human decision (quarantine or fix).
If you cannot determine the cause, write what you checked and stop.
