// Visual timer maths (FR-003). Pure functions: the caller passes "now" in ms,
// so the same code runs in the browser, in unit tests and in BDD scenarios.

/** Create a timer for `totalMs` that starts at `startedAt` (ms since epoch). */
export function createTimer(totalMs, startedAt) {
  if (!Number.isFinite(totalMs) || totalMs < 0) throw new RangeError('totalMs must be >= 0');
  return { totalMs, startedAt, pausedAt: null, pausedMs: 0 };
}

/** Milliseconds that have counted towards the timer (pauses excluded). */
export function elapsed(t, now) {
  const end = t.pausedAt ?? now;
  return Math.max(0, Math.min(t.totalMs, end - t.startedAt - t.pausedMs));
}

export const remaining = (t, now) => t.totalMs - elapsed(t, now);

/** 1 = full picture, 0 = empty. Drives the shrinking "time pie". */
export const fractionLeft = (t, now) => (t.totalMs === 0 ? 0 : remaining(t, now) / t.totalMs);

export const isDone = (t, now) => remaining(t, now) <= 0;
export const isPaused = (t) => t.pausedAt != null;

export function pause(t, now) {
  return t.pausedAt != null ? t : { ...t, pausedAt: now };
}

export function resume(t, now) {
  return t.pausedAt == null ? t : { ...t, pausedMs: t.pausedMs + (now - t.pausedAt), pausedAt: null };
}

/** Whole minutes left, rounded up (5:59 shows "6 min"), with 1 s of tolerance so 6:00.2 is still "6 min". */
export const minutesLeft = (ms) => Math.max(0, Math.ceil((ms - 1000) / 60000));

export function formatClock(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
