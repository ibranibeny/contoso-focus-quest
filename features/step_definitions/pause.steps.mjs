// FR-023, FR-024 pause and resume a quest
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';

Given('Raka has been on {string} of the {string} for {int} minutes with the timer running', async function (step, quest, minutes) {
  this.placeOnStep(quest, step);
  const r = this.routineNamed(quest);
  const day = this.today();
  const entry = day.routines[r.id];
  // The starter plan gives one star per finished step.
  entry.stars = entry.done.length;
  day.completed += entry.done.length;
  day.stars += entry.done.length;
  this.state.wallet.stars += entry.done.length;
  this.starsBeforePause = this.state.wallet.stars;
  this.pausedQuestId = r.id;
  await this.open(this.route);
  await this.page.locator('#timerStart').click();
  await this.page.clock.runFor(minutes * 60000);
});

When('a grown-up pauses the {string}', async function (quest) {
  const r = this.routineNamed(quest);
  await this.openGrownUp('#/parent');
  await this.page.getByTestId(`pause-${r.id}`).click();
  await this.page.getByTestId(`paused-${r.id}`).waitFor();
});

Then('the {string} shows as paused on the home screen', async function (quest) {
  const r = this.routineNamed(quest);
  await this.goTo('#/home');
  const card = this.page.getByTestId(`quest-${r.id}`);
  await card.waitFor();
  assert.equal(await card.getAttribute('data-paused'), 'true');
  assert.match(await card.innerText(), /Paused/);
});

When('Raka carries on with the quest {int} minutes later', async function (minutes) {
  // Dinner. A jump in time is not counted as screen time (bounded clock ticks).
  await this.page.clock.fastForward(minutes * 60000);
  await this.goTo('#/home');
  await this.page.getByTestId(`quest-${this.pausedQuestId}`).click();
  await this.page.getByTestId('now-step').waitFor();
});

Then('Raka is welcomed back at {string} with the full {int} minutes', async function (step, minutes) {
  assert.equal((await this.page.getByTestId('now-step').textContent()).trim(), step);
  assert.match(await this.page.getByTestId('welcome-back').innerText(), /Welcome back/);
  assert.equal((await this.page.getByTestId('timer-left').textContent()).trim(), this.en('quest.minLeft', { n: minutes }));
});

Then('the stars Raka earned before the pause are kept', async function () {
  assert.equal(await this.starBalance(), this.starsBeforePause);
});
