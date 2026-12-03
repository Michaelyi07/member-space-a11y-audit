// axe-core scan of 10 key workbench pages -> results/scan/<page>.axe.json
// Tool: @axe-core/playwright (axe-core engine). Raw AxeResults stored verbatim under `result`.
import { chromium } from 'playwright-core';
import AxeBuilder from '@axe-core/playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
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

const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const summary = [];

for (const [name, route] of PAGES) {
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500); // let TDesign finish mount
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  const payload = {
    page: name,
    url: BASE + route,
    scanned_at: new Date().toISOString(),
    tool: {
      name: '@axe-core/playwright',
      engine: result.testEngine, // includes axe-core version
      ruleset: ['wcag2a', 'wcag2aa', 'wcag21aa'],
      browser: 'Chromium (playwright, channel=chrome)',
    },
    result, // raw AxeResults verbatim
  };
  writeFileSync(path.join(OUT, `${name}.axe.json`), JSON.stringify(payload, null, 2));
  const byImpact = {};
  for (const v of result.violations) byImpact[v.impact] = (byImpact[v.impact] || 0) + v.nodes.length;
  summary.push({
    page: name, violations: result.violations.length,
    violation_nodes: result.violations.reduce((s, v) => s + v.nodes.length, 0),
    incomplete: result.incomplete.length, passes: result.passes.length,
    byImpact,
    rule_ids: result.violations.map((v) => v.id),
  });
  console.log(`${name}: violations=${result.violations.length} incomplete=${result.incomplete.length} rules=[${result.violations.map((v) => v.id).join(',')}]`);
}
writeFileSync(path.join(OUT, '_summary.json'), JSON.stringify({ base: BASE, scanned_at: new Date().toISOString(), pages: summary }, null, 2));
await browser.close();
console.log('DONE');
