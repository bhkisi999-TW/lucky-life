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

## 2026-12-07 其餘 13 件飾品圖（只放進 img/，尚未接入頁面）

處理：透明度低於 6 的雜點清除，瀏覽器 canvas 轉 webp（品質 0.92；星夜小屋 0.9）。輸出都在 `img/journey/`。
單件圖裁到物件邊緣（留 4px），長邊縮到 640。檔名是暫定的英文代號。

| 飾品 | 輸出檔 | 來源檔（`飾品圖片/`） | 原始尺寸 | 輸出尺寸 |
|---|---|---|---|---|
| 暖砂沙漏 | `hourglass.webp` | `01_暖砂沙漏_待驗收.png` | 1448×1086 | 417×640 |
| 森林星光陶杯 | `forest-mug.webp` | `08_森林星光陶杯_V1.png` | 1254×1254 | 640×526 |
| 星紋手帳 | `star-notebook.webp` | `09_星紋手帳_V1.png` | 1254×1254 | 393×640 |
| 星途羅盤 | `compass.webp` | `10_星途羅盤_V1.png` | 1254×1254 | 520×640 |
| 星夜月燈（8 號） | `moon-lamp.webp` | `14_星夜月燈_8號_單件_V1.png` | 1254×1254 | 483×640 |
| 月舟燈（9 號，保留淡光暈） | `moon-boat-lamp.webp` | `15_月舟燈_9號_單件_V1.png` | 1254×1254 | 573×640 |
| 森林青綠貝雷帽 | `green-beret.webp` | `05_森林青綠貝雷帽_V2_待修邊.png` | 1536×1024 | 640×408 |
| 酒紅貝雷帽 | `wine-beret.webp` | `06_酒紅貝雷帽_V2_待修邊.png` | 1536×1024 | 640×404 |
| 暖橘圍巾（單件） | `scarf.webp` | `11_暖橘圍巾_V1.png` | 1254×1254 | 568×640 |
| 暖橘圍巾（穿在狐狸上） | `fox-scarf.webp` | `穿戴與陳列預覽/04_暖橘圍巾_狐狸穿戴示意_V1.png` | 1333×1180 | 1024×1024 |
| 旅人小背包（單件） | `backpack.webp` | `12_旅人小背包_V1.png` | 1254×1254 | 544×640 |
| 旅人小背包（穿在狐狸上） | `fox-backpack.webp` | `穿戴與陳列預覽/05_旅人小背包_狐狸穿戴示意_V1.png` | 1333×1180 | 1024×1024 |
| 紫色地毯 | `rug-purple.webp` | `rug-purple.png` | 1024×1024 | 922×384 |
| 深藍地毯 | `rug-navy.webp` | `rug-navy.png` | 1024×1024 | 922×384 |
| 星夜小屋背景 | `room-starry.webp` | `room-starry-empty.png` | 1585×992 | 1585×992 |

- 狐狸穿戴圖和 `fox-base.webp` 用同一個裁切框（x 137、y 41、1067×1067），可直接替換。
- 帽子疊在狐狸圖上（相對正方形狐狸框）：
  - 青綠帽：left 37.0%、top 12.0%、width 39.9%
  - 酒紅帽：left 35.3%、top 9.8%、width 41.9%
- 已看圖確認：15 張在深色底上的樣子、兩頂帽子疊在圍巾與背包狐狸上。尚未在網站畫面中驗證。

## 2026-12-07 16 件收藏接上小屋顯示

收藏 id 由整合窗口提供。`foxRoom()` 只看 id，不看資料裡的 `slot`。

| id | 圖檔（`img/journey/`） | 小屋位置 |
|---|---|---|
| `observation-plant`、`star-lamp` | 沿用 | 櫃子第 1 層左、右 |
| `starnight-lamp`、`moonboat-lamp` | `moon-lamp`、`moon-boat-lamp` | 第 2 層左、右 |
| `sand-hourglass`、`forest-star-mug` | `hourglass`、`forest-mug` | 第 3 層左、右（杯子高度 13.7%） |
| `star-notebook`、`star-compass` | `star-notebook`、`compass` | 第 4 層左、右 |
| `blue-cape`、`orange-scarf`、`traveler-pack` | `fox-cape`、`fox-scarf`、`fox-backpack` | 狐狸本體，一次一件 |
| `forest-beret`、`wine-beret` | `green-beret`、`wine-beret` | 疊在狐狸上 |
| `rug-purple`、`rug-navy` | 同名 | left 18.9%、top 74.5%、width 68.9%、height 25% |
| `bg-starnight-house` | `room-starry` | 取代背景 |

