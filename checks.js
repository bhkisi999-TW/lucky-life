// 驗收清單的自動檢查（純函式，可在 node 直接測試）。
// 每個檢查回傳「問題清單」：空陣列＝自動檢查通過。只檢查程式判斷得了的部分（網址參數、數字、格式、ID）；
// 「洞察是否忠實」這類要靠人判斷的事項不在這裡，學員自己逐項核對，培訓端人工驗收。

const BASE = "https://example.com/workshop";
const ROWS = {
  c01: { source: "instagram", medium: "organic_social", content: "bio" },
  c02: { source: "line", medium: "messaging", content: "broadcast" },
  c03: { source: "newsletter", medium: "email", content: "hero" },
};
const CAMPAIGN = "ai_workshop";

function parse(raw) {
  try { return new URL(String(raw ?? "").trim()); } catch { return null; }
}
const once = (u, key) => u.searchParams.getAll(key);

// 檢查單一條追蹤連結；needContent＝true 時 utm_content 必填且要符合
function checkUrl(label, raw, expect, needContent) {
  const u = parse(raw);
  if (!u) return [`${label}：不是完整可解析的網址（要從 https:// 開始）。`];
  const out = [];
  if (`${u.origin}${u.pathname}` !== BASE) out.push(`${label}：網址基底要和原網址一致（${BASE}）。`);
  const lang = once(u, "lang");
  if (lang.length !== 1) out.push(`${label}：lang 要保留且只出現一次（目前 ${lang.length} 次）。`);
  else if (lang[0] !== "zh-tw") out.push(`${label}：lang 要維持 zh-tw。`);
  const want = [["utm_source", expect.source], ["utm_medium", expect.medium], ["utm_campaign", CAMPAIGN]];
  if (needContent) want.push(["utm_content", expect.content]);
  for (const [key, value] of want) {
    const got = once(u, key);
    if (got.length !== 1) out.push(`${label}：${key} 要出現一次（目前 ${got.length} 次）。`);
    else if (got[0] !== value) out.push(`${label}：${key} 應為 ${value}（目前是 ${got[0]}）。`);
  }
  if (!needContent) {
    const got = once(u, "utm_content");
    if (got.length > 1 || (got.length === 1 && got[0] !== expect.content)) out.push(`${label}：utm_content 若有填，要是 ${expect.content}。`);
  }
  return out;
}

const sameParams = (a, b) => {
  const x = parse(a), y = parse(b);
  if (!x || !y) return false;
  const norm = u => [...u.searchParams.entries()].map(([k, v]) => `${k}=${v}`).sort().join("&");
  return `${x.origin}${x.pathname}` === `${y.origin}${y.pathname}` && norm(x) === norm(y);
};

// 數字：取字串裡的第一個數字（容許千分位逗號）；單位另外檢查
const num = s => { const m = String(s ?? "").replace(/,/g, "").match(/-?\d+(?:\.\d+)?/); return m ? Number(m[0]) : NaN; };
const close = (a, b) => Math.abs(a - b) < 0.005;
const hasPct = s => /[%％]/.test(String(s ?? ""));
const hasTwd = s => /(TWD|NT\$?|新台幣|元)/i.test(String(s ?? ""));

function metric(label, ctr, cpa, wantCtr, wantCpa) {
  const out = [];
  if (!hasPct(ctr)) out.push(`${label} CTR 要標單位（%）。`);
  if (!close(num(ctr), wantCtr)) out.push(`${label} CTR 重算結果不是 ${wantCtr.toFixed(2)}%。`);
  if (!hasTwd(cpa)) out.push(`${label} CPA 要標單位（TWD）。`);
  if (!close(num(cpa), wantCpa)) out.push(`${label} CPA 重算結果不是 ${wantCpa.toFixed(2)}。`);
  return out;
}

const ids = (text, valid) => [...String(text ?? "").toUpperCase().matchAll(/D0[1-9]/g)].map(m => m[0]).filter(id => valid.includes(id));
const hasPeriod = s => /(11[-/－]\s?(16|22|23|29))|本週|前週|上週|這週/.test(String(s ?? ""));

