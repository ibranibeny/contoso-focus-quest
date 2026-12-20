# Implementation Plan: Focus Quest

**Branch**: `001-focus-quest` | **Date**: 2026-12-19 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `specs/001-focus-quest/spec.md`

## Summary

A local-first progressive web app (PWA) with a child mode (quests one step at a
time, visual timer, stars, check-ins, brain breaks, calm corner) and a grown-up
mode (dashboard, editors, report card, privacy controls). Phase 1 ships as
static files on GitHub Pages with no backend. Phase 2 (specified, not built)
adds opt-in family sync, a grown-up AI helper and neural voices on Azure.

## Technical context

| Item | Decision |
|---|---|
| Language | JavaScript (ES2023 modules), HTML, CSS |
| Framework / build | None (no framework, no bundler); see research R3 |
| Storage | `localStorage`, one JSON document, schema v1 (see data-model.md) |
| Unit tests | `node:test` on the pure domain modules (`app/js/domain`) |
| Acceptance tests | Cucumber.js 13 (Gherkin) + Playwright 1.58 Chromium with a fake clock |
| Accessibility tests | axe-core 4.14 inside the BDD run (WCAG 2.0/2.1/2.2 A and AA tags) |
| Target platform | Evergreen browsers on tablets, phones and laptops; offline via service worker |
| Hosting | Phase 1: GitHub Pages. Phase 2: Azure Static Web Apps + Container Apps (see research R6-R8) |
| Performance goals | First load under 150 KB transferred; feedback after Done under 1 s |
| Constraints | Strict CSP (`default-src 'self'`); no third-party requests; touch targets of 44 px or more |
| Scale / scope | Single device per family in Phase 1 |

## Constitution check

| Principle | Gate | Result |
|---|---|---|
| I. Evidence before features | Every child-facing FR maps to research.md R1 with an evidence level | Pass |
| II. Honest claims | Claims guard in unit tests and BDD; disclaimer on grown-up screens | Pass |
| III. No manipulative engagement | Deterministic stars (FR-005); stopping points and daily limit (FR-009) | Pass |
| IV. Privacy by design | Local-first, CSP, nickname only, export and delete (FR-013 to FR-015) | Pass |
| V. Accessible and calm | axe-core scenarios, calm mode, sounds off (FR-016, FR-017) | Pass |
| VI. Spec, examples, code | Every phase 1 FR has scenarios; traceability gate in CI | Pass |
| VII. Agents propose, humans decide | Branch + PR flow, CODEOWNERS, environment approval for production | Pass |

Re-checked after design: no new violations. Phase 2 adds a cloud store, so it
needs a data protection impact assessment and guardian-consent flow before
build (tracked as PoC items in research.md).

## Project structure

### Documentation (this feature)

```text
specs/001-focus-quest/
├── spec.md              # what and why (user stories, FR, SC)
├── plan.md              # this file
├── research.md          # evidence review and technical decisions
├── data-model.md        # entities, rules, storage schema
├── quickstart.md        # run and validate locally
├── contracts/
│   ├── local-state.schema.json   # Phase 1 on-device document
│   └── family-api.openapi.yaml   # Phase 2 API (specified, not built)
├── checklists/
│   └── requirements.md  # spec quality checklist
└── tasks.md             # ordered, dependency-aware tasks
```

### Source code (repository root)

```text
app/                      # the PWA (deployed as /app/)
├── index.html            # CSP, manifest, entry
├── css/app.css
├── js/main.js            # screens, router, timers (UI layer)
├── js/i18n.js            # English + Bahasa Indonesia
├── js/store.js           # local-first persistence
├── js/ui/                # DOM helpers, mascot
└── js/domain/            # pure rules: timer, routine, rewards, session, privacy, report
features/                 # Gherkin scenarios tagged @FR-NNN (+ phase2 @wip)
├── step_definitions/
└── support/world.mjs     # Playwright + fake clock world
tests/unit/               # node:test for domain rules
scripts/                  # serve, trace (gate), build-site
site/                     # the L400 guide published next to the app
infra/                    # Phase 2 Azure blueprint (Bicep)
.github/                  # agents, instructions, workflows, templates
```

**Structure decision**: a single static web project. Domain rules are pure
functions so agents and humans can test them without a browser; the UI layer
is thin and covered by BDD scenarios.

## Phases

- **Phase 0 - Research**: research.md (evidence, hosting, region, identity, AI).
- **Phase 1 - Design**: data-model.md, contracts, quickstart.md, scenarios.
- **Phase 2 - Tasks**: tasks.md, then implementation through pull requests.

## Complexity tracking

No constitution violations to justify.
