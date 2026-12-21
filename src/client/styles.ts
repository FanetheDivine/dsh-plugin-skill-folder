/**
 * 配置页作用域样式表：对齐 DSH 原生 `--dsw-*` / `--dsh-*` 主题令牌体系。
 * 导出 pageStyleText。
 */
import { FOLDER_CARD_MAX_HEIGHT } from '../constants.ts';

/** 配置页作用域样式表：覆盖表面层级、圆角阶梯、字阶、焦点环、触屏悬停隔离与滚动条继承。 */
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
