# Implementation Plan: 迁移模板 Spec 流程与对齐技能目录

**Branch**: `chore/037-sync-template-spec` | **Date**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

## Summary

将插件模板 `dsh-plugin-template`（commit `be1267f`）的精简 7 步 Spec Kit 流程、产物模板与全部 11 个 `speckit-*` 技能完整迁移至本仓库，移除已淘汰的 `speckit-checklist` 与 `checklist-template.md`，并同步更新 `AGENTS.md`、`docs/development.md` 与 `CHANGELOG.md`，同时保留本插件的 `real-device-test`、`release` 适配与宪章原则 I 传递依赖条款。

## Technical Context

**Language/Version**: Markdown / Bash / TypeScript（Node.js ≥ 24.22.3, pnpm 11）

**Primary Dependencies**: 无运行时或开发依赖变更

**Storage**: N/A

**Testing**: `pnpm format && pnpm run full-check`（含 `typecheck`、`lint`、`test:code`、`build`、`test:dist`）与模板文件比对

**Target Platform**: Git / GitHub / Windows Git Bash & Linux shell（DSH 技能与 Spec Kit 流程）

**Project Type**: DSH 插件仓库流程与文档治理迁移

**Performance Goals**: N/A

**Constraints**: 保留 `src/` 与 `tests/` 零改动；保留 `real-device-test` 与 `release` 的插件专属测试与包名；遵守宪章原则 V 公开引用约束

**Scale/Scope**: `.specify/templates/`（4 项增删改）、`.dsh/skills/speckit-*`（1 删除 + 11 替换）、`AGENTS.md`、`docs/development.md`、`CHANGELOG.md`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. 宿主依赖版本**: 不适用，本次不改动 `package.json`、`pnpm-lock.yaml` 或 `pnpm-workspace.yaml`。
- **II. 测试原则**: 本次仅修改流程模板、skill 与文档，不改动 `src/`，不新增违背原则 II「禁止测试静态文案与脚本」的测试用例；通过 `pnpm format && pnpm run full-check` 回归 `package-pack`（确认 `.specify/` 与 `.dsh/` 仍被排除在发布包外）与现有单测。本次不涉及前端 UI、DOM、宿主装载或前后端通信改动，不触发隔离实机测试。
- **III. 文档结构**: `AGENTS.md`、`docs/development.md` 保持单一归属与链接引用，按写作规范改写流程表与维护章节；交付前在 `CHANGELOG.md` 的 `## Unreleased` 新增条目。
- **IV. 质量门禁**: 交付前执行 `pnpm format && pnpm run full-check` 并要求退出码为 0。
- **V. 公开引用**: 新增与修改的跟踪文件禁止写入本机盘符绝对路径（例如原提示中的模板本地路径），统一使用仓库内相对路径、公网 URL 或模板名称 `dsh-plugin-template`。
- **VI. 前端 UI 风格**: 不适用，本次不改动 `src/client/`。
- **VII. 脚本输出克制**: `.specify/scripts/` 已与模板一致；同步后的 `.dsh/skills/speckit-*` 命令片段沿用模板的 `wait-pr-checks.sh` 与 `wait-pr-merge.sh` 克制输出约定。

## Project Structure

### Documentation (this feature)

```text
specs/037-sync-template-spec/
├── spec.md              # Feature specification
├── research.md          # Exploration & technical decisions
├── plan.md              # This file
├── quickstart.md        # End-to-end verification steps
└── tasks.md             # Phase-ordered task breakdown
```

### Source Code (repository root)

```text
.specify/templates/
├── constitution-template.md
├── plan-template.md     # 对齐模板（移除审查区块，加入 research/references）
├── research-template.md # 从模板新增
├── spec-template.md     # 对齐模板（移除审查区块）
└── tasks-template.md

.dsh/skills/
├── real-device-test/    # 保留插件专属测试用例，基础设施已对齐模板 3658e9f
├── release/             # 保留插件包名校验
└── speckit-*/           # 11 个流程技能对齐模板 be1267f，移除 speckit-checklist/

AGENTS.md                # 同步主流程表、issue 说明与提交规则
docs/development.md      # 同步 Spec Kit 流程表、维护说明与文件地图
CHANGELOG.md             # 新增 Unreleased 条目
```

**Structure Decision**: 仅更新 `.specify/templates/`、`.dsh/skills/speckit-*`、`AGENTS.md`、`docs/development.md` 与 `CHANGELOG.md`，保持 `src/` 与 `tests/` 不变。

## Complexity Tracking

无偏离，不需要记录。
