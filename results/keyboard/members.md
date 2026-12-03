# 键盘走查记录 · 会员列表（members）

- 页面路由：`https://michaelyi07.github.io/member-space-a11y-audit/#/members`
- 走查时间：2026-12-03T12:07:48.216Z
- 走查工具：playwright-core channel=chrome（脚本 `workbench/scripts/keyboard.mjs`，全程仅键盘事件，鼠标不参与）
- 自动化扫描结果（同页 axe JSON）：2 条 violation（color-contrast（serious，wcag2aa/wcag143）；select-name（critical，wcag2a/wcag412）），0 条 incomplete

## 1. Tab 顺序（SC 2.4.3 Focus Order）

| # | 元素 | 可访问文本 | 焦点指示器 |
|---|---|---|---|
| 1 | `a[data-t=nav-item]` | 会员列表 | outline 1px rgb(16, 16, 16) |
| 2 | `a[data-t=nav-item]` | 会员 360 | outline 1px rgb(16, 16, 16) |
| 3 | `a[data-t=nav-item]` | SOP 执行页 | outline 1px rgb(16, 16, 16) |
| 4 | `a[data-t=nav-item]` | 商机看板 | outline 1px rgb(16, 16, 16) |
| 5 | `a[data-t=nav-item]` | 招商漏斗 | outline 1px rgb(16, 16, 16) |
| 6 | `a[data-t=nav-item]` | 报价单 | outline 1px rgb(16, 16, 16) |
| 7 | `a[data-t=nav-item]` | 房态 | outline 1px rgb(16, 16, 16) |
| 8 | `a[data-t=nav-item]` | 驾驶舱 | outline 1px rgb(16, 16, 16) |
| 9 | `a[data-t=nav-item]` | 知识问答 | outline 1px rgb(16, 16, 16) |
| 10 | `a[data-t=nav-item]` | 复核队列 | outline 1px rgb(16, 16, 16) |
| 11 | `a[data-t=nav-item]` | 设置 | outline 1px rgb(16, 16, 16) |
| 12 | `a[data-t=nav-item]` | 消息中心 | outline 1px rgb(16, 16, 16) |
| 13 | `a[data-t=nav-item]` | 任务中心 | outline 1px rgb(16, 16, 16) |
| 14 | `a[data-t=nav-item]` | 资源库 | outline 1px rgb(16, 16, 16) |
| 15 | `input[data-t=member-search]` | （无文本） | outline 1px rgb(16, 16, 16) |
| 16 | `a` | 测试会员甲 | outline 1px rgb(16, 16, 16) |
| 17 | `a` | 测试会员乙 | outline 1px rgb(16, 16, 16) |
| 18 | `a` | 测试会员丙 | outline 1px rgb(16, 16, 16) |
| 19 | `a` | 测试会员丁 | outline 1px rgb(16, 16, 16) |
| 20 | `a` | 测试会员戊 | outline 1px rgb(16, 16, 16) |
| 21 | `a` | 测试会员己 | outline 1px rgb(16, 16, 16) |
| 22 | `a` | 测试会员庚 | outline 1px rgb(16, 16, 16) |
| 23 | `a` | 测试会员辛 | outline 1px rgb(16, 16, 16) |
| 24 | `input[data-t=form-name]` | （无文本） | outline 1px rgb(16, 16, 16) |
| 25 | `select[data-t=form-select]` | 类型（必填）场地会籍活动 | outline 1px rgb(16, 16, 16) |
| 26 | `textarea[data-t=form-note]` | （无文本） | outline 1px rgb(16, 16, 16) |
| 27 | `button[data-t=form-submit]` | 提交表单 | outline 1px rgb(16, 16, 16) |
| 28 | `input` | （无文本） | :focus-visible but no painted indicator |
| 29 | `button[data-t=modal-open]` | 打开弹窗 | :focus-visible but no painted indicator |
| 30 | `button` | 选择文件 | :focus-visible but no painted indicator |
| 31 | `button[data-t=download-btn]` | 下载样例文件 | :focus-visible but no painted indicator |

- Tab 停靠点总数：31；120 次 Tab 内未回环

## 2. 焦点可见性（SC 2.4.7 Focus Visible / 1.4.11 Non-text Contrast）

