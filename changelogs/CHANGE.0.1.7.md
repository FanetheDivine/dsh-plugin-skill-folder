# Changelog

## [0.1.7] - 2026-12-12

## Unreleased

### Changed

- 升级 DSH 宿主依赖至 `0.3.0-rc.1`（含 `@deepseek-ai/cordis` `~4.2.0`、`@deepseek-ai/cordis-plugin-loader` `~1.2.0`、`@deepseek-ai/schemastery` `~3.20.0`、React `^19.3.1` 与 Node.js `^24.22.3 || >=26.13.1`），并适配工具根注册表与前端 `/client` 入口
- 修订宪章原则 I 与依赖版本校验，要求直接与传递 `@deepseek-ai/*` 依赖及传递 `peerDependencies` 单一版本对齐并列入 `minimumReleaseAgeExclude`
