# 验证指南：GUI 端口占用时的系统分配回退

## 前置条件

- 仓库依赖已安装，`pnpm format && pnpm check` 可运行。
- 自动化验证通过 `tests/gui-up.test.ts` 执行，无需真实 DSH 宿主。

## 自动化验证

```sh
pnpm format && pnpm check
```

预期：

- `tests/gui-up.test.ts` 覆盖端口空闲、端口占用回退、端口来源优先级与日志异常退出场景。
- 全部类型检查、代码规范检查与测试通过。

## 实机验证（可选）

1. 在 Git Bash 中起一个进程监听 `3210` 端口。
2. 执行 `eval $(bash .dsh/skills/real-device-test/scripts/gui-up.sh <profile名>)`。
3. 预期：
   - 监听 `3210` 的进程保持运行。
   - `$RDT_GUI_PORT` 导出为系统分配的新空闲端口。
   - `$RDT_GUI_URL` 包含 `$RDT_GUI_PORT` 并可正常打开页面。
4. 清理 GUI 进程时按 `$RDT_GUI_PORT` 查找 PID 并结束。
