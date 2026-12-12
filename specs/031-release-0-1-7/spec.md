# Feature Specification: 发布 dsh-plugin-skill-folder v0.1.7 至 npm

**Feature Branch**: `chore/031-release-0-1-7`

**Created**: 2026-12-13

**Status**: Approved

**Input**: User description: "再补一版 npm：按 patch 发布下一个版本，自行推进。"

## Open Decisions

- 无

## Clarifications

### Session 2026-12-13

探索结论（本地与 npm 核实）：

- npm 上 `dsh-plugin-skill-folder` 最新版本为 `0.1.6`，`package.json` 当前为 `0.1.6`；按 patch 递增目标版本为 `0.1.7`。
- `CHANGELOG.md` 的 `## Unreleased` 已包含本次 `0.3.0-rc.1` 升级条目，可经 `scripts/release-archive.mjs` 归档至 `changelogs/CHANGE.0.1.7.md` 并重置 `CHANGELOG.md`。
- `.github/workflows/ci.yml` 在 `push` tag 时自动运行 `check` 与 `publish`（npm Trusted Publishing / OIDC）。
- 用户明确授权「自行推进」，无需交互确认。

## Review Record

- 2026-12-13 | Decision: Approved | Scope: current full document | Open items: none | Risks: GitHub Actions npm publish 需在 `v0.1.7` tag 推送后观察执行结果

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 版本递增、归档并触发 npm 发布 (Priority: P1)

维护者将 `package.json` 版本号按 patch 从 `0.1.6` 升至 `0.1.7`，归档 `CHANGELOG.md` 到 `changelogs/CHANGE.0.1.7.md`，合入 `main` 后推送 `v0.1.7` tag 触发 CI 发布到 npm。

**Why this priority**: 完成用户要求的 patch 版本 npm 发布。

**Independent Test**: `pnpm full-check` 通过，GitHub Actions tag 工作流 `check` 与 `publish` 成功，`npm view dsh-plugin-skill-folder@0.1.7` 返回已发布版本。

**Acceptance Scenarios**:

1. **Given** worktree 检出且已安装依赖，**When** 更新 `package.json` 版本至 `0.1.7` 并运行 `node scripts/release-archive.mjs`，**Then** 生成 `changelogs/CHANGE.0.1.7.md` 且 `CHANGELOG.md` 重置为模板。
2. **Given** 变更通过 `pnpm format && pnpm full-check` 并合入 `main`，**When** 推送 `v0.1.7` tag 至 `origin`，**Then** `.github/workflows/ci.yml` 的 `check` 与 `publish` 均成功，`dsh-plugin-skill-folder@0.1.7` 在 npm 可查询。

### Edge Cases

- 打包产物校验需通过 `tests/package-pack.test.ts` 与 `tests/metadata.test.ts`。

## Requirements *(mandatory)*

- **FR-001**: `package.json` 的 `version` MUST 按 patch 递增至 `0.1.7`。
- **FR-002**: `CHANGELOG.md` MUST 通过 `node scripts/release-archive.mjs` 归档至 `changelogs/CHANGE.0.1.7.md` 并重置。
- **FR-003**: 变更 MUST 通过 `pnpm install --frozen-lockfile`、`pnpm format` 与 `pnpm full-check`。
- **FR-004**: 变更 MUST 通过 PR 合入 `main` 后推送 `v0.1.7` tag，并等待 GitHub Actions `publish` 成功且在 npm 确认 `0.1.7` 发布。

### Key Entities

- **发布清单**：`package.json` 的 `version`、`changelogs/CHANGE.0.1.7.md` 与 `v0.1.7` Git tag。

## Success Criteria *(mandatory)*

- **SC-001**: `pnpm format && pnpm full-check` 零失败。
- **SC-002**: PR 合入 `main`，`v0.1.7` tag 的 GitHub Actions `check` 与 `publish` 成功。
- **SC-003**: `npm view dsh-plugin-skill-folder@0.1.7 version` 返回 `0.1.7`，worktree 已清理且 `main` 同步。

## Assumptions

- 仓库 npm Trusted Publisher 已绑定到 `.github/workflows/ci.yml`。
