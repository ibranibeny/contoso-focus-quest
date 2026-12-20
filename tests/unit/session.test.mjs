// FR-007 brain breaks, FR-008 check-ins, FR-009 daily cap
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../../app/js/domain/session.js';

const settings = { checkInMinutes: 5, brainBreakMinutes: 15, dailyCapMinutes: 45 };

test('FR-008 check-in is due after the interval; 0 turns it off', () => {
  assert.equal(S.isCheckInDue(5 * 60000, settings), true);
  assert.equal(S.isCheckInDue(4 * 60000, settings), false);
  assert.equal(S.isCheckInDue(60 * 60000, { ...settings, checkInMinutes: 0 }), false);
});

test('FR-008 answers are counted and never change stars', () => {
  const day = { stars: 4, checkIns: { onTask: 0, distracted: 0, help: 0 } };
  const after = S.recordCheckIn(day, 'distracted');
  assert.equal(after.checkIns.distracted, 1);
  assert.equal(after.stars, 4);
  assert.throws(() => S.recordCheckIn(day, 'lazy'), RangeError);
});

test('FR-007 brain break due and moves rotate predictably', () => {
  assert.equal(S.isBrainBreakDue(15 * 60000, settings), true);
  assert.equal(S.moveFor(0), 'stars');
  assert.equal(S.moveFor(5), 'stars');
});

test('FR-009 daily cap and minutes left', () => {
  assert.equal(S.isOverDailyCap(45 * 60000, settings), true);
  assert.equal(S.minutesLeftToday(30 * 60000, settings), 15);
  assert.equal(S.minutesLeftToday(0, { dailyCapMinutes: 0 }), Infinity);
});

test('FR-009 a sleeping device is not counted as screen time', () => {
  assert.equal(S.boundedDelta(0, 60 * 60000), 2000);
  assert.equal(S.boundedDelta(null, 5), 0);
  assert.equal(S.boundedDelta(1000, 1250), 250);
});
