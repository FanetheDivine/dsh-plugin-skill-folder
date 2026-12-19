# Tasks: 迁移模板测试优化、四重隔离实机脚本、轮询脚本与宪章 v3.0.0

**Input**: Design documents from `specs/034-tests-scripts-constitution/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`

**Organization**: 按阶段与用户故事组织，每阶段独立可验证并对应一次 commit。

## Phase 1: Setup & Foundational（依赖与构建单一事实源）

- [X] T001 更新 `package.json`：添加 `"yaml": "^2.9.1"` 到 `devDependencies`，将 `scripts.release` 改为 `pnpm format && pnpm run full-check && npm version patch && node scripts/release-archive.mjs && git push && git push --tags`，运行 `pnpm install` 更新 `pnpm-lock.yaml`
- [X] T002 [P] 更新 `tsdown.config.ts`：导出 `HOST_ENTRIES` 与 `CLIENT_BUNDLE_FILES` 并用于 `entry: { ...HOST_ENTRIES }`
- [X] T003 [P] 更新 `vitest.config.ts`：`DIST_TESTS` 仅保留 `['tests/package-pack.test.ts']`，在 `test` 中启用 `clearMocks: true` 与 `restoreMocks: true`

---

## Phase 2: User Story 1 - 重构测试套件为纯函数边界单测与单一事实源发布防线 (Priority: P1)

- [X] T004 [P] [US1] 删除 8 个废弃测试文件：`tests/gui-up.test.ts`、`tests/sync-main.test.ts`、`tests/worktree-extension.test.ts`、`tests/release-archive.test.mjs`、`tests/metadata.test.ts`、`tests/client-bundle.test.ts`、`tests/client.test.ts`、`tests/rdt-scripts.test.ts`
- [X] T005 [P] [US1] 精简 `tests/helpers.ts`（仅保留最小后端 `makeCtx`、`volatile` 与 `makeConfigFormScope`，支持逆序 `_dispose` 与真注销）与 `tests/support/primitives.ts`（仅导出 `SettingsFormModel` 及表单类型）
- [X] T006 [P] [US1] 抽离纯前端逻辑到 `src/client/folder-view.ts`（`filterSkillNames`、`collapsedAfterRemoval`、`effectiveFolderCollapsed`、`allFoldersCollapsed`、`toggleAllFoldersCollapsed`、`UNGROUPED_ID`、`moveMenuEntries`、`moveTargetOf`、`moveSelectedId`）并在 `src/client/folder-page.tsx` 与 `src/client/skill-chip.tsx` 保持再导出
- [X] T007 [US1] 重构 `tests/support/dist-freshness.ts`：从 `tsdown.config.ts` 与 `package.json` `exports` 派生 `expectedBuildProducts(root)` 并导出 `BUILD_INPUT_FILES`、`exportDistTargets()`
- [X] T008 [P] [US1] 重构 `tests/package-pack.test.ts`：使用 `expectedBuildProducts(ROOT)` 与 `declaredStaticExportPaths()` 校验 tarball 进出包边界（排除 `src/`、`tests/`、`scripts/`、`specs/`、`.specify/`、`.dsh/`），移除 `dist/client.js` 源码字符串断言
- [X] T009 [P] [US1] 重构 `tests/dependency-versions.test.ts`：改用 `yaml` 解析 `pnpm-workspace.yaml` 与 `pnpm-lock.yaml`，校验 `@deepseek-ai/dsh-*` 直接锁定版本、可选 `peerDependencies` 下界、锁文件单一版本解析与 `minimumReleaseAgeExclude` 完整性
- [X] T010 [P] [US1] 新建 `tests/client-logic.test.ts` 覆盖 `src/client/api.ts` 与 `src/client/folder-view.ts` 纯函数及异常边界；补强 `tests/dist-freshness.test.ts`、`tests/pack-report.test.ts`、`tests/plugin.test.ts` 与 `tests/folder-form.test.ts`

---

