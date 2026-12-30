# アークナイツ×エモクロアTRPG サイド・オリパシー

[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-deployed-success)](https://side-oripathy.bidri.dev)
[![License](https://img.shields.io/github/license/bi9dri/side-oripathy)](https://side-oripathy.bidri.dev/docs/licence)

## 概要

『アークナイツ×エモクロアTRPG サイド・オリパシー』は、スマートフォンゲーム『アークナイツ』の世界観を使った[エモクロアTRPG](https://emoklore.com/)の追加ルールです。このリポジトリでは、ルールブックと各種ツールのドキュメントサイトを管理しています。

公開サイト: [https://side-oripathy.bidri.dev](https://side-oripathy.bidri.dev)

### 主な機能

- **ルールドキュメント**: アークナイツの世界観に基づいたエモクロアTRPGの追加ルール
- **キャラクターシートコンバーター**: 既存のキャラクターシートを「サイド・オリパシー」用に変換（CCFOLIA 形式・チャットパレット形式に対応）
- **源石侵食判定の計算機**: 侵食度・生理的耐性・危険度から判定コマンドと期待値を確認

報告・質問・提案は [Issues](https://github.com/bi9dri/side-oripathy/issues) までお願いします。

---

## 開発者向け情報

[Astro](https://astro.build/)・TypeScript・[Bun](https://bun.sh/)（バージョンは `package.json` の `packageManager` を参照）で構築した静的サイトです。`main` ブランチへのプッシュで GitHub Actions から GitHub Pages へ自動デプロイされます。

### コマンド

```bash
bun install          # 依存パッケージのインストール
bun run start        # 開発サーバーの起動（http://localhost:4321）
bun run build        # プロダクションビルド
bun run serve        # ビルド済みサイトのプレビュー
bun run lint         # oxlint
bun run format       # oxfmt
bun run typecheck    # astro sync + tsc
bun run test         # ロジック単体テスト + docs の textlint
```

### ディレクトリ構成

```text
docs/                Markdown のルールドキュメント
public/              静的アセット
src/content.config.ts Content Collections 定義
src/layouts/         共通レイアウト（BaseLayout / DocsLayout）
src/lib/             コンバーター・計算機・ナビ等のロジック
src/pages/           Astro ページ（トップ・docs・コンバーター・計算機）
src/styles/          グローバル CSS（PRTS デザイントークン）
```

### Claude Code on the Web

[claude.ai/code](https://claude.ai/code) でリモート開発する場合のクラウド環境設定例:

- Network access: Custom（許可ドメインに `*.jetify.com`、`*.jetpack.io` とデフォルト一覧を設定）
- Environment variables:
  ```env
  GITHUB_TOKEN=<パブリックリポジトリ読み取り専用PAT>
  NIX_CONFIG='access-token = github.com=$GITHUB_TOKEN'
  ```
- Setup script:
  ```bash
  #!/bin/bash
  curl -fsSLvv https://get.jetify.com/devbox | FORCE=1 bash
  ```

セッション開始時に `.agents/scripts/setup-ccweb.sh` が自動で devbox と direnv を初期化します。

### コントリビューション

プルリクエストを歓迎します。大きな変更は先に Issue で相談してください。

## ライセンス

[LICENSE](https://side-oripathy.bidri.dev/docs/licence) を参照してください。

## クレジット

- アークナイツ: © Hypergryph / Studio Montagne / Yostar
- エモクロアTRPG: [emoklore.com](https://emoklore.com/)
- Built with [Astro](https://astro.build/)
