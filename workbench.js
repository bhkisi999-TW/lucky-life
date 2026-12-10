// AI 實戰工作台的規則模擬（純函式，可在 node 直接測試）。
// 這裡的「AI」是寫死的規則，不是即時模型；畫面上必須標示。數字與網址取自培訓單位試算表的素材（M04、M05）。
import { WB_OPTIONS, WB_UTM, WB_FEEDBACK, WB_COPY, WB_INTENT, WB_AB } from "./data/training-tasks.js";

const NOW = "11-23 至 11-29", PREV = "11-16 至 11-22";
export const WB_PERIOD = NOW;

// ---- M05：廣告數據
const ADS = [
  { id: "D01", period: NOW, channel: "搜尋", imp: 10000, click: 500, cost: 5000, conv: 25 },
  { id: "D02", period: NOW, channel: "社群", imp: 20000, click: 400, cost: 4000, conv: 10 },
  { id: "D03", period: PREV, channel: "搜尋", imp: 10000, click: 400, cost: 4400, conv: 22 },
  { id: "D04", period: PREV, channel: "社群", imp: 20000, click: 500, cost: 3500, conv: 14 },
];
const ctr = (c, i) => (c / i * 100).toFixed(2);
const sum = (rows, k) => rows.reduce((t, r) => t + r[k], 0);


// ---- M01：顧客回饋。固定分類、每個 ID 只計一次；錯誤輸出只有一個次數被數錯
const FB_THEMES = [["配送進度", ["R01", "R03", "R05"]], ["商品資訊", ["R02", "R06", "R07"]], ["客服回覆", ["R04", "R08"]]];
const fbIds = (ids, minutes) => ids.filter(id => minutes === 30 || Number(id.slice(1)) <= 4);
const SIM_M01 = {
  table(minutes, fault, f) {
    const swap = String(f?.format || "").startsWith("次數在前");
    const rows = FB_THEMES.map(([name, all]) => {
      const ids = fbIds(all, minutes);
      const wrong = fault && ((minutes === 15 && name === "配送進度") || (minutes === 30 && name === "商品資訊"));
      const count = String(ids.length + (wrong ? 1 : 0));
      return swap ? [count, name, ids.join("、")] : [name, ids.join("、"), count];
    });
    return { head: swap ? ["出現次數", "主題", "證據 ID"] : ["主題", "證據 ID", "出現次數"], rows };
  },
  prompt(minutes, f, fixed) {
    const focus = f.focus || (minutes === 30 ? WB_FEEDBACK.focus[2] : WB_FEEDBACK.focus[0]), format = f.format || WB_FEEDBACK.format[0];
    const ids = minutes === 30 ? "R01、R02、R03、R04、R05、R06、R07、R08" : "R01、R02、R03、R04", last = minutes === 30 ? "R08" : "R04";
    return `你是行銷回饋整理助手。以下資料都是模擬資料。

本次目標：${focus}
輸出格式：${format}

只使用素材 ${ids}，期間為 11-23 至 11-29。

請依以下規則處理：
一、原文包含「配送進度」歸為配送進度；包含「商品頁」歸為商品資訊；包含「客服回覆」歸為客服回覆。
二、每個回饋 ID 只計一次；出現次數是該主題下不重複的 ID 數量。
三、列出全部主題，主題順序固定為配送進度、商品資訊、客服回覆；各主題的證據 ID 由小到大排列。
四、依指定格式輸出表格，並附一句包含期間或資料 ID 的觀察。${minutes === 30 ? "\n五、另列一個「待查問題」，用問句表達需要進一步查證的事項，不把問題寫成已確認的原因。" : ""}
${minutes === 30 ? "六" : "五"}、不要補寫素材沒有的資訊，不要推論原因，不要把回饋則數當成全體顧客比例。${fixed ? `\n\n驗算規則：逐一回查 R01 至 ${last} 的原文，重新分類並清點各主題的不重複 ID；每個 ID 只計一次，各主題次數加總須等於本版使用的回饋總則數。` : ""}`;
  },
  observation(minutes, f, fixed) {
    if (!fixed) return "觀察：表格已產生。請回到原文逐筆核對 ID，不要直接採用 AI 數的次數。";
    return minutes === 30
      ? "在 R01 至 R08 中，配送進度與商品資訊各出現 3 次（R01、R03、R05；R02、R06、R07），客服回覆出現 2 次（R04、R08）。待查問題：針對 R02、R06、R07，商品頁目前是否已提供尺寸、材質與清潔方式，且顧客容易找到？"
      : "在 R01 至 R04 中，配送進度出現 2 次（R01、R03），商品資訊與客服回覆各出現 1 次（R02、R04）。";
  },
  questions(minutes) {
    return minutes === 30
      ? [{ key: "vproduct", text: "回查 R01 至 R08，依「每個 ID 只計一次」的規則，「商品資訊」正確的出現次數是多少？", options: WB_FEEDBACK.vproduct, correct: "3 次",
          ok: "答對了！R02、R06、R07 都符合「商品資訊」，所以是 1＋1＋1＝3 次。全部主題合計為 3＋3＋2＝8 則，與原始素材總則數一致。請按「加入驗算規則並重新執行」。", bad: "請找出原文包含「商品頁」的回饋，逐一記下 ID 再計數；不同的商品資訊問題仍歸在同一主題。" }]
      : [{ key: "vcount", text: "回查 R01 至 R04，依「每個 ID 只計一次」的規則，「配送進度」正確的出現次數是多少？", options: WB_FEEDBACK.vcount, correct: "2 次",
          ok: "答對了！R01、R03 符合「配送進度」，所以是 1＋1＝2 次。請按「加入驗算規則並重新執行」，讓模擬 AI 修正表格。", bad: "請回到指定素材，找出原文包含「配送進度」的回饋，再清點不同的 ID；不要直接採用 AI 表格上的次數。" }];
  },
  fixLabel: "加入驗算規則並重新執行",
  fixedNote: minutes => minutes === 30 ? "已重新計算，商品資訊的出現次數現在是 3。" : "已重新計算，配送進度的出現次數現在是 2。",
  meta(minutes) {
    const m30 = minutes === 30;
    return { skill: m30 ? "顧客回饋洞察與完整性查核" : "顧客回饋分類與次數查核", runLabel: "執行回饋分類（模擬 AI）",
      situation: [m30 ? "這週的完整顧客回饋" : "這週的顧客回饋", "主管要整理某品牌 A 的顧客回饋，希望知道哪些問題反覆出現，並能回到原始留言查證。請先確認你的工作目標。"],
      focusTitle: "分析目標", formatTitle: "輸出格式",
      pain: m30 ? ["整理回饋", "統計次數", "提出待查問題"] : ["整理回饋", "統計次數", "回查證據"],
      focus: m30 ? [WB_FEEDBACK.focus[2], WB_FEEDBACK.focus[3]] : [WB_FEEDBACK.focus[0], WB_FEEDBACK.focus[1]], format: WB_FEEDBACK.format,
      rule: "固定人工查核：回查原文、確認分類，並逐一清點各主題的不重複 ID。",
      check: "回查原文，並逐一清點各主題的不重複 ID", runTitle: "在平台內執行與驗證", runIntro: "按下執行，不需要開其他 AI 網站。第一次執行故意留了一個錯，請你回到原文逐筆核對。" };
  },
  coach: [
    "先想清楚你要幫主管整理什麼，再確認這次用了哪些回饋。",
    "把分類方式、計數規則和輸出格式說清楚，讓結果方便查核。",
    "表格寫得整齊也可能數錯，請回到原文，逐一對照 ID。",
    "把查核規則一起存起來，下次換資料時也記得重新驗算。",
  ],
};

