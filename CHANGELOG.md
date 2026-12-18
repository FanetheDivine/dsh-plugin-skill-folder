# Changelog

## Unreleased

### Changed

- 同步模板实机测试变更：`gui-up.sh` 在期望端口被占用时保持占用进程运行，由系统分配空闲端口并从启动日志导出实际端口为 `RDT_GUI_PORT`；新增 `tests/gui-up.test.ts`，同步 `real-device-test` skill 的端口说明
- 同步模板 Spec Kit 流程：宪章新增原则 VI（前端 UI 风格）并升至 2.2.0；`.specify/` 精简为宪章、5 个模板、6 个 worktree 脚本与 `worktree-config.yml`；`.dsh/skills/speckit-*` 按当前分支定位并直接读取模板与宪章，新增 `speckit-intake`；同步 `AGENTS.md` 主流程、提交规则与 worktree 脚本测试
