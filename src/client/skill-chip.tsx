/**
 * 技能条目：可拖拽，使用宿主提示气泡展示说明，并提供「移动到」菜单作为键盘与非拖拽操作的替代。
 * 导出 SkillChip、其 props 与菜单项构造函数 moveMenuEntries。
 */

import {
  IconChevronDownOutlineRegular,
  IconDragHandleOutlineRegular,
  Menu,
  Tooltip,
} from '@deepseek-ai/dsh-client-ui-primitives/client';
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots/client';
import { useDraggable } from '@dnd-kit/core';
import type { CSSProperties } from 'react';
import { useState } from 'react';
import {
  moveMenuEntries,
  moveSelectedId,
  moveTargetOf,
  skillTooltipText,
  UNGROUPED_ID,
} from './folder-view.ts';
import type { NS } from './locales.ts';

export { moveMenuEntries, moveSelectedId, moveTargetOf, UNGROUPED_ID };

/** 技能条目 props。 */
export interface SkillChipProps {
  /** 技能名。 */
  name: string;
  /** 描述，作为提示气泡文案。 */
  description?: string | undefined;
  /** 当前所属文件夹名，未分组时为 null。 */
  folder: string | null;
  /** 全部文件夹名，用于下拉框。 */
  folders: readonly string[];
  /** 技能当前是否不存在。 */
  missing?: boolean | undefined;
  /** 是否禁用编辑。 */
  disabled: boolean;
  /** 字典。 */
  t: TranslateNS<typeof NS>;
  /** 移动技能。 */
  onMove: (skill: string, target: string | null) => void;
}

/**
 * 渲染一个技能条目。
 * @param props - 技能、归属、可选文件夹与移动动作。
 * @returns 可拖拽的条目。
 */
export function SkillChip(props: SkillChipProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const missing = props.missing === true;
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } =
    useDraggable({
      id: props.name,
      disabled: props.disabled || missing,
      data: { folder: props.folder },
    });
  const currentLabel =
    props.folder === null
      ? props.t('skill.moveToUngrouped')
      : props.folder === ''
        ? props.t('skill.untitledFolder')
        : props.folder;
  const tooltipText = skillTooltipText(props.description, missing, props.t('folder.missing'));
  const dragStyle: CSSProperties | undefined =
    transform === null && !isDragging
      ? undefined
      : {
          ...(transform === null
            ? {}
            : { transform: `translate3d(${String(transform.x)}px, ${String(transform.y)}px, 0)` }),
          ...(isDragging ? { opacity: 0.6, zIndex: 1, position: 'relative' } : {}),
        };
  const dragHandle = (
    <button
      ref={setActivatorNodeRef}
      type="button"
      className="sf-drag-handle"
      data-skill-drag-handle={props.name}
      aria-label={props.t('skill.drag', { name: props.name })}
      {...listeners}
      {...attributes}
    >
      <span aria-hidden="true" className="sf-drag-icon">
        <IconDragHandleOutlineRegular size={12} />
      </span>
      <span className="sf-chip-name">{props.name}</span>
    </button>
  );
  return (
    <span
      ref={setNodeRef}
      className="sf-chip"
      style={dragStyle}
      data-skill-chip={props.name}
      data-missing={missing ? 'true' : undefined}
    >
      {tooltipText === undefined ? (
        dragHandle
      ) : (
        <Tooltip
          portal
          side="top"
          delayMs={300}
          maxWidth={280}
          label={tooltipText}
          disabled={isDragging}
        >
          {dragHandle}
        </Tooltip>
      )}
      <Menu
        open={menuOpen && !props.disabled}
        portal
        autoFocus
        dense
        align="end"
        items={moveMenuEntries(props.folders, props.t)}
        selectedId={moveSelectedId(props.folder, props.folders)}
        onClose={() => {
          setMenuOpen(false);
        }}
        onSelect={(id) => {
          setMenuOpen(false);
          const target = moveTargetOf(id, props.folders);
          if (target !== undefined && target !== props.folder) props.onMove(props.name, target);
        }}
        anchor={
          <button
            type="button"
            className="sf-move-trigger"
            aria-label={`${props.t('skill.move')} ${props.name}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            title={currentLabel}
            data-skill-move={props.name}
            disabled={props.disabled}
            // 菜单交互时不触发拖拽
            onPointerDown={(event) => {
              event.stopPropagation();
            }}
            onClick={() => {
              setMenuOpen((open) => !open);
            }}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (!menuOpen && event.key === 'ArrowDown') {
                event.preventDefault();
                setMenuOpen(true);
              }
            }}
          >
            <span className="sf-move-label">{currentLabel}</span>
            <IconChevronDownOutlineRegular size={12} />
          </button>
        }
      />
    </span>
  );
}
