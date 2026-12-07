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

- `img/journey/fox-cape.png` 腳掌在圖檔裡被切平（換背景前就是如此）。
- 星星燈尖端稍微蓋到窗台邊緣。
