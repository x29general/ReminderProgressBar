# データ設計

## 概要

Reminder Progress Barはブラウザ上で単体動作するため、サーバー側データベースは持ちません。
本ドキュメントでは、画面表示とブラウザ内保存で扱う論理データ構造を定義します。

## 論理ER図

```plaintext
+--------------------+
| UserSettings       |
+--------------------+
| theme              |
| language           |
| showRemainingDays  |
| defaultSortOrder   |
| createdAt          |
| updatedAt          |
+--------------------+

+--------------------+        1      1        +--------------------+
| Period             |------------------------| ProgressBar        |
+--------------------+                         +--------------------+
| id                 |                         | id                 |
| title              |                         | periodId           |
| startDate          |                         | progressPercentage |
| endDate            |                         | remainingDays      |
| createdAt          |                         | isVisible          |
| updatedAt          |                         | updatedAt          |
+--------------------+                         +--------------------+

+--------------------+
| AppState           |
+--------------------+
| editingPeriodId    |
| isDeleteMode       |
| formError          |
| saveStatus         |
| lastChangedAt      |
+--------------------+

+--------------------+
| NoticeMessage      |
+--------------------+
| noticeId           |
| noticeType         |
| message            |
| timestamp          |
| isDismissed        |
+--------------------+
```

## エンティティの関係

- `Period` はユーザーが登録した期間の元データであり、1件の `Period` から1件の `ProgressBar` 表示データを導出する。
- `UserSettings` は表示方法に関する単一設定オブジェクトとして扱う。
- `AppState` はセッション中のみ有効なUI状態であり、永続保存の対象外とする。
- `NoticeMessage` は一時表示用の通知であり、永続保存の対象外とする。

## ブラウザ保存対象

ブラウザ内ストレージには、少なくとも以下を保存する。

- `periods`: 期間一覧
- `userSettings`: 表示設定

保存例:

```json
{
  "periods": [
    {
      "id": "3f3074c3-9b0b-4cb1-b9e8-3f8d133d77d8",
      "title": "資格試験まで",
      "startDate": "2026-03-01",
      "endDate": "2026-06-30",
      "createdAt": "2026-03-11T10:00:00Z",
      "updatedAt": "2026-03-11T10:00:00Z"
    }
  ],
  "userSettings": {
    "theme": "system",
    "language": "ja",
    "showRemainingDays": true,
    "defaultSortOrder": "endDateAsc",
    "createdAt": "2026-03-11T10:00:00Z",
    "updatedAt": "2026-03-11T10:00:00Z"
  }
}
```

## 永続化ポリシー

- `Period` と `UserSettings` はブラウザ内ストレージへ保存する。
- `ProgressBar` は `Period` から都度計算可能な表示データとして扱う。
- `AppState` と `NoticeMessage` は実行時メモリで管理する。
- 保存時に外部サーバーや外部ファイルへ送信しない。
