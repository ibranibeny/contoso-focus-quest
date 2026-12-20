// Assemble the GitHub Pages site: the guide (site/), the app (app/) and the
// test reports produced by CI (reports/). Output: _site/
import { cp, mkdir, rm, writeFile, stat } from 'node:fs/promises';

const exists = async (p) => !!(await stat(p).catch(() => null));
await rm('_site', { recursive: true, force: true });
await mkdir('_site', { recursive: true });
if (await exists('site')) await cp('site', '_site', { recursive: true });
await cp('app', '_site/app', { recursive: true });
if (await exists('reports')) await cp('reports', '_site/reports', { recursive: true });
await writeFile('_site/.nojekyll', '');
await writeFile('_site/version.json', JSON.stringify({
  commit: process.env.GITHUB_SHA ?? 'local',
  run: process.env.GITHUB_RUN_ID ?? null,
  repo: process.env.GITHUB_REPOSITORY ?? null,
  builtAt: new Date().toISOString(),
}, null, 2));
console.log('Site assembled in _site/');
