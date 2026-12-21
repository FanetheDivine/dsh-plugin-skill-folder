# Feature Specification: 迁移模板 Spec 流程与对齐技能目录

**Feature Branch**: `chore/037-sync-template-spec`

**Created**: 2026-12-21

**Status**: Approved

**Input**: User description: "将插件模板 dsh-plugin-template 的 spec 流程完整迁移到本项目，并把模板 `.dsh/skills` 下的全部 skill 完整复制过来（以模板版本为准，与项目现有 skill 的差异按模板对齐）。自行推进到合并 PR（实现、验证、提 PR 并合并）。"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Agent 按新版 Spec Kit 主流程与精简技能推进需求 (Priority: P1)

开发者与 Agent 在本仓库调用 `.dsh/skills/speckit-*` 执行需求规格、澄清、设计、任务拆分、一致性分析、实现、issue 接纳与 worktree 收尾时，遵循模板 `be1267f` 的 7 步精简流程、`research.md` / `references/` 协作与防护护栏。

**Why this priority**: 旧版 12 个 `speckit-*` 技能包含已淘汰的 `speckit-checklist` 与冗余门禁模板，与模板最新协作流程不一致。

**Independent Test**: 逐一比对 `.dsh/skills/speckit-*` 与模板 `dsh-plugin-template`（`be1267f`）对应文件，确认 11 个 `speckit-*` 技能完全一致且 `speckit-checklist` 已移除。 `[Unit: Function I/O]`（通过静态文件比对与 `full-check` 门禁验证）

**Acceptance Scenarios**:

1. **Given** 仓库 `.dsh/skills/` 目录，**When** 完成同步，**Then** 11 个 `speckit-*` 技能（`speckit-analyze`、`speckit-clarify`、`speckit-constitution`、`speckit-converge`、`speckit-implement`、`speckit-intake`、`speckit-plan`、`speckit-specify`、`speckit-tasks`、`speckit-worktree-create`、`speckit-worktree-finish`）与模板 `be1267f` 逐字节一致，`.dsh/skills/speckit-checklist/` 已删除。
2. **Given** `.dsh/skills/real-device-test/` 与 `.dsh/skills/release/`，**When** 完成核对，**Then** 基础设施脚本保持与模板 `3658e9f..be1267f` 同步，本插件的实机测试断言与包名配置保持可用。

---

### User Story 2 - Spec 产物模板与项目文档同步新版流程 (Priority: P1)

维护者在仓库内阅读 `AGENTS.md`、`docs/development.md` 或初始化新特性的 `.specify/templates/` 时，看到统一的 7 步主流程、`research-template.md`、每步提交规则与精简产物模板。

**Why this priority**: 流程文档与模板若停留在旧版 8 步表与审查区块，会与新版 `speckit-*` 技能指令冲突。

**Independent Test**: 比对 `.specify/templates/`、`AGENTS.md` 与 `docs/development.md` 的流程章节，确认无旧 `speckit-checklist`、`checklist-template.md` 或旧门禁描述残留，且保留插件特有项目说明与依赖原则。

**Acceptance Scenarios**:

1. **Given** `.specify/templates/`，**When** 完成同步，**Then** 删除 `checklist-template.md`，新增 `research-template.md`，`spec-template.md` 与 `plan-template.md` 与模板 `be1267f` 完全一致。
2. **Given** `AGENTS.md` 与 `docs/development.md`，**When** 完成同步，**Then** 主流程表、通用澄清角色说明、每步提交规则、Spec Kit 维护章节与文件地图全部对齐新版流程，同时保留本插件的项目说明、文档索引与测试/代码结构说明。

---

### User Story 3 - 质量门禁、公开引用与变更记录合规 (Priority: P2)

项目维护者在合并 PR 前运行项目交付门禁，确认打包产物排除 `.specify/` 与 `.dsh/`、所有跟踪文件不含本地盘符路径、`CHANGELOG.md` 记录本次同步并完成 PR 交付。

**Why this priority**: 保证文档与流程同步不破坏包发布边界或仓库可移植性。

**Independent Test**: 运行 `pnpm format && pnpm run full-check` 退出码为 0，检索 `specs/037-sync-template-spec/` 及本次改动文件无本机绝对路径，完成 PR 创建、CI 通过与合并。

**Acceptance Scenarios**:

1. **Given** 同步完成的工作区，**When** 运行 `pnpm format && pnpm run full-check`，**Then** 类型检查、lint、源码单元测试、构建与产物测试全部通过。
2. **Given** 新增与修改的跟踪文件，**When** 检查路径引用与 `CHANGELOG.md`，**Then** 全部路径为公网 URL 或仓库相对路径，`CHANGELOG.md` 包含 `## Unreleased` 条目。

