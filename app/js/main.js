// Focus Quest - child mode + grown-up mode. Local-first, no network.
import { translate, LANGS } from './i18n.js';
import * as T from './domain/timer.js';
import * as R from './domain/routine.js';
import * as W from './domain/rewards.js';
import * as S from './domain/session.js';
import * as P from './domain/privacy.js';
import * as REP from './domain/report.js';
import * as PZ from './domain/pause.js';
import { ICONS, REWARD_ICONS } from './domain/defaults.js';
import { load, save, clear, createInitialState, dayKey, ensureDay } from './store.js';
import { h, s, $ } from './ui/dom.js';
import { mascot } from './ui/mascot.js';

const params = new URLSearchParams(location.search);
// ?demo=1 runs the app on sample data for visitors (for example inside the guide).
// Demo data lives under its own key, so the demo never reads, changes or deletes
// a family's real data on the same device. ?reset=1 starts the demo afresh.
const DEMO = params.has('demo');
const withPrefix = (s, p) => ({ getItem: (k) => s.getItem(p + k), setItem: (k, v) => s.setItem(p + k, v), removeItem: (k) => s.removeItem(p + k) });
const storage = DEMO ? withPrefix(window.localStorage, 'demo:') : window.localStorage;
if (DEMO && params.has('reset')) clear(storage);
const now = () => Date.now();
let state = load(storage, dayKey(new Date(now())));
if (!state && DEMO) {
  state = createInitialState({ nickname: 'Raka', lang: params.get('lang') === 'id' ? 'id' : 'en' });
  const d = ensureDay(state, dayKey(new Date(now())));
  d.routines.morning = { done: ['m1', 'm2', 'm3', 'm4', 'm5'], stars: 5, startedAt: now() };
  d.routines.homework = { done: ['h1'], stars: 1, startedAt: now() };
  Object.assign(d, { stars: 6, completed: 6, breaks: 1, screenMs: 12 * 60000, checkIns: { onTask: 3, distracted: 1, help: 0 } });
  state.wallet.stars = 12;
  for (let i = 1; i <= 6; i += 1) {
    const past = new Date(now());
    past.setDate(past.getDate() - i);
    state.progress[dayKey(past)] = { routines: {}, stars: [8, 5, 9, 4, 7, 6][i - 1], completed: 0, checkIns: { onTask: 0, distracted: 0, help: 0 }, breaks: 0, screenMs: 0 };
  }
  save(storage, state);
}

// Runtime-only values (never persisted).
const rt = {
  timer: null, timerStepId: null, timeUpShown: false, welcome: '',
  focusSinceBreak: 0, focusSinceCheckIn: 0, lastTick: null, lastSave: 0,
  parentUnlocked: false, breakReturn: '#/home', breakTimer: null, resumeAfterBreak: false,
  snoozeBreakUntil: 0, calm: null, route: '', praise: '',
};

const main = $('#main');
const live = $('#live');
const dialog = $('#dialog');
const CHILD_ROUTES = ['home', 'quest', 'done', 'break', 'calm', 'rewards'];
// The pie is a circle of r = 22.5 drawn with a 45-wide stroke, so a dash of
// (fraction x circumference) paints a wedge of exactly that fraction.
const PIE_C = 2 * Math.PI * 22.5;

// ---------- helpers ----------
const t = (key, vars) => translate(state?.settings?.lang ?? 'en', key, vars);
const label = (item) => (item?.text ? item.text : t(item?.key ?? ''));
const persist = () => state && save(storage, state);
const today = () => ensureDay(state, dayKey(new Date(now())));
const routineById = (id) => state.routines.find((r) => r.id === id);
const doneIdsFor = (rid) => today().routines[rid]?.done ?? [];
let hasNavigated = false; // becomes true after the first in-app navigation
const go = (hash) => { if (location.hash === hash) route(); else location.hash = hash; };
const reduceMotion = () => state?.settings?.calmMode || matchMedia('(prefers-reduced-motion: reduce)').matches;

function announce(text) {
  live.textContent = '';
  setTimeout(() => { live.textContent = text; }, 30);
}

function chime(freq = 660) {
  if (!state?.settings?.sound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1);
  } catch { /* audio is optional */ }
}

function localVoice() {
  const voices = window.speechSynthesis?.getVoices?.() ?? [];
  const lang = state.settings.lang === 'id' ? 'id' : 'en';
  // Only on-device voices: the step text never leaves the device.
  return voices.find((v) => v.localService && v.lang?.toLowerCase().startsWith(lang)) ?? null;
}

