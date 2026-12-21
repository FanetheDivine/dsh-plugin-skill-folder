# Quickstart: 验证 Skill 检索相关度

**Feature**: `fix/035-search-relevance` | **Date**: 2026-12-21

## 前置

- 在 worktree `worktrees/035-search-relevance`（分支 `fix/035-search-relevance`）内操作。
- `pnpm install` 已完成。

## 1. 单元测试

```sh
pnpm test:code --reporter=minimal --silent=passed-only
```

预期：

- 分词用例：中文按词切分并保留「飞书」，不产生「取消」；英文整词不命中子串。
- 排序用例：示例查询 `lark-im` 排第一；稀有词优先于多个常见词；通用动作词不产生结果。
- 输出用例：结果项只有 `name`、`description`；顶层只有 `results`、`more`、`complete`。
- 既有准确名称、文件夹列出、分页、截断、模型可调用过滤全部通过。

## 2. 静态检查与构建

```sh
pnpm format && pnpm run full-check
```

预期：typecheck、lint、代码单测、构建与产物测试全部通过。

## 3. 行为抽查

在测试夹具与真实技能目录上以 `limit: 10` 执行示例查询：

`读取飞书消息内容 获取消息图片 message get`

| 断言 | 期望 |
| --- | --- |
| 第一名 | `lark-im` |
| 结果总数 | 不超过 10 |
| 无关技能 | `arkcli-*`、`blueai-*` 不出现 |
| 结果字段 | 每项只有 `name` 与 `description` |
| 顶层字段 | 只有 `results`、`more`、`complete` |

## 4. 回归确认

- 准确技能名查询仍排第一。
- 文件夹名查询返回全部可用成员。
- 只有通用动作词时返回空结果。
- `docs/how-it-works.md`、`docs/known-risks.md` 与 `CHANGELOG.md` 已更新。
