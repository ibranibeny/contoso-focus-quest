// Starter content. Grown-ups can change everything in parent mode.

export const DEFAULT_SETTINGS = Object.freeze({
  lang: 'en',
  sound: false,          // sounds are off by default (sensory safety)
  readAloud: false,
  calmMode: false,
  checkInMinutes: 5,     // self-monitoring prompt during focus steps (FR-008)
  brainBreakMinutes: 15, // movement break after this much focus time (FR-007)
  dailyCapMinutes: 45,   // natural stopping point for the day (FR-009)
  stepsPerStar: 1,       // fade plan for the token economy (FR-005)
});

export const ICONS = ['🛏️', '🪥', '👕', '🥣', '🎒', '🧹', '✏️', '🤸', '📖', '🛁', '🩳', '📚', '🧩', '🎨', '🎵', '🐶', '🌱', '🧦', '🍎', '💧'];
export const REWARD_ICONS = ['🍨', '🎲', '🏞️', '🍳', '🎨', '📚', '⚽', '🧸', '🎬', '🛝'];

export const DEFAULT_ROUTINES = [
  { id: 'morning', icon: '🌅', key: 'routine.morning', color: 'sun', steps: [
    { id: 'm1', icon: '🛏️', key: 'step.bed', minutes: 3 },
    { id: 'm2', icon: '🪥', key: 'step.teeth', minutes: 2 },
    { id: 'm3', icon: '👕', key: 'step.dress', minutes: 5 },
    { id: 'm4', icon: '🥣', key: 'step.breakfast', minutes: 15 },
    { id: 'm5', icon: '🎒', key: 'step.bag', minutes: 3 },
  ] },
  { id: 'homework', icon: '📚', key: 'routine.homework', color: 'sky', steps: [
    { id: 'h1', icon: '🧹', key: 'step.desk', minutes: 2 },
    { id: 'h2', icon: '✏️', key: 'step.math5', minutes: 10, focus: true },
    { id: 'h3', icon: '🤸', key: 'step.move', minutes: 2, kind: 'break' },
    { id: 'h4', icon: '✏️', key: 'step.math5more', minutes: 10, focus: true },
    { id: 'h5', icon: '📖', key: 'step.read10', minutes: 10, focus: true },
  ] },
  { id: 'bedtime', icon: '🌙', key: 'routine.bedtime', color: 'grape', steps: [
    { id: 'b1', icon: '🛁', key: 'step.bath', minutes: 10 },
    { id: 'b2', icon: '🩳', key: 'step.pyjamas', minutes: 3 },
    { id: 'b3', icon: '🪥', key: 'step.teeth', minutes: 2 },
    { id: 'b4', icon: '📚', key: 'step.story', minutes: 2 },
  ] },
];

export const DEFAULT_REWARDS = [
  { id: 'r1', icon: '🍨', key: 'reward.dessert', cost: 10 },
  { id: 'r2', icon: '🎲', key: 'reward.game', cost: 15 },
  { id: 'r3', icon: '🏞️', key: 'reward.park', cost: 25 },
];
