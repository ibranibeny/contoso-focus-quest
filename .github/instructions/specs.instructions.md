---
applyTo: "specs/**,.specify/**"
---

# Spec rules (SDD)

- Follow the Spec Kit layout: spec.md (what and why), plan.md (how),
  research.md, data-model.md, contracts/, quickstart.md, tasks.md.
- Requirements are numbered `FR-NNN` with MUST/MUST NOT/MAY and are testable.
  Numbers are unique across all `specs/*/spec.md`: Spec Kit numbers each new
  spec from FR-001, so renumber from the next free number.
- Phase 2 items say "(Phase 2)" right after the ID. Items that are specified but
  not built yet say "(Planned)"; the pull request that builds them removes the
  marker together with the `@wip` tags.
- Each child-facing requirement cites research with an evidence level. Record
  evidence against a feature next to the evidence for it.
- Mark unknowns as `[NEEDS CLARIFICATION: question]`; resolve them in the
  Clarifications section before planning.
- Success criteria are measurable and technology-agnostic; outcome claims wait
  for an evaluation (SC-007).