- 同一類同時有兩件「使用中」時，只顯示收藏清單中排在前面的一件；互斥規則要由整合窗口處理。
- 收藏卡：新飾品圖用 `.jl-sprite.item`，四邊留 7%。
- 檢查方式：整合分支還沒有新飾品，所以在內建瀏覽器用臨時資料呼叫 `myResultsView()`（桌面 1280×900、手機 375×812），另確認真實的空小屋畫面。25 項測試通過。
- 未驗證：用真正的扭蛋與穿脫按鈕操作新飾品、抽取彈窗、實體手機、Safari。

## 2026-12-08 狐狸避開窗戶與櫃腳（B2 版，負責人選定）

以下數值**取代**本文件前面的狐狸、陰影、地毯數值（顯示程式以整合分支版本為準）。

| 物件 | 原本 | 現在 |
|---|---|---|
| 狐狸 `.mr-room-fox` | width 47.2%、left 29.8%、bottom 5.2% | width 43.5%、left 31.4%、bottom 11% |
| 狐狸腳下陰影 `.mr-room::before` | left 37.8%、width 35.9%、bottom 4.4% | left 38.8%、width 33%、bottom 10.2% |
| 地毯 `.mr-room-rug` | left 27.4%、width 52%、bottom 0 | left 31.8%、width 50%、bottom 1% |

- 地毯改到陰影下層，有地毯時也保留腳下陰影。
- 沒有地毯時，狐狸同樣使用新位置與大小。
- 檢查過：內建瀏覽器桌面寬 928px（有地毯、空小屋）、手機寬 301px（滿櫃）。38 項測試通過。實體手機與 Safari 未驗證。

## 2026-12-08 收藏圖置中、開心狐狸圖

- 收藏卡：圖框改為四邊留 7%、圖片完整置中（原本偏上，部分頂端或底部被裁掉）。
- 扭蛋小圓圈與抽獎彈窗：帽子、地毯、陶杯、星夜小屋改為置中（原本貼底）。櫃子裡仍貼齊層板。
- 新增 `img/journey/fox-happy.webp`（640×640，約 47 KB），來源 `飾品圖片/狐狸表情/02_睜眼閃亮期待_無披風_V1.png`（1254×1254）；清除透明度低於 6 的雜點後縮小。

## 給整合窗口：抽獎結果視窗新版（負責人 2026-12-08 定案）

要改的是 `pages/journey.js` 的 `resultModal()` 與 `css/journey.css` 的 `.jr-prize` 樣式，美術窗口沒有改這兩個檔。
定案內容：窄版型（430px）；「收藏」與 × 在上排，「抽到『飾品名』」置中，名字用彩虹流動字；拿掉擺放說明、圓形光暈與重複的名稱；
開心狐狸在左下、飾品在右上（視線對到飾品）；金色按鈕取代「關閉視窗」。

下面的 diff 已在副本上實測：38 項測試通過、實際抽取一次、桌面 960px 與手機 375px、按鈕會關閉視窗。減少動態效果的設定與 Safari 未驗證。

