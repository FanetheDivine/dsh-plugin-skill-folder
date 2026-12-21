// 搜索测试：分词、排序、准确名称优先、分页、截断、按文件夹列出与参数校验。
import { describe, expect, it } from 'vitest';

import type { FolderConfig } from '../src/config.ts';
import { queryTerms, rankSkills, shorten } from '../src/search.ts';
import type { SkillSummary } from '../src/skills.ts';

/** 构造一条技能摘要。 */
function summary(
  name: string,
  description: string,
  extra: Partial<SkillSummary> = {},
): SkillSummary {
  return {
    name,
    description,
    invocation: { modelInvocable: true, userInvocable: true },
    source: 'user-agents',
    provider: 'filesystem',
    ...extra,
  };
}

/** 搜索用的技能集合。 */
const skills: SkillSummary[] = [
  summary('lark-calendar', '飞书日历：创建日程与会议邀请'),
  summary('lark-sheets', '飞书电子表格：创建工作表'),
  summary('chrome-devtools', '浏览器调试与自动化'),
  summary('private-skill', '日历', { invocation: { modelInvocable: false, userInvocable: true } }),
];

/** 两个文件夹。 */
const folders: FolderConfig[] = [
  { name: 'lark', description: '飞书工具', skills: ['lark-calendar', 'lark-sheets'] },
  { name: 'web', description: '网页工具', skills: ['chrome-devtools'] },
];

describe('分词', () => {
  it('拆出英文词并丢弃停用词', () => {
    expect(queryTerms('find the chrome devtools')).toEqual(['chrome', 'devtools']);
  });

  it('中文按词切分并保留专有名词', () => {
    expect(queryTerms('飞书日历')).toEqual(['飞书', '日历']);
  });

  it('两个字的中文词整体保留', () => {
    expect(queryTerms('日历')).toEqual(['日历']);
  });

  it('长中文查询不产生跨词边界的无关词', () => {
    expect(queryTerms('获取消息')).toEqual(['消息']);
    expect(queryTerms('读取飞书消息内容 获取消息图片')).toEqual([
      '取飞',
      '飞书',
      '消息',
      '内容',
      '图片',
    ]);
  });

  it('只包含停用词或通用动作词时没有查询词', () => {
    expect(queryTerms('please search skills for me')).toEqual([]);
    expect(queryTerms('get read 读取 获取')).toEqual([]);
  });

  it('保留带连字符的名称', () => {
    expect(queryTerms('lark-calendar')).toEqual(['lark-calendar']);
  });

  it('英文查询去掉通用动作词后保留专有词', () => {
    expect(queryTerms('message get')).toEqual(['message']);
  });
});

describe('排序', () => {
  it('准确名称优先于其他命中', () => {
    const result = rankSkills(skills, 'chrome-devtools', { folders, limit: 5, offset: 0 });
    expect(result.results[0]?.name).toBe('chrome-devtools');
    expect(result.results[0]?.match).toBe('exact');
  });

  it('名称命中排在描述命中之前', () => {
    const result = rankSkills(skills, 'lark', { folders, limit: 5, offset: 0 });
    expect(result.results.map((item) => item.name)).toEqual(['lark-calendar', 'lark-sheets']);
  });

  it('中文关键词命中中文描述', () => {
    const result = rankSkills(skills, '电子表格', { folders, limit: 5, offset: 0 });
    expect(result.results[0]?.name).toBe('lark-sheets');
  });

  it('只包含停用词时没有结果', () => {
    expect(rankSkills(skills, 'please find skills', { folders, limit: 5, offset: 0 }).total).toBe(
      0,
    );
  });

  it('仅用户可调用的技能不出现在结果中', () => {
    const result = rankSkills(skills, '日历', { folders, limit: 5, offset: 0 });
    expect(result.results.some((item) => item.name === 'private-skill')).toBe(false);
  });

  it('结果带上所属文件夹，未归组时为 null', () => {
    const result = rankSkills([...skills, summary('loose-skill', '日历相关')], '日历', {
      folders,
      limit: 5,
      offset: 0,
    });
    expect(result.results.find((item) => item.name === 'lark-calendar')?.folder).toBe('lark');
    expect(result.results.find((item) => item.name === 'loose-skill')?.folder).toBeNull();
  });

  it('相关度相同时按名称稳定排序', () => {
    const same = [summary('b-skill', '测试'), summary('a-skill', '测试')];
    const result = rankSkills(same, '测试', { folders: [], limit: 5, offset: 0 });
    expect(result.results.map((item) => item.name)).toEqual(['a-skill', 'b-skill']);
  });
});

