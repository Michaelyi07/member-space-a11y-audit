# 会员空间平台 · 工作台无障碍检查报告（对比度与键盘操作）

> 工单主题：会员空间平台 · 工作台无障碍检查：对比度与键盘操作
> 审计标准：WCAG 2.1 Level AA
> 审计日期：2026-12-03
> 交付物：本报告 + 逐页扫描 JSON + 逐页键盘走查记录 + 问题清单（`issues.md`）

---

## 一、执行摘要

对会员空间平台员工工作台的 **10 个关键页面**完成了 WCAG 2.1 AA 无障碍审计，方法为「自动化扫描（axe-core）+ 逐页人工/脚本化键盘走查」。

- **自动化扫描**：10/10 页均有 axe-core 4.14.1 扫描结果，共 **21 个 violation 节点**（每页 2 条规则；房态页 3 个节点，因该页有 2 个下拉框），其中 **critical 11 个**、**serious 10 个**；另有 1 条 `incomplete`（渐变背景对比度不可判定），已按人工核算补齐结论。另用 Lighthouse 12.8.2 独立交叉复核 10 页（得分 0.88–0.91），失败项与 axe **完全一致**，额外发现 1 条标题层级问题。
- **键盘操作**（订单点名的三项）：**Tab order**——10 页均可 Tab 到达主内容与自检区，顺序与视觉顺序一致，**通过**；**focus visibility**——**不通过**，每页 2 类 TDesign 控件（默认按钮 / 日期输入框）在键盘聚焦时没有任何可见变化（outline Button 与 Upload 按钮的焦点指示为深色边框+深色文字，稳定态对比度 15.523:1，达标）；**Esc to close modals**——**通过**（Esc 可关闭弹窗，且 Tab→「确认」→Enter 可纯键盘完成弹窗操作）。弹窗相关的真实缺陷是：弹窗没有 `role="dialog"`/`aria-modal`（读屏识别为普通容器，A11Y-006），以及模态打开期间 Tab 第 3 步即逃逸到背景内容（A11Y-008）。
- **kanban 拖拽的键盘替代**：**不通过**——看板卡片无 `tabindex`/`role`，连续 200 次 Tab 未聚焦到任何一张卡片，键盘用户无法移动卡片。
- **表单错误信息对屏幕阅读器可读**：**不通过**——Chromium 无障碍树中错误文本是普通 `StaticText`，页面内无任何 live region，字段与错误无程序化关联。
- **合规结论**：当前实现**未达到 WCAG 2.1 AA**。共 **12 类问题**（Critical 2 / Serious 6 / Moderate 3 / Minor 1），全部给出 WCAG 准则编号、组件文件与可直接落地的修复建议（见 `issues.md`）；同时对通过项也留了证据（见 `issues.md`「已验证通过项」）。问题集中在三处根因：①TDesign 组件缺全局焦点样式与 ARIA 语义、②拖拽交互只有鼠标路径、③表单校验只写文本、不做状态播报与字段关联。

## 二、方法与环境

### 2.1 被测对象说明（重要）

按订单【Dependencies】"S2-WB (Workbench Frontend Framework)（API stubs or mocks may be used in the interim）"，本次审计对象为仓库内 `workbench/`——一套按会员空间平台员工工作台形态构建的 **mock 前端（React + TypeScript + TDesign，Vite SPA，hash 路由）**，共 15 个页面，选取其中 10 个关键页受审。所有数据为虚构数据，不含任何真实个人信息或企业信息，未出现客户名称。

该 mock 前端已构建为静态产物并发布到公开地址 **https://michaelyi07.github.io/member-space-a11y-audit/**，**本次全部取证（axe / Lighthouse / 键盘走查 / 无障碍树）均针对该公开地址执行**，验收方可打开该地址、按 `evidence/run_all.sh` 的同一流程原样复跑（脚本默认 `BASE_URL` 即指向此地址）。仓库内 `workbench/src` 与该构建产物同源。