function speak(text) {
  const voice = localVoice();
  if (!voice) { announce(t('settings.noVoice')); return; }
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.rate = 0.9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

// ---------- layout ----------
function setMode(mode) {
  document.body.dataset.mode = mode;
  document.body.classList.toggle('calm', !!state?.settings?.calmMode);
  document.documentElement.lang = state?.settings?.lang ?? 'en';
  renderChrome();
}

function renderChrome() {
  const top = $('#topbar');
  const tabs = $('#tabbar');
  top.replaceChildren();
  tabs.replaceChildren();
  if (!state) return;
  top.append(
    h('a', { href: '#/home', class: 'brand', 'aria-label': `${t('app.title')}, ${t('nav.home')}` },
      mascot({ size: 36 }), h('span', { class: 'brand-name' }, t('app.title'))),
    h('a', { href: '#/rewards', class: 'star-pill', id: 'starPill', 'data-testid': 'star-balance', 'aria-label': t('rewards.balance', { n: state.wallet.stars }) },
      h('span', { 'aria-hidden': 'true' }, '⭐'), h('span', { class: 'star-count' }, String(state.wallet.stars))),
  );
  if (document.body.dataset.mode !== 'child') return;
  const item = (href, icon, text, key) => h('a', { href, class: `tab${rt.route === key ? ' active' : ''}`, 'aria-current': rt.route === key ? 'page' : null },
    h('span', { class: 'tab-icon', 'aria-hidden': 'true' }, icon), h('span', { class: 'tab-text' }, text));
  tabs.append(
    item('#/home', '🗺️', t('nav.home'), 'home'),
    item('#/rewards', '⭐', t('nav.rewards'), 'rewards'),
    item('#/calm', '🫧', t('nav.calm'), 'calm'),
    item('#/parent', '🔒', t('nav.grownup'), 'parent'),
  );
}

function screen(title, ...children) {
  const parts = children.flat(Infinity).filter((c) => c != null && c !== false);
  main.replaceChildren(h('h1', { class: 'screen-title', id: 'screenTitle', tabindex: '-1' }, title), ...parts);
  main.dataset.ready = 'true';
  // Move focus to the new screen's title for keyboard and screen-reader users,
  // but not on the first screen: a page that has just loaded (or is embedded in
  // another page) must not pull focus away from where the user is.
  if (hasNavigated) $('#screenTitle')?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function updateStarPill() {
  const pill = $('#starPill');
  if (!pill) return;
  pill.setAttribute('aria-label', t('rewards.balance', { n: state.wallet.stars }));
  pill.querySelector('.star-count').textContent = String(state.wallet.stars);
  if (!reduceMotion()) { pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); }
}

// ---------- dialogs ----------
function openDialog(content, { onClose, testid = 'dialog' } = {}) {
  dialog.replaceChildren(content);
  dialog.dataset.testid = testid;
  // A close event queued by an earlier dialog must not close this one.
  dialog.onclose = () => { if (dialog.open) return; dialog.replaceChildren(); onClose?.(); };
  if (!dialog.open) dialog.showModal();
  const first = dialog.querySelector('[autofocus], input, button');
  first?.focus();
}
const closeDialog = () => { if (dialog.open) dialog.close(); };

function grownUpGate(onSuccess, onCancel) {
  const a = 3 + Math.floor(Math.random() * 7);
  const b = 3 + Math.floor(Math.random() * 7);
  const msg = h('p', { class: 'form-error', role: 'alert' });
  const input = h('input', { id: 'gateAnswer', type: 'number', inputmode: 'numeric', autocomplete: 'off', required: true });
  let passed = false;
  const form = h('form', { class: 'dialog-body', method: 'dialog', onsubmit: (e) => {
    e.preventDefault();
    if (Number(input.value) === a * b) { passed = true; closeDialog(); }
    else { msg.textContent = t('gate.wrong'); input.select(); }
  } },
  h('h2', { id: 'gateTitle' }, '🔒 ', t('gate.title')),
  h('p', { class: 'gate-question', 'data-testid': 'gate-question', dataset: { a, b } }, t('gate.question', { a, b })),
  h('label', { for: 'gateAnswer' }, t('gate.answer')), input, msg,
  h('div', { class: 'button-row' },
    h('button', { type: 'button', class: 'btn ghost', onclick: () => closeDialog() }, t('gate.cancel')),
    h('button', { type: 'submit', class: 'btn primary' }, t('gate.go'))));
  openDialog(form, { testid: 'gate', onClose: () => (passed ? onSuccess() : onCancel?.()) });
}

function guard(render) {
  return (...args) => {
    if (rt.parentUnlocked) { render(...args); return; }
    setMode('parent');
    screen(t('gate.title'), h('p', {}, '🔒'));
    grownUpGate(() => { rt.parentUnlocked = true; render(...args); }, () => go('#/home'));
  };
}

// ---------- tick: timers, check-ins, breaks, screen time ----------
function tick() {
  if (!state) return;
  const tNow = now();
  const delta = S.boundedDelta(rt.lastTick, tNow);
  rt.lastTick = tNow;
  const childRoute = CHILD_ROUTES.includes(rt.route) && document.visibilityState !== 'hidden';
  if (childRoute) {
    const day = today();
    day.screenMs += delta;
    if (tNow - rt.lastSave > 5000) { rt.lastSave = tNow; persist(); }
    if (S.isOverDailyCap(day.screenMs, state.settings) && !dialog.open) { persist(); go('#/stop'); return; }
  }
  if (rt.route === 'quest' && rt.timer) updateTimer(tNow, delta);
  if (rt.route === 'break' && rt.breakTimer) updateBreakTimer(tNow);
}

function updateTimer(tNow, delta) {
  const tm = rt.timer;
  // Focus time keeps counting after "time's up" while the child is still working
  // on the step; it stops while paused or while a dialog is open.
  const counting = !T.isPaused(tm);
  const step = currentQuestStep();
  if (counting && step?.focus && !dialog.open) {
    rt.focusSinceBreak += delta;
    rt.focusSinceCheckIn += delta;
  }
  drawTimer(tNow);
  if (T.isDone(tm, tNow) && !rt.timeUpShown) {
    rt.timeUpShown = true;
    const note = $('#timeUp');
    if (note) note.textContent = t('quest.timeUp');
    announce(t('quest.timeUp'));
    chime(523);
  }
  if (dialog.open || !step?.focus) return;
  if (S.isBrainBreakDue(rt.focusSinceBreak, state.settings) && tNow >= rt.snoozeBreakUntil) offerBreak();
  else if (S.isCheckInDue(rt.focusSinceCheckIn, state.settings)) openCheckIn();
}

function drawTimer(tNow) {
  const tm = rt.timer;
  const ring = $('#timerPie');
  if (!tm || !ring) return;
  const frac = T.fractionLeft(tm, tNow);
  const left = T.remaining(tm, tNow);
  const circumference = PIE_C;
  ring.style.strokeDasharray = `${(frac * circumference).toFixed(2)} ${circumference.toFixed(2)}`;
  const text = t('quest.minLeft', { n: T.minutesLeft(left) });
  const meter = $('#timerMeter');
  meter.setAttribute('aria-valuenow', String(Math.round(frac * 100)));
  meter.setAttribute('aria-valuetext', text);
  $('#timerLeft').textContent = text;
  $('#timerClock').textContent = T.formatClock(left);
  const btn = $('#timerToggle');
  if (btn) {
    const paused = T.isPaused(tm);
    btn.textContent = paused ? `▶ ${t('quest.resume')}` : `⏸ ${t('quest.pause')}`;
    btn.hidden = T.isDone(tm, tNow);
  }
}

// ---------- check-in (self-monitoring) ----------
function openCheckIn() {
  rt.focusSinceCheckIn = 0;
  const answer = (kind) => {
    const day = today();
    Object.assign(day, S.recordCheckIn(day, kind));
    persist();
    closeDialog();
    if (kind === 'help' && rt.timer) { rt.timer = T.pause(rt.timer, now()); drawTimer(now()); }
    const text = t(kind === 'onTask' ? 'checkin.great' : kind === 'distracted' ? 'checkin.ok' : 'checkin.helpMsg');
    setPraise(text);
    announce(text);
  };
  openDialog(h('div', { class: 'dialog-body checkin' },
    mascot({ mood: 'happy', size: 72 }),
    h('h2', {}, t('checkin.title')),
    h('div', { class: 'choice-grid' },
      h('button', { class: 'btn choice ok', onclick: () => answer('onTask') }, h('span', { 'aria-hidden': 'true' }, '👍'), t('checkin.yes')),
      h('button', { class: 'btn choice soft', onclick: () => answer('distracted') }, h('span', { 'aria-hidden': 'true' }, '🌀'), t('checkin.distracted')),
      h('button', { class: 'btn choice help', onclick: () => answer('help') }, h('span', { 'aria-hidden': 'true' }, '🙋'), t('checkin.help')))), { testid: 'checkin' });
}

// ---------- brain breaks ----------
function offerBreak() {
  openDialog(h('div', { class: 'dialog-body' },
    h('p', { class: 'big-emoji', 'aria-hidden': 'true' }, '🤸'),
    h('h2', {}, t('break.offerTitle')),
    h('p', {}, t('break.offerText')),
    h('div', { class: 'button-row' },
      h('button', { class: 'btn ghost', onclick: () => { rt.snoozeBreakUntil = now() + 2 * 60000; closeDialog(); } }, t('break.later')),
      h('button', { class: 'btn primary', onclick: () => { closeDialog(); startBreak(); } }, t('break.start')))), { testid: 'break-offer' });
}

function startBreak() {
  rt.breakReturn = location.hash.startsWith('#/quest/') ? location.hash : '#/home';
  if (rt.timer && !T.isPaused(rt.timer)) { rt.timer = T.pause(rt.timer, now()); rt.resumeAfterBreak = true; }
  go('#/break');
}

function renderBreak() {
  setMode('child');
  const day = today();
  const move = S.moveFor(day.breaks);
  day.breaks += 1;
  rt.focusSinceBreak = 0;
  persist();
  rt.breakTimer = T.createTimer(60000, now());
  screen(t('break.title'),
    h('div', { class: 'card move-card' },
      h('p', { class: 'big-emoji move-emoji', 'aria-hidden': 'true' }, { stars: '⭐', giraffe: '🦒', march: '🥁', wall: '🧱', windmill: '🌀' }[move]),
      h('p', { class: 'move-text', 'data-testid': 'move' }, t(`break.move.${move}`)),
      timerView('breakPie', 'breakMeter', 'breakLeft', 'breakClock', false)),
    h('button', { class: 'btn primary xl', 'data-testid': 'break-back', onclick: endBreak }, t('break.back')));
  updateBreakTimer(now());
}

function updateBreakTimer(tNow) {
  const tm = rt.breakTimer;
  const ring = $('#breakPie');
  if (!tm || !ring) return;
  const frac = T.fractionLeft(tm, tNow);
  const circumference = PIE_C;
  ring.style.strokeDasharray = `${(frac * circumference).toFixed(2)} ${circumference.toFixed(2)}`;
  const text = T.formatClock(T.remaining(tm, tNow));
  $('#breakMeter').setAttribute('aria-valuenow', String(Math.round(frac * 100)));
  $('#breakMeter').setAttribute('aria-valuetext', text);
  $('#breakClock').textContent = text;
}

function endBreak() {
  rt.breakTimer = null;
  if (rt.resumeAfterBreak && rt.timer) rt.timer = T.resume(rt.timer, now());
  rt.resumeAfterBreak = false;
  go(rt.breakReturn || '#/home');
}

// ---------- screens: child mode ----------
let onboardLang = null;
function renderOnboarding() {
  setMode('onboarding');
  const lang = onboardLang ?? (navigator.language?.toLowerCase().startsWith('id') ? 'id' : 'en');
  document.documentElement.lang = lang;
  const tl = (k, v) => translate(lang, k, v);
  const input = h('input', { id: 'nickname', type: 'text', maxlength: String(P.NICKNAME_MAX), autocomplete: 'off', spellcheck: 'false' });
  main.replaceChildren(
    h('div', { class: 'onboard' },
      mascot({ mood: 'cheer', size: 140, label: tl('mascot.label') }),
      h('h1', { class: 'screen-title', id: 'screenTitle', tabindex: '-1' }, tl('onboard.title')),
      h('form', { class: 'card form', onsubmit: (e) => {
        e.preventDefault();
        state = createInitialState({ nickname: P.sanitizeNickname(input.value), lang });
        persist();
        announce(tl('home.hello', { name: state.profile.nickname || tl('home.friend') }));
        go('#/home');
      } },
      h('label', { for: 'nickname' }, tl('onboard.name')), input,
      h('button', { type: 'submit', class: 'btn primary xl', 'data-testid': 'start' }, tl('onboard.start'))),
      h('button', { type: 'button', class: 'btn ghost', lang: lang === 'en' ? 'id' : 'en', 'data-testid': 'switch-lang', onclick: () => {
        onboardLang = lang === 'en' ? 'id' : 'en';
        renderOnboarding();
      } }, `🌐 ${tl('common.language')}`),
      h('p', { class: 'muted small' }, tl('onboard.grownup')),
      h('p', { class: 'muted small disclaimer' }, tl('privacy.disclaimer'))));
  main.dataset.ready = 'true';
}

function renderHome() {
  setMode('child');
  const day = today();
  const name = state.profile.nickname || t('home.friend');
  const cards = state.routines.map((r) => {
    const p = R.progress(r, doneIdsFor(r.id));
    const done = R.isComplete(r, doneIdsFor(r.id));
    const paused = PZ.isPaused(day.routines[r.id]);
    return h('li', {},
      h('a', { href: `#/quest/${r.id}`, class: `quest-card c-${r.color ?? 'sun'}${done ? ' is-done' : ''}${paused ? ' is-paused' : ''}`, 'data-testid': `quest-${r.id}`, 'data-paused': paused ? 'true' : null },
        h('span', { class: 'quest-icon', 'aria-hidden': 'true' }, r.icon ?? '⭐'),
        h('span', { class: 'quest-text' },
          h('span', { class: 'quest-title' }, label(r)),
          h('span', { class: 'quest-sub' }, done ? `✅ ${t('home.questDone')}` : paused ? `⏸ ${t('home.paused')}` : p.left === 1 ? t('home.oneLeft') : t('home.stepsLeft', { n: p.left }))),
        h('span', { class: 'quest-meter', 'aria-hidden': 'true' }, h('span', { class: 'quest-meter-fill', style: null, dataset: { pct: Math.round(p.fraction * 100) } }))));
  });
  const allDone = state.routines.length > 0 && state.routines.every((r) => R.isComplete(r, doneIdsFor(r.id)));
  const minsLeft = S.minutesLeftToday(day.screenMs, state.settings);
  screen(t('home.hello', { name }),
    h('div', { class: 'hello' }, mascot({ mood: allDone ? 'cheer' : 'happy', size: 88, label: t('mascot.label') }),
      h('p', { class: 'bubble' }, allDone ? t('home.allDone') : t('app.tagline'))),
    allDone ? h('p', { class: 'card notice', 'data-testid': 'all-done' }, '🌳 ', t('done.stop')) : null,
    h('ul', { class: 'quest-list', role: 'list' }, cards),
    h('div', { class: 'quick-row' },
      h('a', { href: '#/break', class: 'btn soft', 'data-testid': 'open-break' }, '🤸 ', t('nav.break')),
      h('a', { href: '#/calm', class: 'btn soft' }, '🫧 ', t('nav.calm'))),
    Number.isFinite(minsLeft) ? h('p', { class: 'muted small center', 'data-testid': 'screen-left' }, '⏳ ', t('home.screenLeft', { n: minsLeft })) : null);
  for (const fill of main.querySelectorAll('.quest-meter-fill')) fill.style.width = `${fill.dataset.pct}%`;
}

let activeQuestId = null;
const currentQuestStep = () => (activeQuestId ? R.currentStep(routineById(activeQuestId), doneIdsFor(activeQuestId)) : null);

function timerView(pieId, meterId, leftId, clockId, withText = true) {
  return h('div', { class: 'timer' },
    h('div', { id: meterId, class: 'timer-meter', role: 'progressbar', 'aria-label': t('quest.timer'), 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '100' },
      s('svg', { viewBox: '0 0 100 100', class: 'pie', 'aria-hidden': 'true', focusable: 'false' },
        s('circle', { class: 'pie-bg', cx: 50, cy: 50, r: 45 }),
        s('circle', { id: pieId, class: 'pie-fill', cx: 50, cy: 50, r: 22.5 }),
        s('circle', { class: 'pie-hub', cx: 50, cy: 50, r: 6 }))),
    h('p', { class: 'timer-clock', id: clockId, 'aria-hidden': 'true' }, ''),
    withText ? h('p', { class: 'timer-left', id: leftId, 'data-testid': 'timer-left' }, '') : null);
}

function renderQuest(id) {
  const routine = routineById(id);
  if (!routine) { go('#/home'); return; }
  setMode('child');
  if (PZ.isPaused(today().routines[id])) carryOn(routine);
  if (activeQuestId !== id) { rt.timer = null; rt.timerStepId = null; }
  activeQuestId = id;
  const done = doneIdsFor(id);
  if (R.isComplete(routine, done)) { go(`#/done/${id}`); return; }
  const { now: step, next } = R.visibleSteps(routine, done);
  const p = R.progress(routine, done);
  if (rt.timerStepId !== step.id) { rt.timer = null; rt.timerStepId = step.id; rt.timeUpShown = false; }
  const stones = routine.steps.map((st, i) => h('span', { class: `stone${done.includes(st.id) ? ' done' : ''}${st.id === step.id ? ' here' : ''}` }, i === p.done ? mascot({ size: 26 }) : null));

  const timerArea = step.minutes ? h('div', { class: 'timer-area' },
    timerView('timerPie', 'timerMeter', 'timerLeft', 'timerClock'),
    rt.timer ? h('button', { id: 'timerToggle', class: 'btn ghost', onclick: toggleTimer }, '')
      : h('button', { id: 'timerStart', class: 'btn timer-start', onclick: startTimer }, `▶ ${t('quest.startTimer')}`),
    h('p', { id: 'timeUp', class: 'time-up', role: 'status' }, '')) : null;

  const welcome = rt.welcome;
  rt.welcome = '';
  screen(label(routine),
    h('a', { href: '#/home', class: 'back-link' }, '← ', t('quest.back')),
    welcome ? h('p', { class: 'card notice welcome', 'data-testid': 'welcome-back' }, '👋 ', welcome) : null,
    h('div', { class: 'path', 'aria-hidden': 'true' }, stones),
    h('p', { class: 'muted center', 'data-testid': 'step-progress' }, t('quest.progress', { i: p.done + 1, n: p.total })),
    h('section', { class: `card now-card c-${routine.color ?? 'sun'}`, 'aria-labelledby': 'nowLabel', 'data-testid': 'now-card' },
      h('p', { class: 'tag', id: 'nowLabel' }, t('quest.now')),
      h('p', { class: 'step-icon', 'aria-hidden': 'true' }, step.icon ?? '⭐'),
      h('p', { class: 'step-text', 'data-testid': 'now-step' }, label(step)),
      timerArea,
      state.settings.readAloud ? h('button', { class: 'btn ghost', onclick: () => speak(label(step)) }, '🔊 ', t('quest.readAloud')) : null,
      step.kind === 'break' ? h('button', { class: 'btn soft', onclick: startBreak }, '🤸 ', t('break.start')) : null,
      h('button', { class: 'btn done xl', 'data-testid': 'done', onclick: () => finishStep(id, step.id) }, '✔ ', t('quest.done'))),
    h('p', { class: 'praise', id: 'praise', 'data-testid': 'praise' }, rt.praise),
    next
      ? h('section', { class: 'card next-card', 'data-testid': 'next-card', 'aria-label': t('quest.next') },
        h('span', { class: 'tag soft' }, t('quest.next')), h('span', { 'aria-hidden': 'true' }, ` ${next.icon ?? ''} `), h('span', { 'data-testid': 'next-step' }, label(next)))
      : h('p', { class: 'card next-card last', 'data-testid': 'next-card' }, '🏁 ', t('quest.lastStep')),
    h('div', { class: 'quick-row' },
      h('button', { class: 'btn soft', onclick: startBreak }, '🤸 ', t('quest.moveBreak')),
      h('a', { href: '#/calm', class: 'btn soft' }, '🫧 ', t('nav.calm'))));
  rt.praise = '';
  if (rt.timer) drawTimer(now());
  else if (step.minutes) drawStaticTimer(step.minutes);
}

// FR-024: carry on at the same step with the same stars. The step timer and the
// check-in and brain-break clocks start again, so the child never comes back to
// "Time's up" after an interruption.
function carryOn(routine) {
  const day = today();
  day.routines[routine.id] = PZ.resume(day.routines[routine.id], now());
  rt.timer = null;
  rt.timerStepId = null;
  rt.timeUpShown = false;
  rt.focusSinceBreak = 0;
  rt.focusSinceCheckIn = 0;
  rt.welcome = t('quest.welcomeBack', { step: label(R.currentStep(routine, doneIdsFor(routine.id))) });
  persist();
  announce(rt.welcome);
}

function drawStaticTimer(minutes) {
  const circumference = PIE_C;
  $('#timerPie').style.strokeDasharray = `${circumference.toFixed(2)} ${circumference.toFixed(2)}`;
  $('#timerLeft').textContent = t('quest.minLeft', { n: minutes });
  $('#timerClock').textContent = T.formatClock(minutes * 60000);
  $('#timerMeter').setAttribute('aria-valuetext', t('quest.minLeft', { n: minutes }));
}

function startTimer() {
  const step = currentQuestStep();
  if (!step) return;
  rt.timer = T.createTimer(step.minutes * 60000, now());
  rt.timerStepId = step.id;
  rt.timeUpShown = false;
  const btn = $('#timerStart');
  const toggle = h('button', { id: 'timerToggle', class: 'btn ghost', onclick: toggleTimer }, '');
  btn.replaceWith(toggle);
  drawTimer(now());
  toggle.focus();
}

function toggleTimer() {
  if (!rt.timer) return;
  rt.timer = T.isPaused(rt.timer) ? T.resume(rt.timer, now()) : T.pause(rt.timer, now());
  drawTimer(now());
}

function setPraise(text) {
  const el = $('#praise');
  if (el) el.textContent = text;
  else rt.praise = text;
}

function finishStep(rid, stepId) {
  const routine = routineById(rid);
  const day = today();
  const entry = day.routines[rid] ?? (day.routines[rid] = { done: [], stars: 0, startedAt: now() });
  const result = R.completeStep(routine, entry.done, stepId);
  if (!result.completed) return;
  entry.done = result.doneIds;
  day.completed += 1;
  const stars = W.starsForCompletion(day.completed, state.settings.stepsPerStar);
  day.stars += stars;
  entry.stars += stars;
  state.wallet.stars += stars;
  rt.timer = null;
  rt.timerStepId = null;
  const step = routine.steps.find((x) => x.id === stepId);
  const left = R.progress(routine, entry.done).left;
  let text = left === 0 ? '' : left === 1 ? t('praise.oneMore', { step: label(step) }) : t('praise.step', { step: label(step), n: left });
  if (stars) text = `${text} ${t('praise.star')} ⭐`.trim();
  else text = `${text} ${t('praise.nextStar', { n: W.stepsToNextStar(day.completed, state.settings.stepsPerStar) })}`.trim();
  if (R.isComplete(routine, entry.done)) entry.completedAt = now();
  persist();
  updateStarPill();
  announce(text);
  chime(stars ? 784 : 660);
  if (R.isComplete(routine, entry.done)) { go(`#/done/${rid}`); return; }
  rt.praise = text;
  renderQuest(rid);
  // Keyboard and switch users stay on the Done button for the next step.
  main.querySelector('[data-testid=done]')?.focus({ preventScroll: true });
}

function renderDone(id) {
  const routine = routineById(id);
  if (!routine) { go('#/home'); return; }
  setMode('child');
  activeQuestId = null;
  const entry = today().routines[id] ?? { stars: 0 };
  const more = state.routines.some((r) => !R.isComplete(r, doneIdsFor(r.id)));
  screen(t('done.title'),
    h('div', { class: 'celebrate' + (reduceMotion() ? '' : ' animate') },
      mascot({ mood: 'cheer', size: 150, label: t('mascot.label') }),
      h('p', { class: 'big-stars', 'aria-hidden': 'true' }, '⭐'.repeat(Math.min(entry.stars, 10)))),
    h('p', { class: 'center lead', 'data-testid': 'quest-stars' }, t('done.stars', { n: entry.stars })),
    h('p', { class: 'card notice', 'data-testid': 'stopping-point' }, '🌳 ', t('done.stop')),
    h('div', { class: 'button-col' },
      more ? h('a', { href: '#/home', class: 'btn primary xl' }, t('done.more')) : null,
      h('a', { href: '#/bye', class: 'btn ghost' }, t('done.finish'))));
}

function renderBye() {
  setMode('child');
  screen(t('stop.bye'), h('div', { class: 'center-block' }, mascot({ mood: 'calm', size: 140, label: t('mascot.label') }), h('p', { class: 'lead' }, t('stop.ideas'))));
}

function renderStop() {
  setMode('stop');
  screen(t('stop.title'), h('div', { class: 'center-block' },
    mascot({ mood: 'calm', size: 140, label: t('mascot.label') }),
    h('p', { class: 'lead', 'data-testid': 'stop-text' }, t('stop.text')),
    h('p', {}, t('stop.ideas')),
    h('p', { class: 'big-emoji', 'aria-hidden': 'true' }, '🎨 🧱 ⚽'),
    h('a', { href: '#/parent', class: 'btn ghost' }, '🔒 ', t('nav.grownup'))));
}

function renderCalm() {
  setMode('child');
  const status = h('p', { class: 'breath-text', 'data-testid': 'breath-text', 'aria-live': 'polite' }, '');
  const balloon = h('div', { class: 'balloon', 'aria-hidden': 'true' }, '🎈');
  const startBtn = h('button', { class: 'btn primary xl', onclick: () => runBreathing(balloon, status, startBtn) }, t('calm.start'));
  screen(t('calm.title'), h('p', { class: 'center lead' }, t('calm.balloon')), h('div', { class: 'balloon-stage' }, balloon), status, startBtn);
}

function runBreathing(balloon, status, btn) {
  clearInterval(rt.calm);
  btn.hidden = true;
  let phase = 0; // even = in, odd = out
  const cycles = 5;
  const stepFn = () => {
    if (phase >= cycles * 2) { clearInterval(rt.calm); status.textContent = t('calm.done'); balloon.classList.remove('in', 'out'); btn.hidden = false; return; }
    const inhale = phase % 2 === 0;
    status.textContent = inhale ? t('calm.in') : t('calm.out');
    if (!reduceMotion()) { balloon.classList.toggle('in', inhale); balloon.classList.toggle('out', !inhale); }
    phase += 1;
  };
  stepFn();
  rt.calm = setInterval(stepFn, 4000);
}

function renderRewards() {
  setMode('child');
  const balance = state.wallet.stars;
  const items = state.rewards.map((r) => {
    const ready = W.canRedeem(balance, r);
    const meter = h('span', { class: 'meter-fill' });
    const li = h('li', { class: `card reward${ready ? ' ready' : ''}`, 'data-testid': `reward-${r.id}` },
      h('span', { class: 'reward-icon', 'aria-hidden': 'true' }, r.icon ?? '🎁'),
      h('span', { class: 'reward-body' },
        h('span', { class: 'reward-title' }, label(r)),
        h('span', { class: 'reward-cost' }, `⭐ ${t('rewards.cost', { n: r.cost })} · `, ready ? t('rewards.ready') : t('rewards.toGo', { n: W.starsToGo(balance, r) })),
        h('span', { class: 'meter', 'aria-hidden': 'true' }, meter)),
      h('button', { class: 'btn primary', disabled: !ready, onclick: () => swap(r) }, t('rewards.swap')));
    meter.style.width = `${Math.min(100, Math.round((balance / r.cost) * 100))}%`;
    return li;
  });
  screen(t('rewards.title'),
    h('div', { class: 'jar' }, h('span', { class: 'jar-star', 'aria-hidden': 'true' }, '⭐'), h('span', { class: 'jar-count', 'data-testid': 'jar-count' }, t('rewards.balance', { n: balance }))),
    h('ul', { class: 'reward-list', role: 'list' }, items));
}

function swap(reward) {
  grownUpGate(() => {
    const res = W.redeem(state.wallet, reward, { approvedByGrownUp: true, at: now() });
    if (!res.ok) return;
    state.wallet = res.wallet;
    persist();
    const msg = t('rewards.swapped', { reward: label(reward) });
    renderRewards();
    updateStarPill();
    announce(msg);
    main.append(h('p', { class: 'card notice', role: 'status', 'data-testid': 'swap-result' }, '🎉 ', msg));
  });
}

// ---------- screens: grown-up mode ----------
function parentScreen(title, ...children) {
  setMode('parent');
  screen(title, h('nav', { class: 'crumbs', 'aria-label': t('parent.title') },
    h('a', { href: '#/parent' }, t('parent.title'))), ...children);
}

function weekBars() {
  const days = [];
  const base = new Date(now());
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    const key = dayKey(d);
    days.push({ key, label: d.toLocaleDateString(state.settings.lang === 'id' ? 'id-ID' : 'en-GB', { weekday: 'short' }), stars: state.progress[key]?.stars ?? 0 });
  }
  const max = Math.max(5, ...days.map((d) => d.stars));
  const summary = days.map((d) => `${d.label} ${d.stars}`).join(', ');
  return h('figure', { class: 'week' },
    s('svg', { viewBox: '0 0 280 124', role: 'img', 'aria-label': `${t('parent.week')}: ${summary}` },
      ...days.flatMap((d, i) => {
        const hgt = Math.round((d.stars / max) * 72);
        return [
          s('rect', { x: 10 + i * 38, y: 96 - hgt, width: 26, height: Math.max(hgt, 2), rx: 6, class: 'bar' }),
          s('text', { x: 23 + i * 38, y: 114, 'text-anchor': 'middle', class: 'bar-label' }, d.label),
          s('text', { x: 23 + i * 38, y: 91 - hgt, 'text-anchor': 'middle', class: 'bar-value' }, String(d.stars)),
        ];
      })),
    h('figcaption', { class: 'muted small' }, t('parent.week')));
}

