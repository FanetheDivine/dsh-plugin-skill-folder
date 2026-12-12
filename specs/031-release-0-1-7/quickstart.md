# Quickstart: 验证 v0.1.7 发布

1. `pnpm install --frozen-lockfile && pnpm format && pnpm full-check` 通过。
2. PR 合入 `main` 后推送 `v0.1.7` tag，观察 GitHub Actions 工作流 `check` 与 `publish` 成功。
3. 运行 `npm view dsh-plugin-skill-folder@0.1.7 version`，返回 `0.1.7`。
