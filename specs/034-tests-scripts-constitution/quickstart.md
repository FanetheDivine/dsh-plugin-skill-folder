# Quickstart: 迁移模板测试优化、四重隔离实机脚本、轮询脚本与宪章 v3.0.0

## 1. 全量质量门禁

```sh
pnpm install
pnpm format && pnpm run full-check
```

预期结果：
- 退出码 `0`。
- 已清理 `gui-up`、`sync-main`、`worktree-extension`、`release-archive`、`metadata`、`client-bundle`、`client`、`rdt-scripts` 测试。
- `test:dist` 仅包含 `tests/package-pack.test.ts`，通过单一事实源校验全量产物与进出包边界。

## 2. 轮询脚本克制输出验证（非 TTY 管道 + 模拟 `WORKTREE_GH`）

```sh
WORKTREE_GH="<mock-gh>" bash .specify/scripts/wait-pr-checks.sh --interval 1 123 | cat
WORKTREE_GH="<mock-gh>" bash .specify/scripts/wait-pr-merge.sh 123 | cat
WORKTREE_GH="<mock-gh>" bash .specify/scripts/wait-ci-run.sh --interval 1 999 | cat
```

预期结果：
- 输出不含 `Refreshing ...` 或 `Press Ctrl+C`。
- 重复等待期间输出 `0` 行。
- 启动、状态变化与终态输出简洁清晰，退出码与终态一致。

## 3. 四重隔离 DSH 实机端到端验证

```sh
eval "$(bash .dsh/skills/real-device-test/scripts/setup-env.sh --export "$(pwd)" "rdt-$(date +%Y%m%d-%H%M%S)")"
(cd "$RDT_PROFILE_DIR" && node run-test.mjs)
eval "$(bash .dsh/skills/real-device-test/scripts/gui-up.sh "$RDT_PROFILE")"
node .dsh/skills/real-device-test/scripts/browser-test.mjs
bash .dsh/skills/real-device-test/scripts/gui-down.sh "$RDT_PROFILE"
```

预期结果：
- `A1`、`B0`–`B9` 与 `C1`–`C8`（含控制台 0 error）全部通过。
- `gui-down.sh` 清理后无残留测试进程。
- `~/.dsh` 与仓库工作区零改动。
