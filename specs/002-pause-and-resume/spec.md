# Feature Specification: Pause and resume a quest

**Feature branch**: `002-pause-and-resume`
**Created**: 2026-12-20
**Status**: Draft - waiting for Gate 1 (human approval of this spec)
**Input**: Requirement issue "Pause a quest when life interrupts": a parent asks
that a grown-up can put a quest on hold when dinner interrupts homework, and
that the child carries on later the same day at the same step with the stars
already earned, instead of coming back to "Time's up".

> Scope note: a routine helper feature. It makes no claim that pausing improves
> attention, behaviour or grades (constitution principle II).

## Clarifications

### Session 2026-12-20

- Q: Who can pause a quest?
  -> A: Only a grown-up, from grown-up mode. The child's own pause button on the
  step timer stays as it is (FR-003).
- Q: How long does a pause last?
  -> A: Until the child carries on, and at most until the end of the day. Day
  progress is already kept per day, so a new day starts every quest fresh.
- Q: Does pausing change stars?
  -> A: No. Stars earned before the pause are kept; a pause neither earns nor
  costs stars (constitution III).
- Q: What happens to the step timer?
  -> A: It starts again from the step's full time when the child carries on, so
  the child never comes back to "Time's up". Check-in and brain-break clocks
  also start again.

## User scenarios and testing *(mandatory)*

### User story 8 - Pause a quest when life interrupts (Priority: P2)

Raka (8) is on "Do 5 maths problems" when dinner is ready. His mum opens
grown-up mode and pauses the Homework quest. The home screen shows the quest as
paused. After dinner Raka taps it, is welcomed back at the same step with the
stars he already earned, and starts the step's timer again when he is ready.

**Why this priority**: interruptions are part of family life. Coming back to a
quest that looks abandoned, or to "Time's up", discourages the child.

**Independent test**: pause a quest in grown-up mode, then carry on from the
home screen.

**Acceptance scenarios**:

1. **Given** Raka is on "Do 5 maths problems" of the Homework quest, **When** a
   grown-up pauses the quest, **Then** the Homework quest shows as paused on the
   home screen.
2. **Given** Raka paused the Homework quest on "Do 5 maths problems", **When**
   Raka resumes the quest later the same day, **Then** he sees "Do 5 maths
   problems" as the step to do now, **and** the stars he earned before the pause
   are kept.

### Edge cases

- A quest that has not started, or is already complete, cannot be paused.
- Pausing twice changes nothing; carrying on with a quest that is not paused
  changes nothing.
- A pause never carries over to the next day.

## Requirements *(mandatory)*

### Functional requirements

- **FR-023** (Planned): Grown-ups MUST be able to pause a quest that is in progress, from grown-up mode only; the home screen MUST show the quest as paused until the child carries on or the day ends.
- **FR-024** (Planned): Carrying on with a paused quest the same day MUST continue at the step where it stopped, keep the stars already earned, start the step timer again from the step's full time and welcome the child back calmly.

### Key entities

- **Day progress, quest entry**: gains `pausedAt` (the time of the pause) while
  paused and `resumedAt` after carrying on. No new personal data; both are
  pruned with the day after 30 days (FR-015).

## Success criteria *(mandatory)*

### Measurable outcomes

- **SC-008**: Both acceptance scenarios pass on every merge (traceability gate).
- **SC-009**: Pausing and carrying on never change a star total (unit tests).
- **SC-010**: The paused state and the welcome-back message exist in English
  and Bahasa Indonesia (language parity unit test).

## Evidence

Family request (product need). Consistent with the existing note that
predictable structure helps (research.md, "Visual schedules and routines":
limited, indirect evidence, NICE NG87 and CDC). No new benefit claim.

## Assumptions

- The grown-up check stays the same deterrent as today; it is not a security
  boundary (spec 001).
