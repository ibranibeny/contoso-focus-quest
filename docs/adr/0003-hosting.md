# ADR 0003: GitHub Pages for Phase 1, Azure for Phase 2

- Status: accepted (2026-12-19)
- Context: Phase 1 is static with no backend. Phase 2 needs parent sign-in,
  an API, a database and AI services.
- Decision: deploy Phase 1 to GitHub Pages from the CI pipeline after all gates
  pass. Phase 2 uses Azure Static Web Apps Standard (custom OpenID Connect
  provider and a linked Container Apps backend), Cosmos DB serverless, Key Vault,
  Azure OpenAI and AI Speech in Southeast Asia, deployed with GitHub OIDC (see
  `infra/main.bicep`).
- Consequences: Static Web Apps pull-request previews are public and do not get
  the linked backend, so previews use test data only. Region choice for family
  data needs a data-residency decision (PoC P-01).