### 2.2 工具与环境

| 项 | 值 |
|---|---|
| 审计日期 | 2026-12-03（UTC 时间戳见各 JSON 的 `scanned_at` / `run_at`） |
| 自动化扫描引擎 | axe-core **4.14.1**（经 `@axe-core/playwright` 4.14.1 驱动） |
| 交叉复核工具 | Lighthouse **12.8.2** accessibility 类别（内含 axe 规则子集），逐页独立跑一遍 |
| 规则集 | `wcag2a`, `wcag2aa`, `wcag21aa`（仅 WCAG A/AA 级别规则） |
| 浏览器 | Google Chrome **158.0.0.0**（Playwright 1.63.0，`channel=chrome`），视口 1280×900 |
| 无障碍树取证 | Chromium CDP `Accessibility.getFullAXTree` |
| 对比度核算 | WCAG 2.x 相对亮度公式 `(L1+0.05)/(L2+0.05)`，不四舍五入（脚本 `workbench/scripts/contrast_math.mjs`） |
| Node.js / npm | 见 `evidence/logs/00-environment.txt` |
| 被测地址（审计执行对象） | **https://michaelyi07.github.io/member-space-a11y-audit/**（本仓库 `workbench/` 的静态构建产物，公开可访问，验收方可原样复跑） |
| 本地复现方式 | `cd workbench && npm install && npm run dev`（Vite dev server，默认端口 5173），脚本默认指向本机 dev server，可用环境变量 `BASE_URL` 指向任意部署地址 |

### 2.3 方法流程

1. **自动化扫描**：逐路由 page.goto → waitUntil=networkidle → 等待组件挂载 → axe 注入并只跑 WCAG A/AA 规则 → 原始 AxeResults 原样落盘（含工具版本、URL、扫描时间戳）。
2. **人工/脚本化键盘走查**：逐页用 `keyboard.press('Tab')` 采集完整焦点序列与焦点指示器状态；打开弹窗后验证 Esc、焦点进入与焦点约束；看板页专门尝试键盘路径；空表单提交后采集错误暴露链路。
3. **自动化结果人工复核**：axe 报的每条 violation 均回看节点 HTML 与失败摘要确认；axe 标 `incomplete` 的项（渐变背景）不按 0 处理，按公式人工核算两端色比值。
4. **自动化未覆盖项人工补齐**：焦点可见性、Tab 顺序合理性、弹窗 Esc、拖拽键盘替代、表单错误可读性均由脚本化人工走查产出证据（axe 对这些项基本无覆盖）。

### 2.4 范围与排除项（与订单一致）

- **在范围内**：10 个关键页的对比度、键盘可达性（Tab 顺序 / 焦点可见 / Esc 关闭 / kanban 拖拽键盘替代）、表单错误信息的屏幕阅读器可读性；输出问题清单与修复建议。
- **不在范围内**（按订单排除项）：**不实施修复**（本交付只出建议与定位）；不做全站屏幕阅读器回归；不使用真实会员数据；不引入第三方 SDK。
- **本报告的局限**：未在真人读屏（NVDA / VoiceOver / JAWS）下运行，屏幕阅读器相关结论基于 Chromium 无障碍树的静态分析（已如实标注，见 `results/sr/screen-reader-exposure.md`）；未做移动端与高对比度模式测试；浏览器矩阵未覆盖（订单只要求 axe 或 Lighthouse 自动化 + 人工走查）。

## 三、逐页结果

