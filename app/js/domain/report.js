// Daily report card (FR-012): a home-school bridge. Up to three goals, each
// marked from today's own data. The teacher column is left blank on purpose.

export const MAX_GOALS = 3;

export function availableGoals(routines) {
  return [
    ...routines.map((r) => ({ id: `routine:${r.id}`, kind: 'routine', routineId: r.id })),
    { id: 'onTask', kind: 'onTask' },
    { id: 'break', kind: 'break' },
  ];
}

export function evaluateGoal(goal, day, routines) {
  const d = day ?? {};
  if (goal.kind === 'routine') {
    const r = routines.find((x) => x.id === goal.routineId);
    const done = d.routines?.[goal.routineId]?.done ?? [];
    return !!r && r.steps.length > 0 && r.steps.every((s) => done.includes(s.id));
  }
  if (goal.kind === 'onTask') {
    const c = { onTask: 0, distracted: 0, help: 0, ...(d.checkIns ?? {}) };
    const answered = c.onTask + c.distracted + c.help;
    return answered > 0 && c.onTask / answered >= 0.5;
  }
  if (goal.kind === 'break') return (d.breaks ?? 0) > 0;
  return false;
}

export function selectGoals(selected, goalId) {
  if (selected.includes(goalId)) return selected.filter((g) => g !== goalId);
  return selected.length >= MAX_GOALS ? selected : [...selected, goalId];
}

export function buildReportLines({ name, dateLabel, goals, day, routines, labelFor, yes, no, title }) {
  const lines = [`${title} - ${name} - ${dateLabel}`];
  for (const g of goals) lines.push(`${evaluateGoal(g, day, routines) ? '[x]' : '[ ]'} ${labelFor(g)} (${evaluateGoal(g, day, routines) ? yes : no})`);
  return lines;
}
