// Traceability gate rules (ADR 0005). Each case builds a tiny repository in a
// temporary folder and runs scripts/trace.mjs there, exactly as CI does.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const TRACE = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'scripts', 'trace.mjs');

function runTrace(files) {
  const dir = mkdtempSync(join(tmpdir(), 'trace-'));
  try {
    for (const d of ['specs', 'features', 'tests/unit']) mkdirSync(join(dir, d), { recursive: true });
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      writeFileSync(join(dir, path), text);
    }
    const r = spawnSync(process.execPath, [TRACE], { cwd: dir, encoding: 'utf8', env: { ...process.env, GITHUB_STEP_SUMMARY: '' } });
    return { code: r.status, out: `${r.stdout}${r.stderr}` };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const spec = (...lines) => `# Spec\n\n## Requirements\n\n${lines.join('\n')}\n`;
const feature = (tags) => `Feature: Example\n\n  ${tags}\n  Scenario: Something happens\n    Given a thing\n    Then it happens\n`;

test('a built requirement with a runnable scenario passes', () => {
  const r = runTrace({ 'specs/001-a/spec.md': spec('- **FR-901**: The app MUST do one thing.'), 'features/a.feature': feature('@FR-901') });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /No gaps/);
});

test('a built requirement without a runnable scenario fails', () => {
  const r = runTrace({ 'specs/001-a/spec.md': spec('- **FR-901**: The app MUST do one thing.'), 'features/a.feature': feature('@FR-901 @wip') });
  assert.equal(r.code, 1);
  assert.match(r.out, /FR-901 has no runnable scenario/);
});

test('a planned requirement with only @wip scenarios passes, so a spec pull request can merge first', () => {
  const r = runTrace({ 'specs/001-a/spec.md': spec('- **FR-901** (Planned): The app MUST do one thing.'), 'features/a.feature': feature('@FR-901 @wip') });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /0 built, 1 planned/);
});

test('a planned requirement without a @wip scenario fails', () => {
  const r = runTrace({ 'specs/001-a/spec.md': spec('- **FR-901** (Planned): The app MUST do one thing.') });
  assert.equal(r.code, 1);
  assert.match(r.out, /FR-901 \(Planned\) has no @wip scenario/);
});

test('a planned requirement that already has runnable scenarios fails until the marker is removed', () => {
  const r = runTrace({ 'specs/001-a/spec.md': spec('- **FR-901** (Planned): The app MUST do one thing.'), 'features/a.feature': feature('@FR-901') });
  assert.equal(r.code, 1);
  assert.match(r.out, /marked \(Planned\) but has runnable scenarios/);
});

test('the same FR number in two specs fails', () => {
  const r = runTrace({
    'specs/001-a/spec.md': spec('- **FR-901**: The app MUST do one thing.'),
    'specs/002-b/spec.md': spec('- **FR-901**: The app MUST do another thing.'),
    'features/a.feature': feature('@FR-901'),
  });
  assert.equal(r.code, 1);
  assert.match(r.out, /FR-901 is defined in specs[\\/]001-a[\\/]spec\.md and specs[\\/]002-b[\\/]spec\.md/);
});

test('a scenario tag for a requirement no spec defines fails', () => {
  const r = runTrace({ 'specs/001-a/spec.md': spec('- **FR-901**: The app MUST do one thing.'), 'features/a.feature': feature('@FR-901 @FR-999') });
  assert.equal(r.code, 1);
  assert.match(r.out, /unknown requirement tag .*@FR-999/);
});
