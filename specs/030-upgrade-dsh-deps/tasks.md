---

description: "Task list for upgrading DSH dependencies to 0.3.0-rc.1 and enforcing transitive peer dependency rules"
---

# Tasks: 升级 DSH 宿主依赖到 0.3.0-rc.1 与传递依赖规范

**Input**: Design documents from `/specs/030-upgrade-dsh-deps/`
**Prerequisites**: plan.md (Approved), spec.md (Approved), research.md, data-model.md, quickstart.md

**Organization**: 每个 Phase 对应一个独立 commit，先完成宪章与规范约束，再升级依赖与测试校验，随后适配源码与单元/产物测试，最后在隔离 Node 24.22.3+ 环境中执行实机测试与收尾。

## Phase 1: 修订宪章原则 I 与关联文档

**Purpose**: 在宪章原则 I 中补充传递 peer 依赖对齐与豁免清单要求，并更新受影响的开发者文档描述

- [X] T001 修订 `.specify/memory/constitution.md` 原则 I（版本升级至 `2.1.0`，删除 Sync Impact Report 临时注释或记录本次修订后清理），明确全部直接与传递 `@deepseek-ai/*` 依赖及传递 `peerDependencies`（含 `cordis-plugin-include`、`cordis-plugin-group`、`cosmokit`、`schemastery` 及各 `dsh-*` 包）必须与目标 `@deepseek-ai/dsh` 对齐、单一版本解析并列入 `minimumReleaseAgeExclude`
- [X] T002 [P] 更新 `docs/development.md` 中的环境 Node 版本要求（`Node.js 24.22.3 及以上，或 26.13.1 及以上`）及 `tests/dependency-versions.test.ts` 的测试表描述
- [X] T003 [P] 更新 `docs/known-risks.md`「安装 rc 依赖」小节，使其涵盖直接与传递 `@deepseek-ai/*` 依赖并保持仅链接宪章原则 I

**Checkpoint**: 宪章与文档约束一致且符合原则 III 单一归属规则；提交 Phase 1 commit。

---

## Phase 2: User Story 1 & 2 — 升级依赖清单、传递 peers 与版本校验

**Goal**: 将 `package.json`、`pnpm-workspace.yaml` 与 `pnpm-lock.yaml` 升级对齐到 `0.3.0-rc.1`（含 React 19、`engines.node` 与全部传递 peers），并在 `tests/dependency-versions.test.ts` 中落地自动化校验

**Independent Test**: 运行 `pnpm install` 与 `pnpm vitest run tests/dependency-versions.test.ts`

