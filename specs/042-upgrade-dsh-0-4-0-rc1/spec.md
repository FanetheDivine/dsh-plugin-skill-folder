# Feature Specification: 升级 DSH 适配至 0.4.0-rc.1

**Feature Branch**: `chore/042-upgrade-dsh-0-4-0-rc1`

**Created**: 2026-12-27

**Status**: Draft

**Input**: User description: "升级到最新 DSH（0.4.0-rc.1），自行推进：修复兼容问题、做实机测试保证功能正常，合并 PR，然后 release。额外要求：检查新版本有没有能更好实现当前功能的 API，如果有，调整插件并进行实机测试。"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 将插件依赖基线对齐到 DSH 0.4.0-rc.1 (Priority: P1)

作为插件维护者，我需要将插件的 `@deepseek-ai/dsh-*` 及配套 `cordis` / `schemastery` 依赖升级并锁定到 `0.4.0-rc.1` 对应的版本，确保本地开发、类型检查、产物打包与锁文件策略全部满足宿主一致性和版本门禁。

**Why this priority**: 所有编译期类型校验、产物构建和隔离实机测试都以 `package.json` 与 `pnpm-lock.yaml` 锁定的宿主版本为基准。

**Independent Test**: 更新依赖与冷却豁免配置后，执行依赖版本测试、全量源码校验与打包构建，确认全部通过。

**Acceptance Scenarios**:

1. **Given** `package.json` 与 `pnpm-workspace.yaml` 锁定 `0.4.0-rc.1` 及对应 `cordis` / `schemastery` 版本，**When** 执行 `pnpm install` 与 `tests/dependency-versions.test.ts` `[Unit: Function I/O]`，**Then** 所有 `@deepseek-ai/dsh-*` 直接依赖版本一致为 `0.4.0-rc.1`，`pnpm-lock.yaml` 中每个 `@deepseek-ai/*` 包仅解析为单一版本，且全部纳入 `minimumReleaseAgeExclude`。
2. **Given** 依赖已更新为 `0.4.0-rc.1`，**When** 执行 `pnpm format && pnpm run full-check` `[Unit: Function I/O]`，**Then** 类型检查、lint、源码单元测试、Host/Client 打包、类型声明生成及产物打包测试全部通过（退出码 0）。

---

### User Story 2 - 验证兼容问题并核查新版本 API (Priority: P1)

作为插件维护者，我需要依据 `0.4.0-rc.1` 的真实类型声明和接口行为核查兼容问题，并评估是否存在能更好实现插件当前能力的官方 API，确认无兼容回归且记录技术评估结论。

**Why this priority**: 宿主升级可能引入隐式类型或接口漂移，且需要明确是否可以通过新 API 简化或改进现有实现。

**Independent Test**: 在 `0.4.0-rc.1` 类型定义下完成编译和源码测试，并在技术调研中逐一对照宿主目录改写、会话历史读取、配置表单与 UI 原语接口。

**Acceptance Scenarios**:

1. **Given** 安装了 `@deepseek-ai/dsh-*@0.4.0-rc.1` 类型声明与运行时依赖，**When** 运行 `tsc --noEmit` 与 `tsc -p tsconfig.build.json` `[Unit: Function I/O]`，**Then** Host 端、Client 端与测试代码零类型错误，跨端类型隔离（`Context` / `MessageSourceMap`）无冲突。
2. **Given** DSH `0.4.0-rc.1` 中 `tool-skill`、`skill`、`session`、`tools` 与客户端 UI 包源码及接口，**When** 评估折叠目录改写、会话目录去重、检索工具注册及配置页表单 API `[Unit: Function I/O]`，**Then** 若发现更优官方 API 则调整实现并同步测试，否则保留当前实现并明确记录评估依据。

---

### User Story 3 - 隔离实机端到端验证与文档发布同步 (Priority: P1)

作为插件维护者，我需要在完全隔离的 `0.4.0-rc.1` 真实 DSH 宿主上完成后端对话链路与浏览器配置页交互的端到端测试，并同步变更日志与相关文档，为 PR 合并和 npm 发版做好准备。

**Why this priority**: 真实宿主装载、模型对话工具调用、目录折叠去重与浏览器配置页交互只能通过隔离实机测试验证。

**Independent Test**: 运行 `real-device-test` 的全部 A/B/C 阶段用例，确认零失败与控制台零报错，并清理隔离测试环境。

**Acceptance Scenarios**:

