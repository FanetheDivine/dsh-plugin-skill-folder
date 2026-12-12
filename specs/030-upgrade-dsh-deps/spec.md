# Feature Specification: 升级 DSH 宿主依赖到 0.3.0-rc.1 与传递依赖规范

**Feature Branch**: `chore/030-upgrade-dsh-deps`

**Created**: 2026-12-13

**Status**: Approved

**Input**: User description: "要求将 dsh 依赖升级到最新版本。升级时同样注意传递 peers 依赖（cordis-plugin-include/group、cosmokit 这类），并改文档或宪法把该要求写进去；遇到破坏性接口变化先停下汇报，不要自行改源码。要求实机测试，可自行合并收尾、合并 PR。"

## Open Decisions

- 无

## Clarifications

### Session 2026-12-13

探索结论（已通过 npm 与 `0.3.0-rc.1` 解包源码核实）：

- **当前版本与目标版本**：仓库当前使用 `0.2.2-rc.5`（npm `latest`）。npm `next` 标签指向 `0.3.0-rc.1`（2026-12-12 发布）。
- **传递 peers 与最小发布年龄**：`@deepseek-ai/dsh@0.3.0-rc.1` 声明 `@deepseek-ai/cordis ~4.2.0`、`@deepseek-ai/cordis-plugin-loader ~1.2.0`、`@deepseek-ai/cordis-plugin-include ~1.2.0`、`@deepseek-ai/schemastery ~3.20.0` 及各 `0.3.0-rc.1` 子包；`@deepseek-ai/cordis`、`cordis-plugin-loader`、`cordis-plugin-include` 与 `cordis-plugin-group` 依赖或 peer 依赖 `@deepseek-ai/cosmokit ~1.10.0`，`dsh-agent` 与 `dsh-tools` 还携带多个 `@deepseek-ai/dsh-*` 传递 peer 依赖。
- **破坏性接口变化 1 — 工具根注册表（`v0.2.3-alpha.2/tool-registry-roots`）**：`ctx.tools.get()` 改为查询当前选中的根注册表；在 PTC 根注册表下仅暴露 `run_code`，未选根注册表时抛出 `TOOL_REGISTRY_UNAVAILABLE`。`src/index.ts` 通过 `services.tools?.get('skill', agent)` 与 `services.tools?.get('skill_search', agent)` 判断工具可见性，在 PTC 模式下两者均返回 `undefined`，导致目录无法折叠且 `skill_search` 抛错。`ToolDefinition` 新增可选 `host` 字段（缺省仅本地主机可用）。
- **破坏性接口变化 2 — React 19 客户端运行时（`v0.2.3-alpha.2/react-19-client-runtime`）**：客户端由 React 18 升至 React 19（`^19.3.1` / `@types/react ~19.3`），不再支持 React 18。仓库当前声明 `react` `^18.3.1` 与 `@types/react` `~18.3.1`。
- **破坏性接口变化 3 — Client 包源码路径与动态插件（`v0.2.3-alpha.2/client-packages-dynamic-plugins`）**：`@deepseek-ai/dsh-client-ui-primitives` 源码由 `src/*` 迁至 `src/client/*`，破坏 `tests/support/primitives.ts` 导入路径；`ui-slots` 与 `ui-primitives` 推荐入口改为 `<包名>/client`（包根兼容保留）。`GlobalStandardProps` 新增 `useTheme`、`useMediaQuery`、`useMobile`、`useDocumentPortal`、`useDocumentViewport`。
- **破坏性接口变化 4 — Node.js 运行时门槛（`v0.2.3-alpha.1/node-24-22-3`）**：`0.3.0-rc.1` 要求 Node.js `^24.22.3 || >=26.13.1`；当前环境为 `v24.9.0`，`package.json` 的 `engines.node` 为 `>=24.9.0`。

用户决策：

- [D-001] Q: 目标版本是否确认升级到 npm `next` 标签指向的 `0.3.0-rc.1`？ -> A: 升级到 `0.3.0-rc.1`。
- [D-002] Q: 传递 peers 依赖的对齐规则应写入哪里、是否补充自动校验？ -> A: 写入宪章原则 I，并在 `pnpm-workspace.yaml` 与 `tests/dependency-versions.test.ts` 中落地校验。
- [D-003] Q: 若升级到 `0.3.0-rc.1`，如何处理破坏性接口与环境变化？ -> A: 授权同步适配 `src/`、测试、React 19 与 `engines.node`，并使用隔离的 Node 24.22+ 环境完成实机测试，最终自行合并收尾。

## Review Record

