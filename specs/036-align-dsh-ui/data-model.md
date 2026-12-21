# Data Model: 配置页面 UI 对齐 DSH 原生风格

本次变更保持既有配置字段、持久化格式与后端接口不变，仅调整前端视图层结构与少量纯视图辅助函数。

## 1. 既有表单状态（保持不变）

| 实体 / 字段 | 类型 | 说明 |
| --- | --- | --- |
| `FolderFields.folders` | `FolderConfig[]` | 技能文件夹列表，每项含 `name`、`description`、`skills` |
| `FolderFields.defaultLimit` | `number` | 默认返回数量（1–20） |
| `FolderFields.descriptionMaxLength` | `number` | 摘要字符上限（40–2000） |
| `FolderFields.alwaysGroup` | `boolean` | 技能变化时是否自动按前缀分组 |
| `FolderFormState` | `SettingsFormShell` + 4 个 `SettingsFieldState` | 暂存草稿、`dirty`、`invalid`、`writable`、`saving`、`failed` |

## 2. 视图辅助状态与纯函数模型（`src/client/folder-view.ts`）

| 纯函数 | 输入 | 输出 | 边界规则 |
| --- | --- | --- | --- |
| `moveMenuEntries(folders, t)` | 文件夹名数组、翻译函数 | `MenuEntry[]` | 空列表无分隔线；空名称使用 `skill.untitledFolder` |
| `moveTargetOf(id, folders)` | 菜单项 id、文件夹名数组 | `string \| null \| undefined` | 仅接受 `ungrouped` 或合法非负整数下标 `folder:<n>` |
| `moveSelectedId(folder, folders)` | 当前归属、文件夹名数组 | `string` | 未找到或 `null` 时回落 `ungrouped` |
| `filterSkillNames(names, descriptions, filter)` | 技能名列表、描述映射、筛选词 | `string[]` | 忽略首尾空白与大小写；空筛选返回原顺序副本 |
| `collapsedAfterRemoval(collapsed, removedIndex)` | 原折叠索引集、删除下标 | `Set<number>` | 移除对应下标，大于该下标的索引减 1 |
| `effectiveFolderCollapsed(collapsed, filterActive, visibleCount)` | 原折叠态、是否筛选中、可见成员数 | `boolean` | 筛选激活且有可见成员时返回 `false` |
| `allFoldersCollapsed(folderCount, collapsed)` | 文件夹总数、折叠索引集 | `boolean` | `folderCount <= 0` 返回 `false` |
| `toggleAllFoldersCollapsed(folderCount, collapsed)` | 文件夹总数、折叠索引集 | `Set<number>` | 全折叠时返回空集，否则返回全索引集 |
| `skillTooltipText(description, missing, missingLabel)` | 技能描述（可选）、是否缺失、缺失文案 | `string \| undefined` | `missing === true` 优先返回缺失文案；否则裁剪空白后的描述，空串返回 `undefined` |

## 3. 页面视图区块结构

1. **工具栏（`.sf-toolbar`）**：无外框水平布局，左侧放置主要动作按钮（新建文件夹、按前缀自动分组、脏态放弃修改），右侧放置带搜索图标与内嵌清除按钮的筛选框及计数 `Tag`。
2. **状态横幅区**：加载提示、错误横幅（带重试按钮）、不完整警告横幅（带重试按钮）、全局校验错误横幅。
3. **文件夹分区（`.sf-section`）**：标题行（标题 + `Tag` 计数 + 全部折叠/展开 `Button`），内容区为空态虚线框或自适应最多两列卡片网格（`minmax(min(100%, 380px), 1fr)`）。
4. **文件夹卡片（`.sf-folder-card`）**：头部包含折叠按钮、轻量行内名称输入框、成员计数 `Tag`、带 `Tooltip` 的危险删除图标按钮；下方依次为行内名称错误（如有）、轻量行内简介输入框、带分隔线与细滚动条的可滚动成员区。
5. **未分组分区（`.sf-ungrouped-card`）**：与文件夹卡片视觉同源的放置区卡片，展示标题、计数 `Tag` 与未分组技能条目。
6. **配置选项分区（`.sf-options-panel`）**：柔和灰底圆角面板，纵向排列「始终分组」开关设置行（标题 + 说明 + `Switch` + 底部 `0.5px` 分隔线）、默认返回数量 `SettingsValueField`、摘要长度上限 `SettingsValueField`。
7. **表单底栏**：沿用原生 `SettingsForm` 底部保存按钮与失败提示。
