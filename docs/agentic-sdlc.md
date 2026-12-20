# Working agreement: agentic SDLC for Focus Quest

Agents do the work. Signals move it. Humans decide.

| Stage | Who acts | Signal that starts it | Output | Human gate |
|---|---|---|---|---|
| 1. Discover | Parent, teacher, team (example mapping) | A need or an evidence-watch issue | Issue labelled `requirement` | Team agrees the issue is in scope |
| 2. Specify | Requirements agent (`requirement-intake.md`) with Spec Kit | `issues: labeled requirement` | Spec PR: FRs + `@wip` scenarios | **Gate 1: product owner approves the spec PR** |
| 3. Plan | Developer with Spec Kit (`/speckit-plan`, `/speckit-tasks`) | Spec PR merged | plan.md, tasks.md, issues | Developer reviews the plan |
| 4. Build | Copilot cloud agent with the `implementer` custom agent | Issue assigned to Copilot | Draft PR on a `copilot/` branch | Approve and run workflows for agent pushes |
| 5. Verify | `ci.yml` gates, `child-safety-review.md`, Copilot code review | `pull_request` | Checks, reviews, BDD report | - |
| 6. Fix | `ci-doctor.md` diagnosis, Copilot on the PR | `workflow_run` failed | Issue with diagnosis, fix commits | - |
| 7. Release | Human reviewer | All checks green | Merge to `main` | **Gate 2: a reviewer who is not the author merges** |
| 8. Deploy | `ci.yml` deploy job | `push` to `main` after `verify` | GitHub Pages (Phase 1); Azure via OIDC (Phase 2) | **Gate 3: production environment approval (Phase 2)** |
| 9. Learn | Parents and teachers, `evidence-watch.md` | Feedback issue, monthly schedule | New `requirement` issue | Team decides whether it becomes a requirement |

Rules agents must never break are in `.github/copilot-instructions.md`.
The constitution (`.specify/memory/constitution.md`) wins over everything.
