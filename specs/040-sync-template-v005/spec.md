# Feature Specification: 同步模板 v0.0.5 工作流与实机脚本更新

**Feature Branch**: `chore/040-sync-template-v005`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "将模板仓库 0.0.4 至 0.0.5 的更新同步到当前插件仓库，沿用先前同步模板提交 e3f9322 的做法，保留本插件定制。"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 直接执行仓库全部 `.sh` 脚本与更新实机调用指引 (Priority: P1)

维护者在仓库根目录或脚本内部调用 `.specify/scripts/`、`.dsh/skills/release/scripts/` 与 `.dsh/skills/real-device-test/scripts/` 下的 `.sh` 脚本时，全部脚本均具备 `#!/usr/bin/env bash` 与 `100755` 可执行权限，文档、提示信息与脚本内部调用统一直接执行脚本路径，同时完整保留本插件的实机用例与隔离全局技能配置。

**Why this priority**: 直接执行约定消除跨平台 `bash` 前缀冗余与权限报错，且保护 `dsh-plugin-skill-folder` 的专属实机测试流程免于被模板示例覆盖。

**Independent Test**: 检查仓库 `.sh` 脚本的 Git 索引 mode 均为 `100755` 且首行为 `#!/usr/bin/env bash`，检查 `.dsh/` 与 `docs/` 不含多余 `bash` 脚本调用示例，直接执行脚本 `--help` 退出码为 `0` 且 `setup-env.sh`、`browser-test.mjs`、`SKILL.md`、`pitfalls.md` 保留全部插件定制。

**Acceptance Scenarios**:

1. **Given** 仓库内全部 `.specify/scripts/*.sh`、`.dsh/skills/release/scripts/*.sh` 与 `.dsh/skills/real-device-test/scripts/*.sh` 脚本，**When** 检查 Git 索引权限与脚本首行，**Then** 全部脚本均为 `100755` 且首行为 `#!/usr/bin/env bash`。 `[Unit: N/A — 仓库脚本静态属性检查]`
2. **Given** 维护者查阅 `.dsh/skills/real-device-test/SKILL.md`、`references/pitfalls.md` 与运行 `browser-test.mjs`、`setup-env.sh`，**When** 核对实机测试说明与调用方式，**Then** 命令片段与报错提示均使用直接路径执行，且完整保留 `rdt-alpha`/`rdt-beta` 全局技能预置、`standard` preset 配置及 `B0`–`B9`/`C1`–`C8` 定制用例。 `[Unit: N/A — 文档与脚本行为核对]`

---

### User Story 2 - 加固工作流脚本与单次 Node 轮询解析 (Priority: P2)

维护者使用 worktree 管理与 PR/CI 轮询脚本时，脚本能防止异常路径与重复交互误触发，并以更轻量的单次 Node 解析输出单行状态。

**Why this priority**: 消除 `create-worktree.sh` 孤儿远程分支风险、`finish-worktree.sh` 误删与长路径清理失败风险，以及 `wait-pr-merge.sh` 对已有评审状态或 bot 评论的误判。

**Independent Test**: 在隔离临时 Git 仓库中验证 `create-worktree.sh` 与 `finish-worktree.sh` 的路径校验与远程清理流程；使用模拟 `WORKTREE_GH` 桩脚本验证 `wait-pr-merge.sh`、`wait-pr-checks.sh` 与 `wait-ci-run.sh` 的轮询输出与退出码。

**Acceptance Scenarios**:

1. **Given** 目标 `worktrees/<NNN>-<slug>` 目录已存在，**When** 运行 `.specify/scripts/create-worktree.sh`，**Then** 命令在创建或推送远程分支前失败退出，远端不残留孤儿占号分支。 `[Unit: N/A — 隔离临时仓库 CLI 验证]`
2. **Given** 目标路径为未注册关联 worktree 目录，或 `--merged` 模式下远程分支删除失败，**When** 运行 `.specify/scripts/finish-worktree.sh`，**Then** 非关联目录被拒绝且返回非零；合法关联 worktree 先完成本地清理再删除远程分支，远程失败时退出码为 `5` 并记录 `WARNINGS`。 `[Unit: N/A — 隔离临时仓库 CLI 验证]`
3. **Given** PR 初始状态已有 `CHANGES_REQUESTED` 或轮询期间仅新增 bot 评论，**When** 运行 `.specify/scripts/wait-pr-merge.sh`，**Then** 跳过重复反馈等待合并直到人工评论或新变更请求或终态；`wait-pr-checks.sh`、`wait-pr-merge.sh` 与 `wait-ci-run.sh` 每轮循环仅调用一次 `node -e` 并保持克制输出。 `[Unit: N/A — 桩脚本 CLI 验证]`

---

### User Story 3 - 简化实机测试 CLI 与安全清理目录 (Priority: P3)

维护者在插件仓库根目录执行实机测试时，`setup-env.sh`、`gui-up.sh` 与 `gui-down.sh` 支持默认上下文参数与 `--help`，`gui-down.sh --clean` 在校验隔离不变量后安全删除 `RDT_RUN_ROOT`。

