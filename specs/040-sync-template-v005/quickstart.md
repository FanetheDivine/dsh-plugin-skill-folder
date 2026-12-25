# Quickstart: 同步模板 v0.0.5 工作流与实机脚本更新

## 前置条件

- 位于 `chore/040-sync-template-v005` worktree 根目录。
- Node.js >= 24.9、pnpm、`git` 可用。

## 验证步骤

### 1. 语法、shebang、可执行位与直接调用检查

```sh
for f in .specify/scripts/*.sh .dsh/skills/release/scripts/*.sh .dsh/skills/real-device-test/scripts/*.sh; do
  bash -n "$f" || exit 1
  head -n 1 "$f" | grep -qx '#!/usr/bin/env bash' || { echo "bad shebang: $f"; exit 1; }
done
git ls-files -s '*.sh' | grep -v '^100755 ' && exit 1 || true
```

检查 `.dsh/`、`.specify/` 与 `docs/` 不含以 `bash` 调用仓库 `.sh` 脚本的命令：

```sh
git grep -n -E 'bash[[:space:]]+[^[:space:]]+\.sh' -- .dsh .specify docs
```

期望：全部脚本语法通过、首行为 `#!/usr/bin/env bash`、索引 mode 为 `100755`，且上述目录 `git grep` 无匹配（退出码 `1`）。

### 2. 直接执行 `--help` 与缺参提示

```sh
.specify/scripts/sync-main.sh --help
.specify/scripts/sync-baseline.sh --help
.specify/scripts/wait-pr-checks.sh --help
.specify/scripts/wait-pr-merge.sh --help
.dsh/skills/release/scripts/wait-ci-run.sh --help
.dsh/skills/release/scripts/wait-npm-version.sh --help
.dsh/skills/real-device-test/scripts/setup-env.sh --help
.dsh/skills/real-device-test/scripts/gui-up.sh --help
.dsh/skills/real-device-test/scripts/gui-down.sh --help
```

期望：全部命令均直接执行成功并以 `0` 退出。

### 3. `create-worktree.sh` 与 `finish-worktree.sh` 隔离临时仓库验证

在临时目录构造裸远程 `origin.git` 与克隆主仓库 `repo`（拷贝 `.specify/`），验证：

1. 预先创建 `repo/worktrees/001-leftover` 后运行 `.specify/scripts/create-worktree.sh --json --type fix --short-name leftover`：退出非零且远端无 `fix/001-leftover`。
2. 对未注册目录 `repo/worktrees/001-leftover` 运行 `.specify/scripts/finish-worktree.sh --json --merged --path <path>`：退出码 `1`，主仓库 `main` 与该目录均不受影响。
3. 正常创建并推送 worktree 后运行 `finish-worktree.sh --json --merged --path <wt>`：退出码 `0`，输出 `REMOTE_DELETED: true`，本地 worktree、本地分支与远程分支均已删除。
4. 破坏远程 URL 后运行 `finish-worktree.sh --json --merged --path <wt>`：本地 worktree 与分支清理完毕，退出码 `5`，输出 JSON 中 `WARNINGS` 非空。

### 4. `wait-pr-merge.sh`、`wait-pr-checks.sh`、`wait-ci-run.sh` 桩脚本验证

使用临时 `WORKTREE_GH` 桩脚本验证：

1. `wait-pr-merge.sh`：初始 `CHANGES_REQUESTED` 且后续仅新增 bot 评论时继续等待并最终输出 `MERGED`（退出 `0`）；初始无变更请求后变为 `CHANGES_REQUESTED` 或新增人工评论时输出 `FEEDBACK`（退出 `0`）。
2. `wait-pr-checks.sh`：空检查 -> pending（未变化周期输出 0 行）-> pass 退出 `0`；fail-fast 退出 `1`。
3. `wait-ci-run.sh`：queued -> in_progress -> completed/success 退出 `0`；completed/failure 退出 `1`。
4. 核对三个脚本循环体内各仅含 1 次 `node -e`。

### 5. `real-device-test` 插件定制与 `--clean` 安全护栏验证

1. 核对 `.dsh/skills/real-device-test/SKILL.md`、`references/pitfalls.md`、`scripts/browser-test.mjs` 与 `scripts/setup-env.sh` 保留 `rdt-alpha`/`rdt-beta` 全局技能、`folders: []`、`standard` preset 与 `B0`–`B9`/`C1`–`C8` 定制内容。
2. 校验 `gui-down.sh --clean` 拒绝将 `RDT_RUN_ROOT` 指向仓库目录、`~` 或 `~/.dsh`（退出非零），并在合法独立临时 `RDT_RUN_ROOT` 下成功清理。

### 6. 全仓交付门禁

```sh
pnpm format && pnpm run full-check
```

期望：退出码为 `0`。
