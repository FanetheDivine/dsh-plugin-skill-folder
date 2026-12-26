# Changelog

## [0.1.9] - 2026-12-26

## Unreleased

### Changed

- 升级宿主开发依赖至 `@deepseek-ai/dsh@0.4.0-alpha.2`（含 `cordis` `~4.2.2-alpha.4`、`cordis-plugin-loader` `~1.2.2-alpha.4`、`schemastery` `~3.20.2-alpha.4`），同步 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 与 `tsdown.config.ts` 的 `PLATFORM_MODULES`
- 适配 `0.4.0-alpha.2` 执行主机模型：`agent/pre-step` 与 `skill_search` 透传 `workingDirectory.host`、`hostIsOnlyMachine` 并按 `resourceBase` 过滤可用技能，`isGlobalSummary` 区分不同主机的同名同路径技能
- 同步模板 `0.0.5` 实机测试脚本：`setup-env.sh`、`gui-up.sh`、`gui-down.sh` 统一使用 `#!/usr/bin/env bash` 并支持 `--help`；`setup-env.sh` 默认取当前目录并支持 `--profile`；`gui-up.sh` 与 `gui-down.sh` 默认取 `$RDT_PROFILE`；`gui-down.sh` 新增 `--clean` 校验隔离不变量后清理 `$RDT_RUN_ROOT`；同步更新 `.dsh/skills/real-device-test/SKILL.md`、`pitfalls.md` 与 `browser-test.mjs` 的直接调用提示并保留本插件定制
- 合并 `.specify/scripts/wait-pr-merge.sh`、`wait-pr-checks.sh` 与 `.dsh/skills/release/scripts/wait-ci-run.sh` 每轮循环为单次 Node 解析
- 补齐 6 个仓库 `.sh` 脚本的 Git `100755` 可执行权限位，文档示例与脚本内部调用统一直接执行 `.sh` 脚本
- `pnpm build` 与 `pnpm dev` 为 `tsdown` 传入 `--logLevel warn`，抑制正常构建与热重建的 `info` 级冗余输出，保留警告与错误
- 新增 `.dsh/skills/release/scripts/wait-npm-version.sh` 轮询 npm 上的包版本直到与 `package.json` 一致；`wait-ci-run.sh` 移入 `.dsh/skills/release/scripts/`，`release` skill 统一使用仓库根相对路径 `.dsh/skills/release/scripts/` 调用两个脚本
- 迁移模板 Spec Kit 流程与技能：精简全部 11 个 `speckit-*` 技能并移除 `speckit-checklist` 与 `checklist-template.md`，新增 `.specify/templates/research-template.md`，同步 `.specify/templates/spec-template.md`、`plan-template.md`、`AGENTS.md` 与 `docs/development.md`

### Fixed

- 同步实机测试脚本 `run-test.mjs` 的 `skill_search` 输出断言与 `browser-test.mjs` 对 `0.4.0-alpha.2` 插件管理工作区结构的定位方式
- `.specify/scripts/finish-worktree.sh` 校验目标为已注册关联 worktree、启用 `core.longpaths=true` 并保留错误输出、为回退 `fs.rmSync` 增加重试，并将 `--merged` 调整为先本地清理后删远程分支（远程失败记录 `WARNINGS` 并退出 `5`）
- `.specify/scripts/create-worktree.sh` 在推送远程占号前检查目标 worktree 目录是否存在，避免本地冲突产生远程孤儿占号分支
- `.specify/scripts/wait-pr-merge.sh` 基线记录初始 `reviewDecision` 避免已有 `CHANGES_REQUESTED` 时重启循环，并过滤 bot 评论同时保留人工评论触发 `FEEDBACK`
