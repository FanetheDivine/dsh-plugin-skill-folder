# Implementation Plan: 升级 DSH 适配至 0.4.0-rc.1

**Branch**: `chore/042-upgrade-dsh-0-4-0-rc1` | **Date**: 2026-12-27 | **Spec**: [spec.md](./spec.md)

## Summary

将 `dsh-plugin-skill-folder` 的宿主依赖基线由 `0.4.0-alpha.2` 升级并锁定至 `0.4.0-rc.1`（含 `cordis@~4.3.0`、`cordis-plugin-loader@~1.3.0`、`schemastery@~3.21.0` 及 `pnpm-workspace.yaml` 冷却豁免同步），验证无编译与运行时兼容问题（如实机或构建阶段暴露问题则就地修复并补测），在四重隔离的真实 `@deepseek-ai/dsh@0.4.0-rc.1` 宿主完成后端与浏览器实机测试，随后更新 `CHANGELOG.md`、合并 PR 并执行 npm 发版。

## Technical Context

**Language/Version**: TypeScript 6.x (`target: es2024`, Node.js `^24.22.3 || >=26.13.1`, pnpm 11)

**Primary Dependencies**: `@deepseek-ai/dsh-*@0.4.0-rc.1`（devDependencies 类型/测试/构建对齐）、`@deepseek-ai/cordis@~4.3.0`、`@deepseek-ai/cordis-plugin-loader@~1.3.0`、`@deepseek-ai/schemastery@~3.21.0`、`@dnd-kit/core@6.3.1`、`react@^19.3.1`

**Storage**: 宿主 profile 配置（`cordis.patch.yml`）与内存快照；无新增持久化文件

**Testing**: `vitest`（`test:code` 与 `test:dist`）、`tsc`、`biome`、`playwright`（隔离实机浏览器测试 `real-device-test`）

**Target Platform**: DSH Host（Node.js ESM）与 DSH Web Client（Browser CJS 闭包工厂）

**Project Type**: DSH 双端插件（Host + Client）

**Performance Goals**: 保持现有 `agent/pre-step` 增量目录去重（`deriveMessages()`）与 CSS `[data-skill-folder-page]` 作用域隔离，不增加无关重排或重绘

**Constraints**: 严格遵守宿主实例共享（`cordis`/`schemastery` external）、`PLATFORM_MODULES` 白名单、四重隔离实机测试及单一 `@deepseek-ai/*` 锁文件解析

**Scale/Scope**: 依赖清单、锁文件、工作区冷却配置、`CHANGELOG.md` 与必要的兼容修复（按实际编译与实机反馈范围而定）

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 核对结果 | 说明 |
| --- | --- | --- |
| I. 宿主依赖版本 | 通过 | 全部 `@deepseek-ai/dsh-*` 锁定为 `"0.4.0-rc.1"`，`cordis` / `loader` / `schemastery` 与 `dsh@0.4.0-rc.1` 对齐，`pnpm-lock.yaml` 单一版本解析并同步写入 `minimumReleaseAgeExclude`。 |
| II-1. 测试范围 | 通过 | 测试覆盖插件自身行为、`dependency-versions` 与 `package-pack`，不测试 `README.md`、shell 脚本、静态文案与 CSS 字面值。 |
| II-2. 单元测试 | 通过 | `tests/dependency-versions.test.ts` 与全部纯逻辑单测在纯 Node 下运行；如修复兼容问题则同步补齐对应边界单测。 |
| II-3. 确定性 | 通过 | 单元测试不依赖宿主机软件，不跳过断言，不使用真实短延时。 |
| II-4. 实机验证 | 通过 | 通过 `.dsh/skills/real-device-test` 在四重隔离的 `0.4.0-rc.1` 真实 DSH 上完成 A1、B0–B9、C1–C8 端到端验证。 |
| II-5. 发布回归与升级提醒 | 通过 | `pnpm run full-check` 执行 `test:dist`（含 `package-pack` 与产物新鲜度）；本特性将直接执行隔离实机测试并汇报目标版本 `0.4.0-rc.1`。 |
| III. 文档结构 | 通过 | 仅在需要时更新归属文档，并在推 PR 前于 `CHANGELOG.md` 的 `## Unreleased` 增加条目。 |
| IV. 质量门禁 | 通过 | 交付前执行 `pnpm format && pnpm run full-check` 并确保退出码为 0。 |
| V. 公开引用 | 通过 | `specs/` 与全部跟踪文件仅记录公网 URL 与仓库相对路径。 |
| VI. 前端 UI 风格 | 通过 | 复用现有 DSH `ui-primitives`、`SettingsForm` 与 `--dsw-*` 令牌，无偏离。 |
| VII. 脚本输出克制 | 通过 | 本特性不新增长输出轮询脚本；`worktree-finish` 与 `release` 复用仓库已有克制输出脚本（`wait-pr-checks.sh`、`wait-pr-merge.sh`、`wait-ci-run.sh`、`wait-npm-version.sh`）。 |

