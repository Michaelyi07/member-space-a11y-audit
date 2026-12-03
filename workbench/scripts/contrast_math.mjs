// Manual contrast verification for items axe could not decide (gradient background / incomplete),
// plus candidate replacement colours. WCAG 2.x relative-luminance formula, no rounding.
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, 'results', 'contrast');
mkdirSync(OUT, { recursive: true });

const hexToRgb = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
const lin = (c) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};
const luminance = (hex) => {
  const [r, g, b] = hexToRgb(hex).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const l1 = luminance(a), l2 = luminance(b);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
};
// darken a colour until it reaches the target ratio against bg
function fix(fg, bg, target) {
  let best = null;
  for (let i = 0; i <= 100; i++) {
    const c = i / 100;
    const rgb = hexToRgb(fg).map((v) => Math.round(v * (1 - c)));
    const hex = '#' + rgb.map((v) => v.toString(16).padStart(2, '0')).join('');
    const r = ratio(hex, bg);
    if (r >= target) { best = { hex, ratio: Number(r.toFixed(3)) }; break; }
  }
  return best;
}

const cases = [
  { id: 'topbar-hint', fg: '#8a94a6', bg: '#ffffff', fontSize: '13px normal（正文，需 4.5:1）', target: 4.5, source: 'styles.css .topbar-hint（axe color-contrast 判定 3.05:1）' },
  { id: 'funnel-bar-gradient-start', fg: '#ffffff', bg: '#3a7bfa', fontSize: '12px normal（正文，需 4.5:1）', target: 4.5, source: 'styles.css .funnel-bar linear-gradient(90deg, #3a7bfa, #6aa5ff) 起始端' },
  { id: 'funnel-bar-gradient-end', fg: '#ffffff', bg: '#6aa5ff', fontSize: '12px normal（正文，需 4.5:1）', target: 4.5, source: 'styles.css .funnel-bar linear-gradient(90deg, #3a7bfa, #6aa5ff) 末端（最浅，最不利）' },
];

const out = cases.map((c) => {
  const r = ratio(c.fg, c.bg);
  const passes = r >= c.target;
  const fixResult = passes ? null : (c.fg === '#ffffff'
    ? { note: '加深渐变末端色', darkened: fix(c.bg, '#ffffff', c.target) }
    : fix(c.fg, c.bg, c.target));
  return { ...c, measured_ratio: Number(r.toFixed(3)), threshold: c.target, verdict: passes ? 'PASS' : 'FAIL', remediation_candidate: fixResult };
});

// candidate remediation for the topbar hint text
out.push({
  id: 'topbar-hint-candidate',
  fg: '#5d6679', bg: '#ffffff', target: 4.5,
  measured_ratio: Number(ratio('#5d6679', '#ffffff').toFixed(3)),
  verdict: ratio('#5d6679', '#ffffff') >= 4.5 ? 'PASS' : 'FAIL',
  note: '候选修复色（用于 .topbar-hint），与白底对比度需 ≥ 4.5:1',
});

// --- 焦点态对比度（TDesign outline Button 的键盘焦点样式实测值）---
// 实测自 results/keyboard/focus_indicator_diff.json（download-outline-button 分支）
const blend = (fg, alpha, bg) => fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha)));
const white = [255, 255, 255];
const focusBg = blend([20, 86, 240], 0.498, white); // rgba(20,86,240,0.498) over 白底
const focusBorder = [83, 116, 193];
const focusText = [145, 145, 145];
const ratioRgb = (a, b) => {
  const l1 = luminance('#' + a.map((v) => v.toString(16).padStart(2, '0')).join(''));
  const l2 = luminance('#' + b.map((v) => v.toString(16).padStart(2, '0')).join(''));
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(3));
};
out.push({
  id: 'tdesign-outline-button-focus-text',
  fg: `rgb(${focusText.join(',')})`,
  bg: `rgb(${focusBg.join(',')})（= rgba(20,86,240,0.498) 叠白底后的实际像素）`,
  target: 4.5,
  measured_ratio: ratioRgb(focusText, focusBg),
  verdict: ratioRgb(focusText, focusBg) >= 4.5 ? 'PASS' : 'FAIL',
  note: 'TDesign outline Button 键盘聚焦态：文字色 rgb(145,145,145) 落在半透明蓝底上，正文对比度不足（常态白字/实底为 5.803:1）',
});
out.push({
  id: 'tdesign-outline-button-focus-indicator',
  fg: `rgb(${focusBorder.join(',')})（焦点态边框）`,
  bg: '#ffffff（按钮所在卡片背景）',
  target: 3,
  measured_ratio: ratioRgb(focusBorder, white),
  verdict: ratioRgb(focusBorder, white) >= 3 ? 'PASS' : 'FAIL',
  note: '非文本焦点指示器与相邻背景对比度（SC 1.4.11 要求 ≥3:1）',
});

writeFileSync(path.join(OUT, 'contrast_manual.json'), JSON.stringify({ method: 'WCAG 2.x relative luminance, (L1+0.05)/(L2+0.05), no rounding', computed_at: new Date().toISOString(), cases: out }, null, 2));
for (const o of out) console.log(`${o.id}: ${o.fg} on ${o.bg} = ${o.measured_ratio}:1 (need ${o.target}) -> ${o.verdict}${o.remediation_candidate?.darkened ? ' | candidate ' + o.remediation_candidate.darkened.hex + ' = ' + o.remediation_candidate.darkened.ratio + ':1' : ''}`);
console.log('DONE');