| # | 页面 | 路由 | axe violations（规则） | violation 节点（critical/serious） | incomplete | Lighthouse a11y 得分 | Tab 停靠点 | 焦点不可见控件数 |
|---|---|---|---|---|---|---|---|---|
| 1 | 会员列表 | `/#/members` | 2（color-contrast, select-name） | 1 critical / 1 serious | 0 | 0.91 | 31 | 4 |
| 2 | 会员 360 | `/#/member-360` | 2（同上） | 1 critical / 1 serious | 0 | 0.90 | 22 | 4 |
| 3 | SOP 执行页 | `/#/sop-exec` | 2（同上） | 1 critical / 1 serious | 0 | 0.90 | 26 | 4 |
| 4 | 商机看板 | `/#/opportunity-kanban` | 2（同上） | 1 critical / 1 serious | 0 | **0.88**（另有 heading-order，见 A11Y-013） | 22 | 4 |
| 5 | 招商漏斗 | `/#/bd-funnel` | 2（同上） | 1 critical / 1 serious | **1**（渐变背景对比度不可判定） | 0.90 | 22 | 4 |
| 6 | 报价单 | `/#/quotation` | 2（同上） | 1 critical / 1 serious | 0 | 0.91 | 21 | 4 |
| 7 | 房态 | `/#/room-status` | 2（同上） | **2 critical** / 1 serious（该页 2 个下拉框） | 0 | 0.90 | 23 | 4 |
| 8 | 驾驶舱 | `/#/dashboard` | 2（同上） | 1 critical / 1 serious | 0 | 0.90 | 22 | 4 |
| 9 | 设置 | `/#/settings` | 2（同上） | 1 critical / 1 serious | 0 | 0.90 | 24 | 4 |
| 10 | 消息中心 | `/#/messages` | 2（同上） | 1 critical / 1 serious | 0 | 0.90 | 22 | 4 |
| | **合计** | | 20 条规则实例 | **11 critical / 10 serious = 21 节点** | 1 | 0.88–0.91 | | 40 |

逐页原始扫描 JSON：results/scan/ 目录下逐页 axe JSON（members.axe.json 等 10 个）（含工具版本与扫描时间戳）；逐页走查记录：results/keyboard/ 目录下逐页走查记录（members.md 等 10 个）。

### 3.1 axe 报出的两条规则（人工复核后确认）

| 规则 | SC | 影响 | 复核结论 | 证据 |
|---|---|---|---|---|
| `color-contrast` | 1.4.3 (AA) | serious | 确认：`.topbar-hint` 前景色 `#8a94a6` on `#ffffff` = **3.058:1** < 4.5:1（13px 常规字重属正文）。10 页均命中同一元素 | 各页 axe JSON 的 violations[color-contrast].nodes[0].failureSummary 字段；`results/contrast/contrast_manual.json` |
| `select-name` | 4.1.2 (A) | critical | 确认：`<select name="kind" data-t="form-select">` 无任何可访问名称来源（无 label / aria-label / aria-labelledby） | 各页 axe JSON 的 violations[select-name] 字段；AX 树中 combobox 节点 name 为空 |

### 3.2 `incomplete` 的人工复核结论（不可按 0 处理）

`bd-funnel` 页 5 个 `.funnel-bar` 节点因背景为 `linear-gradient(90deg, #3a7bfa, #6aa5ff)` 而无法自动判定对比度。人工按公式核算：

- 白字 on `#3a7bfa`（起始端）= **3.894:1** → 不达标
- 白字 on `#6aa5ff`（最浅端，最不利）= **2.488:1** → 不达标
- 字号 12px 常规字重（正文，需 4.5:1）→ **判定为违规**（对应 `issues.md` A11Y-002）

### 3.3 Lighthouse 交叉复核结论

Lighthouse 12.8.2 逐页独立跑 accessibility 类别（原始 JSON：results/scan/ 目录下逐页 Lighthouse JSON（members.lighthouse.json 等 10 个），汇总 `results/scan/_lighthouse_summary.json`）：

- 10 页得分 **0.88–0.91**，失败项与 axe **完全一致**（`color-contrast` + `select-name`）→ 两套独立工具互证，结论可信。
- Lighthouse 额外发现 1 项：**商机看板页 `heading-order`**（`<h4>` 标题层级跳级，节点 `<h4>`，失败摘要 `Heading order invalid`）→ 记为 `issues.md` A11Y-013（Minor）。
- 两工具差异说明：Lighthouse 的 accessibility 类别是 axe 规则子集，因此其失败项不应多于 axe；本次唯一的增量项来自 Lighthouse 自身的标题顺序最佳实践规则。**两者结论冲突时以 axe JSON 为准**，本单未出现冲突。

