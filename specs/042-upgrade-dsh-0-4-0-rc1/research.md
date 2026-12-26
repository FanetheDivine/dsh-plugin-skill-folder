# Research: 升级 DSH 适配至 0.4.0-rc.1

## External References

| Source | Public URL | Cached Path |
| --- | --- | --- |
| DSH `0.4.0-rc.1` Release | https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-rc.1 | — |
| DSH `0.4.0-alpha.3` Release | https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-alpha.3 | — |
| DSH `v0.4.0-alpha.3` LLM Type Map Upgrade Guide | https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-rc.1/docs/upgrade-guide/v0.4.0-alpha.3/llm-type-map-declarations/guide.md | — |
| DSH `tool-skill` Source (`dsh-v0.4.0-rc.1`) | https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-rc.1/packages/skill/tool-skill/src/index.ts | — |
| DSH `skill` Source (`dsh-v0.4.0-rc.1`) | https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-rc.1/packages/skill/skill/src/index.ts | — |
| DSH `Session` Interface (`dsh-v0.4.0-rc.1`) | https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-rc.1/packages/core/session/src/session.ts | — |
| DSH Client `PLATFORM_MODULES` (`dsh-v0.4.0-rc.1`) | https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-rc.1/packages/client/web/src/platform.ts | — |

## Repository Findings

