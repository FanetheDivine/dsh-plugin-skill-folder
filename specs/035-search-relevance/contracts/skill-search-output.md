# Contract: `skill_search` 输出

**Feature**: `fix/035-search-relevance` | **Date**: 2026-12-21

## 返回结构

```json
{
  "results": [
    {
      "name": "lark-im",
      "description": "飞书即时通讯：收发消息和管理群聊…"
    }
  ],
  "more": false,
  "complete": true
}
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `results` | array | 当前页结果 |
| `results[].name` | string | 技能名 |
| `results[].description` | string | 按配置上限截断的摘要描述 |
| `more` | boolean | 当前页之后仍有结果 |
| `complete` | boolean | 检索快照是否完整 |

## 不包含的字段

- 顶层不返回 `query`、`folder`、`total`、`offset`。
- 结果项不返回 `whenToUse`、`folder`、`match`。

## 渲染文本

- 在 JSON 后附加：`These are discovery summaries only. Load applicable instructions with skill({name: "exact-name"}).`
- `complete === false` 时追加：`Discovery was incomplete; retry before concluding a skill is absent.`

## 参数

参数 `query`、`folder`、`limit`、`offset` 与校验错误保持不变。
