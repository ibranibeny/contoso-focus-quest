import { When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';

When('someone opens grown-up mode and answers the grown-up check wrongly', async function () {
  await this.goTo('#/parent');
  await this.solveGate({ correct: false });
});

Then('grown-up mode is still locked', async function () {
  await this.page.getByText('Not quite. Try again.').waitFor();
  assert.equal(await this.page.locator('dialog[open][data-testid=gate]').count(), 1);
  assert.equal(await this.page.getByTestId('stat-stars').count(), 0);
});

When('a grown-up opens grown-up mode', async function () {
  await this.openGrownUp('#/parent');
});

Then('the dashboard shows {string} for the {string}', async function (value, quest) {
  assert.equal((await this.page.locator('li.row', { hasText: quest }).locator('.num').textContent()).trim(), value);
});

Then('the dashboard shows {int} stars today', async function (n) {
  assert.equal(Number(await this.page.getByTestId('stat-stars').locator('.stat-value').textContent()), n);
});

When('a grown-up adds the step {string} for {int} minutes to the {string}', async function (text, minutes, quest) {
  const r = this.routineNamed(quest);
  await this.openGrownUp(`#/parent/routine/${r.id}`);
  await this.page.getByRole('button', { name: 'Add a step' }).click();
  const last = this.page.locator('li.step-row').last();
  await last.locator('input[type=text]').fill(text);
  await last.locator('input[type=number]').fill(String(minutes));
  await this.page.getByRole('button', { name: 'Save quest' }).click();
  await this.page.waitForFunction(() => location.hash === '#/parent/routines');
});

When('a grown-up sets the first step of the {string} to {int} minutes', async function (quest, minutes) {
  const r = this.routineNamed(quest);
  await this.openGrownUp(`#/parent/routine/${r.id}`);
  await this.page.locator('#s0min').fill(String(minutes));
  await this.page.getByRole('button', { name: 'Save quest' }).click();
});

Then('the {string} has {int} steps', async function (quest, n) {
  const stored = await this.storedState();
  assert.equal(stored.routines.find((r) => r.id === this.routineNamed(quest).id).steps.length, n);
});

Then('the last step of the {string} is {string}', async function (quest, text) {
  const stored = await this.storedState();
  const steps = stored.routines.find((r) => r.id === this.routineNamed(quest).id).steps;
  assert.equal(steps.at(-1).text, text);
});

Then('the editor explains {string}', async function (text) {
  assert.match(await this.page.getByTestId('editor-errors').innerText(), new RegExp(text.replace(/[.*+?^$()[\]{}|\\]/g, '\\$&')));
});

Then('the {string} still starts with a {int} minute step', async function (quest, minutes) {
  const stored = await this.storedState();
  assert.equal(stored.routines.find((r) => r.id === this.routineNamed(quest).id).steps[0].minutes, minutes);
});

When('a grown-up opens the daily report card', async function () {
  await this.openGrownUp('#/parent/report');
  await this.page.getByTestId('report-card').waitFor();
});

When('the grown-up also ticks {string}', async function (label) {
  await this.page.getByLabel(label).click();
});

Then('the goal {string} is marked {string}', async function (goal, mark) {
  const row = this.page.locator('[data-testid=report-card] tbody tr', { hasText: goal });
  assert.match(await row.locator('td').nth(1).innerText(), new RegExp(mark));
});

Then('{int} goals are ticked', async function (n) {
  assert.equal(await this.page.locator('.goal-picker input:checked').count(), n);
});

When('a grown-up opens {string}', async function (tile) {
  await this.openGrownUp('#/parent');
  await this.page.getByRole('link', { name: tile }).click();
  await this.page.getByTestId('disclaimer').waitFor();
});

Then('the grown-up sees that Focus Quest does not diagnose or treat ADHD', async function () {
  assert.match(await this.page.getByTestId('disclaimer').innerText(), /does not diagnose or treat ADHD/);
});
