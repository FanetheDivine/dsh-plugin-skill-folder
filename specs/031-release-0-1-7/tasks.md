---

description: "Task list for releasing dsh-plugin-skill-folder v0.1.7 to npm"
---

# Tasks: 发布 dsh-plugin-skill-folder v0.1.7 至 npm

**Input**: Design documents from `/specs/031-release-0-1-7/`
**Prerequisites**: plan.md (Approved), spec.md (Approved), research.md, quickstart.md

## Phase 1: 版本递增与 CHANGELOG 归档

- [X] T001 在 worktree 中运行 `pnpm install --frozen-lockfile` 安装依赖基线
- [X] T002 [US1] 将 `package.json` 的 `version` 更新为 `0.1.7`（可通过 `npm version patch --no-git-tag-version`）
- [X] T003 [US1] 运行 `node scripts/release-archive.mjs` 生成 `changelogs/CHANGE.0.1.7.md` 并重置 `CHANGELOG.md`，统一提交 Phase 1
- [X] T004 [US1] 运行 `pnpm format && pnpm full-check` 验证打包、类型检查、lint 与全部测试通过

## Phase 2: PR 合并、打 Tag 发布与收尾

- [ ] T005 [US1] 推送分支 `chore/031-release-0-1-7`，创建 PR、等待 CI 通过并 squash 合并至 `main`
- [ ] T006 [US1] 切换至主工作区清理 worktree 并同步 `main`（`finish-worktree.sh` + `sync-main.sh`）
- [ ] T007 [US1] 在 `origin/main` 最新提交打 `v0.1.7` tag 并推送至 `origin`，等待 GitHub Actions `publish` 工作流成功
- [ ] T008 [US1] 运行 `npm view dsh-plugin-skill-folder@0.1.7 version` 确认 npm 已上线
