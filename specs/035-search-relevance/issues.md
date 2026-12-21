<!-- 本文件由 speckit-intake 独占维护，其他命令只读。 -->

| ID | Date | Phase | Observed | Expected | Classification | Route | Target | Status | Notes | Artifacts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I-001 | 2026-12-21 | clarify | `skill_search` 结果项返回 `whenToUse`、`folder`、`match`，顶层还回显 `query`、`folder`、`offset` 等字段 | 只返回有意义的技能名与描述 | Spec Mismatch | speckit-specify | FR-009, FR-010, FR-008, US1/AC4, US3/AC1, US3/AC4, SC-005, SC-006 | Resolved | 2026-12-21 记录：用户要求返回值只保留 skillname 与 desc；2026-12-21 D-003 确认顶层保留 results/more/complete，规格修订已通过评审 | specs/035-search-relevance/spec.md |
| I-002 | 2026-12-21 | plan | SC-002 只列举中文词「消息」「图片」「内容」，与 US2/AC2 允许英文词 `message` 命中技能冲突 | 成功标准覆盖查询中的英文专有词 `message` | Spec Mismatch | speckit-specify | SC-002 | Resolved | 2026-12-21 自检发现；已更新 SC-002，行为范围不变 | specs/035-search-relevance/spec.md |
