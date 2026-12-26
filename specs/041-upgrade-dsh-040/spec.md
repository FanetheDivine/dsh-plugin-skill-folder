# Feature Specification: 升级并适配 DSH 0.4.0-alpha.2

**Feature Branch**: `feat/041-upgrade-dsh-040`

**Created**: 2026-12-26

**Status**: Draft

**Input**: User description: "升级本插件到最新 DSH（0.4.0-alpha.2），自行推进：修复兼容问题、做实机测试保证功能正常，合并 PR，然后 release。"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 依赖版本与构建平台模块对齐 DSH 0.4.0-alpha.2 (Priority: P1)

作为插件维护者，我希望插件的宿主依赖、锁文件、发布排除列表与浏览器构建外部化模块清单与 `@deepseek-ai/dsh@0.4.0-alpha.2` 完全对齐，以保证类型检查、构建产物和插件包清单在 `0.4.0-alpha.2` 宿主的启动与运行阶段一致。

**Why this priority**: 依赖与构建边界是类型检查、打包产物和隔离实机测试运行的前提条件。

**Independent Test**: 通过更新 `package.json`、`pnpm-workspace.yaml`、`pnpm-lock.yaml` 与 `tsdown.config.ts` 并运行 `pnpm run full-check` 独立验证。

**Acceptance Scenarios**:

1. **Given** 仓库依赖锁定目标版本为 `0.4.0-alpha.2`，**When** 执行依赖版本校验测试，**Then** `[Unit: Function I/O]` 全部 `@deepseek-ai/dsh-*` 直接依赖锁定为 `0.4.0-alpha.2`，`pnpm-lock.yaml` 中每个 `@deepseek-ai/*` 包仅解析为单一版本，且全部条目列入 `minimumReleaseAgeExclude`（无缺失、无残留）。
2. **Given** `tsdown.config.ts` 的 `PLATFORM_MODULES` 与 `0.4.0-alpha.2` `platform.ts` 对齐，**When** 执行 `pnpm build` 生成 `dist/client.js` 并在隔离 `dsh@0.4.0-alpha.2` GUI 中加载插件，**Then** `[Real-Device: DSH]` 插件在已安装列表激活，浏览器控制台与页面报错为 0。

---

### User Story 2 - 兼容非本地执行主机的技能快照、目录折叠与搜索 (Priority: P1)

作为在非本地执行主机（如远端主机或容器主机）使用会话的用户，我希望技能检索（`skill_search`）与目录折叠（`foldCatalog`）读取与当前会话执行主机一致的技能集合并正确过滤跨主机不可用的技能，使模型看到的技能目录与实际可通过 `skill` 工具加载的技能一致。

**Why this priority**: 在非本地执行主机模式下，若忽略执行主机上下文会导致检索和目录折叠与宿主 `tool-skill` 不一致。

**Independent Test**: 通过构造带 `workingDirectory.host`、`execHostPolicy.canSwitchHosts` 与 `resourceBase` 的单元上下文测试 `readSkills`、`agent/pre-step`、`isGlobalSummary` 与过滤逻辑即可独立验证。

**Acceptance Scenarios**:

1. **Given** 会话绑定了非本地执行主机 `{ id, cwd }` 且 `execHostPolicy.canSwitchHosts(session)` 返回 `false`（`hostIsOnlyMachine = true`），**When** 触发 `agent/pre-step` 目录折叠或调用 `skill_search`，**Then** `[Unit: Function I/O]` 插件向 `skills.snapshot` 传入 `cwd: host.cwd`、`host: host.id`、`hostIsOnlyMachine: true`、`scope: agent`，并按 `resourceBase` 过滤出无 `resourceBase`、`kind: 'url'` 或 `kind: 'directory' && host === host.id` 的技能参与折叠与检索。
2. **Given** 会话绑定了非本地执行主机 `{ id, cwd }` 且 `execHostPolicy.canSwitchHosts(session)` 返回 `true` 或服务缺席，**When** 触发目录折叠或调用 `skill_search`，**Then** `[Unit: Function I/O]` 插件向 `skills.snapshot` 传入 `cwd: host.cwd`、`host: host.id`、`hostIsOnlyMachine: false`、`scope: agent`，保留全部可用技能参与折叠与检索。
3. **Given** 会话运行在本地主机（`workingDirectory.host(session)` 返回 `undefined` 或方法不存在），**When** 触发目录折叠或调用 `skill_search`，**Then** `[Unit: Function I/O]` 插件调用 `workingDirectory.ensure(agent, signal)` 获取 `cwd` 并调用 `skills.snapshot({ cwd, scope: agent, signal })`，行为与本地模式一致。
4. **Given** 远端执行主机的项目目录位于其主目录下，且存在与本地全局技能同名的 `project-*` 技能条目，**When** 调用 `isGlobalSummary` 判定是否折叠，**Then** `[Unit: Function I/O]` 同路径比较同时核对 `resourceBase.host`，不同主机的同名同路径项目技能不会被误判为本地全局技能。

---

### User Story 3 - 隔离实机端到端验证通过 (Priority: P2)

作为插件维护者，我希望在完全隔离的 `dsh@0.4.0-alpha.2` 真实宿主环境下运行完整的后端对话链路与浏览器 UI 交互测试，验证插件升级后全部既有功能与页面交互正常。