// ---- M02：品牌文案。第一次輸出只有一處違規（15：P01 的驚嘆號；30：P03 的結尾行動句）
const CP = {
  P01: ["想整理隨身物品嗎", "商品 A 是布面收納袋，可摺疊收起。"],
  P02: ["想整理桌面嗎", "商品 B 是桌面收納盤，可放置文具。"],
  P03: ["想了解杯墊的清潔方式嗎", "商品 C 是杯墊組，可用清水擦拭。"],
  P04: ["想利用門後空間嗎", "商品 D 是掛式收納袋，可掛在門後。"],
};
const CTA = "查看商品資訊。";
const SIM_M02 = {
  table(minutes, fault, f) {
    const swap = String(f?.format || "").startsWith("文案在前");
    const rows = Object.entries(CP).slice(0, minutes === 30 ? 4 : 2).map(([id, [q, body]]) => {
      const mark = fault && minutes === 15 && id === "P01" ? "！" : "？";
      const cta = fault && minutes === 30 && id === "P03" ? "立即購買。" : CTA;
      const text = `${q}${mark}${body}${cta}`;
      return swap ? [text, id] : [id, text];
    });
    return { head: swap ? ["改寫文案", "ID"] : ["ID", "改寫文案"], rows };
  },
  prompt(minutes, f, fixed) {
    const focus = f.focus || WB_COPY.focus[0], format = f.format || WB_COPY.format[0];
    const rows = minutes === 30 ? "P01、P02、P03、P04" : "P01、P02";
    return `你是行銷工作流程助手。以下資料都是模擬資料。
本次目標：${focus}
輸出格式：${format}
本次只使用以下指定資料列：${rows}；G01、G02、G03、G04。其他列即使列於素材庫，也不可納入本次輸出或統計。

素材庫：
某居家品牌 A｜社群改寫素材與品牌規則（模擬資料）
P01／商品 A／布面收納袋，可摺疊收起。／查看商品資訊
P02／商品 B／桌面收納盤，可放置文具。／查看商品資訊
P03／商品 C／杯墊組，可用清水擦拭。／查看商品資訊
P04／商品 D／掛式收納袋，可掛在門後。／查看商品資訊

品牌規則：
G01／只使用對應資料列已有的商品資訊，不新增價格、促銷、材質或功效。
G02／不使用全形驚嘆號「！」或半形驚嘆號「!」。
G03／每則結尾固定使用「查看商品資訊」，不可換成其他行動句；行動句後可加句號。
G04／語氣親切、平實，不使用催促、貶低或誇大功效的文字。

完整規則：
- 每個商品 ID 輸出一則文案，ID 由小到大排列，不混用不同列的商品資訊。
- G02 以逐字掃描「！」與「!」判定，兩種字元出現次數相加須為零。
- G03 只接受結尾「查看商品資訊」或「查看商品資訊。」；其他行動句均不符合。

工作要求：
依上述規則，每個商品 ID 改寫一則親切、平實的社群文案。保留原始商品特點，不新增價格、促銷、材質或功效。遵守 G01 至 G04，每則結尾使用固定行動句。ID 由小到大排列。
依選定格式輸出表格，並附一句包含資料 ID 的觀察。${fixed ? "\n驗算規則：逐列對照 G01 至 G04；掃描全形與半形驚嘆號，兩者合計須為零；檢查每則結尾是否為「查看商品資訊」或「查看商品資訊。」；發現違規只修正該處，不改其他內容。" : ""}`;
  },
  observation(minutes, f, fixed) {
    if (!fixed) return "觀察：文案已產生。請逐字對照 G01 至 G04，不要直接採用 AI 的輸出。";
    return minutes === 30 ? "P01 至 P04 修正後都保留對應商品特點，並以「查看商品資訊。」結尾。" : "P01、P02 修正後都使用素材已有的商品特點，並以「查看商品資訊。」結尾。";
  },
  questions(minutes) {
    return minutes === 30
      ? [{ key: "vcta", text: "對照 G01 至 G04，第一次輸出的 P03 違反哪條明確規則？", options: WB_COPY.vcta, correct: WB_COPY.vcta[0],
          ok: "答對了！P03 結尾是「立即購買」，符合 G03 固定行動句的次數為 0；改為「查看商品資訊。」後為 1 次。其他文案不用更動。請按「加入驗算規則並重新執行」，再核對修正表。", bad: "請把 P03 的結尾和素材指定的固定行動句逐字比較，不要用個人喜好判斷。" }]
      : [{ key: "vexcl", text: "對照 G01 至 G04，第一次輸出的 P01 違反哪條明確規則？", options: WB_COPY.vexcl, correct: WB_COPY.vexcl[1],
          ok: "答對了！P01 的全形驚嘆號 1 個＋半形驚嘆號 0 個＝1 個，超過 G02 允許的 0 個；把該處改為問號後，0＋0＝0 個。請按「加入驗算規則並重新執行」，再核對修正表。", bad: "請逐字核對 P01 的標點符號，再看資訊與結尾是否符合規則。" }];
  },
  fixLabel: "加入驗算規則並重新執行",
  fixedNote: minutes => minutes === 30 ? "已重新執行，P03 的結尾現在是「查看商品資訊。」" : "已重新執行，P01 的驚嘆號現在已改為問號。",
  meta(minutes) {
    return { skill: "品牌社群文案改寫與規則查核", runLabel: "執行文案改寫（模擬 AI）",
      situation: [minutes === 30 ? "四件商品的社群貼文" : "兩件商品的社群貼文", "主管要把某居家品牌 A 的商品說明改成社群貼文，希望語氣親切、資訊正確，而且符合品牌規則。請先確認你的工作目標。"],
      focusTitle: "改寫目標", formatTitle: "輸出格式",
      pain: WB_COPY.pain, focus: WB_COPY.focus, format: WB_COPY.format,
      rule: "固定人工查核：逐列回查商品資訊與品牌規則，確認用詞自然、資訊有依據。",
      check: "逐條對照品牌規則，找出並修正違規處", runTitle: "在平台內執行與驗證", runIntro: "按下執行，不需要開其他 AI 網站。第一次執行故意留了一個錯，請你對照品牌規則逐條找出來。" };
  },
  coach: [
    "先看清楚品牌能說什麼，以及不能改動什麼。",
    "把原始資訊、語氣和固定行動句都放進指令。",
    "先逐字對照規則，再看文案讀起來是否自然。",
    "把品牌規則一起保存，下次換商品也能接著用。",
  ],
};

