# Implementation Plan: 同步模板发布轮询脚本与安静构建配置

**Branch**: `chore/038-sync-template-updates` | **Date**: 2026-12-23 | **Spec**: [spec.md](./spec.md)

## Summary

同步 `dsh-plugin-template` 最近两个提交（`e139547` 与 `f6e419f`）的有效更新：将 `wait-ci-run.sh` 从 `.specify/scripts/` 迁入 `.dsh/skills/release/scripts/`，新增 `wait-npm-version.sh`，同步更新 `.dsh/skills/release/SKILL.md` 与 `docs/development.md`，并在 `package.json` 的 `dev` 与 `build` 脚本中为 `tsdown` 增加 `--logLevel warn`，同时保留本仓库特有配置与文档，并更新 `CHANGELOG.md`。

## Technical Context

**Language/Version**: Bash（Git Bash / POSIX）、TypeScript / Node.js `^24.22.3 || >=26.13.1`、pnpm 11

**Primary Dependencies**: `tsdown` (`^0.22.14`)、`typescript` (`^6.0.3`)、`vitest` (`^4.1.10`)、`@biomejs/biome` (`^2.5.8`)、`gh` CLI、`npm` CLI

**Storage**: N/A

**Testing**: 既有 Vitest 套件（`pnpm test:code`、`pnpm test:dist`）、`pnpm format && pnpm run full-check`，以及按 `quickstart.md` 使用桩脚本实测 `wait-ci-run.sh`、`wait-npm-version.sh` 与 `build`/`dev` 输出

**Target Platform**: Node.js CLI 与 GitHub Actions CI（Windows / Linux Bash）

**Project Type**: DSH 插件（Node 宿主入口 + 浏览器闭包产物）

**Performance Goals**: `pnpm build` 中 `tsdown` 阶段正常输出降为 0 行；轮询脚本未变化周期输出 0 行

**Constraints**: 保留 `package.json` 中本仓库特有元数据、导出、inject 与依赖版本；遵守宪章原则 II、III、IV、V、VII

**Scale/Scope**: 迁移 1 个脚本、新增 1 个脚本、更新 4 个文档或配置文件（`.dsh/skills/release/SKILL.md`、`docs/development.md`、`package.json`、`CHANGELOG.md`）

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | Phase 0 前 | Phase 1 后 | 说明 |
| --- | --- | --- | --- |
| I. 宿主依赖版本 | PASS | PASS | 依赖保持原样，`@deepseek-ai/*` 锁定版本与 `pnpm-workspace.yaml` 不变 |
| II.1 测试范围 | PASS | PASS | 遵循禁止测试 shell 脚本与静态文案的约束，不新增脚本或文档单测 |
| II.2 单元测试 | PASS | PASS | 函数边界清单：无新增或修改插件源码函数（N/A）；既有 `pnpm test:code` 保持通过 |
| II.3 确定性 | PASS | PASS | 既有测试维持确定性运行；轮询脚本验证采用临时目录与显式桩二进制 |
| II.4 实机验证 | PASS | PASS | 隔离实机场景：无前端 UI、DOM、宿主装载或前后端通信变更（N/A） |
| II.5 发布回归与升级提醒 | PASS | PASS | `test:dist` 校验 `.dsh/` 与 `.specify/` 不进包、`dist/` 完整，`dsh` 版本不变 |
| III. 文档结构 | PASS | PASS | `docs/development.md` 保持单一归属，`CHANGELOG.md` 补充 `## Unreleased` 记录 |
| IV. 质量门禁 | PASS | PASS | 交付前通过 `pnpm format && pnpm run full-check` |
| V. 公开引用 | PASS | PASS | 所有提交文件只引用仓库内相对路径，无本机盘符绝对路径 |
| VI. 前端 UI 风格 | PASS | PASS | 不涉及前端界面（N/A） |
| VII. 脚本输出克制 | PASS | PASS | `wait-ci-run.sh` 与 `wait-npm-version.sh` 单行克制输出；`build`/`dev` 收紧 `tsdown` 日志 |

## Project Structure

### Documentation (this feature)

```text
specs/038-sync-template-updates/
├── spec.md              # Feature specification (/speckit-specify)
├── research.md          # Exploration & technical decisions (/speckit-specify, /speckit-plan)
├── plan.md              # This file (/speckit-plan)
├── quickstart.md        # Validation steps (/speckit-plan)
└── tasks.md             # Task breakdown (/speckit-tasks)
```

### Source Code (repository root)

```text
.dsh/skills/release/
├── SKILL.md                    # 更新脚本调用为 ./scripts/ 与超时说明
└── scripts/
    ├── wait-ci-run.sh          # 从 .specify/scripts/ 迁入
    └── wait-npm-version.sh     # 新增 npm 版本轮询脚本
.specify/scripts/               # 移除 wait-ci-run.sh
docs/development.md             # 从 .specify/scripts/ 列表移除 wait-ci-run.sh
package.json                    # dev 与 build 增加 tsdown --logLevel warn
CHANGELOG.md                    # Unreleased -> Changed 增加同步记录
```

**Structure Decision**: 直接同步脚本、技能文档、`docs/development.md`、`package.json` 与 `CHANGELOG.md`，不涉及数据结构或接口定义，省略 `data-model.md` 与 `contracts/`。

## Complexity Tracking

无宪章偏离项。
