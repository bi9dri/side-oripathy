# AGENTS.md

Astro site for "Side Oripathy", an Arknights × Emoklore TRPG add-on ruleset (Japanese). Package manager: `bun`.

## Testing Guardrails

- `bun run test` runs logic (`src/lib/**`) + content prose (CI-safe). `bun run test/content/links` makes real HTTP requests; run manually only when adding or changing external URLs.
- `bun run test/visual/e2e` requires a prebuilt `dist/` directory — run `bun run build` first, or use `bun run test/visual` before merging UI / dependency / CSS changes.
- **VRT baselines**: Linux CI baselines are authoritative (`-win32` / `-darwin` are local-only and gitignored). PRs compare only; intentional diffs require the `vrt:accepted` label (consumed on detection; `main` regenerates and auto-commits baselines after merge). The first non-Linux run fails with missing snapshots — rerun once to compare.

## Dependency Management

- **Fixed versions only** — no `^` / `~`.
- **Use versions >=7 days old**, except for security updates.
- **GitHub Actions (`uses:`)**: reference tags and keep `.github/workflows/actions.lock` synced via `gh actions-lock` (never edit `actions.lock` by hand).
- **Renovate (`.github/renovate.json5`) proposes every update** — don't bump versions by hand. If CI fails on a Renovate PR, fix it on that branch rather than closing the PR.
- Renovate cannot regenerate `devbox.lock`: run `devbox install` on the branch before merging a devbox update.
- **Avoid `overrides`.** Only use temporarily when a critical vulnerability affects a transitive dependency with no direct update — document the advisory, why a direct update isn't viable, and the removal condition in the PR.

## Skills (`.agents/skills/`)

- **modern-web-guidance** — Use for UI patterns, accessibility, and CSS standards.

## Changelog Rule

`docs/licence.md` の末尾には更新履歴がある。変更をコミットする前に、更新履歴に追記すべきか確認すること。ドキュメントの内容・表現やツールページの変更についてのみ記載し、非機能的変更については記載しない。