# Side Oripathy

Japanese Astro site for the Arknights and Emoklore TRPG add-on ruleset.

## Testing guardrails

- `bun run test/content/links` makes real HTTP requests. Run it manually only when adding or changing external URLs.
- `bun run test/visual/e2e` requires a prebuilt `dist/` directory. Run `bun run build` first, or run `bun run test/visual` before merging UI, dependency, or CSS changes.
- Linux CI VRT baselines are authoritative (`-win32` and `-darwin` snapshots are local-only and gitignored). PRs compare only; intentional diffs require the `vrt:accepted` label, which is consumed on detection so `main` regenerates and commits baselines after merge. The first non-Linux run fails with missing snapshots, so rerun once to compare.

## Dependency management

- Pin exact dependency versions (no `^` or `~`), and adopt only versions published at least 7 days ago unless fixing a security vulnerability.
- In GitHub Actions `uses:` entries, reference release tags and update `.github/workflows/actions.lock` with `gh actions-lock`. Never edit `actions.lock` by hand.
- Let Renovate (`.github/renovate.json5`) propose updates instead of bumping versions by hand. If CI fails on a Renovate PR, fix it on that branch instead of closing the PR.
- Renovate cannot regenerate `devbox.lock`, so run `devbox install` on the branch before merging a devbox update.
- Avoid `overrides`. Use one only temporarily when a critical vulnerability affects a transitive dependency with no direct update, and document the advisory, why a direct update is not viable, and the removal condition in the PR.

## Changelog rule

`docs/licence.md` の末尾に更新履歴がある。ドキュメントの内容や表現、ツールページを変更した場合はコミット前に追記する。非機能的変更は記載しない。