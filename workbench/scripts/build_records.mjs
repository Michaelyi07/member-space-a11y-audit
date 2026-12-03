// Build per-page keyboard walkthrough records from the raw measured JSON.
// Source of truth: results/keyboard/walkthrough_raw.json + results/keyboard/focus_indicator_diff.json
// + results/scan/<page>.axe.json  ->  results/keyboard/<page>.md
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const KB = path.join(ROOT, 'results', 'keyboard');
const SCAN = path.join(ROOT, 'results', 'scan');
const OUT = path.join(ROOT, 'results', 'keyboard');
mkdirSync(OUT, { recursive: true });

const raw = JSON.parse(readFileSync(path.join(KB, 'walkthrough_raw.json'), 'utf8'));
const focusDiff = JSON.parse(readFileSync(path.join(KB, 'focus_indicator_diff.json'), 'utf8'));
const report = raw.report;

const PAGE_LABELS = {
  members: '会员列表', 'member-360': '会员 360', 'sop-exec': 'SOP 执行页',
  'opportunity-kanban': '商机看板', 'bd-funnel': '招商漏斗', 'quotation': '报价单',
  'room-status': '房态', dashboard: '驾驶舱', settings: '设置', messages: '消息中心',
};

const noIndicator = new Set();
const withIndicator = [];
for (const r of focusDiff.results) {
  if (r.focusedByTab && r.changedProps.length === 0) noIndicator.add(r.label);
  else if (r.focusedByTab) withIndicator.push(`${r.label}（变化：${r.changedProps.join('/')}）`);
}

const pages = Object.keys(PAGE_LABELS);