function renderParent() {
  setMode('parent');
  const day = today();
  const c = day.checkIns;
  const stat = (k, v, id) => h('div', { class: 'stat', 'data-testid': id }, h('span', { class: 'stat-value' }, String(v)), h('span', { class: 'stat-label' }, k));
  const rows = state.routines.map((r) => {
    const p = R.progress(r, doneIdsFor(r.id));
    const fill = h('span', { class: 'meter-fill' });
    fill.style.width = `${Math.round(p.fraction * 100)}%`;
    const entry = day.routines[r.id];
    const hold = PZ.isPaused(entry)
      ? h('span', { class: 'paused-chip', 'data-testid': `paused-${r.id}` }, '⏸ ', t('parent.paused'))
      : PZ.canPause(r, entry)
        ? h('button', { class: 'btn mini', type: 'button', 'data-testid': `pause-${r.id}`, 'aria-label': t('parent.pauseQuest', { quest: label(r) }), onclick: () => pauseQuest(r.id) }, '⏸ ', t('parent.pause'))
        : null;
    return h('li', { class: 'row' }, h('span', { 'aria-hidden': 'true' }, r.icon), h('span', { class: 'grow' }, label(r)),
      h('span', { class: 'meter wide', 'aria-hidden': 'true' }, fill), h('span', { class: 'num' }, `${p.done}/${p.total}`),
      hold ? h('span', { class: 'row-action' }, hold) : null);
  });
  screen(t('parent.title'),
    h('section', { class: 'card' }, h('h2', {}, t('parent.today')), h('ul', { class: 'rows', role: 'list' }, rows),
      h('div', { class: 'stats' },
        stat(t('parent.starsToday'), day.stars, 'stat-stars'),
        stat(t('parent.onTask'), c.onTask, 'stat-ontask'),
        stat(t('parent.distracted'), c.distracted, 'stat-distracted'),
        stat(t('parent.help'), c.help, 'stat-help'),
        stat(t('parent.breaks'), day.breaks, 'stat-breaks'),
        stat(t('parent.screen'), t('parent.minOf', { n: Math.round(day.screenMs / 60000), cap: state.settings.dailyCapMinutes || '∞' }), 'stat-screen'))),
    h('section', { class: 'card' }, weekBars()),
    h('p', { class: 'muted' }, '💡 ', t('parent.tip')),
    h('div', { class: 'menu-grid' },
      h('a', { class: 'btn tile', href: '#/parent/routines' }, '🗺️ ', t('parent.editRoutines')),
      h('a', { class: 'btn tile', href: '#/parent/rewards' }, '🎁 ', t('parent.rewards')),
      h('a', { class: 'btn tile', href: '#/parent/report' }, '📝 ', t('parent.report')),
      h('a', { class: 'btn tile', href: '#/parent/settings' }, '⚙️ ', t('parent.settings')),
      h('a', { class: 'btn tile', href: '#/parent/privacy' }, '🛡️ ', t('parent.privacy')),
      h('button', { class: 'btn tile primary', onclick: () => { rt.parentUnlocked = false; go('#/home'); } }, '🧒 ', t('parent.exit'))),
    h('p', { class: 'muted small disclaimer' }, t('privacy.disclaimer')));
}

