// AI Skill 卡：學員提交練習時，系統用「這次的選擇 + 已組好的指令」自動整理出可重複使用的 Skill。
// 純函式，不存資料；唯一要學員自己寫的是選填的「個人化調整」。
import { wbPrompt, wbMeta } from "./workbench.js";

const cut = (s, n = 140) => { const t = String(s).replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1) + "…" : t; };
const grab = (lines, re) => { for (const l of lines) { const m = l.match(re); if (m) return m[1].trim(); } return ""; };

// 把完整指令（含驗算規則）拆成：角色／輸入／目標／規則／輸出／限制／驗算規則
export function parsePrompt(prompt) {
  const lines = String(prompt).split("\n").map(l => l.trim()).filter(Boolean);
  const role = grab(lines, /^角色：(.+?)。?$/) || grab(lines, /^你是(.+?)。/);
  const goal = grab(lines, /^(?:本次)?目標：(.+)$/);
  const out = grab(lines, /^輸出格式：(.+)$/) || grab(lines, /^輸出：(.+)$/);
  const verify = grab(lines, /^(?:驗算|查核)規則：(.+)$/);
  let input = grab(lines, /^輸入：(.+)$/) || grab(lines, /^(?:本次)?只使用以下指定資料列：(.+)$/) || grab(lines, /^(只使用素材.+)$/);
  const rules = [], limits = [];
  const labelled = lines.filter(l => /^(規則|計算)：/.test(l)).map(l => l.replace(/^(規則|計算)：/, ""));
  if (labelled.length) rules.push(...labelled);
  else for (const l of lines) if (/^(-\s|[一二三四五六七八九十]、|I0\d／)/.test(l)) rules.push(l.replace(/^-\s*/, ""));
  const lim = grab(lines, /^限制：(.+)$/);
  if (lim) limits.push(lim);
  else for (const r of rules) if (/不(要|得|可|捏造|推論|新增|使用|計算)/.test(r)) limits.push(r);
  return { role, input, goal, rule: rules.map(r => r.replace(/^[一二三四五六七八九十]、/, "").replace(/。$/, "")).join("；"), out, limit: limits.map(r => r.replace(/^[一二三四五六七八九十]、/, "").replace(/。$/, "")).join("；"), verify };
}

// sub：{ taskId, minutes, fields }；tweak：學員選填的個人化調整
export function skillCardOf(sub, tweak = "") {
  const meta = wbMeta(sub.taskId, sub.minutes), f = sub.fields ?? {};
  const prompt = wbPrompt(sub.taskId, sub.minutes, f, true);
  const p = parsePrompt(prompt);
  const rows = [["角色", p.role], ["輸入", p.input], ["目標", p.goal || f.focus || ""], ["規則", p.rule], ["輸出", p.out || f.format || ""], ["限制", p.limit], ["驗算規則", p.verify]]
    .filter(([, v]) => v).map(([k, v]) => [k, cut(v, k === "規則" ? 200 : 140)]);
  const steps = ["請 AI 依設定起草", "依驗算規則回查原始資料", "發現不一致先修正再交付", "人工逐項核對後才使用"];
  const t = String(tweak ?? "").trim();
  const text = `【${meta.skill}】\n${rows.map(([k, v]) => `${k}：${v}`).join("\n")}\n工作流程：${steps.map((s, i) => `${i + 1}. ${s}`).join(" ")}${t ? `\n個人化調整：${t}` : ""}\n\n完整指令：\n${prompt}`;
  return { taskId: sub.taskId, code: `${sub.taskId.toUpperCase()}-${sub.minutes}`, name: meta.skill, rows, steps, tweak: t, prompt, text };
}
