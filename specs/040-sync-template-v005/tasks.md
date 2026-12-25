---
description: "Task list for syncing template v0.0.5 workflow and real-device-test script updates"
---

# Tasks: 同步模板 v0.0.5 工作流与实机脚本更新

**Input**: Design documents from `specs/040-sync-template-v005/`

**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `quickstart.md`

**Organization**: Tasks are grouped by setup, independent user story phases (P1 → P2 → P3), and final polish.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., `US1`, `US2`, `US3`)
- Include exact file paths in descriptions

---

## Phase 1: Setup & Foundational

**Purpose**: 确认同步基线与文件清单，补齐仓库既有脚本的 Git 索引可执行权限位

- [X] T001 核对 `.specify/scripts/`、`.dsh/skills/release/scripts/` 与 `.dsh/skills/real-device-test/` 待同步文件清单及当前定制边界 in `specs/040-sync-template-v005/research.md`
- [X] T002 为 6 个 `.sh` 脚本补齐 Git 索引 `100755` 权限位（`.dsh/skills/real-device-test/scripts/gui-down.sh`、`.dsh/skills/release/scripts/wait-ci-run.sh`、`.dsh/skills/release/scripts/wait-npm-version.sh`、`.specify/scripts/sync-baseline.sh`、`.specify/scripts/wait-pr-checks.sh`、`.specify/scripts/wait-pr-merge.sh`）

**Checkpoint**: 全部目标 `.sh` 脚本具备可执行位记录，可分用户故事推进同步。

---

## Phase 2: User Story 1 - 直接执行仓库全部 `.sh` 脚本与更新实机调用指引 (Priority: P1) 🎯 MVP

**Goal**: 消除实机测试文档与提示中的 `bash` 前缀，保留 `dsh-plugin-skill-folder` 的专属实机测试定制。

**Independent Test**: 运行直接执行 `--help` 检查与 `git grep` 确认 `.dsh/`、`.specify/`、`docs/` 不存在多余 `bash` 脚本调用示例，且定制内容完整保留。

### Implementation for User Story 1

- [X] T003 [P] [US1] 更新 `RDT_GUI_URL` 缺失报错提示为 `.dsh/skills/real-device-test/scripts/gui-up.sh <profile名>` 并保留 `C1`–`C8` 定制用例 in `.dsh/skills/real-device-test/scripts/browser-test.mjs`
- [X] T004 [P] [US1] 更新 `setup-env.sh --export` 调用示例为直接执行方式并保留插件陷阱条目 in `.dsh/skills/real-device-test/references/pitfalls.md`
- [X] T005 [P] [US1] 更新阶段 1/3/4 命令块为直接执行 `setup-env.sh --export`、`gui-up.sh` 与 `gui-down.sh --clean` 并保留插件 `B0`–`B9`/`C1`–`C8` 用例与隔离全局技能说明 in `.dsh/skills/real-device-test/SKILL.md`
- [X] T006 [US1] 验证 `.specify/scripts/*.sh` 与 `.dsh/skills/release/scripts/*.sh` 直接执行 `--help` 退出码为 `0` 且无 `bash <script>.sh` 残留调用

**Checkpoint**: User Story 1 完成，实机文档与直接调用提示已对齐且插件定制完好。

---

## Phase 3: User Story 2 - 加固工作流脚本与单次 Node 轮询解析 (Priority: P2)

**Goal**: 同步 worktree 创建/结束安全加固与 PR/CI 轮询脚本单次 `node -e` 解析逻辑。

**Independent Test**: 在隔离临时 Git 仓库验证 `create-worktree.sh` 与 `finish-worktree.sh`；用模拟 `WORKTREE_GH` 桩脚本验证 `wait-pr-merge.sh`、`wait-pr-checks.sh` 与 `wait-ci-run.sh`。

### Implementation for User Story 2

