# Quickstart: 验证模板 Spec 流程迁移与技能对齐

## Prerequisites

- 当前位于特性 worktree（分支 `chore/037-sync-template-spec`）。
- 本地已存在模板仓库副本与 Node.js / pnpm 环境。

## Verification Steps

1. 校验 `.specify/templates/` 与模板一致性：

   ```sh
   test ! -e .specify/templates/checklist-template.md
   for f in constitution-template.md plan-template.md research-template.md spec-template.md tasks-template.md; do
     diff -u ".specify/templates/$f" "<template>/.specify/templates/$f"
   done
   ```

   预期：全部命令退出码为 0，无任何差异输出。

2. 校验 `.dsh/skills/speckit-*` 与模板一致性：

   ```sh
   test ! -e .dsh/skills/speckit-checklist
   for d in <template>/.dsh/skills/speckit-*; do
     name=$(basename "$d")
     diff -ru ".dsh/skills/$name" "$d"
   done
   ```

   预期：共 11 个 `speckit-*` 目录且与模板零差异，`speckit-checklist` 已不存在。

3. 校验 `real-device-test` 与 `release` 未误覆盖且共用脚本无遗漏：

   - `grep -q "dsh-plugin-skill-folder" .dsh/skills/release/SKILL.md` 返回 0。
   - `grep -q "skill_search" .dsh/skills/real-device-test/scripts/run-test.mjs` 返回 0。

4. 校验文档无旧流程残留与本地路径污染：

   - 在 `AGENTS.md`、`docs/`、`.specify/`、`.dsh/` 中搜索 `speckit-checklist`、`checklist-template.md`、盘符路径匹配数为 0。
   - `git diff main -- src/ tests/` 输出为空。

5. 运行完整质量门禁：

   ```sh
   pnpm format && pnpm run full-check
   ```

   预期：退出码为 0，`npm pack --dry-run` 校验打包内容不含 `.specify/` 与 `.dsh/`。
