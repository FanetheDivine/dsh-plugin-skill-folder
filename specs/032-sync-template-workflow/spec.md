# Feature Specification: 同步模板 Spec Kit 流程与前端 UI 原则

**Feature Branch**: `refactor/032-sync-template-workflow`

**Created**: 2026-12-17

**Status**: Approved

**Input**: User description: "要求完全同步模板的 spec 变更，包括前端和移除 `.specify` 上游外壳两个主要部分。完全自行推进，包括合并 PR 和收尾。"

## Open Decisions

无。

## Clarifications

### Session 2026-12-17

- [D-001] Q: 同步范围包含哪些模板变更？ -> A: 同步模板 PR #28、#29、#30、#31 及其之前的流程相关变更，包括 `speckit-intake`、阶段提交规则、宪章原则 VI 与精简 `.specify/` 外壳。
- [D-002] Q: 是否复制模板的 `specs/` 与变更记录？ -> A: 不复制。本仓库保留自己的 spec 编号与历史，在 `specs/032-sync-template-workflow/` 记录本次同步。
- [D-003] Q: 本仓库自有的宪章与文档定制如何处理？ -> A: 保留插件相关原则、README 规则与文档内容；只新增原则 VI，并同步路径、流程、维护说明与文件地图。
- [D-004] Q: 前端代码是否按原则 VI 改造？ -> A: 不改造。模板 030 只新增约束与文档链接，保持 `src/client/` 与测试不变。
- [D-005] Q: worktree 脚本与测试是否同步模板最新行为？ -> A: 同步。包含 `sync-main.sh --prepare`、放弃模式关闭 PR 与删除远程分支、新脚本路径与对应测试。
- [D-006] Q: 审查门禁如何完成？ -> A: 用户明确要求完全自行推进，本次规格与计划经由 Agent 自审后按 `Approved` 记录。

## Review Record

- 2026-12-17 | Decision: Approved | Scope: current full document | Open items: none | Risks: 同步内容依赖模板 HEAD，后续模板变化需另行同步；用户授权自行推进并由最终 PR 统一验收

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Agent 按新主流程推进需求 (Priority: P1)

Agent 收到需求后先生成 worktree，再由各 skill 按当前分支定位 feature 目录，直接读取 `.specify/` 中的模板与宪章，不再依赖 hook 配置与上游 bash 脚本。

**Why this priority**: 主流程入口与 skill 定位决定全部后续阶段能否在 Windows 与 Linux 上稳定推进。

**Independent Test**: 阅读 `AGENTS.md` 与 `.dsh/skills/speckit-*`，确认入口为 `speckit-worktree-create`，skill 无 hook 检查段且指向新路径。

**Acceptance Scenarios**:

1. **Given** 主工作区位于 `main`，**When** 执行 `speckit-worktree-create`，**Then** `.specify/scripts/create-worktree.sh` 创建 `<type>/<NNN>-<name>` 分支与 `worktrees/<NNN>-<name>` worktree。
2. **Given** 当前分支为 `refactor/032-sync-template-workflow`，**When** 执行 `speckit-specify` 或 `speckit-plan`，**Then** feature 目录解析为 `specs/032-sync-template-workflow/`。
3. **Given** 不在特性 worktree，**When** 执行需要 feature 目录的 skill，**Then** skill 停止并指引先执行 `speckit-worktree-create`。

---

### User Story 2 - 前端 UI 变更遵循 DSH 原生风格约束 (Priority: P1)

开发者或 Agent 修改插件前端 UI 时，按宪章原则 VI 保持 DSH 原生风格，优先在原有组件上微调并引用 DSH 自带组件与 CSS。

**Why this priority**: 前端直接嵌入 DSH 宿主，原生风格约束保证视觉与交互一致。

**Independent Test**: 阅读 `.specify/constitution.md` 原则 VI 与 `docs/development.md` 前端构建章节，确认约束归属宪章且文档只放链接。

**Acceptance Scenarios**:

1. **Given** 计划包含前端 UI 改动，**When** 执行 Constitution Check，**Then** 逐条核对原则 VI 的风格对齐与组件复用方案。
2. **Given** 特殊场景需偏离原则 VI，**When** 编写计划，**Then** 在 `plan.md` 的 Complexity Tracking 记录理由与风格对齐方式。

---

### User Story 3 - 中途 issue 由 `speckit-intake` 统一记录与分流 (Priority: P2)

流程途中收到用户、子代理汇报或自行发现的缺陷、新需求与需求更正时，先通过 `speckit-intake` 记录到 `issues.md` 并分流。

**Why this priority**: 任意来源的问题都需要可追踪记录与统一门禁。

**Independent Test**: 阅读 `AGENTS.md` 与 `.dsh/skills/speckit-intake/SKILL.md`，确认触发来源、英文状态枚举与收尾核对规则。

**Acceptance Scenarios**:

1. **Given** 任意阶段出现缺陷报告，**When** 执行 `speckit-intake`，**Then** 在 `specs/<NNN>-<name>/issues.md` 新增 `Open` 记录并给出分类与去向。
2. **Given** `issues.md` 存在 `Open` issue，**When** 执行 `speckit-tasks` 或交付收尾，**Then** 门禁阻止继续并要求解决或豁免。

