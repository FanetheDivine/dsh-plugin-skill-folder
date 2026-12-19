// 宿主依赖版本测试：校验 package.json 的 @deepseek-ai/dsh-* 直接依赖锁定同一确切版本、
// 可选 peerDependencies 下界、pnpm-lock.yaml 中 @deepseek-ai/* 单一版本解析与 minimumReleaseAgeExclude。
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parse as parseYaml } from 'yaml';

/** 仓库根目录（tests/ 的上一级）。 */
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** dsh 子包的包名前缀。 */
const DSH_PREFIX = '@deepseek-ai/dsh-';

/** DeepSeek 作用域前缀（含 cordis / cosmokit / schemastery 等传递依赖）。 */
const DEEPSEEK_PREFIX = '@deepseek-ai/';

/** 确切版本号：不含 ~、^、范围与通配符。 */
const EXACT_VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;

/** package.json 中与依赖声明相关的字段。 */
interface PackageManifest {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
}

/** 读取根目录 package.json 中的依赖字段。 */
function readManifest(): PackageManifest {
  return JSON.parse(readFileSync(path.join(ROOT, 'package.json'), 'utf8')) as PackageManifest;
}

/** 从依赖表中筛选 dsh 子包及其版本声明。 */
function pickDshDependencies(record: Record<string, string> | undefined): Map<string, string> {
  const deps = new Map<string, string>();
  for (const [name, version] of Object.entries(record ?? {})) {
    if (name.startsWith(DSH_PREFIX)) deps.set(name, version);
  }
  return deps;
}

/** 收集直接在构建与运行中安装的全部 dsh 子包及其版本。 */
function readInstalledDshDependencies(pkg: PackageManifest): Map<string, string> {
  const deps = new Map<string, string>();
  for (const field of ['dependencies', 'devDependencies', 'optionalDependencies'] as const) {
    for (const [name, version] of pickDshDependencies(pkg[field])) deps.set(name, version);
  }
  return deps;
}

/** 读取 pnpm-workspace.yaml 中 minimumReleaseAgeExclude 列表的条目。 */
function readMinimumReleaseAgeExclude(): string[] {
  const workspace = parseYaml(readFileSync(path.join(ROOT, 'pnpm-workspace.yaml'), 'utf8')) as {
    minimumReleaseAgeExclude?: unknown;
  } | null;
  if (!Array.isArray(workspace?.minimumReleaseAgeExclude)) return [];
  return workspace.minimumReleaseAgeExclude.filter(
    (entry): entry is string => typeof entry === 'string',
  );
}

/** 读取 pnpm-lock.yaml 中已解析的 `@deepseek-ai/*` 包及其版本集合。 */
function readLockPackages(): Map<string, Set<string>> {
  const lock = parseYaml(readFileSync(path.join(ROOT, 'pnpm-lock.yaml'), 'utf8')) as {
    packages?: Record<string, unknown>;
  } | null;
  const packages = new Map<string, Set<string>>();
  for (const key of Object.keys(lock?.packages ?? {})) {
    if (!key.startsWith(DEEPSEEK_PREFIX)) continue;
    const at = key.lastIndexOf('@');
    if (at <= DEEPSEEK_PREFIX.length) continue;
    const name = key.slice(0, at);
    const version = key.slice(at + 1);
    let versions = packages.get(name);
    if (versions === undefined) {
      versions = new Set();
      packages.set(name, versions);
    }
    versions.add(version);
  }
  return packages;
}

describe('宿主依赖版本', () => {
  const pkg = readManifest();
  const installed = readInstalledDshDependencies(pkg);
  const peers = pickDshDependencies(pkg.peerDependencies);
  const excludes = readMinimumReleaseAgeExclude();
  const lockPackages = readLockPackages();
  const versions = new Set(installed.values());
  const [targetVersion] = [...versions];

  it('全部 dsh 直接依赖锁定为同一个确切版本', () => {
    expect(installed.size).toBeGreaterThan(0);
    expect([...versions]).toHaveLength(1);
    for (const version of versions) expect(version).toMatch(EXACT_VERSION);
  });

  it('声明 peerDependencies 时，每个 dsh 子包使用与锁定版本一致的下界范围', () => {
    expect(targetVersion).toBeDefined();
    for (const [name, range] of peers) {
      expect(installed.get(name), name).toBe(targetVersion);
      expect(range, name).toBe(`>=${targetVersion}`);
    }
  });

  it('pnpm-lock.yaml 中全部 @deepseek-ai/* 包单一版本解析且 dsh-* 与目标版本一致', () => {
    expect(lockPackages.size).toBeGreaterThan(0);
    const multiVersion = [...lockPackages]
      .filter(([, vers]) => vers.size !== 1)
      .map(([name, vers]) => `${name}: ${[...vers].join(', ')}`);
    expect(multiVersion).toEqual([]);

    const mismatchedDsh = [...lockPackages]
      .filter(([name]) => name.startsWith(DSH_PREFIX))
      .filter(([, vers]) => [...vers][0] !== targetVersion)
      .map(([name, vers]) => `${name}@${[...vers][0]}`);
    expect(mismatchedDsh).toEqual([]);
  });

  it('全部 @deepseek-ai/* 直接与传递包都列入 minimumReleaseAgeExclude', () => {
    const required = new Set<string>([
      ...[...installed].map(([name, version]) => `${name}@${version}`),
      ...[...lockPackages].map(([name, vers]) => `${name}@${[...vers][0]}`),
    ]);
    const missing = [...required].filter((entry) => !excludes.includes(entry));
    expect(missing).toEqual([]);
  });

  it('minimumReleaseAgeExclude 中的 @deepseek-ai/* 条目均存在于依赖或锁文件中且 dsh 条目版本一致', () => {
    const allowed = new Set<string>([
      ...[...installed].map(([name, version]) => `${name}@${version}`),
      ...[...lockPackages].map(([name, vers]) => `${name}@${[...vers][0]}`),
    ]);
    const stale = excludes.filter((entry) => {
      if (!entry.startsWith(DEEPSEEK_PREFIX)) return false;
      if (!allowed.has(entry)) return true;
      return (
        entry.startsWith(DSH_PREFIX) &&
        targetVersion !== undefined &&
        !entry.endsWith(`@${targetVersion}`)
      );
    });
    expect(stale).toEqual([]);
  });
});
