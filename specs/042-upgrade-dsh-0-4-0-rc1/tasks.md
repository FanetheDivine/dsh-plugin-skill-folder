---

description: "Task list for DSH 0.4.0-rc.1 upgrade"
---

# Tasks: 升级 DSH 适配至 0.4.0-rc.1

**Input**: Design documents from `specs/042-upgrade-dsh-0-4-0-rc1/`

**Prerequisites**: `plan.md` (required), `spec.md` (required for user stories), `research.md`, `quickstart.md`

**Organization**: Tasks are grouped by phase and user story so each increment can be implemented, tested, and committed cleanly.

## Phase 1: Setup & Foundational

**Purpose**: 确认当前工作区基线与目标宿主包元信息

- [X] T001 核对 npm 上 `@deepseek-ai/dsh@0.4.0-rc.1` 的直接与传递 `@deepseek-ai/*` 依赖清单，记录到 `specs/042-upgrade-dsh-0-4-0-rc1/research.md`

**Checkpoint**: 目标版本与传递依赖版本基线已明确，可进入 User Story 实施。

---

## Phase 2: User Story 1 - 将插件依赖基线对齐到 DSH 0.4.0-rc.1 (Priority: P1) 🎯 MVP

**Goal**: 将 `package.json`、`pnpm-workspace.yaml` 与 `pnpm-lock.yaml` 全部同步到 `0.4.0-rc.1` 并通过依赖锁定与全量构建测试。

**Independent Test**: 运行 `pnpm install`、`tests/dependency-versions.test.ts` 与 `pnpm format && pnpm run full-check`，确认全部通过。

### Tests for User Story 1

- [ ] T002 [US1] 运行 `tests/dependency-versions.test.ts` 确认现有基线校验生效并记录升级前预期变更点，路径 `tests/dependency-versions.test.ts`

### Implementation for User Story 1

- [ ] T003 [P] [US1] 更新 `package.json` 中全部 `@deepseek-ai/dsh-*` 的 `devDependencies` 至 `"0.4.0-rc.1"`，并更新 `@deepseek-ai/cordis`（`~4.3.0`）、`@deepseek-ai/cordis-plugin-loader`（`~1.3.0`）与 `@deepseek-ai/schemastery`（`~3.21.0`），路径 `package.json`
- [ ] T004 [US1] 先行更新 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 以放行目标版本安装，执行 `pnpm install` 生成新 `pnpm-lock.yaml`，再按 `pnpm-lock.yaml` 实际解析结果精确清洗 `minimumReleaseAgeExclude` 并清除旧条目，路径 `pnpm-workspace.yaml`、`pnpm-lock.yaml`
- [ ] T005 [US1] 运行 `pnpm exec vitest run --project code tests/dependency-versions.test.ts` 验证全部 5 项版本不变量通过，路径 `tests/dependency-versions.test.ts`

**Checkpoint**: User Story 1 完成，依赖版本与锁文件已完全对齐 `0.4.0-rc.1`。

---

## Phase 3: User Story 2 - 验证兼容问题并核查新版本 API (Priority: P1)

**Goal**: 在 `0.4.0-rc.1` 真实类型定义下核查全仓兼容问题与新 API 适用性，修复任何编译或运行边界问题并同步测试。

**Independent Test**: 运行 `pnpm typecheck`、`pnpm lint`、`pnpm test:code` 与 `pnpm build`（含 `test:dist`），确认零报错并验证新版本 API 评估结论。

### Tests for User Story 2

- [ ] T006 [US2] 针对 `0.4.0-rc.1` 类型定义执行 `pnpm typecheck`、`pnpm lint` 与 `pnpm test:code`，确认函数边界单测与类型兼容性，路径 `tests/`

### Implementation for User Story 2

- [ ] T007 [US2] 核对已安装的 `node_modules/@deepseek-ai/*` 类型声明与导出，检查 `src/types.ts`、`src/index.ts`、`src/catalog.ts`、`src/search-tool.ts`、`src/routes.ts`、`src/client/index.ts` 与 `tsdown.config.ts` 的兼容与更优 API 可行性；若存在兼容问题或更优官方 API，则最小化调整对应源码并同步更新 `tests/` 与 `specs/042-upgrade-dsh-0-4-0-rc1/research.md`
- [ ] T008 [US2] 运行 `pnpm format && pnpm run full-check` 验证源码检查、全量打包与产物测试全部通过，路径 `package.json`

**Checkpoint**: User Story 2 完成，代码与构建产物在 `0.4.0-rc.1` 下零兼容错误。

---

## Phase 4: User Story 3 - 隔离实机端到端验证与文档发布同步 (Priority: P1)

**Goal**: 在四重隔离的 `@deepseek-ai/dsh@0.4.0-rc.1` 真实宿主完成后端与浏览器实机测试，清理隔离环境并更新 `CHANGELOG.md`。

**Independent Test**: 执行 `.dsh/skills/real-device-test` 全流程（A1、B0–B9、C1–C8）确认全部通过且控制台零报错，并检查 `CHANGELOG.md` 与 `pnpm run full-check`。

### Real-Device Tests for User Story 3

- [ ] T009 [US3] 执行 `.dsh/skills/real-device-test/scripts/setup-env.sh --export` 与 `run-test.mjs` 验证 `0.4.0-rc.1` 宿主装载（A1）与后端链路（B0–B9），路径 `.dsh/skills/real-device-test/scripts/run-test.mjs`
- [ ] T010 [US3] 执行 `gui-up.sh` 与 `browser-test.mjs` 验证隔离 GUI 前端交互（C1–C8）与控制台零报错，并执行 `gui-down.sh --clean` 清理隔离环境，路径 `.dsh/skills/real-device-test/scripts/browser-test.mjs`

### Implementation for User Story 3

- [ ] T011 [US3] 若实机测试发现任何宿主漂移或交互问题，在对应源码模块修复并补充单元测试后重新执行 T008–T010；无问题时确认无遗留临时文件，路径 `src/`、`tests/`
- [ ] T012 [US3] 更新 `CHANGELOG.md` 的 `## Unreleased` 条目记录本次升级至 DSH `0.4.0-rc.1` 与验证结果，按需同步 `docs/`，路径 `CHANGELOG.md`

**Checkpoint**: User Story 3 完成，实机端到端与文档同步全部达标。

---

## Phase 5: Polish & Delivery

**Purpose**: 最终测试审查、全量门禁复检与 PR 合并发布

- [ ] T013 逐条对照宪章原则 II、原则 IV 与原则 V 审查变更文件与测试合规性，运行 `pnpm format && pnpm run full-check` 确认退出码为 0，路径 `package.json`
- [ ] T014 执行 `speckit-worktree-finish`（基线同步、编号校验、推送分支、创建 PR、等待 CI 与合并并同步 `main`），随后在主工作区 `main` 执行 `.dsh/skills/release` 发布新版本到 npm 并核对线上版本，路径 `CHANGELOG.md`、`package.json`

## Dependencies & Execution Order

- **Phase 1 (T001)** → **Phase 2 (T002–T005)** → **Phase 3 (T006–T008)** → **Phase 4 (T009–T012)** → **Phase 5 (T013–T014)**。
- **MVP Scope**: Phase 1 + Phase 2 + Phase 3 构成最小可编译对齐版本；Phase 4 提供真实宿主端到端保障；Phase 5 完成交付与发版。
