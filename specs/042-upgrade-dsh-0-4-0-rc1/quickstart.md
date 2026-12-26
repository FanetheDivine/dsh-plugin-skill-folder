# Quickstart: 验证 DSH 0.4.0-rc.1 升级

## 前置条件

- Node.js `^24.22.3 || >=26.13.1` 与 `pnpm@11.7.0`
- 本机已安装 Google Chrome（用于 Playwright 浏览器实机验证）
- 工作区位于 `worktrees/042-upgrade-dsh-0-4-0-rc1`

## 1. 依赖安装与全量门禁

```sh
pnpm install
pnpm format && pnpm run full-check
```

**预期结果**：`tsc --noEmit`、`biome check .`、`tests/dependency-versions.test.ts`、全部源码单测、`tsdown` 构建、`tsc -p tsconfig.build.json` 与 `test:dist` 全部通过（退出码 0）。

## 2. 四重隔离实机测试（目标版本 `0.4.0-rc.1`）

```sh
eval "$(.dsh/skills/real-device-test/scripts/setup-env.sh --export)"
(cd "$RDT_PROFILE_DIR" && node run-test.mjs)
eval "$(.dsh/skills/real-device-test/scripts/gui-up.sh)"
node .dsh/skills/real-device-test/scripts/browser-test.mjs
.dsh/skills/real-device-test/scripts/gui-down.sh --clean
```

**预期结果**：

- `A1` 显示宿主版本为 `0.4.0-rc.1`，插件已激活且产物哈希一致。
- `B0–B9` 全部通过（退出码 0）。
- `C1–C8` 全部通过（退出码 0），浏览器控制台 `console.error` 与 `pageerror` 为 0。
- `gui-down.sh --clean` 停止隔离 GUI 进程并清理临时运行目录。

## 3. 交付与发布验证

1. 确认 `CHANGELOG.md` 的 `## Unreleased` 包含本次升级记录，运行 `pnpm format && pnpm run full-check`。
2. 执行 `speckit-worktree-finish` 推送分支、创建 PR、等待 CI 与合并并同步主工作区 `main`。
3. 在主工作区 `main` 执行 `pnpm i` 与 `pnpm run release`，跟踪 CI 发布与 npm 线上版本一致。
