// AI 實戰工作台的規則模擬（純函式，可在 node 直接測試）。
// 這裡的「AI」是寫死的規則，不是即時模型；畫面上必須標示。數字取自試算表 M05 的素材（D01、D02）。
import { WB_OPTIONS } from "./data/training-tasks.js";

export const WB_PERIOD = "11-23 至 11-29";
export const WB_DATA = [
  { id: "D01", channel: "搜尋", imp: 10000, click: 500, cost: 5000, conv: 25 },
  { id: "D02", channel: "社群", imp: 20000, click: 400, cost: 4000, conv: 10 },
];

// fault＝true：模擬 AI 第一次的輸出，故意把 D01 的 CPA 多算 50（讓學員練習查核）
export function wbRows(fault = false) {
  return WB_DATA.map((x, i) => {
    const cpa = x.cost / x.conv + (fault && i === 0 ? 50 : 0);
    return { id: x.id, channel: x.channel, ctr: (x.click / x.imp * 100).toFixed(2), cpa: cpa.toFixed(2) };
  });
}

export function wbPrompt(f, fixed = false) {
  const focus = f.focus || WB_OPTIONS.focus[0], format = f.format || WB_OPTIONS.format[0];
  return `角色：行銷成效分析助理。
輸入：同一期間（${WB_PERIOD}）各渠道曝光、點擊、花費、轉換數。
目標：${focus}。
計算：CTR＝點擊÷曝光×100%；CPA＝花費÷轉換（TWD）。
輸出：${format}，每列標示來源資料 ID 與期間。
限制：不推論因果，只描述差異；結尾提醒人工核對。${fixed ? "\n驗算規則：逐列用原始花費÷轉換數重算 CPA，與輸出不同時先修正再交付。" : ""}`;
}

// 模擬 AI 的一句觀察：附期間、渠道與資料 ID，不寫因果
export function wbObservation(f, rows) {
  const costFocus = (f.focus || WB_OPTIONS.focus[0]).includes("CPA");
  const key = costFocus ? "cpa" : "ctr";
  const best = [...rows].sort((a, b) => costFocus ? a[key] - b[key] : b[key] - a[key])[0];
  const lead = (f.format || "").includes("決策") ? "決策建議：下週先追蹤" : "觀察：";
  return `${lead}${WB_PERIOD}，${best.channel}（${best.id}）的 ${costFocus ? "CPA 較低（TWD " + best.cpa + "）" : "CTR 較高（" + best.ctr + "%）"}。結果只描述差異，不能直接推論因果。`;
}
