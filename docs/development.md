# 开发

## 本地加载

1. 运行 `pnpm dev`，tsdown 监听 `src/` 并重建 `dist/index.mjs` 与 `dist/client.js`。
2. 在 profile 的 `cordis.patch.yml` 中加入：

```yaml
- insert:
    - id: dsh-plugin-skill-folder-dev
      name: file:///<repo>/dist/index.mjs
```

前端部分不需要额外的插件行。宿主读到包的 `dsh.client` 声明后加载 `dist/client.js`。改动前端代码后重建并刷新页面。

## 热更新

在同一文件启用 `hmr` 并监听 `dist`：

```yaml
- id: hmr
  disabled: false
  config:
    root: ["<repo>/dist"]
    ignored: ["**/node_modules"]
```

- 修改补丁后无需重启 DSH，运行中的 profile 会重新应用补丁。
- 插件行指向新路径时同时修改 `id`，确保宿主加载新路径的模块。
- 仓库路径含 `.dsh` 等点目录时，去掉默认的 `**/.*` 忽略规则。

## 前端构建

`tsdown.config.ts` 有两组构建：

| 构建组 | 入口 | 产物 |
| --- | --- | --- |
| 宿主 | `src/index.ts` | `dist/index.mjs` |
| 浏览器 | `src/client/index.ts` | `dist/client.js` |

- 浏览器组用 banner/footer/intro 包成 `window.__ModuleLoader__.load({ id, factory })` 闭包工厂。
- `PLATFORM_MODULES` 列出宿主冻结模块表提供的模块，构建时保持 external。
- 新增或升级宿主客户端依赖时，核对平台种子表与宿主版本。
- 类型声明由 `tsc -p tsconfig.build.json` 生成到 `dist/client/`。
- 前端 UI 风格与组件复用约束见[宪章](../.specify/constitution.md)原则 VI。

## 前端 UI 链接

前端 UI 里 `a` 标签的 `href` MUST 使用完整 URL：

- 完整 URL 含协议与主机，例如 `https://github.com/FanetheDivine/dsh-plugin-skill-folder`。
- Desktop 用应用内地址加载前端页面。`href` 写成相对路径时，点击后指向应用地址，打不开目标。

## 环境要求

- Node.js 24.22.3 及以上的 24.x 版本，或 26.13.1 及以上，与 DSH 的运行要求一致；CI 使用 Node 24。
- pnpm 11。

## 命令

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 监听并构建 |
| `pnpm build` | 打包、生成类型声明并运行 `test:dist` |
| `pnpm build:types` | 生成 `dist/` 类型声明文件 |
| `pnpm check` | 依次运行类型检查、lint 和 `test:code` |
| `pnpm run full-check` | 依次运行 `check` 与 `build`（含 `test:dist`，与 CI 一致） |
| `pnpm typecheck` | 类型检查 |
| `pnpm lint` | biome 检查 |
| `pnpm lint:fix` | biome 检查并自动修复 |
| `pnpm format` | biome 格式化 |
| `pnpm test:code` | 只运行源码测试 |
| `pnpm test:dist` | 只运行产物测试，要求 `dist` 新鲜 |
| `pnpm run release` | 格式化、运行 `full-check` 并发布新版本 |

日常本地快速验证用 `pnpm check`；交付与合并门禁见[宪章](../.specify/constitution.md)原则 IV。`test:code` 与 `test:dist` 用于局部验证。

## CI

`.github/workflows/ci.yml` 有两个 job：

| Job | 触发 | 内容 |
| --- | --- | --- |
| `check` | PR、打 tag | Node 24 上运行 `pnpm run full-check` |
| `publish` | 打 tag | 发布 npm，用 OIDC 换取发布令牌 |

