# VketReal 2026 Summer 参加表明カードジェネレーター

VketReal 2026 Summer イベント用の参加表明カードを作成できるウェブアプリです。名前・SNSアカウント・画像を入力してオリジナルカードを生成できます。

## セットアップ

```bash
pnpm install
```

## 開発

```bash
pnpm dev      # 開発サーバー起動（HMR）
pnpm build    # 本番ビルド → dist/
pnpm preview  # ビルド結果の確認
```

## 機能

- 名前・SNSアカウントの入力
- プロフィール画像のアップロード（正方形に自動クロップ）
- 参加日程の選択（7/25・7/26）
- カードのダウンロード（WebP形式）
- X（Twitter）への投稿リンク生成

## プロジェクト構成

```text
src/
  config/event.ts     # イベント設定（日付・画像・ツイートテキスト）
  canvas/renderer.ts  # Canvas描画ロジック
  main.ts             # エントリーポイント
  style.css           # Tailwind + カスタムスタイル
index.html
vite.config.ts
tailwind.config.js
```

次回イベント対応は `src/config/event.ts` の `EVENT_CONFIG` を編集するだけです。

## アーカイブモード

イベント終了後は `src/config/event.ts` の `EVENT_CONFIG.archived` を `true` にします。

- ページ上部に終了バナー（`archiveNotice`）が表示される
- 見出し下の説明文・「参加した日程」ラベル・X の投稿テキストが過去形（`copy.archived`）に切り替わる
- カード生成とダウンロードは通常どおり利用できる

次回イベントでは `archived` を `false` に戻すと、開催中の文言（`copy.live`）に復帰しバナーも消えます。文言はすべて `copy.live` / `copy.archived` に集約されているので、ロジック側の変更は不要です。

`index.html` の `<title>` や OGP は静的なので、フェーズを切り替えたときは合わせて編集してください。

## 技術スタック

- **Vite** — ビルド・開発サーバー
- **TypeScript** — 型安全な実装
- **Tailwind CSS v3** — スタイリング
- **HTML5 Canvas API** — 画像生成

## 注意事項

- 画像生成はブラウザ内で完結します（サーバーへのアップロードなし）
- イベント公式ではなくコミュニティ制作の非公式ツールです
- 毎回イベントごとに更新が必要です（画像・日程・テキストなど）

## ライセンス

Copyright © 2024 - 2026 hirohiroto112607. All Rights Reserved.
