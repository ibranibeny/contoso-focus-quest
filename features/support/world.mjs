// The World holds one scenario's state. UI scenarios drive the real app in
// Chromium with a fake clock, so "10 minutes pass" takes milliseconds.
import { setWorldConstructor, World, Before, After, BeforeAll, AfterAll, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium } from 'playwright';
import { startServer } from '../../scripts/serve.mjs';
import { createInitialState, dayKey, ensureDay, STORE_KEY } from '../../app/js/store.js';
import { translate } from '../../app/js/i18n.js';

setDefaultTimeout(60 * 1000);

/** Monday 21 December 2026, 07:00 local time: every scenario starts here. */
export const START = new Date('2026-12-21T07:00:00');
/** One extra second covers the app's 250 ms clock tick. */
export const SLACK_MS = 1000;

let server;
let browser;

BeforeAll(async function () {
  server = await startServer({ root: 'app' });
  const exe = process.env.CHROMIUM_PATH;
  browser = await chromium.launch(exe ? { executablePath: exe, args: ['--no-sandbox'] } : {});
});

AfterAll(async function () {
  await browser?.close();
  await server?.close();
});

export class FocusWorld extends World {
  constructor(options) {
    super(options);
    this.state = null;
    this.route = '#/home';
    this.page = null;
    this.dirty = true;
    this.requests = [];
    this.errors = [];
    this.result = {};
  }

  get baseUrl() { return server.url; }

  en(key, vars) { return translate('en', key, vars); }

  seedStarter(nickname = 'Raka') {
    this.state = createInitialState({ nickname });
    this.dirty = true;
  }

  today() { return ensureDay(this.state, dayKey(START)); }

  routineNamed(name) {
    const r = this.state.routines.find((x) => (x.text ?? this.en(x.key)) === name);
    if (!r) throw new Error(`No quest called "${name}"`);
    return r;
  }

  stepLabel(step) { return step.text ?? this.en(step.key); }

  /** Mark every step before `stepName` as done today and point the app at the quest. */
  placeOnStep(questName, stepName) {
    const r = this.routineNamed(questName);
    const idx = r.steps.findIndex((s) => this.stepLabel(s) === stepName);
    if (idx < 0) throw new Error(`No step "${stepName}" in "${questName}"`);
    this.today().routines[r.id] = { done: r.steps.slice(0, idx).map((s) => s.id), stars: 0, startedAt: START.getTime() };
    this.route = `#/quest/${r.id}`;
    this.dirty = true;
  }

  async newPage() {
    this.context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block', locale: 'en-GB' });
    this.page = await this.context.newPage();
    this.page.on('request', (req) => this.requests.push(req.url()));
    this.page.on('pageerror', (err) => this.errors.push(err.message));
    await this.page.clock.install({ time: START });
    // Count sound playback so scenarios can prove that nothing beeped.
    await this.page.addInitScript(() => {
      window.__sounds = 0;
      const Base = window.AudioContext;
      if (Base) window.AudioContext = class extends Base { constructor(...a) { super(...a); window.__sounds += 1; } };
    });
  }

  /** Seed localStorage with the scenario's state, then load the app at `hash`. */
  async open(hash = this.route) {
    if (!this.page) await this.newPage();
    await this.page.goto(`${this.baseUrl}__blank`);
    await this.page.evaluate(([key, value]) => {
      localStorage.clear();
      if (value) localStorage.setItem(key, value);
    }, [STORE_KEY, this.state ? JSON.stringify(this.state) : null]);
    await this.page.goto(`${this.baseUrl}index.html${hash}`);
    await this.page.waitForSelector('main[data-ready="true"]');
    this.route = hash;
    this.dirty = false;
  }

  async ensureOpen() {
    if (!this.page || this.dirty) await this.open(this.route);
  }

  /** Navigate inside the running app (keeps the fake clock and stored data). */
  async goTo(hash) {
    if (!this.page || this.dirty) { await this.open(hash); return; }
    await this.page.evaluate((h) => { location.hash = h; }, hash);
    await this.page.waitForFunction((h) => location.hash === h || document.querySelector('dialog[open]'), hash);
  }

  async passTime(minutes) {
    await this.ensureOpen();
    await this.page.clock.runFor(minutes * 60000 + SLACK_MS);
  }

  async solveGate({ correct = true } = {}) {
    const q = this.page.locator('[data-testid=gate-question]');
    await q.waitFor();
    const a = Number(await q.getAttribute('data-a'));
    const b = Number(await q.getAttribute('data-b'));
    await this.page.fill('#gateAnswer', String(correct ? a * b : a * b + 1));
    await this.page.locator('dialog button[type=submit]').click();
  }

  async openGrownUp(hash = '#/parent') {
    await this.goTo(hash);
    await this.solveGate();
    await this.page.waitForFunction(() => !document.querySelector('dialog[open]'));
  }

  async storedState() {
    const text = await this.page.evaluate((key) => localStorage.getItem(key), STORE_KEY);
    return text ? JSON.parse(text) : null;
  }

  async starBalance() {
    return Number((await this.page.locator('[data-testid=star-balance] .star-count').textContent()).trim());
  }
}

setWorldConstructor(FocusWorld);

After(async function (scenario) {
  if (this.page && String(scenario?.result?.status).toUpperCase() === 'FAILED') {
    try { this.attach(await this.page.screenshot(), 'image/png'); } catch { /* best effort */ }
  }
  if (this.errors.length) this.log(`Page errors: ${this.errors.join(' | ')}`);
  await this.context?.close();
});

Before(function () {
  this.errors = [];
});