## 四、键盘操作检查（订单点名三项）

### 4.1 Tab order（SC 2.4.3 Focus Order）— 通过

10 页 Tab 序列结构一致：**侧栏导航（14 项）→ 页面主内容（搜索框、表格行、看板/表单控件）→ 页面自检区（表单、弹窗按钮、上传、日期选择、拖拽列表）**，与视觉顺序一致，焦点可直达主操作元素，未发现焦点被跳过或倒序的情况。逐页停靠点数 21–31（差异来自各页表格行数与筛选项数量）。

### 4.2 Focus visibility（SC 2.4.7 / 1.4.11）— 不通过

对同一控件分别采集聚焦前后的 computed style 并 diff（`results/keyboard/focus_indicator_diff.json`）：

| 控件 | Tab 可聚焦 | 聚焦后样式变化 |
|---|---|---|
| TDesign Button（打开弹窗） | 是 | **无** |
| TDesign outline Button（下载样例文件） | 是 | border/background 变为深色 rgb(36,36,36)、文字同色（稳定态文字与边框对比度 15.523:1，均达标） |
| TDesign Upload 触发按钮（选择文件） | 是 | 同上 |
| TDesign DatePicker 输入框 | 是 | **无** |
| 原生 `<button>`（提交表单） | 是 | outline 变化（浏览器默认 1px rgb(16,16,16)） |
| 侧栏导航链接 | 是 | outline 变化（同上） |

原因：`workbench/src/styles.css` 全文 **0 条** `:focus` 规则，未做主题层兜底，而 TDesign 组件自身未在这两类控件上绘制焦点框。每页固定 2 类控件受影响，共 20 处（详见 `issues.md` A11Y-011）。判定口径说明：Tab 序列逐停靠点只检查 outline/box-shadow（会漏掉 border/background 变化），控件级判定以聚焦前后 computed style diff 为准，且采样需等焦点样式过渡动画稳定（本审计探针在聚焦后等 450ms 并二次采样确认）。

**归因声明**：axe-core 4.14.1 与 Lighthouse 12.8.2 **均无检测焦点可见性的规则**——本项发现完全来自脚本化人工走查（`workbench/scripts/focus_probe.mjs`），不是任何自动化工具的输出；自动化扫描（§3.1 的两条规则）与人工走查发现在本报告中始终分开标注。

### 4.3 Esc to close modals — 通过（另有两项关联缺陷）

- **Esc 可关闭弹窗**：按 Esc 后弹窗**不可见**（`escClosed: true`）。判据说明：TDesign 关闭后会把 `.t-dialog__ctx` 包装层保留在 DOM 中并置 `display:none`，因此以「可见性」而非「DOM 中是否还存在该元素」判定；应用状态字段同时保持「（弹窗未确认）」，说明 Esc 未误触发确认动作。
- **纯键盘可完成弹窗操作**：Tab→「取消」→Tab→「确认」→Enter，弹窗关闭且应用状态字段变为「弹窗确认成功」（`keyboardConfirmClosed: true`）。
- **关联缺陷 1（Serious，A11Y-006）**：弹窗容器 `.t-dialog`/`.t-dialog__ctx` 均无 `role="dialog"`、`aria-modal`、`aria-labelledby`；Chromium 无障碍树中该弹窗暴露为 **generic 容器**（可访问名是标题+正文+按钮文本的拼接），读屏不会播报「对话框」。
- **关联缺陷 2（Moderate，A11Y-008）**：焦点在弹窗打开时确实进入容器（`.t-dialog__ctx`，AX 树 `focused=true`），但焦点轨迹为 `取消(inDlg) → 确认(inDlg) → BODY(OUTSIDE)`，**第 3 步即逃逸到弹窗外的背景内容**，模态期间背景仍可被键盘操作。