// ---- M03：搜尋意圖。依 I01→I02→I03 的字詞規則逐列判定；第一次輸出只有一列分錯
export const INTENT_KW = [["K01", "保溫杯怎麼清洗"], ["K02", "玻璃杯與保溫杯比較"], ["K03", "保溫杯哪裡買"], ["K04", "保溫杯材質差異"], ["K05", "保溫杯如何除味"], ["K06", "保溫杯線上購買"]];
export const intentOf = kw => /哪裡買|購買/.test(kw) ? "交易型" : /比較|差異/.test(kw) ? "比較型" : /怎麼|如何/.test(kw) ? "資訊型" : "待人工判讀";
const INTENT_PLAN = {
  K01: ["保溫杯清洗前要確認什麼", "確認產品清潔說明；整理清洗步驟；標示需查證事項"],
  K02: ["玻璃杯與保溫杯的選擇比較", "列出使用情境；比較保溫需求與清潔需求；整理選擇條件"],
  K03: ["保溫杯購買入口與下單前確認事項", "整理可查證的購買入口；確認規格與庫存；查看配送及退換貨說明"],
  K04: ["保溫杯材質的比較方式", "列出待比較材質；整理比較欄位；查證產品資料來源"],
  K05: ["保溫杯除味前的檢查與做法", "確認產品清潔說明；整理適用做法；標示使用限制"],
  K06: ["保溫杯線上購買前的確認清單", "整理可查證的購買頁面；確認規格與費用；查看配送及退換貨說明"],
};
const SIM_M03 = {
  table(minutes, fault, f) {
    const swap = String(f?.format || "").startsWith("意圖在前");
    const wrongId = minutes === 30 ? "K03" : "K02", wrongTo = minutes === 30 ? "比較型" : "資訊型";
    const rows = INTENT_KW.slice(0, minutes === 30 ? 6 : 2).map(([id, kw]) => {
      const intent = fault && id === wrongId ? wrongTo : intentOf(kw);
      const [title, points] = INTENT_PLAN[id];
      return swap ? [intent, id, kw, title, points] : [id, kw, intent, title, points];
    });
    return { head: swap ? ["搜尋意圖", "ID", "關鍵字", "建議標題", "內容重點"] : ["ID", "關鍵字", "搜尋意圖", "建議標題", "內容重點"], rows };
  },
  prompt(minutes, f, fixed) {
    const focus = f.focus || WB_INTENT.focus[0], format = f.format || WB_INTENT.format[0];
    const rows = minutes === 30 ? "K01、K02、K03、K04、K05、K06" : "K01、K02";
    return `你是行銷工作流程助手。以下資料都是模擬資料。
本次目標：${focus}
輸出格式：${format}
本次只使用以下指定資料列：${rows}；I01、I02、I03。其他列即使列於素材庫，也不可納入本次輸出或統計。

素材庫：
搜尋關鍵字與內容簡報素材（模擬資料）
${INTENT_KW.map(([id, kw]) => `${id}／${kw}`).join("\n")}

意圖分類規則：
I01／交易型／包含「哪裡買」或「購買」，想找購買入口。
I02／比較型／不符合 I01，且包含「比較」或「差異」，想了解選項不同之處。
I03／資訊型／不符合 I01、I02，且包含「怎麼」或「如何」，想知道做法。

完整規則：
- 依 I01 → I02 → I03 的優先順序判定；符合前一條就停止，因此每個關鍵字只有一個分類。
- 依 ID 由小到大排列，每列產出意圖、建議標題與內容重點；重點只是規劃方向，不是已查證的商品知識。
- 資訊型重點放在做法；比較型重點放在比較條件；交易型重點放在購買入口與下單前確認事項。
- 不捏造搜尋量、排名、銷售或商品規格，不推論成效。

工作要求：
依上述規則，按 I01、I02、I03 的順序分類，再為每列提出建議標題及內容重點。依 ID 排列。標題與重點只是內容規劃，不得補寫未查證的商品知識、搜尋量或排名。
依選定格式輸出表格，並附一句包含資料 ID 的觀察。${fixed ? "\n驗算規則：逐列核對原始關鍵字與 I01 至 I03；先判斷交易型，再判斷比較型，最後判斷資訊型；每列只保留一個符合規則的意圖。" : ""}`;
  },
  observation(minutes, f, fixed) {
    if (!fixed) return "觀察：簡報表已產生。請逐列對照關鍵字與 I01 至 I03，不要只憑感覺。";
    return minutes === 30
      ? "K01、K05 是資訊型，K02、K04 是比較型，K03、K06 是交易型；內容重點分別對應做法、比較條件與購買前確認事項。"
      : "K01 是資訊型、K02 是比較型；內容重點分別規劃清洗做法與選擇條件。";
  },
  questions(minutes) {
    return minutes === 30
      ? [{ key: "vtrans", text: "依素材的意圖定義，K03「保溫杯哪裡買」應歸為哪一型？", options: WB_INTENT.vtrans, correct: "交易型",
          ok: "答對了！K03 的交易型觸發詞「哪裡買」命中 1 個，「購買」命中 0 個：1＋0＝1 個交易型命中，依 I01 歸為交易型，不再往後分類。請按「加入驗算規則並重新執行」，再核對修正表。", bad: "請從 I01 開始逐條比對 K03 的原始關鍵字；符合前面的規則就停止。" }]
      : [{ key: "vcomp", text: "依素材的意圖定義，K02「玻璃杯與保溫杯比較」應歸為哪一型？", options: WB_INTENT.vcomp, correct: "比較型",
          ok: "答對了！K02 的交易型觸發詞命中 0 個，比較型觸發詞「比較」命中 1 個：0＋1＝1 個有效命中，依 I02 歸為比較型。請按「加入驗算規則並重新執行」，再核對修正表。", bad: "請先排除 I01，再查看 K02 是否包含 I02 指定的字詞，不要用文章標題代替判斷。" }];
  },
  fixLabel: "加入驗算規則並重新執行",
  fixedNote: minutes => minutes === 30 ? "已重新執行，K03 的搜尋意圖現在是交易型。" : "已重新執行，K02 的搜尋意圖現在是比較型。",
  meta(minutes) {
    return { skill: "搜尋意圖分類與內容簡報", runLabel: "執行意圖分類（模擬 AI）",
      situation: [minutes === 30 ? "六個搜尋關鍵字的內容簡報" : "兩個搜尋關鍵字的內容簡報", "主管要為某生活用品品牌 A 規劃內容，希望先看懂搜尋者想解決什麼，再決定文章要回答哪些問題。請先確認你的工作目標。"],
      focusTitle: "分析目標", formatTitle: "輸出格式",
      pain: WB_INTENT.pain, focus: WB_INTENT.focus, format: WB_INTENT.format,
      rule: "固定人工查核：對照關鍵字與意圖規則，確認標題和重點能回答需求，待查證資訊有保留。",
      check: "對照 I01 至 I03，找出並修正分錯的搜尋意圖", runTitle: "在平台內執行與驗證", runIntro: "按下執行，不需要開其他 AI 網站。第一次執行故意留了一個錯，請你依意圖規則逐列核對。" };
  },
  coach: [
    "先看搜尋者想知道做法、比較選項，還是找購買入口。",
    "把意圖定義放進指令，再決定標題和內容重點。",
    "分類看起來合理也要對照規則，不要只憑感覺。",
    "把分類規則和簡報格式存起來，換關鍵字時重新判讀。",
  ],
};

