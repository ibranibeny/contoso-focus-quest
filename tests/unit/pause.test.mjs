// FR-023, FR-024 pause and resume a quest
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canPause, isPaused, pause, resume } from '../../app/js/domain/pause.js';
import { currentStep } from '../../app/js/domain/routine.js';
import { DEFAULT_ROUTINES } from '../../app/js/domain/defaults.js';

const homework = DEFAULT_ROUTINES.find((r) => r.id === 'homework');
// Raka finished "Clear your desk" and is on "Do 5 maths problems".
const onMaths = Object.freeze({ done: ['h1'], stars: 1, startedAt: 1000 });

test('FR-023 a quest in progress can be paused, and the time is recorded', () => {
  assert.equal(canPause(homework, onMaths), true);
  const paused = pause(homework, onMaths, 5000);
  assert.equal(isPaused(paused), true);
  assert.equal(paused.pausedAt, 5000);
});

test('FR-023 a quest that has not started or is complete cannot be paused', () => {
  assert.equal(canPause(homework, undefined), false);
  const complete = { done: homework.steps.map((s) => s.id), stars: 5 };
  assert.equal(canPause(homework, complete), false);
  assert.equal(pause(homework, complete, 5000), complete);
});

test('FR-023 pausing twice keeps the first pause', () => {
  const once = pause(homework, onMaths, 5000);
  assert.equal(pause(homework, once, 9000), once);
});

test('FR-024 carrying on continues at the same step and clears the pause', () => {
  const back = resume(pause(homework, onMaths, 5000), 9000);
  assert.equal(isPaused(back), false);
  assert.equal(back.resumedAt, 9000);
  assert.deepEqual(back.done, ['h1']);
  assert.equal(currentStep(homework, back.done).id, 'h2');
});

test('FR-024 carrying on with a quest that is not paused changes nothing', () => {
  assert.equal(resume(onMaths, 9000), onMaths);
});

test('SC-009 pausing and carrying on never change stars', () => {
  const back = resume(pause(homework, onMaths, 5000), 9000);
  assert.equal(back.stars, onMaths.stars);
});
