// 宿主依赖版本测试：断言直接与传递 @deepseek-ai/* 依赖版本一致、单一解析，
// 且每个解析包以同版本列入 pnpm-workspace.yaml 的 minimumReleaseAgeExclude。
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

/** 仓库根目录（tests/ 的上一级）。 */
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** DeepSeek scope 前缀。 */
const SCOPE_PREFIX = '@deepseek-ai/';

/** dsh 子包的包名前缀。 */
const DSH_PREFIX = '@deepseek-ai/dsh-';

/** 确切版本号：不含 ~、^、范围与通配符。 */
const EXACT_VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

/** 收集 package.json 各依赖字段中的 dsh 子包及其版本。 */
function readDshDependencies(): Map<string, string> {
  const pkg = JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as Record<
    string,
    unknown
  >;
  const deps = new Map<string, string>();
  for (const field of [
    'dependencies',
    'devDependencies',
    'peerDependencies',
    'optionalDependencies',
  ]) {
    const record = (pkg[field] ?? {}) as Record<string, string>;
    for (const [name, version] of Object.entries(record)) {
      if (name.startsWith(DSH_PREFIX)) deps.set(name, version);
    }
  }
  return deps;
}

/** 读取 pnpm-lock.yaml 的 packages 节中解析出的全部 @deepseek-ai/* 包及其版本集合。 */
function readLockPackages(): Map<string, Set<string>> {
  const lines = readFileSync(path.join(ROOT, 'pnpm-lock.yaml'), 'utf8').split(/\r?\n/);
  const start = lines.findIndex((line) => /^packages:\s*$/.test(line));
  if (start < 0) return new Map();
  const packages = new Map<string, Set<string>>();
  for (const line of lines.slice(start + 1)) {
    if (line.trim() !== '' && !/^\s/.test(line)) break;
    const match = /^\s{2}['"]?(@deepseek-ai\/[^@'"]+)@([^:'"]+)['"]?:\s*$/.exec(line);
    if (!match) continue;
    const [, name, version] = match;
    if (name === undefined || version === undefined) continue;
    let versions = packages.get(name);
    if (versions === undefined) {
      versions = new Set();
      packages.set(name, versions);
    }
    versions.add(version);
  }
  return packages;
}

/** 读取 pnpm-workspace.yaml 中 minimumReleaseAgeExclude 列表的条目。 */
function readMinimumReleaseAgeExclude(): string[] {
  const lines = readFileSync(path.join(ROOT, 'pnpm-workspace.yaml'), 'utf8').split(/\r?\n/);
  const start = lines.findIndex((line) => /^minimumReleaseAgeExclude:\s*$/.test(line));
  if (start < 0) return [];
  const entries: string[] = [];
  for (const line of lines.slice(start + 1)) {
    const item = /^\s+-\s+['"]?([^'"\s]+)['"]?\s*$/.exec(line);
    if (item?.[1] !== undefined) {
      entries.push(item[1]);
      continue;
    }
    if (line.trim() !== '' && !/^\s/.test(line)) break;
  }
  return entries;
}

describe('宿主依赖版本', () => {
  const deps = readDshDependencies();
  const lockPackages = readLockPackages();
  const excludes = readMinimumReleaseAgeExclude();

  it('全部直接 dsh 子包锁定为同一个确切版本', () => {
    expect(deps.size).toBeGreaterThan(0);
    const versions = new Set(deps.values());
    expect([...versions]).toHaveLength(1);
    for (const version of versions) expect(version).toMatch(EXACT_VERSION);
  });

  it('pnpm-lock.yaml 中全部 @deepseek-ai/* 包单一版本解析且 dsh-* 与目标版本一致', () => {
    expect(lockPackages.size).toBeGreaterThan(0);
    const targetVersion = [...deps.values()][0];
    const multiVersion = [...lockPackages]
      .filter(([, versions]) => versions.size !== 1)
      .map(([name, versions]) => `${name}: ${[...versions].join(', ')}`);
    expect(multiVersion).toEqual([]);

    const mismatchedDsh = [...lockPackages]
      .filter(([name]) => name.startsWith(DSH_PREFIX))
      .filter(([, versions]) => [...versions][0] !== targetVersion)
      .map(([name, versions]) => `${name}@${[...versions][0]}`);
    expect(mismatchedDsh).toEqual([]);
  });

  it('pnpm-lock.yaml 中全部 @deepseek-ai/* 直接与传递包都列入 minimumReleaseAgeExclude', () => {
    const missing = [...lockPackages]
      .map(([name, versions]) => `${name}@${[...versions][0]}`)
      .filter((entry) => !excludes.includes(entry));
    expect(missing).toEqual([]);
  });

  it('minimumReleaseAgeExclude 中的 @deepseek-ai/* 条目都对应当前锁定的包', () => {
    const expected = new Set(
      [...lockPackages].map(([name, versions]) => `${name}@${[...versions][0]}`),
    );
    const stale = excludes.filter(
      (entry) => entry.startsWith(SCOPE_PREFIX) && !expected.has(entry),
    );
    expect(stale).toEqual([]);
  });
});
