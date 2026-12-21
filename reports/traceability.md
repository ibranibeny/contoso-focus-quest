# Traceability: requirements -> scenarios -> tests

Generated from `specs/001-focus-quest/spec.md`, `features/**/*.feature` and `tests/unit`.

| Requirement | Phase | Runnable scenarios | Specified (@wip) | Unit test refs | Status |
|---|---|---|---|---|---|
| **FR-001** The child view MUST show exactly one current step ("Now") of the selected quest, with a pi | 1 | 3 | 0 | 3 | OK |
| **FR-002** The child view MUST show at most one upcoming step ("Next"), MUST NOT show later steps, an | 1 | 3 | 0 | 3 | OK |
| **FR-003** Steps with a duration MUST offer a visual timer that shows the time left as a shrinking pi | 1 | 3 | 0 | 5 | OK |
| **FR-004** Completing a step MUST give feedback within 1 second that names the step and the progress, | 1 | 1 | 0 | 1 | OK |
| **FR-005** Stars MUST be awarded deterministically, one star every N completed steps (N = 1-3, set by | 1 | 5 | 0 | 2 | OK |
| **FR-006** Rewards MUST be real-life privileges with a star cost (1-200) set by a grown-up; swapping  | 1 | 3 | 0 | 3 | OK |
| **FR-007** The app MUST offer a one-minute movement break after a grown-up-set amount of focus time ( | 1 | 3 | 0 | 2 | OK |
| **FR-008** During focus steps the app MUST ask "Am I on task?" at a grown-up-set interval (off, 3, 5  | 1 | 4 | 0 | 3 | OK |
| **FR-009** The app MUST provide natural stopping points: a finished quest suggests an off-screen acti | 1 | 2 | 0 | 3 | OK |
| **FR-010** Grown-up mode MUST be behind a grown-up check and MUST show today's progress per quest, st | 1 | 2 | 0 | 0 | OK |
| **FR-011** Grown-ups MUST be able to edit quests (name, 1-12 steps, text up to 60 characters, 1-60 mi | 1 | 2 | 0 | 3 | OK |
| **FR-012** The app MUST produce a printable daily report card with up to 3 goals marked from today's  | 1 | 2 | 0 | 3 | OK |
| **FR-013** Phase 1 MUST store all data only on the device, make no request to any other origin, and e | 1 | 1 | 0 | 2 | OK |
| **FR-014** The only personal data stored MUST be a nickname (letters only, up to 20 characters); the  | 1 | 5 | 0 | 2 | OK |
| **FR-015** Grown-ups MUST be able to view, download and delete all stored data, and daily history old | 1 | 2 | 0 | 2 | OK |
| **FR-016** Calm mode and the system "reduce motion" setting MUST stop all animation, nothing may flas | 1 | 2 | 0 | 0 | OK |
| **FR-017** Main screens MUST have no serious or critical WCAG 2.2 AA violations found by axe-core, an | 1 | 7 | 0 | 0 | OK |
| **FR-018** All text MUST be available in English and Bahasa Indonesia, selectable by a grown-up. | 1 | 2 | 0 | 3 | OK |
| **FR-019** No text in the app may claim to diagnose, treat, cure or improve ADHD or attention, and gr | 1 | 2 | 0 | 3 | OK |
| **FR-020** (Phase 2) Signed-in parents MAY sync quests, rewards and daily counts across devices; chil | 2 | 0 | 2 | 0 | OK |
| **FR-021** (Phase 2) A grown-up-only AI helper MAY suggest a 3-7 step breakdown with minutes using st | 2 | 0 | 2 | 0 | OK |
| **FR-022** (Phase 2) Read-aloud MAY use neural voices in both languages through short-lived tokens is | 2 | 0 | 1 | 0 | OK |

**No gaps.** Every requirement is covered.
