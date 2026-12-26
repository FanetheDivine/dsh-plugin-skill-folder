# Implementation Plan: 升级并适配 DSH 0.4.0-alpha.2

**Branch**: `feat/041-upgrade-dsh-040` | **Date**: 2026-12-26 | **Spec**: [spec.md](./spec.md)

## Summary

将 `dsh-plugin-skill-folder` 的宿主依赖、构建外部化平台模块表、技能查找与目录折叠逻辑全面升级并适配至 `@deepseek-ai/dsh@0.4.0-alpha.2`。具体包括：锁定全套 `0.4.0-alpha.2` 依赖与 `minimumReleaseAgeExclude`；同步 `tsdown.config.ts` 的 `PLATFORM_MODULES`；在 `src/skills.ts` 与 `src/index.ts` 补齐 `workingDirectory.host`、`execHostPolicy.canSwitchHosts`、`hostIsOnlyMachine` 与 `resourceBase.host` 适配；同步 `.dsh/skills/real-device-test/scripts/run-test.mjs` 搜索断言并在隔离 `dsh@0.4.0-alpha.2` 上完成全量实机验收。

## Technical Context

**Language/Version**: TypeScript 6.0.3 (`target: es2024`, `strict: true`, `exactOptionalPropertyTypes: true`), Node.js >= 24.22.3 / >= 26.13.1

**Primary Dependencies**: `@deepseek-ai/cordis`, `@deepseek-ai/cordis-plugin-loader`, `@deepseek-ai/schemastery`, `@deepseek-ai/dsh-*` (`0.4.0-alpha.2`, devDependencies), `@dnd-kit/core`, `react`

**Storage**: 宿主 profile 配置（`folders`、`defaultLimit`、`descriptionMaxLength`、`alwaysGroup`）

**Testing**: Vitest (`pnpm test:code`, `pnpm test:dist`), Biome (`pnpm lint`), TypeScript (`pnpm typecheck`), 隔离实机测试（`real-device-test`）

**Target Platform**: DSH Host (Node.js ESM `dist/index.mjs`) + DSH Web Client (Browser CJS `dist/client.js`)

**Project Type**: DSH plugin (single repository with host + browser entrypoints)

**Performance Goals**: 单次技能快照查询与过滤在单步 `agent/pre-step` 与 `skill_search` 调用内完成，保持既有内存与耗时开销

**Constraints**: 全部 `@deepseek-ai/dsh-*` 直接依赖锁定同一确切版本 `0.4.0-alpha.2`；禁止将 `@deepseek-ai/cordis`、`@deepseek-ai/schemastery` 与平台模块打包进产物；四重隔离实机验证通过

**Scale/Scope**: 涉及 `package.json`、`pnpm-workspace.yaml`、`pnpm-lock.yaml`、`tsdown.config.ts`、`src/skills.ts`、`src/index.ts`、`tests/`、`.dsh/skills/real-device-test/scripts/run-test.mjs`、`docs/how-it-works.md` 与 `CHANGELOG.md`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

1. **原则 I（宿主依赖版本）**：`package.json` 的 `devDependencies` 中全部 `@deepseek-ai/dsh-*` 锁定为 `0.4.0-alpha.2`，`cordis` 系列对齐其依赖链，`pnpm-lock.yaml` 单一版本解析，全部 `@deepseek-ai/*` 条目列入 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude`。**通过**。
2. **原则 II（测试原则）**：
   - 函数边界清单：`isUsableOnHost`（无 `host`、`hostIsOnlyMachine !== true`、`resourceBase` 缺席/`url`/`directory` 同主机/异主机/`opaque`）、`isGlobalSummary`（不同主机同路径不误判、同主机同路径认回、缺失 `resourceBase` 兼容）、`resolveSkillLookup`（`host` 存在且可切换/不可切换/无 `execHostPolicy`、`host` 缺席回退 `ensure`、`workingDirectory.host` 缺席、`agent.session` 缺席）、`readSkills` 与 `agent/pre-step`（透传 `host`/`hostIsOnlyMachine` 并过滤不可用技能）。
   - 确定性：所有单测在纯 Node 环境下使用显式依赖注入与桩数据运行。
   - 隔离实机场景：在 `@deepseek-ai/dsh@0.4.0-alpha.2` 隔离宿主运行 `setup-env.sh`、`run-test.mjs`（A1, B0–B9）、`gui-up.sh` + `browser-test.mjs`（C1–C8）与 `gui-down.sh --clean`。
   - 打包与版本检查：`tests/dependency-versions.test.ts` 与 `tests/package-pack.test.ts`。**通过**。
3. **原则 III（文档结构）**：同步更新 `docs/how-it-works.md`（执行主机上下文与 `PLATFORM_MODULES` 说明）与 `CHANGELOG.md`。**通过**。
4. **原则 IV（质量门禁）**：交付前执行 `pnpm format && pnpm run full-check`。**通过**。
5. **原则 V（公开引用）**：所有文档与 `specs/` 仅引用 GitHub 公网 URL 与仓库内相对路径。**通过**。
6. **原则 VI（前端 UI 风格）**：前端界面未改动，保持宿主原生视觉与交互，并通过实机浏览器用例验证。**通过**。
7. **原则 VII（脚本输出克制）**：`run-test.mjs` 的修复沿用既有单行 `PASS`/`FAIL`/`SKIP` 输出格式。**通过**。

## Project Structure

### Documentation (this feature)

```text
specs/041-upgrade-dsh-040/
├── spec.md              # Feature specification
├── research.md          # Exploration & technical decisions
├── plan.md              # This implementation plan
├── data-model.md        # Lookup & resource-base data model
├── quickstart.md        # End-to-end verification guide
└── tasks.md             # Task breakdown
```

### Source Code (repository root)

```text
package.json                                       # 升级 @deepseek-ai/dsh-* 与 cordis 生态 devDependencies
pnpm-workspace.yaml                                # 同步 minimumReleaseAgeExclude
pnpm-lock.yaml                                     # 单一版本解析锁文件
tsdown.config.ts                                   # 同步 PLATFORM_MODULES
src/
├── index.ts                                       # 适配 workingDirectory.host / execHostPolicy 与 usable 过滤
└── skills.ts                                      # 补充 SkillResourceBase、isUsableOnHost 与跨主机全局判定
tests/
├── skills.test.ts                                 # 补充 isUsableOnHost 与跨主机 isGlobalSummary 边界测试
├── plugin.test.ts                                 # 补充非本地执行主机在 pre-step 与 skill_search 的集成测试
└── support/
    └── plugin-ctx.ts                              # 支持可选 workingDirectory.host 与 execHostPolicy 桩
.dsh/skills/real-device-test/scripts/
└── run-test.mjs                                   # 对齐 B2/B3 的精简输出断言
docs/
└── how-it-works.md                                # 同步执行主机与目录折叠说明
CHANGELOG.md                                       # 记录本次升级与兼容修复条目
```

**Structure Decision**: 保持现有单仓目录结构不变，将执行主机适配收敛在 `src/skills.ts` 与 `src/index.ts` 中，前端组件代码不涉及业务改动。

## Complexity Tracking

无偏离宪章项。
