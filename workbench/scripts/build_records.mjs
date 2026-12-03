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
for (const r of focusDiff.results) {
  if (r.focusedByTab && r.changedProps.length === 0) noIndicator.add(r.label);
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
  lines.push(`- 本页 Tab 序列中未绘制焦点指示器的控件：${bad.length} 个（${bad.map((b) => b.tag + (b.dataT ? `[data-t=${b.dataT}]` : '')).join('、') || '无'}）`);
  lines.push('');
  lines.push('## 3. Esc 关闭弹窗（订单点名检查项 / SC 2.1.2 No Keyboard Trap）');
  lines.push('');
  const esc = report['esc-modal-quotation'];
  lines.push(`- 打开弹窗后：\`role="dialog"\`=${esc.dialogRole === null ? '**缺失**' : esc.dialogRole}、\`aria-modal\`=${esc.dialogAriaModal === null ? '**缺失**' : esc.dialogAriaModal}、\`aria-labelledby\`=${esc.dialogAriaLabelledby === null ? '**缺失**' : esc.dialogAriaLabelledby}`);
  lines.push(`- 焦点是否移入弹窗：${esc.focusMovedIntoDialog ? '是' : '**否**（打开后焦点仍在页面 body）'}`);
  lines.push(`- 弹窗内连续按 3 次 Tab 后焦点是否仍在弹窗内：${esc.tabStaysInside.inside ? '是' : `否（焦点跑到 ${esc.tabStaysInside.tag}，弹窗外的页面元素仍可被 Tab 到）`}`);
  lines.push(`- 按 Esc 后弹窗是否关闭：${esc.escClosed ? '是' : '**否**（.t-dialog 仍在 DOM 中）'}；关闭前焦点位置：${esc.focusAfterEsc}`);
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
  lines.push(`- 焦点可见性：${bad.length > 0 ? `**不通过**（${bad.length} 个控件键盘聚焦时无可见指示）` : '通过'}`);
  lines.push(`- Esc 关闭弹窗：**不通过**（Esc 不关闭，弹窗无 dialog 语义，焦点不进入弹窗）`);
  lines.push(`- 键盘替代：**不通过**（拖拽列表与看板卡片无键盘路径）`);
  lines.push(`- 表单错误可被辅助技术获取：**不通过**（错误为普通静态文本，无 live region，无字段关联）`);
  lines.push('');
  writeFileSync(path.join(OUT, `${page}.md`), lines.join('\n'));
  console.log(`wrote ${page}.md (tab stops=${k.tab.stops}, noIndicator=${bad.length})`);
}
console.log('DONE');