```diff
--- a/pages/journey.js
+++ b/pages/journey.js
@@ -74,9 +74,9 @@
 
 function resultModal(collectibleId) {
   const c = COLLECTIBLES[collectibleId];
-  modal(`抽到「${c.name}」`, tag("收藏", "gold", "sparkles"), c.slot === "fox" ? "已讓狐狸穿上。" : "已擺放到狐狸的小屋。",
-    `<div class="jr-prize" data-collectible="${c.id}"><span class="jr-prize-halo" aria-hidden="true">${art(c.id)}</span><strong>${c.name}</strong></div>
-     <div class="actions">${button("journey-see-room", "到我的小屋看新飾品", "gold", { glyph: "home" })}</div>`);
+  modal(`抽到『<span class="jr-prize-name">${c.name}</span>』`, tag("收藏", "gold", "sparkles"), "",
+    `<div class="jr-prize" data-collectible="${c.id}"><img class="jr-prize-fox" src="img/journey/fox-happy.webp" alt="" width="640" height="640"><span class="jr-prize-item" aria-hidden="true">${art(c.id)}</span></div>
+     <div class="actions jr-prize-actions">${button("journey-see-room", "到我的小屋看新飾品", "gold", { glyph: "home" })}</div>`);
 }
 
 function skillModal(id) {
--- a/css/journey.css
+++ b/css/journey.css
@@ -63,10 +63,7 @@
 .jl-draft, .jr-draft { white-space: pre-wrap; }
 
 /* 抽取結果 */
-.jr-prize { display: grid; justify-items: center; gap: 8px; padding: 18px; }
 /* 抽到的收藏：用和「我的收藏」同一份實物圖（art()），換新飾品不用另外維護這裡 */
-.jr-prize-halo { width: 150px; height: 150px; border-radius: 50%; display: grid; place-items: center; background: radial-gradient(circle at 50% 40%, #fff2a655, #ffc85722 60%, transparent 72%); box-shadow: 0 0 36px #ffc85744; }
-.jr-prize-halo .jl-sprite { width: 128px; }
 
 /* 培訓端（淺色） */
 .tr-totals { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
@@ -248,3 +245,21 @@
 .wb-saved-head { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 6px; }
 .wb-saved-head h1 { margin: 0; font-size: 28px; }
 .wb-table td.wb-url { word-break: break-all; font-family: ui-monospace, monospace; font-size: 12px; min-width: 260px; }
+
+/* 抽獎結果視窗：窄版型；狐狸左下抬頭看右上的飾品；只留「到我的小屋」與右上角 × */
+dialog:has(.jr-prize) { width: min(430px, calc(100vw - 32px)); max-width: 430px; }
+dialog:has(.jr-prize) .modal-head { display: grid; grid-template-columns: 1fr auto; align-items: center; row-gap: 12px; }
+dialog:has(.jr-prize) .modal-head > div { display: contents; }
+dialog:has(.jr-prize) .modal-head .tag { grid-column: 1; grid-row: 1; justify-self: start; margin: 0; }
+dialog:has(.jr-prize) .modal-head .close { grid-column: 2; grid-row: 1; }
+dialog:has(.jr-prize) #dialog-title { grid-column: 1 / -1; grid-row: 2; margin: 0; text-align: center; font-size: 24px; text-shadow: none; }
+.jr-prize-name { background-image: var(--text-aurora); background-size: 300% 100%; -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-fill-color: transparent; animation: text-flow 8s linear infinite; }
+@media (prefers-reduced-motion: reduce) { .jr-prize-name { animation: none; } }
+.jr-prize { position: relative; width: 100%; aspect-ratio: 547 / 370; }
+.jr-prize-fox { position: absolute; left: 1%; bottom: 0; width: 53%; height: auto; }
+.jr-prize-item { position: absolute; right: 5%; top: 5%; width: 39%; aspect-ratio: 1; display: grid; place-items: center; }
+.jr-prize-item .jl-sprite { width: 96%; }
+.jr-prize-item .jl-sprite.item img { object-position: center; }
+dialog:has(.jr-prize) .jr-prize-actions { margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--glass-line, #4d3b60); }
+dialog:has(.jr-prize) .jr-prize-actions .btn { width: 100%; justify-content: center; min-height: 52px; font-size: 17px; }
+dialog:has(.jr-prize) .modal-footer { display: none; }
```

## 2026-12-08 新增 11 個成就徽章圖（尚未接上畫面）

- 來源：`飾品圖片/成就徽章/badge-sprite-sheet-11.png`（彩色）、`badge-sprite-sheet-11-locked.png`（未解鎖），皆為 2048×1536、白底、4 欄 3 列。
- 處理：用彩色版算出去背範圍，兩版共用；邊緣 2px 做柔邊並扣掉白色，透明度低於 6 清除。不縮放，依圖案置中裁成 512×512 透明 PNG，放在 `img/badges/`。
- 檢查過：深色底目視。尚未放進網站畫面測試。
- 檔名依圖案取名，**不是徽章 id**，名稱與達成條件尚未確定。

| 檔名（另有 `-locked`） | 圖案 |
|---|---|
| `badge-chat-heart.png` | 愛心對話框 |
| `badge-post-pencil.png` | 圖片貼文與鉛筆 |
| `badge-chart-search.png` | 長條圖與搜尋列 |
| `badge-balance-scale.png` | 天秤 |
| `badge-star-network.png` | 六角星與六個六角形 |
| `badge-summit-flag.png` | 山頂旗子 |
| `badge-loop-arrow.png` | 循環箭頭 |
| `badge-open-capsule.png` | 打開的扭蛋 |
| `badge-shelf.png` | 收藏櫃 |
| `badge-crown.png` | 皇冠 |
| `badge-step-card.png` | 三個圓點步驟卡 |

