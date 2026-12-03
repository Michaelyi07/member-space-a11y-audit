// Keyboard-only walkthrough of 10 key workbench pages -> results/keyboard/
// Covers: Tab order + focus visibility (SC 2.4.3 / 2.4.7), Esc closes modal (SC 2.1.2),
// kanban drag-and-drop keyboard alternative attempt (SC 2.1.1),
// form error message screen-reader exposure analysis (SC 3.3.1 / 4.1.3).
// All output is raw measured data from real browser runs.
import { chromium } from 'playwright-core';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'results', 'keyboard');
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

async function describeFocus() {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el || el === document.body) return { stop: true };
    const s = getComputedStyle(el);
    const cs = el.computedStyleMap ? null : null;
    return {
      tag: el.tagName.toLowerCase(),
      id: el.id || null,
      dataT: el.getAttribute('data-t'),
      text: (el.textContent || '').trim().slice(0, 40),
      ariaLabel: el.getAttribute('aria-label'),
      focusVisible: s.outlineStyle !== 'none' && s.outlineWidth !== '0px' ? `outline ${s.outlineWidth} ${s.outlineColor}` : (s.boxShadow !== 'none' ? `box-shadow ${s.boxShadow.slice(0, 60)}` : (el.matches(':focus-visible') ? ':focus-visible but no painted indicator' : 'no visible indicator')),
      outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth, outlineColor: s.outlineColor,
      boxShadow: s.boxShadow === 'none' ? null : s.boxShadow.slice(0, 80),
    };
  });
}

async function tabWalk(route) {
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  const order = [];
  let cycled = false;
  for (let i = 0; i < 120; i++) {
    await page.keyboard.press('Tab');
    const info = await describeFocus();
    if (info.stop) break;
    const key = info.tag + (info.dataT ? `[data-t=${info.dataT}]` : '') + (info.id ? '#' + info.id : '') + info.text;
    if (order.length && order[0].key === key) { cycled = true; break; }
    order.push({ ...info, key });
  }
  return { order, cycled, stops: order.length };
}

const report = {};

// ---- 1) Tab order + focus visibility on every page ----
for (const [name, route] of PAGES) {
  const walk = await tabWalk(route);
  report[name] = { route: BASE + route, tab: walk };
  console.log(`tab ${name}: stops=${walk.stops} cycled=${walk.cycled} noIndicator=${walk.order.filter((o) => o.focusVisible.includes('no visible') || o.focusVisible.includes('no painted')).length}`);
}

