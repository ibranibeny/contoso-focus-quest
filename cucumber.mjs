// Cucumber.js configuration (default profile).
// Scenarios tagged @wip are specified but not built yet (Phase 2 or "(Planned)"
// requirements, see docs/adr/0005) and are skipped.
export default {
  paths: ['features/**/*.feature'],
  import: ['features/support/**/*.mjs', 'features/step_definitions/**/*.mjs'],
  tags: 'not @wip',
  strict: true,
  format: ['progress', 'html:reports/bdd-report.html', 'junit:reports/bdd-junit.xml'],
};
