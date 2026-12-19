# Feature Specification: 迁移模板测试优化、四重隔离实机脚本、轮询脚本与宪章 v3.0.0

**Feature Branch**: `refactor/034-tests-scripts-constitution`

**Created**: 2026-12-20

**Status**: Approved

**Input**: User description: "将插件模板 D:\Git\self\dsh-plugin-template 的优化（commit 3658e9f：模板测试优化、隔离实机测试脚本、轮询脚本与宪章 v3.0.0）迁移到本项目，并照此优化项目自身的测试、宪章与脚本等。过往的 spec 不用管；本次任务暂时沿用旧 spec 流程。自行推进到合并 PR（实现、验证、提 PR 并合并）。"

## Open Decisions

无未决项。全部 scope 与技术边界已由用户指令、仓库现状探索及模板 commit `3658e9f` 确定。

## Clarifications

### Session 2026-12-20

- [D-001] Q: 如何处理 `tests/client.test.ts` 中与纯逻辑混杂的前端渲染及 `makeClientCtx` 用例? -> A: 删除 `tests/client.test.ts` 与 `tests/helpers.ts` 中的 `makeClientCtx`、`makeMessage`、`textBlock`；将 `src/client/folder-page.tsx` 与 `src/client/skill-chip.tsx` 中的纯逻辑函数抽离至纯 TypeScript 模块 `src/client/folder-view.ts`（并在原文件保持再导出），连同 `src/client/api.ts` 在纯 Node 环境下由 `tests/client-logic.test.ts` 验证输入输出与边界；前端入口装载、槽位渲染与交互全部交由四重隔离实机测试验证。
- [D-002] Q: 本项目的 `tests/rdt-scripts.test.ts` 是否保留? -> A: 删除。该测试以源码字符串断言检查 `.dsh/skills/real-device-test/scripts/*` 与文档文本，违反宪章 v3.0.0 原则 II「禁止测试仓库或工作流 shell 脚本与静态文案」。
- [D-003] Q: 如何确保四重隔离实机测试在空临时 `DSH_HOME` 下仍有可用全局技能供 `B2`–`B9` 与 `C5`–`C7` 验证? -> A: `setup-env.sh` 在隔离 `$DSH_HOME/skills` 下预置示例全局技能（`rdt-alpha`、`rdt-beta`）作为保底，同时兼容宿主内置或用户目录发现的全局技能。
- [D-004] Q: Spec Kit 流程文件（`.dsh/skills/speckit-*`）如何同步? -> A: 本次暂时沿用旧 spec 流程，仅同步 `.specify/templates/tasks-template.md`、`.dsh/skills/speckit-tasks/SKILL.md`、`.dsh/skills/speckit-worktree-finish/SKILL.md` 中与测试门禁及轮询脚本相关的条款，保留现有 `Review gate`、`Open Decisions` 与 `issues.md` 机制。

## Review Record

- 2026-12-20 | Decision: Approved | Scope: current full document | Open items: none | Risks: none（用户明确指令参照模板 commit `3658e9f` 迁移优化并自主推进至 PR 合并）

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 重构测试套件为纯函数边界单测与单一事实源发布防线 (Priority: P1)

项目维护者运行 `pnpm test:code` 与 `pnpm run full-check` 时，单元测试只验证插件自身前后端纯逻辑函数的输入输出与边界条件，最小发布防线从单一事实源动态派生全量构建产物并回归进出包清单，测试执行迅速且零宿主机环境假设。

**Why this priority**: 当前测试套件包含 shell 脚本测试、静态元数据/文案测试、前端静态 HTML 渲染测试与产物字符串断言，与宪章 v3.0.0 原则 II 冲突，且产物清单存在多处硬编码。

**Independent Test**: 运行 `pnpm format && pnpm run full-check`，验证低价值与伪渲染测试已清理，保留及新增的纯逻辑单测覆盖正常路径与边界条件，`test:dist` 从单一事实源校验全量产物与 tarball 进出包边界。

**Acceptance Scenarios**:

