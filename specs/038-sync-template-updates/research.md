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
