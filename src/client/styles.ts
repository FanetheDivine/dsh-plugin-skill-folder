/**
 * 配置页共享样式：只引用 `--dsw-alias-*` 主题令牌。
 * 导出各区域的内联样式常量。
 */
import type { CSSProperties } from 'react';

import { FOLDER_CARD_MAX_HEIGHT } from '../constants.ts';

/** 页面纵向栈，限制内容宽度并允许窄屏收缩。 */
export const pageStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
  width: '100%',
  maxWidth: 1200,
  minWidth: 0,
  margin: '0 auto',
  padding: '8px 0',
  boxSizing: 'border-box',
};

/** 页面标题与用途说明。 */
export const pageHeaderStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
};

/** 页面主标题。 */
export const pageTitleStyle: CSSProperties = {
  margin: 0,
  fontSize: 18,
  fontWeight: 600,
  lineHeight: 1.4,
  color: 'var(--dsw-alias-label-primary)',
};

/** 页面用途说明。 */
export const pageDescriptionStyle: CSSProperties = {
  margin: 0,
  maxWidth: 720,
  fontSize: 13,
  lineHeight: '20px',
  color: 'var(--dsw-alias-label-secondary)',
};

/** 分组操作与筛选所在的工具面板。 */
export const toolbarStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
  padding: 12,
  border: '0.5px solid var(--dsw-alias-border-l2)',
  borderRadius: 10,
  background: 'var(--dsw-alias-bg-layer-1)',
};

/** 工具栏内的主要操作组。 */
export const toolbarActionsStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
};

/** 筛选输入与结果计数的容器。 */
export const filterGroupStyle: CSSProperties = {
  display: 'flex',
  flex: '1 1 240px',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: 8,
  minWidth: 0,
};

/** 自适应文件夹卡片网格。 */
export const folderGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
  gap: 12,
  alignItems: 'start',
};

/** 文件夹与未分组区域的共同容器。 */
export const folderSectionStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  minWidth: 0,
};

/** 区块标题行。 */
export const sectionHeaderStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
};

/** 区块标题与徽标的组合。 */
export const sectionTitleGroupStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
  minWidth: 0,
};

/** 区块右侧操作区。 */
export const sectionActionsStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 8,
};

/** 没有文件夹时的引导卡片。 */
export const emptyFoldersStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  padding: '16px 14px',
  border: '0.5px dashed var(--dsw-alias-border-l2)',
  borderRadius: 10,
  background: 'var(--dsw-alias-bg-layer-1)',
  color: 'var(--dsw-alias-label-secondary)',
};

/** 区域计数与状态 badge。 */
export const badgeStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 20,
  padding: '0 7px',
  borderRadius: 10,
  background: 'var(--dsw-alias-bg-layer-2)',
  color: 'var(--dsw-alias-label-secondary)',
  fontSize: 11,
  lineHeight: '18px',
  whiteSpace: 'nowrap',
};

/** 加载、错误与警告状态的统一容器。 */
export const statusStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
  margin: 0,
  padding: '8px 10px',
  border: '0.5px solid var(--dsw-alias-border-l2)',
  borderRadius: 8,
  background: 'var(--dsw-alias-bg-layer-1)',
};

/** 区块标题。 */
export const sectionTitleStyle: CSSProperties = {
  margin: 0,
  fontSize: 13,
  fontWeight: 500,
  lineHeight: 1.5,
  color: 'var(--dsw-alias-label-primary)',
};

/** 次级说明文字。 */
export const hintStyle: CSSProperties = {
  margin: 0,
  fontSize: 12,
  lineHeight: '18px',
  color: 'var(--dsw-alias-label-secondary)',
};

/** 错误状态容器与文字。 */
export const errorStyle: CSSProperties = {
  ...statusStyle,
  ...hintStyle,
  borderColor: 'var(--dsw-alias-state-error-primary)',
  color: 'var(--dsw-alias-state-error-primary)',
};

