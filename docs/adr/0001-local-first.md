# ADR 0001: Local-first storage for Phase 1

- Status: accepted (2026-12-19)
- Context: children's data needs parental consent and special handling under
  COPPA, GDPR Art. 8 and Indonesia's PDP Law Art. 25. Phase 1 must be safe to
  pilot quickly.
- Decision: keep all data in `localStorage` on the family device. No accounts,
  analytics, ads or third-party requests; strict CSP.
- Consequences: no cross-device sync (Phase 2, FR-020); data is lost if the
  browser storage is cleared (grown-ups can export it); the grown-up check is a
  deterrent, not a security boundary.