// ---- 2) Esc closes modal (SC 2.1.2) on pages embedding CheckZone ----
async function escModal(name, route) {
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.click('[data-t="modal-open"]');
  await page.waitForSelector('.t-dialog', { timeout: 5000 });
  await page.waitForTimeout(500);
  // 判据：对话框「是否可见」，不是「DOM 里还有没有 .t-dialog」
  // （TDesign 关闭后包装层保留在 DOM 中但 display:none —— 只看 DOM 会产生假阳性）
  const visible = () => page.evaluate(() => {
    const wrap = document.querySelector('.t-dialog__ctx');
    const dlg = document.querySelector('.t-dialog');
    if (!dlg) return { present: false, visible: false };
    const cs = getComputedStyle(dlg);
    const wcs = wrap ? getComputedStyle(wrap) : null;
    const isVisible = dlg.getClientRects().length > 0 && cs.display !== 'none' && cs.visibility !== 'hidden'
      && cs.opacity !== '0' && (!wcs || wcs.display !== 'none');
    return {
      present: true, visible: isVisible,
      wrapperDisplay: wcs ? wcs.display : null,
      appState: document.querySelector('[data-t="modal-result"]')?.textContent || null,
    };
  });
  const before = await visible();
  const beforeAttrsUnused = await page.evaluate(() => {
    const ctx = document.querySelector('.t-dialog__ctx');
    const dlg = document.querySelector('.t-dialog');
    return {
      dialogRole: dlg?.getAttribute('role') ?? null,
      dialogAriaModal: dlg?.getAttribute('aria-modal') ?? null,
      dialogAriaLabelledby: dlg?.getAttribute('aria-labelledby') ?? null,
      ctxRole: ctx?.getAttribute('role') ?? null,
      ctxTabindex: ctx?.getAttribute('tabindex') ?? null,
      focusAfterOpen: (() => { const a = document.activeElement; return a ? `${a.tagName}.${String(a.className || '').split(' ')[0]}` : null; })(),
      focusInsideDialogContainer: !!(ctx && document.activeElement && ctx.contains(document.activeElement)),
    };
  });
  // Tab 遍历弹窗内焦点，记录是否逃逸到背景内容
  const tabTrail = [];
  let escaped = false;

  // 子测试 1：键盘确认路径——Tab 到「确认」按 Enter 是否关闭
  let keyboardConfirmClosed = null;
  let keyboardConfirmState = null;
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    const isConfirm = await page.evaluate(() => (document.activeElement?.className || '').includes('t-dialog__confirm'));
    if (isConfirm) {
      await page.keyboard.press('Enter');
      await page.waitForTimeout(700);
      const st = await visible();
      keyboardConfirmClosed = st.visible === false;
      keyboardConfirmState = st.appState;
      break;
    }
  }

  // 子测试 2：Esc 关闭（需在焦点位于弹窗内时按键，组件才能收到）
  await page.click('[data-t="modal-open"]');
  await page.waitForSelector('.t-dialog', { timeout: 5000 });
  await page.waitForTimeout(500);
  const attrsAtOpen = await page.evaluate(() => {
    const ctx = document.querySelector('.t-dialog__ctx');
    const dlg = document.querySelector('.t-dialog');
    return {
      dialogRole: dlg?.getAttribute('role') ?? null,
      dialogAriaModal: dlg?.getAttribute('aria-modal') ?? null,
      dialogAriaLabelledby: dlg?.getAttribute('aria-labelledby') ?? null,
      ctxRole: ctx?.getAttribute('role') ?? null,
      ctxTabindex: ctx?.getAttribute('tabindex') ?? null,
      focusAfterOpen: (() => { const a = document.activeElement; return a ? `${a.tagName}.${String(a.className || '').split(' ')[0]}` : null; })(),
      focusInsideDialogContainer: !!(ctx && document.activeElement && ctx.contains(document.activeElement)),
    };
  });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);
  const afterEsc = await visible();

  // 子测试 3：焦点是否逃逸到弹窗外的背景内容
  await page.click('[data-t="modal-open"]');
  await page.waitForSelector('.t-dialog', { timeout: 5000 });
  await page.waitForTimeout(400);
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    const st = await page.evaluate(() => {
      const a = document.activeElement;
      const ctx = document.querySelector('.t-dialog__ctx');
      return { tag: a?.tagName, txt: (a?.textContent || '').trim().slice(0, 10), inside: !!(ctx && a && ctx.contains(a)) };
    });
    tabTrail.push(`${st.tag}:${st.txt}${st.inside ? '(inDlg)' : '(OUTSIDE)'}`);
    if (!st.inside) { escaped = true; break; }
  }
  // 收尾：确保弹窗关闭，避免影响后续步骤
  const leftover = await visible();
  if (leftover.visible) {
    await page.evaluate(() => document.querySelector('.t-dialog__cancel')?.click());
    await page.waitForTimeout(500);
  }
  return {
    modalOpened: before.present && before.visible,
    visibleAfterEsc: afterEsc.visible,
    escClosed: afterEsc.visible === false,
    appStateAfterEsc: afterEsc.appState,
    keyboardConfirmClosed,
    keyboardConfirmState,
    dialogRole: attrsAtOpen.dialogRole,
    dialogAriaModal: attrsAtOpen.dialogAriaModal,
    dialogAriaLabelledby: attrsAtOpen.dialogAriaLabelledby,
    ctxRole: attrsAtOpen.ctxRole,
    ctxTabindex: attrsAtOpen.ctxTabindex,
    focusAfterOpen: attrsAtOpen.focusAfterOpen,
    focusInsideDialogContainer: attrsAtOpen.focusInsideDialogContainer,
    tabTrail,
    focusEscapedToBackground: escaped,
  };
}
report['esc-modal-quotation'] = await escModal('quotation', '/#/quotation');
report['esc-modal-settings'] = await escModal('settings', '/#/settings');
console.log('esc quotation:', JSON.stringify(report['esc-modal-quotation']));
console.log('esc settings:', JSON.stringify(report['esc-modal-settings']));

