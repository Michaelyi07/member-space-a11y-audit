# 问题清单 · WCAG 2.1 AA 无障碍审计（10 个员工工作台关键页）

> 工单主题：会员空间平台 · 工作台无障碍检查（对比度与键盘操作）｜交付形态：审计报告 + 逐页扫描结果 + 问题清单
> 被测对象：`workbench/`（React + TypeScript + TDesign 的 mock 工作台，按订单【Dependencies】S2-WB 允许的 stub/mock 方式构建）
> 审计日期：2026-12-03｜工具：axe-core 4.14.1（@axe-core/playwright 4.14.1）+ Lighthouse 12.8.2 + Chromium（Playwright channel=chrome）+ Chrome 无障碍树（CDP Accessibility.getFullAXTree）
> 等级口径：Critical / Serious / Moderate / Minor 沿用 axe impact 语义；人工走查发现按 WCAG 后果分级并在「发现方式」列标明。
> 逐条证据均可在 `results/` 下按文件名核对；所有命令与原始输出见 `evidence/`。

## 汇总

| 编号 | WCAG SC | 等级 | 标题 | 涉及页面 | 发现方式 |
|---|---|---|---|---|---|
| A11Y-001 | 1.4.3 Contrast (Minimum) | Serious | 顶栏提示文字对比度 3.058:1，低于 4.5:1 | 全部 10 页 | axe color-contrast |
| A11Y-002 | 1.4.3 Contrast (Minimum) | Serious | 漏斗条渐变背景上的白色数字，实测 2.488:1–3.894:1（axe 无法判定，人工核算） | 招商漏斗 | axe incomplete + 人工核算 |
| A11Y-003 | 4.1.2 Name, Role, Value | Critical | 「类型」下拉框无可访问名称 | 全部 10 页 | axe select-name |
| A11Y-004 | 1.3.1 / 3.3.2 / 4.1.2 | Moderate | 名称/备注输入控件仅以 placeholder 充当标签 | 全部 10 页 | 人工走查（axe 未报，见注1） |
| A11Y-005 | 4.1.3 Status Messages / 3.3.1 Error Identification | Serious | 校验错误不是状态消息，字段与错误无程序化关联 | 全部 10 页 | AX 树取证 + 人工走查 |
| A11Y-006 | 4.1.2 Name, Role, Value | Serious | 弹窗无 `role="dialog"` / `aria-modal` / `aria-labelledby`，读屏识别为普通容器 | 全部 10 页 | AX 树取证 + 人工走查 |
| A11Y-008 | 2.4.3 Focus Order（关联实践项） | Moderate | 模态弹窗打开期间，Tab 第 3 步即逃逸到弹窗外的背景内容（无焦点约束） | 全部 10 页 | 人工走查（焦点轨迹） |
| A11Y-009 | 2.1.1 Keyboard | Critical | kanban 卡片无键盘可达性，也无键盘替代路径 | 商机看板 | 人工走查（200 次 Tab 未聚焦到任一卡片） |
| A11Y-010 | 2.1.1 Keyboard | Serious | 「拖拽（拖动调整顺序）」列表项无键盘替代路径 | 全部 10 页 | 人工走查 |
| A11Y-011 | 2.4.7 Focus Visible / 1.4.11 Non-text Contrast | Serious | TDesign 默认按钮/上传触发按钮/日期输入框在键盘聚焦时无任何可见变化 | 全部 10 页 | 人工走查（聚焦前后样式 diff） |
| A11Y-014 | 1.4.3 Contrast (Minimum) | Serious | TDesign outline 按钮在键盘聚焦态下文字对比度塌至 1.39:1（常态 5.803:1） | 全部 10 页 | 人工核算（聚焦态实测色值） |
| A11Y-012 | 2.4.7 Focus Visible / 1.4.11 Non-text Contrast | Moderate | 焦点指示器候选色与背景对比度需 ≥ 3:1（本项为修复配套约束） | 全部 10 页 | 人工核算 |
| A11Y-013 | 1.3.1 Info and Relationships | Minor | 商机看板标题层级跳跃（h2 → h4，跳过 h3） | 商机看板 | Lighthouse heading-order |

