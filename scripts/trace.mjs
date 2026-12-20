// Traceability gate (SDD x BDD): every functional requirement in specs/*/spec.md
// must have at least one runnable scenario, and every @FR tag must exist in a spec.
// Requirements that are specified but not built yet say "(Planned)" or "(Phase 2)"
// after their ID: they need @wip scenarios instead, so a spec pull request can pass
// Gate 2 before any code exists. The pull request that builds the behaviour removes
// the marker and the @wip tags together. FR numbers are unique across all specs.
// Writes reports/traceability.{json,md} and the GitHub job summary when available.
import { readFile, readdir, mkdir, writeFile, appendFile } from 'node:fs/promises';
import { join } from 'node:path';


async function walk(dir, re) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p, re)); else if (re.test(p)) out.push(p);
  }
  return out.sort();
}

const SPECS = (await walk('specs', /[\\/]spec\.md$/));
const reqs = new Map();
const duplicates = [];
for (const file of SPECS) {
  const spec = await readFile(file, 'utf8');
  for (const m of spec.matchAll(/^- \*\*(FR-\d{3})\*\*(.*)$/gm)) {
    if (reqs.has(m[1])) { duplicates.push(`${m[1]} is defined in ${reqs.get(m[1]).spec} and ${file}`); continue; }
    const phase2 = /\(Phase 2\)/i.test(m[2]);
    const planned = /\(Planned\)/i.test(m[2]);
    reqs.set(m[1], { id: m[1], spec: file, text: m[2].replace(/^[:\s]+/, '').trim(), phase2, planned, scenarios: [], wip: [], unit: 0 });
  }
}
const notBuilt = (r) => r.phase2 || r.planned;
const marker = (r) => (r.phase2 ? '(Phase 2)' : '(Planned)');

// Scenarios with their effective tags (feature + scenario + examples rows count as one each).
const unknown = [];
for (const file of await walk('features', /\.feature$/)) {
  const lines = (await readFile(file, 'utf8')).split(/\r?\n/);
  let pending = [];
  let featureTags = [];
  let current = null;
  let inExamples = false;
  let headerSeen = false;
  const flush = () => {
    if (!current) return;
    const count = current.outline ? Math.max(current.rows, 1) : 1;
    const tags = [...featureTags, ...current.tags];
    const wip = tags.includes('@wip');
    for (const t of tags.filter((x) => /^@FR-\d{3}$/.test(x))) {
      const id = t.slice(1);
      const r = reqs.get(id);
      if (!r) { unknown.push(`${file}: ${t}`); continue; }
      for (let i = 0; i < count; i += 1) (wip ? r.wip : r.scenarios).push(`${file} › ${current.name}`);
    }
    current = null;
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith('@')) { pending.push(...line.split(/\s+/)); continue; }
    if (line.startsWith('Feature:')) { featureTags = pending; pending = []; continue; }
    const sc = /^(Scenario Outline|Scenario Template|Scenario|Example):\s*(.*)$/.exec(line);
    if (sc) { flush(); current = { name: sc[2], tags: pending, outline: sc[1].includes('Outline') || sc[1].includes('Template'), rows: 0 }; pending = []; inExamples = false; continue; }
    if (/^(Examples|Scenarios):/.test(line)) { inExamples = true; headerSeen = false; continue; }
    if (inExamples && line.startsWith('|') && current) { if (headerSeen) current.rows += 1; else headerSeen = true; }
  }
  flush();
}

for (const file of await walk('tests/unit', /\.test\.mjs$/)) {
  const src = await readFile(file, 'utf8');
  for (const m of src.matchAll(/\bFR-\d{3}\b/g)) if (reqs.has(m[0])) reqs.get(m[0]).unit += 1;
}

const problems = [...duplicates];
for (const r of reqs.values()) {
  if (!notBuilt(r) && r.scenarios.length === 0) problems.push(`${r.id} has no runnable scenario`);
  if (notBuilt(r) && r.wip.length === 0) problems.push(`${r.id} ${marker(r)} has no @wip scenario`);
  if (notBuilt(r) && r.scenarios.length > 0) problems.push(`${r.id} is marked ${marker(r)} but has runnable scenarios: remove the marker when the behaviour is built`);
}
problems.push(...unknown.map((u) => `unknown requirement tag ${u}`));

const rows = [...reqs.values()];
const md = [
  '# Traceability: requirements -> scenarios -> tests',
  '',
  `Generated from ${SPECS.map((f) => `\`${f}\``).join(', ')}, \`features/**/*.feature\` and \`tests/unit\`.`,
  '',
  '| Requirement | Phase | Runnable scenarios | Specified (@wip) | Unit test refs | Status |',
  '|---|---|---|---|---|---|',
  ...rows.map((r) => `| **${r.id}** ${r.text.replace(/\|/g, '/').slice(0, 90)} | ${r.phase2 ? '2' : r.planned ? '1 (planned)' : '1'} | ${r.scenarios.length} | ${r.wip.length} | ${r.unit} | ${(notBuilt(r) ? r.wip.length && !r.scenarios.length : r.scenarios.length) ? 'OK' : 'GAP'} |`),
  '',
  problems.length ? `**${problems.length} problem(s):**\n\n${problems.map((p) => `- ${p}`).join('\n')}` : '**No gaps.** Every requirement is covered.',
  '',
].join('\n');

await mkdir('reports', { recursive: true });
await writeFile('reports/traceability.json', JSON.stringify({ generatedAt: new Date().toISOString(), requirements: rows, problems }, null, 2));
await writeFile('reports/traceability.md', md);
if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `${md}\n`);

const built = rows.filter((r) => !notBuilt(r)).length;
const planned = rows.filter((r) => r.planned && !r.phase2).length;
console.log(`Traceability: ${rows.length} requirements in ${SPECS.length} spec(s) (${built} built, ${planned} planned, ${rows.length - built - planned} phase 2), `
  + `${rows.reduce((n, r) => n + r.scenarios.length, 0)} runnable scenario links, ${rows.reduce((n, r) => n + r.wip.length, 0)} @wip links.`);
if (problems.length) {
  console.error(problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}
console.log('No gaps.');