// FR-023: only a grown-up pauses a quest, from the dashboard.
function pauseQuest(rid) {
  const day = today();
  const routine = routineById(rid);
  day.routines[rid] = PZ.pause(routine, day.routines[rid], now());
  if (activeQuestId === rid) { rt.timer = null; rt.timerStepId = null; }
  persist();
  renderParent();
  announce(t('parent.pausedNote', { quest: label(routine) }));
}

function renderRoutineList() {
  parentScreen(t('editor.pick'),
    h('ul', { class: 'rows', role: 'list' }, state.routines.map((r) => h('li', { class: 'row' },
      h('span', { 'aria-hidden': 'true' }, r.icon), h('span', { class: 'grow' }, label(r)),
      h('a', { class: 'btn ghost', href: `#/parent/routine/${r.id}` }, '✏️ ', t('editor.title'))))));
}

function optionList(values, selected) {
  return values.map((v) => h('option', { value: v, selected: v === selected ? true : null }, v));
}

function renderEditor(id) {
  const original = routineById(id);
  if (!original) { go('#/parent/routines'); return; }
  const draft = JSON.parse(JSON.stringify(original));
  const errorsEl = h('div', { class: 'form-error', role: 'alert', 'data-testid': 'editor-errors' });
  const list = h('ol', { class: 'step-editor' });
  const titleInput = h('input', { id: 'questName', type: 'text', maxlength: String(R.LIMITS.maxTitle), value: label(draft) });

  const draw = () => {
    list.replaceChildren(...draft.steps.map((st, i) => {
      const n = i + 1;
      const pre = `s${i}`;
      return h('li', { class: 'card step-row', 'data-testid': `edit-step-${n}` },
        h('p', { class: 'step-row-title' }, t('editor.step', { i: n })),
        h('div', { class: 'field-row' },
          h('div', { class: 'field icon-field' }, h('label', { for: `${pre}icon` }, t('editor.icon')),
            h('select', { id: `${pre}icon`, onchange: (e) => { st.icon = e.target.value; } }, optionList(ICONS.includes(st.icon) ? ICONS : [st.icon, ...ICONS], st.icon))),
          h('div', { class: 'field grow' }, h('label', { for: `${pre}text` }, t('editor.stepText')),
            h('input', { id: `${pre}text`, type: 'text', maxlength: String(R.LIMITS.maxText + 10), value: label(st), oninput: (e) => { st.text = e.target.value; } }))),
        h('div', { class: 'field-row' },
          h('div', { class: 'field small-field' }, h('label', { for: `${pre}min` }, t('editor.minutes')),
            h('input', { id: `${pre}min`, type: 'number', min: '1', max: '60', step: '1', value: String(st.minutes ?? ''), oninput: (e) => { st.minutes = e.target.value === '' ? NaN : Number(e.target.value); } })),
          h('div', { class: 'field check' },
            h('input', { id: `${pre}focus`, type: 'checkbox', checked: !!st.focus, onchange: (e) => { st.focus = e.target.checked; } }),
            h('label', { for: `${pre}focus` }, t('editor.focus')))),
        h('div', { class: 'button-row tight' },
          h('button', { type: 'button', class: 'btn mini', 'aria-label': t('editor.up', { i: n }), disabled: i === 0, onclick: () => { draft.steps = R.moveStep(draft.steps, i, -1); draw(); } }, '↑'),
          h('button', { type: 'button', class: 'btn mini', 'aria-label': t('editor.down', { i: n }), disabled: i === draft.steps.length - 1, onclick: () => { draft.steps = R.moveStep(draft.steps, i, 1); draw(); } }, '↓'),
          h('button', { type: 'button', class: 'btn mini danger', 'aria-label': t('editor.remove', { i: n }), onclick: () => { draft.steps.splice(i, 1); draw(); } }, '✕')));
    }));
  };
  draw();

  const saveQuest = (e) => {
    e.preventDefault();
    const name = titleInput.value.trim();
    if (name !== t(original.key ?? '')) { draft.title = name; draft.text = name; delete draft.key; }
    const errs = R.validateRoutine({ ...draft, title: name }, (st) => label(st));
    if (errs.length) { errorsEl.replaceChildren(...errs.map((code) => h('p', {}, t(`editor.err.${code}`)))); return; }
    for (const st of draft.steps) {
      if (st.key && st.text === t(st.key)) delete st.text;
      st.minutes = Number(st.minutes);
      if (!st.focus) delete st.focus;
    }
    const idx = state.routines.findIndex((r) => r.id === id);
    state.routines[idx] = draft;
    persist();
    announce(t('editor.saved'));
    go('#/parent/routines');
  };

  parentScreen(t('editor.title'),
    h('form', { class: 'form', onsubmit: saveQuest, novalidate: true },
      h('div', { class: 'field' }, h('label', { for: 'questName' }, t('editor.name')), titleInput),
      list,
      h('button', { type: 'button', class: 'btn soft', onclick: () => {
        draft.steps.push({ id: `s${Date.now().toString(36)}${draft.steps.length}`, icon: '⭐', text: '', minutes: 5 });
        draw();
        list.lastElementChild?.querySelector('input[type=text]')?.focus();
      } }, '＋ ', t('editor.add')),
      errorsEl,
      h('div', { class: 'button-row' },
        h('a', { class: 'btn ghost', href: '#/parent/routines' }, t('editor.back')),
        h('button', { type: 'submit', class: 'btn primary' }, t('editor.save')))));
}

