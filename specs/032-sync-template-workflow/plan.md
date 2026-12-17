# Implementation Plan: 同步模板 Spec Kit 流程与前端 UI 原则

**Branch**: `refactor/032-sync-template-workflow` | **Date**: 2026-12-17 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/032-sync-template-workflow/spec.md`

**Status**: Approved

## Open Decisions

无。

## Clarifications

### Session 2026-12-17

用户授权自行推进计划与实现，实现细节按以下推荐方案执行：

- [P-001] Q: 模板流程资产如何同步？ -> A: 直接从模板仓库 `3ecd88a` 复制 `.dsh/skills/speckit-*`（12 个）、`.specify/scripts/*.sh`（6 个）、`.specify/worktree-config.yml` 与两个 worktree 测试文件，内容不做改写。
- [P-002] Q: `.specify/` 布局如何迁移？ -> A: `git mv` 移动宪章、worktree 配置与 6 个脚本，其余上游文件全部 `git rm`，最终只保留 13 个跟踪文件。
- [P-003] Q: 宪章如何合并原则 VI？ -> A: 在保留本仓库原则 I–V 与 Governance 的前提下追加模板原则 VI 原文，版本 `2.1.0 → 2.2.0`，`Last Amended` 改为 `2026-12-17`，更新 Sync Impact Report。
- [P-004] Q: `AGENTS.md` 如何处理模板专属内容？ -> A: 只同步主工作区、开发流程、issue 说明与提交规则；保留本仓库项目说明与文档索引，不含模板说明与 `template-conversion.md`。
- [P-005] Q: `docs/development.md` 如何处理插件特有内容？ -> A: 保留插件目录、测试表、依赖规则与前端构建说明；同步原则 VI 链接、Spec Kit 流程与维护章节、worktree 脚本维护、文件地图中的 `.specify/` 部分。
- [P-006] Q: 模板 025 的依赖升级说明是否同步？ -> A: 不同步。该节绑定模板 `demo_echo` 与 `tests/tool-schema.test.ts`，本仓库结构不同。
- [P-007] Q: `CHANGELOG.md` 如何记录？ -> A: 在 `## Unreleased` 的 `### Changed` 下增加一条同步说明；不复制模板历史条目。

## Review Record

- 2026-12-17 | Decision: Approved | Scope: current full document | Open items: none | Risks: 模板资产直接复制，若本仓库对 skill 有未记录定制会被覆盖；已核对现有 skill 无插件专属内容

## Summary

- 将 `.specify/` 打薄为 `constitution.md`、`worktree-config.yml`、`templates/` 与 `scripts/`，删除上游外壳。
- 同步 12 个 `speckit-*` skill 与 6 个 worktree 脚本到模板 HEAD，并更新对应测试。
- 宪章新增原则 VI（前端 UI 风格），同步 `AGENTS.md`、`docs/development.md`、其他宪章链接与 `CHANGELOG.md`。

## Technical Context

**Language/Version**: Markdown、bash、TypeScript 5（仅测试）

**Primary Dependencies**: 无新增

**Storage**: 文件

**Testing**: vitest；`tests/worktree-extension.test.ts` 与 `tests/sync-main.test.ts`；`pnpm format && pnpm full-check`

**Target Platform**: DSH 会话；Windows Git Bash 与 Linux CI

**Project Type**: DSH 插件，本次只改流程资产、约束、文档与脚本测试

**Performance Goals**: N/A

**Constraints**: `src/` 不变；宪章 III 单一归属；宪章 V 公开引用

**Scale/Scope**: 删除 17 个 `.specify/` 文件、移动 8 个文件，更新 12 个 skill、4 个文档、2 个测试与 `.gitignore`、`CHANGELOG.md`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 结果 | 依据 |
| --- | --- | --- |
| I 宿主依赖版本 | PASS | 不改依赖 |
| II 测试同步 | PASS | worktree 与 sync-main 测试同步新路径与新行为 |
| III 文档结构 | PASS | 流程触发归 `AGENTS.md`，命令、维护与文件地图归 `docs/development.md`，步骤归 skill，约束归宪章 |
| IV 质量门禁 | PASS | 每阶段运行 `pnpm format && pnpm check`，收尾运行 `pnpm full-check` |
| V 公开引用 | PASS | 新路径均为仓库内相对路径 |
| VI 前端 UI 风格 | N/A | 不涉及前端代码；本次仅将原则写入宪章并在开发文档加链接 |

复核（设计后）：结论不变。

## Project Structure

### Documentation (this feature)

```text
specs/032-sync-template-workflow/
├── spec.md
├── plan.md
├── tasks.md
└── checklists/requirements.md
```

### Changed Files (repository root)

```text
.specify/
├── constitution.md         # 原 memory/constitution.md，新增原则 VI
├── worktree-config.yml     # 原 extensions/worktree/worktree-config.yml
├── templates/              # 5 个产物模板，位置不变
└── scripts/                # 原 extensions/worktree/scripts/bash/*.sh，同步模板 HEAD
.dsh/skills/speckit-*/SKILL.md
AGENTS.md
.gitignore
CHANGELOG.md
docs/development.md
docs/how-it-works.md
docs/known-risks.md
tests/worktree-extension.test.ts
tests/sync-main.test.ts
```

**Structure Decision**: 不新增目录层级；脚本命令行接口不变。

## Complexity Tracking

无。宪章无偏离。