## 已验证通过项（同样留证，避免只报问题不报通过）

| 检查项 | 结论 | 实测证据 |
|---|---|---|
| Esc 关闭弹窗（订单点名项） | **通过** | 按 Esc 后弹窗可见性为 false（TDesign 关闭后包装层保留在 DOM 但 `display:none`，故以可见性判定），应用状态字段为「（弹窗未确认）」，即未被误触发确认。原始数据：`results/keyboard/walkthrough_raw.json` → `esc-modal-*.escClosed=true` |
| 纯键盘完成弹窗操作 | **通过** | Tab → 「取消」→ Tab → 「确认」→ Enter：弹窗关闭且应用状态字段变为「弹窗确认成功」（`keyboardConfirmClosed=true`），即键盘用户可独立完成弹窗交互 |
| Tab 顺序（SC 2.4.3） | **通过** | 10 页焦点序列均为「侧栏导航 → 页面主内容 → 自检区」，与视觉顺序一致；逐页停靠点 21–31 个，主操作元素均可 Tab 到达（results/keyboard/ 目录下逐页走查记录（members.md 等 10 个） §1） |
| 焦点进入弹窗 | **通过** | 弹窗打开后焦点落在 `.t-dialog__ctx`（`tabindex="0"`），AX 树中该节点 `focused=true` |

注1：axe 的可访问名计算把 placeholder 作为文本输入框的可访问名兜底，因此 A11Y-004 未被 axe 报告；按 SC 1.3.1（信息与关系需程序化可确定）与 SC 3.3.2（标签或说明），placeholder 不是标签且在输入后消失，本条按人工走查结论列出。

---

## A11Y-001 顶栏提示文字对比度不足（Serious）

- **WCAG SC**：1.4.3 Contrast (Minimum) — Level AA
- **实测证据**：axe `color-contrast` 在全部 10 页各报 1 个节点，选择器 `.topbar-hint`。
  `Element has insufficient color contrast of 3.05 (foreground color: #8a94a6, background color: #ffffff, font size: 9.8pt (13px), font weight: normal). Expected contrast ratio of 4.5:1`
  人工按 WCAG 公式复算：`#8a94a6` on `#ffffff` = **3.058:1** < 4.5:1 → 不达标（`results/contrast/contrast_manual.json`）。
- **组件文件**：`workbench/src/Shell.tsx:19`（`<span className="topbar-hint">`）；配色定义 `workbench/src/styles.css:14`（`.topbar-hint { color: #8a94a6; font-size: 13px; }`）
- **修复建议**：把该前景色改为 `#5d6679`（同白底 **5.766:1** ≥ 4.5:1），或改用 TDesign 主题变量 `--td-text-color-secondary` 并确认其计算值 ≥ 4.5:1。
- **验证方式**：修复后重跑 `node workbench/scripts/scan.mjs`，该页 `color-contrast` 应无 `.topbar-hint` 节点；并用 `node workbench/scripts/contrast_math.mjs` 复算比值。

## A11Y-002 漏斗条渐变背景上的数字对比度不足（Serious）

- **WCAG SC**：1.4.3 Contrast (Minimum) — Level AA
- **实测证据**：axe 对 `.funnel-bar` 报 `incomplete`（`Element's background color could not be determined due to a background gradient`），共 5 个节点。按知识卡口径，incomplete 不能当 0 处理，故人工按渐变两端色分别核算：
  - 白字 on `#3a7bfa`（渐变起始端）= **3.894:1** → 不达标
  - 白字 on `#6aa5ff`（渐变最浅端，最不利）= **2.488:1** → 不达标
  - 字号 12px 常规字重，属正文，需 4.5:1
- **组件文件**：`workbench/src/pages/BizPages.tsx:90`（`<span className="funnel-bar" ...>`）；渐变定义 `workbench/src/styles.css:52`（`.funnel-bar { background: linear-gradient(90deg, #3a7bfa, #6aa5ff); color: #fff; ... font-size: 12px; }`）
- **修复建议**：把渐变两端加深至 `#3571e6`（白字 4.51:1）与 `#4c77b8`（白字 4.53:1），或改为实色底 `#3571e6`；同时保持数字在条形内的水平居中，确保浅端区域也不低于 4.5:1。
- **验证方式**：修复后重跑扫描，`color-contrast` 的 `incomplete` 应清零；用 `node workbench/scripts/contrast_math.mjs` 复算两端比值。

