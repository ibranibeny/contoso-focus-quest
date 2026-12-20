import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { starsForCompletion } from '../../app/js/domain/rewards.js';

Given('Raka has {int} stars', function (n) {
  this.state.wallet.stars = n;
  this.dirty = true;
});

Then('Raka sees praise that names {string} within {int} second', async function (step, seconds) {
  await this.page.waitForFunction((s) => document.querySelector('[data-testid=praise]')?.textContent.includes(s), step, { timeout: seconds * 1000 });
});

Then("Raka's star balance is {int}", async function (n) {
  await this.page.waitForFunction((v) => document.querySelector('[data-testid=star-balance] .star-count')?.textContent.trim() === String(v), n);
  assert.equal(await this.starBalance(), n);
});

Given('a grown-up has set the fade plan to {int} steps per star', function (per) {
  this.result.perStar = per;
});

When('the child completes {int} steps', function (done) {
  let stars = 0;
  for (let i = 1; i <= done; i += 1) stars += starsForCompletion(i, this.result.perStar);
  this.result.stars = stars;
});

Then('the child has earned {int} stars', function (stars) {
  assert.equal(this.result.stars, stars);
});

When('the reward rules are checked for randomness', async function () {
  this.result.sources = await Promise.all(['app/js/domain/rewards.js', 'app/js/domain/session.js'].map((f) => readFile(f, 'utf8')));
});

Then('no random numbers are used to decide stars or rewards', function () {
  for (const src of this.result.sources) assert.doesNotMatch(src, /Math\.random|getRandomValues|randomUUID|randomInt/);
});

When('Raka asks to swap stars for {string}', async function (reward) {
  await this.goTo('#/rewards');
  await this.page.locator('li.reward', { hasText: reward }).getByRole('button').click();
});

When('a grown-up answers the grown-up check correctly', async function () {
  await this.solveGate();
});

When('the grown-up check is cancelled', async function () {
  await this.page.locator('dialog').getByRole('button', { name: 'Cancel' }).click();
});

When('Raka looks at the reward {string}', async function (reward) {
  await this.goTo('#/rewards');
  this.result.reward = this.page.locator('li.reward', { hasText: reward });
});

Then('the reward says {string}', async function (text) {
  assert.match(await this.result.reward.innerText(), new RegExp(text));
});

Then('its swap button is disabled', async function () {
  assert.equal(await this.result.reward.getByRole('button').isDisabled(), true);
});
