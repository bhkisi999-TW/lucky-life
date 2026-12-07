// AI 實戰工作台的規則模擬（純函式，可在 node 直接測試）。
// 這裡的「AI」是寫死的規則，不是即時模型；畫面上必須標示。數字與網址取自培訓單位試算表的素材（M04、M05）。
import { WB_OPTIONS, WB_UTM, WB_FEEDBACK } from "./data/training-tasks.js";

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
const SIMS = { m01: SIM_M01 };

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
