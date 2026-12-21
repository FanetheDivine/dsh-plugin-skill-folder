---

description: "Task list for Skill 检索相关度"
---

# Tasks: Skill 检索相关度

**Input**: Design documents from `specs/035-search-relevance/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/skill-search-output.md

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 可并行执行（不同文件、无未完成依赖）
- **[Story]**: 对应用户故事 US1、US2、US3
- 所有任务均给出仓库内文件路径

## Path Conventions

- 单包仓库：`src/`、`tests/`、`docs/` 位于仓库根目录。

## Phase 1: Foundational（词法基础）

**Purpose**: 提供中文词切分、英文整词匹配与通用动作词过滤的纯函数基础。

- [ ] T001 在 `src/search.ts` 定义通用动作词与停用词集合，覆盖 `get/read/fetch/list/show/check/open/call/run/execute` 与「读取/获取/查看/打开/列出/查找/搜索/使用/调用/运行/执行」，并保留现有英文停用词。
- [ ] T002 在 `src/search.ts` 使用 `Intl.Segmenter('zh-CN', { granularity: 'word' })` 实现 `queryTerms`：多字中文词整体保留，连续单字词段生成相邻二字组，英文数字保留复合形式，过滤通用动作词后去重。
- [ ] T003 在 `src/search.ts` 实现字段词匹配与计数纯函数：英文数字按 `[a-z0-9]+` 整词匹配，含 `+ # . _ -` 的复合词按字母数字边界匹配，中文按子串计数。
- [ ] T004 在 `tests/search.test.ts` 更新并补充 `queryTerms` 分词用例：中文按词切分、保留「飞书」、不产生「取消」、英文停用词、复合名称与通用动作词。

**Checkpoint**: 分词与匹配纯函数可独立单测。

---

## Phase 2: User Story 1 & User Story 2 - 检索相关度与按词匹配 (Priority: P1) 🎯 MVP

**Goal**: 示例查询命中 `lark-im` 并排第一；稀有词优先于通用词；英文整词与中文词边界正确；只返回有意义的结果。

**Independent Test**: 用合成技能夹具执行示例查询、英文子串查询与中文跨词边界查询，检查顺序、过滤与总数。

### Tests for User Story 1 & User Story 2

- [ ] T005 [US1] 在 `tests/search.test.ts` 增加接近真实规模的夹具，覆盖 `lark-im`、`lark-doc`、`lark-whiteboard`、`lark-slides`、`arkcli-*`、`blueai-*` 等技能，断言示例查询 `lark-im` 排第一、总数不超过 10、无关技能不出现。
- [ ] T006 [US1] 在 `tests/search.test.ts` 增加稀有词与覆盖系数用例：只命中一个专有词的技能排在只命中多个广泛出现词的技能之前；命中更多专有词的技能优先；只命中通用动作词返回空结果。
- [ ] T007 [US2] 在 `tests/search.test.ts` 增加按词匹配用例：`get` 不命中 `target`/`widget`，`message` 命中独立词，`获取消息` 不命中只包含「取消」的技能，「消息」「图片」命中排在只有「内容」命中的技能之前。

### Implementation for User Story 1 & User Story 2

- [ ] T008 [US1] 在 `src/search.ts` 计算候选集合的 `df` 与 `idf = ln(1 + (N - df + 0.5) / (df + 0.5))`，按字段权重 `name: 100`、`whenToUse: 45`、`description: 25` 与 `tf / (tf + 1)` 计算单词得分。
- [ ] T009 [US1] 在 `src/search.ts` 移除按命中词数量排序，改为准确名称命中加 10000 分、专有词覆盖系数 `1 + 0.5 * 命中专有词数 / 专有查询词总数`，排序顺序为准确名称、总分、技能名。
- [ ] T010 [US1] 在 `src/search.ts` 以 `max(3, ceil(N * 0.10))` 判定广泛出现词；查询存在专有词时剔除只命中广泛出现词的结果，查询只含广泛出现词时保留；忽略 `df === 0` 的词。
- [ ] T011 [US2] 在 `src/search.ts` 用 `queryTerms` 与字段词匹配函数替换旧的二字组分词和 `includes` 匹配，保持 `whenToUse` 仅参与内部评分。
- [ ] T012 [US1] 调整 `tests/search.test.ts` 中既有排序、分页、稳定排序、文件夹列出与摘要截断用例以匹配新排序与过滤规则，并运行 `pnpm test:code --reporter=minimal --silent=passed-only`。

**Checkpoint**: US1 与 US2 的验收场景通过，现有检索行为无回归。

---

## Phase 3: User Story 3 - 检索契约稳定且输出精简 (Priority: P2)

**Goal**: `skill_search` 结果项只返回 `name` 与 `description`，顶层只返回 `results`、`more`、`complete`。

**Independent Test**: 检查工具输出 schema、执行结果与插件集成测试，确认无多余字段。

### Tests for User Story 3

- [ ] T013 [US3] 更新 `tests/search-tool.test.ts`：输出 schema 顶层只包含 `results`、`more`、`complete`，结果项只包含 `name`、`description`，删除可空字段断言，保留参数解析用例。
- [ ] T014 [US3] 更新 `tests/plugin.test.ts` 的工具执行断言：返回对象只含 `results`、`more`、`complete`，结果项只含 `name`、`description`，不再出现 `folder`、`total`、`match`。

### Implementation for User Story 3

- [ ] T015 [US3] 在 `src/search.ts` 精简 `SearchHit` 为 `name` 与 `description`，移除 `whenToUse`、`folder`、`match` 输出字段，保留内部文件夹范围过滤与分页。
- [ ] T016 [US3] 在 `src/search-tool.ts` 精简输出类型与 schema：顶层仅 `results`、`more`、`complete`，结果项仅 `name`、`description`；渲染文本保留加载指引与 `complete === false` 重试提示。
- [ ] T017 [US3] 更新 `src/search-tool.ts` 的 `execute` 返回映射，移除 `query`、`folder`、`total`、`offset` 回显字段，并运行 `pnpm test:code --reporter=minimal --silent=passed-only`。

**Checkpoint**: 输出契约与 `contracts/skill-search-output.md` 一致。

---

## Phase 4: Polish（文档、构建与交付）

**Purpose**: 同步文档、运行完整门禁并完成交付。

- [ ] T018 [P] 更新 `docs/how-it-works.md` 的「检索」段落，记录分词、整词匹配、评分、通用词判断、过滤与精简输出。
- [ ] T019 [P] 更新 `docs/known-risks.md`，记录 `Intl.Segmenter` 词边界随 ICU 版本变化与经验阈值风险。
- [ ] T020 [P] 更新 `CHANGELOG.md` 的 `Unreleased` 条目，记录检索相关度修复与返回字段精简。
- [ ] T021 运行 `pnpm format && pnpm run full-check`，确认 typecheck、lint、代码单测、构建与产物测试全部通过。
- [ ] T022 按 `quickstart.md` 完成行为抽查与回归确认，勾选 `tasks.md` 并提交实现阶段。
- [ ] T023 推送分支、创建 PR、等待 CI 并合并到 `main`。

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → Phase 3 → Phase 4 顺序执行。
- T005-T007 测试先写并确认失败，再由 T008-T011 实现使其通过。
- T013-T014 输出契约测试先更新并确认失败，再由 T015-T017 实现。
- T018-T020 文档任务可并行。

## Implementation Strategy

- 先完成 Phase 1 与 Phase 2，验证检索相关度达到示例查询要求。
- 再完成 Phase 3 输出精简，最后跑完整门禁与交付。
