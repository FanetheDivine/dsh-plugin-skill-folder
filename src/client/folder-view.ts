/**
 * 配置页视图与移动菜单的纯逻辑函数（零 React/UI 依赖）。
 * 导出筛选、折叠状态计算与「移动到」菜单项转换函数。
 */

import type { MenuEntry } from '@deepseek-ai/dsh-client-ui-primitives/client';
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots/client';
import type { NS } from './locales.ts';

/** 菜单中「未分组」项的 id。 */
export const UNGROUPED_ID = 'ungrouped';

/** 文件夹菜单项 id 的前缀，后接文件夹下标，避免与任意文件夹名冲突。 */
const FOLDER_ID_PREFIX = 'folder:';

/**
 * 构造「移动到」菜单项：标题、未分组、分隔线与全部文件夹。
 * @param folders - 全部文件夹名。
 * @param t - 字典。
 * @returns 菜单数据行。
 */
export function moveMenuEntries(
  folders: readonly string[],
  t: TranslateNS<typeof NS>,
): MenuEntry[] {
  const entries: MenuEntry[] = [
    { type: 'label', id: 'move-label', text: t('skill.move') },
    { id: UNGROUPED_ID, label: t('skill.moveToUngrouped') },
  ];
  if (folders.length > 0) entries.push({ type: 'separator', id: 'move-separator' });
  folders.forEach((folder, index) => {
    entries.push({
      id: `${FOLDER_ID_PREFIX}${String(index)}`,
      label: folder === '' ? t('skill.untitledFolder') : folder,
    });
  });
  return entries;
}

/**
 * 把菜单项 id 还原为目标文件夹。
 * @param id - 被选中的菜单项 id。
 * @param folders - 全部文件夹名。
 * @returns 文件夹名，未分组为 null，无法识别时为 undefined。
 */
export function moveTargetOf(id: string, folders: readonly string[]): string | null | undefined {
  if (id === UNGROUPED_ID) return null;
  if (!id.startsWith(FOLDER_ID_PREFIX)) return undefined;
  const rawIndex = id.slice(FOLDER_ID_PREFIX.length);
  if (!/^\d+$/.test(rawIndex)) return undefined;
  return folders[Number(rawIndex)];
}

/**
 * 计算当前归属对应的菜单项 id。
 * @param folder - 当前所属文件夹名，未分组为 null。
 * @param folders - 全部文件夹名。
 * @returns 菜单项 id。
 */
export function moveSelectedId(folder: string | null, folders: readonly string[]): string {
  const index = folder === null ? -1 : folders.indexOf(folder);
  return index < 0 ? UNGROUPED_ID : `${FOLDER_ID_PREFIX}${String(index)}`;
}

/** 按名称或描述筛选技能名。 */
function matchesFilter(name: string, description: string, filter: string): boolean {
  const needle = filter.trim().toLowerCase();
  if (needle === '') return true;
  return name.toLowerCase().includes(needle) || description.toLowerCase().includes(needle);
}

/** 返回名称或描述匹配当前筛选词的技能，保持原顺序。 */
export function filterSkillNames(
  names: readonly string[],
  descriptions: ReadonlyMap<string, string>,
  filter: string,
): string[] {
  return names.filter((name) => matchesFilter(name, descriptions.get(name) ?? '', filter));
}

/** 删除文件夹后调整折叠下标，让状态继续属于原文件夹。 */
export function collapsedAfterRemoval(
  collapsed: ReadonlySet<number>,
  removedIndex: number,
): Set<number> {
  const result = new Set<number>();
  for (const index of collapsed) {
    if (index === removedIndex) continue;
    result.add(index > removedIndex ? index - 1 : index);
  }
  return result;
}

/** 筛选时临时展开有匹配项的文件夹，清除后恢复原折叠状态。 */
export function effectiveFolderCollapsed(
  collapsed: boolean,
  filterActive: boolean,
  visibleCount: number,
): boolean {
  return collapsed && (!filterActive || visibleCount === 0);
}

/** 判断全部文件夹是否都处于折叠状态。 */
export function allFoldersCollapsed(folderCount: number, collapsed: ReadonlySet<number>): boolean {
  if (folderCount <= 0) return false;
  for (let index = 0; index < folderCount; index += 1) {
    if (!collapsed.has(index)) return false;
  }
  return true;
}

/** 切换全部文件夹的折叠与展开：全部已折叠时展开，否则全部折叠。 */
export function toggleAllFoldersCollapsed(
  folderCount: number,
  collapsed: ReadonlySet<number>,
): Set<number> {
  if (allFoldersCollapsed(folderCount, collapsed)) return new Set();
  const next = new Set<number>();
  for (let index = 0; index < folderCount; index += 1) {
    next.add(index);
  }
  return next;
}

/**
 * 计算技能条目的提示气泡文案：缺失时优先展示缺失提示，否则裁剪描述空白。
 * @param description - 技能描述。
 * @param missing - 技能当前是否未找到。
 * @param missingLabel - 缺失状态的本地化文案。
 * @returns 非空提示文案，无可用信息时返回 undefined。
 */
export function skillTooltipText(
  description: string | undefined,
  missing: boolean,
  missingLabel: string,
): string | undefined {
  if (missing) return missingLabel;
  const trimmed = description?.trim() ?? '';
  return trimmed === '' ? undefined : trimmed;
}
