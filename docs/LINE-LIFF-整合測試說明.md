# LINE LIFF 整合測試分支說明

## 測試分支

- Branch: `test/line-liff-api-integration`
- Base: `main`
- 用途：供團隊測試 LINE LIFF 前端登入與 Apps Script API 串接。
- 本分支未合併至 main；GitHub Pages workflow 目前只監聽 main，因此本分支不會自動更新正式網站。

## 本分支包含

- `api.js`：LIFF 初始化、登入、ID Token 取得及 API POST。
- `core.js`：會員雲端狀態載入、資料轉換及 API 操作分派。
- `app.js`、`index.html`：LIFF SDK 與應用程式啟動。
- `content.js`、`model.js`、`pages/gacha.js`、`pages/missions.js`：Drive 提供的整合版本。
- 其餘頁面、樣式、圖像及共用資產沿用 main。

## 已調整的互動

- 初次設定偏好後只儲存偏好，不會自動抽扭蛋。
- 使用者需在首頁自行按下抽取按鈕。

## 目前已知阻塞（測試前必讀）

1. 前端 API client 使用 Drive 交付的 LIFF ID 與 Apps Script Web App URL。
2. Drive 提供的 Apps Script 程式碼目前限制測試會員（`TEST_LINE_`），而前端 LIFF 流程會傳送 LINE ID Token。兩者的驗證契約尚未證實相容。
3. Apps Script 程式碼的 `doPost` 依賴 `handleLineApi_`，並註明由 `LineAuth.gs` 負責驗證；目前交付資料未包含 `LineAuth.gs`，因此無法確認後端入口可執行。
4. 前端呼叫 `getAppState`、`start`、`skip`、`complete`、`saveStory`、`checkin`、`redeem`、`useVoucher`、`feedback` 等 action；已提供的 Apps Script 程式碼目前可見範圍未完整涵蓋上述操作，API 契約仍需逐項對齊。
5. API URL 是否連到獨立測試資料庫尚未獲得證據。確認 Apps Script Web App 的部署版本及 Spreadsheet ID 指向測試用資料庫前，請勿執行會寫入資料的操作，以免污染正式資料。
6. 本分支沒有獨立 Preview 部署；不能直接把此 branch 的 GitHub Pages 當成已上線的測試網址。

## 建議測試順序

1. 先由後端負責人補齊並確認 `LineAuth.gs`、`handleLineApi_` 與 action 清單。
2. 確認 Apps Script Web App 使用測試 Spreadsheet，並提供測試用部署 URL。
3. 對照前端每個 `apiRequest(action)` 的 request/response schema。
4. 先測 LIFF 初始化與登入，再用測試帳號驗證讀取狀態。
5. 後續才逐項測偏好、抽取、任務狀態、回報、點數、優惠券與回饋。
6. 每項測試記錄操作、預期／實際結果、Apps Script log、Sheet 寫入結果與截圖。不要在 Issue/PR 留存 ID Token 或個資。

## 驗收狀態

- 前端檔案已放入獨立測試分支：已提交，尚未完成瀏覽器實測。
- LINE 登入成功：未驗證。
- API 讀寫成功：未驗證。
- Google Sheets 資料一致性：未驗證。
- 可供正式會員使用：否。
