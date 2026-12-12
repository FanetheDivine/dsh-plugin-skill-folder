# Data Model: 升级 DSH 宿主依赖到 0.3.0-rc.1 与传递依赖规范

## 1. 依赖清单与锁文件一致性模型

| 实体 | 来源 | 约束 |
| --- | --- | --- |
| 直接 `dsh-*` 依赖 | `package.json` 的 `dependencies`/`devDependencies`/`peerDependencies`/`optionalDependencies` | 全部 `@deepseek-ai/dsh-*` 锁定为同一确切版本 `0.3.0-rc.1` |
| 直接 `cordis` / `schemastery` 依赖 | `package.json` | 与 `@deepseek-ai/dsh@0.3.0-rc.1` 的 `dependencies` 一致：`@deepseek-ai/cordis ~4.2.0`、`@deepseek-ai/cordis-plugin-loader ~1.2.0`、`@deepseek-ai/schemastery ~3.20.0` |
| 传递 `@deepseek-ai/*` 依赖与 peers | `pnpm-lock.yaml` 的 `packages:` 节 | 任意 `@deepseek-ai/*` 包名只允许解析为单一版本；全部 `@deepseek-ai/dsh-*` 必须等于目标 `dsh` 版本 |
| 最小发布年龄豁免清单 | `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` | 必须与 `pnpm-lock.yaml` 解析出的全部 `@deepseek-ai/*` 包（`<name>@<version>`）集合完全一致，无遗漏且无过期条目 |

## 2. 工具可见性与执行主机模型（`src/index.ts`、`src/search-tool.ts`）

| 运行模式 | `ctx.tools.get(TOOL_NAME, agent)` | `ctx.tools.get('run_code', agent)` | 折叠与检索判定 |
| --- | --- | --- | --- |
| Native 根注册表（`skill_search` 与 `skill` 均可见） | 返回定义 | `undefined` | 允许折叠；`hasSkillLoader` 为 `true` |
| Native 根注册表（`skill_search` 被禁用/限制） | `undefined` | `undefined` | 保持原生目录不变 |
| Native 根注册表（仅 `skill` 缺失） | 返回定义 | `undefined` | `hasSkillLoader` 为 `false`，调用 `skill_search` 报错 |
| PTC 根注册表（`run_code` 可见） | `undefined` | 返回 `run_code` 定义 | 允许折叠；`hasSkillLoader` 为 `true` |
| 无选中根注册表（抛 `TOOL_REGISTRY_UNAVAILABLE`） | 捕获异常视为 `undefined` | 捕获异常视为 `undefined` | 保持原生目录不变，不中断步骤 |

`skill_search` 工具定义设置 `host: 'independent'`，与原生 `skill` 工具一致。
