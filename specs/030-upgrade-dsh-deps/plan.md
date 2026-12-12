# Implementation Plan: 升级 DSH 宿主依赖到 0.3.0-rc.1 与传递依赖规范

**Branch**: `chore/030-upgrade-dsh-deps` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/030-upgrade-dsh-deps/spec.md`

**Status**: Approved

## Open Decisions

- 无

## Clarifications

### Session 2026-12-13

- 全部实现事实由技术探索（npm `0.3.0-rc.1` 升级指南与包源码解包检查）与用户对 `D-001`~`D-003` 的批准确认，详见 [research.md](./research.md)。

## Review Record

- 2026-12-13 | Decision: Approved | Scope: current full document | Open items: none | Risks: `0.3.0-rc.1` 实机测试在 `real-device-test` 中可能暴露宿主侧接口漂移（按实机测试阶段区分并最小处理）

## Summary

将 `@deepseek-ai/dsh-*` 依赖升级到 `0.3.0-rc.1`，同步对齐 `cordis` / `cordis-plugin-loader` / `cordis-plugin-include` / `cordis-plugin-group` / `cosmokit` / `schemastery` 及传递 `dsh-*` peers；把传递 peers 依赖对齐规则写入宪章原则 I 并在 `pnpm-workspace.yaml` 与 `tests/dependency-versions.test.ts` 中落地校验；同步适配 `src/`（工具根注册表与 PTC 兼容、`ToolDefinition.host`、React 19、`<包名>/client`）、`tests/`、`package.json`（React 19 与 `engines.node`）；在隔离 Node `>=24.22.3` 环境中完成 `0.3.0-rc.1` 实机测试并合并 PR 收尾。

## Technical Context

**Language/Version**: TypeScript 6.x、Node.js `^24.22.3 || >=26.13.1`、React 19 (`^19.3.1`)

**Primary Dependencies**: `@deepseek-ai/dsh-*` `0.3.0-rc.1`、`@deepseek-ai/cordis ~4.2.0`、`@deepseek-ai/cordis-plugin-loader ~1.2.0`、`@deepseek-ai/schemastery ~3.20.0`、React `^19.3.1`

**Storage**: N/A

**Testing**: vitest（`test:code`、`test:dist`）+ biome + `tsc --noEmit` + `real-device-test`（隔离 Node `>=24.22.3`）

**Target Platform**: DSH 宿主插件（desktop/web）

**Performance Goals**: N/A

**Constraints**: 全部直接与传递 `@deepseek-ai/*` 包对齐到单一版本并写入 `minimumReleaseAgeExclude`；遵循宪章原则 III 文档单一归属规则与原则 V 公开引用规则

**Scale/Scope**: 宪章、依赖配置、`src/`、`tests/`、`docs/development.md`、`CHANGELOG.md`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 结论 |
| --- | --- |
| I. 宿主依赖版本 | 通过：先修订宪章原则 I 补充传递 peers 与豁免清单规则，再使 `package.json`、`pnpm-workspace.yaml`、`pnpm-lock.yaml` 与 `tests/dependency-versions.test.ts` 全部对齐 `0.3.0-rc.1` |
| II. 测试同步 | 通过：同步更新 `tests/dependency-versions.test.ts`、`tests/support/primitives.ts`、`tests/plugin.test.ts`（覆盖 PTC 根与无根保护）、`tests/client-bundle.test.ts`，并完成真实宿主实机测试 |
| III. 文档结构 | 通过：传递 peers 硬约束仅写入宪章原则 I；`docs/development.md` 仅更新测试索引描述与环境最低 Node 版本说明；`docs/how-it-works.md` 同步当前 `host: 'independent'` 与 `/client` 现状；`CHANGELOG.md` 在交付前增加条目 |
| IV. 质量门禁 | 通过：每阶段及最终运行 `pnpm format && pnpm full-check` |
| V. 公开引用 | 通过：隔离 Node 与实机测试 profile 均建在仓库外用户目录，不向 git 引入任何本机绝对路径 |

## Project Structure

### Documentation (this feature)

```text
specs/030-upgrade-dsh-deps/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
.specify/memory/constitution.md      # 修订原则 I（v2.1.0）：纳入传递 peers 依赖对齐与豁免要求
package.json                         # 升级 dsh-* 0.3.0-rc.1、cordis 系、React 19、engines.node
pnpm-workspace.yaml                  # minimumReleaseAgeExclude 覆盖直接与传递 @deepseek-ai/* 包
pnpm-lock.yaml                       # pnpm install 重新生成并核验单版本
tsdown.config.ts                     # PLATFORM_MODULES 兼容包根与 /client 子路径
vitest.config.ts                     # primitives 别名兼容
src/index.ts                         # 适配 tool-registry-roots（PTC 根与无根保护）
src/search-tool.ts                   # 声明 host: 'independent'
src/client/*.ts(x)                   # 适配 /client 推荐入口与 React 19 类型
tests/dependency-versions.test.ts    # 校验直接与传递 @deepseek-ai/* 版本一致与豁免完整
tests/support/primitives.ts          # 适配 src/client/* 路径
tests/plugin.test.ts                 # 补充 PTC 根与无根异常保护测试
tests/support/plugin-ctx.ts          # 支持模拟 PTC 根与无根场景
tests/client-bundle.test.ts          # 兼容 /client 平台模块导入
tests/client.test.ts                 # 同步 /client 类型与 React 19 渲染测试
docs/development.md                  # 更新 Node 要求与测试描述
docs/how-it-works.md                 # 更新依赖归属与工具可见性说明
CHANGELOG.md                         # Unreleased 增加升级条目
```

**Structure Decision**: 延续现有模块结构，无新增目录；`contracts/` 不适用，跳过。

## Complexity Tracking

> 无偏离。
