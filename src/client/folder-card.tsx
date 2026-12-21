/**
 * 文件夹卡片：轻量行内编辑名称与简介、成员列表、放置区与危险删除图标按钮。
 * 导出 FolderCard、folderDropId 与其 props。
 */

import {
  IconChevronDownOutlineRegular,
  IconTrashOutlineRegular,
  Tag,
  Tooltip,
} from '@deepseek-ai/dsh-client-ui-primitives/client';
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots/client';
import { useDroppable } from '@dnd-kit/core';
import { useId } from 'react';

import type { FolderConfig } from '../config.ts';
import { MAX_FOLDER_NAME_LENGTH } from '../constants.ts';
import type { FolderError } from '../folders.ts';
import type { NS } from './locales.ts';
import { SkillChip } from './skill-chip.tsx';

/** 文件夹放置区的 id：用下标，名称编辑时保持稳定。 */
export function folderDropId(index: number): string {
  return `folder:${String(index)}`;
}

/** 文件夹卡片 props。 */
export interface FolderCardProps {
  /** 文件夹下标。 */
  index: number;
  /** 文件夹。 */
  folder: FolderConfig;
  /** 当前筛选后可见的成员。 */
  visibleSkills: readonly string[];
  /** 是否折叠成员列表。 */
  collapsed: boolean;
  /** 是否正在筛选。 */
  filterActive: boolean;
  /** 全部文件夹名，用于成员的下拉框。 */
  folderNames: readonly string[];
  /** 技能名到描述的映射，缺失的成员标为未找到。 */
  descriptions: ReadonlyMap<string, string>;
  /** 列表是否已加载，未加载时不标记未找到。 */
  loaded: boolean;
  /** 本文件夹的校验错误。 */
  errors: readonly FolderError[];
  /** 是否禁用编辑。 */
  disabled: boolean;
  /** 字典。 */
  t: TranslateNS<typeof NS>;
  /** 改名。 */
  onRename: (index: number, name: string) => void;
  /** 改简介。 */
  onDescribe: (index: number, description: string) => void;
  /** 删除。 */
  onRemove: (index: number) => void;
  /** 切换成员列表折叠状态。 */
  onToggle: (index: number) => void;
  /** 移动技能。 */
  onMove: (skill: string, target: string | null) => void;
}

/** 名称错误对应的文案。 */
function nameError(errors: readonly FolderError[], t: TranslateNS<typeof NS>): string | undefined {
  for (const error of errors) {
    if (error.code === 'name-empty') return t('folder.nameEmpty');
    if (error.code === 'name-too-long') {
      return t('folder.nameTooLong', { max: String(MAX_FOLDER_NAME_LENGTH) });
    }
    if (error.code === 'name-duplicate') return t('folder.nameDuplicate');
  }
  return undefined;
}

/**
 * 渲染一个文件夹卡片。
 * @param props - 文件夹、技能描述、错误与编辑动作。
 * @returns 可放置技能的卡片。
 */
export function FolderCard(props: FolderCardProps) {
  const { t, folder, index } = props;
  const id = useId();
  const { setNodeRef, isOver } = useDroppable({
    id: folderDropId(index),
    disabled: props.disabled,
  });
  const nameMessage = nameError(props.errors, t);
  const collapseLabel = t(props.collapsed ? 'folder.expand' : 'folder.collapse', {
    name: folder.name || t('folder.name'),
  });
  const memberCountLabel = props.filterActive
    ? t('folder.visibleMembers', {
        visible: String(props.visibleSkills.length),
        total: String(folder.skills.length),
      })
    : t('folder.members', { count: String(folder.skills.length) });
  return (
    <section
      ref={setNodeRef}
      className="sf-folder-card"
      data-drop-over={isOver ? 'true' : undefined}
      data-folder-card={folder.name}
      aria-label={folder.name || t('skill.untitledFolder')}
    >
      <div className="sf-card-head">
        <div className="sf-card-head-row">
          <Tooltip portal side="top" delayMs={300} label={collapseLabel}>
            <button
              type="button"
              className="sf-icon-btn"
              data-folder-collapse={folder.name}
              aria-label={collapseLabel}
              aria-expanded={!props.collapsed}
              aria-controls={`${id}-members`}
              onClick={() => {
                props.onToggle(index);
              }}
            >
              <span
                aria-hidden="true"
                className="sf-collapse-icon"
                style={{ transform: props.collapsed ? 'rotate(-90deg)' : 'rotate(0deg)' }}
              >
                <IconChevronDownOutlineRegular size={14} />
              </span>
            </button>
          </Tooltip>
          <input
            id={`${id}-name`}
            className="sf-inline-input sf-folder-name"
            data-folder-name-index={index}
            data-empty={folder.name.trim() === '' ? 'true' : undefined}
            aria-label={t('folder.name')}
            aria-invalid={nameMessage === undefined ? undefined : true}
            aria-errormessage={nameMessage === undefined ? undefined : `${id}-name-error`}
            placeholder={t('folder.namePlaceholder')}
            value={folder.name}
            disabled={props.disabled}
            onChange={(event) => {
              props.onRename(index, event.target.value);
            }}
          />
          <div className="sf-card-actions">
            <Tag tone="neutral">{memberCountLabel}</Tag>
            <Tooltip portal side="top" delayMs={300} label={t('folder.delete')}>
              <button
                type="button"
                className="sf-icon-btn sf-icon-btn-danger"
                data-folder-delete={folder.name}
                aria-label={t('folder.delete')}
                disabled={props.disabled}
                onClick={() => {
                  props.onRemove(index);
                }}
              >
                <IconTrashOutlineRegular size={14} />
              </button>
            </Tooltip>
          </div>
        </div>
        {nameMessage === undefined ? null : (
          <p id={`${id}-name-error`} className="sf-field-error" role="alert">
            {nameMessage}
          </p>
        )}
        <input
          className="sf-inline-input sf-folder-desc"
          aria-label={t('folder.description')}
          placeholder={t('folder.descriptionPlaceholder')}
          value={folder.description}
          disabled={props.disabled}
          onChange={(event) => {
            props.onDescribe(index, event.target.value);
          }}
        />
      </div>
      <div
        id={`${id}-members`}
        className="sf-member-scroll"
        data-folder-members={folder.name}
        hidden={props.collapsed}
      >
        <div className="sf-member-body">
          {folder.skills.length === 0 ? (
            <span className="sf-muted">{t('folder.empty')}</span>
          ) : props.visibleSkills.length === 0 ? (
            <span className="sf-muted">{t('folder.noMatches')}</span>
          ) : (
            props.visibleSkills.map((skill) => (
              <SkillChip
                key={skill}
                name={skill}
                description={props.descriptions.get(skill)}
                folder={folder.name}
                folders={props.folderNames}
                missing={props.loaded && !props.descriptions.has(skill)}
                disabled={props.disabled}
                t={t}
                onMove={props.onMove}
              />
            ))
          )}
        </div>
      </div>
    </section>
  );
}
