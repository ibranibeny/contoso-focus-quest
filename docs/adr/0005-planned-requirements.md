# ADR 0005: Planned requirements let the spec merge before the code

- Status: accepted (2026-12-20)
- Context: Gate 1 approves a spec pull request before any implementation starts.
  The requirements agent writes new `FR-NNN` items with `@wip` scenarios, but the
  traceability gate failed every requirement without a runnable scenario, so a
  spec pull request could never pass CI. The gate also read only
  `specs/001-focus-quest/spec.md`, so a new Spec Kit feature folder would have
  produced "unknown requirement" failures. Both gaps surfaced while writing the
  hands-on guidance on 20 December 2026.
- Decision: a requirement that is specified but not built says `(Planned)` right
  after its ID. The gate reads every `specs/*/spec.md`, requires `@wip` scenarios
  (and no runnable ones) for `(Planned)` and `(Phase 2)` items, rejects duplicate
  FR numbers across specs, and keeps failing built requirements without a
  runnable scenario. The pull request that builds the behaviour removes the
  marker and the `@wip` tags together.
- Consequences: spec pull requests pass CI and can be merged at Gate 1; the
  dashboard counts only built requirements; Spec Kit specs must be renumbered
  from the next free FR number.