1. **Given** 隔离安装的 `@deepseek-ai/dsh@0.4.0-rc.1` 宿主及专用测试工作区，**When** 运行后端用例 A1、B0–B9 `[Real-Device: DSH]`，**Then** 插件正常激活，模型请求携带 `skill_search` 工具与 `<skill_folders>` 折叠目录，关键词与文件夹检索结果准确，完整性抖动不造成目录重复写入，全局技能路由正常返回。
2. **Given** 运行中的隔离 `0.4.0-rc.1` Web GUI，**When** 运行浏览器用例 C1–C8 `[Real-Device: DSH]`，**Then** 插件列表图标与开关正常，配置页、新建文件夹、搜索选项、未分组技能、键盘/鼠标移动菜单交互正常，且控制台 `console.error` 与 `pageerror` 为 0。
3. **Given** 全部验证通过并清理隔离实机环境，**When** 更新 `CHANGELOG.md` 的 `## Unreleased` 条目并完成质量门禁 `[Unit: Function I/O]`，**Then** 分支可安全推送、合并 PR 并执行版本发布。

---

### Edge Cases

- `pnpm-lock.yaml` 更新后可能带入新的传递 `@deepseek-ai/*` 包或新版本号；若未同步写入 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude`，`pnpm install` 与 `tests/dependency-versions.test.ts` 会失败。
- `@deepseek-ai/cordis` 与 `@deepseek-ai/schemastery` 在 `0.4.0-rc.1` 分别升级至 `~4.3.0` 与 `~3.21.0`，`devDependencies` 范围必须与之兼容以保证锁文件只解析出单一版本。
- 若本机全局或旧版缓存存在其他版本 `dsh`，实机测试必须使用独立临时 `DSH_HOME` 与独立解析的 `0.4.0-rc.1` 宿主缓存，避免误测旧版本或污染本机配置。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `package.json` 中全部 `@deepseek-ai/dsh-*` 直接依赖 MUST 锁定为 `"0.4.0-rc.1"`，`@deepseek-ai/cordis`、`@deepseek-ai/cordis-plugin-loader` 与 `@deepseek-ai/schemastery` MUST 与 `@deepseek-ai/dsh@0.4.0-rc.1` 声明的范围对齐。
- **FR-002**: `pnpm-lock.yaml` 中每个 `@deepseek-ai/*` 包 MUST 仅解析为单一版本，且全部解析出的 `<包名>@<版本>` 条目 MUST 同步维护在 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 中并清除旧版本残留。
- **FR-003**: 插件源码（Host 与 Client）MUST 在 `@deepseek-ai/dsh-*@0.4.0-rc.1` 类型定义与运行时下零兼容错误通过构建与全部单元测试；如发现兼容问题，MUST 在本特性中修复并补充测试。
- **FR-004**: 需基于 `0.4.0-rc.1` 官方实现评估是否存在更优官方 API；若存在且满足插件功能不变量则重构采用，若不存在则在设计记录中说明评估结果并保留当前实现。
- **FR-005**: 升级后 MUST 在四重隔离的真实 `@deepseek-ai/dsh@0.4.0-rc.1` 环境中完整执行后端（A1、B0–B9）与浏览器（C1–C8）实机端到端测试。
- **FR-006**: 交付前 MUST 更新 `CHANGELOG.md` 的 `## Unreleased` 条目并通过 `pnpm format && pnpm run full-check`。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `pnpm format && pnpm run full-check` 退出码为 `0`，覆盖类型检查、lint、源码单测（含 `tests/dependency-versions.test.ts`）、Host/Client 构建与产物测试。
- **SC-002**: `real-device-test` 在 `@deepseek-ai/dsh@0.4.0-rc.1` 隔离宿主上执行 `run-test.mjs` 与 `browser-test.mjs` 全部通过（退出码 `0`），浏览器控制台报错数为 `0`。
- **SC-003**: 特性分支 PR 通过 CI 后合入 `main`，并完成新版本 npm 发布与线上版本核对。

## Assumptions

- npm registry 上 `@deepseek-ai/dsh@0.4.0-rc.1` 及其全部 `@deepseek-ai/dsh-*@0.4.0-rc.1`、`cordis@4.3.0`、`cordis-plugin-loader@1.3.0`、`schemastery@3.21.0` 子包均已发布并可安装。
- 本机环境具备运行 `real-device-test` 所需的 Node.js 版本与 Chrome 浏览器。
- 用户已授权在完成测试、文档/日志更新与质量门禁后自行推进 PR 合并与 release 发布。