- 2026-12-13 | Decision: Approved | Scope: current full document | Open items: none | Risks: `0.3.0-rc.1` 工具根注册表与 React 19 变更需完整通过单元测试、产物测试与实机测试回归；本地系统 Node 为 `24.9.0`，实机测试需在隔离 Node `>=24.22.3` 环境中运行

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 升级 DSH 宿主及传递 peer 依赖 (Priority: P1)

维护者将插件的 `@deepseek-ai/dsh-*` 开发依赖与宿主关联的 cordis 系及其传递 peer 依赖同步升级到 `0.3.0-rc.1` 对应版本，使插件与宿主在运行时共享一致的包版本与实例。

**Why this priority**: 宿主与传递依赖版本错位会导致重复实例化或接口不兼容，版本对齐是升级任务的核心目标。

**Independent Test**: 核对 `package.json`、`pnpm-workspace.yaml` 与 `pnpm-lock.yaml` 中的 `@deepseek-ai/*` 版本，并运行 `pnpm install` 与 `pnpm full-check` 验证通过。

**Acceptance Scenarios**:

1. **Given** 仓库检出，**When** 更新 `package.json` 与 `pnpm-workspace.yaml` 并执行 `pnpm install`，**Then** 全部 `@deepseek-ai/dsh-*` 依赖锁定为 `0.3.0-rc.1`，cordis 系与传递 peer 依赖（包括 `cordis-plugin-include`、`cordis-plugin-group`、`cosmokit`、`schemastery` 及传递 `dsh-*` peers）解析到宿主对应版本且无多版本并存。
2. **Given** 已适配 `0.3.0-rc.1` 的工具根注册表、React 19 与 `engines.node` 变更，**When** 运行 `pnpm full-check`，**Then** 类型检查、lint、源码测试、构建与产物测试全部通过。

---

### User Story 2 - 沉淀传递 peer 依赖管理规范与校验 (Priority: P1)

维护者在宪章原则 I 中明确升级 DSH 依赖时必须核对并同步全部传递 peer 依赖（例如 `cordis-plugin-include`、`cordis-plugin-group`、`cosmokit`、`schemastery` 及传递 `dsh-*` peers），并在 `pnpm-workspace.yaml` 与 `tests/dependency-versions.test.ts` 中固化自动校验。

**Why this priority**: 防止后续升级遗漏传递 peer 依赖导致版本漂移或因 `minimumReleaseAge` 阻塞安装。

**Independent Test**: 检查 `.specify/memory/constitution.md` 原则 I、相关文档链接与 `tests/dependency-versions.test.ts`，确认传递 peer 依赖规则与自动校验一致且测试通过。

**Acceptance Scenarios**:

1. **Given** 更新后的 `.specify/memory/constitution.md`，**When** 查看原则 I，**Then** 明确规定升级 DSH 时须同步检查并对齐全部直接与传递 `@deepseek-ai/*` peer 依赖，并列入 `minimumReleaseAgeExclude`。
2. **Given** 更新后的 `tests/dependency-versions.test.ts`，**When** 执行 `pnpm check`，**Then** 测试校验 `package.json`、`pnpm-workspace.yaml` 与 `pnpm-lock.yaml` 中的直接及传递 `@deepseek-ai/*` 依赖版本一致性及豁免完整性。

---

### User Story 3 - 真实宿主实机测试与合并收尾 (Priority: P2)

在本地质量门禁通过后，维护者使用满足 `0.3.0-rc.1` 要求的 Node.js（`>=24.22.3`）隔离环境搭建 `0.3.0-rc.1` 真实 DSH 宿主，执行后端与浏览器端到端实机测试，并完成分支提交、PR、合并与 worktree 清理。

**Why this priority**: 实机测试验证插件在 `0.3.0-rc.1` 真实宿主中的装载、后端链路与 React 19 前端界面表现。

**Independent Test**: 按 `real-device-test` 流程运行后端与浏览器测试用例并检查结果全部通过。

**Acceptance Scenarios**:

1. **Given** `0.3.0-rc.1` 宿主环境已搭建并链接当前构建产物，**When** 运行后端与浏览器实机测试，**Then** 装载、工具调用、配置折叠与配置页交互用例全部通过。
2. **Given** 实机测试与 `pnpm full-check` 全部通过，**When** 执行收尾流程，**Then** 变更合入 `main` 并清理临时环境与 worktree。

### Edge Cases

