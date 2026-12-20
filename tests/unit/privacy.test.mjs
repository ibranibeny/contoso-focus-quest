// FR-013..FR-015 privacy by design
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import * as P from '../../app/js/domain/privacy.js';
import { createInitialState } from '../../app/js/store.js';

test('FR-014 nickname keeps letters only and at most 20 characters', () => {
  assert.equal(P.sanitizeNickname('Raka raka@example.com'), 'Raka');
  assert.equal(P.sanitizeNickname('Raka 2016'), 'Raka');
  assert.equal(P.sanitizeNickname('  Siti   Nur  '), 'Siti Nur');
  assert.equal(P.sanitizeNickname('Dewi Ayu Lestari Kusumawati'), 'Dewi Ayu Lestari Kus');
  assert.equal(P.sanitizeNickname('<script>'), 'script');
});

test('FR-014 the initial state contains no forbidden fields', () => {
  assert.deepEqual(P.findForbiddenKeys(createInitialState({ nickname: 'Raka' })), []);
  assert.deepEqual(P.findForbiddenKeys({ profile: { diagnosis: 'x' } }), ['$.profile.diagnosis']);
});

test('FR-015 history older than 30 days is pruned', () => {
  const kept = P.pruneHistory({ '2026-11-01': {}, '2026-11-25': {}, '2026-12-21': {} }, '2026-12-21');
  assert.deepEqual(Object.keys(kept), ['2026-11-25', '2026-12-21']);
});

async function files(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await files(p)); else if (/\.(js|css|html|webmanifest)$/.test(p)) out.push(p);
  }
  return out;
}

test('FR-013 the app references no other origin and pins a strict CSP', async () => {
  const html = await readFile('app/index.html', 'utf8');
  assert.match(html, /connect-src 'self'/);
  assert.match(html, /script-src 'self'/);
  for (const f of await files('app')) {
    const src = await readFile(f, 'utf8');
    const urls = (src.match(/https?:\/\/[^\s'"`)]+/g) ?? []).filter((u) => !u.startsWith('http://www.w3.org/'));
    assert.deepEqual(urls, [], `${f} references ${urls.join(', ')}`);
  }
});