## A11Y-003 「类型」下拉框无可访问名称（Critical）

- **WCAG SC**：4.1.2 Name, Role, Value — Level A
- **实测证据**：axe `select-name`（impact=critical，tags `wcag2a`/`wcag412`）在全部 10 页各报 1 节点：
  `<select name="kind" data-t="form-select">`；失败摘要列出「Element does not have an implicit (wrapped) <label>」「does not have an explicit <label>」「aria-label attribute does not exist or is empty」「aria-labelledby … does not exist」「Element has no …」。
  AX 树中该控件 `role=combobox` 的 `name` 为空。
- **组件文件**：`workbench/src/components/CheckZone.tsx:75`
- **修复建议**：为该 select 增加显式标签并用 `for`/`id` 关联：
  `<label htmlFor="uat-kind">类型（必填）</label>` + `<select id="uat-kind" name="kind" …>`；或至少补 `aria-label="类型"`。
- **验证方式**：修复后 axe `select-name` 应为 0；AX 树中 combobox 节点 `name` 应非空。

## A11Y-004 输入控件以 placeholder 代替标签（Moderate）

- **WCAG SC**：1.3.1 Info and Relationships（A）/ 3.3.2 Labels or Instructions（A）/ 4.1.2（AA）
- **实测证据**：AX 树中 `input[name=name]` 的 `name` 取自 placeholder「名称（必填）」，`textarea[name=note]` 同理取自「备注（选填）」；两控件 `required=false`、`aria-required` 缺失、`labels` 长度为 0（`results/keyboard/walkthrough_raw.json` → `form-errors-*`）。placeholder 在用户输入后消失且不承担标签职责。
- **组件文件**：`workbench/src/components/CheckZone.tsx:74`（input）、`:81`（textarea）
- **修复建议**：为「名称」「备注」增加可见 `<label for="…">`，placeholder 仅作示例提示（可保留但降级为 `placeholder="如：A座 12F-03"`）；必填项补 `aria-required="true"` 或原生 `required`。
- **验证方式**：修复后 AX 树中两个控件的 `name` 来自 label 而非 placeholder；axe `label` 规则应通过。

## A11Y-005 校验错误不是状态消息、字段与错误无关联（Serious）

- **WCAG SC**：4.1.3 Status Messages — Level AA；3.3.1 Error Identification — Level A
- **实测证据**：
  - 空表单提交后错误文本为「校验失败：名称与类型必填」，但其宿主元素 `<p class="check-result" data-t="form-result">` 无 `role`、无 `aria-live`。
  - Chromium 无障碍树中该文本节点角色为 `StaticText`（普通静态文本），**整页 live region 列表为空**（`liveRegionsInPage: []`），即辅助技术不会主动播报。
  - 三个表单控件 `aria-invalid=null`、`aria-describedby=null`、`aria-errormessage=null` → 错误与出错字段之间没有程序化关联，聚焦到字段时读屏不会念出错误。
  - 原始证据：`results/sr/ax_tree_form_errors.json`
- **组件文件**：`workbench/src/components/CheckZone.tsx:84`（错误文本）、`:19-30`（onSubmit 校验逻辑，仅写文本未标记无效字段）
- **修复建议**：错误容器改为 `<p role="alert" aria-live="assertive" data-t="form-result">`；校验失败时同步给对应控件设置 `aria-invalid="true"`，并用 `aria-describedby="form-error"` 把错误文本与字段关联；错误文本需说明「哪个字段、为什么」并以文本呈现（当前已是文本，符合 SC 3.3.1 的文本呈现要求）。
- **验证方式**：修复后重跑 `node workbench/scripts/ax_tree.mjs`，`liveRegionsInPage` 应非空且含 `role=alert` 节点；控件 `aria-invalid` 应为 `true`。

## A11Y-006 弹窗缺少 dialog 语义（Serious）