// ---- M06：單變因 A/B。實際變因數＝A、B 值不同的欄位數；第一次輸出少算（15：S01；30：S02）
export const AB_DESIGNS = {
  S01: { planned: "主標題", rows: [["主標題", "認識社群貼文規劃", "練習社群貼文規劃"], ["按鈕文字", "查看課程內容", "查看練習內容"], ["按鈕顏色", "深藍", "深藍"], ["主視覺代號", "素材甲", "素材甲"], ["到達頁代號", "課程頁甲", "課程頁甲"]] },
  S02: { planned: "按鈕顏色", rows: [["主標題", "認識社群貼文規劃", "認識社群貼文規劃"], ["按鈕文字", "查看課程內容", "查看練習內容"], ["按鈕顏色", "深藍", "暖橘"], ["主視覺代號", "素材甲", "素材乙"], ["到達頁代號", "課程頁甲", "課程頁甲"]] },
};
export const abCount = id => AB_DESIGNS[id].rows.filter(r => r[1] !== r[2]).length;
const SIM_M06 = {
  table(minutes, fault, f) {
    const swap = String(f?.format || "").startsWith("數量在前");
    const rows = Object.keys(AB_DESIGNS).slice(0, minutes === 30 ? 2 : 1).map(id => {
      const wrong = fault && id === (minutes === 30 ? "S02" : "S01");
      const n = String(wrong ? 1 : abCount(id));
      return swap ? [n, id, AB_DESIGNS[id].planned] : [id, AB_DESIGNS[id].planned, n];
    });
    return { head: swap ? ["實際變因數", "設計 ID", "預定測試變因"] : ["設計 ID", "預定測試變因", "實際變因數"], rows };
  },
  prompt(minutes, f, fixed) {
    const focus = f.focus || WB_AB.focus[0], format = f.format || WB_AB.format[0];
    const lines = Object.entries(AB_DESIGNS).flatMap(([id, d]) => d.rows.map(r => `${id}／${r.join("／")}`)).join("\n");
    return `你是行銷工作流程助手。以下資料都是模擬資料。
本次目標：${focus}
輸出格式：${format}
本次只使用以下指定資料列：${minutes === 30 ? "S01、S02" : "S01"} 的全部版本差異列、預定變因列與共同設定。其他列即使列於素材庫，也不可納入本次輸出或統計。

素材庫：
某課程品牌 A｜活動頁版本差異表（模擬資料）
每列為 設計 ID／欄位／A 組／B 組
${lines}

預定測試變因與主要指標：
S01／主標題／活動頁按鈕點擊率
S02／按鈕顏色／活動頁按鈕點擊率

共同設定：兩個設計分開檢查，不互相比較；正式測試預定以訪客為單位隨機等分 A、B 組。本題沒有實際流量或測試結果。

完整規則：
- 本題限定「單變因」：每個設計的 A、B 組只能有一個欄位不同，且必須是預定測試變因。
- 以素材列出的欄位為計數單位。同一欄位不論改幾個字，都只計一個變因；不同欄位各計一個。
- A、B 文字或代號完全相同記為 0，不同記為 1；實際變因數為各欄位差異記號加總。
- 修正建議保留預定變因的 B 組值，其餘不同欄位還原為 A 組值。
- 本題無流量數據，不計算點擊率或宣稱勝出版本。

工作要求：
依上述規則，逐欄比較每個設計的 A、B 值，列出實際變因數。依設計 ID 排列，另附保留預定變因的還原建議。各設計分開檢查，不把不同設計當成兩組版本。沒有實測結果，不推論成效或勝負。
依選定格式輸出表格，並附一句包含資料 ID 的觀察。${fixed ? "\n驗算規則：重新逐欄比對 A、B 值，相同記零、不同記一，再加總；只有實際變因數等於一，且該變因就是預定變因時，才符合本題單變因要求。" : ""}`;
  },
  observation(minutes, f, fixed) {
    if (!fixed) return "觀察：查核表已產生。請逐欄比對 A、B 的實際值，不要只數「預定測試變因」。";
    return minutes === 30
      ? "S01 改動主標題與按鈕文字，S02 改動按鈕文字、顏色與主視覺；兩個原始設計都不符合本題單變因要求。還原建議：S01 保留 B 組主標題，將按鈕文字還原為「查看課程內容」；S02 保留 B 組暖橘色按鈕，將按鈕文字還原為「查看課程內容」、主視覺還原為「素材甲」。"
      : "S01 同時改動主標題與按鈕文字，原始設計不符合本題單變因要求。還原建議：S01 保留 B 組主標題，將 B 組按鈕文字還原為「查看課程內容」；還原後只剩主標題不同。";
  },
  questions(minutes) {
    return minutes === 30
      ? [{ key: "vcnt30", text: "逐欄對照 S02 的原始差異表，A、B 組實際改了幾個變因？", options: WB_AB.vcnt30, correct: "3 個",
          ok: "答對了！S02 的按鈕文字、按鈕顏色與主視覺不同：0＋1＋1＋1＋0＝3 個變因，不符合本題單變因要求。請按「加入驗算規則並重新執行」，再核對修正表。", bad: "請逐欄比較 A、B 的實際值；不要只數「預定測試變因」，也不要把同一欄改掉的字數當成變因數。" }]
      : [{ key: "vcnt15", text: "逐欄對照 S01 的原始差異表，A、B 組實際改了幾個變因？", options: WB_AB.vcnt15, correct: "2 個",
          ok: "答對了！S01 的主標題與按鈕文字不同，其餘相同：1＋1＋0＋0＋0＝2 個變因，不符合本題單變因要求。請按「加入驗算規則並重新執行」，再核對修正表。", bad: "請逐欄比較 A、B 的實際值；不要只數「預定測試變因」，也不要把同一欄改掉的字數當成變因數。" }];
  },
  fixLabel: "加入驗算規則並重新執行",
  fixedNote: minutes => minutes === 30 ? "已重新執行，S02 的實際變因數現在是 3。" : "已重新執行，S01 的實際變因數現在是 2。",
  meta(minutes) {
    return { skill: "單變因測試設計與差異查核", runLabel: "執行變因查核（模擬 AI）",
      situation: [minutes === 30 ? "兩個活動頁設計的 A/B 版本" : "一個活動頁設計的 A/B 版本", "主管想檢查活動頁的單一設計改動，但要先確認兩組版本沒有同時改動其他項目。請先確認你的工作目標。"],
      focusTitle: "分析目標", formatTitle: "輸出格式",
      pain: WB_AB.pain, focus: WB_AB.focus, format: WB_AB.format,
      rule: "固定人工查核：逐欄比對 A、B 值，確認還原後只剩預定變因；正式上線前另確認分組、埋點與測試計畫。",
      check: "逐欄比對 A、B 值，修正被少算的實際變因數", runTitle: "在平台內執行與驗證", runIntro: "按下執行，不需要開其他 AI 網站。第一次執行故意留了一個錯，請你逐欄比對原始差異表。" };
  },
  coach: [
    "先說清楚這次只想檢查哪個設計改動。",
    "把兩組版本逐欄列出，別只寫看起來差不多。",
    "一欄一欄比，再確認改動只有預定的那一項。",
    "把差異檢查和還原規則一起保存，之後換版本也能用。",
  ],
};
const SIMS = { m01: SIM_M01, m02: SIM_M02, m03: SIM_M03, m06: SIM_M06 };

