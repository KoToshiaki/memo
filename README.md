# メモアプリ

Claude Code の試験用に作成したシンプルなメモアプリです。

## 起動方法

`index.html` をブラウザで直接開くだけで動作します。サーバー不要。

## 機能

- メモの新規作成
- タイトル・本文の編集（入力と同時に自動保存）
- メモの削除
- localStorage によるデータ永続化（ページ再読み込み後も保持）

## 技術スタック

| 項目 | 内容 |
|------|------|
| HTML / CSS / JavaScript | バニラのみ、依存関係なし |
| データ保存 | `localStorage`（キー: `claude-memo-app`） |
| 対応環境 | モダンブラウザ（Chrome / Firefox / Edge / Safari） |

## ファイル構成

```
memo/
├── index.html   # マークアップ
├── style.css    # スタイル
├── app.js       # ロジック
├── README.md    # このファイル
└── CLAUDE.md    # Claude Code 向け設計メモ
```

## 今後の拡張候補

- メモ検索
- タグ・カテゴリ
- Markdown プレビュー
- エクスポート（JSON / テキスト）
