# Research: 迁移模板 Spec 流程与对齐技能目录

## Repository Findings

- `.specify/scripts/` 与 `.specify/worktree-config.yml` 已与模板 `dsh-plugin-template`（commit `be1267f`）完全一致。
- `.specify/constitution.md` 已在 `034-tests-scripts-constitution` 升至 v3.0.0，与模板一致；同时保留本插件的包名与传递 `@deepseek-ai/*` 依赖单一版本解析条款。
- `.specify/templates/` 相对模板存在四处差异：保留已移除的 `checklist-template.md`、缺少 `research-template.md`、`spec-template.md` 与 `plan-template.md` 仍包含旧版 `Open Decisions` / `Clarifications` / `Review Record` 区块及旧文档目录树。
- `.dsh/skills/speckit-*` 共 12 个目录仍停留在旧版流程，包含模板已删除的 `speckit-checklist`；模板侧在 PR #34（`1b35c59`）、`00b66b6` 与 PR #36（`be1267f`）已精简 11 个 `speckit-*` 技能并引入 `research.md`、`references/` 缓存及守护约束。
- `.dsh/skills/real-device-test/` 与 `.dsh/skills/release/` 已在 `034-tests-scripts-constitution` 与模板 `3658e9f` 对齐基础设施，且模板在 `3658e9f..be1267f` 未再改动这两个技能；二者差异仅在于本插件的包名（`dsh-plugin-skill-folder`）与专属端到端测试断言（`skill_search`、`<skill_folders>`、`web` preset 与隔离全局技能）。
- `AGENTS.md` 与 `docs/development.md` 的主流程表、提交规则与 Spec Kit 维护说明仍描述旧的 8 步流程、`speckit-clarify` 独立步骤、三门禁提交规则与 `templates/` 审查区块注释。
- `docs/how-it-works.md`、`docs/i18n.md`、`docs/known-risks.md` 与 `tests/` 不存在旧 Spec 流程的失效引用。

## Technical Decisions

### Decision 1: `.dsh/skills/` 中 `real-device-test` 与 `release` 的处理范围

- **Decision**: 完整对齐 11 个 `speckit-*` 技能并删除 `speckit-checklist`；保留 `.dsh/skills/real-device-test/` 与 `.dsh/skills/release/` 的本插件适配内容。
- **Rationale**: 模板中的 `real-device-test` 验证 `demo_echo` 工具、`release` 校验 `npm view dsh-plugin-template version`，直接覆盖会破坏本插件的实机测试与发版包名校验。两个技能的基础设施脚本在 `034-tests-scripts-constitution` 已对齐模板 `3658e9f`，模板后续未改动二者。
- **Alternatives considered**: 无条件覆盖 `.dsh/skills/` 全部 13 个目录（会导致 `real-device-test` 在本仓库全部失败且 `release` 包名错误，故拒绝）。

### Decision 2: `AGENTS.md` 与 `.specify/constitution.md` 的保留边界

- **Decision**: `AGENTS.md` 同步主流程表、issue 说明与提交规则，保留 `# 项目说明` 与 `# 文档索引` 的插件内容；`.specify/constitution.md` 保持当前 v3.0.0 内容不变。
- **Rationale**: `AGENTS.md` 顶部与模板专用 `template-conversion.md` 相关段落属于模板仓库特有说明；`.specify/constitution.md` 原则 I 的传递依赖条款对应 `tests/dependency-versions.test.ts` 的校验逻辑，其余原则与 Governance 表已与模板完全一致。
- **Alternatives considered**: 整文件替换 `AGENTS.md` 与 `.specify/constitution.md`（会丢失项目说明、文档索引与传递依赖校验规范，故拒绝）。