### 函数边界清单

本次升级核对并覆盖的插件函数与模块边界（若无兼容变更则验证现有实现，若有修复则补充对应单测）：

| 模块 | 函数 / 边界 | 核对重点 |
| --- | --- | --- |
| `tests/dependency-versions.test.ts` | 依赖锁定与锁文件校验 | 锁定 `0.4.0-rc.1`、单一版本解析、`minimumReleaseAgeExclude` 无缺失与无残留 |
| `src/types.ts` & `src/index.ts` | `apply`、`agent/pre-step`、`resolveSkillLookup` | `0.4.0-rc.1` 下 `Context` / `Events` / `agent.session.deriveMessages()` / `workingDirectory.host` 类型与运行期兼容 |
| `src/catalog.ts` | `foldMessage`、`foldCatalog`、`presentedBodyOf` | 目录折叠结构与重发去重行为与 `dsh-tool-skill@0.4.0-rc.1` 一致 |
| `src/search-tool.ts` | `buildSearchTool`、`resolveArgs` | `tools` 注册、Schema 子集校验及参数/输出结构兼容 |
| `src/routes.ts` | `registerSkillsRoute`、`skillsResponse` | `connection.fetch.register` 与 `agentPresets.acquireScope` 路由返回正常 |
| `src/client/index.ts` & `src/client/folder-form.ts` | `apply`、`FolderForm` | `plugins.row.config`、`ctx.configForms`、`SettingsFormModel` 与 `PLATFORM_MODULES` 兼容 |

### 隔离实机场景（`real-device-test`）

- **阶段 A（宿主装载）**：`A1` 校验四重隔离、`@deepseek-ai/dsh@0.4.0-rc.1` 版本对齐、`dist/index.mjs` 哈希一致且插件激活。
- **阶段 B（后端链路）**：`B0–B9` 验证 `standard` preset 会话形态、`skill_search` 工具调用与报错边界、`<skill_folders>` 目录折叠、空配置退回、`GET /api/skill-folder/skills` 与完整性抖动下的目录去重。
- **阶段 C（浏览器交互）**：`C1–C8` 验证插件页开关与图标、配置页渲染、新建文件夹、搜索选项、未分组技能条目、键盘/鼠标移动菜单操作及控制台 `console.error` / `pageerror` 为 0。

## Project Structure

### Documentation (this feature)

```text
specs/042-upgrade-dsh-0-4-0-rc1/
├── spec.md              # 升级需求与验收场景
├── research.md          # 变更排查、API 评估与技术决策
├── plan.md              # 本实现计划
├── quickstart.md        # 本地校验、隔离实机与发布验证步骤
└── tasks.md             # 任务拆分（/speckit-tasks）
```

*(无新增领域数据模型与对外协议变更，故不生成 `data-model.md` 与 `contracts/`。)*

### Source Code (repository root)

```text
package.json                 # 更新 @deepseek-ai/* devDependencies 版本
pnpm-workspace.yaml          # 更新 minimumReleaseAgeExclude
pnpm-lock.yaml               # 重新解析并锁定单版本依赖树
CHANGELOG.md                 # 增加 Unreleased 变更条目
src/                         # 仅在 0.4.0-rc.1 出现兼容问题时修改
tests/                       # 仅在兼容修复时补充边界单测
```

**Structure Decision**: 保持现有双端插件目录结构，优先更新依赖声明与锁文件并完整跑通构建、单测与实机验证；若实机或构建暴露兼容问题，则在对应模块最小化修复并同步测试。

## Complexity Tracking

无宪章偏离。
