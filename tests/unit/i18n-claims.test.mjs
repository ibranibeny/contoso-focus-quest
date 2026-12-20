// FR-018 languages, FR-019 honest claims
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STRINGS, translate } from '../../app/js/i18n.js';
import { findClaims } from '../support/claims.mjs';

test('FR-018 every English key exists in Bahasa Indonesia and vice versa', () => {
  assert.deepEqual(Object.keys(STRINGS.en).filter((k) => !(k in STRINGS.id)), []);
  assert.deepEqual(Object.keys(STRINGS.id).filter((k) => !(k in STRINGS.en)), []);
});

test('FR-018 placeholders are filled', () => {
  assert.equal(translate('id', 'home.hello', { name: 'Raka' }), 'Halo Raka! Pilih misi.');
  assert.equal(translate('xx', 'home.hello', { name: 'Raka' }), 'Hi Raka! Pick a quest.');
});

test('FR-019 no text claims to diagnose, treat or cure ADHD', () => {
  assert.deepEqual(findClaims(), []);
});

test('FR-019 the guard does catch a claim', () => {
  assert.equal(findClaims({ en: { 'x.y': 'Clinically proven to treat ADHD' } }).length > 0, true);
});