/** 警告状态容器与文字。 */
export const warnStyle: CSSProperties = {
  ...statusStyle,
  ...hintStyle,
  borderColor: 'var(--dsw-alias-state-warn-primary)',
  color: 'var(--dsw-alias-state-warn-primary)',
};

/** 次级按钮。 */
export const buttonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  minHeight: 30,
  padding: '0 12px',
  border: '0.5px solid var(--dsw-alias-border-l2)',
  borderRadius: 6,
  background: 'var(--dsw-alias-bg-layer-2)',
  color: 'var(--dsw-alias-label-primary)',
  fontSize: 12,
  fontWeight: 500,
  cursor: 'pointer',
};

/** 主要操作按钮。 */
export const primaryButtonStyle: CSSProperties = {
  ...buttonStyle,
  borderColor: 'var(--dsw-alias-brand-primary)',
  background: 'var(--dsw-alias-brand-primary)',
  color: 'var(--dsw-alias-bg-base)',
};

/** 折叠等紧凑图标按钮。 */
export const iconButtonStyle: CSSProperties = {
  display: 'inline-flex',
  flex: '0 0 28px',
  alignItems: 'center',
  justifyContent: 'center',
  width: 28,
  height: 28,
  padding: 0,
  border: 'none',
  borderRadius: 6,
  background: 'transparent',
  color: 'var(--dsw-alias-label-primary)',
  cursor: 'pointer',
  fontSize: 16,
};

/** 文字按钮，用于删除或批量折叠等低强调操作。 */
export const textButtonStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  height: 24,
  padding: '0 6px',
  border: 'none',
  borderRadius: 4,
  background: 'transparent',
  color: 'var(--dsw-alias-label-secondary)',
  fontSize: 12,
  cursor: 'pointer',
};

/** 单行输入框。 */
export const inputStyle: CSSProperties = {
  height: 30,
  minWidth: 0,
  padding: '0 9px',
  border: '0.5px solid var(--dsw-alias-border-l2)',
  borderRadius: 6,
  background: 'var(--dsw-alias-bg-base)',
  color: 'var(--dsw-alias-label-primary)',
  fontSize: 12,
  boxSizing: 'border-box',
};

/** 文件夹名称输入框。 */
export const folderNameInputStyle: CSSProperties = {
  ...inputStyle,
  flex: '1 1 160px',
  fontWeight: 600,
};

/** 带前置搜索图标的筛选输入外框。 */
export const searchBoxStyle: CSSProperties = {
  display: 'inline-flex',
  flex: '1 1 180px',
  alignItems: 'center',
  gap: 6,
  height: 30,
  minWidth: 0,
  padding: '0 9px',
  border: '0.5px solid var(--dsw-alias-border-l2)',
  borderRadius: 6,
  background: 'var(--dsw-alias-bg-base)',
  color: 'var(--dsw-alias-label-secondary)',
  boxSizing: 'border-box',
};

/** 筛选输入框。 */
export const filterInputStyle: CSSProperties = {
  flex: '1 1 120px',
  width: '100%',
  minWidth: 0,
  height: '100%',
  padding: 0,
  border: 'none',
  outline: 'none',
  background: 'transparent',
  color: 'var(--dsw-alias-label-primary)',
  fontSize: 12,
};

/** 非法输入框。 */
export const invalidInputStyle: CSSProperties = {
  ...inputStyle,
  borderColor: 'var(--dsw-alias-state-error-primary)',
};

/** 文件夹卡片与未分组区域的外框。 */
export const cardStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  minWidth: 0,
  padding: 14,
  border: '0.5px solid var(--dsw-alias-border-l2)',
  borderRadius: 10,
  background: 'var(--dsw-alias-bg-layer-1)',
  boxSizing: 'border-box',
};

/** 拖拽经过时的放置区高亮。 */
export const cardActiveStyle: CSSProperties = {
  ...cardStyle,
  borderColor: 'var(--dsw-alias-brand-primary)',
  background: 'var(--dsw-alias-bg-layer-2)',
};

