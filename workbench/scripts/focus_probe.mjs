// Focus-indicator differential probe: capture computed style BEFORE focus and AFTER keyboard focus,
// diff the properties that can carry a visible focus indicator (SC 2.4.7 / 1.4.11).
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'results', 'keyboard');
mkdirSync(OUT, { recursive: true });

const BASE = process.env.BASE_URL || 'https://michaelyi07.github.io/member-space-a11y-audit';
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();

const PROPS = ['outlineStyle', 'outlineWidth', 'outlineColor', 'boxShadow', 'borderColor', 'borderWidth', 'backgroundColor', 'color', 'textDecorationLine'];

async function stylesOf(sel) {
  return page.evaluate(({ sel, PROPS }) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const s = getComputedStyle(el);
    const out = { tag: el.tagName.toLowerCase(), cls: el.className?.toString().slice(0, 60) };
    for (const p of PROPS) out[p] = s[p];
    return out;
  }, { sel, PROPS });
}

const TARGETS = [
  ['plain-button-tdesign', '[data-t="modal-open"]'],
  ['download-outline-button', '[data-t="download-btn"]'],
  ['upload-button', '.t-upload button, [class*="t-upload"] button'],
  ['datepicker-input', '[class*="t-date-picker"] input, .t-input__inner'],
  ['native-button', '[data-t="form-submit"]'],
  ['nav-link', '[data-t="nav-item"]'],
];

const results = [];
for (const [label, sel] of TARGETS) {
  await page.goto(BASE + '/#/members', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const before = await stylesOf(sel);
  if (!before) { results.push({ label, sel, error: 'selector not found' }); console.log(`${label}: selector not found`); continue; }
  // move keyboard focus onto it via Tab loop (keyboard-only path)
  let focused = false;
  for (let i = 0; i < 80; i++) {
    await page.keyboard.press('Tab');
    const hit = await page.evaluate((s) => {
      const el = document.activeElement;
      const target = document.querySelector(s);
      return !!target && (el === target || target.contains(el));
    }, sel);
    if (hit) { focused = true; break; }
  }
  // TDesign 焦点样式带 CSS transition，立即采样会读到过渡中间帧（非确定性）——
  // 等动画稳定后再读，并连读两次确认不再变化
  await page.waitForTimeout(450);
  let after = await stylesOf(sel);
  await page.waitForTimeout(250);
  const after2 = await stylesOf(sel);
  if (JSON.stringify(after) !== JSON.stringify(after2)) {
    await page.waitForTimeout(300);
    after = await stylesOf(sel);
  }
  const diff = {};
  if (after) for (const p of PROPS) if (before[p] !== after[p]) diff[p] = { before: before[p], after: after[p] };
  results.push({ label, sel, focusedByTab: focused, before, after, diff, changedProps: Object.keys(diff) });
  console.log(`${label}: focused=${focused} changed=[${Object.keys(diff).join(',')}]`);
}

writeFileSync(path.join(OUT, 'focus_indicator_diff.json'), JSON.stringify({ run_at: new Date().toISOString(), note: 'keyboard Tab focus before/after computed-style diff', results }, null, 2));
await browser.close();
console.log('DONE');