describe('按文件夹列出', () => {
  it('返回该文件夹的全部可用成员', () => {
    const result = rankSkills(skills, undefined, { folders, folder: 'lark', limit: 20, offset: 0 });
    expect(result.results.map((item) => item.name)).toEqual(['lark-calendar', 'lark-sheets']);
    expect(result.results.every((item) => item.match === 'folder')).toBe(true);
    expect(result.total).toBe(2);
  });

  it('文件夹名忽略大小写', () => {
    const result = rankSkills(skills, undefined, { folders, folder: 'LARK', limit: 20, offset: 0 });
    expect(result.total).toBe(2);
  });

  it('未找到的文件夹返回空结果', () => {
    const result = rankSkills(skills, undefined, { folders, folder: 'nope', limit: 20, offset: 0 });
    expect(result.total).toBe(0);
    expect(result.results).toEqual([]);
  });

  it('同时给出关键词时只在该文件夹内搜索', () => {
    const result = rankSkills(skills, '表格', {
      folders,
      folder: 'lark',
      limit: 20,
      offset: 0,
    });
    expect(result.results.map((item) => item.name)).toEqual(['lark-sheets']);
  });
});

describe('分页', () => {
  const many = Array.from({ length: 12 }, (_, index) =>
    summary(`test-${String(index).padStart(2, '0')}`, '测试技能'),
  );

  it('返回 limit 条并从 offset 开始', () => {
    const first = rankSkills(many, '测试', { folders: [], limit: 5, offset: 0 });
    const second = rankSkills(many, '测试', { folders: [], limit: 5, offset: 5 });
    expect(first.total).toBe(12);
    expect(first.results).toHaveLength(5);
    expect(first.more).toBe(true);
    expect(second.results[0]?.name).toBe('test-05');
  });

  it('最后一页 more 为 false', () => {
    const last = rankSkills(many, '测试', { folders: [], limit: 5, offset: 10 });
    expect(last.results).toHaveLength(2);
    expect(last.more).toBe(false);
  });

  it('offset 超过总数时返回空页', () => {
    const empty = rankSkills(many, '测试', { folders: [], limit: 5, offset: 20 });
    expect(empty.results).toEqual([]);
    expect(empty.more).toBe(false);
  });
});

describe('摘要截断', () => {
  it('超过上限时截断并加省略号', () => {
    expect(shorten('x'.repeat(50), 10)).toBe(`${'x'.repeat(9)}…`);
  });

  it('未超过上限时原样返回', () => {
    expect(shorten('short', 10)).toBe('short');
  });

  it('压缩连续空白', () => {
    expect(shorten('a   b\n c', 20)).toBe('a b c');
  });

  it('按字符而不是字节计数，中文不被截断在半个字上', () => {
    expect(Array.from(shorten('中'.repeat(500), 320))).toHaveLength(320);
  });

  it('搜索结果描述按上限截断', () => {
    const long = [summary('long-skill', '长'.repeat(500))];
    const result = rankSkills(long, 'long-skill', {
      folders: [],
      limit: 5,
      offset: 0,
      descriptionMaxLength: 40,
    });
    expect(Array.from(result.results[0]?.description ?? '')).toHaveLength(40);
  });
});

/** 接近真实规模的检索夹具：覆盖飞书技能与无关技能。 */
const relevanceSkills: SkillSummary[] = [
  summary(
    'lark-im',
    '飞书即时通讯：收发消息和管理群聊。发送和回复消息、搜索聊天记录、上传下载图片和文件、管理交互卡片。',
  ),
  summary(
    'lark-doc',
    '飞书云文档（Docx / Wiki）内容操作：读取、创建、编辑文档，插入或下载图片附件。',
  ),
  summary('lark-slides', '飞书幻灯片：创建和编辑幻灯片。读取幻灯片内容、修改单个页面。'),
  summary(
    'lark-whiteboard',
    '飞书画板：查询和编辑飞书云文档中的画板。支持导出画板为预览图片，更新画板内容。',
  ),
  summary('lark-sheets', '飞书电子表格：单元格图片、工作表和行列操作。'),
  summary(
    'lark-contact',
    '飞书通讯录：按姓名解析 open_id。当用户提到一个名字要下一步发消息、排日程时使用。',
  ),
  summary('lark-event', 'Lark event listening: stream events and real-time message processing.'),
  summary('lark-drive', '飞书云空间：管理文件、文件夹与内容。'),
  summary('blueai-universal-crawler', '通用爬虫：获取网页内容。'),
  summary('arkcli-deploy', 'search, and get details for deploy target.'),
  summary('use-x-chat', '聊天工具：消息会话。'),
  ...Array.from({ length: 34 }, (_, index) =>
    summary(
      `filler-${String(index).padStart(2, '0')}`,
      `通用工具 ${String(index)}：辅助处理任务。`,
    ),
  ),
];