/** 文件夹卡片外框：内边距交给内层，滚动条才能贴住卡片内边缘。 */
export const folderCardStyle: CSSProperties = {
  ...cardStyle,
  gap: 0,
  padding: 0,
  maxHeight: FOLDER_CARD_MAX_HEIGHT,
  overflow: 'hidden',
};

/** 文件夹卡片被拖拽经过时的放置区高亮。 */
export const folderCardActiveStyle: CSSProperties = {
  ...folderCardStyle,
  borderColor: 'var(--dsw-alias-brand-primary)',
  background: 'var(--dsw-alias-bg-layer-2)',
};

/** 卡片内层：承载标题行、名称错误与简介的内边距。 */
export const cardBodyStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  flexShrink: 0,
  gap: 10,
  padding: 14,
};

/** 成员区滚动容器：零内边距，滚动条贴住卡片内边缘。 */
export const memberScrollStyle: CSSProperties = {
  flex: '0 1 auto',
  minHeight: 0,
  overflowX: 'hidden',
  overflowY: 'auto',
};

/** 卡片标题行：名称、计数与删除按钮。 */
export const cardHeaderStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 8,
};

/** 卡片右侧计数与操作。 */
export const cardActionsStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  marginLeft: 'auto',
};

/** 折叠箭头。 */
export const collapseIconStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  lineHeight: 1,
  transition: 'transform 120ms ease',
};

/** 成员列表：技能条目折行排列。 */
export const chipListStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 6,
  minHeight: 30,
  minWidth: 0,
};

/** 滚动容器内层：条目相对卡片边缘的内缩放在这里。 */
export const memberBodyStyle: CSSProperties = {
  ...chipListStyle,
  padding: '0 14px 14px',
};

/** 一个技能条目。 */
export const chipStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  maxWidth: '100%',
  minHeight: 28,
  padding: '2px 4px 2px 8px',
  border: '0.5px solid var(--dsw-alias-border-l1)',
  borderRadius: 6,
  background: 'var(--dsw-alias-bg-layer-2)',
  boxSizing: 'border-box',
  color: 'var(--dsw-alias-label-primary)',
  fontSize: 12,
  cursor: 'grab',
  touchAction: 'none',
  userSelect: 'none',
};

/** 未找到的成员。 */
export const missingChipStyle: CSSProperties = {
  ...chipStyle,
  color: 'var(--dsw-alias-state-warn-primary)',
  borderStyle: 'dashed',
  cursor: 'default',
};

/** 条目名称：超长时省略。 */
export const chipNameStyle: CSSProperties = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

/** 独立拖拽手柄与技能名称。 */
export const dragHandleStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
  minWidth: 0,
  padding: 0,
  border: 0,
  borderRadius: 4,
  background: 'transparent',
  color: 'inherit',
  font: 'inherit',
  cursor: 'grab',
  touchAction: 'none',
};

/** 拖拽手柄图标。 */
export const dragIconStyle: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  flexShrink: 0,
  color: 'var(--dsw-alias-label-secondary)',
};

/** 仅供读屏播报的实时状态。 */
export const srOnlyStyle: CSSProperties = {
  position: 'absolute',
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 0,
};

/** 「移动到」菜单的触发按钮：显示当前分组与下拉箭头。 */
export const moveTriggerStyle: CSSProperties = {
  display: 'inline-flex',
  flexShrink: 0,
  alignItems: 'center',
  gap: 2,
  height: 20,
  maxWidth: 112,
  padding: '0 4px 0 6px',
  border: 'none',
  borderRadius: 4,
  background: 'var(--dsw-alias-bg-layer-1)',
  color: 'var(--dsw-alias-label-secondary)',
  font: 'inherit',
  fontSize: 11,
  cursor: 'pointer',
};

