# 会员空间平台 · 工作台无障碍检查交付包（WCAG 2.1 AA）

工单主题：对会员空间平台员工工作台的 10 个关键页面做 WCAG 2.1 Level AA 无障碍审计（对比度 + 键盘操作），输出审计报告、逐页扫描结果、问题清单与修复建议。

- 审计报告：[`report.md`](report.md)
- 问题清单（12 条，每条含 WCAG SC 编号 + 修复建议 + 组件文件）：[`issues.md`](issues.md)
- 逐页 axe 扫描 JSON：results/scan/ 目录下逐页 axe JSON（members.axe.json 等 10 个）
- 逐页键盘走查记录：results/keyboard/ 目录下逐页走查记录（members.md 等 10 个）
- 表单错误屏幕阅读器暴露记录：`results/sr/screen-reader-exposure.md`
- 验证命令原始输出：`evidence/logs/`

> 被测对象为仓库内 `workbench/`：一套按会员空间平台员工工作台形态构建的 mock 前端（React + TypeScript + TDesign，Vite SPA，hash 路由，15 页，取其中 10 页受审）。按订单【Dependencies】"S2-WB … API stubs or mocks may be used in the interim"，本单以 stub/mock 方式自建被测对象，**全部为虚构数据**，不含真实个人信息或企业信息，未出现客户名称。

## 被测对象公开地址

本次审计的取证（axe / Lighthouse / 键盘走查 / 无障碍树）全部针对该公开地址执行，验收方可打开复核并原样复跑：

**https://michaelyi07.github.io/member-space-a11y-audit/**

（该地址是本仓库 `workbench/` 源码的静态构建产物；脚本默认 `BASE_URL` 即指向它，也可用环境变量 `BASE_URL` 改指本地 dev server（Vite 默认端口 5173）。）

## 环境要求

| 项 | 版本 |
|---|---|
| Node.js | ≥ 22.12（本次实测 22.22.2） |
| npm | ≥ 10（本次实测 10.9.7） |
| 浏览器 | Google Chrome（审计脚本用 Playwright `channel=chrome` 驱动） |

## 快速开始

```bash
# 1. 安装依赖（workbench 目录）
cd workbench
npm install

# 2. 启动被测应用（dev server，Vite 默认端口 5173）
npm run dev

# 3. 另开一个终端执行审计脚本（见下节）
```

生产构建验证：

```bash
cd workbench && npm run build     # 本次实测：✓ 3908 modules transformed，✓ built in 55.93s
```

## 审计脚本（本次交付的全部取证均由这些脚本产出）

| 脚本 | 作用 | 输出 |
|---|---|---|
| `workbench/scripts/scan.mjs` | axe-core（`@axe-core/playwright` 4.14.1）逐页扫描，只跑 `wcag2a`/`wcag2aa`/`wcag21aa` 规则 | `results/scan/members.axe.json` 等 10 个逐页文件、`results/scan/_summary.json` |
| `workbench/scripts/lighthouse.mjs` | Lighthouse 12.8.2 accessibility 类别逐页交叉复核 | `results/scan/members.lighthouse.json` 等 10 个逐页文件、`results/scan/_lighthouse_summary.json` |
| `workbench/scripts/keyboard.mjs` | 键盘走查：Tab 序列与焦点指示器、弹窗 Esc、看板键盘替代、表单错误 aria 关联 | `results/keyboard/walkthrough_raw.json`、`results/keyboard/members.md` 等 10 个逐页文件 |
| `workbench/scripts/focus_probe.mjs` | 同一控件聚焦前/后 computed style diff（判定焦点是否可见） | `results/keyboard/focus_indicator_diff.json` |
| `workbench/scripts/ax_tree.mjs` | Chromium 无障碍树（CDP `Accessibility.getFullAXTree`）取证表单错误暴露链路 | `results/sr/ax_tree_form_errors.json` |
| `workbench/scripts/contrast_math.mjs` | WCAG 公式人工对比度核算 + 候选修复色 + 焦点态对比度（稳定态） | `results/contrast/contrast_manual.json` |
| `workbench/scripts/build_records.mjs` | 由原始 JSON 生成逐页走查记录（保证文档与实测一致） | `results/keyboard/members.md` 等 10 个逐页文件 |
| `workbench/scripts/verify_claims.mjs` | 机械对账：文档中每条数字与点名文件 vs 原始数据/仓库实况（41 项检查） | `evidence/logs/09-claims-verification.log` |
| `evidence/run_all.sh` | 一键复现全部取证并留存原始输出 | evidence/logs/ 目录（00-environment.txt 与 01–08 各命令日志） |

用法（dev server 需已启动）：