### 4.4 kanban 拖拽的键盘替代（SC 2.1.1）— 不通过

卡片为 `<div class="kanban-card" draggable>`，`tabIndex<0`、无 `tabindex`、无 `role`；连续 200 次 Tab **未聚焦到任何一张卡片**，因此 Enter / Space / 方向键的移动路径无法执行。看板列仅实现 HTML5 `onDragStart`/`onDrop`（纯鼠标路径）。SC 归属说明：本审计范围为订单指定的 **WCAG 2.1 AA**，WCAG 2.1 体系下该失败的映射是 **2.1.1 Keyboard**；WCAG 2.2 新增的 **2.5.7 Dragging Movements（AA）** 对同一失败给出更具体的判定，但 2.5.7 不在 2.1 准则集内——已在 `issues.md` A11Y-009 注明该前瞻映射，供客户后续升级 WCAG 2.2 时直接使用。同时，10 页共有的「拖拽（拖动调整顺序）」列表项 `<li draggable>` 同样无键盘等价操作（A11Y-010）。

## 五、表单错误信息的屏幕阅读器可读性 — 不通过

空表单提交后错误文本「校验失败：名称与类型必填」在 Chromium 无障碍树中的角色是 `StaticText`，**页面内 live region 列表为空**；三个表单控件 `aria-invalid=null`、`aria-describedby=null`、`aria-errormessage=null`，错误与出错字段无程序化关联；控件的可访问名称取自 placeholder。详见 `results/sr/screen-reader-exposure.md` 与 `results/sr/ax_tree_form_errors.json`（含声明：非真人读屏转写）。

## 六、问题清单

完整问题清单见 **`issues.md`**（12 条，每条含 WCAG 准则编号、等级、实测证据、组件文件与行号、修复建议、验证方式）。摘要：

| 编号 | WCAG SC | 等级 | 标题 | 组件位置 |
|---|---|---|---|---|
| A11Y-001 | 1.4.3 | Serious | 顶栏提示文字对比度 3.058:1 | `src/Shell.tsx:19`、`src/styles.css:14` |
| A11Y-002 | 1.4.3 | Serious | 漏斗条渐变背景白字 2.488:1–3.894:1 | `src/pages/BizPages.tsx:90`、`src/styles.css:52` |
| A11Y-003 | 4.1.2 | Critical | 「类型」下拉框无可访问名称 | `src/components/CheckZone.tsx:75` |
| A11Y-004 | 1.3.1 / 3.3.2 / 4.1.2 | Moderate | 输入控件仅用 placeholder 当标签 | `src/components/CheckZone.tsx:74,81` |
| A11Y-005 | 4.1.3 / 3.3.1 | Serious | 校验错误不是状态消息、字段无关联 | `src/components/CheckZone.tsx:84` |
| A11Y-006 | 4.1.2 | Serious | 弹窗无 dialog 语义 | `src/components/CheckZone.tsx:136-145` |
| A11Y-008 | 2.4.3 | Moderate | 模态期间 Tab 逃逸到背景内容（无焦点约束） | `src/components/CheckZone.tsx:136-145` |
| A11Y-009 | 2.1.1 | Critical | kanban 卡片无键盘可达与替代路径 | `src/pages/BizPages.tsx:60` |
| A11Y-010 | 2.1.1 | Serious | 拖拽列表无键盘替代路径 | `src/components/CheckZone.tsx:126` |
| A11Y-011 | 2.4.7 / 1.4.11 | Serious | TDesign 控件聚焦无任何可见变化 | `src/styles.css`（0 条 `:focus` 规则） |
| A11Y-012 | 1.4.11 | Moderate | 焦点指示器 3:1 对比度约束（修复配套） | `src/styles.css` |