- `full-check` 依次运行 `check` 与 `build`：`check` 不读取 `dist`，产物测试在 `build` 末尾执行。
- `publish` 用 Node 24 自带的 npm 发布：Trusted Publishing（OIDC）要求 npm ≥ 11.5.1，Node 24 的安装包已满足，工作流不单独安装 npm。
- `pnpm run release` 推 tag 后在 npm 产生新版本。
- 首次发布前把 npm Trusted Publisher 绑定到本仓库与 `.github/workflows/ci.yml`。

## 测试

| 文件 | 覆盖内容 |
| --- | --- |
| `tests/plugin.test.ts` | `isRecord`、`apply` 接线、目录折叠、检索工具注册、路由、热更新与始终分组 |
| `tests/config.test.ts` | 配置默认值、文件夹规则、数值范围、未知键与实时读取 |
| `tests/folders.test.ts` | 文件夹名称规则、成员唯一、查找与未分组集合 |
| `tests/skills.test.ts` | 模型可调用过滤、全局来源与路径判定、全局列表读取 |
| `tests/search.test.ts` | 分词、排序、准确名称优先、分页、截断与按文件夹列出 |
| `tests/search-tool.test.ts` | 工具参数与输出 schema 子集校验、参数解析边界 |
| `tests/catalog.test.ts` | 目录折叠文本、项目级覆盖、空文件夹与保持原样 |
| `tests/auto-group.test.ts` | 文件夹名匹配、前缀合并、成员下限、组名规则与结果比较 |
| `tests/folder-form.test.ts` | 配置页草稿的格式化与解析、编辑、校验、保存、失败状态与放弃 |
| `tests/client-logic.test.ts` | 移动菜单项转换、视图折叠筛选纯函数、`parseSkillsPayload` 与 `fetchSkills` 边界 |
| `tests/package-pack.test.ts` | 最小发布防线：`npm pack --dry-run` 校验全量构建产物、exports 目标与进出包边界（产物测试） |
| `tests/pack-report.test.ts` | `npm pack --json` 多形态报告解析与非法输入边界 |
| `tests/dependency-versions.test.ts` | `@deepseek-ai/dsh-*` 依赖锁定版本、可选 `peerDependencies` 下界、锁文件单一解析与 `minimumReleaseAgeExclude` 校验 |
| `tests/dist-freshness.test.ts` | 基于单一事实源派生全量构建产物的缺失与过期边界判定 |
| `tests/helpers.ts` | 最小后端 `ctx` 桩、热重载引用与配置表单 scope 桩 |
| `tests/support/plugin-ctx.ts` | 插件接线测试使用的可配置 `ctx` 模拟 |
| `tests/support/dist-freshness.ts` | 从 `tsdown.config.ts` 与 `package.json` `exports` 动态派生全量构建产物清单 |
| `tests/support/pack-report.ts` | 归一化 npm 11/12 的 `npm pack --json` 输出 |
| `tests/support/primitives.ts` | 为 `folder-form.test.ts` 提供 `SettingsFormModel` 源码入口 |

测试原则与分层硬约束见[宪章](../.specify/constitution.md)原则 II。文案与元数据的规范见 [i18n.md](./i18n.md)。

测试分层：

- `pnpm test:code`：纯 Node 环境下的插件函数输入输出与边界单元测试，以及 `@deepseek-ai/dsh-*` 依赖版本锁定校验。
- `pnpm test:dist`：由 `build` 末尾执行，校验 `npm pack` 进出包清单与全量产物新鲜度。
- 四重隔离实机端到端测试：验证宿主装载、真实对话工具调用、前端展示与交互、控制台零报错，流程见 [real-device-test](../.dsh/skills/real-device-test/SKILL.md)。

纯文档流程变更不新增测试文件时，仍须运行质量门禁。专项验收步骤记录在对应 spec 的 `quickstart.md`。

浏览器用例由仓库内的 `playwright` 驱动无头 Chrome。`vitest.config.ts` 把 `@deepseek-ai/dsh-client-ui-primitives` 指向 `tests/support/primitives.ts` 导出 `SettingsFormModel` 源码：已发布的 `lib` 内联了 shiki、katex 等未声明的依赖，源码只依赖 react、clsx 与 `dsh-client-store`。