function renderRewardsEditor() {
  const draft = JSON.parse(JSON.stringify(state.rewards));
  const errorsEl = h('div', { class: 'form-error', role: 'alert' });
  const list = h('ol', { class: 'step-editor' });
  const draw = () => list.replaceChildren(...draft.map((r, i) => {
    const pre = `r${i}`;
    return h('li', { class: 'card step-row' },
      h('div', { class: 'field-row' },
        h('div', { class: 'field icon-field' }, h('label', { for: `${pre}icon` }, t('editor.icon')),
          h('select', { id: `${pre}icon`, onchange: (e) => { r.icon = e.target.value; } }, optionList(REWARD_ICONS.includes(r.icon) ? REWARD_ICONS : [r.icon, ...REWARD_ICONS], r.icon))),
        h('div', { class: 'field grow' }, h('label', { for: `${pre}name` }, t('rewardsEd.name')),
          h('input', { id: `${pre}name`, type: 'text', maxlength: '50', value: label(r), oninput: (e) => { r.text = e.target.value; } }))),
      h('div', { class: 'field-row' },
        h('div', { class: 'field small-field' }, h('label', { for: `${pre}cost` }, t('rewardsEd.cost')),
          h('input', { id: `${pre}cost`, type: 'number', min: '1', max: String(W.MAX_REWARD_COST), value: String(r.cost), oninput: (e) => { r.cost = Number(e.target.value); } })),
        h('button', { type: 'button', class: 'btn mini danger', 'aria-label': t('rewardsEd.remove', { i: i + 1 }), onclick: () => { draft.splice(i, 1); draw(); } }, '✕')));
  }));
  draw();
  parentScreen(t('rewardsEd.title'),
    h('p', { class: 'card notice' }, '💡 ', t('rewardsEd.tip')),
    h('form', { class: 'form', novalidate: true, onsubmit: (e) => {
      e.preventDefault();
      const bad = draft.some((r) => W.validateReward({ ...r, text: label(r) }).length);
      if (bad) { errorsEl.textContent = t('rewardsEd.err'); return; }
      for (const r of draft) if (r.key && r.text === t(r.key)) delete r.text;
      state.rewards = draft;
      persist();
      announce(t('editor.saved'));
      go('#/parent');
    } },
    list,
    h('button', { type: 'button', class: 'btn soft', onclick: () => { draft.push({ id: `r${Date.now().toString(36)}`, icon: '🎁', text: '', cost: 10 }); draw(); } }, '＋ ', t('rewardsEd.add')),
    errorsEl,
    h('div', { class: 'button-row' }, h('a', { class: 'btn ghost', href: '#/parent' }, t('editor.back')), h('button', { type: 'submit', class: 'btn primary' }, t('rewardsEd.save')))));
}

