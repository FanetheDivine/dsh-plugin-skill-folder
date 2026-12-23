# Feature Specification: 同步模板发布轮询脚本与安静构建配置

**Feature Branch**: `chore/038-sync-template-updates`

**Created**: 2026-12-23

**Status**: Draft

**Input**: User description: "同步插件模板仓库最近两个 commit（e139547 与 f6e419f）的有效更新：将 wait-ci-run.sh 从 .specify/scripts/ 移入 .dsh/skills/release/scripts/，新增 wait-npm-version.sh，更新 release/SKILL.md 与 docs/development.md，并为 package.json 的 dev 与 build 脚本增加 tsdown --logLevel warn。"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 发布技能内聚维护 CI 与 npm 版本轮询脚本 (Priority: P1)

维护者在 `main` 分支使用 `release` skill 发版时，通过技能目录内的 `./scripts/wait-ci-run.sh` 与 `./scripts/wait-npm-version.sh` 自动等待 CI 完成并轮询 npm 版本上线，无需手工等待或跨目录查找脚本。

**Why this priority**: 发布轮询脚本专用于 `release` 流程，内聚到技能目录并补齐 npm 版本轮询可消除手工重查并保持 `.specify/scripts/` 职责清晰。

**Independent Test**: 使用环境变量桩脚本在非 TTY 管道下运行 `.dsh/skills/release/scripts/wait-ci-run.sh` 与 `.dsh/skills/release/scripts/wait-npm-version.sh`，验证启动行、状态变化行、匹配退出与超时或错误退出；核对 `.dsh/skills/release/SKILL.md` 与 `docs/development.md` 引用路径一致。

**Acceptance Scenarios**:

1. **Given** `wait-ci-run.sh` 已移至 `.dsh/skills/release/scripts/wait-ci-run.sh`，**When** 查阅 `.specify/scripts/` 与 `docs/development.md`，**Then** `.specify/scripts/wait-ci-run.sh` 已移除，`.specify/scripts/` 列表不包含 `wait-ci-run.sh`。
2. **Given** 仓库 `package.json` 声明了包名与目标版本，**When** 以 `NPM_BIN` 桩脚本运行 `.dsh/skills/release/scripts/wait-npm-version.sh`，**Then** 启动输出一行目标包名、版本与轮询参数，观测版本变化时输出一行摘要，匹配目标版本后输出匹配结论并退出 0。
3. **Given** `NPM_BIN` 桩脚本持续返回旧版本或连续查询报错，**When** 达到 `--timeout` 或 `--max-errors` 上限，**Then** 脚本输出超时或错误诊断信息并以非零退出码退出。
4. **Given** 维护者阅读 `.dsh/skills/release/SKILL.md`，**When** 查看发版与失败处理步骤，**Then** 文档通过 `./scripts/wait-ci-run.sh <run-id>` 与 `./scripts/wait-npm-version.sh` 调用脚本并说明超时处理。

---

### User Story 2 - `pnpm dev` 与 `pnpm build` 收紧 tsdown 输出噪音 (Priority: P1)

开发者与 Agent 执行 `pnpm dev` 或 `pnpm build` 时，`tsdown` 仅输出警告与错误，消除例行 `info` 日志与清屏刷屏，同时保留 `tsc`、`test:dist` 与构建失败诊断。

**Why this priority**: `pnpm build` 是 `full-check` 与 CI 的必经步骤，减少 `tsdown` 冗余输出可避免关键报错被淹没并节省上下文。

**Independent Test**: 执行 `pnpm run build` 验证 `tsdown` 阶段无例行 `info` 日志且产物与 `test:dist` 正常通过；启动 `pnpm run dev` 确认无启动横幅与体积表输出且产物生成完整。

**Acceptance Scenarios**:

