import { When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function axeSource() {
  // Read axe.min.js next to the package entry point; fall back to axe.source.
  try { return await readFile(join(dirname(require.resolve('axe-core')), 'axe.min.js'), 'utf8'); } catch { /* try the next way */ }
  try { return require('axe-core').source ?? null; } catch { return null; }
}

const SCREENS = {
  welcome: async (w) => { w.state = null; await w.open('#/'); },
  home: (w) => w.open('#/home'),
  quest: (w) => w.open('#/quest/homework'),
  rewards: (w) => w.open('#/rewards'),
  calm: (w) => w.open('#/calm'),
  dashboard: async (w) => { await w.open('#/home'); await w.openGrownUp('#/parent'); },
  report: async (w) => { await w.open('#/home'); await w.openGrownUp('#/parent/report'); },
};

/** Fallback for machines without axe-core: names, language and text contrast. */
function basicChecks() {
  const problems = [];
  if (!document.documentElement.lang) problems.push('page has no lang');
  const nameOf = (el) => (el.getAttribute('aria-label') || el.textContent || '').trim()
    || (el.id && document.querySelector(`label[for="${el.id}"]`)?.textContent.trim()) || el.getAttribute('title');
  for (const el of document.querySelectorAll('button, a[href], input:not([type=hidden]), select, [role=progressbar], svg[role=img]')) {
    if (el.closest('[aria-hidden="true"], [hidden]') || el.getClientRects().length === 0) continue;
    if (!nameOf(el)) problems.push(`no accessible name: ${el.outerHTML.slice(0, 90)}`);
  }
  const parse = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(',').map(Number); return { r: p[0], g: p[1], b: p[2], a: p[3] ?? 1 }; };
  const lum = ({ r, g, b }) => { const f = (c) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c.a > 0.5) return c; } return { r: 255, g: 255, b: 255 }; };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const el = node.parentElement;
    const text = node.textContent.trim();
    if (!text || seen.has(el) || /^[\p{Extended_Pictographic}\p{Emoji_Component}\s\u200d\ufe0f]+$/u.test(text)) continue;
    seen.add(el);
    if (el.closest('[aria-hidden="true"], .sr-only, [hidden], noscript, dialog:not([open]), button[disabled]') || el.getClientRects().length === 0) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden') continue;
    const fg = parse(cs.color);
    const L1 = lum(fg); const L2 = lum(bgOf(el));
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(cs.fontSize);
    const large = size >= 24 || (Number(cs.fontWeight) >= 700 && size >= 18.66);
    if (ratio < (large ? 3 : 4.5)) problems.push(`contrast ${ratio.toFixed(2)} for "${text.slice(0, 40)}"`);
  }
  return problems;
}

When('an accessibility check runs on the {word} screen', async function (screen) {
  const go = SCREENS[screen];
  if (!go) throw new Error(`Unknown screen ${screen}`);
  await go(this);
  const source = await axeSource();
  if (source) {
    await this.page.evaluate(source);
    const results = await this.page.evaluate((tags) => window.axe.run(document, { runOnly: { type: 'tag', values: tags } }), WCAG_TAGS);
    this.result.problems = results.violations
      .filter((v) => ['serious', 'critical'].includes(v.impact))
      .map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  } else {
    if (process.env.CI) throw new Error('axe-core is not installed: run npm install');
    this.log('axe-core not installed locally: running the basic checks instead.');
    this.result.problems = await this.page.evaluate(basicChecks);
  }
});

Then('it finds no serious or critical problems', function () {
  assert.deepEqual(this.result.problems, []);
});