**Why this priority**: 减少日常实机验证传参负担，并防止 `--clean` 误删用户主目录、`~/.dsh` 或当前仓库。

**Independent Test**: 直接运行三个脚本的 `--help` 返回 `0`；在隔离临时运行目录中运行完整参数校验与 `gui-down.sh --clean` 安全拦截检查。

**Acceptance Scenarios**:

1. **Given** 当前目录为插件仓库根目录，**When** 执行 `setup-env.sh --export`、`gui-up.sh` 与 `gui-down.sh --clean`，**Then** 分别默认取当前仓库、`$RDT_PROFILE` 并停止进程后删除隔离 `$RDT_RUN_ROOT`。 `[Real-Device: DSH — 实机脚本命令行与隔离目录验证]`
2. **Given** `RDT_RUN_ROOT` 指向仓库路径、用户主目录或 `~/.dsh`，**When** 执行 `.dsh/skills/real-device-test/scripts/gui-down.sh --clean`，**Then** 脚本拒绝删除并以非零退出码终止。 `[Unit: N/A — 实机脚本安全边界 CLI 验证]`

---

### Edge Cases

- `setup-env.sh` 在缺失 `package.json` 的目录且未传仓库路径参数时退出码为 `1` 并提示错误。
- `gui-down.sh --clean` 在 `gui.pid` 不存在时仍继续执行隔离校验与运行目录清理，不在缺少进程文件时提前跳过 `--clean`。
- 历史 `specs/` 文档保持冻结快照状态，仅同步有效 skill、脚本与 `CHANGELOG.md` `## Unreleased`。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 全部仓库 `.specify/scripts/*.sh`、`.dsh/skills/release/scripts/*.sh` 与 `.dsh/skills/real-device-test/scripts/*.sh` 脚本 MUST 以 `#!/usr/bin/env bash` 开头并在 Git 索引中保持 `100755` 可执行权限。
- **FR-002**: `.dsh/skills/real-device-test/SKILL.md`、`references/pitfalls.md`、`scripts/browser-test.mjs`、`scripts/setup-env.sh`、`scripts/gui-up.sh` 与 `scripts/gui-down.sh` 的命令示例、提示文本与内部调用 MUST 直接执行脚本路径。
- **FR-003**: `.dsh/skills/real-device-test/SKILL.md`、`references/pitfalls.md`、`scripts/browser-test.mjs` 与 `scripts/setup-env.sh` MUST 保留本插件的全部专属定制（含隔离全局技能、`standard` preset 约定与 `B0`–`B9`/`C1`–`C8` 用例）。
- **FR-004**: `.specify/scripts/create-worktree.sh` MUST 在写入本地分支或推送远程分支前检查 `worktrees/<NNN>-<slug>` 路径是否已存在。
- **FR-005**: `.specify/scripts/finish-worktree.sh` MUST 校验目标为已注册的关联 worktree、使用 `core.longpaths=true` 保留清理错误输出、为 `fs.rmSync` 回退增加重试，并在 `--merged` 模式下先清理本地 worktree 与分支再删除远程分支（远程删除失败记录 `WARNINGS` 并退出 `5`）。
- **FR-006**: `.specify/scripts/wait-pr-merge.sh`、`.specify/scripts/wait-pr-checks.sh` 与 `.dsh/skills/release/scripts/wait-ci-run.sh` MUST 将每轮循环合并为单次 `node -e` 解析，且 `wait-pr-merge.sh` MUST 记录初始 `reviewDecision` 并过滤 bot 评论。
- **FR-007**: `setup-env.sh`、`gui-up.sh` 与 `gui-down.sh` MUST 支持 `--help`，`setup-env.sh` 支持默认当前仓库与 `--profile`，`gui-up.sh` 与 `gui-down.sh` 默认取 `$RDT_PROFILE`，`gui-down.sh` 支持 `--clean` 校验隔离不变量后删除 `$RDT_RUN_ROOT`。
- **FR-008**: `CHANGELOG.md` 的 `## Unreleased` MUST 补充本次模板同步的变更记录，且全仓交付门禁 `pnpm format && pnpm run full-check` MUST 退出码为 `0`。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 仓库内全部 14 个 `.sh` 脚本在 `git ls-files -s '*.sh'` 中均为 `100755` 且首行为 `#!/usr/bin/env bash`。
- **SC-002**: `.dsh/`、`.specify/` 与 `docs/` 下不再存在以 `bash <script>.sh` 形式调用仓库脚本的命令示例或内部调用。
- **SC-003**: 隔离临时仓库与桩脚本验证全部通过，本插件的 4 个定制文件保留全部专属能力。
- **SC-004**: `pnpm format && pnpm run full-check` 退出码为 `0`。

## Assumptions

- 同步范围限于模板 `0.0.4 -> 0.0.5`（对应 `docs/041` 与 `fix/042`）影响的工作流脚本、实机测试 skill 与脚本、以及相关权限位；模板自身的版本发布提交与模板历史 `specs/` 不合入本仓库。
- 当前插件仓库的 `package.json`、`src/`、`tests/` 与 `.dsh/skills/release/SKILL.md` 已是目标状态，无需调整。
