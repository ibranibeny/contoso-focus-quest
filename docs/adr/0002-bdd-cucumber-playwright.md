# ADR 0002: Cucumber.js + Playwright (fake clock) + axe-core for BDD

- Status: accepted (2026-12-19)
- Context: scenarios must be readable by parents and teachers and must test
  time-based behaviour (timers, check-ins, daily limits) quickly.
- Decision: Gherkin features run by Cucumber.js; UI steps drive Chromium with
  Playwright and its fake clock, so "10 minutes pass" takes milliseconds;
  axe-core checks WCAG 2.2 A/AA rules inside the same run. Scenarios carry
  `@FR-NNN` tags; `scripts/trace.mjs` enforces coverage.
- Alternatives: playwright-bdd (viable), unit tests only (not readable by the
  people who own the behaviour).
- Consequences: one browser engine in CI; Safari and Firefox are checked
  manually before a pilot.
