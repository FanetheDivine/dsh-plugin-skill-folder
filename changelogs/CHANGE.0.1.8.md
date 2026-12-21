# Changelog

## [0.1.8] - 2026-12-21

## Unreleased

### Fixed

- 改进 `skill_search` 检索：中文按词切分、英文整词匹配、按稀有度、字段与词频加权排序，并过滤只命中通用词的结果；结果项只返回技能名与描述，顶层只返回 `results`、`more`、`complete`

### Changed

- 优化配置页面 UI 以对齐 DSH 原生视觉与交互风格：复用宿主 `Button`、`Tag`、`Switch`、`Tooltip` 等组件与 `--dsw-*` 语义表面、圆角、字阶、焦点环及细滚动条规范；移除重复页头与工具栏硬边框，采用轻量行内编辑文件夹卡片、自适应最多双列网格、柔和语义横幅及纵向灰底选项面板（内置「始终分组」开关），并完成浅色/深色主题与 320px 窄屏隔离实机验证
- 迁移模板测试优化、四重隔离实机脚本、克制输出轮询脚本与宪章 v3.0.0：清理非插件脚本、静态元数据与伪渲染测试，抽离纯前端逻辑并从单一事实源派生发布产物；新增 `.specify/scripts/wait-*.sh` 并修正 `release` 脚本顺序；实机脚本强制四重隔离并新增 `gui-down.sh` 与浏览器控制台零报错断言；同步更新宪章、模板、技能与文档
- 同步模板实机测试变更：`gui-up.sh` 在期望端口被占用时保持占用进程运行，由系统分配空闲端口并从启动日志导出实际端口为 `RDT_GUI_PORT`；新增 `tests/gui-up.test.ts`，同步 `real-device-test` skill 的端口说明
- 同步模板 Spec Kit 流程：宪章新增原则 VI（前端 UI 风格）并升至 2.2.0；`.specify/` 精简为宪章、5 个模板、6 个 worktree 脚本与 `worktree-config.yml`；`.dsh/skills/speckit-*` 按当前分支定位并直接读取模板与宪章，新增 `speckit-intake`；同步 `AGENTS.md` 主流程、提交规则与 worktree 脚本测试
