// Accessibility-tree evidence for the form error message (SC 3.3.1 / 4.1.3).
// Uses CDP Accessibility.getFullAXTree -> what an assistive technology actually receives
// from Chromium's AX engine. This is NOT a human screen-reader session (no NVDA/VoiceOver run).
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'results', 'sr');
mkdirSync(OUT, { recursive: true });

const BASE = process.env.BASE_URL || 'https://michaelyi07.github.io/member-space-a11y-audit';
const CASES = [
  ['quotation', '/#/quotation'],
  ['settings', '/#/settings'],
];

const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const out = [];

for (const [name, route] of CASES) {
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.click('[data-t="form-submit"]'); // empty submit -> validation error
  await page.waitForTimeout(400);

  const client = await context.newCDPSession(page);
  await client.send('Accessibility.enable');
  const { nodes } = await client.send('Accessibility.getFullAXTree');
  await client.detach();

  const pick = nodes.filter((n) => {
    const name = n.name?.value || '';
    const role = n.role?.value || '';
    return /校验失败|名称|类型|备注|提交表单|文本框|组合框|多行/.test(name + ' ' + role);
  }).map((n) => ({
    nodeId: n.nodeId,
    role: n.role?.value,
    name: n.name?.value,
    ignored: n.ignored,
    properties: (n.properties || []).map((p) => `${p.name}=${p.value?.value}`),
  }));

  const liveRegions = nodes.filter((n) =>
    (n.properties || []).some((p) => p.name === 'live' && p.value?.value !== 'off')).map((n) => ({
      role: n.role?.value, name: n.name?.value,
      live: (n.properties || []).find((p) => p.name === 'live')?.value?.value,
    }));

  const errorText = await page.evaluate(() => document.querySelector('[data-t="form-result"]')?.textContent);
  const describedByTargets = await page.evaluate(() =>
    [...document.querySelectorAll('[data-t="uat-form"] input, [data-t="uat-form"] select, [data-t="uat-form"] textarea')]
      .map((i) => ({ name: i.getAttribute('name'), ariaDescribedby: i.getAttribute('aria-describedby'), ariaInvalid: i.getAttribute('aria-invalid') })));

  const record = { page: name, route: BASE + route, errorText, axTreeExcerpt: pick, liveRegionsInPage: liveRegions, formControlAria: describedByTargets };
  out.push(record);
  console.log(`--- ${name} --- errorText=${errorText}`);
  console.log('live regions found:', JSON.stringify(liveRegions));
  console.log('ax nodes mentioning error/labels:', JSON.stringify(pick, null, 1).slice(0, 1200));
}

writeFileSync(path.join(OUT, 'ax_tree_form_errors.json'), JSON.stringify({ run_at: new Date().toISOString(), method: 'CDP Accessibility.getFullAXTree (Chromium AX engine)', caveat: 'Static AX-tree analysis, not a human screen-reader session', cases: out }, null, 2));
await browser.close();
console.log('DONE');
