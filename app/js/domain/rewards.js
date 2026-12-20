// Token economy (FR-004..FR-006). Deliberately deterministic: the same actions
// always earn the same stars. No random, "mystery" or loot-box style rewards
// (constitution principle III). A unit test fails if randomness appears here.

/** Stars to award right after the child completes their `completedCount`-th step today. */
export function starsForCompletion(completedCount, stepsPerStar = 1) {
  const n = Math.max(1, Math.floor(stepsPerStar));
  return completedCount > 0 && completedCount % n === 0 ? 1 : 0;
}

/** Total stars a run of `completedCount` steps earns under a fade plan. */
export const starsForSteps = (completedCount, stepsPerStar = 1) => Math.floor(completedCount / Math.max(1, Math.floor(stepsPerStar)));

/** Steps still needed before the next star. */
export function stepsToNextStar(completedCount, stepsPerStar = 1) {
  const n = Math.max(1, Math.floor(stepsPerStar));
  return n - (completedCount % n);
}

export const canRedeem = (balance, reward) => balance >= reward.cost;
export const starsToGo = (balance, reward) => Math.max(0, reward.cost - balance);

/** Swapping stars for a real-life reward always needs a grown-up (FR-006). */
export function redeem(wallet, reward, { approvedByGrownUp = false, at = Date.now() } = {}) {
  if (!approvedByGrownUp) return { ok: false, reason: 'needs-grown-up', wallet };
  if (!canRedeem(wallet.stars, reward)) return { ok: false, reason: 'not-enough-stars', wallet };
  return {
    ok: true,
    wallet: { stars: wallet.stars - reward.cost, redeemed: [...wallet.redeemed, { rewardId: reward.id, cost: reward.cost, at }] },
  };
}

export const MAX_REWARD_COST = 200;
export function validateReward(r) {
  const errors = [];
  if (!String(r.text ?? r.key ?? '').trim()) errors.push('name');
  if (!Number.isInteger(Number(r.cost)) || r.cost < 1 || r.cost > MAX_REWARD_COST) errors.push('cost');
  return errors;
}