/** 触发按钮内的分组名：超长时省略。 */
export const moveTriggerLabelStyle: CSSProperties = {
  minWidth: 0,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

/** 区块分隔：0.5px 的 l2 分隔线。 */
export const dividerStyle: CSSProperties = {
  borderTop: '0.5px solid var(--dsw-alias-border-l2)',
};

/** 搜索选项的自适应两列布局。 */
export const optionsGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
  gap: 12,
  paddingTop: 4,
};

/** 页面内控件的键盘焦点与悬停样式。 */
export const focusStyleText = `
  [data-skill-folder-page] button:focus-visible,
  [data-skill-folder-page] input:not([data-skill-filter-input]):focus-visible,
  [data-skill-folder-page] [data-skill-search-box]:focus-within,
  [data-skill-folder-page] [data-skill-drag-handle]:focus-visible {
    outline: 2px solid var(--dsw-alias-brand-primary);
    outline-offset: 2px;
  }
  [data-skill-folder-page] button:disabled,
  [data-skill-folder-page] input:disabled {
    cursor: not-allowed;
    opacity: 0.55;
  }
  [data-skill-folder-page] [data-skill-move]:not(:disabled):hover,
  [data-skill-folder-page] [data-skill-move][aria-expanded='true'],
  [data-skill-folder-page] [data-folder-collapse]:not(:disabled):hover,
  [data-skill-folder-page] [data-folder-delete]:not(:disabled):hover,
  [data-skill-folder-page] [data-folder-toggle-all]:not(:disabled):hover {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }
`;

/** 成员区滚动条：Chromium 用 8px 细滚动条，其他引擎退回标准滚动条属性。 */
export const scrollbarStyleText = `
  [data-skill-folder-page] [data-folder-members]::-webkit-scrollbar {
    width: 8px;
  }
  [data-skill-folder-page] [data-folder-members]::-webkit-scrollbar-thumb {
    border-radius: 4px;
    background: var(--dsw-alias-label-secondary);
  }
  [data-skill-folder-page] [data-folder-members]::-webkit-scrollbar-track {
    background: transparent;
  }
  @supports not selector(::-webkit-scrollbar) {
    [data-skill-folder-page] [data-folder-members] {
      scrollbar-width: thin;
      scrollbar-color: var(--dsw-alias-label-secondary) transparent;
    }
  }
`;