給整合窗口：`journey.js` 的 `BADGES` 目前只有 4 個。要用這些圖需新增規則，圖檔可依 id 改名為 `badge-<id>.png` / `badge-<id>-locked.png`。名稱與條件請先和負責人確認。

抽獎結果視窗的狐狸：負責人 2026-12-08 決定維持現有的 `fox-happy.webp`，不換。

## 2026-12-08 披風彩蛋

- 條件：小屋裡的狐狸穿著藍色披風時，點一下狐狸 → 開心眼 1 秒並輕輕跳一下。其他穿戴不觸發。
- 圖：`img/journey/fox-cape-happy.webp`，來源 `飾品圖片/狐狸表情/03_原圖局部編修_閃亮期待_V1.png`（1333×1180），裁切框與 `fox-cape.webp` 相同（x 137、y 41、1067×1067）→ 1024×1024。
- 程式：`pages/my-results.js` 的 `foxRoom()`，另在模組層加一個點擊監聽（超出原分工的 `foxRoom()`／`art()`，負責人 2026-12-08 同意）；樣式在 `css/my-results.css`。
- 系統設定「減少動態效果」時只換表情、不跳。純裝飾，只支援滑鼠與觸控，不支援鍵盤。
- 檢查過：內建瀏覽器桌面實際點擊（開心眼 1001 毫秒後恢復）、未穿披風不觸發、38 項測試通過。手機實機、Safari、減少動態效果未驗證。

## 給整合窗口：抽獎視窗「再抽下一顆」按鈕（負責人 2026-12-08 定案 A1）

- 還有抽取資格時：金色「再抽下一顆（還剩 N 顆）」在上，亮紫色「到狐狸小屋看新飾品」在下。
- 沒有剩餘資格時：維持原本只有一顆金色按鈕。
- 按鈕帶指定的資格 id，連點不會多扣。
- 已在 main（b6691b3）的副本驗證：38 項測試通過、連點兩下只扣 1 次、最後一顆只剩單一按鈕、看小屋按鈕會關閉視窗（內建瀏覽器 460 寬）。桌面寬度、手機實機、Safari 未驗證。
- 套用方式：把下面的 diff 套到 `pages/journey.js` 與 `css/journey.css`。

```diff
diff --git a/css/journey.css b/css/journey.css
index 04dcb2c..c955204 100644
--- a/css/journey.css
+++ b/css/journey.css
@@ -264,5 +264,7 @@ dialog:has(.jr-prize) #dialog-title { grid-column: 1 / -1; grid-row: 2; margin:
 dialog:has(.jr-prize) .jr-prize-actions { margin-top: 20px; padding-top: 14px; border-top: 1px solid var(--glass-line, #4d3b60); }
 dialog:has(.jr-prize) .jr-prize-actions .btn { width: 100%; justify-content: center; min-height: 52px; font-size: 17px; }
 dialog:has(.jr-prize) .modal-footer { display: none; }
+dialog:has(.jr-prize) .jr-prize-actions { display: grid; gap: 12px; }
+dialog:has(.jr-prize) .jr-prize-actions .btn.jr-prize-room { background: linear-gradient(#8461da, #6a49bd); color: #fff; border-color: transparent; box-shadow: 0 4px 0 #46308a; }
 .cd-row .cd-main { flex: 1 1 220px; display: grid; gap: 2px; } .cd-row .cd-main p { margin: 0; font-size: 13px; }
 .card-page > header h1 { font-size: clamp(24px, 2.4vw, 30px); margin: 0; }
diff --git a/pages/journey.js b/pages/journey.js
index 26be0c7..95592ae 100644
--- a/pages/journey.js
+++ b/pages/journey.js
@@ -70,9 +70,11 @@ function workModal(id) {
 
 function resultModal(collectibleId) {
   const c = COLLECTIBLES[collectibleId];
+  // 還有抽取資格時，多一顆「再抽下一顆」；帶著指定的資格 id，連點不會多扣
+  const rest = state.journey.eligibilities.filter(e => !e.usedAt);
   modal(`抽到『<span class="jr-prize-name">${c.name}</span>』`, tag("收藏", "gold", "sparkles"), "",
     `<div class="jr-prize" data-collectible="${c.id}"><img class="jr-prize-fox" src="img/journey/fox-happy.webp" alt="" width="640" height="640"><span class="jr-prize-item" aria-hidden="true">${art(c.id)}</span></div>
