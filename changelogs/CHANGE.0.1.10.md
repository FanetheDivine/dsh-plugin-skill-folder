# Changelog

## [0.1.10] - 2026-12-26

## Unreleased

### Changed

- 升级宿主开发依赖至 `@deepseek-ai/dsh@0.4.0-rc.1`（含 `@deepseek-ai/cordis` `~4.3.0`、`@deepseek-ai/cordis-plugin-loader` `~1.3.0`、`@deepseek-ai/schemastery` `~3.21.0`），并同步更新 `pnpm-workspace.yaml` 的 `minimumReleaseAgeExclude` 与 `pnpm-lock.yaml`
- 完成 `@deepseek-ai/dsh@0.4.0-rc.1` 兼容核查、API 演进评估及隔离实机全量回归（后端 A1、B0–B9 与浏览器 C1–C8 全部通过）