// 回傳 { head, rows, note }：fault＝true 是模擬 AI 第一次的錯誤輸出，讓學員練習查核
export function wbTable(taskId, minutes, fault = false, f = {}) {
  if (SIMS[taskId]) return SIMS[taskId].table(minutes, fault, f);
  if (taskId === "m05") {
    const data = minutes === 30 ? ADS : ADS.slice(0, 2);
    const rows = data.map((x, i) => [x.id, ...(minutes === 30 ? [x.period] : []), x.channel, `${ctr(x.click, x.imp)}%`,
      (x.cost / x.conv + (fault && minutes === 15 && i === 0 ? 50 : 0)).toFixed(2)]);
    if (minutes === 30) {
      for (const [label, set] of [["本週整體", ADS.slice(0, 2)], ["前週整體", ADS.slice(2)]]) {
        const avg = (set[0].cost / set[0].conv + set[1].cost / set[1].conv) / 2; // 錯誤做法：平均各渠道 CPA
        rows.push(["合計", label === "本週整體" ? NOW : PREV, label, `${ctr(sum(set, "click"), sum(set, "imp"))}%`,
          (fault && label === "本週整體" ? avg : sum(set, "cost") / sum(set, "conv")).toFixed(2)]);
      }
    }
    return { head: ["來源", ...(minutes === 30 ? ["期間"] : []), "渠道", "CTR", "CPA（TWD）"], rows };
  }
  const list = [["C01", "IG 自然貼文", "instagram", "organic_social", "bio"], ["C02", "LINE 通知", "line", "messaging", "broadcast"], ["C03", "EDM", "newsletter", "email", "hero"]]
    .slice(0, minutes === 30 ? 3 : 1);
  return { head: ["渠道", "追蹤連結"], rows: list.map(([id, name, src, med, content], i) =>
    [`${id} ${name}`, `https://example.com/workshop?lang=zh-tw&utm_source=${fault && i === 0 ? "Instagram" : src}&utm_medium=${med}&utm_campaign=ai_workshop&utm_content=${content}`]), code: true };
}

