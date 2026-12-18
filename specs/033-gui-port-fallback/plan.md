# 实现计划：GUI 端口占用时的系统分配回退

**分支**：`fix/033-gui-port-fallback` | **日期**：2026-12-18 | **规格**：[spec.md](./spec.md)

**输入**：`specs/033-gui-port-fallback/spec.md`

**状态**：Approved

## Open Decisions

- 无待确认决策

## Clarifications

### Session 2026-12-18

- [D-001] Q: 指定端口与系统分配的优先级？ -> A: 指定端口空闲时使用指定端口；指定端口被占用时回退到系统分配。
- [D-002] Q: 端口被占用时如何处理占用进程？ -> A: 保持占用进程运行，GUI 使用系统分配的空闲端口启动。
- [D-003] Q: 实际端口如何传递给后续步骤？ -> A: `gui-up.sh` 将实际监听端口导出为 `RDT_GUI_PORT`，并据此生成 `RDT_GUI_URL`。

## Review Record

- 2026-12-18 | Decision: Approved | Scope: current full document | Open items: none | Risks: 旧版宿主若在日志中只输出 token 而无访问地址且以 `--port 0` 启动，脚本会失败并提示查看 `gui-run.log`（用户已明确授权同步模板提交 `f7572fb` 并自行推进完成）

## Summary

`gui-up.sh` 保持占用期望端口的进程运行。期望端口空闲时使用该端口；期望端口被占用时改为 `--port 0` 由系统分配空闲端口。脚本从 `gui-run.log` 的访问地址中解析实际端口，导出为 `RDT_GUI_PORT` 并据此生成 `RDT_GUI_URL`。同步更新 `real-device-test` 的 `SKILL.md` 与 `references/pitfalls.md`，并新增 `tests/gui-up.test.ts` 验证脚本行为。

## Technical Context

**Language/Version**: skill 脚本为 Bash；测试为 TypeScript + vitest。

**Primary Dependencies**: Git Bash 的 `cygpath`、`netstat`、`sed`；宿主 `dsh --port 0`。

**Storage**: profile 目录下的 `gui-run.log`。

**Testing**: 仓库门禁 `pnpm format && pnpm check`；新增 `tests/gui-up.test.ts` 使用 POSIX sh 桩命令运行测试。

**Target Platform**: Windows + Git Bash 为脚本运行目标环境；测试可在 Windows 与 Linux CI 运行。

**Project Type**: DSH 插件仓库，含 `real-device-test` skill 与脚本。

**Constraints**: 不修改插件源码与发布产物；占用检测沿用 `netstat -ano` 匹配；保留清理阶段结束本轮 GUI 进程的说明。

**Scale/Scope**: 修改 `gui-up.sh`、`SKILL.md`、`references/pitfalls.md` 与 `CHANGELOG.md`，新增 `tests/gui-up.test.ts`。

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原则 | 结论 | 依据 |
| --- | --- | --- |
| I 宿主依赖版本 | 通过 | 不新增或修改 `@deepseek-ai/*` 依赖 |
| II 测试同步 | 通过 | 新增 `tests/gui-up.test.ts` 覆盖端口回退与实际端口导出 |
| III 文档结构 | 通过 | 端口行为与 `RDT_GUI_PORT` 归属 `real-device-test` skill 文档；不复制到其他文档 |
| IV 质量门禁 | 通过 | 变更后执行 `pnpm format && pnpm check` |
| V 公开引用 | 通过 | 测试与文档仅使用临时目录、回环地址与仓库内路径 |
| VI 前端 UI 风格 | 通过 | 不涉及前端 UI |

结论：全部通过，无偏离。

## 实现方案

### 1. 启动脚本

修改 `.dsh/skills/real-device-test/scripts/gui-up.sh`：

1. 移除按端口查找并 `taskkill` 占用进程的逻辑。
2. 当期望端口非 `0` 且 `netstat -ano` 检测到该端口处于 `LISTENING` 时，将 `PORT` 设为 `0`。
3. 启动 `dsh` 并等待日志后，从 `URL` 中提取实际端口 `ACTUAL_PORT`：
   - 提取成功时采用 `ACTUAL_PORT`。
   - 提取失败且 `PORT` 为 `0` 时，打印错误信息与日志路径并以退出码 `1` 退出。
   - 提取失败且 `PORT` 非 `0` 时，采用期望端口 `PORT` 并拼接旧版宿主访问地址。
4. 导出 `RDT_GUI_PORT=$ACTUAL_PORT`、`RDT_GUI_TOKEN` 与 `RDT_GUI_URL`。
5. 更新脚本顶部注释说明端口回退与实际端口导出行为。

### 2. skill 文档

1. 更新 `.dsh/skills/real-device-test/SKILL.md`：
   - 阶段 2 迭代热更新使用 `:$RDT_GUI_PORT ` 查找 GUI 进程号。
   - 阶段 3 说明期望端口被占用时由系统分配空闲端口、占用进程保持运行，实际端口以 `$RDT_GUI_PORT` 为准。
   - 阶段 5 清理步骤按 `$RDT_GUI_PORT` 查找 GUI 进程号。
   - 环境变量表更新 `RDT_GUI_PORT` 的说明。
2. 更新 `.dsh/skills/real-device-test/references/pitfalls.md`：
   - 环境表 `EADDRINUSE` 条目改为说明 `gui-up.sh` 检测到期望端口被占用时改由系统分配空闲端口。

### 3. 行为测试

新增 `tests/gui-up.test.ts`：

1. 在临时目录准备 profile 与 POSIX sh 桩命令（`cygpath`、`netstat`、`taskkill`、`dsh`），将桩目录前置到 `PATH`。
2. 覆盖以下用例：
   - 期望端口空闲：使用期望端口启动并导出该端口，未调用 `taskkill`。
   - 期望端口被占用：传入 `--port 0`，导出系统分配端口，未调用 `taskkill`。
   - 端口取值优先级：命令行参数 > `RDT_GUI_PORT` > 默认 `3210`。
   - 日志缺失地址与 token：以退出码 `1` 退出并输出失败提示。
   - 系统分配端口且日志无访问地址：以退出码 `1` 退出并输出无法确定端口提示。

### 4. 变更记录

在 `CHANGELOG.md` 的 `## Unreleased` 下补充本次变更说明。

## Project Structure

### Documentation (this feature)

```text
specs/033-gui-port-fallback/
├── checklists/
│   └── requirements.md
├── plan.md
├── research.md
├── quickstart.md
├── spec.md
└── tasks.md
```

### Source Code (repository root)

```text
.dsh/skills/real-device-test/
├── SKILL.md
├── references/
│   └── pitfalls.md
└── scripts/
    └── gui-up.sh
tests/
└── gui-up.test.ts
CHANGELOG.md
```

**Structure Decision**: 沿用现有 `.dsh/skills/real-device-test/` 目录与 `tests/` 顶层测试结构。

## Complexity Tracking

无宪法偏离。