/** 配置页作用域样式表：对齐 DSH 原生表面层、圆角阶梯、字阶、焦点环与滚动条规范。 */
export const pageStyleText = `
  [data-skill-folder-page] {
    display: flex;
    flex-direction: column;
    gap: 24px;
    width: 100%;
    min-width: 0;
    box-sizing: border-box;
  }

  [data-skill-folder-page] .sf-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }

  [data-skill-folder-page] .sf-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 12px;
  }

  [data-skill-folder-page] .sf-toolbar-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  [data-skill-folder-page] .sf-toolbar-btn {
    height: 32px;
    padding: 0 12px;
    border-radius: var(--dsw-radius-md);
    font-size: 13px;
    line-height: 20px;
    font-weight: 500;
  }

  [data-skill-folder-page] .sf-filter-group {
    display: flex;
    flex: 1 1 240px;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    min-width: 0;
  }

  [data-skill-folder-page] .sf-search-box {
    display: inline-flex;
    flex: 1 1 200px;
    max-width: 320px;
    align-items: center;
    gap: 6px;
    height: 32px;
    min-width: 0;
    padding: 0 8px 0 10px;
    border: 0.5px solid var(--dsw-alias-border-l4);
    border-radius: var(--dsw-radius-md);
    background: var(--dsw-alias-bg-layer-1);
    color: var(--dsw-alias-label-tertiary);
    box-sizing: border-box;
    transition: border-color 120ms ease;
  }

  [data-skill-folder-page] .sf-search-box:focus-within {
    border-color: var(--dsw-alias-state-business-primary);
  }

  [data-skill-folder-page] .sf-search-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  [data-skill-folder-page] .sf-search-input {
    flex: 1 1 80px;
    width: 100%;
    min-width: 0;
    height: 100%;
    padding: 0;
    border: none;
    outline: none;
    background: transparent;
    color: var(--dsw-alias-label-primary);
    font: inherit;
    font-size: 13px;
    line-height: 20px;
  }

  [data-skill-folder-page] .sf-search-input::placeholder {
    color: var(--dsw-alias-label-tertiary);
  }

  [data-skill-folder-page] .sf-search-input::-webkit-search-cancel-button {
    -webkit-appearance: none;
    appearance: none;
  }

  [data-skill-folder-page] .sf-search-clear {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 20px;
    height: 20px;
    padding: 0;
    border: none;
    border-radius: 999px;
    corner-shape: round;
    background: transparent;
    color: var(--dsw-alias-label-tertiary);
    cursor: pointer;
    transition: background-color 120ms ease, color 120ms ease;
  }

  [data-skill-folder-page] .sf-banner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
    margin: 0;
    padding: 10px 14px;
    border-radius: var(--dsw-radius-lg);
    font-size: 13px;
    line-height: 20px;
  }

  [data-skill-folder-page] .sf-banner-icon {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
  }

  [data-skill-folder-page] .sf-banner-text {
    flex: 1 1 180px;
    min-width: 0;
  }

  [data-skill-folder-page] .sf-banner-info {
    background: var(--dsw-alias-bg-module-platform);
    color: var(--dsw-alias-label-secondary);
  }

  [data-skill-folder-page] .sf-banner-warn {
    background: var(--dsw-alias-state-warn-tertiary);
    color: var(--dsw-alias-label-secondary);
  }

  [data-skill-folder-page] .sf-banner-warn .sf-banner-icon {
    color: var(--dsw-alias-state-warn-primary);
  }

  [data-skill-folder-page] .sf-banner-error {
    border: 0.5px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 18%, transparent);
    background: var(--dsw-alias-interactive-bg-hover-danger);
    color: var(--dsw-alias-label-primary);
  }

  [data-skill-folder-page] .sf-banner-error .sf-banner-icon {
    color: var(--dsw-alias-state-error-primary);
  }

  [data-skill-folder-page] .sf-section {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  [data-skill-folder-page] .sf-section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 28px;
  }

  [data-skill-folder-page] .sf-section-title-group {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  [data-skill-folder-page] .sf-section-title {
    margin: 0;
    font-size: 14px;
    font-weight: 500;
    line-height: 20px;
    color: var(--dsw-alias-label-primary);
  }

  [data-skill-folder-page] .sf-empty-folders {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 16px 18px;
    border: 1px dashed var(--dsw-alias-border-l3);
    border-radius: var(--dsw-radius-lg);
    background: transparent;
    color: var(--dsw-alias-label-tertiary);
    font-size: 13px;
    line-height: 20px;
  }

  [data-skill-folder-page] .sf-folder-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr));
    gap: 14px;
    align-items: start;
  }

  [data-skill-folder-page] .sf-folder-card,
  [data-skill-folder-page] .sf-ungrouped-card {
    display: flex;
    flex-direction: column;
    min-width: 0;
    border: 0.5px solid var(--dsw-alias-settings-card-stroke);
    border-radius: var(--dsw-radius-xl);
    background: var(--dsw-alias-settings-card-fill);
    box-sizing: border-box;
    transition: border-color 140ms ease, background-color 140ms ease;
  }

  [data-skill-folder-page] .sf-folder-card {
    max-height: ${String(FOLDER_CARD_MAX_HEIGHT)}px;
    overflow: hidden;
  }

  [data-skill-folder-page] .sf-ungrouped-card {
    gap: 12px;
    padding: 16px;
  }

  [data-skill-folder-page] .sf-folder-card[data-drop-over='true'],
  [data-skill-folder-page] .sf-ungrouped-card[data-drop-over='true'] {
    border-color: var(--dsw-alias-state-business-primary);
    background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 8%, var(--dsw-alias-settings-card-fill));
  }

  [data-skill-folder-page] .sf-card-head {
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    gap: 6px;
    padding: 14px 14px 12px;
  }

  [data-skill-folder-page] .sf-card-head-row {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  [data-skill-folder-page] .sf-icon-btn {
    display: inline-flex;
    flex: 0 0 28px;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: none;
    border-radius: var(--dsw-radius-sm);
    background: transparent;
    color: var(--dsw-alias-label-secondary);
    cursor: pointer;
    transition: background-color 120ms ease, color 120ms ease;
  }

  [data-skill-folder-page] .sf-collapse-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
    transition: transform 140ms ease;
  }

  [data-skill-folder-page] .sf-inline-input {
    min-width: 0;
    border: 0.5px solid transparent;
    border-radius: var(--dsw-radius-sm);
    background: transparent;
    font: inherit;
    box-sizing: border-box;
    transition: border-color 120ms ease, background-color 120ms ease;
  }

  [data-skill-folder-page] .sf-inline-input::placeholder {
    color: var(--dsw-alias-label-tertiary);
    font-weight: 400;
  }

  [data-skill-folder-page] .sf-folder-name {
    flex: 1 1 120px;
    height: 30px;
    padding: 0 8px;
    font-size: 14px;
    font-weight: 500;
    line-height: 20px;
    color: var(--dsw-alias-label-primary);
  }

  [data-skill-folder-page] .sf-folder-name[data-empty='true'] {
    border-color: var(--dsw-alias-border-l4);
    background: var(--dsw-alias-bg-layer-1);
  }

  [data-skill-folder-page] .sf-folder-desc {
    width: calc(100% - 34px);
    height: 28px;
    margin-left: 34px;
    padding: 0 8px;
    font-size: 12px;
    line-height: 18px;
    color: var(--dsw-alias-label-secondary);
  }

  [data-skill-folder-page] .sf-inline-input:focus {
    outline: none;
    border-color: var(--dsw-alias-state-business-primary);
    background: var(--dsw-alias-bg-layer-1);
  }

  [data-skill-folder-page] .sf-inline-input[aria-invalid='true'] {
    border-color: var(--dsw-alias-state-error-primary);
    background: var(--dsw-alias-bg-layer-1);
  }

  [data-skill-folder-page] .sf-field-error {
    margin: 0 0 0 42px;
    font-size: 12px;
    line-height: 18px;
    color: var(--dsw-alias-state-error-primary);
  }

  [data-skill-folder-page] .sf-card-actions {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 4px;
    margin-left: auto;
  }

  [data-skill-folder-page] .sf-member-scroll {
    flex: 0 1 auto;
    min-height: 0;
    overflow-x: hidden;
    overflow-y: auto;
    border-top: 0.5px solid var(--dsw-alias-border-l2);
    --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2);
    --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2);
  }

  [data-skill-folder-page] .sf-member-scroll[hidden] {
    display: none;
  }

  [data-skill-folder-page] .sf-member-body {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    min-height: 32px;
    min-width: 0;
    padding: 12px 14px 14px;
  }

  [data-skill-folder-page] .sf-chip-list {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    min-height: 32px;
    min-width: 0;
  }

  [data-skill-folder-page] .sf-muted {
    margin: 0;
    font-size: 12px;
    line-height: 18px;
    color: var(--dsw-alias-label-tertiary);
  }

  [data-skill-folder-page] .sf-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    max-width: 100%;
    min-height: 28px;
    padding: 2px 4px 2px 8px;
    border: 0.5px solid var(--dsw-alias-border-l3);
    border-radius: var(--dsw-radius-sm);
    background: var(--dsw-alias-bg-module-platform);
    box-sizing: border-box;
    color: var(--dsw-alias-label-primary);
    font-size: 12px;
    line-height: 18px;
    touch-action: none;
    user-select: none;
    transition: border-color 120ms ease, background-color 120ms ease;
  }

  [data-skill-folder-page] .sf-chip[data-missing='true'] {
    border-style: dashed;
    border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent);
    background: var(--dsw-alias-state-warn-tertiary);
    color: var(--dsw-alias-state-warn-primary);
  }

  [data-skill-folder-page] .sf-drag-handle {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-width: 0;
    padding: 0;
    border: 0;
    border-radius: var(--dsw-radius-xs);
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: grab;
    touch-action: none;
  }

  [data-skill-folder-page] .sf-chip[data-missing='true'] .sf-drag-handle {
    cursor: default;
  }

  [data-skill-folder-page] .sf-drag-icon {
    display: inline-flex;
    align-items: center;
    flex-shrink: 0;
    color: var(--dsw-alias-label-tertiary);
  }

  [data-skill-folder-page] .sf-chip-name {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-skill-folder-page] .sf-move-trigger {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 2px;
    height: 22px;
    max-width: 112px;
    padding: 0 5px 0 6px;
    border: none;
    border-radius: var(--dsw-radius-xs);
    background: transparent;
    color: var(--dsw-alias-label-secondary);
    font: inherit;
    font-size: 11px;
    line-height: 16px;
    cursor: pointer;
    transition: background-color 120ms ease, color 120ms ease;
  }

  [data-skill-folder-page] .sf-move-trigger[aria-expanded='true'] {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-primary);
  }

  [data-skill-folder-page] .sf-move-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  [data-skill-folder-page] .sf-options-panel {
    display: flex;
    flex-direction: column;
    padding: 0 16px;
    border-radius: var(--dsw-radius-lg);
    background: var(--dsw-alias-bg-module-platform);
  }

  [data-skill-folder-page] .sf-switch-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 14px 0;
    border-bottom: 0.5px solid var(--dsw-alias-border-l2);
  }

  [data-skill-folder-page] .sf-switch-meta {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  [data-skill-folder-page] .sf-switch-label {
    font-size: 13px;
    font-weight: 500;
    line-height: 1.5;
    color: var(--dsw-alias-label-primary);
  }

  [data-skill-folder-page] .sf-switch-hint {
    margin: 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--dsw-alias-label-tertiary);
  }

  [data-skill-folder-page] :is(.sf-icon-btn, .sf-search-clear, .sf-drag-handle, .sf-move-trigger):focus-visible {
    outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary));
    outline-offset: 1px;
  }

  [data-skill-folder-page] :is(.sf-icon-btn, .sf-search-clear, .sf-move-trigger, .sf-inline-input):disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }

  @media (hover: hover) {
    [data-skill-folder-page] .sf-search-clear:not(:disabled):hover {
      background: var(--dsw-alias-interactive-bg-hover);
      color: var(--dsw-alias-label-primary);
    }

    [data-skill-folder-page] .sf-icon-btn:not(:disabled):hover {
      background: var(--dsw-alias-interactive-bg-hover);
      color: var(--dsw-alias-label-primary);
    }

    [data-skill-folder-page] .sf-icon-btn-danger:not(:disabled):hover {
      background: var(--dsw-alias-interactive-bg-hover-danger);
      color: var(--dsw-alias-state-error-primary);
    }

    [data-skill-folder-page] .sf-inline-input:not(:disabled):not(:focus):hover {
      border-color: var(--dsw-alias-border-l3);
      background: var(--dsw-alias-interactive-bg-hover);
    }

    [data-skill-folder-page] .sf-move-trigger:not(:disabled):hover {
      background: var(--dsw-alias-interactive-bg-hover);
      color: var(--dsw-alias-label-primary);
    }
  }

  @media (max-width: 480px) {
    [data-skill-folder-page] .sf-search-box {
      max-width: none;
    }

    [data-skill-folder-page] .sf-filter-group {
      justify-content: flex-start;
    }

    [data-skill-folder-page] .sf-folder-desc {
      width: 100%;
      margin-left: 0;
    }

    [data-skill-folder-page] .sf-field-error {
      margin-left: 8px;
    }
  }
`;