function renderSettings() {
  const st = state.settings;
  const sel = (id, labelKey, values, current, fmt) => h('div', { class: 'field' }, h('label', { for: id }, t(labelKey)),
    h('select', { id }, values.map((v) => h('option', { value: String(v), selected: v === current ? true : null }, fmt(v)))));
  const minutesFmt = (v) => (v === 0 ? t('settings.off') : t('settings.minutes', { n: v }));
  const toggle = (id, labelKey, value) => h('div', { class: 'field check' }, h('input', { id, type: 'checkbox', checked: !!value }), h('label', { for: id }, t(labelKey)));
  const name = h('input', { id: 'setName', type: 'text', maxlength: String(P.NICKNAME_MAX), value: state.profile.nickname, 'aria-describedby': 'nameHint' });
  parentScreen(t('settings.title'),
    h('form', { class: 'form card', onsubmit: (e) => {
      e.preventDefault();
      const val = (id) => $(`#${id}`).value;
      state.profile.nickname = P.sanitizeNickname(name.value);
      Object.assign(state.settings, {
        lang: val('setLang'),
        sound: $('#setSound').checked,
        readAloud: $('#setRead').checked,
        calmMode: $('#setCalm').checked,
        checkInMinutes: Number(val('setCheck')),
        brainBreakMinutes: Number(val('setBreak')),
        dailyCapMinutes: Number(val('setCap')),
        stepsPerStar: Number(val('setStars')),
      });
      persist();
      announce(t('settings.saved'));
      go('#/parent');
    } },
    h('div', { class: 'field' }, h('label', { for: 'setName' }, t('settings.name')), name, h('p', { id: 'nameHint', class: 'muted small' }, t('settings.nameHint'))),
    h('div', { class: 'field' }, h('label', { for: 'setLang' }, t('settings.language')),
      h('select', { id: 'setLang' }, LANGS.map((l) => h('option', { value: l, selected: l === st.lang ? true : null }, l === 'en' ? 'English' : 'Bahasa Indonesia')))),
    toggle('setSound', 'settings.sound', st.sound),
    toggle('setRead', 'settings.readAloud', st.readAloud),
    toggle('setCalm', 'settings.calm', st.calmMode),
    sel('setCheck', 'settings.checkIn', [0, 3, 5, 10], st.checkInMinutes, minutesFmt),
    sel('setBreak', 'settings.brainBreak', [0, 10, 15, 20], st.brainBreakMinutes, minutesFmt),
    sel('setCap', 'settings.cap', [0, 30, 45, 60, 90], st.dailyCapMinutes, minutesFmt),
    sel('setStars', 'settings.stepsPerStar', [1, 2, 3], st.stepsPerStar, (v) => t('settings.steps', { n: v })),
    h('p', { class: 'muted small' }, t('settings.fadeHint')),
    h('button', { type: 'submit', class: 'btn primary' }, t('settings.save'))));
}

