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
