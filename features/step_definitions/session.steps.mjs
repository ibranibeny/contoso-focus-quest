import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';

Given('a grown-up has set brain breaks after {int} minutes and check-ins off', function (minutes) {
  Object.assign(this.state.settings, { brainBreakMinutes: minutes, checkInMinutes: 0 });
  this.dirty = true;
});

Given('a grown-up has set check-ins to every {int} minutes', function (minutes) {
  this.state.settings.checkInMinutes = minutes;
  this.dirty = true;
});

Given('a grown-up has set the daily screen time limit to {int} minutes', function (minutes) {
  this.state.settings.dailyCapMinutes = minutes;
  this.dirty = true;
});

Then('Raka is offered a brain break', async function () {
  await this.page.locator('dialog[open][data-testid=break-offer]').waitFor();
});

When('Raka starts the brain break', async function () {
  await this.page.locator('dialog').getByRole('button', { name: 'Start break' }).click();
});

When('Raka asks for a move break', async function () {
  await this.ensureOpen();
  await this.page.locator('main').getByText('Move break').first().click();
});

Then('Raka sees a movement to do with a one-minute timer', async function () {
  await this.page.getByTestId('move').waitFor();
  assert.ok((await this.page.getByTestId('move').innerText()).trim().length > 3);
  assert.equal((await this.page.locator('#breakClock').textContent()).trim(), '1:00');
});

When('Raka says {string}', async function (name) {
  await this.page.getByRole('button', { name }).click();
  await this.page.waitForSelector('[data-testid=now-step]');
});

Then('Raka is asked {string}', async function (question) {
  const dialog = this.page.locator('dialog[open]');
  await dialog.waitFor();
  assert.match(await dialog.innerText(), new RegExp(question.replace(/[?.*+^$()[\]{}|\\]/g, '\\$&')));
});

When('Raka answers {string}', async function (answer) {
  await this.page.locator('dialog[open]').getByRole('button', { name: answer }).click();
});

Then('the grown-up dashboard counts {int} {string} check-in', async function (count, label) {
  await this.openGrownUp();
  const value = await this.page.locator('.stat', { hasText: label }).locator('.stat-value').textContent();
  assert.equal(Number(value), count);
});

When('Raka uses the app for {int} minutes', async function (minutes) {
  this.route = '#/home';
  await this.open('#/home');
  await this.passTime(minutes);
});

Then('opening the {string} shows the stop screen instead', async function (quest) {
  await this.page.evaluate((h) => { location.hash = h; }, `#/quest/${this.routineNamed(quest).id}`);
  await this.page.waitForFunction(() => location.hash === '#/stop');
  assert.equal((await this.page.locator('#screenTitle').textContent()).trim(), 'Screen time is over for today');
});
