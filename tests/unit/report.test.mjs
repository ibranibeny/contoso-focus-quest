// FR-012 daily report card
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as REP from '../../app/js/domain/report.js';
import { DEFAULT_ROUTINES } from '../../app/js/domain/defaults.js';

test('FR-012 goals are marked from the day', () => {
  const day = { routines: { morning: { done: ['m1', 'm2', 'm3', 'm4', 'm5'] } }, checkIns: { onTask: 2, distracted: 1, help: 0 }, breaks: 0 };
  const goal = (id) => REP.availableGoals(DEFAULT_ROUTINES).find((g) => g.id === id);
  assert.equal(REP.evaluateGoal(goal('routine:morning'), day, DEFAULT_ROUTINES), true);
  assert.equal(REP.evaluateGoal(goal('routine:homework'), day, DEFAULT_ROUTINES), false);
  assert.equal(REP.evaluateGoal(goal('onTask'), day, DEFAULT_ROUTINES), true);
  assert.equal(REP.evaluateGoal(goal('break'), day, DEFAULT_ROUTINES), false);
});

test('FR-012 at most three goals', () => {
  assert.deepEqual(REP.selectGoals(['a', 'b', 'c'], 'd'), ['a', 'b', 'c']);
  assert.deepEqual(REP.selectGoals(['a', 'b', 'c'], 'b'), ['a', 'c']);
});