1. **Given** 非插件脚本、静态元数据、前端伪渲染、脚本源码字符串及客户端产物模拟测试（`tests/gui-up.test.ts`、`tests/sync-main.test.ts`、`tests/worktree-extension.test.ts`、`tests/release-archive.test.mjs`、`tests/metadata.test.ts`、`tests/client-bundle.test.ts`、`tests/client.test.ts`、`tests/rdt-scripts.test.ts`），**When** 完成清理，**Then** 这些文件及 `tests/helpers.ts` 中的 `makeClientCtx`、`makeMessage`、`textBlock` 全部移出测试套件。 `[Unit: Function I/O]`
2. **Given** 插件前后端纯逻辑与测试支持函数（`src/utils.ts`、`src/routes.ts`、`src/index.ts`、`src/client/api.ts`、`src/client/folder-form.ts`、`src/client/folder-view.ts`、`tests/support/dist-freshness.ts`、`tests/support/pack-report.ts`），**When** 传入典型输入、空值、非法值、极值与异常分支，**Then** 单元测试在纯 Node 下确定性验证输出、状态转换与错误处理，`vitest.config.ts` 启用 `clearMocks` 与 `restoreMocks`，`tests/support/primitives.ts` 仅导出 `SettingsFormModel` 及表单类型。 `[Unit: Function I/O]`
3. **Given** 构建产物与依赖版本校验（`tsdown.config.ts`、`tests/support/dist-freshness.ts`、`tests/package-pack.test.ts`、`tests/dependency-versions.test.ts`），**When** 运行 `pnpm run full-check`，**Then** `dist-freshness.ts` 与 `package-pack.test.ts` 从 `tsdown.config.ts`（`HOST_ENTRIES`、`CLIENT_BUNDLE_FILES`）和 `package.json` `exports` 自动派生全量产物并校验 tarball 进出包边界（含排除 `.specify/`、`.dsh/`、`specs/`），移除 `dist/client.js` 源码字符串断言；`dependency-versions.test.ts` 使用 `yaml` 解析 `pnpm-workspace.yaml` 与 `pnpm-lock.yaml` 并校验依赖锁定与可选 `peerDependencies` 下界。 `[Unit: Function I/O]`

---

### User Story 2 - 落地克制输出轮询脚本并修复发版脚本顺序 (Priority: P1)

开发者与 Agent 执行 `/speckit-worktree-finish` 等待 PR 检查与合并或执行 `/release` 跟踪 CI 运行时，轮询脚本输出克制且信息完整，等待期零重复刷屏；执行 `pnpm run release` 时先完成格式化与 `full-check` 再递增版本号。

**Why this priority**: `gh pr checks --watch`、`gh run watch` 与内联循环在非 TTY 后台任务中周期刷屏，`package.json` 的 `release` 脚本先 `check` 后 `format` 且未执行 `full-check`。

**Independent Test**: 在非 TTY 管道下以模拟 `WORKTREE_GH` 桩脚本验证 `.specify/scripts/wait-pr-checks.sh`、`wait-pr-merge.sh`、`wait-ci-run.sh` 的启动输出、状态变化单行输出、未变化零输出、瞬时错误重试与退出码；核对 `package.json` `release` 脚本顺序。

**Acceptance Scenarios**:

1. **Given** 等待 CI 检查的 PR，**When** 在非 TTY 环境运行 `.specify/scripts/wait-pr-checks.sh "<PR>"`，**Then** 启动输出 1 行等待提示，无检查初始窗口输出 1 次等待注册提示，仅在检查签名变化时输出 1 行摘要，重复等待周期输出 0 行，全部通过输出最终摘要退出 0，任一失败立即快速失败退出 1。
2. **Given** 等待合并或评审反馈的 PR，**When** 运行 `.specify/scripts/wait-pr-merge.sh "<PR>"`，**Then** stderr 仅在启动与状态变化时输出单行，stdout 仅输出终态令牌 `MERGED`、`CLOSED <mergedAt>`、`CONFLICTING` 或 `FEEDBACK` 并退出 0。
3. **Given** 运行中的 GitHub Actions workflow run，**When** 运行 `.specify/scripts/wait-ci-run.sh "<run-id>"`，**Then** 启动、状态变化与终态各输出 1 行简洁信息，成功类结论退出 0，失败退出 1。
4. **Given** `package.json` 的 `release` 脚本，**When** 执行 `pnpm run release`，**Then** 按顺序执行 `pnpm format && pnpm run full-check && npm version patch && node scripts/release-archive.mjs && git push && git push --tags`。

