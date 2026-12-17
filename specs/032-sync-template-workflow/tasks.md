# Tasks: 同步模板 Spec Kit 流程与前端 UI 原则

**Input**: `specs/032-sync-template-workflow/` 中的 spec、plan

**Tests**: 同步两个现有脚本测试文件，不新增测试文件。

每个阶段对应一个 commit。

## Phase 1: Setup（`.specify/` 打薄与脚本测试）

- [x] T001 用 `git mv` 移动 `.specify/memory/constitution.md` → `.specify/constitution.md`、`.specify/extensions/worktree/worktree-config.yml` → `.specify/worktree-config.yml`、`.specify/extensions/worktree/scripts/bash/*.sh` → `.specify/scripts/`
- [x] T002 用 `git rm` 删除 FR-001 列出的全部上游外壳文件
- [x] T003 [P] 复制模板 HEAD 的 6 个工作流脚本到 `.specify/scripts/` 并确认可执行
- [x] T004 [P] 同步 `tests/worktree-extension.test.ts` 与 `tests/sync-main.test.ts`
- [x] T005 更新 `.gitignore`，删除 `.specify/extensions/*/.specify-dev/` 条目
- [x] T006 运行 `pnpm format && pnpm check`

## Phase 2: User Story 1 & 3（skill 与 AGENTS 主流程）

**Goal**: 主流程以 `speckit-worktree-create` 为入口，skill 按当前分支定位并直接读取模板与宪章，新增 `speckit-intake`。

**Independent Test**: 搜索 skill 无 hook 与旧脚本路径；`AGENTS.md` 主流程与模板一致。

- [x] T007 [P] [US1] 同步 12 个 `.dsh/skills/speckit-*/SKILL.md` 到模板 HEAD，新增 `speckit-intake`
- [x] T008 [US1] 更新 `AGENTS.md` 的主工作区规则、开发流程、issue 说明与提交规则，保留本仓库项目说明与文档索引
- [x] T009 运行 `pnpm format && pnpm check`

## Phase 3: User Story 2 & 4（宪章、文档与变更记录）

**Goal**: 宪章新增原则 VI，文档与文件地图同步新布局与流程。

**Independent Test**: 宪章版本、链接与文件地图符合规格；`pnpm full-check` 通过。

- [x] T010 [US2] 更新 `.specify/constitution.md`：新增原则 VI，版本升至 `2.2.0`，更新 Sync Impact Report 与 `Last Amended`
- [x] T011 [P] [US4] 更新 `docs/development.md`：原则 VI 链接、Spec Kit 流程表、维护章节、worktree 脚本维护、测试表说明与文件地图
- [x] T012 [P] [US4] 更新 `docs/known-risks.md` 的宪章链接并核对 `docs/how-it-works.md`
- [x] T013 [P] [US4] 更新 `CHANGELOG.md`，在 `Unreleased` 增加本次同步条目
- [x] T014 按 spec 的 Success Criteria 搜索核对残留，运行 `pnpm format && pnpm full-check`

## Dependencies

- Phase 1 先行：后续 skill、测试与文档引用的新路径由它产生。
- Phase 2 依赖 Phase 1。
- Phase 3 依赖 Phase 2。

## Implementation Strategy

- 直接复制模板 HEAD 的流程资产，保留本仓库插件内容。
- 每阶段完成后勾选任务并提交。