```bash
cd workbench
node scripts/scan.mjs
node scripts/lighthouse.mjs
node scripts/keyboard.mjs
node scripts/focus_probe.mjs
node scripts/ax_tree.mjs
node scripts/contrast_math.mjs
node scripts/build_records.mjs
```

一键复现（含环境版本采集与生产构建）：

```bash
bash evidence/run_all.sh
```

## 受审页面（10 页）

| # | 页面 | 路由 | 主操作（键盘走查目标） |
|---|---|---|---|
| 1 | 会员列表 | `/#/members` | 搜索筛选 → 选中会员进入详情 |
| 2 | 会员 360 | `/#/member-360` | 浏览会员档案并执行跟进动作 |
| 3 | SOP 执行页 | `/#/sop-exec` | 逐步执行标准流程并确认 |
| 4 | 商机看板 | `/#/opportunity-kanban` | **移动卡片跨列**（键盘替代路径专项检查） |
| 5 | 招商漏斗 | `/#/bd-funnel` | 查看各阶段分布（渐变条对比度专项检查） |
| 6 | 报价单 | `/#/quotation` | 查看明细与合计 |
| 7 | 房态 | `/#/room-status` | 切换筛选查看房态 |
| 8 | 驾驶舱 | `/#/dashboard` | 浏览经营指标卡片 |
| 9 | 设置 | `/#/settings` | 修改通知开关与界面语言 |
| 10 | 消息中心 | `/#/messages` | 浏览消息列表 |

## 目录结构

```
.
├── report.md                     # 审计报告
├── issues.md                     # 问题清单（12 条）
├── README.md
├── results/
│   ├── scan/                     # 逐页 axe 原始 JSON + 汇总
│   ├── keyboard/                 # 逐页走查记录 + 原始 JSON + 焦点 diff
│   ├── sr/                       # 无障碍树取证 + 屏幕阅读器暴露记录
│   └── contrast/                 # 人工对比度核算
├── evidence/
│   ├── run_all.sh                # 一键复现
│   └── logs/                     # 各命令原始输出
└── workbench/                    # 被测 mock 工作台 + 审计脚本
    ├── src/
    │   ├── pages/                # 15 个页面组件
    │   ├── components/           # PageFrame / CheckZone / CommandPalette
    │   ├── data.ts               # 全部 mock 数据（唯一数据源）
    │   └── styles.css            # 样式（0 条 :focus 规则，见 A11Y-011）
    └── scripts/                  # 审计脚本
```

## 集成点（stub / mock 对接点）

按订单要求，依赖其他工单接口的部分统一走本地 mock，**未接入任何真实后端**（全仓无 `fetch`/`axios` 调用，数据不外发）。

| 订单模块 | 本单 mock 实现 | 对接点（后续替换处） |
|---|---|---|
| 会员数据中台 / CRM | `workbench/src/data.ts` → `MEMBERS`、`MEMBER_360` | 把 `data.ts` 的导出改为后端 API 客户端即可，页面组件无需改动 |
| 知识库与 SOP 工作台 | `data.ts` → `SOP_STEPS`、`KB_QA` | 同上；表单区（`CheckZone`）为交互自检区，接入后由真实接口填充 |
| 资源匹配与机会管线（看板） | `data.ts` → `OPPORTUNITIES`、`STAGES` | 看板落位逻辑在 `src/pages/BizPages.tsx` 的 `onDrop`，接入后改为调用接口（**键盘替代路径需同步实现**，见 A11Y-009） |
| 商务拓展代表工作台（漏斗） | `data.ts` → `FUNNEL` | 漏斗条样式在 `src/styles.css` 的 `.funnel-bar`，接入真实数据前需先修 A11Y-002 对比度 |
| 报价单 | `data.ts` → `QUOTATION_ITEMS` | 金额单位与后端保持「分」为整数存储（本 mock 已按分建模） |
| 管理仪表盘 | `data.ts` → `MONTHLY`、`ROOMS` | 卡片组件在 `src/pages/OpsPages.tsx` 的 `DashboardPage` |
| 工单身份与权限 | 未接入（mock） | 审计阶段不涉及；接入时需保证导航按角色过滤 |

## 已知限制（与订单范围一致，不构成缺陷）

1. **不做修复实现**（订单排除项）：本交付只输出问题清单与修复建议，仓库中的被测应用保留问题现状以便复核。
2. **不做全站屏幕阅读器回归**：屏幕阅读器相关结论基于 Chromium 无障碍树静态分析，未在真人读屏环境运行，报告与 `results/sr/screen-reader-exposure.md` 已如实标注。
3. **不使用真实会员数据**：全部数据虚构。
4. **不引入第三方 SDK**：axe-core / Playwright / Lighthouse 均为本地开发期工具，运行时零外部请求。