- [ ] T004 [US1] 更新 `package.json`：全部 `@deepseek-ai/dsh-*` 固定 `0.3.0-rc.1`，`@deepseek-ai/cordis` 设为 `~4.2.0`，`@deepseek-ai/cordis-plugin-loader` 设为 `~1.2.0`，`@deepseek-ai/schemastery` 设为 `~3.20.0`，`react` 与 `react-dom` 设为 `^19.3.1`，`@types/react` 与 `@types/react-dom` 设为 `~19.3`，`engines.node` 设为 `^24.22.3 || >=26.13.1`
- [ ] T005 [US1] 运行 `pnpm install` 解析 `0.3.0-rc.1` 依赖树并生成 `pnpm-lock.yaml`（必要时通过隔离 Node `>=24.22.3` 或先更新 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 以放行新发布的 `0.3.0-rc.1` / `cordis` / `cosmokit` / `schemastery` 包）
- [ ] T006 [US2] 根据 `pnpm-lock.yaml` 解析出的全部 `@deepseek-ai/*` 包同步更新 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude`
- [ ] T007 [US2] 扩展 `tests/dependency-versions.test.ts`，校验 `package.json` 全部 `dsh-*` 锁定同版本、`pnpm-lock.yaml` 中每个 `@deepseek-ai/*` 包单一版本解析且 `dsh-*` 等于目标版本、`pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 与 `pnpm-lock.yaml` 中的 `@deepseek-ai/*` 包一一对应

**Checkpoint**: `pnpm install` 与 `pnpm vitest run tests/dependency-versions.test.ts` 通过；提交 Phase 2 commit。

---

## Phase 3: User Story 1 — 适配 `0.3.0-rc.1` 破坏性接口变化与测试

**Goal**: 适配 `tool-registry-roots`、`React 19` 与 `<包名>/client` / `src/client/*` 路径变更，确保源码、构建与全部单元和产物测试通过

**Independent Test**: 运行 `pnpm format && pnpm full-check`

- [ ] T008 [US1] 更新 `src/index.ts`：新增安全查询工具可见性的辅助函数，捕获 `TOOL_REGISTRY_UNAVAILABLE` 并在 PTC 根注册表（`run_code` 可见）下判定 `skill` 与 `skill_search` 可用
- [ ] T009 [P] [US1] 更新 `src/search-tool.ts`：在 `buildSearchTool` 返回的工具定义中设置 `host: 'independent' as const`
- [ ] T010 [P] [US1] 更新 `src/client/index.ts`、`src/client/locales.ts`、`src/client/folder-page.tsx`、`src/client/folder-card.tsx`、`src/client/folder-form.ts`、`src/client/skill-chip.tsx` 中的 `@deepseek-ai/dsh-client-ui-primitives/client` 与 `@deepseek-ai/dsh-client-ui-slots/client` 导入，并修复 React 19 类型兼容问题
- [ ] T011 [P] [US1] 更新 `tsdown.config.ts`、`vitest.config.ts` 与 `tests/client-bundle.test.ts` 的 `PLATFORM_MODULES` 与别名解析，同时兼容包根与 `/client` 子路径
- [ ] T012 [P] [US1] 更新 `tests/support/primitives.ts` 指向 `@deepseek-ai/dsh-client-ui-primitives/src/client/*`，同步更新 `tests/client.test.ts` 的导入与渲染检查
- [ ] T013 [US1] 更新 `tests/support/plugin-ctx.ts` 与 `tests/plugin.test.ts`，补充 PTC 根注册表（`run_code` 可见、`get('skill')`/`get('skill_search')` 返回 `undefined`）与无根注册表抛出 `TOOL_REGISTRY_UNAVAILABLE` 的测试用例，并验证 `host: 'independent'`
- [ ] T014 [P] [US1] 更新 `docs/how-it-works.md`，同步目录改写、检索、`host: 'independent'` 与 `/client` 依赖说明
- [ ] T015 [US1] 运行 `pnpm format && pnpm full-check` 验证类型检查、lint、源码测试、构建与产物测试全部通过

**Checkpoint**: `pnpm format && pnpm full-check` 零失败；提交 Phase 3 commit。

---

## Phase 4: User Story 3 — 隔离 Node 24.22.3+ 实机测试与交付收尾

**Goal**: 在 `0.3.0-rc.1` 真实宿主上完成端到端实机测试，清理临时环境，并准备合并收尾

**Independent Test**: 后端 `run-test.mjs` 与浏览器 `browser-test.mjs` 全部 PASS，仓库 `pnpm format && pnpm full-check` 通过

- [ ] T016 [US3] 在仓库外用户目录准备隔离 Node `>=24.22.3` 运行时，运行 `bash .dsh/skills/real-device-test/scripts/setup-env.sh` 搭建 `0.3.0-rc.1` 测试 profile
- [ ] T017 [US3] 使用隔离 Node `>=24.22.3` 运行 `run-test.mjs` 验证后端用例（A1、B0~B8），并运行 `gui-up.sh` 与 `browser-test.mjs` 验证浏览器用例（C1~C7）；若发现宿主漂移导致驱动假设过时则最小修复 `.dsh/skills/real-device-test/` 并同步 `tests/rdt-scripts.test.ts`
- [ ] T018 [US3] 关闭 GUI 进程并删除测试 profile 与隔离 Node 临时目录，确认工作区无残留临时文件
- [ ] T019 [US3] 在 `CHANGELOG.md` 的 `## Unreleased` 下增加本次升级与规范条目，运行 `pnpm format && pnpm full-check` 复核通过

**Checkpoint**: 实机测试通过且质量门禁通过；提交 Phase 4 commit，随后执行 `speckit-worktree-finish` 完成 PR、合并与 worktree 清理。

---

## Dependencies & Execution Order

- **Phase 1 -> Phase 2 -> Phase 3 -> Phase 4** 严格按序推进。
- Phase 1 内 `T002`、`T003` 可与 `T001` 完成后并行。
- Phase 3 内 `T009`、`T010`、`T011`、`T012`、`T014` 可并行执行，随后完成 `T013` 与 `T015`。
