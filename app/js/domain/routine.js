// Routine ("quest") rules: Now/Next view (FR-001, FR-002) and step completion.

export const LIMITS = { maxSteps: 12, maxText: 60, minMinutes: 1, maxMinutes: 60, maxTitle: 30 };

const remainingSteps = (routine, doneIds) => routine.steps.filter((s) => !doneIds.includes(s.id));

/** The one step the child works on now, or null when the quest is complete. */
export const currentStep = (routine, doneIds) => remainingSteps(routine, doneIds)[0] ?? null;

/** Only one step of look-ahead: the screen never shows the whole list (FR-002). */
export const nextStep = (routine, doneIds) => remainingSteps(routine, doneIds)[1] ?? null;

export function visibleSteps(routine, doneIds) {
  return { now: currentStep(routine, doneIds), next: nextStep(routine, doneIds) };
}

/** Steps are completed in order. Completing anything other than "now" is ignored. */
export function completeStep(routine, doneIds, stepId) {
  const now = currentStep(routine, doneIds);
  if (!now || now.id !== stepId) return { doneIds, completed: false };
  return { doneIds: [...doneIds, stepId], completed: true };
}

export function progress(routine, doneIds) {
  const total = routine.steps.length;
  const done = routine.steps.filter((s) => doneIds.includes(s.id)).length;
  return { done, total, left: total - done, fraction: total ? done / total : 0 };
}

export const isComplete = (routine, doneIds) => routine.steps.length > 0 && routine.steps.every((s) => doneIds.includes(s.id));

/** Validation used by the grown-up editor (FR-011). Returns a list of error codes. */
export function validateRoutine(routine, label = (x) => x.text ?? '') {
  const errors = [];
  const title = String(routine.title ?? routine.key ?? '').trim();
  if (!title) errors.push('title');
  if (!Array.isArray(routine.steps) || routine.steps.length < 1 || routine.steps.length > LIMITS.maxSteps) errors.push('steps');
  for (const s of routine.steps ?? []) {
    const text = String(label(s) ?? '').trim();
    if (!text || text.length > LIMITS.maxText) { errors.push('text'); break; }
  }
  for (const s of routine.steps ?? []) {
    const m = Number(s.minutes);
    if (!Number.isInteger(m) || m < LIMITS.minMinutes || m > LIMITS.maxMinutes) { errors.push('minutes'); break; }
  }
  return errors;
}

export function moveStep(steps, index, delta) {
  const to = index + delta;
  if (to < 0 || to >= steps.length) return steps;
  const copy = steps.slice();
  const [item] = copy.splice(index, 1);
  copy.splice(to, 0, item);
  return copy;
}
