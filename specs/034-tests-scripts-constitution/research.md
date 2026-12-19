# Research: 迁移模板测试优化、四重隔离实机脚本、轮询脚本与宪章 v3.0.0

## 1. 现状核查（`dsh-plugin-skill-folder` vs `dsh-plugin-template@3658e9f`）

- **依赖版本差异**：本仓库锁定 `@deepseek-ai/dsh-*` 为 `0.3.0-rc.1`，模板为 `0.2.2-rc.5`。本仓库的 `@deepseek-ai/dsh-client-ui-primitives` 源码入口位于 `src/client/settings-form/form-model.ts`。
- **测试文件差异**：除模板清理的 7 类测试外，本仓库额外存在 `tests/rdt-scripts.test.ts`（对实机脚本与文档做源码字符串断言）与 `tests/client.test.ts` 中的 3 组纯逻辑测试（`parseSkillsPayload`、`moveMenuEntries`/`moveTargetOf`/`moveSelectedId`、`filterSkillNames`/`collapsedAfterRemoval`/`effectiveFolderCollapsed`/`allFoldersCollapsed`/`toggleAllFoldersCollapsed`）。
- **实机测试差异**：
  - 本仓库后端覆盖 `A1`、`B0`–`B9`（挂 `standard` agent preset、`skill_search`、目录折叠、目录去重与 `/api/skill-folder/skills` 路由），前端覆盖 `C1`–`C7`（插件页图标、配置页、拖拽/移动菜单、搜索选项）。
  - 四重隔离使用临时 `DSH_HOME` 后，如果测试机 `~/.agents/skills` 为空，全局技能可能为 0。在隔离 `$DSH_HOME/skills` 预置 `rdt-alpha` 与 `rdt-beta` 两个示例技能后，即使在空机器上也能稳定跑通全局技能依赖用例。
- **Spec Kit 流程差异**：本次暂时沿用旧 spec 流程，因此 `.dsh/skills/speckit-tasks/SKILL.md` 与 `.dsh/skills/speckit-worktree-finish/SKILL.md` 仅同步测试门禁与轮询脚本，保留现有的 `Review gate`、`Open Decisions` 与 `issues.md` 规则。

## 2. 技术决策

| 决策项 | 选择 | 理由 |
| --- | --- | --- |
| 前端纯逻辑测试组织 | 抽离 `src/client/folder-view.ts`（零 React/UI 依赖），并在 `tests/client-logic.test.ts` 中测试 | 允许 `tests/support/primitives.ts` 精简为仅导出 `SettingsFormModel`，同时保留全部纯逻辑边界测试 |
| 依赖版本锁校验 | 采用 `yaml` 解析，同时保留 `pnpm-lock.yaml` 单一版本解析检查 | 消除手写正则脆弱性，并延续本仓库对传递 `@deepseek-ai/*` 单一版本的严格守卫 |
| 实机隔离全球技能保底 | 在 `$DSH_HOME/skills` 下创建隔离示例技能 | 不触碰 `~/.dsh` 与 `~/.agents`，确保全隔离环境下 `B2`–`B9`、`C5`–`C7` 可确定性执行 |
