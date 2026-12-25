# Implementation Plan: 同步模板 v0.0.5 工作流与实机脚本更新

**Branch**: `chore/040-sync-template-v005` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

## Summary

同步模板 `0.0.4 -> 0.0.5`（`docs/041` 直接脚本调用与 `fix/042` 工作流及实机脚本加固）到 `dsh-plugin-skill-folder`：更新 9 个无定制工作流与实机脚本、按三方合并方式更新 4 个含插件定制的实机测试文件并保留定制、补齐 6 个 `.sh` 脚本的 `100755` 可执行位，并更新 `CHANGELOG.md`。

## Technical Context

**Language/Version**: Bash (`#!/usr/bin/env bash`)、Node.js ESM (`>=24.9`)、Markdown

**Primary Dependencies**: 无新增依赖；沿用仓库现有 `node`、`git`、`gh`、`pnpm` 工具链

**Storage**: N/A

**Testing**: 隔离临时 Git 仓库 CLI 验证、模拟 `WORKTREE_GH` 桩脚本验证、实机脚本参数与 `--clean` 安全校验、`pnpm format && pnpm run full-check`

**Target Platform**: DSH 插件仓库（Windows Git Bash / Linux / macOS）

**Project Type**: DSH 插件（工作流与实机测试脚本同步）

**Performance Goals**: 轮询脚本每轮循环仅执行 1 次 `node -e` 解析，降低子进程开销

**Constraints**: 遵守 `.specify/constitution.md` 原则 I–VII，保留插件定制（`rdt-alpha`/`rdt-beta`、`standard` preset、`B0`–`B9`/`C1`–`C8`），不修改插件源码与 `tests/`

**Scale/Scope**: 修改 `.specify/scripts/` 下 5 个脚本、`.dsh/skills/release/scripts/` 下 2 个脚本、`.dsh/skills/real-device-test/` 下 6 个文件及 `CHANGELOG.md`，共 14 个文件

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 检查结果 | 说明 |
| --- | --- | --- |
| I. 宿主依赖版本 | PASS | 保持 `package.json`、`pnpm-workspace.yaml` 与 `pnpm-lock.yaml` 不变 |
| II. 测试原则（范围） | PASS | 原则 II 禁止在 `tests/` 测试仓库或工作流 shell 脚本；脚本验证在隔离临时目录与命令行执行 |
| II. 测试原则（单元测试） | PASS | 本次无插件 `src/` 后端或前端逻辑函数变更，函数边界清单为 N/A |
| II. 测试原则（确定性） | PASS | 保持 `tests/` 确定性套件不变；临时仓库与桩脚本测试在独立临时目录运行并清理 |
| II. 测试原则（实机验证） | PASS | 无插件前端 UI、DOM、宿主装载或前后端通信变更；实机测试脚本变更通过 `--help`、隔离不变量与参数检查验证 |
| II. 测试原则（发布回归与升级提醒） | PASS | `.dsh/` 与 `.specify/` 均在 npm 发布排除列表内，`package-pack` 与 `full-check` 保持通过 |
| III. 文档结构 | PASS | 同步更新 `.dsh/skills/real-device-test/SKILL.md`、`pitfalls.md` 与 `CHANGELOG.md` `## Unreleased` |
| IV. 质量门禁 | PASS | 交付前执行 `pnpm format && pnpm run full-check` |
| V. 公开引用 | PASS | 全部文档、脚本与 `specs/` 仅使用仓库相对路径或公开引用 |
| VI. 前端 UI 风格 | PASS | 不涉及插件前端 UI 变更 |
| VII. 脚本输出克制 | PASS | 单次 `node -e` 解析保持轮询脚本单行克制输出，无全表刷新与冗余子命令输出 |

Phase 1 设计复核：无偏离或新增违例，无需填写 Complexity Tracking。

## Project Structure

### Documentation (this feature)

```text
specs/040-sync-template-v005/
├── spec.md              # Feature specification (/speckit-specify)
├── research.md          # Exploration & technical decisions (/speckit-specify, /speckit-plan)
├── plan.md              # This file (/speckit-plan command output)
├── quickstart.md        # Phase 1 validation guide (/speckit-plan command)
└── tasks.md             # Task breakdown (/speckit-tasks command)
```

### Source Code (repository root)

```text
.specify/scripts/
├── create-worktree.sh   # 更新：推送占号前检查目标 worktree 目录
├── finish-worktree.sh   # 更新：校验已注册 worktree、longpaths、rmSync 重试、先本地后远程清理
├── sync-baseline.sh     # 权限：补齐 Git 索引 100755
├── wait-pr-checks.sh    # 更新与权限：单次 node 解析、去除多余 bash 前缀、100755
└── wait-pr-merge.sh     # 更新与权限：记录初始 reviewDecision、过滤 bot、单次 node 解析、100755

.dsh/skills/release/scripts/
├── wait-ci-run.sh       # 更新与权限：单次 node 解析、100755
└── wait-npm-version.sh  # 权限：补齐 Git 索引 100755

.dsh/skills/real-device-test/
├── SKILL.md             # 合并更新：直接脚本调用与 --clean 参数，保留插件用例
├── references/
│   └── pitfalls.md      # 合并更新：直接调用示例，保留插件陷阱
└── scripts/
    ├── browser-test.mjs # 合并更新：报错提示改用直接路径，保留 C1-C8 用例
    ├── gui-down.sh      # 更新与权限：#!/usr/bin/env bash、--help、默认 RDT_PROFILE、--clean、100755
    ├── gui-up.sh        # 更新：#!/usr/bin/env bash、--help、默认 RDT_PROFILE、直接调用 gui-down.sh
    └── setup-env.sh     # 合并更新：#!/usr/bin/env bash、--help、--profile、默认当前目录，保留全局技能预置

CHANGELOG.md             # 更新：补充 ## Unreleased 同步条目
```

**Structure Decision**: 保持仓库既有目录布局与插件定制文件位置，仅更新对应脚本、文档、权限位与 `CHANGELOG.md`。

## Complexity Tracking

无偏离，不适用。
