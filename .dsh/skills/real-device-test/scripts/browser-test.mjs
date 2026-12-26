// 实机测试浏览器驱动：用 Playwright 驱动无头 Chrome 打开隔离 GUI，执行插件页、技能文件夹配置页流程与控制台零报错检查。
// 用法：在仓库目录运行 node .dsh/skills/real-device-test/scripts/browser-test.mjs
// env：DSH_HOME、RDT_REPO、RDT_WORKSPACE、RDT_PROFILE_DIR、RDT_GUI_URL 必填（由 setup-env.sh 与 gui-up.sh 导出）。
// 结果写入 browser-results.json，全部通过时退出码为 0。

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = process.env.RDT_PROFILE_DIR ?? dirname(fileURLToPath(import.meta.url));
const url = process.env.RDT_GUI_URL;
if (!url)
  throw new Error(
    'RDT_GUI_URL 必填：先 eval "$(.dsh/skills/real-device-test/scripts/gui-up.sh <profile名>)"',
  );
const REPO = process.env.RDT_REPO;
if (!REPO) throw new Error('RDT_REPO 必填：插件仓库绝对路径');
const WORKSPACE = process.env.RDT_WORKSPACE;
if (!WORKSPACE) throw new Error('RDT_WORKSPACE 必填：独立测试工作区路径（禁止指向插件仓库）');
const DSH_HOME = process.env.DSH_HOME;
if (!DSH_HOME) throw new Error('DSH_HOME 必填：隔离 DSH_HOME 路径');

/** 规范化路径用于重叠比较。 */
function normalizePath(target) {
  const normalized = resolve(target).replace(/\\+/g, '/').replace(/\/+$/, '');
  return process.platform === 'win32' ? normalized.toLowerCase() : normalized;
}

/** 判断两个目录是否存在包含或相等关系。 */
function overlaps(a, b) {
  return a === b || a.startsWith(`${b}/`) || b.startsWith(`${a}/`);
}

if (overlaps(normalizePath(DSH_HOME), normalizePath(join(homedir(), '.dsh')))) {
  throw new Error(`隔离校验失败：DSH_HOME (${DSH_HOME}) 不得与用户 ~/.dsh 重叠`);
}
if (overlaps(normalizePath(WORKSPACE), normalizePath(REPO))) {
  throw new Error(`隔离校验失败：RDT_WORKSPACE (${WORKSPACE}) 严禁与插件仓库 (${REPO}) 重叠`);
}

const PLUGIN = JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8')).name;
/** 插件在界面上的显示名：宿主优先显示元数据标题，缺失时回落包名。 */
const DISPLAY_NAMES = [
  ...new Set([
    ...['zh', 'en'].flatMap((lang) => {
      try {
        const meta = JSON.parse(readFileSync(join(REPO, 'locale', `${lang}.json`), 'utf8')).meta;
        return typeof meta?.title === 'string' ? [meta.title] : [];
      } catch {
        return [];
      }
    }),
    PLUGIN,
  ]),
];
/** 为每个显示名拼出带前缀的按钮标签，如「查看 技能文件夹」。 */
const withNames = (prefixes) =>
  prefixes.flatMap((prefix) => DISPLAY_NAMES.map((name) => `${prefix} ${name}`));
const shots = process.env.RDT_SHOTS ?? join(root, 'shots');
mkdirSync(shots, { recursive: true });

/** GUI 的中英文标签，按顺序尝试，取第一个存在的。 */
const LABELS = {
  welcome: ['继续', 'Continue'],
  plugins: ['插件', 'Plugins'],
  installed: ['已安装', 'Installed'],
  view: ['查看', 'View'],
  configure: ['配置', 'Configure'],
  createFolder: ['新建文件夹', 'New folder'],
  folderName: ['文件夹名称', 'Folder name'],
  ungrouped: ['未分组的技能', 'Ungrouped skills'],
  defaultLimit: ['默认返回数量', 'Default result count'],
  descriptionMaxLength: ['摘要长度上限', 'Summary length limit'],
  moveToUngrouped: ['未分组', 'Ungrouped'],
};

const results = [];
const consoleErrors = [];
const pageErrors = [];

/** 运行一条用例并记录结果。 */
async function check(label, fn) {
  try {
    const detail = await fn();
    results.push({ label, status: 'PASS', detail });
    console.log('PASS', label, JSON.stringify(detail ?? {}));
  } catch (e) {
    results.push({ label, status: 'FAIL', error: e?.stack ?? String(e) });
    console.error('FAIL', label, e?.stack ?? e);
  }
}

