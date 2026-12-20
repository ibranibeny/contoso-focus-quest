# Feature Specification: Focus Quest - routines one step at a time

**Feature branch**: `001-focus-quest`
**Created**: 2026-12-19
**Status**: Phase 1 implemented; Phase 2 specified
**Input**: "Children with ADHD traits find it hard to stay focused. They need
something they like that is fun and visual. Build a use-case app that helps,
based on reliable evidence, and deliver it with an agentic SDLC (SDD + BDD)
on GitHub and Azure."

> Scope note: Focus Quest is a routine and organisation helper for families.
> It does not diagnose, treat or cure ADHD (constitution principle II).

## Clarifications

### Session 2026-12-19

- Q: Should the app ask for the child's age or ADHD status to personalise it?
  -> A: No. Health data and children's data are sensitive. Grown-ups personalise
  through quests and settings instead (constitution IV).
- Q: Should rewards include surprise boxes for extra excitement?
  -> A: No. Stars are deterministic; rewards are real-life privileges agreed
  with a grown-up (constitution III).
- Q: May an AI assistant talk to the child?
  -> A: No. Any AI helper (Phase 2) talks to grown-ups only.
- Q: What is the default check-in interval during focus steps?
  -> A: 5 minutes; grown-ups can choose off, 3, 5 or 10 minutes.
- Q: What is the default daily screen-time limit?
  -> A: 45 minutes, adjustable (off, 30, 45, 60, 90). This is a product
  default, not a clinical recommendation.
- Q: Where is data stored in Phase 1?
  -> A: Only on the device (local-first). Cloud sync is Phase 2 and opt-in.
- Q: The guide embeds the app as a live demo on the same website as the real
  app. Could resetting the demo delete a family's real data on that device?
  -> A: It could have (both used one storage key), found while testing the guide
  on 19 Dec 2026. The demo now keeps its data under a separate key; FR-015 was
  extended and a scenario added before the fix.

## User scenarios and testing *(mandatory)*

### User story 1 - Follow a quest one step at a time (Priority: P1)

Raka (8) opens his homework quest. He sees only what to do now, with a
picture, and what comes next. A shrinking time picture shows how long is left.
When he taps Done he is praised for that step and earns a star at once.

**Why this priority**: this is the core loop; without it there is no product.

**Independent test**: open a quest, complete steps, watch the timer and stars.

**Acceptance scenarios**:

1. **Given** the homework quest has five steps, **When** Raka opens it,
   **Then** he sees "Clear your desk" as now and "Do 5 maths problems" as next,
   and no later step.
2. **Given** Raka is on "Do 5 maths problems" (10 minutes), **When** he starts
   the timer and 4 minutes pass, **Then** the timer says "6 min left" and the
   time picture is 60% full.
3. **Given** Raka is on a step, **When** he taps Done, **Then** within one
   second he sees praise that names the step, and his stars go up.

### User story 2 - A grown-up sets up quests, rewards and limits (Priority: P1)

A parent unlocks grown-up mode with a simple grown-up check, edits quests and
the reward menu, sets the check-in and break intervals and the daily limit,
and sees today's progress.

**Why this priority**: behavioural approaches depend on the adults around the
child; the child should not change the rules.

**Independent test**: unlock grown-up mode, edit a quest, verify validation.

**Acceptance scenarios**:

1. **Given** grown-up mode is locked, **When** someone answers the grown-up
   check wrongly, **Then** it stays locked.
2. **Given** a grown-up edits the morning quest, **When** they add "Feed the
   cat" for 3 minutes and save, **Then** the quest has six steps.
3. **Given** a step is set to 90 minutes, **When** the grown-up saves, **Then**
   the editor explains the 1-60 minute rule and nothing is saved.

### User story 3 - Focus supports during homework (Priority: P2)

During focus steps Raka is asked "Am I on task?" every few minutes. After a
longer stretch he is offered a one-minute movement break, then returns to the
same step. A calm corner offers balloon breathing.

**Why this priority**: self-monitoring and movement breaks have moderate
supporting evidence; they extend the core loop.

**Independent test**: start a focus step, advance time, answer prompts.

**Acceptance scenarios**:

