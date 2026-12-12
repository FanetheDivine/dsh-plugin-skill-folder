# Research: 发布 dsh-plugin-skill-folder v0.1.7 至 npm

## R-001 发布方式与 worktree 约束

**Decision**: 在 `worktrees/031-release-0-1-7` 中完成 `package.json` 版本号递增至 `0.1.7` 与 `node scripts/release-archive.mjs` 归档，经 PR 合并至 `main` 后，从已同步的 `origin/main` 打 `v0.1.7` tag 并推送至 `origin` 触发 `.github/workflows/ci.yml` 的 `publish` job。

**Rationale**: `AGENTS.md` 规定主工作区仅运行 `git fetch` 与 `git pull`，全部文件改动必须在 worktree 中完成；`.github/workflows/ci.yml` 在 `refs/tags/*` push 时执行完整 `check`、`build` 与 OIDC `npm publish`。
