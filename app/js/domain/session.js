// Session guardrails: self-monitoring check-ins (FR-008), brain breaks (FR-007)
// and the daily screen-time cap / natural stopping points (FR-009).

const due = (ms, minutes) => minutes > 0 && ms >= minutes * 60000;

export const isCheckInDue = (focusMsSinceCheckIn, settings) => due(focusMsSinceCheckIn, settings.checkInMinutes);
export const isBrainBreakDue = (focusMsSinceBreak, settings) => due(focusMsSinceBreak, settings.brainBreakMinutes);
export const isOverDailyCap = (screenMsToday, settings) => due(screenMsToday, settings.dailyCapMinutes);

export function minutesLeftToday(screenMsToday, settings) {
  if (!(settings.dailyCapMinutes > 0)) return Infinity;
  return Math.max(0, Math.ceil(settings.dailyCapMinutes - screenMsToday / 60000));
}

/**
 * Time accounting is driven by a ticking clock. A single tick never counts more
 * than `maxDeltaMs`, so a sleeping laptop or a frozen tab is not counted as
 * screen or focus time.
 */
export function boundedDelta(prev, now, maxDeltaMs = 2000) {
  if (prev == null) return 0;
  return Math.max(0, Math.min(maxDeltaMs, now - prev));
}

export const CHECKIN_ANSWERS = ['onTask', 'distracted', 'help'];

/** A check-in answer never changes stars (no penalty) - it only updates counts. */
export function recordCheckIn(day, answer) {
  if (!CHECKIN_ANSWERS.includes(answer)) throw new RangeError(`unknown answer ${answer}`);
  const checkIns = { onTask: 0, distracted: 0, help: 0, ...(day.checkIns ?? {}) };
  checkIns[answer] += 1;
  return { ...day, checkIns };
}

export const BREAK_MOVES = ['stars', 'giraffe', 'march', 'wall', 'windmill'];
/** Moves rotate in a fixed order so a break is predictable, never a lottery. */
export const moveFor = (breakCount) => BREAK_MOVES[breakCount % BREAK_MOVES.length];
