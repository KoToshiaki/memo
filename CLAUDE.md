# CLAUDE.md — メモアプリ プロジェクト指示

## プロジェクト概要

Claude Code の動作検証・試験用に作成したシンプルなメモアプリ。
HTML / CSS / JavaScript のみで構成し、依存関係は一切追加しない。

## 技術的制約

- **依存関係追加禁止**: npm / CDN ライブラリは使わない
- **データ保存**: `localStorage` のみ（サーバー通信なし）
- **変更対象ファイル**: `index.html`, `style.css`, `app.js`, `README.md`, `CLAUDE.md` の5ファイルのみ
- **git push 禁止**: ローカル作業のみ

## アーキテクチャ

```
index.html  →  app.js で DOM 操作
                ├── loadMemos() / saveMemos()  ← localStorage
                ├── renderList()               ← サイドバー一覧
                ├── renderEditor()             ← 編集エリア
                └── createMemo / deleteMemo / updateCurrentMemo
```

## データ構造

```json
// localStorage キー: "claude-memo-app"
// 値: Memo[] の JSON 配列
{
  "id": "string (generateId)",
  "title": "string",
  "body": "string",
  "createdAt": "ISO 8601",
  "updatedAt": "ISO 8601"
}
```

## 作業ルール

- 新しいファイルは原則作成しない
- コメントは WHY が不明瞭な箇所のみ記載
- UI 変更後はブラウザで実際に動作確認してから完了とする