function goalLabel(goal) {
  if (goal.kind === 'routine') return t('report.goal.routine', { routine: label(routineById(goal.routineId) ?? {}) });
  return t(goal.kind === 'onTask' ? 'report.goal.onTask' : 'report.goal.break');
}

function renderReport() {
  const all = REP.availableGoals(state.routines);
  const day = today();
  const dateLabel = new Date(now()).toLocaleDateString(state.settings.lang === 'id' ? 'id-ID' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const name = state.profile.nickname || t('home.friend');
  const card = h('div', { class: 'report-card', id: 'reportCard', 'data-testid': 'report-card' });
  const drawCard = () => {
    const goals = all.filter((g) => state.report.goals.includes(g.id));
    card.replaceChildren(
      h('p', { class: 'report-head' }, h('strong', {}, `📝 ${t('report.title')}`), h('span', {}, ` · ${name} · ${dateLabel}`)),
      h('table', {},
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, t('report.goal')), h('th', { scope: 'col' }, t('report.home')), h('th', { scope: 'col' }, t('report.teacher')))),
        h('tbody', {}, goals.map((g) => {
          const ok = REP.evaluateGoal(g, day, state.routines);
          return h('tr', { 'data-testid': `goal-${g.id}` }, h('td', {}, goalLabel(g)), h('td', { class: ok ? 'yes' : 'no' }, ok ? `✔ ${t('report.yes')}` : `– ${t('report.no')}`), h('td', { class: 'teacher-box' }, '☐'));
        }))),
      h('p', { class: 'muted small' }, t('report.note')));
  };
  const boxes = all.map((g) => {
    const id = `goal_${g.id.replace(/\W/g, '_')}`;
    return h('div', { class: 'field check' },
      h('input', { id, type: 'checkbox', checked: state.report.goals.includes(g.id), onchange: () => {
        state.report.goals = REP.selectGoals(state.report.goals, g.id);
        persist();
        for (const b of main.querySelectorAll('.goal-picker input')) b.checked = state.report.goals.includes(b.dataset.goal);
        drawCard();
      }, dataset: { goal: g.id } }),
      h('label', { for: id }, goalLabel(g)));
  });
  drawCard();
  const copied = h('span', { class: 'muted small', role: 'status' });
  parentScreen(t('report.title'),
    h('fieldset', { class: 'card goal-picker' }, h('legend', {}, t('report.pick')), boxes),
    card,
    h('div', { class: 'button-row' },
      h('button', { class: 'btn ghost', onclick: () => window.print() }, '🖨️ ', t('report.print')),
      h('button', { class: 'btn primary', onclick: async () => {
        const goals = all.filter((g) => state.report.goals.includes(g.id));
        const text = REP.buildReportLines({ name, dateLabel, goals, day, routines: state.routines, labelFor: goalLabel, yes: t('report.yes'), no: t('report.no'), title: t('report.title') }).join('\n');
        try { await navigator.clipboard.writeText(text); } catch { /* clipboard may be blocked */ }
        copied.textContent = t('report.copied');
      } }, '📋 ', t('report.copy')), copied));
}