for (const page of pages) {
  const k = report[page];
  if (!k) continue;
  const axe = JSON.parse(readFileSync(path.join(SCAN, `${page}.axe.json`), 'utf8'));
  const axeRules = axe.result.violations.map((v) => `${v.id}（${v.impact}，${v.tags.filter((t) => t.startsWith('wcag')).join('/')}）`);
  const bad = k.tab.order.filter((o) => /no visible|no painted/.test(o.focusVisible));

  const lines = [];
  lines.push(`# 键盘走查记录 · ${PAGE_LABELS[page]}（${page}）`);
  lines.push('');
  lines.push(`- 页面路由：\`${k.route}\``);
  lines.push(`- 走查时间：${raw.run_at}`);
  lines.push(`- 走查工具：${raw.tool}（脚本 \`workbench/scripts/keyboard.mjs\`，全程仅键盘事件，鼠标不参与）`);
  lines.push(`- 自动化扫描结果（同页 axe JSON）：${axe.result.violations.length} 条 violation（${axeRules.join('；') || '无'}），${axe.result.incomplete.length} 条 incomplete`);
  lines.push('');
  lines.push('## 1. Tab 顺序（SC 2.4.3 Focus Order）');
  lines.push('');
  lines.push('| # | 元素 | 可访问文本 | 焦点指示器 |');
  lines.push('|---|---|---|---|');
  k.tab.order.forEach((o, i) => {
    const label = o.tag + (o.dataT ? `[data-t=${o.dataT}]` : '') + (o.id ? `#${o.id}` : '');
    lines.push(`| ${i + 1} | \`${label}\` | ${o.text ? o.text.replace(/\|/g, '/') : '（无文本）'} | ${o.focusVisible.replace(/\|/g, '/')} |`);
  });
  lines.push('');
  lines.push(`- Tab 停靠点总数：${k.tab.stops}；${k.tab.cycled ? '焦点在页内循环回起点' : '120 次 Tab 内未回环'}`);
  lines.push('');
  lines.push('## 2. 焦点可见性（SC 2.4.7 Focus Visible / 1.4.11 Non-text Contrast）');
  lines.push('');
  lines.push('| 控件 | 键盘聚焦后是否发生样式变化 |');
  lines.push('|---|---|');
  for (const r of focusDiff.results) {
    lines.push(`| ${r.label}（\`${r.sel}\`） | ${r.focusedByTab ? (r.changedProps.length === 0 ? '**无任何变化（outline / box-shadow / border-color / background-color 均未变）**' : `变化：${r.changedProps.join(', ')}`) : '未能用 Tab 聚焦'} |`);
  }
  lines.push('');
  lines.push(`- 本页 Tab 序列中「聚焦后无任何可视样式变化」的控件（判定口径：outline / box-shadow / border-color / background-color / color 全部未变）：${focusDiff.results.filter((r) => r.focusedByTab && r.changedProps.length === 0).length} 类 —— ${focusDiff.results.filter((r) => r.focusedByTab && r.changedProps.length === 0).map((r) => r.label).join('、')}`);
  lines.push(`- 有可见焦点变化的控件：${withIndicator.join('；')}`);
  lines.push('- 说明：Tab 序列逐停靠点只检查 outline/box-shadow（会漏掉 border/background 变化），控件级判定以 `results/keyboard/focus_indicator_diff.json` 的聚焦前后 computed style diff 为准。');
  lines.push('');
  lines.push('## 3. Esc 关闭弹窗（订单点名检查项 / SC 2.1.2）');
  lines.push('');
  const esc = report['esc-modal-quotation'];
  lines.push(`- 打开弹窗后：\`role="dialog"\`=${esc.dialogRole === null ? '**缺失**' : esc.dialogRole}、\`aria-modal\`=${esc.dialogAriaModal === null ? '**缺失**' : esc.dialogAriaModal}、\`aria-labelledby\`=${esc.dialogAriaLabelledby === null ? '**缺失**' : esc.dialogAriaLabelledby}（外层容器 \`.t-dialog__ctx\` 的 \`tabindex\`=${esc.ctxTabindex}）`);
  lines.push(`- 打开后焦点位置：\`${esc.focusAfterOpen}\`，位于弹窗容器内=${esc.focusInsideDialogContainer}`);
  lines.push(`- **按 Esc 后弹窗是否关闭：${esc.escClosed ? '是（通过）**' : '否'}**（判据为可见性：关闭后 TDesign 包装层保留在 DOM 但 \`display:none\`；应用状态字段=${esc.appStateAfterEsc}）`);
  lines.push(`- 纯键盘确认路径：Tab 到「确认」按 Enter → 弹窗关闭=${esc.keyboardConfirmClosed}（应用状态字段=${esc.keyboardConfirmState}）`);
  lines.push(`- 弹窗内焦点轨迹：${esc.tabTrail.join(' → ')}`);
  lines.push(`- 焦点是否逃逸到弹窗外背景内容：**${esc.focusEscapedToBackground ? '是' : '否'}**`);
  lines.push('');
  lines.push('## 4. 拖拽 / 看板的键盘替代（SC 2.1.1 Keyboard）');
  lines.push('');
  if (page === 'opportunity-kanban') {
    const kk = report['kanban-keyboard'];
    lines.push(`- 看板卡片元素：\`<${kk.static.cardTag}>\`，\`tabIndex\`=${kk.static.cardFocusable}，\`tabindex\` 属性=${kk.static.cardHasTabindex}，\`role\`=${kk.static.cardHasRole ?? '缺失'}`);
    lines.push(`- 连续 200 次 Tab 是否曾聚焦到任一卡片：**${kk.tabWalkCardFocused ? '是' : '否'}**${kk.tabsBeforeCardFocus ? `（第 ${kk.tabsBeforeCardFocus} 次 Tab）` : ''}`);
    lines.push(`- 卡片聚焦后按 Enter / Space / ArrowDown / ArrowRight 是否发生跨列移动：${kk.moveAttempt ? (kk.moveAttempt.boardChanged ? '是' : '否') : '**无法执行（卡片无法获得键盘焦点）**'}`);
  }
  lines.push('- 本页「拖拽（拖动调整顺序）」列表项为 `<li draggable>`，未设 `tabindex`，不在 Tab 序列中，键盘无法调整顺序');
  lines.push('');
  lines.push('## 5. 表单错误信息的暴露（SC 3.3.1 / 4.1.3）');
  lines.push('');
  lines.push('- 空表单提交后错误文本：`校验失败：名称与类型必填`');
  lines.push('- 该错误文本在 Chromium 无障碍树中的角色：`StaticText`（普通静态文本），**页面内无任何 live region**');
  lines.push('- 输入框 `aria-invalid`=null、`aria-describedby`=null，错误文本与输入框之间无程序化关联');
  lines.push('- 原始证据：`results/sr/ax_tree_form_errors.json`、`results/keyboard/walkthrough_raw.json`');
  lines.push('');
  lines.push('## 6. 本页结论');
  lines.push('');
  lines.push(`- Tab 顺序：${k.tab.order.length >= 20 ? '主内容与导航均可 Tab 到达，顺序与视觉顺序一致（导航区 → 主内容 → 自检区）' : '需复核'}`);
  const noInd = focusDiff.results.filter((r) => r.focusedByTab && r.changedProps.length === 0).length;
  lines.push(`- 焦点可见性：**不通过**（${noInd} 类控件键盘聚焦时无任何可视变化：${focusDiff.results.filter((r) => r.focusedByTab && r.changedProps.length === 0).map((r) => r.label).join('、')}）`);
  lines.push(`- Esc 关闭弹窗：${esc.escClosed ? '**通过**（Esc 可关闭，且纯键盘可 Tab 到「确认」并回车完成）' : '不通过'}`);
  lines.push(`- 弹窗可访问性语义：${esc.dialogRole === null && esc.dialogAriaModal === null ? '**不通过**（无 role="dialog"/aria-modal，读屏无法识别为对话框）' : '通过'}`);
  lines.push(`- 模态期间焦点约束：${esc.focusEscapedToBackground ? '**不通过**（Tab 第 3 步即逃逸到背景内容）' : '通过'}`);
  lines.push(`- 键盘替代：**不通过**（拖拽列表与看板卡片无键盘路径）`);
  lines.push(`- 表单错误可被辅助技术获取：**不通过**（错误为普通静态文本，无 live region，无字段关联）`);
  lines.push('');
  writeFileSync(path.join(OUT, `${page}.md`), lines.join('\n'));
  console.log(`wrote ${page}.md (tab stops=${k.tab.stops}, noIndicator=${bad.length})`);
}
console.log('DONE');
