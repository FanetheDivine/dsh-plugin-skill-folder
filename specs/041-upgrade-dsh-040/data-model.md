# Data Model: DSH 0.4.0-alpha.2 执行主机适配

## 实体定义

### 1. `SkillResourceBase`（技能资源基准位置）

来源：宿主 `@deepseek-ai/dsh-skill` `SkillSummary.resourceBase`。

| 变体 (`kind`) | 字段 | 说明 |
| --- | --- | --- |
| `directory` | `path: string`, `host?: string` | 目录基准；`host` 缺席表示本地主机，存在表示对应非本地执行主机标识 |
| `url` | `url: string` | 远程 URL 基准，不绑定特定主机 |
| `opaque` | `description: string` | 宿主不透明资源基准 |

### 2. `SkillLookupContext`（技能查找上下文）

由 `resolveSkillLookup(services, agent, signal)` 根据宿主 `workingDirectory` 与 `execHostPolicy` 构造。

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `cwd` | `string \| undefined` | 传给 `skills.snapshot` 的工作目录；有非本地主机时取 `host.cwd`，否则取 `workingDirectory.ensure` |
| `host` | `string \| undefined` | 执行主机标识 `host.id`；本地主机或未提供 `workingDirectory.host` 时为 `undefined` |
| `hostIsOnlyMachine` | `boolean \| undefined` | 是否处于仅执行主机模式；仅当 `host !== undefined` 且 `execHostPolicy.canSwitchHosts(session) === false` 时为 `true` |
| `scope` | `object \| undefined` | 当前 `agent` 作用域 |
| `signal` | `AbortSignal \| undefined` | 中止信号 |

## 校验与过滤规则

### 1. 主机可用性判定 `isUsableOnHost(lookup, skill)`

- 当 `lookup.host === undefined` 或 `lookup.hostIsOnlyMachine !== true` 时，返回 `true`。
- 当 `lookup.host !== undefined` 且 `lookup.hostIsOnlyMachine === true` 时：
  - `skill.resourceBase === undefined`：返回 `true`。
  - `skill.resourceBase.kind === 'url'`：返回 `true`。
  - `skill.resourceBase.kind === 'directory'`：仅当 `skill.resourceBase.host === lookup.host` 时返回 `true`。
  - `skill.resourceBase.kind === 'opaque'`：返回 `false`。

### 2. 跨主机全局技能路径判定 `isGlobalSummary(skill, globalSkills)`

- 若 `!skill.source.startsWith('project-')`，返回 `true`。
- 若 `skill.path === undefined`，返回 `false`。
- 仅当 `globalSkills` 中存在满足以下全部条件的条目时返回 `true`：
  - `candidate.name === skill.name`
  - `candidate.path !== undefined` 且路径规范化后一致
  - `resourceBase` 为 `directory` 时的所属 `host` 一致（同为 `undefined` 或同为相等的 `host` 字符串）
