# Feature Specification: GUI 端口占用时的系统分配回退

**Feature Branch**: `fix/033-gui-port-fallback`

**Created**: 2026-12-18

**Status**: Approved

**Input**: User description: "同步 dsh-plugin-template 提交 f7572fb 关于真机测试的变更：期望端口被占用时由系统选择空闲端口，保持占用进程运行，实际端口以导出的 RDT_GUI_PORT 为准。"

## Open Decisions

- 无待确认决策

## Clarifications

### Session 2026-12-18

- [D-001] Q: 指定端口与系统分配的优先级？ -> A: 指定端口空闲时使用指定端口；指定端口被占用时回退到系统分配。
- [D-002] Q: 端口被占用时如何处理占用进程？ -> A: 保持占用进程运行，GUI 使用系统分配的空闲端口启动。
- [D-003] Q: 实际端口如何传递给后续步骤？ -> A: `gui-up.sh` 将实际监听端口导出为 `RDT_GUI_PORT`，并据此生成 `RDT_GUI_URL`。

## Review Record

- 2026-12-18 | Decision: Approved | Scope: current full document | Open items: none | Risks: 同端口遗留 GUI 进程会继续运行，清理阶段需按导出的 `RDT_GUI_PORT` 定位进程（用户已明确授权同步模板提交 `f7572fb` 并自行推进完成）

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 端口占用时 GUI 正常启动 (Priority: P1)

测试者运行 `gui-up.sh` 启动 GUI 时，目标端口已被其他进程占用。脚本保持占用进程运行，由系统为 GUI 分配空闲端口，并将实际端口与访问地址导出给后续浏览器测试和清理步骤。

**Why this priority**: 保持占用进程运行可避免误停无关服务，回退系统分配端口使多轮测试与并行测试稳定启动。

**Independent Test**: 先占用目标端口再运行 `gui-up.sh`，确认占用进程继续运行、GUI 启动并可通过导出的地址访问。

**Acceptance Scenarios**:

1. **Given** 期望端口空闲，**When** 运行 `gui-up.sh <profile名> <端口>`，**Then** GUI 监听该期望端口。
2. **Given** 期望端口已被其他进程监听，**When** 运行 `gui-up.sh <profile名> <端口>`，**Then** 占用进程继续运行，GUI 监听系统分配的空闲端口。
3. **Given** GUI 启动完成，**When** 脚本导出环境变量，**Then** `RDT_GUI_PORT` 为实际监听端口，`RDT_GUI_URL` 使用该端口。

### Edge Cases

- 命令行未传端口时，依次按 `RDT_GUI_PORT` 与默认端口 `3210` 取值。
- 宿主日志无法确定实际端口或缺失 token 时，脚本以非零退出码退出并提示查看 `gui-run.log`。
- 同端口遗留的 GUI 进程继续运行；热更新记录进程号与清理阶段均按 `RDT_GUI_PORT` 定位本轮 GUI 进程。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `gui-up.sh` MUST 按命令行端口参数、`RDT_GUI_PORT`、默认端口 `3210` 的顺序确定期望端口。
- **FR-002**: 期望端口空闲时，`gui-up.sh` MUST 让 GUI 监听该期望端口。
- **FR-003**: 期望端口被占用时，`gui-up.sh` MUST 让 GUI 监听系统分配的空闲端口，并保持占用进程运行。
- **FR-004**: `gui-up.sh` MUST 将实际监听端口导出为 `RDT_GUI_PORT`，并确保 `RDT_GUI_URL` 使用实际监听端口。
- **FR-005**: 宿主日志无法确定实际端口或缺失 token 时，`gui-up.sh` MUST 以非零退出码退出并提示 `gui-run.log` 路径。
- **FR-006**: `real-device-test` skill 文档（`SKILL.md` 与 `references/pitfalls.md`）MUST 记录端口占用时由系统分配空闲端口的行为与 `RDT_GUI_PORT` 的导出含义。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 期望端口被占用时运行 `gui-up.sh`，占用进程保持运行，GUI 在单次启动内成功就绪。
- **SC-002**: 端口空闲与端口占用两种情况下，`RDT_GUI_PORT` 与 `RDT_GUI_URL` 均指向 GUI 实际监听的端口。

## Assumptions

- 宿主支持 `--port 0` 由系统分配空闲端口，后端测试驱动 `run-test.mjs` 已使用该参数。
- 变更范围限定为 `real-device-test` skill 脚本、相关文档与行为测试，不涉及插件源码与构建产物。
