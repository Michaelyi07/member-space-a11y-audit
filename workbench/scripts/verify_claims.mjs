// verify_claims.mjs — 机械对账：把交付文档里的每条数字与点名文件，同原始数据/仓库实况逐项核对。
// 目的：让"文档声称"可被任何人独立复算，而不是靠人读文档相信文档。
// 用法：node scripts/verify_claims.mjs   （需在已提交且工作区干净的仓库内运行）
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const read = (p) => readFileSync(path.join(ROOT, p), 'utf8');
const git = (...a) => execSync(`git ${a.join(' ')}`, { cwd: ROOT, encoding: 'utf8' }).trim();

const axeSummary = JSON.parse(read('results/scan/_summary.json'));
const lhSummary = JSON.parse(read('results/scan/_lighthouse_summary.json'));
const walk = JSON.parse(read('results/keyboard/walkthrough_raw.json'));
const contrast = JSON.parse(read('results/contrast/contrast_manual.json'));
const axTree = JSON.parse(read('results/sr/ax_tree_form_errors.json'));
const focusDiff = JSON.parse(read('results/keyboard/focus_indicator_diff.json'));

const report = read('report.md');
const issues = read('issues.md');
const body = read('solution_text.txt');
const readme = read('README.md');
const docs = { 'report.md': report, 'issues.md': issues, 'solution_text.txt': body, 'README.md': readme };

const checks = [];
const check = (name, expected, actual, where = 'raw data') =>
  checks.push({ name, expected: String(expected), actual: String(actual), pass: String(expected) === String(actual), where });

