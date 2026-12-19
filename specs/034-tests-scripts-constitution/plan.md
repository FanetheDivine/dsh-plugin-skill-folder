# Implementation Plan: 迁移模板测试优化、四重隔离实机脚本、轮询脚本与宪章 v3.0.0

**Branch**: `refactor/034-tests-scripts-constitution` | **Date**: 2026-12-20 | **Spec**: [spec.md](./spec.md)

**Status**: Approved

## Open Decisions

无未决项。

## Clarifications

### Session 2026-12-20

- [P-001] Q: 前端视图纯逻辑函数放置于何处? -> A: 抽离至 `src/client/folder-view.ts`（无 React/UI 依赖），并在 `src/client/folder-page.tsx` 与 `src/client/skill-chip.tsx` 保持再导出，便于 `tests/client-logic.test.ts` 直接在纯 Node 环境验证输入输出与边界。

## Review Record

- 2026-12-20 | Decision: Approved | Scope: current full document | Open items: none | Risks: none（依用户自主交付授权执行）

## Summary

参考 `dsh-plugin-template` commit `3658e9f` 重构 `dsh-plugin-skill-folder` 的测试体系（清理非插件脚本、静态元数据与 `renderToStaticMarkup`/`makeClientCtx` 伪渲染测试，保留并补强纯函数边界单测与单一事实源最小发布防线），在 `.specify/scripts/` 新增克制输出轮询脚本并修复 `package.json` `release` 脚本顺序，将 `.dsh/skills/real-device-test/` 升级为四重隔离并保留本插件 `B0`–`B9` 与 `C1`–`C8` 端到端用例，并将 `.specify/constitution.md` 升级至 v3.0.0，同步模板、技能与文档。

## Technical Context

**Language/Version**: TypeScript 6.0 / Node.js >= 24.22.3 || >= 26.13.1 / Bash

**Primary Dependencies**: Vitest 4.1（纯 Node）、Playwright 1.65、`yaml` ^2.9.1、`@deepseek-ai/dsh-*` `0.3.0-rc.1`、`gh` CLI

**Storage**: 单元测试使用按用例隔离临时目录并在 `afterEach` 清理；实机测试使用隔离临时 `DSH_HOME` 与独立 `test-workspace`

**Testing**: `pnpm test:code`、`pnpm test:dist`、非 TTY 模拟 `WORKTREE_GH` 轮询验证、四重隔离 DSH 实机端到端验证

**Target Platform**: 跨平台（Windows Git Bash / Linux / macOS）

**Project Type**: DSH 插件（宿主入口 `dist/index.mjs` + 浏览器入口 `dist/client.js`）

**Performance Goals**: 纯 Node 单测迅速且确定性执行；轮询脚本未变化周期输出 0 行

**Constraints**: 不升级 `@deepseek-ai/dsh-*` 锁定版本（`0.3.0-rc.1`）；不引入 DOM 模拟库；保留当前项目旧 spec 流程的审查门禁机制

**Scale/Scope**: 删除 8 个废弃测试文件，抽离 1 个纯逻辑模块 `src/client/folder-view.ts`，新建 1 个单测文件 `tests/client-logic.test.ts`，重构 6 个测试及支持文件，新增 3 个轮询脚本与 `gui-down.sh`，重构 6 个实机脚本，升级宪章并同步模板、技能与文档

## Constitution Check

| 原则 / 条款 | Phase 0 前核查 | Phase 1 设计后复核 | 说明 |
| --- | --- | --- | --- |
| I. 宿主依赖版本 | PASS | PASS | 保持 `@deepseek-ai/dsh-*` 为 `0.3.0-rc.1`；新增 `yaml` devDependency；`dependency-versions.test.ts` 升级为标准 YAML 解析并保持单一版本锁校验 |
| II. 测试原则（v2.2.0 → v3.0.0） | DEVIATION（见 Complexity Tracking） | DEVIATION（见 Complexity Tracking） | 按用户指令迁移模板 commit `3658e9f` 并升级宪章至 v3.0.0 |
| III. 文档结构 | PASS | PASS | 遵循单一归属映射，交付前更新 `CHANGELOG.md` |
| IV. 质量门禁 | PASS | PASS | 交付前执行 `pnpm format && pnpm run full-check` 并升级原则 IV |
| V. 公开引用 | PASS | PASS | 全部文件仅使用公网 URL、仓库相对路径、占位符路径或 `127.0.0.1:<port>` |
| VI. 前端 UI 风格 | N/A | N/A | 不改变前端 UI 视觉或交互实现 |
| VII. 脚本输出克制（本次新增） | PASS | PASS | `wait-*.sh` 与 `setup-env.sh` 遵循克制输出契约 |

## Project Structure

### Documentation (this feature)

```text
specs/034-tests-scripts-constitution/
├── spec.md
├── research.md
├── plan.md
├── data-model.md
├── quickstart.md
├── tasks.md
└── checklists/
    └── requirements.md
```

### Source Code & Governance Files

```text
.specify/
├── constitution.md
├── templates/tasks-template.md
└── scripts/
    ├── wait-pr-checks.sh
    ├── wait-pr-merge.sh
    └── wait-ci-run.sh
.dsh/skills/
├── speckit-tasks/SKILL.md
├── speckit-worktree-finish/SKILL.md
├── release/SKILL.md
└── real-device-test/
    ├── SKILL.md
    ├── references/{cases.md,pitfalls.md}
    └── scripts/{setup-env.sh,register-workspace.mjs,gui-up.sh,gui-down.sh,mock-provider.mjs,run-test.mjs,browser-test.mjs}
src/client/
├── folder-view.ts
├── folder-page.tsx
└── skill-chip.tsx
tests/
├── helpers.ts
├── support/{dist-freshness.ts,primitives.ts}
├── client-logic.test.ts
├── dependency-versions.test.ts
├── dist-freshness.test.ts
├── folder-form.test.ts
├── pack-report.test.ts
├── package-pack.test.ts
└── plugin.test.ts
docs/{development.md,i18n.md,known-risks.md}
package.json / tsdown.config.ts / vitest.config.ts / CHANGELOG.md
```

**Structure Decision**: 保持现有扁平目录布局，仅在 `src/client/` 增加无 UI 依赖的 `folder-view.ts` 与在 `tests/` 增加 `client-logic.test.ts`。

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
| --- | --- | --- |
| 偏离现行宪章 v2.2.0 原则 II「单元测试 MUST 使用模拟 `ctx`」 | 用户指令迁移模板 commit `3658e9f` 测试优化与宪章 v3.0.0，删除前端假 `ctx` 与伪渲染测试 | 保留 `makeClientCtx` 与 `renderToStaticMarkup` 违背纯函数测试原则 |