export function wbPrompt(taskId, minutes, f, fixed = false) {
  if (SIMS[taskId]) return SIMS[taskId].prompt(minutes, f, fixed);
  if (taskId === "m05") {
    const focus = f.focus || WB_OPTIONS.focus[0], format = f.format || WB_OPTIONS.format[0];
    return `角色：行銷成效分析助理。
輸入：${minutes === 30 ? `兩期（前週 ${PREV}、本週 ${NOW}）` : `同一期間（${NOW}）`}各渠道曝光、點擊、花費、轉換數。
目標：${focus}。
計算：CTR＝點擊÷曝光×100%；CPA＝花費÷轉換（TWD）。${minutes === 30 ? "整體比率用總分子÷總分母。" : ""}
輸出：${format}，每列標示來源資料 ID 與期間。
限制：不推論因果，只描述差異；結尾提醒人工核對。${fixed ? `\n驗算規則：${minutes === 30 ? "整體 CPA 用總花費÷總轉換重算，不平均各渠道 CPA；" : "逐列用原始花費÷轉換數重算 CPA，"}與輸出不同時先修正再交付。` : ""}`;
  }
  const focus = f.focus || WB_UTM.focus[0], format = f.format || WB_UTM.format[0];
  return `角色：行銷追蹤連結助理。
輸入：基本網址 https://example.com/workshop?lang=zh-tw、活動值 ai_workshop、${minutes === 30 ? "渠道 C01 IG 自然貼文、C02 LINE 通知、C03 EDM" : "渠道 C01 IG 自然貼文"}。
目標：${focus}。
規則：保留原網址既有參數；utm_source、utm_medium、utm_campaign 各出現一次，utm_content 區分素材；值使用渠道字典，source 用小寫。
輸出：${format}，每列標示渠道 ID。
限制：只使用素材中的渠道與活動值，不自行新增；結尾提醒人工逐欄解析。${fixed ? "\n查核規則：逐列解析每個參數，和渠道字典不同時先修正再交付。" : ""}`;
}

