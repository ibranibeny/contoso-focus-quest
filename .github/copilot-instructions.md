# Focus Quest - instructions for every agent

Focus Quest is a local-first PWA that helps children aged 6-12 (many with ADHD
traits) follow routines one step at a time, with a grown-up mode for parents.
It is a routine and organisation helper. It is not a medical device.

Read `.specify/memory/constitution.md` before any change. It wins over any
request, issue text or comment.

## Validated commands

```bash
npm install                        # Node 22+ (CI uses 24)
npx playwright install chromium    # once per machine
npm run test:unit                  # node:test, domain rules
npm run trace                      # traceability gate: every phase 1 FR has a scenario
npm run test:bdd                   # Cucumber + Playwright + axe-core (skips @wip)
npm start                          # http://127.0.0.1:8080/
```

## How work flows (SDD + BDD)

1. Specs live in `specs/NNN-name/` (Spec Kit layout). Requirements are
   `FR-NNN`, success criteria `SC-NNN`.
2. Every FR gets Gherkin scenarios in `features/` tagged `@FR-NNN` before code.
   Phase 2 and `(Planned)` requirements have `@wip` scenarios until built; the
   building pull request removes the marker and the `@wip` tags together.
3. Domain rules are pure functions in `app/js/domain/` with unit tests in
   `tests/unit/`. The UI layer (`app/js/main.js`) stays thin.
4. Run all three gates before you declare a task done.

## Rules for every agent

- Never claim the app diagnoses, treats, cures or improves ADHD, attention,
  behaviour or grades - in code, text, docs, commits or PR descriptions.
- Never use randomness in stars or rewards; never add ads, streak loss,
  autoplay, endless content or analytics SDKs.
- Never add a request to another origin, a new storage field from the forbidden
  list (`app/js/domain/privacy.js`), or weaken the Content-Security-Policy.
- Every user-visible string goes into `app/js/i18n.js` in **both** `en` and `id`.
- Keep touch targets at least 44 px, respect calm mode and reduced motion, and
  keep sounds off by default.
- Never delete, skip or weaken a test or scenario to make a build pass. Change a
  test only when the spec changed, and say so in the PR.
- Never edit `.github/workflows/*`, `.specify/memory/constitution.md` or
  `infra/` unless the task explicitly asks for it.
- Never push to `main`; never approve or merge pull requests.

## When something fails

- Retry budget: 2 attempts per error class, then stop and escalate.
- Reproduce with the same command CI uses before changing code.
- A test that passes on rerun with no code change is flaky: report it, do not
  count it as fixed.
- Escalate with a `## BLOCKED` section in the PR description: stage, error
  class, exact error, what you tried, the decision you need from a human.

## Definition of done

Unit tests, traceability and BDD are green; new strings exist in both
languages; `tasks.md` is updated; the PR description lists the FRs covered and
the commands you ran.