// ---- 3) Kanban keyboard alternative attempt (SC 2.1.1) ----
{
  const route = '/#/opportunity-kanban';
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  // try to reach a kanban card by keyboard alone
  const attempt = await page.evaluate(async () => {
    const card = document.querySelector('[data-t^="kanban-card-"]');
    const cols = [...document.querySelectorAll('[data-t^="kanban-col-"]')].map((c) => c.getAttribute('data-t'));
    return {
      cardFocusable: card ? (card.tabIndex >= 0 ? true : 'tabIndex<0') : 'not-found',
      cardTag: card?.tagName,
      cardHasRole: card?.getAttribute('role') || null,
      cardHasTabindex: card?.hasAttribute('tabindex') || false,
      columns: cols,
    };
  });
  // walk 200 tabs and record whether any kanban card ever receives focus
  let cardFocused = false;
  const focusedSeq = [];
  for (let i = 0; i < 200; i++) {
    await page.keyboard.press('Tab');
    const dt = await page.evaluate(() => document.activeElement?.getAttribute('data-t') || document.activeElement?.tagName);
    if (typeof dt === 'string' && dt.startsWith('kanban-card')) { cardFocused = true; break; }
    focusedSeq.push(dt);
  }
  // even if focused, try Enter/Space/Arrows and check board state change
  let moveAttempt = null;
  if (cardFocused) {
    const before = await page.evaluate(() => document.querySelector('[data-t^="kanban-col-"]')?.textContent);
    for (const k of ['Enter', ' ', 'ArrowDown', 'ArrowRight']) await page.keyboard.press(k);
    await page.waitForTimeout(400);
    const after = await page.evaluate(() => document.querySelector('[data-t^="kanban-col-"]')?.textContent);
    moveAttempt = { boardChanged: before !== after };
  }
  report['kanban-keyboard'] = { static: attempt, tabWalkCardFocused: cardFocused, tabsBeforeCardFocus: cardFocused ? focusedSeq.length + 1 : null, moveAttempt };
  console.log('kanban:', JSON.stringify(report['kanban-keyboard']));
}

// ---- 4) Form error message screen-reader exposure analysis (SC 3.3.1 / 4.1.3) ----
async function formErrors(name, route) {
  await page.goto(BASE + route, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.click('[data-t="form-submit"]'); // submit empty -> validation error
  await page.waitForTimeout(300);
  return page.evaluate(() => {
    const result = {};
    const errEl = document.querySelector('[data-t="form-result"]');
    result.errorText = errEl?.textContent;
    result.errorElementHasRole = errEl?.getAttribute('role') || null;
    result.errorInAriaLive = (() => {
      let n = errEl, live = false, path = [];
      while (n && n !== document.body) {
        const r = n.getAttribute?.('role') || '';
        const a = n.getAttribute?.('aria-live') || '';
        if (r === 'alert' || r === 'status' || a) { live = true; path.push(`${n.tagName.toLowerCase()}[role=${r},aria-live=${a}]`); }
        n = n.parentElement;
      }
      return { live, ancestors: path };
    })();
    result.inputs = [...document.querySelectorAll('[data-t="uat-form"] input, [data-t="uat-form"] select, [data-t="uat-form"] textarea')].map((i) => ({
      tag: i.tagName.toLowerCase(), name: i.getAttribute('name'),
      hasLabel: !!i.labels?.length,
      ariaInvalid: i.getAttribute('aria-invalid'),
      ariaDescribedby: i.getAttribute('aria-describedby'),
      ariaErrormessage: i.getAttribute('aria-errormessage'),
      requiredAttr: i.hasAttribute('required'),
      ariaRequired: i.getAttribute('aria-required'),
    }));
    return result;
  });
}
report['form-errors-quotation'] = await formErrors('quotation', '/#/quotation');
report['form-errors-settings'] = await formErrors('settings', '/#/settings');
console.log('form quotation:', JSON.stringify(report['form-errors-quotation']));
console.log('form settings:', JSON.stringify(report['form-errors-settings']));

writeFileSync(path.join(OUT, 'walkthrough_raw.json'), JSON.stringify({ base: BASE, run_at: new Date().toISOString(), tool: 'playwright-core channel=chrome', report }, null, 2));
await browser.close();
console.log('DONE');
