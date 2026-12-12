# Research: 升级 DSH 宿主依赖到 0.3.0-rc.1 与传递依赖规范

## R-001 目标版本与包清单

**Decision**: 将 `@deepseek-ai/dsh-*` 锁定到 `0.3.0-rc.1`，`cordis` 系与 `schemastery` 对齐 `@deepseek-ai/dsh@0.3.0-rc.1` 声明的范围（`@deepseek-ai/cordis ~4.2.0`、`@deepseek-ai/cordis-plugin-loader ~1.2.0`、`@deepseek-ai/schemastery ~3.20.0`），`react` / `react-dom` 升至 `^19.3.1`，`@types/react` / `@types/react-dom` 升至 `~19.3`，`engines.node` 升至 `^24.22.3 || >=26.13.1`。

**Rationale**: npm 上 `@deepseek-ai/dsh` 的 `next` 标签为 `0.3.0-rc.1`；其依赖的 `dsh-client-*` 包在 0.3.0-rc.1 已改为基于 React 19 编译，且 `@deepseek-ai/dsh@0.3.0-rc.1` 要求 Node.js `^24.22.3 || >=26.13.1`。

**Alternatives Considered**: 停留在 `0.2.2-rc.5`（已处于当前状态，不满足升级到最新版本的要求）。

## R-002 传递 peers 依赖与宪章原则 I 修订

**Decision**: 修订 `.specify/memory/constitution.md` 原则 I（版本 `2.0.1 -> 2.1.0`，MINOR 扩展），要求全部直接与传递 `@deepseek-ai/*` 依赖（含 `cordis-plugin-include`、`cordis-plugin-group`、`cosmokit`、`schemastery` 及传递 `dsh-*` peers）与目标 DSH 版本对齐、在 `pnpm-lock.yaml` 中单一版本解析，并以 `<包名>@<解析版本>` 列入 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude`；同步扩展 `tests/dependency-versions.test.ts` 对 `package.json`、`pnpm-workspace.yaml` 与 `pnpm-lock.yaml` 做交叉校验。

**Rationale**: 2026-12-12 发布的 `0.3.0-rc.1` 涉及 `cordis@4.2.0`、`cordis-plugin-loader@1.2.0`、`cordis-plugin-include@1.2.0`、`cosmokit@1.10.0`、`schemastery@3.20.0` 及多个传递 `dsh-*` peer 包；只检查直接依赖会遗漏传递包，导致版本错位或安装被 `minimumReleaseAge` 阻塞。

**Alternatives Considered**: 仅在文档中口头说明（无法在 CI 与本地 `pnpm check` 自动拦截）。

## R-003 工具根注册表（`tool-registry-roots`）适配

**Decision**:
1. 在 `src/index.ts` 新增安全读取工具注册表的辅助逻辑：调用 `services.tools?.get(...)` 时捕获无根注册表异常（`TOOL_REGISTRY_UNAVAILABLE`）返回 `undefined`；判断工具在当前 Agent 是否可用时，Native 根注册表下直接读取 `'skill_search'` 与 `'skill'`，当根注册表为 PTC（`get('run_code', agent) !== undefined`）时判定两者对本插件作用域可用。
2. 在 `src/search-tool.ts` 中为 `skill_search` 添加 `host: 'independent' as const`，与宿主 `@deepseek-ai/dsh-tool-skill` 的 `skill` 工具保持一致。

**Rationale**: `0.3.0-rc.1` 中 `ctx.tools.get()` 查询选中根注册表，在 PTC 根注册表下只返回 `run_code`，直接调用 `get('skill', agent)` 与 `get('skill_search', agent)` 会返回 `undefined` 并在无根时抛错。`skill_search` 自身通过 `workingDirectory` 与 `skills.snapshot` 解析位置，声明 `host: 'independent'` 可在非本地执行主机选择下继续工作。

**Alternatives Considered**: 移除 `hasSkillLoader` 与 `searchVisible` 检查（会破坏原生受限作用域保持原样、缺原生加载器报错的现有契约与测试）。

## R-004 客户端 React 19 与 `<包名>/client` 适配

**Decision**:
1. 将 `src/client/*.ts(x)` 与 `tests/client.test.ts` 对 `@deepseek-ai/dsh-client-ui-primitives` 与 `@deepseek-ai/dsh-client-ui-slots` 的导入统一采用推荐的 `/client` 子路径（`declare module '@deepseek-ai/dsh-client-ui-slots/client'` 与值/类型导入），并在 `tsdown.config.ts`、`vitest.config.ts` 与 `tests/client-bundle.test.ts` 中同时覆盖包根与 `/client` 平台模块标识。
2. 更新 `tests/support/primitives.ts` 中已迁至 `src/client/*` 的源码导入路径，并确认组件与测试全部通过 `@types/react ~19.3` 类型检查与 `renderToStaticMarkup` 渲染测试。

**Rationale**: `0.3.0-rc.1` 升级指南明确 `ui-primitives` 与 `ui-slots` 已成为 `immediately: true` 动态插件包，推荐 `<包名>/client`，且 `dsh-client-ui-primitives` 源码路径已迁至 `src/client/*`；`dsh-client-modules` 的 `stripClientSuffix` 在浏览器运行时解析包根与 `/client` 到同一模块条目。

**Alternatives Considered**: 仅修改 `tests/support/primitives.ts` 路径而保留包根导入（可行，但同步迁至 `/client` 更贴合 `0.3.0-rc.1` 推荐写法，同时保持包根兼容）。

## R-005 隔离 Node 24.22.3+ 实机测试方案

**Decision**: 在系统全局 Node 为 `v24.9.0` 的情况下，实机测试阶段将官方 `node-v24.22.3`（或最新 `v24.x >= 24.22.3`）Windows x64 zip 解压到用户临时目录 `~/.dsh-local/node-v24`（仓库外），通过临时 `PATH` 前置运行 `setup-env.sh`、`run-test.mjs`、`gui-up.sh` 与 `browser-test.mjs`，测试结束后清理隔离 Node 目录与测试 profile。同时检查 `real-device-test` 脚本在 `0.3.0-rc.1` 宿主下的兼容性，如有宿主接口漂移仅按实测证据最小适配测试驱动。

**Rationale**: 遵循不修改系统全局 Node 的最小侵入要求，同时满足 `0.3.0-rc.1` 的 `engines.node`（`^24.22.3 || >=26.13.1`）并保证不向仓库引入本地路径。