1. **Given** check-ins every 5 minutes, **When** 5 minutes of focus pass,
   **Then** Raka is asked "Quick check: am I on task?".
2. **Given** any answer, **When** Raka answers, **Then** it is counted for the
   grown-up and his stars do not change.
3. **Given** breaks after 10 minutes, **When** 10 minutes of focus pass,
   **Then** a brain break is offered; after the break Raka is back on the same
   step.

### User story 4 - Natural stopping points (Priority: P2)

When a quest is finished the app suggests a break from the screen. When the
daily limit is reached, child mode ends kindly for the day.

**Independent test**: finish a quest; run the clock past the daily limit.

**Acceptance scenarios**:

1. **Given** Raka finishes the last step, **When** the quest completes,
   **Then** he sees "Quest complete!" and a suggestion to stop.
2. **Given** a 30-minute limit, **When** Raka has used the app for 30 minutes,
   **Then** he sees "Screen time is over for today" and quests stay closed.

### User story 5 - Home-school report card (Priority: P2)

A parent prints a daily report card with up to three goals marked from today's
data and a blank column for the teacher.

**Acceptance scenarios**:

1. **Given** the morning quest is done and homework is not, **When** the parent
   opens the report card, **Then** "Finished the Morning quest" is "Yes" and
   "Finished the Homework quest" is "Not yet".
2. **Given** three goals are ticked, **When** the parent ticks a fourth,
   **Then** it is not added.

### User story 6 - Parents can trust the app (Priority: P1)

The app keeps data on the device, stores only a nickname, lets a parent view,
download and delete everything, and never claims to treat ADHD.

**Acceptance scenarios**:

1. **Given** Raka completes a quest, **Then** the app has made no request to
   any other website.
2. **Given** a parent deletes all data, **Then** nothing about Raka remains
   and the welcome screen shows.
3. **Given** any text in any language, **Then** none claims to diagnose,
   treat or cure ADHD.

### User story 7 - Family sync, a grown-up helper and natural voices (Priority: P3, Phase 2)

Parents can sync quests across devices after signing in (children never get
accounts), ask an AI helper to break a chore into steps, and use natural neural
voices for read-aloud. Specified now; built after the Phase 1 evaluation.

### Edge cases

- A device sleeps during a step: time asleep does not count as screen or focus
  time (each clock tick counts at most 2 seconds).
- A grown-up deletes a step that is "now": the quest continues from the next
  remaining step.
- Stored data is corrupt or from an older version: the app falls back to
  defaults without crashing.
- No on-device voice exists for the chosen language: read-aloud says so and
  stays off; text is never sent to a cloud voice in Phase 1.
- The child taps Done twice quickly: only the current step can be completed.

## Requirements *(mandatory)*

### Functional requirements

