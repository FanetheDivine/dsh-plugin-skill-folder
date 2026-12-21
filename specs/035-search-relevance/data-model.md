# Data Model: Skill 检索相关度

**Feature**: `fix/035-search-relevance` | **Date**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

## 检索对象：技能摘要

| 字段 | 用途 | 是否输出 |
| --- | --- | --- |
| `name` | 整词/名称匹配、准确名称加分、排序 tie-break | 是 |
| `description` | 词法匹配与词频统计、截断后输出 | 是 |
| `whenToUse` | 词法匹配与词频统计 | 否 |
| `invocation.modelInvocable` | 过滤不可由模型调用的技能 | 否 |
| 所属文件夹 | 文件夹范围过滤与内部归属 | 否 |

## 查询词

| 属性 | 说明 |
| --- | --- |
| `text` | 规范化后的词，中文、英文数字或复合词 |
| `df` | 候选技能集合中包含该词的技能数 |
| `idf` | `ln(1 + (N - df + 0.5) / (df + 0.5))` |
| `specific` | `0 < df < max(3, ceil(N * 0.10))` 时为专有词，否则为广泛出现词 |

### 查询词生成规则

1. 规范化：NFKC + 小写。
2. 连续汉字串交给 `Intl.Segmenter('zh-CN', { granularity: 'word' })`；多字词保留，连续单字词段生成相邻二字组。
3. 英文数字词保留 `[a-z0-9]+` 与 `+ # . _ -` 复合形式。
4. 去掉通用动作词与停用词。
5. 去重；`df === 0` 的词不参与评分。

## 相关度分数

| 组成 | 规则 |
| --- | --- |
| 词权重 | `idf × 字段权重 × tf / (tf + 1)` |
| 字段权重 | `name: 100`，`whenToUse: 45`，`description: 25` |
| 单词语义字段选择 | 同一查询词取命中字段中的最高分 |
| 专有词覆盖系数 | 查询含专有词时，总分乘以 `1 + 0.5 × 命中专有词数 / 专有查询词总数` |
| 准确名称加分 | 规范化技能名等于完整查询时加 10000 |
| 排序 | 准确名称命中优先，其次总分降序，最后技能名升序 |

## 过滤规则

1. 只保留 `invocation.modelInvocable === true` 的技能。
2. 提供 `folder` 时先限定到该文件夹成员。
3. 查询存在专有词时，剔除未命中任何专有词的结果；准确名称命中除外。
4. 查询只含广泛出现词时，不做专有词过滤。
5. 查询去词后为空时返回空结果；只有 `folder` 时按名称排序列出成员。

## 工具输出

```ts
interface SearchOutput {
  results: { name: string; description: string }[];
  more: boolean;
  complete: boolean;
}
```

- `results` 按 `offset` 与 `limit` 切片，`description` 按 `descriptionMaxLength` 截断。
- `more` 表示当前页之后仍有结果。
- `complete` 透传技能快照完整性。
