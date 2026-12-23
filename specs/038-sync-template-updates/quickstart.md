# Quickstart: 同步模板发布轮询脚本与安静构建配置

## 1. 验证 `wait-ci-run.sh` 迁移与输出契约

确认 `.specify/scripts/wait-ci-run.sh` 已移除，`.dsh/skills/release/scripts/wait-ci-run.sh` 存在，并使用桩 `WORKTREE_GH` 验证非 TTY 管道输出：

```sh
test ! -e .specify/scripts/wait-ci-run.sh
test -f .dsh/skills/release/scripts/wait-ci-run.sh

TMP="$(mktemp -d)"
cat > "$TMP/mock-gh.sh" <<'EOF'
#!/usr/bin/env bash
COUNT_FILE="$(dirname "$0")/count"
c=$(cat "$COUNT_FILE" 2>/dev/null || echo 0)
c=$((c + 1))
echo "$c" > "$COUNT_FILE"
if [ "$c" -eq 1 ]; then
  echo '{"name":"CI","status":"in_progress","conclusion":"","url":"https://example.com/run/1"}'
else
  echo '{"name":"CI","status":"completed","conclusion":"success","url":"https://example.com/run/1"}'
fi
EOF
chmod +x "$TMP/mock-gh.sh"
WORKTREE_GH="$TMP/mock-gh.sh" bash .dsh/skills/release/scripts/wait-ci-run.sh --interval 1 123 | cat
rm -rf "$TMP"
```

期望：输出启动行、状态变化行与 `PASS` 终态行，退出码 `0`。

## 2. 验证 `wait-npm-version.sh` 轮询行为

使用桩 `NPM_BIN` 验证版本变化、匹配退出与超时退出：

```sh
TMP="$(mktemp -d)"
cat > "$TMP/mock-npm.sh" <<'EOF'
#!/usr/bin/env bash
COUNT_FILE="$(dirname "$0")/count"
c=$(cat "$COUNT_FILE" 2>/dev/null || echo 0)
c=$((c + 1))
echo "$c" > "$COUNT_FILE"
if [ "$c" -eq 1 ]; then
  echo "0.1.7"
else
  node -e 'process.stdout.write(JSON.parse(require("fs").readFileSync("package.json","utf8")).version)'
fi
EOF
chmod +x "$TMP/mock-npm.sh"
NPM_BIN="$TMP/mock-npm.sh" bash .dsh/skills/release/scripts/wait-npm-version.sh --interval 1 --timeout 10 | cat

cat > "$TMP/mock-npm-old.sh" <<'EOF'
#!/usr/bin/env bash
echo "0.1.7"
EOF
chmod +x "$TMP/mock-npm-old.sh"
! NPM_BIN="$TMP/mock-npm-old.sh" bash .dsh/skills/release/scripts/wait-npm-version.sh --interval 1 --timeout 2 | cat
rm -rf "$TMP"
```

期望：匹配场景输出启动行、`current=0.1.7` 与 `MATCH` 行并退出 `0`；超时场景输出 `TIMEOUT` 并退出非零。

## 3. 验证 `pnpm build` 与 `pnpm dev` 安静输出

```sh
pnpm run build
```

期望：`tsdown` 阶段无例行 `info` 日志输出，`tsc` 与 `test:dist` 正常执行，退出码 `0`。

启动 `pnpm run dev` 观察首次构建输出，确认无 `tsdown` 横幅与体积表且 `dist/index.mjs`、`dist/client.js` 生成后停止进程。

## 4. 全量门禁

```sh
pnpm format && pnpm run full-check
```

期望：全部检查与测试通过，退出码为 `0`。