| 控件 | 键盘聚焦后是否发生样式变化 |
|---|---|
| plain-button-tdesign（`[data-t="modal-open"]`） | **无任何变化（outline / box-shadow / border-color / background-color 均未变）** |
| download-outline-button（`[data-t="download-btn"]`） | 变化：outlineColor, borderColor, backgroundColor, color |
| upload-button（`.t-upload button, [class*="t-upload"] button`） | 变化：outlineColor, borderColor, backgroundColor, color |
| datepicker-input（`[class*="t-date-picker"] input, .t-input__inner`） | **无任何变化（outline / box-shadow / border-color / background-color 均未变）** |
| native-button（`[data-t="form-submit"]`） | 变化：outlineStyle, outlineWidth, outlineColor |
| nav-link（`[data-t="nav-item"]`） | 变化：outlineStyle, outlineWidth, outlineColor |

- 本页 Tab 序列中「聚焦后无任何可视样式变化」的控件（判定口径：outline / box-shadow / border-color / background-color / color 全部未变）：2 类 —— plain-button-tdesign、datepicker-input
- 有可见焦点变化的控件：download-outline-button（变化：outlineColor/borderColor/backgroundColor/color）；upload-button（变化：outlineColor/borderColor/backgroundColor/color）；native-button（变化：outlineStyle/outlineWidth/outlineColor）；nav-link（变化：outlineStyle/outlineWidth/outlineColor）
- 说明：Tab 序列逐停靠点只检查 outline/box-shadow（会漏掉 border/background 变化），控件级判定以 `results/keyboard/focus_indicator_diff.json` 的聚焦前后 computed style diff 为准。

## 3. Esc 关闭弹窗（订单点名检查项 / SC 2.1.2）

- 打开弹窗后：`role="dialog"`=**缺失**、`aria-modal`=**缺失**、`aria-labelledby`=**缺失**（外层容器 `.t-dialog__ctx` 的 `tabindex`=0）
- 打开后焦点位置：`DIV.t-dialog__ctx`，位于弹窗容器内=true
- **按 Esc 后弹窗是否关闭：是（通过）****（判据为可见性：关闭后 TDesign 包装层保留在 DOM 但 `display:none`；应用状态字段=（弹窗未确认））
- 纯键盘确认路径：Tab 到「确认」按 Enter → 弹窗关闭=true（应用状态字段=弹窗确认成功）
- 弹窗内焦点轨迹：BUTTON:取消(inDlg) → BUTTON:确认(inDlg) → BODY:会员空间工作台（示例(OUTSIDE)
- 焦点是否逃逸到弹窗外背景内容：**是**

## 4. 拖拽 / 看板的键盘替代（SC 2.1.1 Keyboard）

- 本页「拖拽（拖动调整顺序）」列表项为 `<li draggable>`，未设 `tabindex`，不在 Tab 序列中，键盘无法调整顺序

## 5. 表单错误信息的暴露（SC 3.3.1 / 4.1.3）

- 空表单提交后错误文本：`校验失败：名称与类型必填`
- 该错误文本在 Chromium 无障碍树中的角色：`StaticText`（普通静态文本），**页面内无任何 live region**
- 输入框 `aria-invalid`=null、`aria-describedby`=null，错误文本与输入框之间无程序化关联
- 原始证据：`results/sr/ax_tree_form_errors.json`、`results/keyboard/walkthrough_raw.json`

## 6. 本页结论

- Tab 顺序：主内容与导航均可 Tab 到达，顺序与视觉顺序一致（导航区 → 主内容 → 自检区）
- 焦点可见性：**不通过**（2 类控件键盘聚焦时无任何可视变化：plain-button-tdesign、datepicker-input）
- Esc 关闭弹窗：**通过**（Esc 可关闭，且纯键盘可 Tab 到「确认」并回车完成）
- 弹窗可访问性语义：**不通过**（无 role="dialog"/aria-modal，读屏无法识别为对话框）
- 模态期间焦点约束：**不通过**（Tab 第 3 步即逃逸到背景内容）
- 键盘替代：**不通过**（拖拽列表与看板卡片无键盘路径）
- 表单错误可被辅助技术获取：**不通过**（错误为普通静态文本，无 live region，无字段关联）