// ---------- 1. 数字对账 ----------
const pages = axeSummary.pages;
const nodeCount = pages.reduce((s, p) => s + p.violation_nodes, 0);
const crit = pages.reduce((s, p) => s + (p.byImpact.critical || 0), 0);
const ser = pages.reduce((s, p) => s + (p.byImpact.serious || 0), 0);
const inc = pages.reduce((s, p) => s + p.incomplete, 0);
check('受审页数', 10, pages.length, 'results/scan/_summary.json');
check('violation 节点总数', 21, nodeCount, 'results/scan/_summary.json');
check('critical 节点数', 11, crit, 'results/scan/_summary.json');
check('serious 节点数', 10, ser, 'results/scan/_summary.json');
check('incomplete 数', 1, inc, 'results/scan/_summary.json');
check('axe 规则集合', 'color-contrast,select-name', [...new Set(pages.flatMap((p) => p.rule_ids))].sort().join(','), 'results/scan/_summary.json');
const lhScores = lhSummary.pages.map((p) => p.accessibility_score);
check('Lighthouse 最低分', 0.88, Math.min(...lhScores), 'results/scan/_lighthouse_summary.json');
check('Lighthouse 最高分', 0.91, Math.max(...lhScores), 'results/scan/_lighthouse_summary.json');
check('Lighthouse 增量规则', 'heading-order', [...new Set(lhSummary.pages.flatMap((p) => p.failed_audits))].filter((r) => !['color-contrast', 'select-name'].includes(r)).join(','), 'results/scan/_lighthouse_summary.json');
check('逐页 Tab 停靠点', '31,22,26,22,22,21,23,22,24,22', pages.map((p) => walk.report[p.page].tab.stops).join(','), 'results/keyboard/walkthrough_raw.json');
const esc = walk.report['esc-modal-quotation'];
check('Esc 可关闭弹窗', true, esc.escClosed, 'results/keyboard/walkthrough_raw.json');
check('纯键盘可完成弹窗操作', true, esc.keyboardConfirmClosed, 'results/keyboard/walkthrough_raw.json');
check('弹窗 role 属性缺失', null, esc.dialogRole, 'results/keyboard/walkthrough_raw.json');
check('弹窗 aria-modal 缺失', null, esc.dialogAriaModal, 'results/keyboard/walkthrough_raw.json');
check('焦点进入弹窗容器', true, esc.focusInsideDialogContainer, 'results/keyboard/walkthrough_raw.json');
check('模态期间焦点逃逸到背景', true, esc.focusEscapedToBackground, 'results/keyboard/walkthrough_raw.json');
const kb = walk.report['kanban-keyboard'];
check('看板卡片键盘不可达', false, kb.tabWalkCardFocused, 'results/keyboard/walkthrough_raw.json');
check('看板卡片 tabIndex<0', 'tabIndex<0', kb.static.cardFocusable, 'results/keyboard/walkthrough_raw.json');
check('表单错误无 live region', 0, axTree.cases[0].liveRegionsInPage.length, 'results/sr/ax_tree_form_errors.json');
check('错误文本在 AX 树中为 StaticText（非 alert/status）', true, axTree.cases[0].axTreeExcerpt.some((n) => n.role === 'StaticText' && (n.name || '').includes('校验失败')), 'results/sr/ax_tree_form_errors.json');
const cm = Object.fromEntries(contrast.cases.map((c) => [c.id, c]));
check('topbar-hint 实测对比度', '3.058', cm['topbar-hint'].measured_ratio, 'results/contrast/contrast_manual.json');
check('漏斗渐变起始端对比度', '3.894', cm['funnel-bar-gradient-start'].measured_ratio, 'results/contrast/contrast_manual.json');
check('漏斗渐变末端对比度', '2.488', cm['funnel-bar-gradient-end'].measured_ratio, 'results/contrast/contrast_manual.json');
check('顶栏文字候选色对比度', '5.766', cm['topbar-hint-candidate'].measured_ratio, 'results/contrast/contrast_manual.json');
check('无样式变化的 TDesign 控件类数（稳定态采样）', 2, focusDiff.results.filter((r) => r.focusedByTab && r.changedProps.length === 0).length, 'results/keyboard/focus_indicator_diff.json');
const cmAll = Object.fromEntries(contrast.cases.map((c) => [c.id, c]));
check('按钮聚焦态文字对比度（稳定态）', '15.523', cmAll['tdesign-button-focus-text'].measured_ratio, 'results/contrast/contrast_manual.json');
check('按钮聚焦态指示器对比度（稳定态）', '15.523', cmAll['tdesign-button-focus-indicator'].measured_ratio, 'results/contrast/contrast_manual.json');
check('问题清单条数', 12, (issues.match(/^## A11Y-\d{3}/gm) || []).length, 'issues.md');
check('问题编号连续且唯一', 'true', String(new Set((issues.match(/^## A11Y-\d{3}/gm) || []).map((s) => s.slice(3))).size === 12), 'issues.md');
check('报告声明问题数', '12 类问题', report.includes('12 类问题') ? '12 类问题' : '不匹配', 'report.md');
check('正文声明问题数', '12 类问题', body.includes('12 类问题') ? '12 类问题' : '不匹配', 'solution_text.txt');
check('报告不残留"Esc 不关闭"表述', '无', /Esc 不关闭/.test(report + issues + body) ? '有' : '无', 'report/issues/body');
check('正文不残留 A11Y-007/A11Y-014 编号', '无', /A11Y-007|A11Y-014/.test(report + issues + body) ? '有' : '无', 'report/issues/body');

// ---------- 2. 点名文件可取回 ----------
// 可取回集合 = 已跟踪 ∪ 未跟踪未忽略（后者即"下次提交将包含的文件"，对账脚本自身的日志属此类）
const tracked = new Set([
  ...git('ls-files').split('\n').filter(Boolean),
  ...git('ls-files --others --exclude-standard').split('\n').filter(Boolean),
]);
const named = new Set();
for (const [doc, text] of Object.entries(docs)) {
  for (const m of text.matchAll(/`([^`\n]+\.[A-Za-z0-9]{1,5})`/g)) {
    const n = m[1].trim();
    if (n.startsWith('.') || n.includes(' ')) continue;
    named.add(`${doc}|${n}`);
  }
}
const missing = [...named].filter((x) => {
  const [, n] = x.split('|');
  return ![...tracked].some((t) => t === n || t.endsWith('/' + n));
});
check('文档点名的文件全部在 git ls-files 中', 0, missing.length, missing.join(' ; ') || 'ok');

// ---------- 3. 交付正文长度（平台上限 10000） ----------
check('交付正文字符数 ≤ 10000', true, body.length <= 10000, `实际 ${body.length}`);

// ---------- 4. 禁词（本机地址 / 网盘 / 提取码 / 预期输出 / 客户名） ----------
const banned = [
  ['本机地址', /127\.0\.0\.1:\d+|localhost:\d+/],
  ['网盘/提取码', /pan\.baidu|提取码|网盘/],
  ['预期输出措辞', /预期输出/],
  ['真实客户名占位', /某某公司|XX公司|真实客户名称/],
];
for (const [label, re] of banned) {
  const hit = Object.entries(docs).filter(([, t]) => re.test(t)).map(([d]) => d);
  check(`禁词扫描：${label}`, 0, hit.length, hit.join(',') || 'clean');
}

// ---------- 5. 平台标识不得出现在公开仓库文档 ----------
// solution_text.txt 是平台提交正文（不进公开仓库），验收方在任务页已知工单号，故不在本检查范围
const publicDocs = { 'report.md': report, 'issues.md': issues, 'README.md': readme };
for (const [label, re] of [['平台工单号', /#\d{4}\b/], ['平台工单编码', /【S\d-[A-Z]+-\d+】/]]) {
  const hit = Object.entries(publicDocs).filter(([, t]) => re.test(t)).map(([d]) => d);
  check(`公开仓库文档不含${label}`, 0, hit.length, hit.join(',') || 'clean');
}

// ---------- 输出 ----------
const failed = checks.filter((c) => !c.pass);
console.log('交付声明 vs 原始数据 · 机械对账');
console.log('='.repeat(78));
for (const c of checks) {
  console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}\n      期望=${c.expected} 实际=${c.actual}  来源=${c.where}`);
}
console.log('='.repeat(78));
console.log(`TOTAL ${checks.length} / PASS ${checks.length - failed.length} / FAIL ${failed.length}`);
if (failed.length) process.exit(1);