- **WCAG SC**：4.1.2 Name, Role, Value — Level A
- **实测证据**：点击「打开弹窗」后 DOM 中出现 `<div class="t-dialog …">`，其 `role=null`、`aria-modal=null`、`aria-labelledby=null`；`document.querySelectorAll('[role="dialog"]').length === 0`。读屏无法获知「出现了一个对话框」，也读不到弹窗标题「示例弹窗（虚构）」。
- **组件文件**：`workbench/src/components/CheckZone.tsx:136-145`（TDesign `Dialog` 使用处）
- **修复建议**：给 Dialog 补 `role="dialog"` + `aria-modal="true"` + `aria-labelledby`（指向标题元素 id），或改用 TDesign 版本中已提供该语义的高可访问封装；同时确认标题文本为可读名称。
- **验证方式**：修复后 `document.querySelectorAll('[role="dialog"]').length === 1`，且 AX 树中该节点 role=dialog、name 非空。

## A11Y-008 模态弹窗打开期间 Tab 逃逸到背景内容（Moderate）

- **WCAG SC**：2.4.3 Focus Order — Level A（关联实践项：模态对话框应在打开期间约束焦点，背景内容不应在对话框未关闭时仍可被键盘操作）
- **实测证据**：弹窗打开后焦点落在外层容器 `.t-dialog__ctx`（`tabindex="0"`，AX 树中该节点 `focused=true`，即焦点**确实进入**了弹窗容器）；随后连续 Tab 的轨迹为 `BUTTON:取消(inDlg) → BUTTON:确认(inDlg) → BODY(OUTSIDE)`，**第 3 步即逃逸到弹窗外的背景内容**（`focusEscapedToBackground: true`）。两处含弹窗的页面复现一致（`results/keyboard/walkthrough_raw.json` → `esc-modal-*`）。
- **组件文件**：`workbench/src/components/CheckZone.tsx:136-145`（TDesign `Dialog` 使用处，弹窗内仅有「取消」「确认」两个可聚焦控件，无关闭按钮）
- **修复建议**：为弹窗实现焦点约束（focus trap）——Tab/Shift+Tab 在弹窗内循环；关闭后把焦点归还触发按钮「打开弹窗」；同时可加 `aria-modal="true"`（与 A11Y-006 一并修）。
- **验证方式**：修复后重跑 `node workbench/scripts/keyboard.mjs`，`tabTrail` 应始终含 `(inDlg)`，`focusEscapedToBackground` 应为 `false`。

## A11Y-009 kanban 卡片无键盘可达与无键盘替代路径（Critical）

- **WCAG SC**：2.1.1 Keyboard — Level A
- **实测证据**：卡片元素为 `<div class="kanban-card" draggable data-t="kanban-card-…">`，`tabIndex < 0`、无 `tabindex` 属性、无 `role`；在商机看板页连续按 **200 次 Tab 未曾聚焦到任何一张卡片**（`tabWalkCardFocused: false`），因此也无从执行 Enter/Space/方向键的移动操作（`moveAttempt: null`）。看板列仅绑定 HTML5 `onDragStart/onDrop`（鼠标拖拽）。
- **组件文件**：`workbench/src/pages/BizPages.tsx:60`（卡片）、`:47-58`（列的 onDrop 落位逻辑）
- **修复建议**：提供键盘替代路径（订单点名「keyboard alternative for kanban drag-and-drop」）：① 卡片加 `tabindex="0"` + `role="button"` + `aria-roledescription="可拖拽卡片"`；② 卡片内提供「移动到上一列 / 下一列」按钮（或 Enter 进入移动模式后用方向键选择目标列），移动结果通过状态消息播报（配合 A11Y-005 的 live region 方案）；③ 目标列声明为可接收落点的 droppable 区域并暴露 `aria-dropeffect`/等效语义。
- **验证方式**：修复后重跑 `node workbench/scripts/keyboard.mjs`，`tabWalkCardFocused` 应为 `true` 且 `moveAttempt.boardChanged` 应为 `true`（卡片成功跨列移动）。

## A11Y-010 拖拽列表无键盘替代路径（Serious）

