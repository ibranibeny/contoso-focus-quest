---
applyTo: "features/**"
---

# Gherkin rules (BDD)

- Write declarative scenarios about behaviour and outcomes ("Raka taps Done"),
  not UI mechanics ("click the green button at the bottom"). 3-5 steps each.
- One rule per scenario. Name the scenario after the rule it proves.
- Tag every scenario (or its feature) with the requirement it proves:
  `@FR-NNN`. Add `@ui` when it needs a browser, `@domain` when it does not.
- Unbuilt behaviour is tagged `@wip`: Phase 2 scenarios live in `features/phase2/`;
  scenarios for a `(Planned)` requirement live with the feature they extend.
- Use the example children from the spec (Raka) and starter quests; never use
  real names, schools or health information.
- Reuse existing steps in `features/step_definitions/` before adding new ones;
  keep Cucumber expressions free of `(`, `)` and `/`.
- After any change run `npm run trace` and `npm run test:bdd`.
