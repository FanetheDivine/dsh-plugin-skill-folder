# Changelog

## Unreleased

### Changed

- `pnpm build` 与 `pnpm dev` 为 `tsdown` 传入 `--logLevel warn`，抑制正常构建与热重建的 `info` 级冗余输出，保留警告与错误
- 新增 `.dsh/skills/release/scripts/wait-npm-version.sh` 轮询 npm 上的包版本直到与 `package.json` 一致；`wait-ci-run.sh` 移入 `.dsh/skills/release/scripts/`，`release` skill 统一使用仓库根相对路径 `.dsh/skills/release/scripts/` 调用两个脚本
- 迁移模板 Spec Kit 流程与技能：精简全部 11 个 `speckit-*` 技能并移除 `speckit-checklist` 与 `checklist-template.md`，新增 `.specify/templates/research-template.md`，同步 `.specify/templates/spec-template.md`、`plan-template.md`、`AGENTS.md` 与 `docs/development.md`
