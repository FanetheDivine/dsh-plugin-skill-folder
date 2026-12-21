# Tasks: 迁移模板 Spec 流程与对齐技能目录

**Input**: Design documents from `/specs/037-sync-template-spec/`

**Prerequisites**: plan.md, spec.md, research.md, quickstart.md

## Phase 1: 同步 `.specify/templates/` (US2)

**Goal**: 移除已淘汰的 `checklist-template.md`，引入 `research-template.md`，并将 `spec-template.md` 与 `plan-template.md` 对齐模板 `be1267f`。

**Independent Test**: `.specify/templates/` 下 5 个模板文件与模板 `be1267f` diff 为空，`checklist-template.md` 不存在。

- [X] T001 [US2] 删除 `.specify/templates/checklist-template.md`
- [X] T002 [P] [US2] 从模板新增 `.specify/templates/research-template.md`
- [X] T003 [P] [US2] 按模板版本更新 `.specify/templates/spec-template.md`
- [X] T004 [P] [US2] 按模板版本更新 `.specify/templates/plan-template.md`

---

## Phase 2: 同步 `.dsh/skills/speckit-*` 并核对插件技能 (US1)

**Goal**: 移除 `.dsh/skills/speckit-checklist/`，将全部 11 个 `speckit-*` 技能逐文件对齐模板 `be1267f`，并确认 `.dsh/skills/real-device-test/` 与 `.dsh/skills/release/` 保留本插件适配且共用基础设施无遗漏。

**Independent Test**: 11 个 `speckit-*` 技能目录与模板 `be1267f` diff 为空，`.dsh/skills/speckit-checklist/` 不存在，`real-device-test` 与 `release` 保留本插件测试与包名。

- [X] T005 [US1] 删除 `.dsh/skills/speckit-checklist/SKILL.md` 及目录
- [X] T006 [P] [US1] 按模板版本覆盖 `.dsh/skills/speckit-analyze/SKILL.md`、`.dsh/skills/speckit-clarify/SKILL.md`、`.dsh/skills/speckit-constitution/SKILL.md` 与 `.dsh/skills/speckit-converge/SKILL.md`
- [X] T007 [P] [US1] 按模板版本覆盖 `.dsh/skills/speckit-implement/SKILL.md`、`.dsh/skills/speckit-intake/SKILL.md`、`.dsh/skills/speckit-plan/SKILL.md` 与 `.dsh/skills/speckit-specify/SKILL.md`
- [X] T008 [P] [US1] 按模板版本覆盖 `.dsh/skills/speckit-tasks/SKILL.md`、`.dsh/skills/speckit-worktree-create/SKILL.md` 与 `.dsh/skills/speckit-worktree-finish/SKILL.md`
- [X] T009 [US1] 核对 `.dsh/skills/real-device-test/` 与 `.dsh/skills/release/SKILL.md` 保留本插件 `skill_search` 用例与 `dsh-plugin-skill-folder` 包名

---

## Phase 3: 同步流程文档 `AGENTS.md` 与 `docs/development.md` (US2)

**Goal**: 将 `AGENTS.md` 与 `docs/development.md` 中的 Spec Kit 流程表、提交规则、维护职责与文件地图对齐模板 `be1267f`，同时保留插件项目说明、文档索引与代码测试清单。

**Independent Test**: `AGENTS.md` 与 `docs/development.md` 的流程描述与新版 7 步流程完全一致，无 `speckit-checklist`、`checklist-template.md` 或旧门禁残留。

- [X] T010 [P] [US2] 更新 `AGENTS.md` 的 `## 主流程` 表、`## 关于 issue 的说明` 与 `## 提交规则`
- [X] T011 [P] [US2] 更新 `docs/development.md` 的 `## Spec Kit 流程`、`## 维护 Spec Kit 流程` 与 `## 文件地图` 中的 `.specify/templates/` 说明

---

## Phase 4: Polish & 质量门禁验证 (US3)

**Goal**: 补充 `CHANGELOG.md` 条目，确认零本地盘符路径污染与零 `src/`/`tests/` 改动，并通过 `pnpm format && pnpm run full-check`。

**Independent Test**: `quickstart.md` 全部校验通过，`pnpm format && pnpm run full-check` 退出码为 0。

- [ ] T012 [US3] 在 `CHANGELOG.md` 的 `## Unreleased` 下新增本次同步条目
- [ ] T013 [US3] 按 `specs/037-sync-template-spec/quickstart.md` 执行模板一致性、旧引用清理与 Principle V 公开引用核查
- [ ] T014 [US3] 运行 `pnpm format && pnpm run full-check` 并验证退出码为 0

---

## Dependencies & Execution Order

- **Phase 1 → Phase 2 → Phase 3 → Phase 4**: 按阶段顺序执行并逐阶段提交。
- **Phase 1 & Phase 2**: 各自内部带 `[P]` 的文件操作互相独立，可并行完成。
- **Phase 3**: 依赖 Phase 1 与 Phase 2 的最终路径与技能名称。
- **Phase 4**: 依赖前三阶段全部完成。