export const CHECKS = {
  m04_15_url: f => checkUrl("C01", f.c01_url, ROWS.c01, false),
  m04_15_check: f => /lang/i.test(f.c01_check ?? "") ? [] : ["檢查結果要說明怎麼確認原本的 lang 參數仍在。"],
  m04_30_url: f => [
    ...checkUrl("C01", f.c01_url, ROWS.c01, true),
    ...checkUrl("C02", f.c02_url, ROWS.c02, true),
    ...checkUrl("C03", f.c03_url, ROWS.c03, true),
    ...(sameParams(f.x01_fix, f.c01_url) ? [] : ["X01 修正版要和 C01 解析出的參數完全一致。"]),
  ],
  m04_30_cause: f => {
    const t = String(f.x01_cause ?? "");
    const out = [];
    if (!/(大小寫|Instagram)/i.test(t)) out.push("錯因要指出 source 的大小寫問題。");
    if (!/campaign/i.test(t)) out.push("錯因要指出 campaign 的值不對。");
    if (!/content/i.test(t)) out.push("錯因要指出缺少 utm_content。");
    return out;
  },
  m05_15_calc: f => [...metric("D01", f.d01_ctr, f.d01_cpa, 5, 200), ...metric("D02", f.d02_ctr, f.d02_cpa, 2, 400)],
  m05_15_obs: f => {
    const out = [];
    if (!ids(f.obs, ["D01", "D02"]).length) out.push("觀察要附有效的資料 ID（D01 或 D02）。");
    if (!hasPeriod(f.obs)) out.push("觀察要寫明比較的期間。");
    return out;
  },
  m05_30_calc: f => [
    ...metric("D01", f.d01_ctr, f.d01_cpa, 5, 200), ...metric("D02", f.d02_ctr, f.d02_cpa, 2, 400),
    ...metric("D03", f.d03_ctr, f.d03_cpa, 4, 200), ...metric("D04", f.d04_ctr, f.d04_cpa, 2.5, 250),
    ...metric("本週整體", f.now_ctr, f.now_cpa, 3, 257.14), ...metric("前週整體", f.prev_ctr, f.prev_cpa, 3, 219.44),
  ],
  m05_30_changes: f => {
    const out = [];
    for (const [key, name] of [["change1", "變動一"], ["change2", "變動二"]]) {
      if (!ids(f[key], ["D01", "D02", "D03", "D04"]).length) out.push(`${name}要附有效的資料 ID（D01–D04）。`);
      if (!hasPeriod(f[key])) out.push(`${name}要標明期間。`);
    }
    return out;
  },
  // AI 實戰工作台（M05-15）：驗算 D01 的 CPA 並修正；保存分析目標與輸出格式
  m05_wb_verify: f => [
    ...(f.verified === "NT$200" ? [] : ["D01 的 CPA 驗算結果不是 TWD 200.00（5,000 ÷ 25）。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入人工驗算規則並重新執行。"]),
  ],
  m05_wb_skill: f => (f.focus && f.format ? [] : ["還沒有選分析目標或輸出格式。"]),
  ai_record: f => {
    const out = [];
    if ([...String(f.prompt ?? "").trim()].length < 8) out.push("要附上使用過的提示或指令。");
    if ([...String(f.aiOut ?? "").trim()].length < 8) out.push("要附上 AI 輸出摘錄。");
    if ([...String(f.human ?? "").trim()].length < 8) out.push("要寫人工查核結果。");
    return out;
  },
};

// 依任務版本的驗收清單，替目前的答案跑一次檢查。
// status：pass＝自動檢查通過、warn＝有問題、self＝要自己核對。每一項都另外要學員自己勾選確認。
export function evaluateChecklist(checklist, fields) {
  return checklist.map(item => {
    const problems = item.auto && CHECKS[item.auto] ? CHECKS[item.auto](fields) : null;
    return { text: item.text, status: problems === null ? "self" : problems.length ? "warn" : "pass", problems: problems ?? [] };
  });
}
