/**
 * 检索：查询分词、相关度排序、分页与摘要截断。
 * 导出 SearchOptions、SearchResult、queryTerms、shorten 与 rankSkills。
 */
import type { FolderConfig } from './config.ts';
import { folderByName, folderIndex } from './folders.ts';
import { isModelInvocable, type SkillSummary } from './skills.ts';

/** 参与评分的字段与权重。名称命中权重最高。 */
const FIELD_WEIGHTS = { name: 100, whenToUse: 45, description: 25 } as const;

/** 准确名称命中的加权值。 */
const EXACT_NAME_BONUS = 10000;

/** 不参与检索的通用词。 */
const STOP_WORDS = new Set([
  'a',
  'an',
  'the',
  'and',
  'or',
  'to',
  'for',
  'of',
  'in',
  'with',
  'use',
  'using',
  'please',
  'help',
  'me',
  'skill',
  'skills',
  'search',
  'find',
  'get',
  'read',
  'fetch',
  'list',
  'show',
  'check',
  'open',
  'call',
  'run',
  'execute',
  '读取',
  '获取',
  '查看',
  '打开',
  '列出',
  '查找',
  '搜索',
  '使用',
  '调用',
  '运行',
  '执行',
]);

/** 检索参数。 */
export interface SearchOptions {
  /** 生效的文件夹。 */
  folders: readonly FolderConfig[];
  /** 只在该文件夹内检索。 */
  folder?: string | undefined;
  /** 返回数量上限。 */
  limit: number;
  /** 跳过多少条。 */
  offset: number;
  /** 摘要字符上限。 */
  descriptionMaxLength?: number | undefined;
}

/** 一条检索结果。 */
export interface SearchHit {
  /** 技能名。 */
  name: string;
  /** 截断后的描述。 */
  description: string;
  /** 截断后的使用时机。 */
  whenToUse: string;
  /** 所属文件夹名，未归组时为 null。 */
  folder: string | null;
  /** 匹配类型。 */
  match: 'exact' | 'partial' | 'folder';
}

/** 一次检索的结果。 */
export interface SearchResult {
  /** 命中总数。 */
  total: number;
  /** 本页结果。 */
  results: SearchHit[];
  /** 后续仍有结果。 */
  more: boolean;
}

/** 规范化为小写用于比较。 */
function normalize(text: string): string {
  return text.normalize('NFKC').toLowerCase();
}

