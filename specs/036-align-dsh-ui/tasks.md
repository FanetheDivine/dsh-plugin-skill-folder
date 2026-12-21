---
description: "Task list for aligning the skill-folder config page UI with DSH native style"
---

# Tasks: 配置页面 UI 对齐 DSH 原生风格

**Input**: Design documents from `specs/036-align-dsh-ui/`

**Prerequisites**: `plan.md` (`Waived`), `spec.md` (`Waived`), `research.md`, `data-model.md`, `quickstart.md`

**Organization**: Tasks are organized by foundational layer, user stories (P1 → P2/P3), and isolated real-device verification & polish. Each phase maps to one commit containing its code/test outputs and checked `[X]` items.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story mapping (`[US1]`, `[US2]`, `[US3]`, `[US4]`)

---

## Phase 1: Foundational (样式令牌体系与纯视图逻辑)

**Purpose**: 建立符合 DSH 原生设计系统的作用域样式表和纯视图辅助函数，作为所有界面重构的公共基础。

- [X] T001 [P] Add unit tests for `skillTooltipText` boundary cases (`missing=true`, empty/whitespace/trimmed description) in `tests/client-logic.test.ts`
- [X] T002 [P] Implement `skillTooltipText` pure helper in `src/client/folder-view.ts`
- [X] T003 Rebuild scoped DSH-aligned stylesheet `pageStyleText` (semantic surfaces `--dsw-alias-settings-card-*` / `--dsw-alias-bg-module-platform`, `--dsw-radius-*` corners, `font-weight: 500`, focus ring tokens, `@media (hover: hover)` hover isolation, native 5px scrollbar token inheritance, and responsive rules) in `src/client/styles.ts`

**Checkpoint**: 纯视图函数单测通过，作用域样式表就绪。

---

## Phase 2: User Story 1 - 与宿主一致的视觉层次与原生控件体验 (Priority: P1) 🎯 MVP

**Goal**: 消除配置页与宿主详情页的重复页头和控件脱节，让工具栏、按钮、筛选框和状态横幅达到 DSH 原生视觉标准。

**Independent Test**: `[Real-Device: DSH]` 打开配置页验证顶部无重复页头，工具栏无硬框，按钮/筛选框/横幅在浅色与深色主题下与宿主一致。

- [X] T004 [US1] Remove duplicate page title/description header and extra max-width wrapper, mount `<style data-skill-folder-styles>{pageStyleText}</style>`, and align top-level vertical spacing with host `RowDetail` in `src/client/folder-page.tsx`
- [X] T005 [US1] Refactor toolbar into a frameless flex row using native `Button` (`primary` / `outline` / `ghost`), `Tooltip` for auto-group hint, `Tag` result counter, and DSH-spec search box with embedded leading search icon and trailing clear icon button in `src/client/folder-page.tsx`
- [X] T006 [US1] Refactor loading, load error, incomplete warning, and validation error notices into soft DSH semantic banners with `IconWarningOutlineRegular` and native retry `Button` in `src/client/folder-page.tsx`

**Checkpoint**: 顶部工具栏与状态反馈完全符合 DSH 视觉规范。

---

## Phase 3: User Story 2 - 舒展清晰的文件夹与技能管理布局 (Priority: P1)

**Goal**: 全面升级技能条目、文件夹卡片、空状态、自适应最多两列网格与未分组放置区，提升信息清晰度与操作反馈。

**Independent Test**: `[Unit: Function I/O]` 视图筛选/折叠/菜单/提示文案纯函数单测通过；`[Real-Device: DSH]` 卡片行内编辑、危险删除按钮、技能条目 Tooltip、拖拽蓝边高亮与限高细滚动条均表现自然。