- `package.json` 当前将 9 个 `@deepseek-ai/dsh-*` 开发依赖锁定为 `"0.4.0-alpha.2"`，并将 `@deepseek-ai/cordis`（`~4.2.2-alpha.4`）、`@deepseek-ai/cordis-plugin-loader`（`~1.2.2-alpha.4`）和 `@deepseek-ai/schemastery`（`~3.20.2-alpha.4`）作为开发依赖。
- `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 列出了当前 `pnpm-lock.yaml` 中的 26 个 `@deepseek-ai/*` 直接与传递依赖。
- `tests/dependency-versions.test.ts` 强制校验 5 项不变量：`@deepseek-ai/dsh-*` 直接依赖锁定同一确切版本、可选 `peerDependencies` 使用 `>=<目标版本>`、`pnpm-lock.yaml` 中全部 `@deepseek-ai/*` 单一版本解析且 `dsh-*` 版本一致、全部解析出的 `@deepseek-ai/*` 包列入 `minimumReleaseAgeExclude`、排除列表无过期条目。
- `src/types.ts` 仅从 `@deepseek-ai/cordis`、`@deepseek-ai/cordis-plugin-loader` 与 `@deepseek-ai/dsh-agent` 执行 type-only 导入；全仓不导入也不增强 `@deepseek-ai/dsh-llm`。
- `src/client/index.ts` 与前端组件仅从 `@deepseek-ai/dsh-client-locale/client`、`@deepseek-ai/dsh-client-ui-plugin-manager/client`、`@deepseek-ai/dsh-client-ui-renderer/client`、`@deepseek-ai/dsh-client-ui-settings/client`、`@deepseek-ai/dsh-client-ui-primitives/client`、`@deepseek-ai/dsh-client-ui-slots/client`、`@deepseek-ai/dsh-client-store` 与 `@deepseek-ai/cordis` 导入，未使用 `ctx.config`。
- `tsdown.config.ts` 的 `PLATFORM_MODULES` 与上游 `packages/client/web/src/platform.ts` 在 `dsh-v0.4.0-rc.1` 中的静态/动态平台模块清单一致。
- 上游 `dsh-v0.4.0-alpha.2` 至 `dsh-v0.4.0-rc.1` 全部 53 个提交中，核心变更包括：
  - PR #11237：`MessageSourceMap` 等映射表声明迁至 `@deepseek-ai/dsh-llm/types`（本插件未受影响）。
  - PR #11229 / #11230：Cordis `Context` 跨端隔离与门禁（`ctx.config` 移至 `client-config/client`、`dsh-tools/types` 拆分；本插件未使用 `ctx.config`，Client 侧未导入 Host 入口）。
  - PR #11244 / #11262：`@deepseek-ai/cordis` 升至 `~4.3.0`、`@deepseek-ai/cordis-plugin-loader` 升至 `~1.3.0`、`@deepseek-ai/schemastery` 升至 `~3.21.0`。
  - PR #11225 / #11226 / #11249：对话区与主题 CSS 性能优化，限制未限定类名/ID/属性的兄弟选择器作用域；本插件样式限定在 `[data-skill-folder-page]` 下且无此类选择器。
- `.dsh/skills/real-device-test/scripts/setup-env.sh` 会自动读取 `package.json` 中锁定的 `@deepseek-ai/dsh-*` 确切版本，并在隔离缓存目录安装同版本 `@deepseek-ai/dsh` 执行全套后端与浏览器实机测试。
- API 演进排查结果（`dsh-v0.4.0-rc.1`）：
  - `@deepseek-ai/dsh-tool-skill` 未提供目录折叠或变换钩子；新增字段 `excludedSkills` 会同时阻断 `skill` 工具与 `/name` 用户调用，不满足“折叠技能保持可加载”的核心需求，仍需通过 `agent/pre-step`（`{ prepend: true }`）改写目录。
  - `@deepseek-ai/dsh-session` 中 `eventAt` / `snapshotEvents` / `ownEvents` 标记为 `@deprecated`，而本插件使用的 `agent.session.deriveMessages()` 未弃用，仍为官方维护的增量缓存历史读取接口。
  - `@deepseek-ai/dsh-client-ui-plugin-manager`、`@deepseek-ai/dsh-client-ui-settings` 与 `@deepseek-ai/dsh-client-ui-primitives` 在 `0.4.0-rc.1` 未新增替代现有 `plugins.row.config`、`ctx.configForms`、`SettingsForm`、`SettingsFormModel`、`Menu`、`Tooltip`、`Switch`、`Tag`、`Button` 的新接口。

## Technical Decisions

### Decision 1: 依赖版本对齐范围

- **Decision**: 将 `package.json` 中全部 `@deepseek-ai/dsh-*` 的 `devDependencies` 锁定为 `"0.4.0-rc.1"`，并将 `@deepseek-ai/cordis`、`@deepseek-ai/cordis-plugin-loader` 与 `@deepseek-ai/schemastery` 分别更新为 `~4.3.0`、`~1.3.0` 与 `~3.21.0`，同时用新的 `pnpm-lock.yaml` 解析结果全量替换 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude`。
- **Rationale**: 与 npm 上的 `@deepseek-ai/dsh@0.4.0-rc.1` 清单及依赖链（`cordis@4.3.0`、`cosmokit@1.11.0`、`cordis-plugin-loader@1.3.0`、`schemastery@3.21.0`）严格对齐，满足 `tests/dependency-versions.test.ts` 的单一版本解析与冷却豁免校验。
- **Alternatives considered**: 仅更新 `dsh-*` 而不更新 `cordis` / `schemastery`，会导致锁文件与宿主实际解析的 `4.3.0` / `3.21.0` 出现多版本或冷却校验失败，因此不采用。

### Decision 2: 宿主新版本 API 评估与代码调整策略

- **Decision**: 保留当前基于 `agent/pre-step`（`{ prepend: true }`）、`agent.session.deriveMessages()`、`ctx.skills.snapshot`、`ctx.configForms.get` 与 `SettingsFormModel` / `ui-primitives` 的实现；仅在安装 `0.4.0-rc.1` 后依据真实 `tsc`、单测与隔离实机测试结果按需修复兼容问题。
- **Rationale**: 核查 `dsh-v0.4.0-rc.1` 源码后确认：`tool-skill` 未提供目录折叠钩子（`excludedSkills` 会连带禁用加载与 `/name`）；`agent.session.deriveMessages()` 未弃用且具增量缓存；`tsdown.config.ts` 的 `PLATFORM_MODULES` 与 `packages/client/web/src/platform.ts` 一致；UI 槽位与表单契约无替代接口。
- **Alternatives considered**: 改用 `tool-skill` 的 `excludedSkills` 隐藏已分组技能，会破坏“折叠后仍可用 `skill` 加载与 `/name` 调用”的核心功能边界；改用 `session.readEvents()` 自行重演表面节点，会失去 `deriveMessages()` 的官方增量投影与压缩同步语义，因此不采用。

### Decision 3: 隔离实机测试与发布流程

- **Decision**: 在升级依赖并确认 `pnpm format && pnpm run full-check` 通过后，执行 `real-device-test` 的全部阶段（A1、B0–B9、C1–C8）验证 `@deepseek-ai/dsh@0.4.0-rc.1` 实机行为，随后补充 `CHANGELOG.md` 的 `## Unreleased` 条目、合并 PR 并执行 `release` 发布新版本。
- **Rationale**: 满足用户授权的端到端推进要求，同时严格遵守四重隔离约束与仓库发布流程。
- **Alternatives considered**: 仅依赖静态类型检查与纯函数单测跳过实机验证，违反宪章原则 II 实机验证条款且无法发现宿主运行时漂移，因此不采用。
