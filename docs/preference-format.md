# 偏好資料格式（S1-C01 → 交接給 B / F）

> 狀態：**暫定版**。欄位名稱與 ID 格式待 S1-A02 資料字典定案後對齊。

## 資料內容

| 欄位 | 型別 | 說明 | 範例 |
|---|---|---|---|
| `user_id` | 文字 | 測試使用者 ID，第一次儲存偏好時自動產生（之後改用 LINE 登入的使用者 ID），格式 `LL-` + 5 碼英數（不含易混淆的 0/O/1/I） | `LL-7K3Q9` |
| `nickname` | 文字 | 暱稱，選填，最多 16 字，可為空字串 | `小幸運` |
| `mode` | 文字 | 推薦模式：`rotate`（輪替探索）或 `focus`（單一主題） | `rotate` |
| `topic` | 文字 | 主題：`ai`、`reading`、`life`、`health`、`career` | `ai` |
| `minutes` | 數字 | 可用時間（分鐘）：`30`、`60`、`180` | `30` |
| `updated_at` | 文字 | 最後一次儲存偏好的時間（ISO 8601，UTC） | `2026-12-01T06:45:44.999Z` |

不收集真實姓名、Email、電話等個資。

## 範例

```json
{
  "user_id": "LL-7K3Q9",
  "nickname": "小幸運",
  "mode": "rotate",
  "topic": "ai",
  "minutes": 30,
  "updated_at": "2026-12-01T06:45:44.999Z"
}
```

## 前端取得方式（給 C03 串接用）

1. 呼叫 `window.LuckyLife.getPreference()`，會回傳上面的物件；尚未設定時回傳 `null`。
2. 瀏覽器 localStorage 的 `lucky-life:preference` 也存有同一份 JSON。
3. 偏好每次儲存後會發出 `lucky-life:preference` 事件（`event.detail` 為上面的物件）。

## 待確認

- [ ] PM：之後串 LINE 登入時，`user_id` 改用 LINE 的使用者 ID，格式要再確認

- [ ] A：`user_id` 格式與欄位名稱是否符合資料字典
- [ ] B / F：Apps Script 接收時要用哪個網址與傳送方式（由 C03 串接）
