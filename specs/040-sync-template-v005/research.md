# Research: 同步模板 v0.0.5 工作流与实机脚本更新

## Repository Findings

- 上一次模板同步提交 `123398e`（`fix/039`）对应模板 `e3f9322`；模板从 `e3f9322` 至 `v0.0.5`（`58c9c98`）的功能与文档变更集中在 `docs/041` 与 `fix/042`。
- 与当前仓库对比，以下 9 个脚本无插件定制，可直接按模板 `v0.0.5` 同步内容与 `100755` 可执行位：
  - `.specify/scripts/create-worktree.sh`
  - `.specify/scripts/finish-worktree.sh`
  - `.specify/scripts/sync-baseline.sh`
  - `.specify/scripts/wait-pr-checks.sh`
  - `.specify/scripts/wait-pr-merge.sh`
  - `.dsh/skills/release/scripts/wait-ci-run.sh`
  - `.dsh/skills/release/scripts/wait-npm-version.sh`
  - `.dsh/skills/real-device-test/scripts/gui-up.sh`
  - `.dsh/skills/real-device-test/scripts/gui-down.sh`
- 以下 4 个文件包含本插件（`dsh-plugin-skill-folder`）定制内容，需在保留定制的前提下合并模板 `v0.0.5` 变更：
  - `.dsh/skills/real-device-test/SKILL.md`：定制了隔离全局技能、后端 `B0`–`B9` 用例、前端 `C1`–`C8` 用例与 `RDT_PATCHED_DIST` 变量。
  - `.dsh/skills/real-device-test/references/pitfalls.md`：定制了 `tool-skill` 陷阱、技能文件夹页面选择器与配置页排查条目。
  - `.dsh/skills/real-device-test/scripts/browser-test.mjs`：定制了 `C1`–`C8` 浏览器检查链路与技能文件夹显示名。
  - `.dsh/skills/real-device-test/scripts/setup-env.sh`：定制了 `--from-default-profile web` 默认 profile、`folders: []` 配置、隔离全局技能 `rdt-alpha` 与 `rdt-beta`，以及工作区 `README.md` 说明。
- 当前仓库 `git ls-files --stage` 中有 6 个 `.sh` 脚本索引 mode 为 `100644`：`gui-down.sh`、`wait-ci-run.sh`、`wait-npm-version.sh`、`sync-baseline.sh`、`wait-pr-checks.sh`、`wait-pr-merge.sh`。
- `.dsh/skills/release/SKILL.md` 与 `.dsh/skills/speckit-*` 已在先前同步中移除 `bash` 前缀并对齐路径；仓库 `package.json`、`src/`、`tests/` 与历史 `specs/` 目录保持插件自身状态。
- 约束核对（`.specify/constitution.md`）：
  - 原则 II：禁止在 `tests/` 编写测试仓库或工作流 shell 脚本的用例；脚本验证通过隔离临时仓库、桩脚本与命令行检查完成，交付门禁为 `pnpm format && pnpm run full-check`。
  - 原则 III：`CHANGELOG.md` 需在 `## Unreleased` 记录本次工作流与实机脚本同步摘要。
  - 原则 V：仓库内全部提交文件仅使用仓库相对路径或公开引用，不写入本机绝对路径。
  - 原则 VII：轮询脚本单次解析输出与实机脚本提示输出保持克制且可在非 TTY 环境下安全执行。

## Technical Decisions

### Decision 1: 同步范围与定制保留策略

- **Decision**: 将模板 `0.0.4` 至 `0.0.5`（`docs/041` 与 `fix/042`）的变更按文件归属分两类同步：9 个无定制脚本直接同步并设置 `100755` 权限；4 个含插件定制文件（`real-device-test/SKILL.md`、`pitfalls.md`、`browser-test.mjs`、`setup-env.sh`）以三方增量合入模板变更，完整保留插件专属定制。
- **Rationale**: 沿用先前 `123398e` 同步模式，避免模板通用示例（`demo_echo`、`prefix: rdt`）覆盖 `dsh-plugin-skill-folder` 的隔离全局技能、preset 会话校验与配置页浏览器用例。
- **Alternatives considered**:
  - 整文件覆盖后手工恢复定制：易遗漏 `browser-test.mjs`、`pitfalls.md` 与 `SKILL.md` 的多处用例断言。
  - 仅合入工作流脚本不更新实机脚本：会丢失 `setup-env.sh`、`gui-up.sh`、`gui-down.sh` 的默认参数、`--help` 与 `--clean` 安全清理能力。

### Decision 2: 历史 specs 与仓库发布产物处理

- **Decision**: 冻结历史 `specs/` 目录，仅维护本次 `specs/040-sync-template-v005/` 与 `CHANGELOG.md` 的 `## Unreleased`，不改动 `package.json`、`src/`、`tests/` 与 `.dsh/skills/release/SKILL.md`。
- **Rationale**: 先前同步提交 `c6ee494`、`d185ee0`、`123398e` 均保持历史 `specs/` 冻结且仅同步有效工具链与文档；插件源码与行为测试未变化。
- **Alternatives considered**:
  - 批量改写历史 `specs/*/quickstart.md` 中的旧命令示例：超出有效工具链同步范围且扰动历史快照。
