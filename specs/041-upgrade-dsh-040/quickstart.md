# Quickstart: 升级并验证 DSH 0.4.0-alpha.2

## 前置条件

1. Node.js 24.22.3 及以上（或 >= 26.13.1）与 pnpm 11.7.0。
2. 已配置本机 Chrome（用于 Playwright 浏览器实机验证）。
3. 位于 worktree 根目录。

## 1. 全量源码与打包验证

```sh
pnpm install
pnpm format
pnpm run full-check
```

预期：`typecheck`、`lint`、`test:code`、`build` 与 `test:dist` 全部通过，退出码为 0。

## 2. 隔离实机测试（DSH 0.4.0-alpha.2）

```sh
eval "$(.dsh/skills/real-device-test/scripts/setup-env.sh --export)"
(cd "$RDT_PROFILE_DIR" && node run-test.mjs)
eval "$(.dsh/skills/real-device-test/scripts/gui-up.sh)"
node .dsh/skills/real-device-test/scripts/browser-test.mjs
.dsh/skills/real-device-test/scripts/gui-down.sh --clean
```

预期：

1. `setup-env.sh` 解析并安装隔离 `@deepseek-ai/dsh@0.4.0-alpha.2`，不触碰本机 `~/.dsh` 与仓库工作区。
2. `run-test.mjs` 的 A1 与 B0–B9 全部 `PASS`，`fail: 0`。
3. `browser-test.mjs` 的 C1–C8 全部 `PASS`，`consoleErrors: 0`、`pageErrors: 0`。
4. `gui-down.sh --clean` 停止隔离进程并清除临时运行目录。