---

### User Story 3 - 重构实机测试脚本为四重隔离并保持业务用例完整 (Priority: P1)

维护者在真实 DSH 宿主上执行 `.dsh/skills/real-device-test/` 端到端验证技能文件夹插件（`B0`–`B9` 后端用例与 `C1`–`C8` 浏览器用例）时，全程与本机 `~/.dsh` 及项目仓库/worktree 严格隔离，跨平台精准追踪并停止测试 GUI 进程。

**Why this priority**: 现有实机脚本读写 `~/.dsh`、回退全局 `dsh`、将仓库目录作为工作区、依赖 Windows `netstat` 且缺少进程停止脚本，`run-test.mjs` 的 `catch` 块遗漏句柄清理。

**Independent Test**: 按 `.dsh/skills/real-device-test/SKILL.md` 执行 `setup-env.sh --export`、`run-test.mjs`、`gui-up.sh`、`browser-test.mjs`、`gui-down.sh`，验证四项隔离不变量强制生效、`B0`–`B9` 与 `C1`–`C8`（含控制台 0 error）全部通过且无残留 GUI 进程。

**Acceptance Scenarios**:

1. **Given** 运行 `.dsh/skills/real-device-test/scripts/setup-env.sh`，**When** 初始化实机环境，**Then** 自动解析 `package.json` 锁定的 `@deepseek-ai/dsh-*` 确切版本并在隔离缓存目录安装同版本 `@deepseek-ai/dsh`，创建独立 `DSH_HOME`、独立 web profile、预置隔离全局技能与样本 `test-workspace`，硬校验拒绝任何与 `~/.dsh`、当前仓库或主仓库重叠的路径，支持 `--export` 导出隔离环境变量并将冗长安装日志写入隔离日志文件。 `[Real-Device: DSH]`
2. **Given** 隔离环境已就绪，**When** 运行 `run-test.mjs`，**Then** 强制校验 `RDT_DSH_PKG`、`RDT_WORKSPACE`、`DSH_HOME`、`RDT_REPO` 与路径隔离不变量，使用 `RDT_WORKSPACE` 创建挂 `standard` preset 的会话，跑通 `A1` 与 `B0`–`B9` 用例，并在 `catch` 分支安全清理会话句柄后退出。 `[Real-Device: DSH]`
3. **Given** 隔离环境已就绪，**When** 运行 `gui-up.sh`、`browser-test.mjs` 与 `gui-down.sh`，**Then** `gui-up.sh` 校验隔离路径并直接通过 Node `spawn` 启动隔离 `dsh` CLI 入口记录精确 OS PID 到 `gui.pid`、跨平台检测端口、剥离 ANSI 提取 URL/token 并失败自动清理；`browser-test.mjs` 跑通 `C1`–`C7` 交互用例并增加 `C8` 控制台与页面零报错断言；`gui-down.sh` 按 `gui.pid` 精确停止进程树并删除 `gui.pid`。 `[Real-Device: DSH]`

---

### User Story 4 - 升级宪章至 v3.0.0 并同步模板、技能与文档 (Priority: P2)

维护者与 Agent 执行 Spec Kit 流程与日常开发时，项目宪章 v3.0.0、Spec 模板、技能与开发者文档形成单一归属且口径一致的治理体系。

**Why this priority**: 现行宪章 v2.2.0 与旧版 `tasks-template.md`、`speckit-*`、`release`、`docs/` 存在测试原则冲突、门禁命令不一致及已删测试路径引用。

**Independent Test**: 逐文件核查 `.specify/constitution.md`、`.specify/templates/tasks-template.md`、`.dsh/skills/`、`docs/development.md`、`docs/i18n.md`、`docs/known-risks.md`、`CHANGELOG.md`，确认符合宪章原则 III 单一归属与 `AGENTS.md` 写作规范且零失效引用。

**Acceptance Scenarios**:

