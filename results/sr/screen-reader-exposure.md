# 表单错误信息的屏幕阅读器暴露记录

> 订单检查项原文：whether form error messages are readable by screen readers（表单错误信息是否可被屏幕阅读器读取）
> 采集时间：2026-12-03（UTC 时间戳见 `results/sr/ax_tree_form_errors.json` 的 `run_at`）
> 采集方式：Chromium 无障碍树（CDP `Accessibility.getFullAXTree`）——即 Chromium AX 引擎计算后**真正交给辅助技术**的节点结构
> **重要声明**：本次审计**未在真人读屏环境（NVDA / VoiceOver / JAWS）下运行**，以下为静态 AX 树分析记录，不是人工读屏转写（transcript）。按诚实性要求，不伪造读屏语音。
> 原始证据：`results/sr/ax_tree_form_errors.json`（完整节点属性）、`results/keyboard/walkthrough_raw.json`（`form-errors-*` 段）

## 复现步骤（键盘 + 空表单提交）

1. 打开 `/#/quotation`（或 `/#/settings`）
2. 在「表单输入」区保持「名称」「类型」为空
3. 按 Tab 至「提交表单」按钮并按 Enter（脚本等价动作：`page.click('[data-t="form-submit"]')`）

## 观察结果（AX 树实测）

| 观察项 | 实测值 | 结论 |
|---|---|---|
| 错误文本 | `校验失败：名称与类型必填` | 文本存在且为纯文本（符合 SC 3.3.1 对「文本呈现」的要求） |
| 错误文本节点的 AX role | `StaticText` | 普通静态文本节点，**不是** alert / status |
| 页面内 live region | `[]`（空） | **没有任何 live region**，辅助技术不会主动播报该错误 → SC 4.1.3 不通过 |
| `input[name=name]` | role=textbox，name=`名称（必填）`（取自 placeholder），`invalid=false`，`required=false`，`aria-required` 缺失 | 无可访问名称的标签语义、无必填语义 → SC 1.3.1 / 3.3.2 风险 |
| `select[name=kind]` | role=combobox，**name 为空**，`invalid=false` | 无可访问名称 → SC 4.1.2 不通过（对应 A11Y-003） |
| `textarea[name=note]` | role=textbox，name=`备注（选填）`（取自 placeholder） | 同上 |
| 控件与错误的关联 | `aria-describedby`=null、`aria-errormessage`=null、`aria-invalid`=null | 读屏聚焦到出错字段时不会念出错误 → SC 3.3.1 / 4.1.3 不通过 |
| AX 树中 `focused` 状态 | 提交按钮 `focused=true` | 焦点停留在提交按钮，错误出现后未把焦点移到错误容器 |

## 结论

- **表单错误信息当前不可被屏幕阅读器可靠读取**：它既不是状态消息（无 live region），也没有与出错字段建立程序化关联。按订单检查项判定为**不通过**。
- 修复方向见 `issues.md` A11Y-005 / A11Y-003 / A11Y-004：错误容器加 `role="alert"` + `aria-live="assertive"`，字段补 `aria-invalid="true"` 与 `aria-describedby` 指向错误文本，并补显式 `<label>`。
- 修复后的验证方式：重跑 `node workbench/scripts/ax_tree.mjs`，`liveRegionsInPage` 应出现 `role=alert` 节点，出错控件 `aria-invalid` 应为 `true`。
