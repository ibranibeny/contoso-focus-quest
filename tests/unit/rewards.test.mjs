// FR-004..FR-006 token economy rules
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as W from '../../app/js/domain/rewards.js';

test('FR-005 fade plan: one star every N steps', () => {
  assert.equal(W.starsForSteps(3, 1), 3);
  assert.equal(W.starsForSteps(3, 2), 1);
  assert.equal(W.starsForSteps(7, 3), 2);
  assert.equal(W.starsForCompletion(4, 2), 1);
  assert.equal(W.starsForCompletion(3, 2), 0);
  assert.equal(W.stepsToNextStar(3, 2), 1);
});

test('FR-005 no randomness in reward rules (constitution principle III)', async () => {
  const src = await readFile(new URL('../../app/js/domain/rewards.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /Math\.random|getRandomValues|randomUUID|randomInt/);
});

test('FR-006 swapping needs a grown-up and enough stars', () => {
  const wallet = { stars: 12, redeemed: [] };
  const reward = { id: 'r1', cost: 10 };
  assert.equal(W.redeem(wallet, reward).reason, 'needs-grown-up');
  assert.equal(W.redeem({ stars: 5, redeemed: [] }, reward, { approvedByGrownUp: true }).reason, 'not-enough-stars');
  const ok = W.redeem(wallet, reward, { approvedByGrownUp: true, at: 1 });
  assert.equal(ok.wallet.stars, 2);
  assert.equal(ok.wallet.redeemed.length, 1);
  assert.equal(W.starsToGo(12, { cost: 25 }), 13);
});

test('FR-006 reward validation', () => {
  assert.deepEqual(W.validateReward({ text: 'Park', cost: 10 }), []);
  assert.ok(W.validateReward({ text: '', cost: 10 }).includes('name'));
  assert.ok(W.validateReward({ text: 'Park', cost: 0 }).includes('cost'));
});