describe('相关度排序与过滤', () => {
  it('示例查询把 lark-im 排在第一位且结果不包含无关技能', () => {
    const result = rankSkills(relevanceSkills, '读取飞书消息内容 获取消息图片 message get', {
      folders: [],
      limit: 10,
      offset: 0,
    });
    expect(result.results[0]?.name).toBe('lark-im');
    expect(result.total).toBeLessThanOrEqual(10);
    const names = result.results.map((item) => item.name);
    expect(names).not.toContain('arkcli-deploy');
    expect(names).not.toContain('blueai-universal-crawler');
    expect(
      names.every((name) =>
        [
          'lark-im',
          'lark-doc',
          'lark-whiteboard',
          'lark-sheets',
          'lark-contact',
          'lark-event',
          'use-x-chat',
        ].includes(name),
      ),
    ).toBe(true);
  });

  it('只命中广泛出现词的结果被剔除，只含广泛出现词的查询仍返回结果', () => {
    const broadSkills = [
      summary('rare-skill', '消息'),
      ...Array.from({ length: 9 }, (_, index) => summary(`common-${String(index)}`, '飞书工具')),
    ];
    const filtered = rankSkills(broadSkills, '飞书 消息', { folders: [], limit: 10, offset: 0 });
    expect(filtered.results.map((item) => item.name)).toEqual(['rare-skill']);
    const broadOnly = rankSkills(broadSkills, '飞书', { folders: [], limit: 10, offset: 0 });
    expect(broadOnly.total).toBe(9);
  });

  it('命中更多专有词的技能排在只命中一个专有词的技能之前', () => {
    const fixture = [
      summary('both-skill', '消息 图片'),
      summary('message-skill', '飞书 消息 内容'),
      summary('image-skill', '图片'),
      summary('other-skill', '其他工具'),
    ];
    const result = rankSkills(fixture, '消息 图片', { folders: [], limit: 5, offset: 0 });
    expect(result.results[0]?.name).toBe('both-skill');
  });

  it('只包含通用动作词时返回空结果', () => {
    expect(rankSkills(skills, 'get 读取 获取', { folders: [], limit: 5, offset: 0 }).total).toBe(0);
  });
});

describe('按词匹配', () => {
  it('英文按完整词匹配，不命中子串', () => {
    const fixture = [
      summary('deploy-tool', 'manage targets and widgets'),
      summary('time-tool', 'manage time and image assets'),
      summary('plural-tool', 'receive messages'),
    ];
    expect(rankSkills(fixture, 'get', { folders: [], limit: 5, offset: 0 }).total).toBe(0);
    expect(rankSkills(fixture, 'im', { folders: [], limit: 5, offset: 0 }).total).toBe(0);
    expect(rankSkills(fixture, 'message', { folders: [], limit: 5, offset: 0 }).total).toBe(0);
  });

  it('英文独立词可以命中', () => {
    const fixture = [summary('message-tool', 'read message content')];
    const result = rankSkills(fixture, 'message', { folders: [], limit: 5, offset: 0 });
    expect(result.results.map((item) => item.name)).toEqual(['message-tool']);
  });

  it('中文不因跨词边界误命中', () => {
    const fixture = [summary('cancel-only', '取消会议')];
    expect(rankSkills(fixture, '获取消息', { folders: [], limit: 5, offset: 0 }).total).toBe(0);
  });

  it('命中消息与图片的技能排在只有内容命中的技能之前', () => {
    const fixture = [
      summary('msg-skill', '飞书消息图片'),
      summary('content-skill', '文档内容'),
      summary('other-skill', '其他工具'),
    ];
    const result = rankSkills(fixture, '读取飞书消息内容 获取消息图片', {
      folders: [],
      limit: 5,
      offset: 0,
    });
    expect(result.results.map((item) => item.name)).toEqual(['msg-skill', 'content-skill']);
  });
});
