# Quickstart: run and validate Focus Quest

## Prerequisites

- Node.js 22 or later (CI uses Node 24)
- Git

## Run the app

```bash
npm install
npm start            # serves app/ on http://127.0.0.1:8080/
```

Open `http://127.0.0.1:8080/index.html`. Add `?demo=1` on an empty device to
load sample data (it never overwrites existing data).

## Validate (the same gates CI runs)

```bash
npx playwright install chromium   # first time only
npm run test:unit                 # domain rules (node:test)
npm run trace                     # every phase 1 FR has a runnable scenario
npm run test:bdd                  # Gherkin scenarios in Chromium + axe-core
```

Reports are written to `reports/`: `bdd-report.html`, `bdd-junit.xml`,
`traceability.md`.

## Manual checks before a pilot

1. Turn on the system "reduce motion" setting: nothing moves.
2. Use a screen reader (NVDA, VoiceOver or TalkBack) through one quest.
3. Put the device to sleep during a step: screen time does not jump.
4. Delete all data in grown-up mode: the welcome screen returns.