- **WCAG SC**：2.1.1 Keyboard — Level A
- **实测证据**：自检区列表项 `<li … draggable data-t="drag-item-0…2">` 无 `tabindex`，不在 Tab 序列中；排序结果仅通过 HTML5 拖放更新（`CheckZone.tsx:32-47` 的 `onDragStart/onDrop`）。键盘用户无法调整「待办一/二/三」顺序。
- **组件文件**：`workbench/src/components/CheckZone.tsx:126`
- **修复建议**：为每项增加「上移 / 下移」按钮（或 `ArrowUp/ArrowDown` 键处理器）作为键盘等价路径，并在顺序变化后播报新位置。
- **验证方式**：修复后 Tab 应能到达排序控件，且键盘操作可改变 `data-t="drag-order"` 的顺序文本。

## A11Y-011 TDesign 控件聚焦时无任何可见变化（Serious）

- **WCAG SC**：2.4.7 Focus Visible — Level AA；1.4.11 Non-text Contrast — Level AA
- **实测证据**：对同一控件分别采集「未聚焦」与「键盘聚焦后」的 computed style 并做 diff（`results/keyboard/focus_indicator_diff.json`）：

  | 控件 | Tab 可聚焦 | 聚焦后样式变化 | 判定 |
  |---|---|---|---|
  | TDesign 默认 Button（打开弹窗） | 是 | **无**（outline / box-shadow / border-color / background-color / color 全部未变） | 焦点不可见 → 违规 |
  | TDesign Upload 触发按钮（选择文件） | 是 | **无** | 焦点不可见 → 违规 |
  | TDesign DatePicker 输入框 | 是 | **无** | 焦点不可见 → 违规 |
  | TDesign outline Button（下载样例文件） | 是 | outlineColor / borderColor / backgroundColor / color 变化 | 有可见指示（但其焦点态文字对比度另见 A11Y-014） |
  | 原生 `<button>`（提交表单） | 是 | outline-style/width/color 变化（浏览器默认 1px rgb(16,16,16)） | 通过 |
  | 侧栏导航链接 | 是 | outline-style/width/color 变化 | 通过 |

  即 **3 类控件**在键盘聚焦时没有任何可见反馈（逐页一致）。注意判定口径：Tab 序列逐停靠点只检查 outline/box-shadow（会漏掉 border/background 变化），控件级判定以聚焦前后 computed style diff 为准。
- **组件文件**：`workbench/src/styles.css`（全文 **0 条** `:focus` 规则，未做主题层兜底）；触发点 `CheckZone.tsx:89`（DatePicker）、`:100`（Button）、`:108-118`（Upload）
- **修复建议**：在全局样式补统一的键盘焦点样式（仅键盘可见，避免鼠标点击也出现焦点框）：
  ```css
  :focus-visible { outline: 2px solid #0052d9; outline-offset: 2px; }
  ```
  并对 TDesign 组件容器补 `box-shadow` 兜底（部分组件内部元素会覆盖 outline）。焦点环颜色需满足 SC 1.4.11 的 3:1 要求：`#0052d9` 对白底为 **6.544:1** ✓。
- **验证方式**：修复后重跑 `node workbench/scripts/focus_probe.mjs`，上述 3 类控件的 `changedProps` 应非空。

## A11Y-012 焦点指示器与背景对比度约束（Moderate，修复配套）

- **WCAG SC**：1.4.11 Non-text Contrast — Level AA
- **说明**：修复 A11Y-011 时新增的焦点环属于非文本 UI 组件，须与相邻背景达到 3:1。候选色核算（`#0052d9` on `#ffffff` = **6.544:1**、`#1a5fd0` = 5.847:1、`#2b6cb0` = 5.420:1，均满足）；若焦点环落在深色卡片（如 `.kanban-col` 背景 `#f7f9fc`）上，需另行取色复核。
- **组件文件**：`workbench/src/styles.css`
- **修复建议**：统一采用 `#0052d9`，并在深色背景组件上单独指定 `outline-color`。
- **验证方式**：用取色器/对比度计算工具对每种落点背景复核 ≥ 3:1。

---

## A11Y-013 商机看板标题层级跳跃（Minor）

