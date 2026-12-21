// 前端纯逻辑函数与 API 解析测试：纯 Node 下验证菜单项转换、视图状态计算、响应解析与 fetch 错误处理。
import type { TranslateNS } from '@deepseek-ai/dsh-client-ui-slots/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetchSkills, parseSkillsPayload } from '../src/client/api.ts';
import {
  allFoldersCollapsed,
  collapsedAfterRemoval,
  effectiveFolderCollapsed,
  filterSkillNames,
  moveMenuEntries,
  moveSelectedId,
  moveTargetOf,
  skillTooltipText,
  toggleAllFoldersCollapsed,
  UNGROUPED_ID,
} from '../src/client/folder-view.ts';
import type { NS } from '../src/client/locales.ts';

/** 返回键名本身的轻量翻译桩，不依赖静态字典文案。 */
const echoT: TranslateNS<typeof NS> = (key) => String(key);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('moveMenuEntries / moveTargetOf / moveSelectedId', () => {
  const folders = ['lark', 'ui-check'];

  it('列出标题、未分组、分隔线与全部文件夹', () => {
    const entries = moveMenuEntries(folders, echoT);
    expect(entries).toEqual([
      { type: 'label', id: 'move-label', text: 'skill.move' },
      { id: UNGROUPED_ID, label: 'skill.moveToUngrouped' },
      { type: 'separator', id: 'move-separator' },
      { id: 'folder:0', label: 'lark' },
      { id: 'folder:1', label: 'ui-check' },
    ]);
  });

  it('没有文件夹时不生成分隔线', () => {
    const entries = moveMenuEntries([], echoT);
    expect(entries).toEqual([
      { type: 'label', id: 'move-label', text: 'skill.move' },
      { id: UNGROUPED_ID, label: 'skill.moveToUngrouped' },
    ]);
  });

  it('空名称文件夹使用占位键且 id 仍还原为空字符串', () => {
    const entries = moveMenuEntries(['', 'lark'], echoT);
    const untitled = entries.find(
      (entry) => !('type' in entry) && entry.label === 'skill.untitledFolder',
    );
    expect(untitled?.id).toBe('folder:0');
    expect(moveTargetOf(String(untitled?.id), ['', 'lark'])).toBe('');
  });

  it('选中项与当前归属双向往返一致，越界或非法 id 返回 undefined', () => {
    const entries = moveMenuEntries(folders, echoT);
    for (const target of [null, 'lark', 'ui-check']) {
      const id = moveSelectedId(target, folders);
      expect(entries.some((entry) => entry.id === id)).toBe(true);
      expect(moveTargetOf(id, folders)).toBe(target);
    }
    expect(moveSelectedId('gone', folders)).toBe(UNGROUPED_ID);
    expect(moveTargetOf('move-label', folders)).toBeUndefined();
    expect(moveTargetOf('folder:99', folders)).toBeUndefined();
    expect(moveTargetOf('folder:abc', folders)).toBeUndefined();
    expect(moveTargetOf('folder:-1', folders)).toBeUndefined();
  });

  it('文件夹名与保留 id 同名时不冲突', () => {
    const tricky = ['ungrouped', 'folder:0'];
    expect(moveTargetOf(moveSelectedId('ungrouped', tricky), tricky)).toBe('ungrouped');
    expect(moveTargetOf(moveSelectedId('folder:0', tricky), tricky)).toBe('folder:0');
    expect(moveTargetOf(moveSelectedId(null, tricky), tricky)).toBeNull();
  });
});

