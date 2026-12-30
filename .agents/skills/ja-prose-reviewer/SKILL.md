---
name: ja-prose-reviewer
description: Review Japanese TRPG rule docs in docs/ for clarity, rule consistency, and remark directive usage. Invoke when editing or adding docs/ files.
---

`docs/*.md` の日本語ルール文書をレビューする。機械的な表記チェック（です/ます混在や `preset-ja-technical-writing`）は `bun run test/content/prose`（textlint）で検証し、このスキルでは textlint で検出できない観点を確認する。

## チェック項目

1. **ルール説明の明確さ**: TRPG ルール文書として、手順・条件・効果・判定式に曖昧さや矛盾がないか確認する。
2. **独自ディレクティブの使い方**: `src/lib/remark-directives.ts` が変換する `:::memo`、`::expression[...]`、`:::note[...]`、`:::tip[...]` が意図どおりの用途と記法で使われているか確認する。

## 出力フォーマット

修正が必要な箇所のみ列挙する。

```text
[ファイル名:行番号] 問題の種別
  該当テキスト: 「...」
  修正案: 「...」
```

問題なければ「prose 品質 OK」と出力する。