- **WCAG SC**：1.3.1 Info and Relationships — Level A（标题层级结构需可程序化确定；`heading-order` 在 Lighthouse 中按无障碍最佳实践计入）
- **实测证据**：Lighthouse 12.8.2 accessibility 类别在商机看板页（得分 0.88，其余 9 页 0.90–0.91）报 `heading-order` 失败，节点为 `<h4>`，失败摘要 `Fix any of the following: Heading order invalid`。该页结构为：`PageFrame` 的 `<h2 class="page-title">` → 看板列 `<h4>`（跳过了 h3）→ 自检区 `<h3>`。
- **组件文件**：`workbench/src/pages/BizPages.tsx`（看板列标题 `<h4>{col}（…）</h4>`）；`workbench/src/components/PageFrame.tsx:6`（`<h2 class="page-title">`）
- **修复建议**：把看板列标题改为 `<h3>`（与自检区 `<h3>` 同级），或在该列标题前补一个 `<h3>` 承载区块标题（如「商机看板」），保持 h2 → h3 → h4 顺序不跳级。
- **验证方式**：修复后重跑 `node workbench/scripts/lighthouse.mjs`，商机看板页 `failed_audits` 中不应再出现 `heading-order`，得分应回到 0.90 档。

---

## A11Y-014 outline 按钮键盘聚焦态文字对比度塌陷（Serious）

- **WCAG SC**：1.4.3 Contrast (Minimum) — Level AA
- **实测证据**：TDesign outline Button（下载样例文件）在**键盘聚焦态**下，computed style 由「白字 + 实底 rgb(20,86,240)」变为「**灰字 rgb(145,145,145)** + 半透明底 rgba(20,86,240,0.498)」。按 WCAG 公式核算（`results/contrast/contrast_manual.json`）：
  - 常态：白字 on rgb(20,86,240) = **5.803:1**（通过）
  - 聚焦态：rgb(145,145,145) on 实际像素 rgb(138,171,248)（= rgba(20,86,240,0.498) 叠白底）= **1.390:1** → **不通过**（正文需 ≥4.5:1）
  - 聚焦态边框（焦点指示器本体）rgb(83,116,193) vs 白底 = **4.530:1**（指示器本身满足 SC 1.4.11 的 3:1）
  - 结论：**指示器看得见，但聚焦瞬间按钮文字几乎不可读**，键盘用户无法确认当前焦点在哪个控件上。
- **组件文件**：`workbench/src/components/CheckZone.tsx:118`（`<Button variant="outline" onClick={onDownload} data-t="download-btn">`）；样式来自 TDesign 主题变量（可在 `workbench/src/styles.css` 覆盖）
- **修复建议**：覆盖 TDesign 按钮的聚焦态文字色，使其在聚焦背景上仍 ≥4.5:1（例如聚焦态文字改为 `#ffffff` 保持实底，或把聚焦底色改为实色 + 深色文字）；若沿用半透明底，文字须重新取值以满足 4.5:1。
- **验证方式**：修复后重跑 `node workbench/scripts/contrast_math.mjs`，`tdesign-outline-button-focus-text` 应由 FAIL 转 PASS（≥4.5:1），且 `focus_indicator_diff.json` 中该控件的 `color`/`backgroundColor` 取值需与文档一致。

---

## 修复优先级建议（按订单范围之外的落地节奏，供实施参考）

1. **P0（影响全局可用性）**：A11Y-005、A11Y-006（读屏用户无法识别弹窗与表单错误；纯键盘完成表单受阻）。
2. **P0**：A11Y-009（订单点名的 kanban 键盘替代，属功能性缺失）。
3. **P1**：A11Y-001、A11Y-002（对比度，改主题变量一处可覆盖多页）。
4. **P1**：A11Y-003、A11Y-004、A11Y-008、A11Y-010（表单语义、模态焦点约束与键盘等价路径）。
5. **P2**：A11Y-011、A11Y-012、A11Y-014（全局焦点样式 + 聚焦态文字对比度，一次性覆盖所有 TDesign 控件）。
6. **P3**：A11Y-013（标题层级，调整标签即可）。