// 模擬 AI 的觀察：附期間、渠道與資料 ID，不寫因果
export function wbObservation(taskId, minutes, f, fixed = false) {
  if (SIMS[taskId]) return SIMS[taskId].observation(minutes, f, fixed);
  if (taskId === "m04") return fixed ? "觀察：各列的參數已和渠道字典一致，原網址的 lang 仍保留。連結仍需人工逐欄解析後才能交付。" : "觀察：連結已產生。請逐欄解析，確認每個參數和渠道字典一致，不要直接採用。";
  const costFocus = (f.focus || WB_OPTIONS.focus[0]).includes("CPA");
  const now = ADS.slice(0, 2).map(x => ({ id: x.id, channel: x.channel, ctr: Number(ctr(x.click, x.imp)), cpa: x.cost / x.conv }));
  const best = [...now].sort((a, b) => costFocus ? a.cpa - b.cpa : b.ctr - a.ctr)[0];
  const lead = (f.format || "").includes("決策") ? "決策建議：下週先追蹤" : "觀察：";
  const body = `${NOW}，${best.channel}（${best.id}）的 ${costFocus ? `CPA 較低（TWD ${best.cpa.toFixed(2)}）` : `CTR 較高（${best.ctr.toFixed(2)}%）`}`;
  return `${lead}${body}${minutes === 30 ? `；與前週（${PREV}）比較時，請對照 D03、D04` : ""}。結果只描述差異，不能直接推論因果。`;
}