/** 按名称比较，用于稳定排序。 */
function compareName(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** 判断一个查询词是否只由汉字组成。 */
const HAN_TERM = /^\p{Script=Han}+$/u;

/** 中文词切分器。 */
const WORD_SEGMENTER = new Intl.Segmenter('zh-CN', { granularity: 'word' });

/**
 * 把查询拆成可检索的词。
 * 英文与数字保留复合形式并丢弃通用词；中文按词切分，连续单字词段生成相邻二字组以保留专有名词。
 */
export function queryTerms(query: string): string[] {
  const text = normalize(query);
  const tokens = text.match(/[a-z0-9]+(?:[+#._-][a-z0-9]+)*|\p{Script=Han}+/gu) ?? [];
  const terms = new Set<string>();
  const add = (term: string): void => {
    if (!STOP_WORDS.has(term)) terms.add(term);
  };
  for (const token of tokens) {
    if (!HAN_TERM.test(token)) {
      add(token);
      continue;
    }
    const parts = [...WORD_SEGMENTER.segment(token)]
      .filter((segment) => segment.isWordLike)
      .map((segment) => segment.segment);
    let singles: string[] = [];
    const flushSingles = (): void => {
      for (let index = 0; index < singles.length - 1; index += 1) {
        add(`${singles[index] ?? ''}${singles[index + 1] ?? ''}`);
      }
      singles = [];
    };
    for (const part of parts) {
      if (Array.from(part).length === 1) {
        singles.push(part);
      } else {
        flushSingles();
        add(part);
      }
    }
    flushSingles();
  }
  return [...terms];
}

/**
 * 统计查询词在字段文本中的出现次数。
 * 英文数字与复合词按字母数字边界匹配，中文词按子串计数。
 */
function countOccurrences(text: string, term: string): number {
  let count = 0;
  let index = text.indexOf(term);
  while (index !== -1) {
    if (HAN_TERM.test(term)) {
      count += 1;
    } else {
      const before = index === 0 ? '' : (text[index - 1] ?? '');
      const after = text[index + term.length] ?? '';
      if (!/[a-z0-9]/.test(before) && !/[a-z0-9]/.test(after)) count += 1;
    }
    index = text.indexOf(term, index + term.length);
  }
  return count;
}

/** 按字符上限截断并加省略号。 */
export function shorten(value: string, maxLength: number): string {
  const chars = Array.from(
    String(value ?? '')
      .replaceAll(/\s+/g, ' ')
      .trim(),
  );
  return chars.length <= maxLength ? chars.join('') : `${chars.slice(0, maxLength - 1).join('')}…`;
}

/** 广泛出现词的文档频率占比阈值。 */
const BROAD_TERM_RATIO = 0.1;

/** 判定广泛出现词所需的最小技能数。 */
const BROAD_TERM_MIN_COUNT = 3;

/** 专有词覆盖系数上限增量。 */
const COVERAGE_WEIGHT = 0.5;

/** 参与评分的字段文本。 */
interface FieldText {
  name: string;
  whenToUse: string;
  description: string;
}

/** 字段评分顺序与权重。 */
const SCORED_FIELDS: readonly { key: keyof FieldText; weight: number }[] = [
  { key: 'name', weight: FIELD_WEIGHTS.name },
  { key: 'whenToUse', weight: FIELD_WEIGHTS.whenToUse },
  { key: 'description', weight: FIELD_WEIGHTS.description },
];

/** 一条技能的命中评分。 */
interface Scored {
  /** 技能。 */
  skill: SkillSummary;
  /** 加权总分。 */
  score: number;
  /** 查询是否等于技能名。 */
  exactName: boolean;
}

/** 判断字段文本是否包含查询词。 */
function fieldContains(fields: FieldText, term: string): boolean {
  return (
    countOccurrences(fields.name, term) +
      countOccurrences(fields.whenToUse, term) +
      countOccurrences(fields.description, term) >
    0
  );
}

/** 对技能集合评分并按相关度排序。 */
function scoreSkills(skills: readonly SkillSummary[], query: string): Scored[] {
  const candidates = skills.filter(isModelInvocable);
  const terms = queryTerms(query);
  const exact = normalize(query).trim();
  const fields = candidates.map((skill) => ({
    name: normalize(skill.name),
    whenToUse: normalize(skill.whenToUse ?? ''),
    description: normalize(skill.description),
  }));
  const total = candidates.length;
  const frequencies = new Map<string, number>();
  for (const term of terms) {
    let count = 0;
    for (const field of fields) if (fieldContains(field, term)) count += 1;
    frequencies.set(term, count);
  }
  const broadThreshold = Math.max(BROAD_TERM_MIN_COUNT, Math.ceil(total * BROAD_TERM_RATIO));
  const specificTerms = terms.filter((term) => {
    const frequency = frequencies.get(term) ?? 0;
    return frequency > 0 && frequency < broadThreshold;
  });
  const scored: Scored[] = [];
  for (const [index, skill] of candidates.entries()) {
    const field = fields[index];
    if (field === undefined) continue;
    const exactName = normalize(skill.name) === exact;
    let score = 0;
    let matched = false;
    let matchedSpecific = 0;
    for (const term of terms) {
      const frequency = frequencies.get(term) ?? 0;
      if (frequency === 0) continue;
      const idf = Math.log(1 + (total - frequency + 0.5) / (frequency + 0.5));
      let best = 0;
      for (const { key, weight } of SCORED_FIELDS) {
        const tf = countOccurrences(field[key], term);
        if (tf === 0) continue;
        const value = weight * idf * (tf / (tf + 1));
        if (value > best) best = value;
      }
      if (best === 0) continue;
      score += best;
      matched = true;
      if (frequency < broadThreshold) matchedSpecific += 1;
    }
    if (!exactName && !matched) continue;
    if (specificTerms.length > 0 && !exactName && matchedSpecific === 0) continue;
    const coverage =
      specificTerms.length > 0 ? 1 + COVERAGE_WEIGHT * (matchedSpecific / specificTerms.length) : 1;
    scored.push({
      skill,
      exactName,
      score: score * coverage + (exactName ? EXACT_NAME_BONUS : 0),
    });
  }
  scored.sort(
    (a, b) =>
      Number(b.exactName) - Number(a.exactName) ||
      b.score - a.score ||
      compareName(a.skill.name, b.skill.name),
  );
  return scored;
}

/** 生成一条检索结果。 */
function toHit(
  skill: SkillSummary,
  folder: string | null,
  match: SearchHit['match'],
  maxLength: number,
): SearchHit {
  return {
    name: skill.name,
    description: shorten(skill.description, maxLength),
    whenToUse: shorten(skill.whenToUse ?? '', maxLength),
    folder,
    match,
  };
}

/**
 * 检索技能。
 * 给出 `folder` 时先限定到该文件夹；同时给出 `query` 时在该文件夹内按关键词检索。
 */
export function rankSkills(
  skills: readonly SkillSummary[],
  query: string | undefined,
  options: SearchOptions,
): SearchResult {
  const maxLength = options.descriptionMaxLength ?? 320;
  const index = folderIndex(options.folders);
  const scoped =
    options.folder === undefined
      ? undefined
      : new Set(folderByName(options.folders, options.folder)?.skills ?? []);
  const pool = scoped === undefined ? skills : skills.filter((skill) => scoped.has(skill.name));
  const trimmed = query?.trim() ?? '';

  if (trimmed === '') {
    // 只按文件夹列出：按名称排序
    const listed = pool
      .filter(isModelInvocable)
      .slice()
      .sort((a, b) => compareName(a.name, b.name));
    const page = listed.slice(options.offset, options.offset + options.limit);
    return {
      total: listed.length,
      results: page.map((skill) =>
        toHit(skill, index.get(skill.name) ?? null, 'folder', maxLength),
      ),
      more: options.offset + page.length < listed.length,
    };
  }

  const scored = scoreSkills(pool, trimmed);
  const page = scored.slice(options.offset, options.offset + options.limit);
  return {
    total: scored.length,
    results: page.map(({ skill, exactName }) =>
      toHit(skill, index.get(skill.name) ?? null, exactName ? 'exact' : 'partial', maxLength),
    ),
    more: options.offset + page.length < scored.length,
  };
}
