// AI 實戰工作台：四步完成一個工作流（理解情境 → 組裝指令 → 執行與驗證 → 儲存 Skill）。
// AI 教練是規則模擬，不是即時模型；進度自動存成草稿，最後一步提交。
import { TASKS, TRACK, SKILLS, currentTaskId, stepsOf, versionOf, checklistOf, selectMyResults, canUpgrade } from "../journey.js";
import { wbTable, wbPrompt, wbObservation, wbQuestions, wbFixLabel, wbFixedNote, wbMeta, wbCoach } from "../workbench.js";
import { DEMO_TOOLS } from "../demo-config.js";
import { state, mutate, say, routeParam, escape, tag, button, link, modal, registerPage, registerActions, render, app } from "../core.js";
import { guard, contextBar, materialTableHTML } from "./journey-shared.js";

const marks = { pass: ["pass", "自動檢查通過"], warn: ["warn", "需要檢查"], self: ["self", "請自行核對"] };

const pick = (f, key, options) => `<div class="wb-choice" role="group" aria-label="${escape(key)}">${options.map(o => `<button type="button" class="btn ${f[key] === o ? "primary" : "secondary"}" data-action="wb-pick" data-id="${escape(key)}|${escape(o)}" aria-pressed="${f[key] === o}">${escape(o)}</button>`).join("")}</div>`;
const table = t => `<div class="wb-table"><table${t.head.length > 3 ? ' class="wide"' : ""}><thead><tr>${t.head.map(h => `<th>${escape(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c, i) => `<td${t.code && i === 1 ? ' class="wb-url"' : ""}>${escape(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const allOk = (qs, f) => qs.every(q => f[q.key] === q.correct);

function workbench() {
  const task = TASKS[routeParam() || currentTaskId(state.journey)];
  const wrap = inner => `<div class="jl-student jl-side flow-page wb-page">${contextBar()}${inner}</div>`;
  if (!task) return wrap(`<section class="jl-panel"><h2>找不到這個練習</h2><div class="actions">${link("student-home", "回學員首頁")}</div></section>`);
  const j = state.journey;
  // 有草稿（例如補做 30 分鐘版）就繼續編輯；沒有草稿且已提交，顯示最近一次（分鐘數最多）的作品
  const done = j.flows[task.id] ? null : [...j.submissions.filter(s => s.taskId === task.id)].sort((a, b) => b.minutes - a.minutes)[0];
  if (done) {
    const sf = done.fields ?? {}, sm = done.minutes ?? task.minutes[0], meta = wbMeta(task.id, sm);
    const items = checklistOf(task, sm, sf).map(c => { const [cls, label] = marks[c.status]; return `<li class="fl-cl ${cls}"><span class="fl-cl-mark">${label}</span><span>${escape(c.text)}</span></li>`; }).join("");
    const ok = sf.focus && sf.format;
    return wrap(`<section class="jl-panel"><header class="wb-saved-head"><span class="jl-pill">已儲存・可再次執行</span><h1>我的 AI Skill</h1></header><p class="jl-muted">目標、指令與查核規則都已保存，下週換新資料時照同一套流程核對。${done.minutes === 15 && canUpgrade(j, task.id) ? "你已完成 15 分鐘版，想用完整資料再挑戰，可以補做 30 分鐘版。" : "這個技能的兩個版本都已提交。"}</p>
      <div class="wb-result"><strong>${escape(meta.skill)}</strong><p>${escape(meta.focusTitle)}：${escape(sf.focus || "（舊版作品，沒有記錄）")}<br>輸出：${escape(sf.format || "（舊版作品，沒有記錄）")}<br>人工查核：${ok ? escape(meta.check) : "（舊版作品，沒有記錄）"}</p></div>
      ${ok ? `<h3>指令內容</h3><pre class="wb-prompt">${escape(wbPrompt(task.id, sm, sf, true))}</pre>` : '<p class="jl-muted">這份作品是舊版格式，沒有儲存指令內容。按左下「清除本次示範」再重新載入，就會看到新版。</p>'}
      <h3>驗收清單</h3><ul class="fl-checklist">${items}</ul>
      <div class="actions">${done.minutes === 15 && canUpgrade(j, task.id) ? button("journey-upgrade", "補做 30 分鐘版", "primary", { id: task.id }) : ""}${link("my-results", "到我的成果查看", done.minutes === 15 && canUpgrade(j, task.id) ? "secondary" : "primary")}${link("card-" + task.id, "整理成工作流程卡", "secondary")}</div></section>`);
  }
  const f0 = j.flows[task.id] ?? { step: 0, minutes: task.minutes[0], fields: {} };
  const f = f0.fields ?? {};
  const minutes = f0.minutes, meta = wbMeta(task.id, minutes), qs = wbQuestions(task.id, minutes);
  const steps = stepsOf(task, minutes);
  const step = Math.min(f0.step, steps.length - 1);
  const ver = versionOf(task, minutes);
  const fixed = f.fixed === "是";
  let body = "";
  if (step === 0) {
    body = `<h2>${escape(meta.situation[0])}</h2><p>${escape(meta.situation[1])}</p>${materialTableHTML(task, minutes, true)}
      <h3>這次最想改善哪個環節？</h3>${pick(f, "pain", meta.pain)}
      <label for="wb-before">原本完成這份工作需要幾分鐘？<input id="wb-before" name="before" type="number" min="1" max="999" inputmode="numeric" value="${escape(f.before || "60")}"></label>
      <p class="jl-muted">請填你的實際估計；這是自填數字，不是系統量測。</p>`;
  } else if (step === 1) {
    body = `<h2>組裝你的 AI 指令</h2><p>選兩項設定，指令會自動組好。</p>
      <h3>${escape(meta.focusTitle)}</h3>${pick(f, "focus", meta.focus)}<h3>${escape(meta.formatTitle)}</h3>${pick(f, "format", meta.format)}
      <h3>自動組裝的指令</h3><pre class="wb-prompt">${escape(wbPrompt(task.id, minutes, f, fixed))}</pre>
      <p class="jl-muted">${escape(meta.rule)}</p>`;
  } else if (step === 2) {
    body = `<h2>${escape(meta.runTitle)}</h2><p>${escape(meta.runIntro)}</p>
      ${f.executed === "是" ? `<div class="wb-result"><strong>執行結果・${fixed ? "已修正" : "待人工查核"}</strong> <span class="jl-pill">規則模擬 AI・非即時模型</span>${table(wbTable(task.id, minutes, !fixed, f))}<p>${escape(wbObservation(task.id, minutes, f, fixed))}</p></div>
        ${qs.map(q => `<h3>${escape(q.text)}</h3>${pick(f, q.key, q.options)}${f[q.key] ? `<p class="wb-feedback ${f[q.key] === q.correct ? "ok" : "bad"}" role="status">${escape(f[q.key] === q.correct ? q.ok : q.bad)}</p>` : ""}`).join("")}
        ${allOk(qs, f) && !fixed ? button("wb-fix", wbFixLabel(task.id), "primary") : ""}
        ${fixed ? `<p class="wb-feedback ok" role="status">${escape(wbFixedNote(task.id, minutes))}</p>` : ""}`
        : button("wb-run", meta.runLabel, "primary")}`;
  } else {
    const list = checklistOf(task, minutes, f).map(c => { const [cls, label] = marks[c.status]; return `<li class="fl-cl ${cls}"><span class="fl-cl-mark">${label}</span><span>${escape(c.text)}</span>${c.problems.length ? `<ul>${c.problems.map(x => `<li>${escape(x)}</li>`).join("")}</ul>` : ""}</li>`; }).join("");
    body = `<h2>儲存你的 AI Skill</h2><p>目標、指令、規則與查核步驟都已組好。</p>
      <div class="wb-result"><strong>${escape(meta.skill)}</strong><p>${escape(meta.focusTitle)}：${escape(f.focus ?? "")}<br>輸出：${escape(f.format ?? "")}<br>人工查核：${escape(meta.check)}</p></div>
      <h3>驗收勾選清單</h3><ul class="fl-checklist">${list}</ul>
      <label for="wb-after">AI 協作後（含查核）預估需要幾分鐘？<input id="wb-after" name="after" type="number" min="0" max="999" inputmode="numeric" value="${escape(f.after ?? "")}" placeholder="例如 40"></label>
      <p class="jl-muted">這是預估，不是實測；培訓單位看得到。</p>
      <label class="fl-check"><input type="checkbox" id="wb-confirm"${f.checked ? " checked" : ""}> 我已逐項核對，內容沒有放真實姓名、電話或 Email，也沒有使用真實品牌。</label>`;
  }
  const last = step === steps.length - 1;
  const dots = steps.map((s, i) => `<li${i === step ? ' aria-current="step"' : ""} class="${i < step ? "done" : ""}"><span>${i + 1}</span>${escape(s.title)}</li>`).join("");
  return wrap(`<header><h1>AI 實戰工作台</h1><p class="jl-muted"><span class="jl-pill">${minutes} 分鐘版・${escape(ver.code)}</span> <span class="jl-pill">規則模擬 AI・非即時模型</span> <span class="jl-pill">進度自動保留</span></p><p>${escape(task.title)}：${escape(ver.brief)}</p>
      ${DEMO_TOOLS ? `<div class="fl-demo">${button("wb-demo", "填入示範答案", "ghost", { id: task.id })}<span class="jl-muted">驗收用：直接跳到儲存 Skill 這一步，由你勾選確認後再提交。</span></div>` : ""}</header>
    <ol class="fl-steps" aria-label="步驟">${dots}</ol>
    <div class="wb-grid"><section class="jl-panel wb-main" data-task="${task.id}">${body}<p id="wb-err" class="wb-error" role="alert"></p>
      <div class="actions">${step > 0 ? button("wb-prev", "上一步", "secondary") : link("scenario-" + task.id, "回工作情境", "secondary")}${last ? button("wb-submit", "儲存 Skill 並提交", "primary") : button("wb-next", "下一步", "primary")}</div></section>
    <aside class="wb-side"><section class="jl-panel"><span class="jl-pill">AI 教練・規則式引導</span><h2>現在要做什麼？</h2><p class="wb-coach">${wbCoach(task.id)[step]}</p><p class="jl-muted">每一步都有明確的操作與完成條件，不用複製外部 AI 的結果。</p></section>
    <section class="jl-panel"><h3>練習素材</h3>${materialTableHTML(task, minutes, true)}${task.brandNote ? `<p class="jl-muted">${escape(task.brandNote)}</p>` : ""}</section></aside></div>`);
}

const taskId = () => app.querySelector(".wb-main")?.dataset.task;
const flowOf = id => state.journey.flows[id] ?? { step: 0, minutes: TASKS[id].minutes[0], fields: {} };
// 把畫面上的數字欄位寫進草稿，再套用這次的修改
async function patch(fields = {}, step) {
  const id = taskId(); if (!id) return null;
  const typed = {};
  for (const name of ["before", "after"]) { const el = app.querySelector(`[name="${name}"]`); if (el) typed[name] = el.value; }
  const conf = app.querySelector("#wb-confirm"); if (conf) typed.checked = conf.checked;
  const cur = flowOf(id);
  const out = await mutate({ type: "journey:save-draft", taskId: id, step: step ?? cur.step, minutes: cur.minutes, fields: { ...typed, ...fields } }, { quiet: true });
  render();
  return out;
}
const fail = msg => { const el = app.querySelector("#wb-err"); if (el) el.textContent = msg; };

async function next() {
  const id = taskId(); const cur = flowOf(id), f = cur.fields ?? {};
  const qs = wbQuestions(id, cur.minutes);
  const typed = { before: app.querySelector('[name="before"]')?.value ?? f.before };
  if (cur.step === 0 && (!f.pain || !(Number(typed.before) > 0))) { await patch({}, cur.step); return fail("請選一個要改善的環節，並填原本需要的分鐘數。"); }
  if (cur.step === 1 && (!f.focus || !f.format)) return fail(`請選${wbMeta(id, cur.minutes).focusTitle}和${wbMeta(id, cur.minutes).formatTitle}。`);
  if (cur.step === 2 && !(allOk(qs, f) && f.fixed === "是")) return fail("請先執行、答對驗證題，再加入規則重新執行。");
  await patch({}, cur.step + 1);
}

async function submit() {
  const id = taskId(); await patch({}, 3);
  const cur = flowOf(id), f = cur.fields ?? {};
  if (!(Number(f.after) >= 0) || f.after === "" || f.after == null) return fail("請填預估的分鐘數（可以是 0）。");
  if (!f.checked) return fail("請先勾選確認事項。");
  let sub;
  try { sub = await mutate({ type: "journey:submit", taskId: id, minutes: cur.minutes }); } catch (e) { return fail(e.message); }
  const j = state.journey;
  const e = j.eligibilities.find(item => !item.usedAt);
  const skill = SKILLS[sub.skillId];
  const next = TRACK.units.find(u => u.open && !j.done.includes(u.id));
  const m = selectMyResults(state).milestone;
  const gacha = m.available ? `累計 ${m.totalMinutes} 分鐘，目前可抽取 <strong>${m.available}</strong> 次。`
    : m.allOwned ? "收藏已全部集齊。"
    : m.canEarnMore ? `累計 ${m.totalMinutes} 分鐘，再 ${m.needMinutes} 分鐘可抽下一顆。`
    : `累計 ${m.totalMinutes} 分鐘，這一輪開放的技能都完成了，沒有更多抽取。`;
  const warn = sub.checks.filter(c => c.status === "warn").length;
  modal("Skill 已儲存", tag("已提交", "success", "check"), `「${sub.title}」已儲存成可重複使用的 Skill（${sub.minutes} 分鐘版），技能「${skill.name}」亮起。`,
    `<p>已點亮 ${j.done.length}／${TRACK.units.length} 個技能。${gacha}</p>
     ${warn ? `<p class="hint">自動檢查有 ${warn} 項「需要檢查」，結果已隨作品保留，培訓單位看得到。</p>` : ""}
     <div class="actions">${button("journey-card", "整理成工作流程卡", "primary", { id: sub.taskId })}${e ? button("journey-draw", "立即抽取收藏", "secondary", { id: e.id }) : next ? link(`scenario-${next.taskId}`, `再練一個技能：${escape(next.title)}`, "secondary") : ""}${link("my-results", "查看我的成果", "ghost")}</div>`);
}

registerPage("workbench", guard("student", workbench));
registerActions({
  "wb-pick": async value => {
    const [key, ...rest] = String(value).split("|"); const v = rest.join("|");
    const id = taskId(), cur = flowOf(id), f = cur.fields ?? {};
    const qkeys = wbQuestions(id, cur.minutes).map(q => q.key);
    // 換了目標或格式，之前的執行結果就不算數，要重新執行；改驗證答案則要重新加入規則
    const reset = ["focus", "format"].includes(key) && f[key] !== v ? Object.fromEntries([["executed", ""], ["fixed", ""], ...qkeys.map(k => [k, ""])]) : qkeys.includes(key) ? { fixed: "" } : {};
    await patch({ [key]: v, ...reset });
  },
  "wb-run": () => patch({ executed: "是", fixed: "", ...Object.fromEntries(wbQuestions(taskId(), flowOf(taskId()).minutes).map(q => [q.key, ""])) }),
  "wb-fix": () => patch({ fixed: "是" }),
  "wb-prev": async () => { const cur = flowOf(taskId()); await patch({}, Math.max(0, cur.step - 1)); },
  "wb-next": next,
  "wb-submit": submit,
  "wb-demo": async id => { await mutate({ type: "journey:fill-demo", taskId: id, minutes: flowOf(id).minutes }); say("已填入示範答案。請看過內容、勾選確認，再按「儲存 Skill 並提交」。"); },
});