1. **Given** `package.json` 的 `scripts.build` 为 `tsdown --logLevel warn && tsc -p tsconfig.build.json && pnpm run test:dist --reporter=minimal --silent=passed-only`，**When** 运行 `pnpm run build`，**Then** `tsdown` 阶段不输出例行 `info` 信息，`dist/` 产物与类型声明完整生成，`test:dist` 正常执行且退出码为 0。
2. **Given** `package.json` 的 `scripts.dev` 为 `tsdown --watch --logLevel warn`，**When** 运行 `pnpm run dev` 并完成首次构建，**Then** `tsdown` 跳过启动横幅、配置摘要与体积报告，`dist/index.mjs` 与 `dist/client.js` 正常输出。

---

### Edge Cases

- 同步 `package.json` 脚本参数时，保留本仓库的包名、版本号、图标导出、`dsh.client.inject`、`engines.node` 与 `devDependencies`。
- `wait-npm-version.sh` 支持通过 `--package`、`--version`、`--interval`、`--timeout`、`--max-errors` 显式覆盖默认参数，参数非法时立即退出非零。
- 轮询期间遭遇单次或少于 `--max-errors` 次数的 npm 查询失败后恢复，错误计数归零并继续轮询直至匹配或超时。
- 若 `tsdown` 在 `build` 或 `dev` 中遇到语法错误或打包告警，错误与警告信息正常输出且 `build` 返回非零退出码。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `.specify/scripts/wait-ci-run.sh` MUST 迁移至 `.dsh/skills/release/scripts/wait-ci-run.sh`，并从 `.specify/scripts/` 移除原文件。
- **FR-002**: `.dsh/skills/release/scripts/wait-npm-version.sh` MUST 新增用于轮询 npm 注册表版本直到与目标版本一致，默认从仓库根目录 `package.json` 读取 `name` 与 `version`。
- **FR-003**: `.dsh/skills/release/scripts/wait-npm-version.sh` MUST 遵守非 TTY 管道安全与克制输出规则：启动输出 1 行、观测版本变化输出 1 行、未变化周期输出 0 行、匹配或超时或错误超限时输出结论与对应退出码。
- **FR-004**: `.dsh/skills/release/SKILL.md` MUST 更新为通过 `./scripts/wait-ci-run.sh <run-id>` 与 `./scripts/wait-npm-version.sh` 调用脚本，并在失败处理表中说明 npm 版本轮询超时处理。
- **FR-005**: `docs/development.md` 的 `.specify/scripts/` 说明列表 MUST 移除 `wait-ci-run.sh`。
- **FR-006**: `package.json` 的 `scripts.dev` MUST 更新为 `tsdown --watch --logLevel warn`，`scripts.build` MUST 更新为 `tsdown --logLevel warn && tsc -p tsconfig.build.json && pnpm run test:dist --reporter=minimal --silent=passed-only`。
- **FR-007**: `package.json` 中与 `dev` 和 `build` 无关的本仓库字段 MUST 保持不变。
- **FR-008**: `CHANGELOG.md` 的 `## Unreleased` 下 MUST 记录本次同步变更。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `.dsh/skills/release/scripts/` 包含 `wait-ci-run.sh` 与 `wait-npm-version.sh`，`.specify/scripts/wait-ci-run.sh` 不再存在。
- **SC-002**: 使用桩脚本执行 `wait-ci-run.sh` 与 `wait-npm-version.sh` 的成功路径与失败/超时路径，启动行、变化行、终态输出与退出码均符合预期。
- **SC-003**: 运行 `pnpm run build` 时 `tsdown` 阶段输出 0 行 `info` 日志，且 `pnpm format && pnpm run full-check` 退出码为 0。

## Assumptions

- 不新增针对 shell 脚本或静态文档的 Vitest 单测，遵循宪章原则 II 的测试范围约束。
- 变更不涉及插件运行时代码、前端 UI、宿主接口或 `dsh-*` 依赖版本变化，无需执行实机端到端测试。
- `speckit-worktree-create`、`speckit-specify`、`speckit-plan`、`speckit-tasks`、`speckit-implement` 与 `speckit-worktree-finish` 连续执行完成交付。
