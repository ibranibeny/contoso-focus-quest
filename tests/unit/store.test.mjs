import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, migrate, load, save, clear, STORE_KEY, dayKey } from '../../app/js/store.js';

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

test('defaults: sounds off, check-in 5, break 15, cap 45, 1 step per star', () => {
  const s = createInitialState();
  assert.deepEqual([s.settings.sound, s.settings.checkInMinutes, s.settings.brainBreakMinutes, s.settings.dailyCapMinutes, s.settings.stepsPerStar], [false, 5, 15, 45, 1]);
});

test('save, load and clear round-trip', () => {
  const st = memory();
  save(st, createInitialState({ nickname: 'Raka' }));
  assert.equal(load(st, '2026-12-21').profile.nickname, 'Raka');
  clear(st);
  assert.equal(st.getItem(STORE_KEY), null);
  assert.equal(load(st), null);
});

test('migrate fills gaps and rejects junk', () => {
  assert.equal(migrate(null), null);
  assert.equal(migrate({ profile: { nickname: 'A' } }).settings.dailyCapMinutes, 45);
  assert.equal(dayKey(new Date(2026, 11, 1)), '2026-12-01');
});
