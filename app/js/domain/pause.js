// Pause and resume a quest (FR-023, FR-024). A pause lives in today's quest
// entry, so it ends with the day. Pausing never changes finished steps or stars
// (constitution III): it only records when the quest was put on hold.
import { isComplete } from './routine.js';

export const isPaused = (entry) => entry?.pausedAt != null;

/** A quest can be paused once a step is finished today and until it is complete. */
export function canPause(routine, entry) {
  return Boolean(entry) && !isPaused(entry) && !isComplete(routine, entry.done ?? []);
}

/** Returns a new entry with the pause, or the same entry when it cannot be paused. */
export function pause(routine, entry, at) {
  if (!canPause(routine, entry)) return entry;
  return { ...entry, pausedAt: at };
}

/** Carrying on keeps the finished steps and stars and records when it happened. */
export function resume(entry, at) {
  if (!isPaused(entry)) return entry;
  const { pausedAt, ...rest } = entry;
  return { ...rest, resumedAt: at };
}