1. **Given** `.specify/constitution.md`，**When** 升级至 v3.0.0，**Then** 原则 II 重构为五项测试原则，原则 IV 明确日常验证为 `pnpm format && pnpm check`、交付门禁为 `pnpm format && pnpm run full-check`，新增原则 VII「脚本输出克制」，Governance 增加「Spec 阶段门禁」对照表，并按 `AGENTS.md` 写作规范撰写。
2. **Given** `.specify/templates/tasks-template.md`、`.dsh/skills/speckit-tasks/SKILL.md`、`.dsh/skills/speckit-worktree-finish/SKILL.md` 与 `.dsh/skills/release/SKILL.md`，**When** 完成同步，**Then** 清除 `Tests are OPTIONAL` 冲突表述，交付门禁统一为 `pnpm format && pnpm run full-check`，等待脚本改调 `.specify/scripts/wait-*.sh`，保留当前项目适用的旧 spec 审查门禁机制。
3. **Given** `docs/development.md`、`docs/i18n.md`、`docs/known-risks.md`、`.dsh/skills/real-device-test/SKILL.md` 与 `references/`，**When** 完成同步，**Then** 移除所有已删除测试文件与 `~/.dsh-local` 的失效引用，修正模板遗留包名引用，并更新测试分层、命令、脚本清单与文件地图。

---

### Edge Cases

- 当仓库处于嵌套 git worktree（`worktrees/<NNN>-<name>`）中运行 `setup-env.sh` 与 `register-workspace.mjs` 时，重叠校验同时覆盖当前 worktree 与主仓库根目录。
- 当 `gui-up.sh` 启动隔离 GUI 失败或超时时，自动调用 `gui-down.sh` 回收已创建的后台进程。
- 当 `wait-*.sh` 轮询期间发生瞬时 `gh` 网络或解析错误时，容忍至多 `maxErrors - 1` 次并在恢复后归零，达到 `maxErrors` 时报错退出 1。
- 当隔离测试运行在全新机器（用户目录下无全局技能）时，`$DSH_HOME/skills` 下预置的隔离示例技能使 `B2`、`B3`、`B6`、`B8`、`B9`、`C5`–`C7` 仍能确定性通过。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 测试套件 MUST 移除 `tests/gui-up.test.ts`、`tests/sync-main.test.ts`、`tests/worktree-extension.test.ts`、`tests/release-archive.test.mjs`、`tests/metadata.test.ts`、`tests/client-bundle.test.ts`、`tests/client.test.ts` 与 `tests/rdt-scripts.test.ts`。
- **FR-002**: `tests/helpers.ts` MUST 移除 `makeClientCtx`、`makeMessage`、`textBlock` 及客户端模拟类型，仅保留最小后端 `makeCtx`（支持真实 `on`/`effect` 注销与逆序 `_dispose`）、`volatile` 与 `makeConfigFormScope`；`tests/support/primitives.ts` 仅保留 `SettingsFormModel` 及表单类型导出。
- **FR-003**: 前端纯逻辑函数（`filterSkillNames`、`collapsedAfterRemoval`、`effectiveFolderCollapsed`、`allFoldersCollapsed`、`toggleAllFoldersCollapsed`、`UNGROUPED_ID`、`moveMenuEntries`、`moveTargetOf`、`moveSelectedId`）MUST 抽离至无 React/UI 依赖的 `src/client/folder-view.ts`（并在原组件保持再导出）；`tests/client-logic.test.ts`、`tests/folder-form.test.ts`、`tests/plugin.test.ts`、`tests/pack-report.test.ts`、`tests/dist-freshness.test.ts`、`vitest.config.ts` MUST 满足纯 Node 边界覆盖与 `clearMocks`/`restoreMocks` 约束。
- **FR-004**: `tsdown.config.ts` MUST 导出 `HOST_ENTRIES` 与 `CLIENT_BUNDLE_FILES`；`tests/support/dist-freshness.ts` 与 `tests/package-pack.test.ts` MUST 从 `tsdown.config.ts` 与 `package.json` `exports` 动态派生全量产物并校验 tarball 进出包边界，移除 `dist/client.js` 源码字符串断言。
- **FR-005**: `package.json` MUST 添加 `yaml` 开发依赖并将 `scripts.release` 更新为 `pnpm format && pnpm run full-check && npm version patch && node scripts/release-archive.mjs && git push && git push --tags`；`tests/dependency-versions.test.ts` MUST 使用 `yaml` 解析 `pnpm-workspace.yaml` 与 `pnpm-lock.yaml`，校验 `@deepseek-ai/dsh-*` 直接锁定版本、可选 `peerDependencies` 下界、锁文件单一版本解析与 `minimumReleaseAgeExclude` 完整性。
- **FR-006**: `.specify/scripts/` MUST 新增 `wait-pr-checks.sh`、`wait-pr-merge.sh` 与 `wait-ci-run.sh`，遵守启动提示、状态变化单行、未变化零输出、瞬时错误重试与终态摘要契约。
- **FR-007**: `.dsh/skills/real-device-test/scripts/` MUST 实施四重隔离：新增 `gui-down.sh`，重构 `setup-env.sh`（支持 `--export`、隔离同版本 `dsh`、独立 `DSH_HOME`/profile/workspace、预置隔离全局技能、克制日志输出）、`register-workspace.mjs`、`gui-up.sh`、`mock-provider.mjs`、`run-test.mjs`（修复 `catch` 句柄清理并保留 `B0`–`B9` 用例）与 `browser-test.mjs`（新增 `C8` 控制台零报错断言并保留 `C1`–`C7` 用例）。
- **FR-008**: `.specify/constitution.md` MUST 升级至 v3.0.0（原则 I 兼容可选 `peerDependencies`、原则 II 五项测试原则、原则 III 增补 README 规则、原则 IV `full-check` 交付门禁、新增原则 VII「脚本输出克制」、Governance 增补 Spec 阶段门禁表）。
- **FR-009**: `.specify/templates/tasks-template.md`、`.dsh/skills/speckit-tasks/SKILL.md`、`.dsh/skills/speckit-worktree-finish/SKILL.md`、`.dsh/skills/release/SKILL.md`、`.dsh/skills/real-device-test/SKILL.md`、`references/`、`docs/development.md`、`docs/i18n.md`、`docs/known-risks.md` 与 `CHANGELOG.md` MUST 同步更新。