function renderPrivacy() {
  const pre = h('pre', { class: 'json', tabindex: '0', 'data-testid': 'stored-json' }, P.exportJson(state));
  parentScreen(t('privacy.title'),
    h('p', { class: 'card notice', 'data-testid': 'privacy-promise' }, '🛡️ ', t('privacy.promise')),
    h('section', { class: 'card' }, h('h2', {}, t('privacy.stored')),
      h('ul', {}, h('li', {}, t('privacy.item.name')), h('li', {}, t('privacy.item.quests')), h('li', {}, t('privacy.item.progress'))),
      h('details', {}, h('summary', {}, t('privacy.show')), pre)),
    h('div', { class: 'button-row' },
      h('button', { class: 'btn ghost', 'data-testid': 'export', onclick: () => {
        const blob = new Blob([P.exportJson(state)], { type: 'application/json' });
        const a = h('a', { href: URL.createObjectURL(blob), download: `focus-quest-${dayKey(new Date(now()))}.json` });
        document.body.append(a);
        a.click();
        a.remove();
      } }, '⬇️ ', t('privacy.export')),
      h('button', { class: 'btn danger', 'data-testid': 'delete-all', onclick: confirmDelete }, '🗑️ ', t('privacy.delete'))),
    h('p', { class: 'muted small disclaimer', 'data-testid': 'disclaimer' }, t('privacy.disclaimer')));
}

function confirmDelete() {
  openDialog(h('div', { class: 'dialog-body' },
    h('h2', {}, '🗑️ ', t('privacy.delete')),
    h('p', {}, t('privacy.confirm')),
    h('div', { class: 'button-row' },
      h('button', { class: 'btn ghost', onclick: () => closeDialog() }, t('common.cancel')),
      h('button', { class: 'btn danger', 'data-testid': 'confirm-delete', onclick: () => {
        const lang = state.settings.lang;
        clear(storage);
        state = null;
        rt.parentUnlocked = false;
        closeDialog();
        announce(translate(lang, 'privacy.deleted'));
        go('#/');
      } }, t('privacy.deleteYes')))), { testid: 'confirm' });
}

// ---------- router ----------
const ROUTES = [
  [/^#?\/?$/, '', () => (state ? go('#/home') : renderOnboarding())],
  [/^#\/home$/, 'home', renderHome],
  [/^#\/quest\/([\w-]+)$/, 'quest', (m) => renderQuest(m[1])],
  [/^#\/done\/([\w-]+)$/, 'done', (m) => renderDone(m[1])],
  [/^#\/break$/, 'break', renderBreak],
  [/^#\/calm$/, 'calm', renderCalm],
  [/^#\/rewards$/, 'rewards', renderRewards],
  [/^#\/stop$/, 'stop', renderStop],
  [/^#\/bye$/, 'bye', renderBye],
  [/^#\/parent$/, 'parent', guard(renderParent)],
  [/^#\/parent\/routines$/, 'parent', guard(renderRoutineList)],
  [/^#\/parent\/routine\/([\w-]+)$/, 'parent', guard((m) => renderEditor(m[1]))],
  [/^#\/parent\/rewards$/, 'parent', guard(renderRewardsEditor)],
  [/^#\/parent\/settings$/, 'parent', guard(renderSettings)],
  [/^#\/parent\/report$/, 'parent', guard(renderReport)],
  [/^#\/parent\/privacy$/, 'parent', guard(renderPrivacy)],
];

function route() {
  closeDialog();
  clearInterval(rt.calm);
  const hash = location.hash || '#/';
  if (!state && !/^#?\/?$/.test(hash)) { location.hash = '#/'; return; }
  const found = ROUTES.find(([re]) => re.test(hash));
  if (!found) { go(state ? '#/home' : '#/'); return; }
  const [re, name, render] = found;
  rt.route = name;
  if (state && CHILD_ROUTES.includes(name) && S.isOverDailyCap(today().screenMs, state.settings)) { go('#/stop'); return; }
  if (name !== 'quest') activeQuestId = null;
  render(hash.match(re));
}

window.addEventListener('hashchange', () => { hasNavigated = true; route(); });
document.addEventListener('visibilitychange', () => { rt.lastTick = null; persist(); });
window.addEventListener('pagehide', persist);
setInterval(tick, 250);
route();

// Offline support on the real site (HTTPS only; tests use http and block it).
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
