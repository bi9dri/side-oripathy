# AGENTS.md

Astro site for "Side Oripathy", an Arknights × Emoklore TRPG add-on ruleset (Japanese).

## Commands

Package manager: bun

```bash
bun run start        # dev server (astro dev)
bun run build        # production build (outputs dist/)
bun run --bun lint       # oxlint
bun run --bun format     # oxfmt
bun run typecheck        # astro sync && tsc --noEmit
```

## Testing

```bash
bun run test             # logic + content prose (no network, CI-safe)
```

### Logic tests

Unit tests live alongside lib modules in `src/lib/*.test.ts`.

```bash
bun run test/logic/unit  # unit tests with coverage
bun run test/logic       # all logic tests (currently delegates to unit)
```

- **Coverage scope & guideline**: `src/lib/**` only (pages/layouts are excluded). Treat 80% coverage as a guideline — do **not** enforce a hard threshold (`bunfig.toml` `coverageThreshold`), and allow overall coverage to drop when deleting unused modules.
- **Test quality**: Do not write tests for mocks alone, tests requiring excessive mocking, or tests written solely to satisfy coverage metrics. Verify behavior and domain invariants instead.
- **Mutation testing**: Use mutation testing alongside coverage measurement to verify that tests meaningfully detect defects.

### Content Quality Gates

```bash
bun run test/content/prose   # textlint: prose lint over docs/
bun run test/content/links   # lychee: external link rot check over docs/
bun run test/content         # prose only (links excluded — network, slow)
```

`test/content/links` makes real HTTP requests; run manually when adding or changing external URLs.

### Visual Quality Gates

```bash
bun run test/visual/e2e          # Playwright: VRT + a11y (axe) + site contract over a built site
bun run test/visual/e2e:update   # VRT baseline を現在の描画で再生成する
bun run test/visual/perf         # Lighthouse CI: perf / a11y / best-practices / seo budgets
bun run test/visual              # build + e2e + perf (full visual gate)
```

VRT runs across 4 variants per page (PC/mobile × light/dark) using Playwright's built-in `expect(page).toHaveScreenshot()`. Baselines are committed under `tests/visual/**/*-snapshots/`; the authoritative ones are the Linux baselines CI generates (`-win32` / `-darwin` are local-only and gitignored). PRs compare only, and an intentional diff is accepted with the `vrt:accepted` label — the label is consumed on detection, and `main` regenerates and auto-commits the baselines after merge. `VRT + a11y` is a required check, so the job always starts and picks its scope from the PR's changed files: non-visual changes (scripts / devbox / this doc) skip install and build, and `docs/`-only changes run just the `/docs` page. The first non-Linux run fails every screenshot with "A snapshot doesn't exist" because that platform has no baselines yet; run it once more and the comparison passes. The a11y gate runs the full WCAG 2.0 + 2.1 levels A & AA ruleset on PC variants via axe-core, and the mobile-specific `target-size` rule (WCAG 2.5.8) on mobile variants. Lighthouse CI runs against the prebuilt static `dist/` directory.

Run prerequisites: `bunx playwright install --with-deps chromium` once per machine. On Linux CI containers without root, run `bunx playwright install chromium` and install system libraries (`libnss3`, `libgbm1`, etc.) separately.

`test/visual/e2e` requires an existing `dist/` directory (the Playwright `webServer` runs `astro preview`, which serves a prebuilt site and does not build on its own). Run `bun run build` first, or use `bun run test/visual` which chains build → e2e → perf.

`test/visual` is excluded from the main `test` script — it is heavier and requires a build step. Run it manually before merging UI / dependency / CSS changes.

Note: `bun run test` dispatches to the `test` script in package.json (logic + content prose). `bun test` invokes bun's native test runner directly.

## Dependency Management

- **Fixed versions only** — no `^` / `~`. Supply chain protection.
- **Use versions >=7 days old**, except for security updates.
- **GitHub Actions**: reference actions by tag and let `.github/workflows/actions.lock` pin every direct and transitive dependency to a commit SHA. After changing any `uses:`, run `gh actions-lock` (install with `gh extension install github/gh-actions-lock`) and commit the updated lockfile. Never edit `actions.lock` by hand. `Verify workflow lockfile` fails CI when the lockfile is out of sync.
- **Renovate (GitHub App, `.github/renovate.json5`) proposes every update** and enforces the three rules above. Don't bump versions by hand — PRs are automatically merged once CI passes.
  - Bun bumps arrive as one PR covering `devbox.json` / `packageManager` / `@types/bun` (`scripts/check-bun-version.sh` guards the three).
  - Renovate can't regenerate `devbox.lock`: run `devbox install` on the branch before merging a devbox update.
  - Rendering regressions are caught by Visual Quality Gates, which runs on every PR — check it on Astro / CSS bumps, since pushes to `main` deploy straight to production.
  - If CI fails on a Renovate PR, fix it on that branch (replace deprecated APIs, adapt to the new API) rather than closing the PR.
- **Don't reach for `overrides`.** Fix it by updating the direct dependency. Use `overrides` only when a critical vulnerability is reported against a transitive dependency AND no direct update resolves it — document the advisory, why a direct update isn't viable, and the removal condition in the PR.
- Vulnerabilities are monitored via Renovate's OSV vulnerability alerts (`osvVulnerabilityAlerts` in `.github/renovate.json5`).

## Layout

- `docs/` — rule docs in pure Markdown + `remark-directive` (`:::note`, `:::tip`, `:::memo`, `::expression`), loaded via Astro Content Collections (`src/content.config.ts`)
- `src/pages/docs/[slug].astro` — static doc pages
- `src/pages/converter.astro` — character sheet converter (CCFOLIA / chat palette)
- `src/pages/erosion-calculator.astro` — erosion check probability calculator
- `src/layouts/` — shared Astro layouts (`BaseLayout.astro`, `DocsLayout.astro`)
- `src/lib/` — pure TypeScript domain logic (`converter.ts`, `erosion-calculator.ts`, `docs-nav.ts`, `remark-directives.ts`)
- `public/` — static assets served at `/`

## Skills (`.agents/skills/`)

- **modern-web-guidance** — Web標準のUI・CSS・アクセシビリティ・パフォーマンスベストプラクティスを適用する

## Changelog Rule

`docs/licence.md` の末尾には更新履歴がある。プロジェクトに変更を加えてコミットする前に、その変更を更新履歴に追記すべきか確認すること。
ドキュメントの内容・表現やツールページの変更についてのみ記載して、非機能的変更については記載しない。