---

### User Story 4 - 维护者只维护一套流程资产 (Priority: P2)

维护者修改 skill、模板或 worktree 脚本时只改仓库内的一份文件，不再维护哈希清单或渲染源。

**Why this priority**: 减少同步负担与配置漂移。

**Independent Test**: 列出 `.specify/` 跟踪文件，确认只保留宪章、5 个模板、6 个脚本与配置；`docs/development.md` 的维护说明与新布局一致。

**Acceptance Scenarios**:

1. **Given** 本变更完成，**When** 运行 `git ls-files .specify`，**Then** 恰好列出 13 个文件。
2. **Given** 维护者修改 worktree 脚本，**When** 运行 `pnpm test:code`，**Then** worktree 与 sync-main 测试从新路径运行并通过。

### Edge Cases

- 旧 worktree 基于旧布局提交创建：合并 `origin/main` 后按新路径继续工作。
- 分支名不含 `<NNN>-` 段：需要 feature 目录的 skill 停止并给出指引。
- 宿主缺少 gh 或远程不可达：放弃模式完成本地清理后退出 5，并在 `WARNINGS` 中报告未完成步骤。
- 非前端变更：Constitution Check 将原则 VI 标记为不适用。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `.specify/` MUST 只保留 `constitution.md`、`worktree-config.yml`、`templates/` 下 5 个模板与 `scripts/` 下 6 个脚本。`memory/`、`extensions/`、`extensions.yml`、`integrations/`、`workflows/`、`scripts/bash/`、`init-options.json`、`integration.json` 与 `.specify/.gitignore` MUST 删除。
- **FR-002**: `.specify/scripts/` MUST 与模板 HEAD 保持一致：`create-worktree.sh` 读取 `../worktree-config.yml` 并校验 `.specify/scripts/create-worktree.sh`；`sync-main.sh` 支持 `--prepare`；`finish-worktree.sh --abandon` 关闭 open PR 并删除远程分支。
- **FR-003**: `.dsh/skills/speckit-*` MUST 与模板 HEAD 保持一致，包括新增 `speckit-intake`：删除全部 hook 检查段与上游 bash 脚本调用，按当前分支定位 feature 目录，直接读取模板与宪章，front matter 使用本地来源。
- **FR-004**: `tests/worktree-extension.test.ts` 与 `tests/sync-main.test.ts` MUST 从新路径运行脚本并同步模板最新行为测试。
- **FR-005**: 根目录 `.gitignore` MUST 删除 `.specify/extensions/*/.specify-dev/` 条目。
- **FR-006**: `.specify/constitution.md` MUST 新增原则 VI（前端 UI 风格），版本号由 `2.1.0` 升至 `2.2.0`，更新 `Last Amended` 与 Sync Impact Report，并保留本仓库既有原则与治理内容。
- **FR-007**: `AGENTS.md` MUST 同步模板的主工作区恢复规则、主流程表、issue 说明与提交规则；项目说明与文档索引保留本仓库内容并更新 `development.md` 条目描述。
- **FR-008**: `docs/development.md` MUST 同步原则 VI 链接、Spec Kit 流程表、维护 Spec Kit 流程、维护 worktree 脚本、相关测试说明与文件地图；插件特有章节保持不变。
- **FR-009**: 其他文档指向宪章的链接 MUST 指向 `../.specify/constitution.md`。
- **FR-010**: `CHANGELOG.md` MUST 增加 `Unreleased` 条目描述本次同步。
- **FR-011**: `src/` 运行时源码 MUST 保持不变。
- **FR-012**: 旧路径与 hook 残留搜索 MUST 为 0，`pnpm format && pnpm full-check` MUST 通过。

### Key Entities

- **宪章**：`.specify/constitution.md`，包含本仓库硬约束与新增原则 VI。
- **流程 skill**：`.dsh/skills/speckit-*`，共 12 个，包含 `speckit-intake`。
- **worktree 脚本**：`.specify/scripts/*.sh` 与 `.specify/worktree-config.yml`。
- **feature 目录**：`specs/<NNN>-<name>/`，由当前分支名推出。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `git ls-files .specify` 恰好列出 13 个文件。
- **SC-002**: 在 `specs/` 与 `changelogs/` 之外搜索旧 `.specify/` 路径与 hook 文本，结果为 0。
- **SC-003**: `.dsh/skills/speckit-*` 与模板 HEAD 对应文件无差异。
- **SC-004**: `.specify/constitution.md` 包含原则 VI，版本号为 `2.2.0`，`Last Amended` 为 `2026-12-17`。
- **SC-005**: `git diff main -- src/` 输出为空。
- **SC-006**: `pnpm format && pnpm full-check` 退出码为 0。

## Assumptions

- 模板 HEAD 为 `D:\Git\self\dsh-plugin-template` 的 `3ecd88a`（PR #31）。
- 本次同步只覆盖流程、约束、文档与脚本测试，不引入模板的 demo 源码与模板专属文档。
- 现有插件前端实现保持原样，后续前端需求再按原则 VI 评估。