- **FR-001**: The child view MUST show exactly one current step ("Now") of the selected quest, with a picture and a short text.
- **FR-002**: The child view MUST show at most one upcoming step ("Next"), MUST NOT show later steps, and MUST say when a step is the last one.
- **FR-003**: Steps with a duration MUST offer a visual timer that shows the time left as a shrinking picture and in words; pausing MUST freeze it and "time's up" MUST be a calm text message with no sound unless sounds are on.
- **FR-004**: Completing a step MUST give feedback within 1 second that names the step and the progress, and MUST award any earned star at once.
- **FR-005**: Stars MUST be awarded deterministically, one star every N completed steps (N = 1-3, set by a grown-up); random, variable-ratio or mystery rewards MUST NOT be used.
- **FR-006**: Rewards MUST be real-life privileges with a star cost (1-200) set by a grown-up; swapping stars MUST require the grown-up check, and a reward the child cannot afford MUST show the stars still needed and a disabled swap button.
- **FR-007**: The app MUST offer a one-minute movement break after a grown-up-set amount of focus time (off, 10, 15 or 20 minutes) and on request, and MUST return the child to the same step afterwards.
- **FR-008**: During focus steps the app MUST ask "Am I on task?" at a grown-up-set interval (off, 3, 5 or 10 minutes) with three answers that are counted for the grown-up and MUST NOT change stars.
- **FR-009**: The app MUST provide natural stopping points: a finished quest suggests an off-screen activity, and a daily screen-time limit set by a grown-up ends child mode for the day; there MUST be no autoplay or endless content.
- **FR-010**: Grown-up mode MUST be behind a grown-up check and MUST show today's progress per quest, stars, check-in counts, breaks, screen minutes and a 7-day star chart.
- **FR-011**: Grown-ups MUST be able to edit quests (name, 1-12 steps, text up to 60 characters, 1-60 minutes, picture, focus flag, order) and rewards; invalid input MUST be rejected with an explanation.
- **FR-012**: The app MUST produce a printable daily report card with up to 3 goals marked from today's data and an empty teacher column, and MUST NOT send it anywhere.
- **FR-013**: Phase 1 MUST store all data only on the device, make no request to any other origin, and enforce a Content-Security-Policy that blocks other origins.
- **FR-014**: The only personal data stored MUST be a nickname (letters only, up to 20 characters); the app MUST NOT ask for or store age, birth date, diagnosis, medication, school, contact details, photos, voice or location.
- **FR-015**: Grown-ups MUST be able to view, download and delete all stored data, and daily history older than 30 days MUST be removed automatically. The sample-data demo (`?demo=1`) MUST keep its data separate and MUST NOT read, change or delete a family's own data on the same device.
- **FR-016**: Calm mode and the system "reduce motion" setting MUST stop all animation, nothing may flash, and sounds MUST be off by default.
- **FR-017**: Main screens MUST have no serious or critical WCAG 2.2 AA violations found by axe-core, and child controls MUST be at least 44 x 44 px.
- **FR-018**: All text MUST be available in English and Bahasa Indonesia, selectable by a grown-up.
- **FR-019**: No text in the app may claim to diagnose, treat, cure or improve ADHD or attention, and grown-up screens MUST show a disclaimer.
- **FR-020**: (Phase 2) Signed-in parents MAY sync quests, rewards and daily counts across devices; children MUST NOT have accounts; guardian consent MUST be recorded; cloud daily records MUST expire after 30 days.
- **FR-021**: (Phase 2) A grown-up-only AI helper MAY suggest a 3-7 step breakdown with minutes using structured output; it MUST NOT receive the child's nickname, MUST decline medical questions and MUST save nothing until the grown-up accepts.
- **FR-022**: (Phase 2) Read-aloud MAY use neural voices in both languages through short-lived tokens issued by the API; no key may reach the browser.

### Key entities

- **Profile**: nickname only.
- **Settings**: language, sound, read-aloud, calm mode, check-in minutes,
  brain-break minutes, daily limit, steps per star.
- **Quest (routine)**: id, picture, name, colour, ordered steps.
- **Step**: id, picture, text, minutes, focus flag, kind (task or break).
- **Reward**: id, picture, name, star cost.
- **Wallet**: star balance and the list of swaps.
- **Day progress**: per date - completed step IDs per quest, stars, completed
  count, check-in counts, breaks, screen milliseconds.
- **Report goals**: up to three goal IDs.

## Success criteria *(mandatory)*

### Measurable outcomes

- **SC-001**: In a moderated usability test with at least 5 children aged 6-12
  and their parents, children complete a 5-step quest without adult help in at
  least 80% of attempts. *(Not yet run - PoC item.)*
- **SC-002**: Grown-ups set up a new 5-step quest in under 3 minutes (median).
  *(Not yet run - PoC item.)*
- **SC-003**: 100% of phase 1 functional requirements are covered by passing
  scenarios on every merge to `main` (traceability gate).
- **SC-004**: Zero serious or critical axe-core findings on the 7 main screens.
- **SC-005**: Zero requests to other origins during child use.
- **SC-006**: Feedback after Done appears in under 1 second.
- **SC-007**: No benefit claim is made until an evaluation with teacher-rated
  or blinded outcomes supports it. None is made today.

## Assumptions

- A grown-up installs the app and sets it up with the child.
- The device is a family tablet, phone or laptop with a modern browser.
- Pictures are emoji so they render offline with no image downloads.
- The grown-up check (a multiplication question) deters young children; it is
  not a security boundary. Phase 2 uses real parent sign-in.