- `pnpm-lock.yaml` 中出现某个 `@deepseek-ai/*` 包（例如 `@deepseek-ai/cosmokit`、`@deepseek-ai/cordis-plugin-include`、`@deepseek-ai/cordis-plugin-group`）的旧版本残留或未列入 `minimumReleaseAgeExclude` 时，由 `dependency-versions.test.ts` 及时拦截。
- `ctx.tools.get()` 在 PTC 根注册表下仅暴露 `run_code`，且在无根注册表时抛 `TOOL_REGISTRY_UNAVAILABLE`，需保证本插件在 Native 与 PTC 模式下均可正确判断工具可见性并支持从程序内调用 `skill_search`。
- 本地系统 Node 为 `v24.9.0`，运行 `0.3.0-rc.1` 宿主与实机测试脚本时需通过隔离的 Node `>=24.22.3` 运行时执行，不改动系统全局 Node 安装。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `package.json` 中的全部 `@deepseek-ai/dsh-*` 依赖 MUST 升级并锁定到 `0.3.0-rc.1`，`react` / `react-dom` 升级到 `^19.3.1`，`@types/react` / `@types/react-dom` 升级到 `~19.3`，`engines.node` 升级到 `^24.22.3 || >=26.13.1`。
- **FR-002**: `package.json`、`pnpm-workspace.yaml` 与 `pnpm-lock.yaml` 中的 cordis 系及其传递 peer 依赖（包括 `@deepseek-ai/cordis`、`@deepseek-ai/cordis-plugin-loader`、`@deepseek-ai/cordis-plugin-include`、`@deepseek-ai/cordis-plugin-group`、`@deepseek-ai/cosmokit`、`@deepseek-ai/schemastery` 及传递 `@deepseek-ai/dsh-*` peers）MUST 与 `@deepseek-ai/dsh@0.3.0-rc.1` 对齐，且无重复旧版本实例。
- **FR-003**: `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` MUST 同步更新为覆盖直接与传递 `@deepseek-ai/*` 包的目标版本条目。
- **FR-004**: `.specify/memory/constitution.md` 原则 I MUST 补充升级 DSH 依赖时同步核对传递 peer 依赖并写入豁免清单的硬约束，相关文档链接引用且不复述；`tests/dependency-versions.test.ts` MUST 落地对应校验。
- **FR-005**: 源码 `src/` MUST 适配 `0.3.0-rc.1` 破坏性接口变化，包括 `tool-registry-roots` 下的工具可见性与 `ToolDefinition.host` 声明、React 19 客户端类型以及 `<包名>/client` 推荐导入。
- **FR-006**: 测试基础设施（包括 `tests/support/primitives.ts` 与相关测试）MUST 适配 `0.3.0-rc.1` 包路径与 React 19 / Slot props 变化，并补充覆盖新行为的单元测试。
- **FR-007**: 升级与适配后 MUST 通过 `pnpm install`、`pnpm format` 与 `pnpm full-check`。
- **FR-008**: 升级后 MUST 使用满足 `>=24.22.3` 的隔离 Node 运行时在 `0.3.0-rc.1` 真实 DSH 宿主上执行实机测试，覆盖插件装载、后端对话链路与前端配置界面。
- **FR-009**: 全部验证通过后 MUST 按流程完成 CHANGELOG 更新、PR 创建、合并及 worktree 与临时环境清理。

### Key Entities

- **宿主依赖清单**：`package.json` 中声明的 `@deepseek-ai/dsh-*`、cordis 系、React 19 与 `engines.node`。
- **传递 peer 与豁免清单**：`pnpm-lock.yaml` 解析出的全部 `@deepseek-ai/*` 依赖及 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 条目。
- **宪章原则 I**：`.specify/memory/constitution.md` 中关于宿主及传递依赖版本对齐的不可协商规则。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `pnpm install` 成功解析并锁定 `0.3.0-rc.1` 及全部 cordis / cosmokit / schemastery / dsh-* 传递依赖，lockfile 中无同一 `@deepseek-ai/*` 包的多版本残留。
- **SC-002**: `.specify/memory/constitution.md` 原则 I 已修订并包含传递 peer 依赖约束，`tests/dependency-versions.test.ts` 校验全部通过。
- **SC-003**: `pnpm format && pnpm full-check` 零失败。
- **SC-004**: 在 `0.3.0-rc.1` 真实 DSH 宿主（隔离 Node `>=24.22.3`）上的后端与浏览器实机测试全部通过。
- **SC-005**: PR 合入 `main` 分支，且 `worktrees/030-upgrade-dsh-deps`、隔离 Node 临时环境与测试 profile 清理完成。

## Assumptions

- `0.3.0-rc.1` 的 `real-device-test` 使用隔离下载的 Node `24.22.3+` 二进制执行，不改动宿主机全局 Node 安装。
- `tests/` 与 `src/` 之外的文档更新遵循宪章原则 III 单一归属规则。