**Why this priority**: 实机测试是确认插件在真实 `0.4.0-alpha.2` 宿主进程、HTTP 路由与浏览器前端正常工作的必要验收门禁。

**Independent Test**: 使用隔离脚本安装 `@deepseek-ai/dsh@0.4.0-alpha.2` 并依次运行 `run-test.mjs` 与 `browser-test.mjs`。

**Acceptance Scenarios**:

1. **Given** 隔离 `dsh@0.4.0-alpha.2` 宿主已挂载本地构建产物并启动 mock 模型，**When** 执行后端实机用例 A1 与 B0–B9，**Then** `[Real-Device: DSH]` 所有断言通过，退出码为 0。
2. **Given** 隔离 `dsh@0.4.0-alpha.2` GUI 已启动，**When** 执行浏览器端到端用例 C1–C8，**Then** `[Real-Device: DSH]` 插件卡片、配置页、文件夹创建、移动菜单、搜索选项均正常，控制台与页面报错为 0。

### Edge Cases

- `workingDirectory.host` 方法在简化测试桩或低版本兼容对象上缺席时，插件安全回退至 `workingDirectory.ensure(agent, signal)`。
- `agent.session` 为 `undefined` 时，插件跳过 `host` 查询并回退至 `workingDirectory.ensure(agent, signal)`。
- `execHostPolicy` 服务未装载时，`hostIsOnlyMachine` 取 `false`，不因缺少可选服务而抛出异常。
- 技能目录中已归入文件夹的技能若在仅执行主机模式下被 `usable` 过滤掉，折叠逻辑不得展示空文件夹或计入折叠数量。
- `run-test.mjs` 中的 `skill_search` 输出校验遵循当前精简输出结构 `{ results: [{ name, description }], more, complete }`。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `package.json` 的 `devDependencies` 中全部 `@deepseek-ai/dsh-*` 包 MUST 锁定为 `0.4.0-alpha.2`，`cordis` 生态包 MUST 与 `@deepseek-ai/dsh@0.4.0-alpha.2` 依赖链一致。
- **FR-002**: `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` MUST 覆盖 `pnpm-lock.yaml` 中的全部 `@deepseek-ai/*` 包版本且无过期残留条目。
- **FR-003**: `tsdown.config.ts` 的 `PLATFORM_MODULES` MUST 与 `dsh-v0.4.0-alpha.2` 的 `packages/client/web/src/platform.ts` 保持一致。
- **FR-004**: `readSkills` 与 `agent/pre-step` MUST 通过 `workingDirectory.host?.(agent.session)` 与 `execHostPolicy?.canSwitchHosts(agent.session)` 解析执行主机上下文并传入 `skills.snapshot`。
- **FR-005**: 当处于非本地执行主机且 `hostIsOnlyMachine === true` 时，`readSkills` 与 `agent/pre-step` MUST 过滤掉非当前主机的本地目录技能，仅保留无 `resourceBase`、`kind === 'url'` 或 `kind === 'directory' && host === lookup.host` 的技能。
- **FR-006**: `isGlobalSummary` 在比对 `project-*` 来源技能与全局技能路径时 MUST 同时比对目录所属主机（`resourceBase.host`）。
- **FR-007**: `readGlobalSnapshot`（供 `GET /api/skill-folder/skills` 与自动分组使用）MUST 继续在不传 `cwd` 与 `host` 的情况下读取全局可调用技能。
- **FR-008**: 隔离实机测试脚本 `run-test.mjs` MUST 对齐当前 `skill_search` 输出契约并全部通过。
- **FR-009**: 技术文档与 `CHANGELOG.md` MUST 同步更新以反映 `0.4.0-alpha.2` 执行主机适配与平台模块表边界。

### Key Entities

- **SkillLookupContext**: 描述当前会话技能发现的目标环境，包含 `cwd`、可选 `host` 标识、`hostIsOnlyMachine` 标记与 `scope`。
- **SkillResourceBase**: 技能摘要中的资源基准位置，包含 `directory`（带路径与可选 `host`）、`url` 与 `opaque` 三种形式。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `pnpm format && pnpm run full-check` 退出码为 0，全部单元测试、依赖版本校验与打包回归测试通过。
- **SC-002**: 隔离实机后端测试（A1、B0–B9）与浏览器测试（C1–C8）在 `@deepseek-ai/dsh@0.4.0-alpha.2` 上全部通过，控制台报错数与页面报错数均为 0。
- **SC-003**: 代码变更经 PR 合入 `main`，并按发布流程完成新版本发布。

## Assumptions

- 不新增 `engines.dsh` 或 `@deepseek-ai/dsh-*` 的 `peerDependencies` 硬下界约束，保持无额外安装阻塞并继续由 `devDependencies` 与 `tests/dependency-versions.test.ts` 管理宿主版本对齐。
- 实机测试环境默认使用本地主机模式运行 `standard` preset，非本地执行主机过滤逻辑由单元测试覆盖核心函数与接线边界。
- PR 合并与 release 由当前仓库已配置的 GitHub CI 与 npm Trusted Publishing 流水线完成。
