# Implementation Plan: Pause and resume a quest

**Branch**: `002-pause-and-resume` | **Date**: 2026-12-20 | **Spec**: [spec.md](spec.md)

## Summary

A grown-up pauses a quest in progress from the grown-up dashboard (FR-023). The
pause is stored in today's quest entry, so it ends with the day. The home screen
shows the quest as paused. When the child opens it again, the app clears the
pause, keeps the finished steps and stars, starts the step timer and the
check-in and brain-break clocks again, and says "welcome back" (FR-024).

## Technical context

- **Language**: JavaScript (ES modules), no build step, no framework.
- **Storage**: the existing `focusquest.v1` document in `localStorage`.
- **Testing**: `node:test` for domain rules, Cucumber + Playwright + axe-core for
  the two scenarios, the traceability gate for FR-023 and FR-024.
- **Constraints**: no new origin, no new personal data, both languages, 44 px
  targets, calm mode and reduced motion respected.

## Constitution check

| Principle | Check |
| --- | --- |
| I. Evidence before features | Family request; existing evidence note on predictable routines. No new claim. |
| II. Honest claims | No wording about attention, behaviour or grades. |
| III. No manipulative engagement | A pause neither earns nor costs stars; no streaks. |
| IV. Privacy by design | Only `pausedAt` and `resumedAt` timestamps in day progress, pruned after 30 days. |
| V. Accessible and calm | Named 44 px button, calm text, no sound. |
| VI. Spec, then examples, then code | The two `@wip` scenarios exist before any code. |
| VII. Agents propose, humans decide | Spec approved at Gate 1; the build is merged by a human at Gate 2. |

## Design

- `app/js/domain/pause.js`: pure rules `isPaused`, `canPause`, `pause`, `resume`.
- `app/js/main.js`: a Pause button per quest in progress on the dashboard; a
  paused state on the home card; carrying on in `renderQuest`.
- `app/js/i18n.js`: new strings in `en` and `id`.
- `app/css/app.css`: paused card and chip styles.
- `features/step_definitions/pause.steps.mjs`: steps for the two scenarios.

## Project structure (files touched)

```text
app/js/domain/pause.js              new
app/js/main.js                      dashboard, home, quest
app/js/i18n.js                      6 strings x 2 languages
app/css/app.css                     paused styles
tests/unit/pause.test.mjs           new
features/pause-and-resume.feature   @wip removed
features/step_definitions/pause.steps.mjs  new
specs/002-pause-and-resume/*        (Planned) removed, tasks ticked
```
