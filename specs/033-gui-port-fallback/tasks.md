---
description: "Task list for 033-gui-port-fallback implementation"
---

# Tasks: GUI 端口占用时的系统分配回退

**Input**: Design documents from `/specs/033-gui-port-fallback/`

**Prerequisites**: plan.md (Approved), spec.md (Approved), research.md, quickstart.md

**Tests**: 新增 `tests/gui-up.test.ts` 覆盖端口空闲、占用回退、端口来源顺序与日志异常退出。

**Organization**: 按实施阶段分组，每个阶段完成后勾选 `[X]` 并形成 1 个独立实施 commit。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可在同一阶段内并行修改不同文件
- **[Story]**: 所属用户故事（US1）

## Phase 1: 端口回退脚本与行为测试（US1）

**Goal**: `gui-up.sh` 在期望端口被占用时保持占用进程运行，改由系统分配空闲端口并导出实际端口为 `RDT_GUI_PORT` 与 `RDT_GUI_URL`；新增行为测试覆盖 FR-001 至 FR-005。

**Independent Test**: 运行 `pnpm run test:code -- tests/gui-up.test.ts`，端口空闲、端口占用、参数优先级与日志异常用例全部通过。

- [X] T001 [US1] 修改 `.dsh/skills/real-device-test/scripts/gui-up.sh`：移除 `taskkill` 逻辑；期望端口非 `0` 且处于 `LISTENING` 时改为 `PORT=0`；从 `gui-run.log` 访问地址解析实际端口并导出 `RDT_GUI_PORT` 与 `RDT_GUI_URL`；更新脚本顶部注释
- [X] T002 [US1] 新增 `tests/gui-up.test.ts`：使用临时目录与 POSIX 桩命令（`cygpath`、`netstat`、`taskkill`、`dsh`），覆盖端口空闲、端口占用回退 `--port 0` 且不调用 `taskkill`、端口来源优先级（命令行 > `RDT_GUI_PORT` > `3210`）及日志异常失败场景
- [X] T003 [US1] 运行 `pnpm format && pnpm check`，确认 `tests/gui-up.test.ts` 与仓库质量门禁通过

**Checkpoint**: `gui-up.sh` 端口回退与导出行为通过自动化测试验证；本阶段形成 1 个实施 commit。

---

## Phase 2: skill 文档与变更记录（Polish）

**Goal**: 同步更新 `real-device-test` skill 文档与 `CHANGELOG.md`（FR-006）。

**Independent Test**: 核对 `.dsh/skills/real-device-test/SKILL.md` 与 `.dsh/skills/real-device-test/references/pitfalls.md`，确认端口说明与脚本行为一致，质量门禁全部通过。

- [ ] T004 [P] 更新 `.dsh/skills/real-device-test/SKILL.md`：更新阶段 2 热更新进程查找、阶段 3 端口回退说明、阶段 5 清理进程查找及环境变量表 `RDT_GUI_PORT` 说明
- [ ] T005 [P] 更新 `.dsh/skills/real-device-test/references/pitfalls.md`：更新环境表 `EADDRINUSE` 条目为系统分配空闲端口说明
- [ ] T006 [P] 在 `CHANGELOG.md` 的 `## Unreleased` 下补充本次变更条目
- [ ] T007 运行 `pnpm format && pnpm check`，确认全部门禁通过

**Checkpoint**: 文档与脚本行为一致，全部门禁通过；本阶段形成 1 个实施 commit。

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1（US1）**：无前置依赖，先完成脚本与测试。
- **Phase 2（Polish）**：依赖 Phase 1，确保文档描述与最终脚本行为一致。

### Within Each Phase

- T001 先于 T002、T003；T002 完成后运行 T003。
- T004、T005、T006 可并行修改不同文件，完成后运行 T007。

---

## Implementation Strategy

1. 完成 Phase 1：修改脚本、编写测试、通过门禁并提交 Phase 1 commit。
2. 完成 Phase 2：更新 skill 文档与变更记录、通过门禁并提交 Phase 2 commit。
