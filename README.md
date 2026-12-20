# Contoso Focus Quest - an agentic SDLC use case (SDD + BDD)

[![ci](https://github.com/ibranibeny/contoso-focus-quest/actions/workflows/ci.yml/badge.svg)](https://github.com/ibranibeny/contoso-focus-quest/actions/workflows/ci.yml)

**Focus Quest** is a calm, visual routine helper for children aged 6-12 - many
with ADHD traits - and the grown-ups around them: one step at a time, a time
picture that shrinks, stars that turn into real-life privileges, "am I on
task?" check-ins, movement breaks and natural stopping points.

> Focus Quest is a routine and organisation helper. It does not diagnose or
> treat ADHD and is not a substitute for professional care.

- **L400 guide** (architecture, animated workflows, every stage explained):
  https://ibranibeny.github.io/contoso-focus-quest/
- **Live app**: https://ibranibeny.github.io/contoso-focus-quest/app/
- **Hands-on guidance** (14 labs, do it yourself): https://ibranibeny.github.io/contoso-focus-quest/hands-on.html
  (add `?demo=1` for sample data; demo data is kept separate from a family's own data)
- **Latest BDD report** (published by CI): https://ibranibeny.github.io/contoso-focus-quest/reports/bdd-report.html

## How this repository is built

| Practice | Where |
|---|---|
| Spec-driven development (GitHub Spec Kit layout) | `.specify/memory/constitution.md`, `specs/001-focus-quest/` |
| Behaviour-driven development (Cucumber.js + Playwright + axe-core) | `features/**/*.feature`, `features/step_definitions/` |
| Traceability gate (every FR has a runnable scenario) | `scripts/trace.mjs` |
| Agent harness for GitHub Copilot | `.github/copilot-instructions.md`, `AGENTS.md`, `.github/instructions/`, `.github/agents/` |
| Agentic workflows (GitHub Agentic Workflows sources) | `.github/workflows/*.md` |
| Quality gates and deployment | `.github/workflows/ci.yml` |
| Phase 2 Azure blueprint | `infra/main.bicep` (compiled in CI, not deployed) |
| Decisions | `docs/adr/`, `docs/agentic-sdlc.md` |

## Run it

```bash
npm install
npx playwright install chromium
npm test        # unit -> traceability -> BDD
npm start       # app at http://127.0.0.1:8080/
npm run build:site && node scripts/serve.mjs _site 8081   # guide + app + reports
```

## Status and honesty notes

- Phase 1 (this app) is implemented and verified by CI on every change.
- Phase 2 (family sync, grown-up AI helper, neural voices on Azure) is
  specified with `@wip` scenarios and a Bicep blueprint; it is not deployed.
- The agentic workflow sources (`.github/workflows/*.md`) need
  `gh aw compile` to produce their `.lock.yml` files before they run.
- No usability study with children has been run yet (PoC item P-02); the app
  makes no claim of benefit.
- Example children and the company Contoso are fictional.
