// AI 實戰工作台的規則模擬（純函式，可在 node 直接測試）。
// 這裡的「AI」是寫死的規則，不是即時模型；畫面上必須標示。數字與網址取自培訓單位試算表的素材（M04、M05）。
import { WB_OPTIONS, WB_UTM } from "./data/training-tasks.js";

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

// 回傳 { head, rows, note }：fault＝true 是模擬 AI 第一次的錯誤輸出，讓學員練習查核
export function wbTable(taskId, minutes, fault = false) {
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
export const wbFixLabel = taskId => taskId === "m05" ? "加入人工驗算規則並重新執行" : "加入人工查核規則並重新執行";
export const wbFixedNote = (taskId, minutes) => taskId === "m04" ? "已重新產生，C01 的 utm_source 現在是 instagram。" : minutes === 30 ? "已重新計算，本週整體 CPA 現在是 TWD 257.14。" : "已重新計算，D01 的 CPA 現在是 TWD 200.00。";

export const wbMeta = (taskId, minutes) => taskId === "m05"
  ? { skill: "廣告成效週報 Skill", runLabel: "執行週報分析（模擬 AI）", situation: minutes === 30 ? ["這兩週的廣告週報", "主管要比較兩週的搜尋與社群廣告，決定下週先檢查哪個渠道。請先確認你的工作目標。"] : ["這週的廣告週報", "主管要比較搜尋與社群廣告，決定下週先檢查哪個渠道。請先確認你的工作目標。"],
      focusTitle: "分析目標", formatTitle: "輸出格式", pain: WB_OPTIONS.pain, focus: WB_OPTIONS.focus, format: WB_OPTIONS.format, rule: "固定人工查核：重算 CTR／CPA、核對來源資料 ID、人工確認決策。",
      check: minutes === 30 ? "本週整體 CPA 用總花費÷總轉換驗算為 TWD 257.14" : "D01 的 CPA 用原始資料驗算為 NT$200", runTitle: "在平台內執行與驗證", runIntro: "按下執行，不需要開其他 AI 網站。第一次執行故意留了一個錯，請你用原始資料找出來。" }
  : { skill: "UTM 追蹤連結 Skill", runLabel: "產生追蹤連結（模擬 AI）", situation: minutes === 30 ? ["同一場活動，三個渠道的追蹤連結", "同一場線上活動要分渠道導流，執行同事需要可核對的連結清單。請先確認你的工作目標。"] : ["同一場活動的追蹤連結", "同一場線上活動要分渠道導流，先為 IG 自然貼文（C01）做一條可核對的連結。請先確認你的工作目標。"],
      focusTitle: "指令重點", formatTitle: "輸出格式", pain: WB_UTM.pain, focus: WB_UTM.focus, format: WB_UTM.format, rule: "固定人工查核：逐欄解析每個參數、核對渠道字典、確認原網址的 lang 仍在。",
      check: "C01 連結逐欄解析，utm_source 修正為小寫 instagram", runTitle: "在平台內執行與驗證", runIntro: "按下產生，不需要開其他 AI 網站。第一次產生故意留了一個錯，請你逐欄解析找出來。" };

export const wbCoach = taskId => taskId === "m05" ? [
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