## Phase 3: User Story 2 - 落地克制输出轮询脚本 (Priority: P1)

- [X] T011 [P] [US2] 新建 `.specify/scripts/wait-pr-checks.sh`，遵循 `data-model.md` 的 `PollingScriptConfig.interval`、`PollingScriptConfig.maxErrors`、`PollingScriptConfig.ghBin` 与 `PollingScriptConfig.signature` 契约
- [X] T012 [P] [US2] 新建 `.specify/scripts/wait-pr-merge.sh`，遵循 `data-model.md` 的 `PollingScriptConfig` 契约
- [X] T013 [P] [US2] 新建 `.specify/scripts/wait-ci-run.sh`，遵循 `data-model.md` 的 `PollingScriptConfig` 契约

---

## Phase 4: User Story 3 - 重构实机测试脚本为四重隔离 (Priority: P1)

- [X] T014 [US3] 重构 `.dsh/skills/real-device-test/scripts/setup-env.sh`：遵循 `data-model.md` 的 `IsolatedHostCache.root`、`IsolatedRun.dshHome`、`IsolatedRun.workspace` 约束，支持 `--export`、安装锁定同版本独立 `@deepseek-ai/dsh`、预置隔离全局技能与样本工作区、日志写入隔离文件
- [X] T015 [P] [US3] 重构 `.dsh/skills/real-device-test/scripts/register-workspace.mjs`（校验 `IsolatedRun.dshHome` 与 `IsolatedRun.workspace` 隔离性）并新建 `.dsh/skills/real-device-test/scripts/gui-down.sh`（校验 `IsolatedRun.dshHome` 并按 `IsolatedRun.guiPid` 停止进程树）
- [X] T016 [US3] 重构 `.dsh/skills/real-device-test/scripts/gui-up.sh`：校验 `IsolatedRun.dshHome` 与 `RDT_DSH_PKG`，通过 Node `spawn` 启动隔离 `dsh` 入口并记录真实 PID 到 `IsolatedRun.guiPid`，跨平台端口探测、ANSI 剥离与失败清理
- [X] T017 [P] [US3] 重构 `.dsh/skills/real-device-test/scripts/mock-provider.mjs`、`run-test.mjs`（强制 `RDT_DSH_PKG` 与 `IsolatedRun.workspace`、修复 `catch` 句柄清理、保留 `A1` 与 `B0`–`B9`）与 `browser-test.mjs`（隔离校验、保留 `C1`–`C7`、增加 `C8` 控制台零报错断言）

---

## Phase 5: User Story 4 - 升级宪章至 v3.0.0 并同步模板、技能与文档 (Priority: P2)

- [X] T018 [US4] 升级 `.specify/constitution.md` 至 v3.0.0（重构原则 II、升级原则 IV、新增原则 VII「脚本输出克制」、增补 Governance Spec 阶段门禁表，遵循 `AGENTS.md` 写作规范）
- [X] T019 [P] [US4] 更新 `.specify/templates/tasks-template.md`、`.dsh/skills/speckit-tasks/SKILL.md`、`.dsh/skills/speckit-worktree-finish/SKILL.md` 与 `.dsh/skills/release/SKILL.md`（同步测试门禁与 `wait-*.sh`，保留当前项目的旧 spec 审查门禁机制，修正 `release/SKILL.md` 包名）
- [X] T020 [P] [US4] 更新 `.dsh/skills/real-device-test/SKILL.md`、`references/cases.md`、`references/pitfalls.md` 与 `docs/development.md`、`docs/i18n.md`、`docs/known-risks.md`（按 `data-model.md` 第 4 节单一归属映射清除失效引用并同步清单）

---

## Phase 6: Polish & Final Verification（收尾验收）

- [ ] T021 更新 `CHANGELOG.md` 在 `## Unreleased` 下补充本次迁移与优化条目
- [ ] T022 运行 `pnpm format && pnpm run full-check` 验证退出码 0，并运行非 TTY 轮询脚本模拟验证与四重隔离 DSH 实机端到端验证