### Edge Cases

- `.dsh/skills/real-device-test/` 与 `.dsh/skills/release/` 位于 `.dsh/skills/` 下，包含本插件专属实机用例与包名；对齐模板时以保留插件运行可用性为边界，仅模板侧共用基础设施需保持最新。
- 历史归档文件 `specs/001-*` 至 `specs/036-*` 与 `changelogs/` 保留历史原貌，不回溯改写。
- 用户明确要求自行推进至合并 PR，因此规划、实施与交付合并流程依据宪章 Governance 第一优先级（用户明确要求）自动完成，并在交付报告中说明与 `speckit-worktree-finish`「留待评审合并」条款的优先级关系。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `.specify/templates/checklist-template.md` MUST 删除；`.specify/templates/research-template.md` MUST 按模板 `be1267f` 新增；`.specify/templates/spec-template.md` 与 `.specify/templates/plan-template.md` MUST 与模板 `be1267f` 完全一致。
- **FR-002**: `.dsh/skills/speckit-checklist/` MUST 删除；`.dsh/skills/speckit-analyze`、`speckit-clarify`、`speckit-constitution`、`speckit-converge`、`speckit-implement`、`speckit-intake`、`speckit-plan`、`speckit-specify`、`speckit-tasks`、`speckit-worktree-create`、`speckit-worktree-finish` 共 11 个技能的 `SKILL.md` MUST 与模板 `be1267f` 完全一致。
- **FR-003**: `.dsh/skills/real-device-test/` 与 `.dsh/skills/release/` MUST 保持本插件的包名与专属测试用例可用，同时确认与模板共用基础设施无遗漏更新。
- **FR-004**: `AGENTS.md` MUST 同步模板的 7 步主流程表、issue 说明与每步提交规则，同时保留本插件的 `# 项目说明` 与 `# 文档索引`。
- **FR-005**: `docs/development.md` MUST 同步模板的 `Spec Kit 流程` 表、`维护 Spec Kit 流程` 节与文件地图中 `.specify/templates/` 描述，同时保留本插件的测试列表与代码文件地图。
- **FR-006**: `.specify/constitution.md` MUST 保留本插件名称与原则 I 传递依赖条款；`src/` 与 `tests/` 运行时与测试代码 MUST 保持不变。
- **FR-007**: `CHANGELOG.md` MUST 在 `## Unreleased` 下新增本次同步条目；全部改动文件 MUST 符合宪章原则 V（禁止提交本机绝对路径）。
- **FR-008**: 交付前 MUST 通过 `pnpm format && pnpm run full-check`，并在 `specs/` 之外的文档与配置中确认无残留旧版 `speckit-checklist` 或 `checklist-template.md` 引用。

### Key Entities

- **Spec 流程技能（`.dsh/skills/speckit-*`）**: 驱动需求规格、澄清、设计、任务、分析、实现、issue 接纳与 worktree 收尾的 11 个技能定义。
- **Spec 产物模板（`.specify/templates/`）**: `spec-template.md`、`plan-template.md`、`research-template.md`、`tasks-template.md` 与 `constitution-template.md`。
- **流程文档（`AGENTS.md`、`docs/development.md`）**: 定义主流程步骤、提交规则与维护职责的仓库说明文档。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `.dsh/skills/speckit-*` 目录数量为 11，且全部文件与模板 `be1267f` diff 为空；`.dsh/skills/speckit-checklist` 不存在。
- **SC-002**: `.specify/templates/` 下 `spec-template.md`、`plan-template.md`、`research-template.md`、`tasks-template.md`、`constitution-template.md` 共 5 个模板与模板 `be1267f` diff 为空；`checklist-template.md` 不存在。
- **SC-003**: 在 `specs/` 与 `changelogs/` 之外搜索 `speckit-checklist` 与 `checklist-template.md`，匹配数为 0。
- **SC-004**: `git diff main -- src/ tests/` 输出为空。
- **SC-005**: `pnpm format && pnpm run full-check` 退出码为 0。
- **SC-006**: PR 创建、CI 检查通过并成功合并，主工作区同步至最新 `main` 且特性 worktree 与分支清理完成。

## Assumptions

- 模板参考基线为 `dsh-plugin-template` 仓库的当前 `main`（commit `be1267f`）。
- `.dsh/skills/real-device-test` 与 `.dsh/skills/release` 属于已按模板 `3658e9f` 转化并适配本插件测试与包名的技能，模板在 `3658e9f..be1267f` 未修改二者，本次保持其插件适配不变。
- 用户已授权全流程自主推进至合并 PR，各阶段按规格直接审定推进。
