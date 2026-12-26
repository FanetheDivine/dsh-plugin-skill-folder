# Research: 升级并适配 DSH 0.4.0-alpha.2

## External References

| Source | Public URL | Cached Path |
| --- | --- | --- |
| DSH v0.4.0-alpha.2 发布说明 | https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-alpha.2 | 在线校验（见技术摘要） |
| tool-skill（执行主机过滤与快照参数） | https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-alpha.2/packages/skill/tool-skill/src/index.ts | 在线校验（见技术摘要） |
| skill 注册表（SkillViewOptions 与 resourceBase） | https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-alpha.2/packages/skill/skill/src/index.ts | 在线校验（见技术摘要） |
| skill-filesystem（执行主机技能发现） | https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-alpha.2/packages/skill/skill-filesystem/src/index.ts | 在线校验（见技术摘要） |
| working-directory（host 与 ensure 契约） | https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-alpha.2/packages/session/working-directory/src/index.ts | 在线校验（见技术摘要） |
| web 平台模块表（PLATFORM_MODULES） | https://github.com/deepseek-ai/deepseek-harness/blob/dsh-v0.4.0-alpha.2/packages/client/web/src/platform.ts | 在线校验（见技术摘要） |

## Repository Findings

- `package.json`：全部 `@deepseek-ai/dsh-*` 开发依赖当前锁定为 `0.3.0-rc.1`，`cordis`、`cordis-plugin-loader` 与 `schemastery` 需对齐 `@deepseek-ai/dsh@0.4.0-alpha.2` 直接依赖链（`~4.2.2-alpha.4`、`~1.2.2-alpha.4`、`~3.20.2-alpha.4`）。
- `pnpm-workspace.yaml`：`minimumReleaseAgeExclude` 必须列出 `pnpm-lock.yaml` 中的全部 `@deepseek-ai/*` 直接与传递依赖，且由 `tests/dependency-versions.test.ts` 强制校验。
- `tsdown.config.ts`：`PLATFORM_MODULES` 列有 `@deepseek-ai/dsh-client-web-react`、`@deepseek-ai/dsh-client-ui-attachment` 与 `@deepseek-ai/dsh-client-schema-form`，`dsh-v0.4.0-alpha.2` 的 `packages/client/web/src/platform.ts` 暴露的 11 个平台模块包含 `react`、`react/jsx-runtime`、`react-dom`、`react-dom/client`、`@deepseek-ai/cordis`、`zod`、`@tanstack/react-virtual`、`@deepseek-ai/dsh-client-store`、`@deepseek-ai/dsh-client-ui-slots`、`@deepseek-ai/dsh-client-ui-primitives`、`@deepseek-ai/dsh-client-ui-dockkit`。
- `src/index.ts`：`readSkills`（第 160–170 行）与 `agent/pre-step`（第 286–290 行）仅调用 `workingDirectory.ensure(agent, signal)`，未读取 `workingDirectory.host(agent.session)` 与 `execHostPolicy?.canSwitchHosts(agent.session)`，也未向 `skills.snapshot` 传入 `host` 与 `hostIsOnlyMachine`。
- `src/skills.ts`：`SkillSummary` 尚缺 `resourceBase` 字段，`isGlobalSummary` 按来源前缀与 `path` 判定全局技能，跨主机同名路径需区分 `resourceBase.host`；在 `hostIsOnlyMachine` 模式下，`tool-skill` 按 `resourceBase` 过滤出 `url` 与同主机目录技能。
- `.dsh/skills/real-device-test/scripts/run-test.mjs`：B2 与 B3 用例（第 342–380 行）仍断言 `match`、`query`、`folder`、`total` 字段，而 `src/search-tool.ts` 输出结构已精简为 `{ results: [{ name, description }], more, complete }`。
- `tests/support/primitives.ts`：单测别名导入 `@deepseek-ai/dsh-client-ui-primitives/src/client/settings-form/form-model.ts`，需随 `0.4.0-alpha.2` 验证路径与导出兼容性。
- `.specify/constitution.md`：原则 I 约束 `@deepseek-ai/*` 依赖单一版本与 `minimumReleaseAgeExclude`，原则 II 约束单测与四重隔离实机测试，原则 IV 要求交付前通过 `pnpm format && pnpm run full-check`。
