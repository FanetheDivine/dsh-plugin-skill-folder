# Quickstart: 验证 0.3.0-rc.1 升级与传递依赖规范

## 1. 依赖安装与锁文件检查

```sh
pnpm install
```

期望：无 `minimumReleaseAge` 阻塞，无 peer dependency 版本冲突，全部 `@deepseek-ai/*` 包在 `pnpm-lock.yaml` 中单一版本解析。

## 2. 格式、类型、Lint、单测、构建与产物测试

```sh
pnpm format && pnpm full-check
```

期望：依次通过 `typecheck`、`lint`、`test:code`（含 `tests/dependency-versions.test.ts` 与 `src/` 适配测试）、`build` 与 `test:dist`。

## 3. 隔离 Node 24.22.3+ 实机测试

1. 准备隔离 Node `>=24.22.3` 并前置到 `PATH`（测试完毕后删除）。
2. 搭建测试 profile：

   ```sh
   bash .dsh/skills/real-device-test/scripts/setup-env.sh "<worktree绝对路径>"
   ```

3. 运行后端用例（A1、B0~B8）：

   ```sh
   cd "<profile目录>" && node run-test.mjs
   ```

4. 启动 GUI 并运行浏览器用例（C1~C7）：

   ```sh
   eval $(bash .dsh/skills/real-device-test/scripts/gui-up.sh "<profile名>")
   cd "<worktree目录>" && node .dsh/skills/real-device-test/scripts/browser-test.mjs
   ```

期望：全部后端与浏览器用例 PASS（或因无全局技能按规则 SKIP），无 FAIL；验证完成后关闭 GUI 进程并删除测试 profile 与隔离 Node 目录。