### Key Entities

- **函数边界单元测试（`test:code`）**: 纯 Node 下确定性运行的前后端纯逻辑与依赖锁定测试。
- **最小发布防线（`test:dist`）**: 基于单一事实源的全量产物新鲜度与 `npm pack` 进出包回归校验。
- **克制输出轮询脚本（`.specify/scripts/wait-*.sh`）**: 无刷屏、支持错误重试的 PR 检查、PR 合并与 CI run 等待脚本。
- **四重隔离实机测试套件（`real-device-test`）**: 独立宿主缓存、独立 `DSH_HOME`、独立 profile 与非仓库 `test-workspace` 的端到端验证脚本集。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 非插件脚本测试、静态元数据/文案测试、`renderToStaticMarkup`、`makeClientCtx`、`rdt-scripts` 源码断言与 `dist/client.js` 字符串断言数量为 0。
- **SC-002**: `pnpm format && pnpm run full-check` 以退出码 0 通过，且全量产物清单 100% 由 `tsdown.config.ts` 与 `package.json` `exports` 派生。
- **SC-003**: 非 TTY 管道下运行 `wait-pr-checks.sh`、`wait-pr-merge.sh`、`wait-ci-run.sh` 零 `Refreshing ...` 刷屏，重复等待零输出，启动/状态变化/终态输出与退出码全部准确。
- **SC-004**: 四重隔离实机测试跑通 `A1`、`B0`–`B9` 与 `C1`–`C8`（控制台 0 error），`gui-down.sh` 停止后无残留测试进程，`~/.dsh` 与仓库工作区零污染。
- **SC-005**: 宪章 v3.0.0、模板、技能与文档零冲突、零失效引用。

## Assumptions

- 不升级当前锁定的 `@deepseek-ai/dsh-*` 版本（`0.3.0-rc.1`）。
- 单元测试保持纯 Node 环境，不引入 DOM 模拟依赖。