## Spec Kit 流程

DSH 从 `.dsh/skills/` 加载 `speckit-*` skill，在对话框输入 `/` 调用。

- 执行条件见 [AGENTS.md](../AGENTS.md#开发流程) 的开发流程节。
- 分支与 worktree 规则见 `/speckit-worktree-create`。

| 步骤 | 命令 | 产出 |
| --- | --- | --- |
| 1 | `/speckit-worktree-create <需求描述>` | 主工作区 `main` 同步到 `origin/main`，占号分支与 worktree |
| 2 | `/speckit-specify <需求描述>` | 探索现状写入 `research.md`，缓存外部文档/UI 到 `references/`，生成 `spec.md` 并按 `speckit-clarify` 规则澄清需求，完成后等待用户确认规格 |
| 3 | `/speckit-plan` | 补充技术调研到 `research.md`，按 `speckit-clarify` 规则澄清技术取舍，生成 `plan.md` 及 `data-model.md`、`contracts/`、`quickstart.md` 等设计产物，完成后等待用户确认方案 |
| 4 | `/speckit-tasks` | 按用户故事拆分的 `tasks.md`，含 `data-model.md` 受约束字段引用校验 |
| 5 | `/speckit-analyze` | 跨产物一致性报告，含 `data-model.md` 字段约束覆盖与冲突检查 |
| 6 | `/speckit-implement` | 按 `tasks.md` 阶段完成的实现与验收前汇总，完成后等待用户验收 |
| — | `/speckit-clarify` | 供 `speckit-specify` 与 `speckit-plan` 引用的通用提问规则 |
| — | `/speckit-intake <报告>` | `issues.md` 中的轻量记录，并按类型分流到 `/speckit-converge` 或 `/speckit-specify` |
| 7 | `/speckit-worktree-finish` | 基线同步、编号校验、PR、无上限等待 CI 与合并、合并后同步主工作区 `main` 并清理，或以 `abandon` 放弃：删除 worktree 与本地分支，关闭 PR 并删除远程分支；两种模式都在清理前同步 `main` |

- `base_ref` 默认为 `origin/main`，必须已包含 `.specify/scripts/` 与 `.dsh/skills/`。
- 创建 worktree 时，`.specify/scripts/create-worktree.sh` 先同步远程全部分支，再推送 `<type>/<NNN>-<name>` 占号，最后创建 worktree。
- 同号分支按完整分支名排序，保留第一个，其余自动改号；占号失败时中止，不留下分支与 worktree。
- `/speckit-worktree-finish` 在推送与 PR 前运行 `.specify/scripts/check-spec-number.sh`，发现同号时停止。
- `worktrees/` 已加入 `.gitignore`，biome 与 vitest 也会跳过它。
- 记录与分流规则见 [speckit-intake](../.dsh/skills/speckit-intake/SKILL.md)，触发条件见 [AGENTS.md](../AGENTS.md#主流程)。

## 维护 Spec Kit 流程

`.dsh/skills/speckit-*` 与 `.specify/templates/` 由本仓库直接维护，统一按当前 git 分支末段（匹配 `^[0-9]{3,}-`）推导 `specs/<NNN>-<name>/` 并直接读取 `.specify/templates/` 与 `.specify/constitution.md`。

- [speckit-clarify](../.dsh/skills/speckit-clarify/SKILL.md) 定义通用提问规则，由 [speckit-specify](../.dsh/skills/speckit-specify/SKILL.md) 与 [speckit-plan](../.dsh/skills/speckit-plan/SKILL.md) 引用。
- `research.md` 遵循 [research-template.md](../.specify/templates/research-template.md)，在 `speckit-specify` 阶段初始化并在 `speckit-plan` 阶段复用补充；`references/` 与外部来源索引遵循[宪章](../.specify/constitution.md)原则 V。
- [speckit-intake](../.dsh/skills/speckit-intake/SKILL.md) 独立维护 `issues.md` 与分流规则。
- [speckit-worktree-create](../.dsh/skills/speckit-worktree-create/SKILL.md) 与 [speckit-worktree-finish](../.dsh/skills/speckit-worktree-finish/SKILL.md) 管理分支占号、worktree 生命周期与 PR 交付。

## 维护 worktree 与轮询脚本

worktree 与 CI 轮询脚本在 `.specify/scripts/`，配置在 `.specify/worktree-config.yml`。输出规范见[宪章](../.specify/constitution.md)原则 VII。

- `spec-number-lib.sh`：编号解析与同号分支匹配。
- `check-spec-number.sh`：交付前的编号唯一性校验。
- `create-worktree.sh`：同步主工作区、占号并创建 worktree。
- `sync-main.sh`：主工作区 `main` 同步。
- `sync-baseline.sh`：把 `origin/main` 合入当前分支。
- `finish-worktree.sh`：清理 worktree 与分支。
- `wait-pr-checks.sh`：克制输出等待 PR CI 检查完成或快速失败。
- `wait-pr-merge.sh`：克制输出等待 PR 合并、关闭、冲突或评审反馈。
- `wait-ci-run.sh`：克制输出等待 GitHub Actions workflow run 完成。

## 文件地图

```text
cordis.patch.yml            # 插件行，dsh plugin add 时插入 profile
icon.svg                    # 插件图标，经 package.json 的 ./icon 导出
src/
├── index.ts                # 宿主入口：导出 name、inject、apply、Config
├── config.ts               # Config schema、默认值、严格校验与实时读取
├── constants.ts            # 共享常量：插件标识、工具名、上下限与路由
├── folders.ts              # 文件夹查找、成员集合、未分组集合与校验
├── skills.ts               # 模型可调用过滤、全局判定与全局列表读取
├── search.ts               # 分词、评分、排序、分页与摘要截断
├── search-tool.ts          # skill_search 工具定义与参数校验
├── catalog.ts              # 原生技能目录的折叠改写
├── routes.ts               # GET /api/skill-folder/skills
├── auto-group.ts           # 按前缀自动分组（宿主与配置页共用）
├── types.ts                # 宿主类型再导出
├── utils.ts                # 零依赖工具函数
└── client/
    ├── index.ts            # 浏览器入口：注册字典与插件行配置页
    ├── api.ts              # 全局技能列表的读取与解析
    ├── folder-form.ts      # 配置页草稿模型与行键常量
    ├── folder-view.ts      # 视图筛选、折叠状态与移动菜单纯逻辑函数
    ├── folder-page.tsx     # 配置页视图与拖拽上下文
    ├── folder-card.tsx     # 文件夹卡片与放置区
    ├── skill-chip.tsx      # 可拖拽技能条目与「移动到」菜单
    ├── styles.ts           # 只引用主题令牌的内联样式
    └── locales.ts          # 中英文字典与命名空间
dist/
├── index.mjs               # 宿主产物
├── client.js               # 浏览器产物（闭包工厂）
├── index.d.ts              # 宿主类型声明
└── client/                 # 前端类型声明
scripts/release-archive.mjs # 发布时归档 CHANGELOG
locale/                     # 插件元数据资源，规范见 i18n.md
tests/                      # vitest 单元测试
changelogs/                 # 各版本的 CHANGELOG 归档
docs/                       # 开发者文档
specs/<NNN>-<name>/         # 每个需求的 spec、plan、tasks 与 issues.md
.dsh/skills/
├── real-device-test/       # 四重隔离实机端到端测试 skill 与脚本
├── release/                # 发版 skill
└── speckit-*/              # Spec Kit 流程 skill
.specify/
├── constitution.md         # 项目宪章
├── worktree-config.yml     # worktree 配置
├── templates/              # Spec Kit 产物模板
└── scripts/                # worktree 与 CI 轮询脚本
.github/workflows/ci.yml    # CI：check（Node 24）与打 tag 时 publish
```
