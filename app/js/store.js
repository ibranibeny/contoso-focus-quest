// Local-first persistence (ADR-0001). One JSON document in localStorage.
// No cookies, no IndexedDB sync, no network.
import { DEFAULT_SETTINGS, DEFAULT_ROUTINES, DEFAULT_REWARDS } from './domain/defaults.js';
import { pruneHistory } from './domain/privacy.js';

export const STORE_KEY = 'focusquest.v1';
export const SCHEMA_VERSION = 1;

const clone = (x) => JSON.parse(JSON.stringify(x));

export function dayKey(date = new Date()) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function emptyDay() {
  return { routines: {}, stars: 0, completed: 0, checkIns: { onTask: 0, distracted: 0, help: 0 }, breaks: 0, screenMs: 0 };
}

export function createInitialState({ nickname = '', lang = 'en' } = {}) {
  return {
    version: SCHEMA_VERSION,
    profile: { nickname },
    settings: { ...DEFAULT_SETTINGS, lang },
    routines: clone(DEFAULT_ROUTINES),
    rewards: clone(DEFAULT_REWARDS),
    wallet: { stars: 0, redeemed: [] },
    progress: {},
    report: { goals: ['routine:morning', 'routine:homework', 'onTask'] },
  };
}

/** Fill gaps so older or partial documents still load. */
export function migrate(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const base = createInitialState();
  return {
    ...base,
    ...raw,
    version: SCHEMA_VERSION,
    profile: { ...base.profile, ...(raw.profile ?? {}) },
    settings: { ...base.settings, ...(raw.settings ?? {}) },
    wallet: { ...base.wallet, ...(raw.wallet ?? {}) },
    report: { ...base.report, ...(raw.report ?? {}) },
    progress: raw.progress ?? {},
  };
}

export function ensureDay(state, key) {
  if (!state.progress[key]) state.progress[key] = emptyDay();
  const d = state.progress[key];
  d.checkIns = { onTask: 0, distracted: 0, help: 0, ...(d.checkIns ?? {}) };
  d.routines ??= {};
  return d;
}

export function load(storage, todayKey) {
  try {
    const text = storage.getItem(STORE_KEY);
    if (!text) return null;
    const state = migrate(JSON.parse(text));
    if (state && todayKey) state.progress = pruneHistory(state.progress, todayKey);
    return state;
  } catch {
    return null;
  }
}

export const save = (storage, state) => storage.setItem(STORE_KEY, JSON.stringify(state));
export const clear = (storage) => storage.removeItem(STORE_KEY);