- [X] T007 [P] [US2] Refactor `SkillChip` to use `--dsw-alias-bg-module-platform` pill surface, native `Tooltip` driven by `skillTooltipText`, transparent hoverable move trigger, and soft warning styling for missing skills in `src/client/skill-chip.tsx`
- [X] T008 [P] [US2] Refactor `FolderCard` into a lightweight DSH settings card with frameless-until-hover/focus inline name and description inputs (clear border when empty or invalid), frameless inline red validation text, `Tag` member badge, icon-only danger-hover delete button wrapped in `Tooltip`, and separated scrollable member list in `src/client/folder-card.tsx`
- [X] T009 [US2] Update folders section header (native `Tag` count + `Button` toggle-all), dashed empty state card, max-two-column responsive grid (`minmax(min(100%, 380px), 1fr)`), and `UngroupedArea` drop zone with DSH blue drop highlight in `src/client/folder-page.tsx`

**Checkpoint**: 文件夹卡片、未分组区与技能条目的视觉层次与交互细节全面对齐 DSH。

---

## Phase 4: User Story 3 & 4 - 统一设置选项面板、双语文案与键盘无障碍 (Priority: P2 / P3)

**Goal**: 用原生灰底纵向设置面板收拢「始终分组」开关与搜索选项，完善中英文字典、窄屏适配与键盘无障碍。

**Independent Test**: `[Unit: Function I/O]` `tests/folder-form.test.ts` 与 `tests/client-logic.test.ts` 全量通过；`[Real-Device: DSH]` 选项面板分隔线规整，开关与数值保存正常，中英文与 320px 窄屏无异常。

- [X] T010 [US3] Replace the two-column options grid with a vertical `--dsw-alias-bg-module-platform` rounded panel containing an `alwaysGroup` native `Switch` row (with full label, description, and `0.5px` bottom hairline) stacked cleanly above both `SettingsValueField` controls in `src/client/folder-page.tsx`
- [X] T011 [P] [US4] Sync `zh` and `en` locale keys (options section title, switch hint wording, icon button tooltips/accessible labels) and verify keyboard focus restoration targets across `src/client/locales.ts`, `src/client/folder-page.tsx`, and `src/client/folder-card.tsx`
- [X] T012 [US3] Verify and keep pure unit tests for form/view boundaries green and run `pnpm format && pnpm check` across `tests/client-logic.test.ts` and `tests/folder-form.test.ts`

**Checkpoint**: 所有前端代码重构与纯逻辑单元测试完成，`pnpm format && pnpm check` 通过。

---

## Phase 5: 隔离实机端到端验证与交付收口

**Purpose**: 修复实机自测缺陷，在四重隔离真实 DSH 宿主中完成浅色/深色/窄屏/双语/交互端到端验证与截图目检，更新变更记录并通过全量交付门禁。

- [X] T015 [US2] Fix duplicate `aria-label` on empty `FolderCard` `<section>` to fall back to `skill.untitledFolder` instead of `folder.name` (I-001) in `src/client/folder-card.tsx`
- [X] T013 Execute isolated real-device verification following `.dsh/skills/real-device-test/SKILL.md`: verify light & dark themes, 320px responsive layout, zh/en switching, full config interactions (create/rename/describe/validate/delete/drag/menu-move/auto-group/filter-clear/collapse/scroll/switch/options/discard/save), keyboard focus, zero console errors, inspect screenshots, and tear down isolated environment
- [X] T014 Review diff against Constitution Principles II, IV, V, VI, update `CHANGELOG.md`, and run `pnpm format && pnpm run full-check` with exit code 0

---

## Dependencies & Execution Order

- **Phase 1 (Foundational)** → blocks Phases 2, 3, 4.
- **Phase 2 (US1)** → establishes root page container, toolbar, and banners in `folder-page.tsx`.
- **Phase 3 (US2)** → `T007` and `T008` run in parallel (`skill-chip.tsx` and `folder-card.tsx`), followed by `T009` (`folder-page.tsx`).
- **Phase 4 (US3 & US4)** → completes options panel, locales, accessibility, and `pnpm check`.
- **Phase 5 (Verification & Polish)** → depends on Phases 1–4; executes isolated real-device test and full delivery gate.

## Implementation Strategy

- **MVP**: Phases 1–3 deliver the primary visual and layout alignment (P1).
- **Full Scope**: Phase 4 delivers the unified settings options panel, i18n, and accessibility (P2/P3); Phase 5 validates end-to-end in an isolated real DSH host before PR creation and merge.