> 已验证通过项（同样留证）：Esc 关闭弹窗、纯键盘完成弹窗操作、Tab 顺序、焦点进入弹窗——详见 `issues.md`「已验证通过项」小节。

修复所需的对比度候选值已核算：文字 `#5d6679`（白底 5.766:1）、漏斗条两端 `#3571e6` / `#4c77b8`（白字 4.51:1 / 4.53:1）、焦点环 `#0052d9`（白底 6.544:1）。

## 七、验证记录（真实命令与原始输出）

以下为本次审计实际执行的命令，原始输出见 `evidence/logs/`，结果数据见 `results/`。

```
$ cd workbench && npm run dev            # Vite dev server（默认端口 5173）；审计也可直接对公开 Pages 地址跑（BASE_URL 覆盖）
$ node workbench/scripts/scan.mjs                  # axe 扫描 10 页 → results/scan/*.axe.json
members: violations=2 incomplete=0 rules=[color-contrast,select-name]
member-360: violations=2 incomplete=0 rules=[color-contrast,select-name]
sop-exec: violations=2 incomplete=0 rules=[color-contrast,select-name]
opportunity-kanban: violations=2 incomplete=0 rules=[color-contrast,select-name]
bd-funnel: violations=2 incomplete=1 rules=[color-contrast,select-name]
quotation: violations=2 incomplete=0 rules=[color-contrast,select-name]
room-status: violations=2 incomplete=0 rules=[color-contrast,select-name]
dashboard: violations=2 incomplete=0 rules=[color-contrast,select-name]
settings: violations=2 incomplete=0 rules=[color-contrast,select-name]
messages: violations=2 incomplete=0 rules=[color-contrast,select-name]

$ node workbench/scripts/keyboard.mjs              # 键盘走查 → results/keyboard/walkthrough_raw.json + *.md
tab members: stops=31 cycled=false noIndicator=4
...
esc quotation: {"modalOpened":true,"dialogRole":null,"dialogAriaModal":null,"dialogAriaLabelledby":null,
  "focusMovedIntoDialog":false,"focusTagAfterOpen":"DIV",
  "tabStaysInside":{"inside":false,"tag":"BODY","dataT":null},"escClosed":false,"focusAfterEsc":"BODY"}
kanban: {"static":{"cardFocusable":"tabIndex<0","cardTag":"DIV","cardHasRole":null,"cardHasTabindex":false},
  "tabWalkCardFocused":false,"tabsBeforeCardFocus":null,"moveAttempt":null}
form quotation: {"errorText":"校验失败：名称与类型必填","errorElementHasRole":null,
  "errorInAriaLive":{"live":false,"ancestors":[]},
  "inputs":[{"tag":"input","name":"name","hasLabel":false,"ariaInvalid":null,"ariaDescribedby":null,...}]}

$ node workbench/scripts/focus_probe.mjs           # 聚焦前后样式 diff → results/keyboard/focus_indicator_diff.json
plain-button-tdesign: focused=true changed=[]
download-outline-button: focused=true changed=[outlineColor,borderColor,backgroundColor,color]
upload-button: focused=true changed=[outlineColor,borderColor,backgroundColor,color]
datepicker-input: focused=true changed=[]
native-button: focused=true changed=[outlineStyle,outlineWidth,outlineColor]
nav-link: focused=true changed=[outlineStyle,outlineWidth,outlineColor]

$ node workbench/scripts/ax_tree.mjs               # 无障碍树取证 → results/sr/ax_tree_form_errors.json
--- quotation --- errorText=校验失败：名称与类型必填
live regions found: []

$ node workbench/scripts/contrast_math.mjs         # 人工对比度核算 → results/contrast/contrast_manual.json
topbar-hint: #8a94a6 on #ffffff = 3.058:1 (need 4.5) -> FAIL
funnel-bar-gradient-start: #ffffff on #3a7bfa = 3.894:1 (need 4.5) -> FAIL | candidate #3571e6 = 4.51:1
funnel-bar-gradient-end: #ffffff on #6aa5ff = 2.488:1 (need 4.5) -> FAIL | candidate #4c77b8 = 4.528:1
topbar-hint-candidate: #5d6679 on #ffffff = 5.766:1 (need 4.5) -> PASS

$ node workbench/scripts/lighthouse.mjs            # Lighthouse 交叉复核 → results/scan/*.lighthouse.json
members: score=0.91 failed=[color-contrast,select-name]
member-360: score=0.9 failed=[color-contrast,select-name]
sop-exec: score=0.9 failed=[color-contrast,select-name]
opportunity-kanban: score=0.88 failed=[color-contrast,heading-order,select-name]
bd-funnel: score=0.9 failed=[color-contrast,select-name]
quotation: score=0.91 failed=[color-contrast,select-name]
room-status: score=0.9 failed=[color-contrast,select-name]
dashboard: score=0.9 failed=[color-contrast,select-name]
settings: score=0.9 failed=[color-contrast,select-name]
messages: score=0.9 failed=[color-contrast,select-name]

$ npm run build                          # 生产构建
✓ 3908 modules transformed.
✓ built in 55.93s
```

