---
description: "Task list for 038-sync-template-updates"
---

# Tasks: 同步模板发布轮询脚本与安静构建配置

**Input**: Design documents from `specs/038-sync-template-updates/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `quickstart.md`

**Organization**: 按用户故事独立分阶段组织；本变更不涉及插件源码或前端界面，依据宪章原则 II 不新增 shell 脚本或静态文案单元测试，通过桩脚本实测与 `pnpm run full-check` 验证。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 不同文件且无前置依赖，可并行执行
- **[Story]**: 对应用户故事编号（`US1`、`US2`）

---

## Phase 1: User Story 1 - 发布技能内聚维护 CI 与 npm 版本轮询脚本 (Priority: P1) 🎯 MVP

**Goal**: 将 `wait-ci-run.sh` 迁入 `.dsh/skills/release/scripts/`，新增 `wait-npm-version.sh`，并同步更新 `.dsh/skills/release/SKILL.md` 与 `docs/development.md`。

**Independent Test**: 按 `specs/038-sync-template-updates/quickstart.md` 第 1、2 步使用桩脚本验证两个轮询脚本的输出与退出码，并核对文档引用路径。

### Implementation & Verification for User Story 1

- [X] T001 [US1] 将 `.specify/scripts/wait-ci-run.sh` 迁移至 `.dsh/skills/release/scripts/wait-ci-run.sh` 并移除原文件
- [X] T002 [P] [US1] 新增 `.dsh/skills/release/scripts/wait-npm-version.sh`，默认读取仓库根目录 `package.json` 的包名与版本轮询 npm
- [X] T003 [P] [US1] 更新 `.dsh/skills/release/SKILL.md`，改为相对路径调用 `./scripts/wait-ci-run.sh <run-id>` 与 `./scripts/wait-npm-version.sh` 并更新超时处理说明
- [X] T004 [P] [US1] 更新 `docs/development.md`，从 `.specify/scripts/` 脚本列表中移除 `wait-ci-run.sh`
- [X] T005 [US1] 按 `specs/038-sync-template-updates/quickstart.md` 第 1、2 步实测 `.dsh/skills/release/scripts/wait-ci-run.sh` 与 `.dsh/skills/release/scripts/wait-npm-version.sh`

**Checkpoint**: 发布轮询脚本迁移、新增与文档同步完成并通过桩脚本实测。

---

## Phase 2: User Story 2 - `pnpm dev` 与 `pnpm build` 收紧 tsdown 输出噪音 (Priority: P1)

**Goal**: 为 `package.json` 的 `dev` 与 `build` 脚本中的 `tsdown` 增加 `--logLevel warn`，保留本仓库原有字段及其他脚本。

**Independent Test**: 按 `specs/038-sync-template-updates/quickstart.md` 第 3 步运行 `pnpm run build` 与 `pnpm run dev`，确认 `tsdown` 无例行 `info` 日志输出且产物完整。

### Implementation & Verification for User Story 2

- [X] T006 [US2] 更新 `package.json` 的 `scripts.dev` 为 `tsdown --watch --logLevel warn` 与 `scripts.build` 为 `tsdown --logLevel warn && tsc -p tsconfig.build.json && pnpm run test:dist --reporter=minimal --silent=passed-only`
- [X] T007 [US2] 按 `specs/038-sync-template-updates/quickstart.md` 第 3 步实测 `pnpm run build` 与 `pnpm run dev` 的安静输出与产物生成

**Checkpoint**: `dev` 与 `build` 输出收紧完成并实测通过。

---

## Phase 3: Polish & Cross-Cutting Concerns

**Purpose**: 补充变更记录、审查合规性并执行全量质量门禁。

- [ ] T008 更新 `CHANGELOG.md`，在 `## Unreleased` → `### Changed` 下新增本次同步的两项变更条目
- [ ] T009 复核宪章原则 II、IV、V、VII 合规性并执行 `pnpm format && pnpm run full-check`，确认退出码为 0

---

## Dependencies & Execution Order

- **Phase 1 (US1)** 与 **Phase 2 (US2)** 相互独立；按优先级顺序逐阶段实施并在每个阶段完成后独立 commit。
- **Phase 3 (Polish)** 依赖 Phase 1 与 Phase 2 全部完成。
- **MVP Scope**: 完成 Phase 1（T001–T005）即完成发布轮询脚本与文档同步。
