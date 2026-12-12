# Requirements Checklist: 升级 DSH 宿主依赖到 0.3.0-rc.1 与传递依赖规范

**Purpose**: 核验规格草稿的需求质量：完整、无歧义、可测试。
**Created**: 2026-12-13
**Feature**: [spec.md](../spec.md)

**Review Ownership**: 本清单由审查者维护。仅在审查确认需求质量标准满足时标记 `[x]`。
**Marker Semantics**: `[x]` 表示该需求质量标准已审查通过，不代表实现完成。

## 完整性

- [x] CHK001 目标 DSH 版本已明确（`0.3.0-rc.1`，D-001 已确认）
- [x] CHK002 传递 peer 依赖的同步范围已写入 FR-002
- [x] CHK003 `minimumReleaseAgeExclude` 的同步要求已写入 FR-003
- [x] CHK004 规范写入目标位置与测试校验已明确（宪章原则 I + `tests/dependency-versions.test.ts`，D-002 已确认）
- [x] CHK005 `0.3.0-rc.1` 破坏性接口与环境适配授权已写入 FR-005、FR-006（D-003 已确认）
- [x] CHK006 实机测试与合并收尾要求已写入 FR-008 与 FR-009

## 一致性

- [x] CHK007 验收场景与功能需求一一对应
- [x] CHK008 全部决策已归档至 `Clarifications`，`Open Decisions` 为空

## 可测试性

- [x] CHK009 每条验收场景可通过读取清单、文档或运行命令验证
- [x] CHK010 成功标准可度量（安装成功、检查通过、实机测试通过、合并清理完成）

## Notes

- D-001 ~ D-003 已全部由用户确认并获批，规格状态已置为 `Approved`，可进入 `/speckit-plan`。
