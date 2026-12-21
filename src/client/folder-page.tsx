/**
 * 插件行配置页：`summary` 一行描述；`page` 渲染工具栏、文件夹卡片与未分组列表，
 * 支持拖拽与「移动到」下拉框归组。
 * 导出 FolderPage、FolderPageProps 与 FolderPageInjectedWithLoader。
 */

// Type-only：拉取 plugins.row.config 槽位声明。
import type {} from '@deepseek-ai/dsh-client-ui-plugin-manager/client';
import type { SettingsFormLabels } from '@deepseek-ai/dsh-client-ui-primitives/client';
import {
  Button,
  IconCloseCircleFillRegular,
  IconFolderOpenOutlineRegular,
  IconPlusOutlineRegular,
  IconRefreshOutlineRegular,
  IconSearchOutlineRegular,
  IconSparkleRegular,
  IconWarningOutlineRegular,
  SettingsForm,
  SettingsValueField,
  Switch,
  Tag,
  Tooltip,
} from '@deepseek-ai/dsh-client-ui-primitives/client';
import type {
  InjectFace,
  PropsLocale,
  PropsRuntime,
} from '@deepseek-ai/dsh-client-ui-slots/client';
import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { autoGroup } from '../auto-group.ts';
import type { FolderConfig } from '../config.ts';
import { UNGROUPED_ID } from '../constants.ts';
import { ungroupedOf, validateFolders } from '../folders.ts';
import type { SkillItem, SkillsPayload } from './api.ts';
import { FolderCard, folderDropId } from './folder-card.tsx';
import { coerceFolders, type FolderPageInjected } from './folder-form.ts';
import {
  allFoldersCollapsed,
  collapsedAfterRemoval,
  effectiveFolderCollapsed,
  filterSkillNames,
  toggleAllFoldersCollapsed,
} from './folder-view.ts';
import type { NS } from './locales.ts';
import { SkillChip } from './skill-chip.tsx';
import { pageStyleText } from './styles.ts';

/** 配置页注入值：表单动作加技能列表读取。 */
export interface FolderPageInjectedWithLoader extends FolderPageInjected {
  /** 读取全局技能列表。 */
  loadSkills: (signal?: AbortSignal) => Promise<SkillsPayload>;
}

/** 配置页组件 props：行配置页运行时值、字典与注入面。 */
export type FolderPageProps = PropsRuntime<'plugins.row.config'> &
  PropsLocale<typeof NS> &
  InjectFace<FolderPageInjectedWithLoader>;

/** 技能列表的读取状态。 */
type SkillsState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; skills: SkillItem[]; complete: boolean };

/** 渲染后需要恢复焦点的主要操作目标。 */
type FocusTarget =
  | { type: 'folder'; index: number }
  | { type: 'move'; skill: string }
  | { type: 'filter' }
  | { type: 'create' };

/** 表单框架文案。 */
function formLabels(t: FolderPageProps['t']): SettingsFormLabels {
  return {
    unavailable: t('page.unavailable'),
    readOnly: t('page.readOnly'),
    saveFailed: t('page.saveFailed'),
    save: t('page.save'),
    saving: t('page.saving'),
  };
}

/** 读取全局技能列表，返回状态与重新读取函数。 */
function useSkills(load: FolderPageInjectedWithLoader['loadSkills']) {
  const [state, setState] = useState<SkillsState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  // attempt 变化时重新读取
  // biome-ignore lint/correctness/useExhaustiveDependencies: attempt 是重试计数
  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    load(controller.signal).then(
      (payload) => {
        if (!controller.signal.aborted) {
          setState({ status: 'ready', skills: payload.skills, complete: payload.complete });
        }
      },
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            status: 'error',
            message: error instanceof Error ? error.message : String(error),
          });
        }
      },
    );
    return () => {
      controller.abort();
    };
  }, [load, attempt]);
  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);
  return { state, retry };
}

