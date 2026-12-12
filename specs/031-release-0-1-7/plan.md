# Implementation Plan: 发布 dsh-plugin-skill-folder v0.1.7 至 npm

**Branch**: `chore/031-release-0-1-7` | **Date**: 2026-12-13 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/031-release-0-1-7/spec.md`

**Status**: Approved

## Open Decisions

- 无

## Clarifications

### Session 2026-12-13

- 全部发布事实与方式已核实，见 [research.md](./research.md)。

## Review Record

- 2026-12-13 | Decision: Approved | Scope: current full document | Open items: none | Risks: 无

## Summary

在 worktree 中将 `package.json` 版本号按 patch 升至 `0.1.7`，运行 `scripts/release-archive.mjs` 归档 `CHANGELOG.md` 到 `changelogs/CHANGE.0.1.7.md`，通过 `pnpm format && pnpm full-check` 后提交 PR 并合入 `main`，再推送 `v0.1.7` tag 触发 CI 发布至 npm 并确认上线，最后清理 worktree 并同步 `main`。

## Technical Context

**Language/Version**: TypeScript / Node.js `^24.22.3 || >=26.13.1`

**Primary Dependencies**: 无新增依赖

**Storage**: N/A

**Testing**: `pnpm full-check`（含 `package-pack.test.ts` 与 `metadata.test.ts`）

**Target Platform**: npm registry + GitHub Actions OIDC

**Performance Goals**: N/A

**Constraints**: 遵循 `AGENTS.md` worktree 约束与宪章原则 I~V

**Scale/Scope**: `package.json`、`CHANGELOG.md`、`changelogs/CHANGE.0.1.7.md`、`specs/031-release-0-1-7/*`

## Constitution Check

| 原则 | 结论 |
| --- | --- |
| I. 宿主依赖版本 | 通过：不改变任何 `@deepseek-ai/*` 依赖版本 |
| II. 测试同步 | 通过：`pnpm full-check` 运行 `tests/package-pack.test.ts` 与 `tests/metadata.test.ts` 验证发布包 |
| III. 文档结构 | 通过：按发布归档脚本将 `CHANGELOG.md` 归档到 `changelogs/CHANGE.0.1.7.md` |
| IV. 质量门禁 | 通过：提交与打 tag 前通过 `pnpm format && pnpm full-check` |
| V. 公开引用 | 通过：无本机路径或私有 URL |

## Project Structure

```text
package.json                # version: 0.1.6 -> 0.1.7
CHANGELOG.md                # 重置为模板
changelogs/CHANGE.0.1.7.md  # 归档 0.1.7 变更日志
specs/031-release-0-1-7/    # spec、plan、research、quickstart、tasks
```

## Complexity Tracking

> 无偏离。
