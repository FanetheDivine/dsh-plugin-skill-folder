# Research: 同步模板发布轮询脚本与安静构建配置

## Repository Findings

- `.specify/scripts/wait-ci-run.sh` 当前位于 `.specify/scripts/`，内容与 `dsh-plugin-template` 提交 `e139547` 移入 `.dsh/skills/release/scripts/wait-ci-run.sh` 的版本完全一致。
- `.dsh/skills/release/` 当前仅包含 `SKILL.md`；第 28 行调用 `.specify/scripts/wait-ci-run.sh <run-id>`，第 34 行直接运行 `npm view dsh-plugin-skill-folder version`，第 49 行记录手动等待重查。
- `.dsh/skills/release/scripts/wait-npm-version.sh` 尚不存在；模板中的实现通过 `ROOT_DIR` 向上四级定位仓库 `package.json` 并读取包名与版本号，无模板硬编码。
- `docs/development.md` 第 175 行在 `.specify/scripts/` 列表中仍保留 `wait-ci-run.sh` 条目。
- `package.json` 的 `scripts.dev` 为 `tsdown --watch`，`scripts.build` 为 `tsdown && tsc -p tsconfig.build.json && pnpm run test:dist --reporter=minimal --silent=passed-only`；当前安装的 `tsdown` 支持 `--logLevel warn` 参数。
- `package.json` 中的包元数据、图标导出、`dsh.client.inject`、`engines.node` 与 `devDependencies` 为本仓库特有配置，同步构建参数时保持原样。
- `CHANGELOG.md` 的 `## Unreleased` 下已有 `### Changed` 分组，可追加本次同步记录。
- `tests/package-pack.test.ts` 通过 `FORBIDDEN_PREFIXES` 排除 `.specify/` 与 `.dsh/`，`.dsh/skills/release/scripts/` 新增脚本不会进入发布包。
- `.specify/constitution.md` 原则 II 禁止测试仓库或工作流 shell 脚本，原则 VII 要求轮询脚本与命令片段在非 TTY 环境下输出克制。

## Technical Decisions

### Decision 1: `wait-ci-run.sh` 迁移与 `wait-npm-version.sh` 同步方式

- **Decision**: 使用 `git mv .specify/scripts/wait-ci-run.sh .dsh/skills/release/scripts/wait-ci-run.sh` 迁移脚本，直接同步模板的 `wait-npm-version.sh` 实现，并保留 `ROOT_DIR` 动态解析当前仓库 `package.json`。
- **Rationale**: `wait-ci-run.sh` 与模板内容完全一致；`wait-npm-version.sh` 通过相对层级读取 `package.json` 中的 `name` 与 `version`，无需硬编码包名。
- **Alternatives considered**: 将 `wait-npm-version.sh` 放在根目录 `scripts/` 或 `.specify/scripts/`。两个脚本仅由 `release` skill 调用，放在 `.dsh/skills/release/scripts/` 更内聚且与模板一致。

### Decision 2: `docs/development.md` 与 `release/SKILL.md` 差异处理

- **Decision**: `release/SKILL.md` 同步模板的相对脚本路径（`./scripts/wait-ci-run.sh <run-id>` 与 `./scripts/wait-npm-version.sh`）与超时失败说明；`docs/development.md` 移除 `.specify/scripts/` 列表中已迁出的 `wait-ci-run.sh` 条目，同时保留本仓库的插件、测试与文件地图描述。
- **Rationale**: 本仓库与模板在插件源码、测试文件和依赖配置上存在差异，仅同步发版脚本归属与调用方式可避免覆盖仓库特有文档。
- **Alternatives considered**: 全量覆盖 `docs/development.md`。会破坏本仓库独有的模块与测试清单，不可取。

### Decision 3: `package.json` `dev` 与 `build` 脚本收紧方式

- **Decision**: 仅在 `package.json` 的 `scripts.dev` 与 `scripts.build` 中为 `tsdown` 添加 `--logLevel warn`，保持 `tsc -p tsconfig.build.json`、`test:dist` 参数以及所有仓库元数据和依赖版本不变。
- **Rationale**: 当前安装的 `tsdown` 原生支持 `--logLevel warn`，可在不改 `tsdown.config.ts` 与源码的前提下抑制 `info` 级别冗余日志并保留警告和错误。
- **Alternatives considered**: 修改 `tsdown.config.ts` 全局 `logLevel`。使用 CLI 参数与模板 `f6e419f` 一致，职责更直观。
