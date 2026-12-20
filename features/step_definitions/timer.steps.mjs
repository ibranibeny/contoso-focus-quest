import { When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';

When('Raka starts the timer', async function () {
  await this.ensureOpen();
  await this.page.locator('#timerStart').click();
});

When('Raka pauses the timer', async function () {
  await this.page.locator('#timerToggle').click();
});

When('{int} minutes pass', async function (minutes) {
  await this.passTime(minutes);
});

Then('the timer says {string}', async function (text) {
  assert.equal((await this.page.getByTestId('timer-left').textContent()).trim(), text);
});

Then('the time picture is {int}% full', async function (pct) {
  assert.equal(Number(await this.page.locator('#timerMeter').getAttribute('aria-valuenow')), pct);
});

Then('Raka sees the message {string}', async function (text) {
  assert.equal((await this.page.locator('#timeUp').textContent()).trim(), text);
});

Then('no sound has been played', async function () {
  assert.equal(await this.page.evaluate(() => window.__sounds), 0);
});
