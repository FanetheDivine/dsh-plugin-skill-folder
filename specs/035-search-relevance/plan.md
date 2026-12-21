# Implementation Plan: Skill 检索相关度

**Branch**: `fix/035-search-relevance` | **Date**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/035-search-relevance/spec.md`

**Status**: Waived

## Open Decisions

无待确认决策。

## Clarifications

### Session 2026-12-21

- 用户确认全部规格问题按推荐结论执行，并要求自行推进实现、验证、提交 PR 与合并，因此计划评审门禁按用户授权记为 Waived。
- [P-001] 中文分词使用 Node 内置 `Intl.Segmenter` 的词切分；连续单字词段生成相邻二字组以保留「飞书」这类专有名词。理由见 [research.md](./research.md) R-001。
- [P-002] 英文数字词按完整词匹配；含 `+ # . _ -` 的复合词按字母数字边界匹配；中文词按子串匹配。`whenToUse` 只参与内部评分。
- [P-003] 评分使用稀有度 IDF、字段权重、词频饱和与专有词覆盖率系数；排序顺序为准确名称、总分、名称。
- [P-004] 通用动作词使用固定词表；广泛出现词按当前候选集合的文档频率判定，阈值 `max(3, ceil(N * 0.10))`；查询含专有词时剔除只命中广泛出现词的结果。
- [P-005] 工具输出只保留 `results`、`more`、`complete`；结果项只保留 `name`、`description`，渲染文本保留加载指引与不完整提示。
- [P-006] 同步更新检索与工具测试、`docs/how-it-works.md`、`docs/known-risks.md` 与 `CHANGELOG.md`。

## Review Record

- 2026-12-21 | Decision: Waived | Scope: current full document | Open items: none | Risks: 通用词阈值与动作词表含经验参数；`Intl.Segmenter` 词边界随 ICU 版本可能微调；用户明确要求自行推进到合并 PR

## Summary

把 `skill_search` 从「命中词数量优先 + 子串匹配 + 二字组切分」改为按相关度加权排序的词法检索：中文按词切分，英文按整词匹配，通用动作词不参与匹配，广泛出现词降权并在存在专有词时剔除仅命中通用词的结果。输出精简为每个结果只含技能名与描述，顶层只含 `results`、`more`、`complete`。

## Technical Context

**Language/Version**: TypeScript 6.0，Node.js ≥ 24.9

**Primary Dependencies**: 运行期仅使用宿主提供的 cordis 与 schemastery；检索新增依赖 Node 内置 `Intl.Segmenter`，不新增 npm 包。

**Storage**: 无。每次检索基于技能摘要快照动态计算词频与文档频率。

**Testing**: vitest（`pnpm test:code`、`pnpm test:dist`）；`pnpm check`（typecheck、biome、代码测试）；`pnpm build`。

**Target Platform**: DSH 宿主服务端插件（`dist/index.mjs`），Node.js 24+。

**Project Type**: 单包 DSH 插件。

**Performance Goals**: 约 100 个技能、10 个查询词以内，单次检索在毫秒级完成；不读取技能正文、不持久化索引。

**Constraints**: 行为确定、可单测；只读技能摘要；保持参数校验、文件夹列出、分页、描述截断、模型可调用过滤与准确名称优先。

**Scale/Scope**: 改动集中在 `src/search.ts` 与 `src/search-tool.ts`；测试更新 `tests/search.test.ts`、`tests/search-tool.test.ts`、`tests/plugin.test.ts`；文档更新 `docs/how-it-works.md`、`docs/known-risks.md` 与 `CHANGELOG.md`。

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 检查项 | 结果 |
| --- | --- | --- |
| I. 宿主依赖版本 | 不新增或变更 `@deepseek-ai/*` 依赖 | 通过 |
| II. 测试同步 | 纯函数单测覆盖分词、匹配、评分、过滤、分页与输出；不测静态文案；不依赖本机环境 | 通过 |
| III. 文档结构 | `docs/how-it-works.md` 更新检索规则，`docs/known-risks.md` 记录分词风险，CHANGELOG 加 Unreleased 条目 | 通过 |
| IV. 质量门禁 | 阶段提交前 `pnpm format && pnpm check`，交付前 `pnpm format && pnpm run full-check` | 通过 |
| V. 公开引用 | 文档只使用仓库内相对路径与占位符 | 通过 |

**Complexity Tracking**: 无偏离。

## Project Structure

### Documentation (this feature)

```text
specs/035-search-relevance/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── skill-search-output.md
├── checklists/
│   └── requirements.md
├── issues.md
└── tasks.md
```

### Source Code (repository root)

```text
src/
├── search.ts          # 分词、匹配、IDF/字段/TF 评分、通用词过滤、分页
└── search-tool.ts     # 精简输出 schema、渲染与结果映射

tests/
├── search.test.ts     # 分词、整词匹配、相关度排序、过滤、分页、截断
├── search-tool.test.ts# 输出 schema、参数解析
└── plugin.test.ts     # 工具接线、精简输出、文件夹检索、完整性

docs/
├── how-it-works.md    # 检索流程与规则
└── known-risks.md     # 分词与经验阈值风险

CHANGELOG.md           # Unreleased 条目
```

**Structure Decision**: 保持单包结构。所有检索算法保留在 `src/search.ts` 的纯函数中，`src/search-tool.ts` 只负责参数解析、快照读取与输出映射。
