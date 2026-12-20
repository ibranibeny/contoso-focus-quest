import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { STRINGS } from '../../app/js/i18n.js';
import { findClaims } from '../../tests/support/claims.mjs';

Given('a grown-up has set the language to Bahasa Indonesia', function () {
  this.state.settings.lang = 'id';
  this.dirty = true;
});

Then('the page language is {string}', async function (lang) {
  assert.equal(await this.page.evaluate(() => document.documentElement.lang), lang);
});

When('the translations are compared', function () {
  this.result.missing = Object.keys(STRINGS.en).filter((k) => !(k in STRINGS.id));
});

Then('every English text also exists in Bahasa Indonesia', function () {
  assert.deepEqual(this.result.missing, []);
});

When('every text the app can show is checked in every language', function () {
  this.result.claims = findClaims();
});

Then('none of it claims to diagnose, treat or cure ADHD', function () {
  assert.deepEqual(this.result.claims, []);
});
