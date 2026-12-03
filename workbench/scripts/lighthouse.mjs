// Lighthouse accessibility cross-check for the 10 key pages -> results/scan/<page>.lighthouse.json
import { spawnSync } from 'node:child_process';
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'results', 'scan');
mkdirSync(OUT, { recursive: true });

const BASE = process.env.BASE_URL || 'https://michaelyi07.github.io/member-space-a11y-audit';
const PAGES = [
  ['members', '/#/members'],
  ['member-360', '/#/member-360'],
  ['sop-exec', '/#/sop-exec'],
  ['opportunity-kanban', '/#/opportunity-kanban'],
  ['bd-funnel', '/#/bd-funnel'],
  ['quotation', '/#/quotation'],
  ['room-status', '/#/room-status'],
  ['dashboard', '/#/dashboard'],
  ['settings', '/#/settings'],
  ['messages', '/#/messages'],
];

const LH = path.join(ROOT, 'workbench', 'node_modules', 'lighthouse', 'cli', 'index.js');
const summary = [];
for (const [name, route] of PAGES) {
  const url = BASE + route;
  const outFile = path.join(OUT, `${name}.lighthouse.json`);
  const r = spawnSync(process.execPath, [
    LH,
    url, '--only-categories=accessibility', '--output=json', `--output-path=${outFile}`,
    '--chrome-flags=--headless=new --no-sandbox', '--quiet', '--preset=desktop',
  ], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status !== 0) {
    console.error(`FAIL ${name} status=${r.status} stderr=${String(r.stderr).slice(0, 400)}`);
    continue;
  }
  const j = JSON.parse(readFileSync(outFile, 'utf8'));
  const failed = Object.values(j.audits)
    .filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode === 'binary')
    .map((a) => ({ id: a.id, title: a.title, score: a.score }));
  summary.push({
    page: name, url,
    lighthouse_version: j.lighthouseVersion,
    chrome_version: j.environment?.hostUserAgent,
    accessibility_score: j.categories?.accessibility?.score,
    failed_audits: failed.map((f) => f.id),
  });
  console.log(`${name}: score=${j.categories?.accessibility?.score} failed=[${failed.map((f) => f.id).join(',')}]`);
}
writeFileSync(path.join(OUT, '_lighthouse_summary.json'), JSON.stringify({ base: BASE, run_at: new Date().toISOString(), pages: summary }, null, 2));
console.log('DONE');