-     <div class="actions jr-prize-actions">${button("journey-see-room", "到狐狸小屋看新飾品", "gold", { glyph: "home" })}</div>`);
+     <div class="actions jr-prize-actions">${rest.length ? button("journey-draw", `再抽下一顆（還剩 ${rest.length} 顆）`, "gold", { id: rest[0].id }) + button("journey-see-room", "到狐狸小屋看新飾品", "secondary jr-prize-room", { glyph: "home" }) : button("journey-see-room", "到狐狸小屋看新飾品", "gold", { glyph: "home" })}</div>`);
 }
 
 function skillModal(id) {
```

## 給整合窗口：狐狸小屋「下方換裝列」（負責人 2026-12-08 定案 A）

- 問題：換穿戴要捲到很下面按按鈕，再捲回來看小屋，無法比較。
- 做法：小屋下面加一排小圖（穿戴／擺設／地毯／背景），點一下就穿上或收起；只列出已取得的收藏。小屋依視窗高度縮放，扭蛋區移到下方（寬度 701px 以上改單欄）。下方「我的收藏」清單保留。
- 只動 `pages/my-results.js`、`css/my-results.css`，沿用現有的 `journey-equip` 動作，不用改規則。
- 已在 main（b04545a）的副本驗證：38 項測試通過；1200×720 點圍巾與地毯會立即更新、捲動位置不變、分頁保留；375×812 無水平捲動。
- 未驗證：手機實機、Safari、鍵盤操作（點擊後畫面重畫，焦點不會留在原按鈕，和現有收藏按鈕相同）。
- 套用方式：套用下面的 diff。

```diff
diff --git a/css/my-results.css b/css/my-results.css
index 5f5087b..c48b718 100644
--- a/css/my-results.css
+++ b/css/my-results.css
@@ -244,7 +244,7 @@
 /* 狐狸小屋頁：寬螢幕也維持單欄（小屋在上，扭蛋在下） */
 .mr-house-link { margin: -2px 0 10px; }
 .mr-house-link .btn { padding-left: 0; }
-@media (min-width: 1500px) {
+@media (min-width: 701px) {
   .fox-house .mr-home { grid-template-columns: 1fr; }
   .fox-house .mr-milestone { display: grid; grid-template-columns: minmax(170px, 210px) minmax(0, 1fr); column-gap: 28px; row-gap: 8px; text-align: center; justify-items: stretch; align-content: center; }
   .fox-house .mr-milestone > .mr-machine { grid-column: 1; grid-row: 1 / span 5; align-self: center; justify-self: center; width: 100%; }
@@ -255,3 +255,17 @@
 .mr-work.is-new { outline: 2px solid var(--gold, #f2b544); outline-offset: 2px; border-radius: 12px; }
 .mr-work-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
 .mr-top.solo { grid-template-columns: 1fr; }
+
+/* 狐狸小屋換裝列：小屋依視窗高度縮放，讓小屋和飾品同時看得到 */
+.fox-house .mr-home-room { width: 100%; max-width: clamp(340px, calc((100vh - 300px) * 1.5), 680px); margin-inline: auto; min-width: 0; }
+.mr-dress { margin-top: 12px; }
+.mr-dress-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 10px; }
+.mr-dress-tabs button { min-height: 44px; padding: 0 18px; border-radius: 99px; border: 1px solid #d6cde4; background: #fff; color: var(--jl-purple); font: inherit; font-weight: 700; font-size: 14px; cursor: pointer; }
+.mr-dress-tabs button[aria-pressed="true"] { background: var(--jl-purple); border-color: var(--jl-purple); color: #fff; }
+.mr-dress-list { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 8px; }
+.mr-dress-item { position: relative; display: block; width: 100%; height: 100%; padding: 4px 4px 6px; border-radius: 12px; border: 3px solid transparent; box-shadow: 0 0 0 1px #ddd5e8 inset; background: #fff; font: inherit; cursor: pointer; }
+.mr-dress-item .mr-item-art { display: block; aspect-ratio: 1.15; }
+.mr-dress-name { display: block; margin-top: 4px; font-size: 12px; line-height: 1.3; color: var(--ink); }
+.mr-dress-item[aria-pressed="true"] { border-color: #6a49bd; box-shadow: none; }
+.mr-dress-item[aria-pressed="true"]::after { content: "✓"; position: absolute; top: 4px; right: 4px; width: 20px; height: 20px; border-radius: 50%; background: #6a49bd; color: #fff; font-size: 12px; line-height: 20px; text-align: center; }
+
diff --git a/pages/my-results.js b/pages/my-results.js
index abf3a44..6ba8680 100644
--- a/pages/my-results.js
+++ b/pages/my-results.js
@@ -8,6 +8,17 @@ const FILTERS = [["all", "全部"], ["room", "小屋擺設"], ["fox", "狐狸穿
 const SLOT_NAMES = { room: "小屋擺設", fox: "狐狸穿戴", rug: "地毯", bg: "特殊背景" };
 // 已經有圖的收藏；其餘還在美術窗口製作，先顯示「圖片製作中」，也不放進小屋
 let filter = "all";
+// 換裝列：貼在小屋下面，點小圖就穿上／收起，不用往下捲。分頁狀態在重畫時保留
+const DRESS_TABS = [["fox", "穿戴"], ["room", "擺設"], ["rug", "地毯"], ["bg", "背景"]];
+let dressTab = "fox";
+document.addEventListener("click", event => {
+  const tab = event.target.closest?.("[data-dress-tab]");
+  if (!tab) return;
+  dressTab = tab.dataset.dressTab;
+  const bar = tab.closest(".mr-dress");
+  for (const t of bar.querySelectorAll("[data-dress-tab]")) t.setAttribute("aria-pressed", String(t === tab));
+  for (const list of bar.querySelectorAll("[data-dress-list]")) list.hidden = list.dataset.dressList !== dressTab;
+});
 let treeOpen = false; // 「其餘技能」展開狀態，重畫畫面時保留
 document.addEventListener("toggle", e => { if (e.target.matches?.(".mr-tree-more")) treeOpen = e.target.open; }, true);
 const TREE_SHOWN = 6; // 成果樹最多直接顯示幾個（進行中、已點亮優先），其餘收合
@@ -154,8 +165,12 @@ function parts(vm) {
       ${works}
     </section>
 `;
+  const dress = `<div class="mr-dress">
+        <div class="mr-dress-tabs" role="group" aria-label="換裝分類">${DRESS_TABS.map(([k, name]) => `<button type="button" data-dress-tab="${k}" aria-pressed="${dressTab === k}">${name}</button>`).join("")}</div>
+        ${DRESS_TABS.map(([k, name]) => { const own = collection.items.filter(i => i.slot === k && i.owned); return `<div data-dress-list="${k}"${dressTab === k ? "" : " hidden"}>${own.length ? `<ul class="mr-dress-list">${own.map(i => `<li><button type="button" class="mr-dress-item" data-action="journey-equip" data-id="${escape(i.id)}" aria-pressed="${Boolean(i.equipped)}"><span class="mr-item-art">${art(i.id)}</span><span class="mr-dress-name">${escape(i.name)}</span></button></li>`).join("")}</ul>` : `<p class="jl-muted">還沒有${name}類的收藏。</p>`}</div>`; }).join("")}
+      </div>`;
   const home = `    <section class="jl-panel mr-home" aria-labelledby="mr-house-title"><div class="mr-home-room"><div class="jl-section-title"><h2 id="mr-house-title">目前的小屋</h2><span class="jl-pill">已使用 ${equipped.length} 件</span></div>
-      ${foxRoom(tree.decorations)}<p class="mr-room-note">${roomNote}</p></div>
+      ${foxRoom(tree.decorations)}${dress}<p class="mr-room-note">${roomNote}</p></div>
       <div class="mr-milestone"><img class="mr-machine" src="gacha-machine.webp" alt="" width="900" height="900"><h3>里程碑扭蛋</h3><p class="mr-ms-status" data-eligible="${draw ? "1" : "0"}">${status}</p>
         <ol class="mr-slots" aria-label="扭蛋進度：每 15 分鐘抽 1 顆，共 12 顆">${milestone.slots.map(slotCard).join("")}</ol>
         <p class="mr-ms-meta">累計 ${milestone.totalMinutes}／${milestone.maxMinutes} 分鐘・已取得 ${progress.collection.owned}／${progress.collection.total} 件收藏<br>每 15 分鐘抽 1 顆，12 顆全抽到就集滿；另有 4 件在完成技能時直接解鎖。</p>${mAction}</div>
```

### 換裝列調整：小屋放回原本大小（負責人指示）

- 原因：小屋縮小後（最寬 680px），和下方扭蛋框不同寬，整頁看起來不一致。
- 改法：`css/my-results.css` 拿掉 `.fox-house .mr-home-room` 的 `max-width`／`margin-inline`／`width`，只留 `min-width: 0`。換裝列本身不變。已直接改在本分支。
- 實測（1512×812）：小屋 1148×765，和扭蛋框同寬；沒有橫向捲動。測試 41 項通過。
- 取捨：這個視窗高度下，小屋和飾品卡無法同時完整入鏡；往下捲到換裝列時，仍看得到小屋下半部與狐狸。

### 需求清單（給整合窗口）：示範資料確認視窗

負責人回報：
1. 標題「載入示範資料？」在狐狸小屋等頁面是白字，看不到。
2. 「確定載入」應該在左邊（「取消」在右邊）。

原因：`student-home.css` 與深色主題的規則優先度較高，蓋掉了 `theme.css` 裡這個視窗自己的配色。

改法（`pages/journey.js` 換按鈕順序；`css/theme.css` 提高優先度，恢復原本設計的青綠色確定鈕、米色取消鈕）。已在 main 的暫存副本試過：學員首頁與狐狸小屋顯示一致，測試 42 項通過。

```diff
diff --git a/css/theme.css b/css/theme.css
index ba80a54..06a481f 100644
--- a/css/theme.css
+++ b/css/theme.css
@@ -321,6 +321,12 @@ dialog[data-variant="preset-guide"] .btn.primary { background: var(--guide-teal)
 dialog[data-variant="preset-guide"] :is(.close, .btn):focus-visible { outline: 2px solid #006264; outline-offset: 2px; }
 dialog[data-variant="preset-guide"] :is(.close, .btn.secondary):hover { background: #ebe0d1; }
 dialog[data-variant="preset-guide"] .btn.primary:hover { background: #004b4d; }
+/* 其他頁面的深色／白色規則會蓋掉本視窗配色，這裡提高優先度 */
+html body dialog[data-variant="preset-guide"] .modal-head h2 { color: var(--guide-ink); text-shadow: none; }
+html body dialog[data-variant="preset-guide"] .preset-guide-actions .btn.primary { background: var(--guide-teal); color: #fff; border-color: var(--guide-teal); }
+html body dialog[data-variant="preset-guide"] .preset-guide-actions .btn.primary:hover { background: #004b4d; }
+html body dialog[data-variant="preset-guide"] .preset-guide-actions .btn.secondary { background: #f5ebde; color: var(--guide-ink); border-color: #d4c2ab; }
+html body dialog[data-variant="preset-guide"] .preset-guide-actions .btn.secondary:hover { background: #ebe0d1; }
 @media (max-width: 430px) {
   dialog[data-variant="preset-guide"] .modal { grid-template-columns: 54px minmax(0, 1fr); gap: 12px; }
   dialog[data-variant="preset-guide"] .modal-head { grid-column: 1 / -1; }
diff --git a/pages/journey.js b/pages/journey.js
index aa933bc..69e4f40 100644
--- a/pages/journey.js
+++ b/pages/journey.js
@@ -208,7 +208,7 @@ function confirmPreset(name) {
        <strong>${clearing ? "將清除這台裝置的示範進度" : "將取代這台裝置的示範進度"}</strong>
        <p>目前已點亮 ${done.length}／${TRACK.units.length} 項技能、${submissions.length} 份作品、${collection.length} 件收藏。</p>
      </div>
-     <div class="actions preset-guide-actions">${button("close", "取消", "secondary")}${button("journey-preset-confirm", clearing ? "確認清除" : "確定載入", "primary", { id: name })}</div>`,
+     <div class="actions preset-guide-actions">${button("journey-preset-confirm", clearing ? "確認清除" : "確定載入", "primary", { id: name })}${button("close", "取消", "secondary")}</div>`,
     { variant: "preset-guide", showCloseFooter: false, descriptionId: "preset-guide-warning" });
 }
 async function applyPreset(name) {
```
