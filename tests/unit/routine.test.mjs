// FR-001 / FR-002 one step at a time, FR-011 editor validation
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../../app/js/domain/routine.js';

const quest = { id: 'q', title: 'Test', steps: [1, 2, 3, 4].map((n) => ({ id: `s${n}`, text: `Step ${n}`, minutes: 2 })) };

test('FR-001 FR-002 only "now" and "next" are visible', () => {
  const v = R.visibleSteps(quest, ['s1']);
  assert.equal(v.now.id, 's2');
  assert.equal(v.next.id, 's3');
});

test('FR-001 steps complete in order only', () => {
  assert.equal(R.completeStep(quest, [], 's2').completed, false);
  const r = R.completeStep(quest, [], 's1');
  assert.deepEqual(r.doneIds, ['s1']);
});

test('FR-002 the last step has no next step', () => {
  const v = R.visibleSteps(quest, ['s1', 's2', 's3']);
  assert.equal(v.now.id, 's4');
  assert.equal(v.next, null);
  assert.equal(R.isComplete(quest, ['s1', 's2', 's3', 's4']), true);
});

test('FR-011 validation catches bad quests', () => {
  assert.deepEqual(R.validateRoutine(quest), []);
  assert.ok(R.validateRoutine({ ...quest, title: ' ' }).includes('title'));
  assert.ok(R.validateRoutine({ ...quest, steps: [] }).includes('steps'));
  assert.ok(R.validateRoutine({ ...quest, steps: [{ id: 'x', text: 'ok', minutes: 90 }] }).includes('minutes'));
  assert.ok(R.validateRoutine({ ...quest, steps: [{ id: 'x', text: 'x'.repeat(61), minutes: 5 }] }).includes('text'));
});

test('FR-011 steps can be reordered', () => {
  assert.deepEqual(R.moveStep(['a', 'b', 'c'], 2, -1), ['a', 'c', 'b']);
  assert.deepEqual(R.moveStep(['a', 'b'], 0, -1), ['a', 'b']);
});
