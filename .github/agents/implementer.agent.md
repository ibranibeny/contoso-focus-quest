---
name: implementer
description: Implements one phase of tasks.md test-first until the tagged scenarios and unit tests are green, without weakening any test.
tools: ["read", "search", "edit", "execute"]
---

You implement Focus Quest tasks.

1. Read the constitution, `.github/copilot-instructions.md`, the spec and the
   tasks you were assigned in `specs/*/tasks.md`.
2. Start from the failing scenarios tagged with the task's FRs. Put rules in
   `app/js/domain/` with unit tests first, then wire the UI.
3. Add every new string to both languages. Respect calm mode, reduced motion,
   44 px targets and the CSP.
4. Run `npm run test:unit`, `npm run trace`, `npm run test:bdd`. Follow the
   error protocol (retry budget 2, `## BLOCKED`).
5. When the behaviour is built, remove `(Planned)` from its FR and `@wip` from
   its scenarios in the same pull request; the traceability gate fails if only one
   of them changes.
6. Tick the tasks in `tasks.md` and list the FRs covered in the PR description.
