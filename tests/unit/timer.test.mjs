// FR-003 visual timer maths
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../app/js/domain/timer.js';

test('FR-003 fraction left shrinks with elapsed time', () => {
  const t = T.createTimer(10 * 60000, 0);
  assert.equal(T.fractionLeft(t, 4 * 60000), 0.6);
  assert.equal(T.minutesLeft(T.remaining(t, 4 * 60000)), 6);
});

test('FR-003 pause freezes the timer and resume continues', () => {
  let t = T.createTimer(10 * 60000, 0);
  t = T.pause(t, 2 * 60000);
  assert.equal(T.remaining(t, 5 * 60000), 8 * 60000);
  t = T.resume(t, 5 * 60000);
  assert.equal(T.remaining(t, 6 * 60000), 7 * 60000);
});

test('FR-003 minutes round up with one second of tolerance', () => {
  assert.equal(T.minutesLeft(359000), 6);
  assert.equal(T.minutesLeft(360249), 6);
  assert.equal(T.minutesLeft(30000), 1);
  assert.equal(T.minutesLeft(500), 0);
});

test('FR-003 a finished timer never goes negative', () => {
  const t = T.createTimer(60000, 0);
  assert.equal(T.isDone(t, 61000), true);
  assert.equal(T.remaining(t, 99999), 0);
  assert.equal(T.formatClock(0), '0:00');
  assert.throws(() => T.createTimer(-1, 0), RangeError);
});
