import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { sanitizeNickname, findForbiddenKeys } from '../../app/js/domain/privacy.js';
import { createInitialState, ensureDay, dayKey, STORE_KEY } from '../../app/js/store.js';
import { recordCheckIn } from '../../app/js/domain/session.js';
import { START } from '../support/world.mjs';

Then('the app has not contacted any other website', function () {
  const origin = new URL(this.baseUrl).origin;
  const outside = this.requests.filter((u) => !u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:'));
  assert.deepEqual(outside, []);
});

When('the nickname {string} is saved', function (typed) {
  this.result.kept = sanitizeNickname(typed);
});

Then('the stored nickname is {string}', function (kept) {
  assert.equal(this.result.kept, kept);
});

When('a full day of use is stored', function () {
  const state = createInitialState({ nickname: 'Raka' });
  let day = ensureDay(state, dayKey(START));
  day.routines.morning = { done: ['m1', 'm2', 'm3', 'm4', 'm5'], stars: 5, startedAt: 1, completedAt: 2 };
  day = Object.assign(day, recordCheckIn(day, 'onTask'), { stars: 5, completed: 5, breaks: 1, screenMs: 1200000 });
  state.wallet = { stars: 5, redeemed: [{ rewardId: 'r1', cost: 10, at: 3 }] };
  this.result.stored = JSON.parse(JSON.stringify(state));
});

Then('the stored data has no diagnosis, medication, contact or location fields', function () {
  assert.deepEqual(findForbiddenKeys(this.result.stored), []);
});

When('a grown-up deletes all data', async function () {
  await this.openGrownUp('#/parent/privacy');
  await this.page.getByTestId('delete-all').click();
  await this.page.getByTestId('confirm-delete').click();
  await this.page.waitForFunction(() => location.hash === '#/' || location.hash === '');
});

Then('nothing about Raka is stored on the device', async function () {
  assert.equal(await this.storedState(), null);
});

When('a visitor opens the sample-data demo on the same device and resets it', async function () {
  await this.ensureOpen();
  // Leave the family's app first: it saves its own state on the way out.
  await this.page.goto(`${this.baseUrl}__blank`);
  this.result.before = await this.page.evaluate((key) => localStorage.getItem(key), STORE_KEY);
  await this.page.goto(`${this.baseUrl}index.html?demo=1&reset=1#/home`);
  await this.page.waitForSelector('main[data-ready="true"]');
});

Then("Raka's own data is unchanged", async function () {
  const after = await this.page.evaluate((key) => localStorage.getItem(key), STORE_KEY);
  assert.ok(this.result.before, 'the family data should exist before the demo');
  assert.equal(after, this.result.before);
});

Then('the demo shows its sample data', async function () {
  const demo = await this.page.evaluate((key) => localStorage.getItem(`demo:${key}`), STORE_KEY);
  assert.ok(demo, 'the demo should store its own sample data');
  assert.equal(JSON.parse(demo).wallet.stars, 12);
  assert.equal(await this.starBalance(), 12);
});

Then('the welcome screen is shown', async function () {
  await this.page.locator('#nickname').waitFor();
});

Given('a grown-up has turned on calm mode', function () {
  this.state.settings.calmMode = true;
  this.dirty = true;
});

Then('nothing on the screen is moving', async function () {
  const running = await this.page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
  assert.equal(running, 0);
});

When('a new device is set up', function () {
  this.result.fresh = createInitialState();
});

Then('sounds are off', function () {
  assert.equal(this.result.fresh.settings.sound, false);
});