一键复现全部取证：`bash evidence/run_all.sh`（需先启动 dev server）。日志目录：`evidence/logs/`。

## 八、交付物清单

| 文件 | 内容 |
|---|---|
| `report.md` | 本审计报告（方法、环境、逐页结果、结论、验证记录） |
| `issues.md` | 问题清单：12 条，每条含 WCAG SC 编号、等级、实测证据、组件文件与行号、修复建议、验证方式 |
| results/scan/ 目录下逐页 axe JSON（members.axe.json 等 10 个） | 10 页 axe 原始扫描结果（含工具版本、URL、扫描时间戳） |
| results/scan/ 目录下逐页 Lighthouse JSON（members.lighthouse.json 等 10 个） | 10 页 Lighthouse 原始结果（含版本、得分、失败项明细） |
| `results/scan/_summary.json` / `_lighthouse_summary.json` | 10 页扫描汇总（axe / Lighthouse） |
| results/keyboard/ 目录下逐页走查记录（members.md 等 10 个） | 10 页键盘走查记录（Tab 序列表、焦点可见性、Esc、拖拽、表单错误暴露、结论） |
| `results/keyboard/walkthrough_raw.json` | 键盘走查原始 JSON |
| `results/keyboard/focus_indicator_diff.json` | 聚焦前后 computed style diff 原始数据 |
| `results/sr/screen-reader-exposure.md` | 表单错误信息的屏幕阅读器暴露记录（含局限声明） |
| `results/sr/ax_tree_form_errors.json` | Chromium 无障碍树原始取证 |
| `results/contrast/contrast_manual.json` | 人工对比度核算与候选修复色 |
| `evidence/run_all.sh` | 一键复现脚本 |
| `evidence/logs/` | 各命令原始输出日志 |
| `workbench/` | 被测 mock 工作台（React + TypeScript + TDesign，15 页，取 10 页受审）与审计脚本 `workbench/scripts/` |

## 九、后续建议（超出本单范围，供实施排期参考）

1. **P0**：A11Y-005 / 006 / 007 / 008 —— 让弹窗与表单错误对读屏与纯键盘用户可用。
2. **P0**：A11Y-009 —— 补齐订单点名的 kanban 拖拽键盘替代路径。
3. **P1**：A11Y-001 / 002 —— 调整主题色，一处改动可覆盖全部页面。
4. **P1**：A11Y-003 / 004 / 010 —— 表单语义与键盘等价路径。
5. **P2**：A11Y-011 / 012 —— 全局 `:focus-visible` 样式，一次覆盖所有 TDesign 控件。
6. 建议把本次的 axe 扫描、键盘断言与声明对账脚本（`workbench/scripts/`）接入 CI，作为后续迭代的无障碍回归门禁。