/** 关闭可能出现的欢迎弹窗。 */
async function dismissWelcome(page) {
  for (const name of LABELS.welcome) {
    const btn = page.getByRole('button', { name, exact: true });
    if (await btn.count()) {
      await btn.first().click();
      await page.waitForTimeout(1200);
      return true;
    }
  }
  return false;
}

/** 按中英文标签依次尝试点击一个按钮。 */
async function clickLabel(page, names, exact = true) {
  for (const name of names) {
    const btn = page.getByRole('button', { name, exact });
    if (await btn.count()) {
      await btn.first().click();
      return true;
    }
  }
  return false;
}

/** 打开插件页。 */
async function openPluginsPage(page) {
  if (!(await clickLabel(page, LABELS.plugins))) throw new Error('找不到插件页入口');
  await page.waitForTimeout(1500);
}

/** 打开被测插件详情页：在侧栏选中插件并等待详情面板可见。 */
async function openPackageDetail(page) {
  if ((await page.locator('[data-plugin-panel]').count()) === 0) {
    await openPluginsPage(page);
  }
  const card = page.locator(`[data-plugin-package="${PLUGIN}"]`);
  await card.waitFor({ state: 'visible', timeout: 60000 });
  const detail = page.locator(`[data-plugin-detail="${PLUGIN}"]`);
  if ((await detail.count()) === 0) {
    await card.locator('button').first().click();
    await detail.waitFor({ state: 'visible', timeout: 30000 });
  }
  return { card, detail };
}

/** 打开被测插件的行配置页：插件页 → 包详情 → 行配置。 */
async function openRowConfig(page) {
  await openPackageDetail(page);
  if (!(await clickLabel(page, withNames(LABELS.configure)))) {
    throw new Error(`找不到 ${PLUGIN} 行的配置入口`);
  }
  await page.locator('[data-plugin-config]').waitFor({ state: 'visible', timeout: 30000 });
  await page.locator('[data-skill-folder-page]').waitFor({ state: 'visible', timeout: 30000 });
}

/** 在配置页里按标签找一个输入框。 */
async function fieldByLabel(page, names) {
  for (const name of names) {
    const field = page.getByLabel(name, { exact: true });
    if (await field.count()) return field.first();
  }
  throw new Error(`找不到输入框：${names.join(' / ')}`);
}

/** 配置页里按标签找一个按钮。 */
async function buttonByLabel(page, names) {
  for (const name of names) {
    const button = page.getByRole('button', { name, exact: true });
    if (await button.count()) return button.first();
  }
  throw new Error(`找不到按钮：${names.join(' / ')}`);
}

const browser = await chromium.launch({
  channel: 'chrome',
  headless: process.env.RDT_HEADLESS !== '0',
});
const context = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
const page = await context.newPage();
page.setDefaultTimeout(20000);
page.on('console', (msg) => {
  if (msg.type() === 'error') consoleErrors.push(msg.text());
});
page.on('pageerror', (err) => {
  pageErrors.push(err?.stack ?? String(err));
});