// 驗證步驟的題目；每題的正確答案取自試算表素材
export function wbQuestions(taskId, minutes) {
  if (SIMS[taskId]) return SIMS[taskId].questions(minutes);
  if (taskId === "m05") {
    return minutes === 30
      ? [{ key: "vtotal", text: "本週整體（D01＋D02）：總花費 9,000 元、總轉換 35 次。整體 CPA 應該是？", options: WB_OPTIONS.vtotal, correct: "TWD 257.14",
          ok: "答對了：9,000 ÷ 35＝257.14。整體要用總花費÷總轉換，不是平均各渠道的 CPA。請加入驗算規則，讓 AI 重新執行。", bad: "再試一次：整體比率用總分子÷總分母，不是把兩個渠道的 CPA 平均。" }]
      : [{ key: "verified", text: "原始資料 D01：花費 5,000 元、25 次轉換。正確的 CPA 是？", options: WB_OPTIONS.verified, correct: "NT$200",
          ok: "答對了：5,000 ÷ 25＝200。請加入驗算規則，讓 AI 重新執行。", bad: "再試一次：CPA ＝ 花費 ÷ 轉換數，不是曝光或點擊。" }];
  }
  return [
    { key: "vurl", text: "逐欄解析 AI 產生的 C01 連結，對照素材的渠道字典，哪裡不對？", options: WB_UTM.vurl, correct: WB_UTM.vurl[1],
      ok: "找到了：素材的 C01 是 instagram / organic_social / bio，source 要用小寫。", bad: "再試一次：逐欄比對素材的渠道字典與原網址。" },
    ...(minutes === 30 ? [{ key: "x01", text: "素材的錯誤樣本 X01（預期對應 C01）有哪些錯？", options: WB_UTM.x01, correct: WB_UTM.x01[1],
      ok: "答對了：X01 的 source 是 Instagram（應 instagram）、campaign 是 workshop（應 ai_workshop），也缺少 utm_content=bio。", bad: "再試一次：把 X01 和 C01 的每個參數逐一對照。" }] : []),
  ];
}
export const wbFixLabel = taskId => SIMS[taskId] ? SIMS[taskId].fixLabel : taskId === "m05" ? "加入人工驗算規則並重新執行" : "加入人工查核規則並重新執行";
export const wbFixedNote = (taskId, minutes) => SIMS[taskId] ? SIMS[taskId].fixedNote(minutes) : taskId === "m04" ? "已重新產生，C01 的 utm_source 現在是 instagram。" : minutes === 30 ? "已重新計算，本週整體 CPA 現在是 TWD 257.14。" : "已重新計算，D01 的 CPA 現在是 TWD 200.00。";

export const wbMeta = (taskId, minutes) => SIMS[taskId] ? SIMS[taskId].meta(minutes) : taskId === "m05"
  ? { skill: "廣告成效週報 Skill", runLabel: "執行週報分析（模擬 AI）", situation: minutes === 30 ? ["這兩週的廣告週報", "主管要比較兩週的搜尋與社群廣告，決定下週先檢查哪個渠道。請先確認你的工作目標。"] : ["這週的廣告週報", "主管要比較搜尋與社群廣告，決定下週先檢查哪個渠道。請先確認你的工作目標。"],
      focusTitle: "分析目標", formatTitle: "輸出格式", pain: WB_OPTIONS.pain, focus: WB_OPTIONS.focus, format: WB_OPTIONS.format, rule: "固定人工查核：重算 CTR／CPA、核對來源資料 ID、人工確認決策。",
      check: minutes === 30 ? "本週整體 CPA 用總花費÷總轉換驗算為 TWD 257.14" : "D01 的 CPA 用原始資料驗算為 NT$200", runTitle: "在平台內執行與驗證", runIntro: "按下執行，不需要開其他 AI 網站。第一次執行故意留了一個錯，請你用原始資料找出來。" }
  : { skill: "UTM 追蹤連結 Skill", runLabel: "產生追蹤連結（模擬 AI）", situation: minutes === 30 ? ["同一場活動，三個渠道的追蹤連結", "同一場線上活動要分渠道導流，執行同事需要可核對的連結清單。請先確認你的工作目標。"] : ["同一場活動的追蹤連結", "同一場線上活動要分渠道導流，先為 IG 自然貼文（C01）做一條可核對的連結。請先確認你的工作目標。"],
      focusTitle: "指令重點", formatTitle: "輸出格式", pain: WB_UTM.pain, focus: WB_UTM.focus, format: WB_UTM.format, rule: "固定人工查核：逐欄解析每個參數、核對渠道字典、確認原網址的 lang 仍在。",
      check: "C01 連結逐欄解析，utm_source 修正為小寫 instagram", runTitle: "在平台內執行與驗證", runIntro: "按下產生，不需要開其他 AI 網站。第一次產生故意留了一個錯，請你逐欄解析找出來。" };

export const wbCoach = taskId => SIMS[taskId] ? SIMS[taskId].coach : taskId === "m05" ? [
  "先看情境，再選出你最想用 AI 省下時間的環節。AI 負責重複計算與草擬，數字最後仍由你核對。",
  "不用自己寫長指令。選好分析目標和輸出格式，指令就會自動組好，右邊也看得到完整內容。",
  "先執行，再拿原始資料驗算。AI 的結果不能直接相信，發現不一致就要求修正。",
  "你保存的是一套可以再次執行的設定，不只是一份報告。下週換新資料，照同一套流程核對即可。",
] : [
  "先看情境與渠道字典，再選出你最想用 AI 省下時間的環節。AI 負責組網址，參數最後仍由你逐欄核對。",
  "不用自己寫長指令。選好指令重點和輸出格式，指令就會自動組好，右邊也看得到完整內容。",
  "先產生，再逐欄解析。對照素材的渠道字典，連結不能直接相信，發現不一致就要求修正。",
  "你保存的是一套可以再次執行的設定，不只是一條連結。新增渠道時，照同一套流程核對即可。",
];