describe('视图折叠与筛选纯函数', () => {
  it('筛选同时匹配名称与描述，忽略大小写与首尾空白，空筛选返回原顺序', () => {
    const descriptions = new Map([
      ['lark-doc', 'Manage documents'],
      ['lark-sheet', 'Manage sheets'],
      ['x-calendar', 'Calendar tools'],
    ]);
    expect(
      filterSkillNames(['lark-doc', 'lark-sheet', 'x-calendar'], descriptions, ' LARK-DOC '),
    ).toEqual(['lark-doc']);
    expect(
      filterSkillNames(['lark-doc', 'lark-sheet', 'x-calendar'], descriptions, 'sheets'),
    ).toEqual(['lark-sheet']);
    expect(filterSkillNames(['lark-doc', 'no-desc'], descriptions, '   ')).toEqual([
      'lark-doc',
      'no-desc',
    ]);
    expect(filterSkillNames(['lark-doc'], descriptions, 'missing')).toEqual([]);
  });

  it('筛选激活时临时展开有匹配项的文件夹', () => {
    expect(effectiveFolderCollapsed(true, true, 1)).toBe(false);
    expect(effectiveFolderCollapsed(true, true, 0)).toBe(true);
    expect(effectiveFolderCollapsed(true, false, 1)).toBe(true);
    expect(effectiveFolderCollapsed(false, true, 1)).toBe(false);
  });

  it('删除文件夹后折叠下标跟随原文件夹移动', () => {
    expect([...collapsedAfterRemoval(new Set([1, 3]), 1)]).toEqual([2]);
    expect([...collapsedAfterRemoval(new Set([0, 2]), 0)]).toEqual([1]);
    expect([...collapsedAfterRemoval(new Set([0, 1]), 3)]).toEqual([0, 1]);
  });

  it('全部折叠与全部展开在文件夹集合上互逆切换，边界为 0 时保持空集', () => {
    expect(allFoldersCollapsed(0, new Set())).toBe(false);
    expect(allFoldersCollapsed(2, new Set([0]))).toBe(false);
    expect(allFoldersCollapsed(2, new Set([0, 1]))).toBe(true);
    expect([...toggleAllFoldersCollapsed(2, new Set([0]))]).toEqual([0, 1]);
    expect([...toggleAllFoldersCollapsed(2, new Set([0, 1]))]).toEqual([]);
    expect([...toggleAllFoldersCollapsed(0, new Set())]).toEqual([]);
  });

  it('skillTooltipText 优先展示缺失提示，并裁剪描述空白或忽略空描述', () => {
    expect(skillTooltipText('  Manage docs  ', false, 'missing')).toBe('Manage docs');
    expect(skillTooltipText('   ', false, 'missing')).toBeUndefined();
    expect(skillTooltipText(undefined, false, 'missing')).toBeUndefined();
    expect(skillTooltipText('Manage docs', true, 'missing')).toBe('missing');
    expect(skillTooltipText(undefined, true, 'missing')).toBe('missing');
  });
});

describe('parseSkillsPayload 与 fetchSkills', () => {
  it('规范化合法条目、忽略无效项并保留可选字段', () => {
    expect(
      parseSkillsPayload({
        complete: false,
        skills: [
          {
            name: 'a',
            description: 'A',
            whenToUse: 'always',
            source: 'user-agents',
            path: '/skills/a',
          },
          { name: 'b', description: 123, source: null, whenToUse: 99, path: false },
          null,
          { bogus: true },
        ],
      }),
    ).toEqual({
      complete: false,
      skills: [
        {
          name: 'a',
          description: 'A',
          whenToUse: 'always',
          source: 'user-agents',
          path: '/skills/a',
        },
        { name: 'b', description: '', source: '' },
      ],
    });
  });

  it('complete 缺省时默认为 true', () => {
    expect(parseSkillsPayload({ skills: [] })).toEqual({ complete: true, skills: [] });
  });

  it.each([null, undefined, [], { nope: 1 }, { skills: 'bad' }])(
    '结构不符 %p 时抛出异常',
    (input) => {
      expect(() => parseSkillsPayload(input)).toThrow('unexpected skills response');
    },
  );

  it('fetchSkills 在 200 时解析响应并透传 AbortSignal', async () => {
    const controller = new AbortController();
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ complete: true, skills: [{ name: 's1' }] }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const result = await fetchSkills(controller.signal);
    expect(result).toEqual({
      complete: true,
      skills: [{ name: 's1', description: '', source: '' }],
    });
    expect(fetchMock).toHaveBeenCalledWith('/api/skill-folder/skills', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
    });
  });

  it('fetchSkills 在非 2xx 时提取 error 字段或回落 HTTP 状态码', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(new Response(JSON.stringify({ error: 'boom' }), { status: 500 }))
        .mockResolvedValueOnce(new Response('', { status: 503 }))
        .mockResolvedValueOnce(new Response('not-json', { status: 502 })),
    );
    await expect(fetchSkills()).rejects.toThrow('boom');
    await expect(fetchSkills()).rejects.toThrow('HTTP 503');
    await expect(fetchSkills()).rejects.toThrow('HTTP 502');
  });
});
