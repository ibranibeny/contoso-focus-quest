import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';

Given('Raka has the starter quests', function () {
  this.seedStarter('Raka');
});

Given('Raka is on the {string} step of the {string}', function (step, quest) {
  this.placeOnStep(quest, step);
});

Given('Raka finished the {string} today', function (quest) {
  const r = this.routineNamed(quest);
  const day = this.today();
  day.routines[r.id] = { done: r.steps.map((s) => s.id), stars: r.steps.length, startedAt: 0, completedAt: 0 };
  day.completed += r.steps.length;
  day.stars += r.steps.length;
  this.state.wallet.stars += r.steps.length;
  this.dirty = true;
});

When('Raka opens the {string}', async function (quest) {
  this.route = `#/quest/${this.routineNamed(quest).id}`;
  await this.open(this.route);
});

When('Raka opens the app', async function () {
  await this.open('#/home');
});

When('Raka taps Done', async function () {
  await this.ensureOpen();
  await this.page.getByTestId('done').click();
});

When('Raka finishes the {string}', async function (quest) {
  const r = this.routineNamed(quest);
  await this.open(`#/quest/${r.id}`);
  for (let i = 0; i < r.steps.length; i += 1) {
    await this.page.getByTestId('done').click();
  }
  await this.page.getByTestId('quest-stars').waitFor();
});

Then('Raka sees {string} as the step to do now', async function (text) {
  assert.equal((await this.page.getByTestId('now-step').textContent()).trim(), text);
});

Then('Raka sees {string} as the next step', async function (text) {
  assert.equal((await this.page.getByTestId('next-step').textContent()).trim(), text);
});

Then('no later step of the {string} is shown', async function (quest) {
  const r = this.routineNamed(quest);
  const body = await this.page.locator('main').innerText();
  const later = r.steps.slice(2).map((s) => this.stepLabel(s));
  for (const label of later) assert.ok(!body.includes(label), `"${label}" should not be visible yet`);
});

Then('Raka is told this is the last step', async function () {
  assert.match(await this.page.getByTestId('next-card').innerText(), /Last step!/);
});

Then('Raka sees the heading {string}', async function (text) {
  await this.page.waitForFunction((t) => document.querySelector('#screenTitle')?.textContent.trim() === t, text);
});

Then('Raka is told this is a great place to stop', async function () {
  assert.match(await this.page.getByTestId('stopping-point').innerText(), /Great place to stop/);
});
