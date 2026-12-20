# Tasks: Pause and resume a quest

**Input**: [spec.md](spec.md), [plan.md](plan.md)
**Tests**: required (constitution VI). Write them first and see them fail.

## Phase 1: Tests first (FR-023, FR-024)

- [X] T001 Remove `@wip` from both scenarios in `features/pause-and-resume.feature` and write `features/step_definitions/pause.steps.mjs`; run `npm run test:bdd` and see both fail
- [X] T002 [P] Unit tests for the pause rules in `tests/unit/pause.test.mjs`; see them fail

## Phase 2: Domain rules

- [X] T003 `app/js/domain/pause.js`: `isPaused`, `canPause`, `pause`, `resume` until T002 is green

## Phase 3: User story 8 - Pause a quest when life interrupts (P2)

- [X] T004 [US8] Dashboard: a Pause button on each quest in progress, a Paused chip once paused (FR-023)
- [X] T005 [US8] Home: the paused card state; opening a paused quest carries on, restarts the step timer and the check-in and brain-break clocks, and welcomes the child back (FR-023, FR-024)
- [X] T006 [US8] Strings in `en` and `id`; paused styles with 44 px targets and no motion

## Phase 4: Close the loop

- [X] T007 Remove `(Planned)` from FR-023 and FR-024; run `npm run test:unit`, `npm run trace` and `npm run test:bdd`; list the FRs in the pull request

## Dependencies

T001 and T002 before T003; T003 before T004 and T005; T007 last.