try {
  const resp = await page.goto(url, { waitUntil: 'domcontentloaded' });
  if (resp?.status() !== 200) throw new Error(`打开 GUI 失败：HTTP ${resp?.status()}`);
  await page.waitForTimeout(5000);
  const dismissed = await dismissWelcome(page);
  console.log('GUI 已加载', JSON.stringify({ welcome: dismissed }));

  await check('C1 插件页：被测插件已安装且启用', async () => {
    await openPluginsPage(page);
    // 插件清单首次加载要读取整个宿主包树，可能超过 10 秒；等到已安装区出现再断言
    await page.locator('[data-mine-group="installed"]').first().waitFor({ timeout: 60000 });
    const { card, detail } = await openPackageDetail(page);
    // 宿主在包详情页用 role=switch 的控件承载启用状态，aria-label 为「启用 <显示名>」
    const toggle = detail.getByRole('switch');
    if (!(await toggle.count())) throw new Error(`${PLUGIN} 没有启用开关`);
    const enabled = (await toggle.first().getAttribute('aria-checked')) === 'true';
    await page.screenshot({ path: join(shots, 'c1-plugins.png'), fullPage: true });
    if (!enabled) throw new Error(`${PLUGIN} 的启用开关为关闭状态`);
    // 插件导出 ./icon 时，侧栏与详情页显示解码成功的图标图片
    const icons = await card
      .locator('img')
      .evaluateAll((nodes) =>
        nodes.map((node) => ({ src: node.getAttribute('src') ?? '', width: node.naturalWidth })),
      );
    const icon = icons.find((entry) => entry.width > 0);
    if (icon === undefined)
      throw new Error(`${PLUGIN} 卡片没有可显示的图标：${JSON.stringify(icons)}`);
    return { plugin: PLUGIN, listed: true, enabled, icon: icon.src.slice(0, 80) };
  });

  await check('C2 配置页：渲染技能文件夹设置', async () => {
    await openRowConfig(page);
    const pageRoot = page.locator('[data-skill-folder-page]');
    const create = await buttonByLabel(page, LABELS.createFolder);
    if (!(await create.isVisible())) throw new Error('「新建文件夹」按钮不可见');
    // 未分组区域是放置区，同时承载全部未归组技能
    const ungrouped = page.locator('[data-ungrouped]');
    await ungrouped.waitFor({ state: 'visible', timeout: 30000 });
    await page.screenshot({ path: join(shots, 'c2-page.png'), fullPage: true });
    return {
      page: await pageRoot.count(),
      createButton: LABELS.createFolder[0],
      ungrouped: await ungrouped.getAttribute('aria-label'),
    };
  });

  await check('C3 新建文件夹并输入名称', async () => {
    const create = await buttonByLabel(page, LABELS.createFolder);
    await create.click();
    const card = page.locator('[data-folder-card]').first();
    await card.waitFor({ state: 'visible', timeout: 10000 });
    const name = `rdt-${Date.now().toString(36).slice(-5)}`;
    const input = await fieldByLabel(page, LABELS.folderName);
    await input.click();
    await input.fill(name);
    await page.waitForTimeout(500);
    const value = await input.inputValue();
    if (value !== name) throw new Error(`名称输入框内容为 ${value}，期望 ${name}`);
    // 卡片用文件夹名标记自身，改名后标记随之变化
    const renamed = page.locator(`[data-folder-card="${name}"]`);
    await renamed.waitFor({ state: 'visible', timeout: 10000 });
    await page.screenshot({ path: join(shots, 'c3-folder.png'), fullPage: true });
    return { folders: await page.locator('[data-folder-card]').count(), name };
  });

  await check('C4 配置页：数值字段存在且带默认值', async () => {
    const options = page.locator('[data-skill-folder-options]');
    await options.waitFor({ state: 'visible', timeout: 30000 });
    const limit = await fieldByLabel(page, LABELS.defaultLimit);
    const maxLength = await fieldByLabel(page, LABELS.descriptionMaxLength);
    const values = {
      defaultLimit: await limit.inputValue(),
      descriptionMaxLength: await maxLength.inputValue(),
    };
    if (!/^\d+$/.test(values.defaultLimit))
      throw new Error(`默认返回数量不是整数：${values.defaultLimit}`);
    if (!/^\d+$/.test(values.descriptionMaxLength)) {
      throw new Error(`摘要长度上限不是整数：${values.descriptionMaxLength}`);
    }
    // 两个字段都是数值输入
    for (const [label, field] of [
      ['默认返回数量', limit],
      ['摘要长度上限', maxLength],
    ]) {
      if ((await field.getAttribute('inputmode')) !== 'numeric') {
        throw new Error(`${label} 不是数值输入`);
      }
    }
    await page.screenshot({ path: join(shots, 'c4-options.png'), fullPage: true });
    return values;
  });

  await check('C5 未分组技能来自技能列表路由', async () => {
    const ungrouped = page.locator('[data-ungrouped]');
    await ungrouped.waitFor({ state: 'visible', timeout: 30000 });
    // 页面加载技能失败时此行是 role=alert 的错误提示
    if (await page.locator('[data-skill-folder-page] [role="alert"]').count()) {
      const text = await page
        .locator('[data-skill-folder-page] [role="alert"]')
        .first()
        .innerText();
      throw new Error(`配置页报告错误：${text}`);
    }
    const chips = ungrouped.locator('[data-skill-chip]');
    await chips.first().waitFor({ state: 'visible', timeout: 30000 });
    const count = await chips.count();
    if (count === 0) throw new Error('未分组区域没有技能条目');
    const first = await chips.first().getAttribute('data-skill-chip');
    await page.screenshot({ path: join(shots, 'c5-chips.png'), fullPage: true });
    return { chips: count, first };
  });

  /** C3 新建的文件夹名与 C6 移动的技能名，C7 沿用。 */
  const moved = { folder: '', skill: '' };

  await check('C6 「移动到」菜单：键盘把技能移入文件夹', async () => {
    moved.folder =
      (await page.locator('[data-folder-card]').first().getAttribute('data-folder-card')) ?? '';
    moved.skill =
      (await page
        .locator('[data-ungrouped] [data-skill-chip]')
        .first()
        .getAttribute('data-skill-chip')) ?? '';
    if (moved.folder === '' || moved.skill === '') throw new Error('缺少文件夹或未分组技能');
    const trigger = page.locator(`[data-skill-move="${moved.skill}"]`);
    if ((await trigger.evaluate((node) => node.tagName)) !== 'BUTTON') {
      throw new Error('「移动到」控件不是菜单按钮');
    }
    await trigger.focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('menu');
    await menu.waitFor({ state: 'visible', timeout: 5000 });
    const items = await menu.getByRole('menuitem').allInnerTexts();
    if (!items.some((text) => LABELS.moveToUngrouped.includes(text.trim()))) {
      throw new Error(`菜单缺少未分组项：${JSON.stringify(items)}`);
    }
    if (!items.some((text) => text.trim() === moved.folder)) {
      throw new Error(`菜单缺少文件夹 ${moved.folder}：${JSON.stringify(items)}`);
    }
    await page.screenshot({ path: join(shots, 'c6-menu.png') });
    // 只用方向键走到目标文件夹，再用 Enter 确认
    for (let step = 0; step < items.length; step += 1) {
      const focused = await page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
      if (focused === moved.folder) break;
      await page.keyboard.press('ArrowDown');
    }
    await page.keyboard.press('Enter');
    await menu.waitFor({ state: 'hidden', timeout: 5000 });
    await page
      .locator(`[data-folder-card="${moved.folder}"] [data-skill-chip="${moved.skill}"]`)
      .waitFor({ state: 'visible', timeout: 5000 });
    const label = (await trigger.innerText()).trim();
    if (label !== moved.folder) throw new Error(`触发按钮显示 ${label}，期望 ${moved.folder}`);
    return { ...moved, items };
  });

  await check('C7 「移动到」菜单：Esc 关闭，鼠标移回未分组', async () => {
    const trigger = page.locator(`[data-skill-move="${moved.skill}"]`);
    const menu = page.getByRole('menu');
    await trigger.click();
    await menu.waitFor({ state: 'visible', timeout: 5000 });
    const selected = await menu
      .locator('[aria-checked="true"], [aria-current="true"], [aria-selected="true"]')
      .allInnerTexts();
    await page.keyboard.press('Escape');
    await menu.waitFor({ state: 'hidden', timeout: 5000 });
    await page
      .locator(`[data-folder-card="${moved.folder}"] [data-skill-chip="${moved.skill}"]`)
      .waitFor({ state: 'visible', timeout: 5000 });
    await trigger.click();
    await menu.waitFor({ state: 'visible', timeout: 5000 });
    for (const name of LABELS.moveToUngrouped) {
      const item = menu.getByRole('menuitem', { name, exact: true });
      if (await item.count()) {
        await item.first().click();
        break;
      }
    }
    await menu.waitFor({ state: 'hidden', timeout: 5000 });
    await page
      .locator(`[data-ungrouped] [data-skill-chip="${moved.skill}"]`)
      .waitFor({ state: 'visible', timeout: 5000 });
    return { skill: moved.skill, selected };
  });

  await check('C8 浏览器控制台与页面零报错', async () => {
    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(
        `控制台报错 ${consoleErrors.length} 条，pageerror ${pageErrors.length} 条：${[
          ...consoleErrors,
          ...pageErrors,
        ].join(' | ')}`,
      );
    }
    return { consoleErrors: 0, pageErrors: 0 };
  });
} catch (e) {
  console.error(e);
  results.push({ label: 'FATAL', status: 'FAIL', error: e?.stack ?? String(e) });
} finally {
  writeFileSync(join(root, 'browser-results.json'), JSON.stringify(results, null, 2));
  await context.close();
  await browser.close();
}

const fail = results.filter((r) => r.status === 'FAIL').length;
console.log('RDT_BROWSER_DONE', JSON.stringify({ pass: results.length - fail, fail }));
process.exit(fail ? 1 : 0);
