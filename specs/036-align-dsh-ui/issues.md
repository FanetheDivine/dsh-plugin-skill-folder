<!-- Maintained exclusively by speckit-intake. Other commands treat this file as read-only. -->

# Issues: 配置页面 UI 对齐 DSH 原生风格

| ID | Date | Phase | Observed | Expected | Classification | Route | Target | Status | Notes | Artifacts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I-001 | 2026-12-21 | Phase 5 | 隔离实机测试 C3 失败：新建空名称文件夹时，`FolderCard` 外层 `<section>` 的 `aria-label` 回落为 `folder.name`（「文件夹名称」），与内部名称 `<input>` 的 `aria-label` 撞名，导致读屏地标与标签选择器先命中容器而非输入框 | 空名称文件夹外层 `<section>` 的 `aria-label` 应使用 `skill.untitledFolder`（「未命名文件夹」），与名称输入框的 `folder.name` 保持区分 | Implementation Gap | /speckit-converge | FR-006, US2-AC2, T008 | Resolved | 已在 T015 修复并经隔离实机浏览器测试 C1–C8 与全量 UI 回归全通验证 | `src/client/folder-card.tsx`, `specs/036-align-dsh-ui/tasks.md` |
