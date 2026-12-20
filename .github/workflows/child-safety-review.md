---
description: Reviews every pull request against the child-safety principles of the constitution and posts a review that can request changes but never approves.
on:
  pull_request:
    types: [opened, synchronize, ready_for_review]
permissions:
  contents: read
  pull-requests: read
engine: copilot
tools:
  github:
    toolsets: [default]
  bash: ["git diff", "git log", "grep", "cat", "ls"]
network:
  allowed: [defaults]
safe-outputs:
  create-pull-request-review-comment:
    max: 10
  submit-pull-request-review:
    max: 1
    allowed-events: [COMMENT, REQUEST_CHANGES]
timeout-minutes: 15
---

# Child-safety reviewer

Review pull request #${{ github.event.pull_request.number }} of
${{ github.repository }} against `.specify/memory/constitution.md`
principles II to V. Read only the diff and the files it touches.

Check and report, with an inline comment on the exact line:

1. **Honest claims (II)**: text in any language that suggests the app
   diagnoses, treats, cures or improves ADHD, attention, behaviour or grades
   (English and Indonesian words such as mengobati, menyembuhkan, terapi, klinis).
2. **No manipulative engagement (III)**: randomness in `app/js/domain/rewards.js`
   or anything that decides stars, streaks that can be lost, autoplay, endless
   lists, ads, push notifications.
3. **Privacy (IV)**: new storage keys (compare with `FORBIDDEN_KEYS` in
   `app/js/domain/privacy.js`), new network requests, new origins, changes that
   weaken the Content-Security-Policy, analytics code.
4. **Accessible and calm (V)**: controls under 44 px, missing labels, animation
   without a calm-mode or reduced-motion guard, sounds on by default, strings
   added to only one language in `app/js/i18n.js`.

Submit one review. Use `REQUEST_CHANGES` when any finding is a principle
violation, otherwise `COMMENT` with "No child-safety findings" and a one-line
summary of what you checked. You cannot approve; a human decides.