export {
  allFoldersCollapsed,
  collapsedAfterRemoval,
  effectiveFolderCollapsed,
  filterSkillNames,
  toggleAllFoldersCollapsed,
};

/** 未分组区域为空时的提示：列表未就绪时不下「全部已分组」的结论。 */
function ungroupedEmptyText(
  status: SkillsState['status'],
  filter: string,
  t: FolderPageProps['t'],
): string {
  if (status === 'loading') return t('page.loading');
  if (status === 'error') return t('ungrouped.unavailable');
  return filter.trim() === '' ? t('ungrouped.empty') : t('filter.empty');
}

/** 未分组区域：也是一个放置区。 */
function UngroupedArea(props: {
  names: readonly string[];
  descriptions: ReadonlyMap<string, string>;
  folderNames: readonly string[];
  disabled: boolean;
  emptyText: string;
  t: FolderPageProps['t'];
  onMove: (skill: string, target: string | null) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: UNGROUPED_ID, disabled: props.disabled });
  return (
    <section
      ref={setNodeRef}
      className="sf-ungrouped-card"
      data-drop-over={isOver ? 'true' : undefined}
      data-ungrouped
      aria-label={props.t('ungrouped.title')}
    >
      <div className="sf-section-header">
        <div className="sf-section-title-group">
          <h3 className="sf-section-title">{props.t('ungrouped.title')}</h3>
          <Tag tone="neutral">{String(props.names.length)}</Tag>
        </div>
      </div>
      <div className="sf-chip-list">
        {props.names.length === 0 ? (
          <span className="sf-muted">{props.emptyText}</span>
        ) : (
          props.names.map((name) => (
            <SkillChip
              key={name}
              name={name}
              description={props.descriptions.get(name)}
              folder={null}
              folders={props.folderNames}
              disabled={props.disabled}
              t={props.t}
              onMove={props.onMove}
            />
          ))
        )}
      </div>
    </section>
  );
}

/**
 * 渲染技能文件夹配置。
 * @param props - 视图名、已暂存的表单、技能读取，以及编辑、保存与放弃动作。
 * @returns `page` 渲染分组界面，`summary` 渲染一行描述。
 */
