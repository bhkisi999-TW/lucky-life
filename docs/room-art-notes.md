# 狐狸的小屋：美術素材紀錄

## 2026-12-07 空屋背景

| 項目 | 內容 |
|---|---|
| 來源檔 | `飾品圖片/room-empty.png`（ChatGPT 生成，生成紀錄見同資料夾 `room-empty_生成紀錄.txt`） |
| 原始尺寸 | 1586×992，不透明 |
| 輸出 | `img/journey/room-background.png`（原檔複製，1586×992） |
| 輸出 | `img/journey/room-background.webp`（瀏覽器 canvas 轉檔，品質 0.9，1586×992，約 47 KB；網站實際讀這張） |

### 擺放數值（css/my-results.css）

| 物件 | 數值 | 這次是否更動 |
|---|---|---|
| 狐狸 `.mr-room-fox` | width 55%、left 7%、bottom 7% | 否 |
| 星星燈與小凳 `.prop-star-lamp` | width 43%、right 1%、bottom 5% | 否（負責人決定保持） |
| 窗台盆栽 `.prop-observation-plant` | width 13%、right 1.5%、bottom 58.9% | 否，在新窗台上仍對得上 |
| 狐狸腳下陰影 `.mr-room::before` | left 16.4%、width 41.8%、bottom 5.3%、height 9.9% | **新增** |

### 檢查過

- 內建瀏覽器：桌面 1280×900（無收藏、三件全用）、手機 375×812（三件全用）。

### 還沒驗證

- 實體手機、Safari 等其他瀏覽器。

### 已知問題

- 星星燈尖端稍微蓋到窗台邊緣。

## 2026-12-07 小屋狐狸換新版

| 輸出 | 來源檔（`飾品圖片/穿戴與陳列預覽/`） | 原始尺寸 | 輸出尺寸 |
|---|---|---|---|
| `img/journey/fox-base.webp`（無配件，約 79 KB） | `00_無配件狐狸_本輪生成基準.png` | 1333×1180 | 1024×1024 |
| `img/journey/fox-cape.webp`（穿藍披風，約 90 KB） | `03_藍色披風_狐狸穿戴示意_V1.png` | 1333×1180 | 1024×1024 |

- 處理：兩張用同一個裁切框（x 137、y 41、1067×1067），縮到 1024×1024，透明度低於 6 的雜點清除，瀏覽器 canvas 轉 webp（品質 0.92）。
- 位置與大小沿用 `.mr-room-fox`，沒有改數值。
- 腳掌完整，解決舊 `fox-cape.png` 腳掌被切平的問題。
- 不再使用：`img/journey/fox-cape.png`、`room-assets` 左上角的舊狐狸（檔案保留，星星燈仍取自 `room-assets.webp`）。
- 檢查過：內建瀏覽器桌面 1280×900（穿披風）、手機 375×812（無配件）。實體手機與 Safari 未驗證。
- 之後的穿戴圖建議以 `00_無配件狐狸` 為共同底圖生成。

## 2026-12-07 直立收藏櫃（取代小圓凳與窗台擺法）

負責人決定：取消小圓凳、星星燈改用單件版收進櫃子、狐狸用「A」位置。以下數值**取代**本文件前面的狐狸、星星燈、盆栽、陰影數值。

| 輸出 | 來源檔（`飾品圖片/`） | 原始尺寸 | 輸出尺寸 |
|---|---|---|---|
| `img/journey/cabinet.webp`（約 65 KB） | `cabinet-standing-2cols-4rows.png` | 934×1684 | 600×1077 |
| `img/journey/star-lamp.webp`（約 49 KB） | `07_星星燈_單件版.png` | 1374×1145 | 623×689 |

- 處理：裁到物件邊緣、清除透明度低於 6 的雜點、瀏覽器 canvas 轉 webp（品質 0.92）。

| 物件 | 數值 |
|---|---|
| 狐狸 `.mr-room-fox` | width 47.2%、left 29.8%、bottom 5.2% |
| 狐狸腳下陰影 `.mr-room::before` | left 37.8%、width 35.9%、bottom 4.4%、height 7.8% |
| 櫃子 `.mr-room-cabinet` | left 0.9%、top 5.7%、width 30.3% |
| 格子內擺設 `.mr-room-prop` | width 36%、height 18.4%（相對櫃子） |
| 欄中心 | 左 27.5%、右 72.5% |
| 層板（bottom，相對櫃子） | 第 1 層 74.35%；第 2～4 層依序約 52.2%、30.9%、8.2%（尚未使用） |
| 收藏卡星星燈 | width 64%、margin-top 5% |

- 櫃子在取得第一件小屋擺設後才出現；收起擺設時櫃子留著、格子空著。
- 目前只有盆栽（第 1 層左）與星星燈（第 1 層右）。新增擺設時要在 `art()` 加圖、在 CSS 指定格子。
- 不再使用：`img/journey/room-assets.png`、`room-assets.webp`（檔案保留）。
- 檢查過：內建瀏覽器桌面 1280×900（全新狀態、2 件擺設）、手機 375×812（2 件擺設）、收藏卡。
- 未驗證：實體手機、Safari、抽到星星燈的彈窗。
- 發現（本次未改）：收藏卡的觀察盆栽底部被裁掉一些。

## 2026-12-07 成就徽章（尚未接入頁面）

來源：`飾品圖片/成就徽章/` 同名檔案，原始與輸出尺寸皆 512×512 透明 PNG。
處理：只清除透明度低於 6 的雜點，其餘像素不變；原檔的附加資訊（metadata）沒有帶過來。

| 徽章 | 已達成 | 未達成（灰階） | 圖案 |
|---|---|---|---|
| 第一份 Skill | `img/badges/badge-first-skill.png` | `img/badges/badge-first-skill-locked.png` | 嫩芽 |
| 查錯高手 | `img/badges/badge-bug-hunter.png` | `img/badges/badge-bug-hunter-locked.png` | 放大鏡與勾 |
| M04 完成 | `img/badges/badge-m04-done.png` | `img/badges/badge-m04-done-locked.png` | 串接的方塊與星星 |
| M05 完成 | `img/badges/badge-m05-done.png` | `img/badges/badge-m05-done-locked.png` | 長條圖與箭頭 |
