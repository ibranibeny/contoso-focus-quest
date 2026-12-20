# Focus Quest Constitution

<!-- Version 1.0.0 | Ratified 2026-12-19 | Last amended 2026-12-19 -->

Focus Quest is a routine and organisation helper for children aged 6-12, many of
whom have ADHD traits, and the grown-ups around them. These principles are
non-negotiable. Every plan, task, pull request and agent run is checked against
them. When a principle and a request conflict, the principle wins and the
conflict is raised with a human.

## Core principles

### I. Evidence before features
Every child-facing feature traces to a cited source in `specs/*/research.md`,
with its evidence level (strong / moderate / limited / insufficient). Features
backed only by limited evidence are framed as supports, never as outcomes.
Evidence that argues against a feature is recorded next to the evidence for it.

### II. Honest claims
No text, store listing, README or commit message may claim that the app
diagnoses, treats, cures or improves ADHD, attention, behaviour or grades.
A claim like that would make the app a regulated medical device and is not
supported by the evidence for consumer apps. An automated claims guard runs on
every pull request. Grown-up screens show a plain disclaimer.

### III. No manipulative engagement
Rewards are deterministic and agreed with a grown-up: no random, mystery or
loot-box rewards; no streak loss or shaming; no ads; no endless feeds or
autoplay. Every session has natural stopping points and a daily limit that a
grown-up controls. Success is a finished routine, not time spent in the app.

### IV. Privacy by design for children
Collect the minimum. Phase 1 stores data only on the device: a nickname,
settings, quests, rewards and daily counts. No accounts, analytics, ads or
third-party requests. Never collect age, birth date, diagnosis, medication,
school, contact details, photos, voice or location. Grown-ups can view, export
and delete everything; history is kept for 30 days. Any cloud feature (Phase 2)
needs recorded guardian consent, a data protection impact assessment and
review against COPPA, GDPR Article 8 and Indonesia's PDP Law (UU 27/2022,
Article 25).

### V. Accessible and calm
WCAG 2.2 AA with no serious or critical axe-core findings on main screens.
Touch targets of at least 44 x 44 px for child controls. Motion only when
wanted: calm mode and "reduce motion" stop all animation; nothing flashes.
Sounds are off by default. Plain language in English and Bahasa Indonesia.

### VI. Spec, then examples, then code
Every functional requirement (FR) has at least one Gherkin scenario before it
is implemented. Scenarios are tagged with their FR ID and run in CI with
Cucumber and Playwright. The traceability gate fails the build when a phase 1
FR has no runnable scenario or a tag points to an unknown FR. Domain rules also
have unit tests. Tests are never deleted or weakened to make a build pass.

### VII. Agents propose, humans decide
AI agents may draft specs, scenarios, code, reviews and diagnoses, always on a
branch or as a pull request or issue. Humans approve the spec, review and merge
pull requests, and approve production deployments. Agents never approve or
merge their own work and never push to `main`.

## Additional constraints

- Technology: static PWA, ES modules, no framework and no build step in
  Phase 1. A strict Content-Security-Policy blocks every other origin.
- Generative AI is never used in conversation with a child. A Phase 2 helper
  may assist grown-ups only, with structured output, content filters and no
  child-identifying data in prompts.
- Public repositories and demos use the fictional company Contoso and invented
  example children only.

## Development workflow

1. Discovery: example mapping with a parent, a teacher (or clinician advisor)
   and a developer. Questions become clarifications in the spec.
2. Spec Kit flow: constitution, specify, clarify, plan, tasks, analyze,
   implement. Specs live in `specs/NNN-name/`.
3. Scenarios first: `features/**/*.feature`, tagged `@FR-NNN`.
4. Implementation on a branch; a draft pull request runs the quality gates:
   unit tests, traceability, BDD with accessibility checks, code scanning and
   Copilot code review.
5. A human reviewer who is not the author approves and merges.
6. `main` deploys to GitHub Pages (Phase 1) or Azure (Phase 2) through
   protected environments.

## Governance

This constitution supersedes other practices. Amendments are made by pull
request, approved by the product owner and the child-safety reviewer, and
versioned with semantic versioning: MAJOR for removed or redefined principles,
MINOR for new principles or sections, PATCH for wording. Every plan includes a
Constitution Check; unresolved violations block the plan.

**Version**: 1.0.0 | **Ratified**: 2026-12-19 | **Last amended**: 2026-12-19
