# 用例推导与报告

功能会变化，用例每轮现场推导。

## 推导方法

1. 列出改动：

   ```sh
   git log <上个 tag>..HEAD --oneline
   ```

   结合 CHANGELOG 判断每个改动是否涉及宿主交互：
   - 工具注册与执行：`skill_search` 的参数与输出。
   - 事件监听与中间件：`agent/pre-step` 中的目录折叠。
   - 配置解析与热更新：`folders`、`defaultLimit`、`descriptionMaxLength`。
   - 宿主服务调用，例如 `llm`、`skills`、`workingDirectory`、`connection`。
   - 前端展示：`plugins.row.config` 配置页。
2. 为每个交互设计 mock 脚本：哪一轮返回什么工具调用，注入什么错误。
3. 以会话落盘事件为依据写断言，覆盖成功与失败两条路径。
4. 每个用户可见的界面元素写一条浏览器流程，用元素断言和截图双重取证。

## 新增用例

- 后端用例：在 `run-test.mjs` 中加一个 `check('<编号> <名称>', fn)`。
- 新的模型行为：在 `mock-provider.mjs` 中加一个消息标记，例如 `SEARCH_CASE` 后面跟工具参数 JSON。
- 浏览器用例：在 `browser-test.mjs` 中加一个 `check`，并在 SKILL.md 阶段 3 的表格中加一行。

## 热更新验证

每次实机至少做一次，步骤固定：

1. 记录 GUI 进程号，确认插件已加载。
2. 修改 `src/search-tool.ts` 里 `presentCall` 的卡片标题文本。
3. 运行 `pnpm build`，等待宿主替换完成。
4. 在 GUI 里发送 `SEARCH_CASE:{"query":"skill"}` 并展开工具卡片。
5. 断言：卡片标题为新文本；GUI 进程号不变；会话可继续。

报告里单列一节记录结论与截图。

## 常用断言依据

| 依据 | 获取方式 |
| --- | --- |
| 插件状态 | `entry.fiber.state`：`2` 为已激活，`3` 为 `apply` 抛错 |
| 落盘事件 | `agent.session.snapshotEvents()`，按 `type` 过滤 |
| 工具结果 | `tool/result` 事件的 `data.message` |
| 工具报错 | `data.message.isError === true` 或 `data.error` 存在 |
| 模型请求 | `adapter.calls` 或 profile 目录的 `requests.jsonl` |
| 请求携带的工具 | 请求的 `tools` 字段 |
| 模型看到的技能目录 | 用户消息里的 `<available_skills>` 与 `<skill_folders>` 块 |
| 全局技能 | `app.get('skills').snapshot({})`，取 `invocation.modelInvocable` 为真的条目 |
| 同源路由 | `app.get('webServer').getOrigin()` 加 `connection.authenticatedUrl()` 换到的会话 cookie |

## 报告结构

```markdown
# 实机测试报告 <插件版本> <commit>

## 环境
- 宿主版本：
- 隔离 DSH_HOME：
- 隔离工作区：
- profile：
- 浏览器：

## 后端用例
| 用例 | 结果 | 关键断言 |

## 浏览器流程
| 流程 | 结果 | 截图 |

## 热更新验证
| 项目 | 结果 | 依据 |

## 发现的问题

## 产物
- results.json、browser-results.json、requests.jsonl、会话目录、截图路径
```