- [X] T007 [P] [US2] 同步推送占号分支前检查目标 `worktrees/<NNN>-<slug>` 目录是否存在及失败清理逻辑 in `.specify/scripts/create-worktree.sh`
- [X] T008 [P] [US2] 同步已注册关联 worktree 校验、`core.longpaths=true`、错误输出保留、`fs.rmSync` 重试与先本地后远程清理逻辑 in `.specify/scripts/finish-worktree.sh`
- [X] T009 [P] [US2] 同步每轮循环单次 `node -e` 解析与直接换行输出 in `.specify/scripts/wait-pr-checks.sh`
- [X] T010 [P] [US2] 同步记录初始 `reviewDecision`、过滤 bot 评论与每轮单次 `node -e` 解析 in `.specify/scripts/wait-pr-merge.sh`
- [X] T011 [P] [US2] 同步每轮循环单次 `node -e` 解析与直接换行输出 in `.dsh/skills/release/scripts/wait-ci-run.sh`
- [X] T012 [US2] 运行隔离临时 Git 仓库与模拟 `WORKTREE_GH` 桩脚本测试验证 `T007`–`T011` 全部边界条件与退出码

**Checkpoint**: User Story 2 完成，工作流创建/清理与轮询脚本加固生效。

---

## Phase 4: User Story 3 - 简化实机测试 CLI 与安全清理目录 (Priority: P3)

**Goal**: 为 `setup-env.sh`、`gui-up.sh`、`gui-down.sh` 增加 `--help`、默认参数与 `gui-down.sh --clean` 安全清理，并保留本插件专属 `setup-env.sh` 定制。

**Independent Test**: 验证三个脚本 `--help`、`setup-env.sh` 缺失 `package.json` 报错与 `gui-down.sh --clean` 隔离拦截及安全清理。

### Implementation for User Story 3

- [ ] T013 [P] [US3] 同步 `#!/usr/bin/env bash`、`--help`、默认 `$RDT_PROFILE` 与 `--clean` 隔离不变量校验及运行目录清理 in `.dsh/skills/real-device-test/scripts/gui-down.sh`
- [ ] T014 [P] [US3] 同步 `#!/usr/bin/env bash`、`--help`、默认 `$RDT_PROFILE` 与直接调用 `gui-down.sh` in `.dsh/skills/real-device-test/scripts/gui-up.sh`
- [ ] T015 [P] [US3] 合并更新 `#!/usr/bin/env bash`、`--help`、`--profile`、默认当前目录与直接调用提示，同时保留 `--from-default-profile web`、`folders: []` 与 `rdt-alpha`/`rdt-beta` 全局技能预置 in `.dsh/skills/real-device-test/scripts/setup-env.sh`
- [ ] T016 [US3] 验证 `setup-env.sh`、`gui-up.sh`、`gui-down.sh` 的 `--help`、缺参退出码与 `gui-down.sh --clean` 安全拦截和清理行为

**Checkpoint**: User Story 3 完成，实机测试脚本 CLI 简化与 `--clean` 防护全部可用。

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: 更新变更日志、复核宪章合规性并执行全仓交付门禁

- [ ] T017 [P] 在 `## Unreleased` 记录本次模板 `v0.0.5` 工作流与实机脚本同步摘要 in `CHANGELOG.md`
- [ ] T018 对照 `.specify/constitution.md` 原则 II、III、IV、V、VII 核查变更合规性与定制保留完整性 in `specs/040-sync-template-v005/plan.md`
- [ ] T019 执行 `specs/040-sync-template-v005/quickstart.md` 全部检查并运行 `pnpm format && pnpm run full-check`

---

## Dependencies & Execution Order

- **Phase 1**: 无前置依赖，率先执行。
- **Phase 2 (US1)**: 依赖 Phase 1；`T003`、`T004`、`T005` 可并行，随后执行 `T006`。
- **Phase 3 (US2)**: 依赖 Phase 1；`T007`–`T011` 修改独立文件可并行，随后执行 `T012`。
- **Phase 4 (US3)**: 依赖 Phase 1 与 Phase 2 对文档的直接调用约定对齐；`T013`–`T015` 修改独立脚本可并行，随后执行 `T016`。
- **Phase 5 (Polish)**: 依赖 Phase 2–4 全部完成；`T017`、`T018` 完成后执行 `T019`。

## Implementation Strategy

### MVP Scope

Phase 1 与 Phase 2（User Story 1）构成最小可交付增量，完成可执行位补齐与实机文档/脚本直接调用约定更新并保留全部插件定制；随后按 Phase 3（US2）、Phase 4（US3）与 Phase 5 顺序完成全部加固与全仓门禁验证。