export function FolderPage(props: FolderPageProps) {
  const { t } = props;
  const id = useId();
  const form = props.useConfigForm((value) => value);
  const { state: skillsState, retry } = useSkills(props.loadSkills);
  const [filter, setFilter] = useState('');
  const [collapsed, setCollapsed] = useState<ReadonlySet<number>>(new Set());
  const [pendingFocus, setPendingFocus] = useState<FocusTarget | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLInputElement>(null);
  const createButtonRef = useRef<HTMLButtonElement>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor),
  );

  const folders = useMemo<FolderConfig[]>(() => {
    try {
      return coerceFolders(JSON.parse(form.folders.text === '' ? '[]' : form.folders.text));
    } catch {
      return [];
    }
  }, [form.folders.text]);
  const errors = useMemo(() => validateFolders(folders), [folders]);
  const skills = skillsState.status === 'ready' ? skillsState.skills : [];
  const descriptions = useMemo(
    () => new Map(skills.map((skill) => [skill.name, skill.description])),
    [skills],
  );
  const folderNames = useMemo(
    () => folders.map((folder) => folder.name).filter((name) => name.trim() !== ''),
    [folders],
  );
  const allUngrouped = useMemo(
    () =>
      ungroupedOf(
        folders,
        skills.map((skill) => skill.name),
      ),
    [folders, skills],
  );
  const visibleFolderSkills = useMemo(
    () => folders.map((folder) => filterSkillNames(folder.skills, descriptions, filter)),
    [folders, descriptions, filter],
  );
  const ungrouped = useMemo(
    () => filterSkillNames(allUngrouped, descriptions, filter),
    [allUngrouped, descriptions, filter],
  );
  const totalCount =
    folders.reduce((count, folder) => count + folder.skills.length, 0) + allUngrouped.length;
  const visibleCount =
    visibleFolderSkills.reduce((count, names) => count + names.length, 0) + ungrouped.length;
  const filterActive = filter.trim() !== '';
  const allCollapsed = useMemo(
    () => allFoldersCollapsed(folders.length, collapsed),
    [folders.length, collapsed],
  );

  const { moveSkill, removeFolder } = props;
  const onMoveSkill = useCallback(
    (skill: string, target: string | null) => {
      moveSkill(skill, target);
      setAnnouncement(
        t('skill.moved', { name: skill, folder: target ?? t('skill.moveToUngrouped') }),
      );
      setPendingFocus({ type: 'move', skill });
    },
    [moveSkill, t],
  );
  const onDragEnd = useCallback(
    (event: DragEndEvent) => {
      const over = event.over?.id;
      if (over === undefined) return;
      const skill = String(event.active.id);
      if (over === UNGROUPED_ID) {
        onMoveSkill(skill, null);
        return;
      }
      const index = Number(String(over).slice('folder:'.length));
      const target = folders[index];
      if (target !== undefined) onMoveSkill(skill, target.name);
    },
    [folders, onMoveSkill],
  );
  const toggleCollapsed = useCallback((index: number) => {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }, []);
  const onRemoveFolder = useCallback(
    (index: number) => {
      setCollapsed((current) => collapsedAfterRemoval(current, index));
      removeFolder(index);
      const nextIndex = Math.min(index, folders.length - 2);
      setPendingFocus(nextIndex >= 0 ? { type: 'folder', index: nextIndex } : { type: 'create' });
    },
    [folders.length, removeFolder],
  );

  // 操作导致控件卸载或移动后，把焦点接到目标位置。
  useEffect(() => {
    if (pendingFocus === null || props.view === 'summary') return;
    let target: HTMLElement | null | undefined;
    if (pendingFocus.type === 'filter') target = filterRef.current;
    if (pendingFocus.type === 'create') target = createButtonRef.current;
    if (pendingFocus.type === 'folder') {
      target = rootRef.current?.querySelector<HTMLElement>(
        `[data-folder-name-index="${String(pendingFocus.index)}"]`,
      );
    }
    if (pendingFocus.type === 'move') {
      target = Array.from(
        rootRef.current?.querySelectorAll<HTMLElement>('[data-skill-move]') ?? [],
      ).find((element) => element.dataset.skillMove === pendingFocus.skill);
    }
    target?.focus();
    setPendingFocus(null);
  }, [pendingFocus, props.view]);

  if (props.view === 'summary') return t('page.summary');
  const disabled = !form.writable || form.saving;

  return (
    <SettingsForm labels={formLabels(t)} state={form} onSave={props.save} onDiscard={props.discard}>
      <div ref={rootRef} data-skill-folder-page>
        <style data-skill-folder-styles>{pageStyleText}</style>
        <span className="sf-sr-only" data-skill-folder-live role="status" aria-live="polite">
          {announcement}
        </span>
        <div className="sf-toolbar" data-skill-folder-toolbar>
          <div className="sf-toolbar-actions">
            <Button
              ref={createButtonRef}
              variant="primary"
              size="sm"
              className="sf-toolbar-btn"
              icon={<IconPlusOutlineRegular size={14} />}
              disabled={disabled}
              onClick={() => {
                props.addFolder('');
                setPendingFocus({ type: 'folder', index: folders.length });
              }}
            >
              {t('folder.create')}
            </Button>
            <Tooltip portal side="bottom" delayMs={300} maxWidth={280} label={t('autoGroup.hint')}>
              <Button
                variant="outline"
                size="sm"
                className="sf-toolbar-btn"
                icon={<IconSparkleRegular size={14} />}
                disabled={disabled || skillsState.status !== 'ready'}
                onClick={() => {
                  props.replaceFolders(
                    autoGroup(
                      folders,
                      skills.map((skill) => skill.name),
                      (prefix) => t('autoGroup.description', { prefix }),
                    ),
                  );
                }}
              >
                {t('autoGroup.label')}
              </Button>
            </Tooltip>
            {form.dirty ? (
              <Button
                variant="ghost"
                size="sm"
                className="sf-toolbar-btn"
                disabled={form.saving}
                onClick={props.discard}
              >
                {t('page.discard')}
              </Button>
            ) : null}
          </div>
          <div className="sf-filter-group">
            <span className="sf-search-box" data-skill-search-box>
              <span className="sf-search-icon" aria-hidden="true">
                <IconSearchOutlineRegular size={14} />
              </span>
              <input
                ref={filterRef}
                type="search"
                data-skill-filter-input
                aria-label={t('filter.label')}
                aria-describedby={`${id}-filter-count`}
                autoComplete="off"
                spellCheck={false}
                placeholder={t('filter.placeholder')}
                className="sf-search-input"
                value={filter}
                onChange={(event) => {
                  setFilter(event.target.value);
                }}
              />
              {filterActive ? (
                <Tooltip portal side="top" delayMs={300} label={t('filter.clear')}>
                  <button
                    type="button"
                    className="sf-search-clear"
                    data-skill-filter-clear
                    aria-label={t('filter.clear')}
                    onClick={() => {
                      setFilter('');
                      setPendingFocus({ type: 'filter' });
                    }}
                  >
                    <IconCloseCircleFillRegular size={14} />
                  </button>
                </Tooltip>
              ) : null}
            </span>
            <span id={`${id}-filter-count`} role="status" aria-live="polite">
              <Tag tone="neutral">
                {filterActive
                  ? t('filter.results', {
                      visible: String(visibleCount),
                      total: String(totalCount),
                    })
                  : t('filter.total', { total: String(totalCount) })}
              </Tag>
            </span>
          </div>
        </div>

        {skillsState.status === 'loading' ? (
          <div className="sf-banner sf-banner-info" role="status">
            <span className="sf-banner-text">{t('page.loading')}</span>
          </div>
        ) : null}
        {skillsState.status === 'error' ? (
          <div className="sf-banner sf-banner-error" role="alert">
            <span className="sf-banner-icon" aria-hidden="true">
              <IconWarningOutlineRegular size={16} />
            </span>
            <span className="sf-banner-text">
              {t('page.loadFailed', { message: skillsState.message })}
            </span>
            <Button
              variant="outline"
              size="sm"
              icon={<IconRefreshOutlineRegular size={14} />}
              onClick={retry}
            >
              {t('page.retry')}
            </Button>
          </div>
        ) : null}
        {skillsState.status === 'ready' && !skillsState.complete ? (
          <div className="sf-banner sf-banner-warn" role="status">
            <span className="sf-banner-icon" aria-hidden="true">
              <IconWarningOutlineRegular size={16} />
            </span>
            <span className="sf-banner-text">{t('page.incomplete')}</span>
            <Button
              variant="outline"
              size="sm"
              icon={<IconRefreshOutlineRegular size={14} />}
              onClick={retry}
            >
              {t('page.retry')}
            </Button>
          </div>
        ) : null}
        {errors.length > 0 ? (
          <div className="sf-banner sf-banner-error" role="alert">
            <span className="sf-banner-icon" aria-hidden="true">
              <IconWarningOutlineRegular size={16} />
            </span>
            <span className="sf-banner-text">{t('folder.invalid')}</span>
          </div>
        ) : null}

        <DndContext sensors={sensors} onDragEnd={onDragEnd}>
          <section className="sf-section" aria-label={t('page.folders')}>
            <div className="sf-section-header">
              <div className="sf-section-title-group">
                <h3 className="sf-section-title">{t('page.folders')}</h3>
                <Tag tone="neutral">{String(folders.length)}</Tag>
              </div>
              {folders.length > 0 ? (
                <Button
                  variant="ghost"
                  size="sm"
                  data-folder-toggle-all
                  onClick={() => {
                    setCollapsed((current) => toggleAllFoldersCollapsed(folders.length, current));
                  }}
                >
                  {t(allCollapsed ? 'folder.expandAll' : 'folder.collapseAll')}
                </Button>
              ) : null}
            </div>
            {folders.length === 0 ? (
              <div className="sf-empty-folders" data-folders-empty>
                <IconFolderOpenOutlineRegular size={16} />
                <span>{t('folder.emptyList')}</span>
              </div>
            ) : (
              <div className="sf-folder-grid" data-skill-folder-grid>
                {folders.map((folder, index) => (
                  <FolderCard
                    // 下标稳定：名称编辑时卡片不重建，输入框保持焦点
                    key={folderDropId(index)}
                    index={index}
                    folder={folder}
                    visibleSkills={visibleFolderSkills[index] ?? []}
                    collapsed={effectiveFolderCollapsed(
                      collapsed.has(index),
                      filterActive,
                      visibleFolderSkills[index]?.length ?? 0,
                    )}
                    filterActive={filterActive}
                    folderNames={folderNames}
                    descriptions={descriptions}
                    loaded={skillsState.status === 'ready'}
                    errors={errors.filter((error) => error.index === index)}
                    disabled={disabled}
                    t={t}
                    onRename={props.renameFolder}
                    onDescribe={props.describeFolder}
                    onRemove={onRemoveFolder}
                    onToggle={toggleCollapsed}
                    onMove={onMoveSkill}
                  />
                ))}
              </div>
            )}
          </section>
          <UngroupedArea
            names={ungrouped}
            descriptions={descriptions}
            folderNames={folderNames}
            disabled={disabled}
            emptyText={ungroupedEmptyText(skillsState.status, filter, t)}
            t={t}
            onMove={onMoveSkill}
          />
        </DndContext>

        <section className="sf-section" data-skill-folder-options aria-label={t('options.title')}>
          <h3 className="sf-section-title">{t('options.title')}</h3>
          <div className="sf-options-panel">
            <div className="sf-switch-row">
              <div className="sf-switch-meta">
                <span className="sf-switch-label">{t('autoGroup.always.label')}</span>
                <p id={`${id}-always-group-hint`} className="sf-switch-hint">
                  {t('autoGroup.always.hint')}
                </p>
              </div>
              <Switch
                label={t('autoGroup.always.label')}
                describedBy={`${id}-always-group-hint`}
                checked={form.alwaysGroup.text === 'true'}
                disabled={disabled}
                onChange={(checked) => {
                  props.edit('alwaysGroup', checked ? 'true' : 'false');
                }}
              />
            </div>
            <SettingsValueField
              id={`${id}-default-limit`}
              label={t('options.defaultLimit')}
              hint={t('options.defaultLimitHint')}
              invalidLabel={t('options.defaultLimitHint')}
              overriddenLabel={t('page.overridden')}
              resetLabel={t('page.reset')}
              text={form.defaultLimit.text}
              overridden={form.defaultLimit.overridden}
              invalid={form.defaultLimit.invalid}
              disabled={disabled}
              numeric
              onEdit={(text) => {
                props.edit('defaultLimit', text);
              }}
              onReset={() => {
                props.resetField('defaultLimit');
              }}
            />
            <SettingsValueField
              id={`${id}-description-max`}
              label={t('options.descriptionMaxLength')}
              hint={t('options.descriptionMaxLengthHint')}
              invalidLabel={t('options.descriptionMaxLengthHint')}
              overriddenLabel={t('page.overridden')}
              resetLabel={t('page.reset')}
              text={form.descriptionMaxLength.text}
              overridden={form.descriptionMaxLength.overridden}
              invalid={form.descriptionMaxLength.invalid}
              disabled={disabled}
              numeric
              onEdit={(text) => {
                props.edit('descriptionMaxLength', text);
              }}
              onReset={() => {
                props.resetField('descriptionMaxLength');
              }}
            />
          </div>
        </section>
      </div>
    </SettingsForm>
  );
}
