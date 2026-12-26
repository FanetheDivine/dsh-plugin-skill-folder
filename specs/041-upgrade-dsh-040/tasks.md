# Tasks: 升级并适配 DSH 0.4.0-alpha.2

**Input**: Design documents from `specs/041-upgrade-dsh-040/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Phase 1: Setup

**Purpose**: 核对当前基线并确认隔离构建工具链可用

- [X] T001 确认基线测试与构筑现状并通过 `package.json` 核对目标包版本清单

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 在更新源码前准备测试桩对 `workingDirectory.host` 与 `execHostPolicy` 的扩展能力

- [X] T002 扩展测试上下文桩以支持可选 `workingDirectory.host` 与 `execHostPolicy.canSwitchHosts` 注入（`tests/support/plugin-ctx.ts`）

**Checkpoint**: 基础测试桩就绪，可推进各 User Story 实施

---

## Phase 3: User Story 1 - 依赖版本与构建平台模块对齐 DSH 0.4.0-alpha.2 (Priority: P1) 🎯 MVP

**Goal**: 将宿主依赖、锁文件、`minimumReleaseAgeExclude` 与浏览器构建 `PLATFORM_MODULES` 全面对齐 `@deepseek-ai/dsh@0.4.0-alpha.2`

**Independent Test**: 运行 `pnpm install`、`pnpm test:code` 与 `pnpm build`，验证 `tests/dependency-versions.test.ts` 与 `tests/package-pack.test.ts` 全通

### Tests for User Story 1

- [X] T003 [US1] 核验升级后的 `@deepseek-ai/*` 锁文件单一版本、最小发布时间排除与打包产物清单（`tests/dependency-versions.test.ts`、`tests/package-pack.test.ts`）

### Implementation for User Story 1

- [X] T004 [P] [US1] 更新 `devDependencies` 中全部 `@deepseek-ai/dsh-*` 至 `0.4.0-alpha.2` 并对齐 `cordis` 系列依赖（`package.json`）
- [X] T005 [P] [US1] 对齐浏览器外部化平台模块表 `PLATFORM_MODULES` 至 `dsh-v0.4.0-alpha.2` 清单（`tsdown.config.ts`）
- [X] T006 [US1] 更新 `minimumReleaseAgeExclude` 并执行 `pnpm install` 重建单一版本锁文件（`pnpm-workspace.yaml`、`pnpm-lock.yaml`）
- [X] T007 [US1] 验证升级后 `tests/support/primitives.ts` 路径解析与 `tsc --noEmit` 通过（`tests/support/primitives.ts`、`src/types.ts`）

**Checkpoint**: 全部 `0.4.0-alpha.2` 类型检查与打包产物生成通过

---

## Phase 4: User Story 2 - 兼容非本地执行主机的技能快照、目录折叠与搜索 (Priority: P1)

**Goal**: 适配非本地执行主机的 `workingDirectory.host`、`execHostPolicy.canSwitchHosts`、`hostIsOnlyMachine` 与 `SkillSummary.resourceBase` 过滤规则

**Independent Test**: 在纯 Node 环境下运行 `tests/skills.test.ts` 与 `tests/plugin.test.ts`，覆盖本地、可切换主机、仅执行主机及跨主机同名路径边界

### Tests for User Story 2

- [X] T008 [P] [US2] 编写 `isUsableOnHost` 与跨主机 `isGlobalSummary` 边界单测（`tests/skills.test.ts`）
- [X] T009 [P] [US2] 编写 `agent/pre-step` 与 `skill_search` 在非本地执行主机与缺省回退路径的集成单测（`tests/plugin.test.ts`）

### Implementation for User Story 2

- [X] T010 [US2] 在技能模型模块定义 `SkillResourceBase`（`SkillResourceBase.kind`、`SkillResourceBase.path`、`SkillResourceBase.host`、`SkillResourceBase.url`、`SkillResourceBase.description`）与 `SkillLookupContext`（`SkillLookupContext.cwd`、`SkillLookupContext.host`、`SkillLookupContext.hostIsOnlyMachine`、`SkillLookupContext.scope`、`SkillLookupContext.signal`），并实现 `isUsableOnHost` 与跨主机 `isGlobalSummary`（见 `specs/041-upgrade-dsh-040/data-model.md`，`src/skills.ts`）
- [X] T011 [US2] 在插件入口实现 `resolveSkillLookup` 并更新 `readSkills` 与 `agent/pre-step` 透传 `SkillLookupContext.cwd`、`SkillLookupContext.host`、`SkillLookupContext.hostIsOnlyMachine`、`SkillLookupContext.scope`、`SkillLookupContext.signal` 并按 `isUsableOnHost` 过滤（见 `specs/041-upgrade-dsh-040/data-model.md`，`src/index.ts`）

**Checkpoint**: 非本地执行主机适配完成，`pnpm check` 全绿

---

## Phase 5: User Story 3 - 隔离实机端到端验证通过 (Priority: P2)

**Goal**: 修复实机脚本搜索输出断言并在隔离 `@deepseek-ai/dsh@0.4.0-alpha.2` 上跑通后端与浏览器全量用例

**Independent Test**: 在隔离 `DSH_HOME` 与独立测试工作区运行 `run-test.mjs`（A1, B0–B9）与 `browser-test.mjs`（C1–C8）并清理临时目录

### Implementation & Verification for User Story 3

- [X] T012 [US3] 对齐 `run-test.mjs` 的 B2 与 B3 用例断言至当前 `SearchToolOutput` 结构（`.dsh/skills/real-device-test/scripts/run-test.mjs`）
- [X] T013 [US3] 在隔离 `@deepseek-ai/dsh@0.4.0-alpha.2` 环境搭建测试运行时并执行后端实机用例 A1、B0–B9（`.dsh/skills/real-device-test/scripts/setup-env.sh`、`.dsh/skills/real-device-test/scripts/run-test.mjs`）
- [X] T014 [US3] 启动隔离 GUI 执行浏览器用例 C1–C8 并用 `--clean` 停止清理（`.dsh/skills/real-device-test/scripts/gui-up.sh`、`.dsh/skills/real-device-test/scripts/browser-test.mjs`、`.dsh/skills/real-device-test/scripts/gui-down.sh`）

**Checkpoint**: 隔离实机后端与前端全部用例通过，控制台报错数为 0

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: 同步文档、变更记录并完成交付门禁审查

- [ ] T015 [P] 同步执行主机适配与平台模块表说明（`docs/how-it-works.md`）
- [ ] T016 [P] 补充本次升级与兼容修复记录（`CHANGELOG.md`）
- [ ] T017 审查全部新增测试与脚本合规性并执行最终门禁 `pnpm format && pnpm run full-check`（`package.json`、`tests/`）

## Dependencies & Execution Order

- **Phase 1 -> Phase 2**: 顺序完成基线核对与测试桩扩展。
- **Phase 3 (US1)** 依赖 Phase 2 完成后推进；T004 与 T005 可并行，T006 依赖 T004，T007 与 T003 依赖 T006。
- **Phase 4 (US2)** 依赖 Phase 3 完成类型升级后执行；T008 与 T009 先于 T010、T011 编写测试，T010 先于 T011。
- **Phase 5 (US3)** 依赖 Phase 3 与 Phase 4 全部完成并通过构建后执行；T012 先于 T013，T013 先于 T014。
- **Phase 6 (Polish)** 在 Phase 5 验证通过后收尾，T015 与 T016 可并行，T017 最终执行并验证构建与打包产物。
