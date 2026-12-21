# Implementation Plan: 配置页面 UI 对齐 DSH 原生风格

**Branch**: `feat/036-align-dsh-ui` | **Date**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/036-align-dsh-ui/spec.md`

**Status**: Waived

## Open Decisions

- 无。

## Clarifications

### Session 2026-12-21

- 全部技术方案均已通过锁定依赖源码核对（`@deepseek-ai/dsh-client-ui-primitives` `0.3.0-rc.1`）与 DSH 原生界面调研确定，无待决技术分歧。
- 依据用户指示「本需求自行推进 自行合并pr」，跳过人工计划审查，计划状态记为 `Waived` 并进入任务拆分与实施。

## Review Record

- 2026-12-21 | Decision: Waived | Scope: 当前完整计划与配套设计文档（`research.md`、`data-model.md`、`quickstart.md`） | Open items: none | Risks: 用户明确指示自行推进并合并 PR；通过全量质量门禁与隔离实机截图目检控制视觉及交互风险

## Summary

重构插件前端配置页（`src/client/styles.ts`、`src/client/folder-page.tsx`、`src/client/folder-card.tsx`、`src/client/skill-chip.tsx`、`src/client/folder-view.ts`、`src/client/locales.ts`），全面复用 `@deepseek-ai/dsh-client-ui-primitives` 原生组件（`Button`、`Tag`、`Switch`、`Tooltip`、`Menu`、`SettingsForm`、`SettingsValueField` 与产品图标），切换至 DSH 语义表面层、圆角阶梯、字阶字重、焦点环与滚动条规范，移除重复页头并将「始终分组」移入底部柔和灰底选项面板，实现浅色与深色主题下的原生视觉一致性。

## Technical Context

**Language/Version**: TypeScript 6.0 / React 19 / ES2024

**Primary Dependencies**: `@deepseek-ai/dsh-client-ui-primitives` (`0.3.0-rc.1`, external platform seed)、`@deepseek-ai/dsh-client-ui-slots` (`0.3.0-rc.1`)、`@dnd-kit/core` (`6.3.1`, bundled)

**Storage**: N/A（继续通过宿主 `ctx.configForms` 与既有配置 schema 读写）

**Testing**: Vitest (`pnpm test:code` 纯 Node 单元测试、`pnpm test:dist` 产物校验) + Playwright 隔离实机端到端验证

**Target Platform**: DSH Web / Desktop 客户端（Chromium 渲染引擎，支持桌面宽屏与 320px 窄屏）

**Project Type**: DSH 插件（宿主后端 + 浏览器客户端模块）

**Performance Goals**: 保持现有即时交互响应，零新增运行时依赖与零打包体积回归

**Constraints**: 严格使用宿主 `--dsw-*` 与 `--dsh-*` 主题令牌；不改动 `@deepseek-ai/*` 锁定版本；组件卸载时自动清理样式

**Scale/Scope**: 涉及 `src/client/` 下 6 个文件与 `tests/client-logic.test.ts`，不改动后端逻辑与配置协议

## Constitution Check

### I. 宿主依赖版本
- **PASS**: 不新增或修改任何 `@deepseek-ai/*` 依赖版本，`package.json`、`pnpm-lock.yaml` 与 `pnpm-workspace.yaml` 保持锁定一致。

### II. 测试原则（五项条款逐条核对）
- **范围**: PASS — 仅覆盖插件自身行为与纯视图函数，不测试静态文案、CSS 字面值或脚本。
- **单元测试**: PASS — 在纯 Node 环境下为 `src/client/folder-view.ts`（含新增的 `skillTooltipText` 等纯函数）补充边界单元测试，不编写假 DOM 或静态 HTML 断言。
- **确定性**: PASS — 全部单测纯函数输入输出，无外部环境依赖与时序不确定性。
- **实机验证**: PASS — 涉及前端 UI、用户交互与 DOM，规划独立阶段按 `.dsh/skills/real-device-test/SKILL.md` 执行四重隔离实机测试并截图核验浅色/深色/窄屏与核心交互。
- **发布回归与升级提醒**: PASS — `pnpm run full-check` 覆盖 `package-pack` 与产物新鲜度校验；本次不涉及 `dsh` 版本变更。

### III. 文档结构
- **PASS**: 不改变插件对外功能范围或工作机制，`README.md` 与 `docs/` 无需冗余修改；在 push/merge 前按规则更新 `CHANGELOG.md`，修改的源码文件与新增函数遵循文件头与单句注释规范。

### IV. 质量门禁
- **PASS**: 实施阶段使用 `pnpm format && pnpm check`，收尾与交付前强制通过 `pnpm format && pnpm run full-check`（退出码 0）。

### V. 公开引用
- **PASS**: 全部代码、测试与 `specs/` 文档不含任何本机绝对路径或私有链接。

### VI. 前端 UI 风格
- **PASS**: 优先复用 `@deepseek-ai/dsh-client-ui-primitives/client` 的 `Button`、`Tag`、`Switch`、`Tooltip`、`Menu`、`SettingsForm`、`SettingsValueField` 与产品图标，其余布局容器与状态横幅严格对齐 DSH 原生 `--dsw-*` / `--dsh-*` 令牌体系；不满足复用条件的细节记录在下文 Complexity Tracking。

### VII. 脚本输出克制
- **PASS**: 本次不新增或修改仓库脚本与 skill 命令。

## Function Boundary Inventory (`[Unit: Function I/O]`)

| 函数 | 文件 | 覆盖边界 |
| --- | --- | --- |
| `skillTooltipText` | `src/client/folder-view.ts` | `missing=true` 优先返回缺失提示；`description` 为 `undefined`/空串/纯空白时返回 `undefined`；有内容时返回裁剪首尾空白后的文案 |
| `moveMenuEntries` / `moveTargetOf` / `moveSelectedId` | `src/client/folder-view.ts` | 空文件夹列表、空名文件夹、保留名冲突、非法与越界 id |
| `filterSkillNames` / `effectiveFolderCollapsed` / `collapsedAfterRemoval` / `allFoldersCollapsed` / `toggleAllFoldersCollapsed` | `src/client/folder-view.ts` | 空筛选、大小写与空白、删除首中尾与越界下标、0 文件夹边界 |
| `FolderForm` | `src/client/folder-form.ts` | 增删改、重名与空名拦截、`alwaysGroup` 布尔切换写入与清除、整数越界、放弃与只读 |

## Isolated Real-Device Scenarios (`[Real-Device: DSH]`)

1. **浅色与深色主题视觉对齐**：打开插件配置页，确认无重复页头，工具栏无硬框，文件夹卡片圆角与层次清晰，SkillChip 边界清晰，底部选项面板三项纵向排布且分隔线对齐；分别截取浅色与深色主题截图目检。
2. **核心分组与编辑交互**：新建文件夹（验证自动聚焦空名称框与红字提示）、输入合法名称与简介、按前缀自动分组、拖拽技能经过放置区高亮并完成归组、下拉菜单移动技能、筛选与内嵌清空图标、单卡折叠与全部折叠/展开、多成员卡片滚动条滚动、删除文件夹、切换底部「始终分组」`Switch`、修改搜索选项与恢复默认、放弃修改与最终保存生效。
3. **响应式、双语与键盘无障碍**：切换中英文核对全部文案与 Tooltip；320px 窄屏确认退化单列且零横向溢出；纯键盘 Tab 与操作焦点恢复正常；浏览器控制台零 error / pageerror。

## Project Structure

### Documentation (this feature)

```text
specs/036-align-dsh-ui/
├── spec.md
├── checklists/requirements.md
├── research.md
├── data-model.md
├── quickstart.md
├── plan.md
└── tasks.md
```

### Source Code (repository root)

```text
src/client/
├── styles.ts         # 作用域 CSS 样式表（sf-* 类名与 DSH 主题令牌体系）
├── folder-view.ts    # 纯视图与提示文案逻辑函数
├── skill-chip.tsx    # 原生 Tooltip + 柔和胶囊样式技能条目
├── folder-card.tsx   # 轻量行内编辑卡片 + 原生 Tag/Tooltip + 危险删除图标按钮
├── folder-page.tsx   # 无重复页头、无框工具栏、双列自适应网格、原生横幅与纵向灰底选项面板
└── locales.ts        # 中英文字典同步微调（含选项区标题与按钮提示）

tests/
└── client-logic.test.ts  # 纯逻辑边界单元测试同步更新
```

**Structure Decision**: 沿用既有 `src/client/` 模块划分，不引入新目录或新外部依赖，把零散内联样式收敛到 `src/client/styles.ts` 的作用域 CSS 样式表中以保持最小改动面。

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --- | --- | --- |
| 筛选输入框未直接使用 primitives `<Input>`，而是按 `Input.module.css` 精确令牌自建带右侧清除按钮的组合容器 | primitives `<Input>` 仅支持前置 `icon`，无右侧 suffix 插槽用于放置内嵌清除按钮 | 将清除按钮外置在输入框旁会占用水平空间且与 DSH 搜索栏习惯不符；复刻 `Input.module.css` 的精确高度、圆角、描边与蓝边聚焦态可实现视觉零差异 |
| 文件夹卡片、未分组卡片、语义横幅与选项面板使用插件作用域 CSS 样式 | `@deepseek-ai/dsh-client-ui-primitives` 未导出 Card、Alert/Banner、Empty、Panel 组件，宿主业务页亦通过 CSS token 自行构建 | 纯内联 style 无法表达 `@media (hover: hover)`、`:focus-within`、`[aria-invalid='true']` 与滚动条变量继承 |
