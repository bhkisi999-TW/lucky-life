// 工作流程卡：3 個步驟，自動保留草稿、可接續進度，最後提交
import { TASKS, TRACK, SKILLS, currentTaskId, stepsOf, selectMyResults } from "../journey.js";
import { DEMO_TOOLS } from "../demo-config.js";
import { state, mutate, say, routeParam, escape, tag, button, link, modal, pageHead, registerPage, registerActions, registerForms, app } from "../core.js";
import { guard, contextBar } from "./journey-shared.js";

const val = (flow, name) => escape(flow.fields?.[name] ?? "");
const visible = (def, minutes) => !def.when || def.when === minutes;

function fieldHTML(def, f) {
  const v = val(f, def.key);
  if (def.kind === "choice") {
    return `<fieldset class="fl-choice"><legend>${escape(def.label)}</legend><div class="jl-seg fl-seg">${def.options.map(o => `<label><input type="radio" name="${def.key}" value="${escape(o)}"${f.fields?.[def.key] === o ? " checked" : ""}><span>${escape(o)}</span></label>`).join("")}</div></fieldset>`;
  }
  if (def.kind === "area") {
    const len = [...(f.fields?.[def.key] ?? "")].length;
    return `<label>${escape(def.label)}<textarea name="${def.key}" rows="${def.rows ?? 3}" maxlength="${def.max}"${def.ph ? ` placeholder="${escape(def.ph)}"` : ""}>${v}</textarea></label>${def.count ? `<p class="jl-muted" id="draft-count">目前 ${len} 字</p>` : ""}`;
  }
  return `<label>${escape(def.label)}<input name="${def.key}" maxlength="${def.max}" autocomplete="off" value="${v}"${def.ph ? ` placeholder="${escape(def.ph)}"` : ""}></label>`;
}

function flow() {
  const task = TASKS[routeParam() || currentTaskId(state.journey)];
  const wrap = inner => `<div class="jl-student jl-side flow-page">${contextBar()}${inner}</div>`;
  if (!task) return wrap(`<section class="jl-panel"><h2>找不到這個練習</h2><div class="actions">${link("student-home", "回學員首頁")}</div></section>`);
  const j = state.journey;
  if (j.submissions.some(s => s.taskId === task.id)) {
    return wrap(`<section class="jl-panel"><h2>這份練習已提交</h2><p class="jl-muted">同一份練習只能提交一次。</p><div class="actions">${link("my-results", "到我的成果查看", "primary")}</div></section>`);
  }
  const idx = TRACK.units.findIndex(u => u.id === task.unitId);
  if (idx > 0 && !j.done.includes(TRACK.units[idx - 1].id)) return wrap(`<section class="jl-panel"><h2>請先完成前面的單元</h2><div class="actions">${link("student-home", "回學員首頁")}</div></section>`);
  const f = j.flows[task.id] ?? { step: 0, minutes: task.minutes[0], fields: {} };
  const steps = stepsOf(task, f.minutes);
  const step = Math.min(f.step, steps.length - 1);
  const dots = steps.map((s, i) => `<li${i === step ? ' aria-current="step"' : ""} class="${i < step ? "done" : ""}"><span>${i + 1}</span>${escape(s.title)}</li>`).join("");
  let body;
  if (step < steps.length - 1) {
    body = task.fields.filter(d => d.step === task.steps.indexOf(steps[step]) && visible(d, f.minutes)).map(d => fieldHTML(d, f)).join("");
  } else {
    const rows = task.fields.filter(d => visible(d, f.minutes)).map(d => `<dt>${escape(d.label.replace(/（.*?）/g, "").replace(/[？?]$/, ""))}</dt><dd class="jr-draft">${val(f, d.key) || "（未填）"}</dd>`).join("");
    body = `<div class="fl-review"><h3>提交前確認</h3><dl>${rows}</dl></div>
      <label class="fl-check"><input type="checkbox" name="checked"${f.fields.checked ? " checked" : ""}> 我確認內容沒有放真實姓名、電話或 Email，也沒有使用真實品牌。</label>`;
  }
  const last = step === steps.length - 1;
  return wrap(`<header><h1>${escape(task.title)}</h1><p class="jl-muted"><span class="jl-pill">${task.minutes.length > 1 ? `${f.minutes} 分鐘版` : `預估 ${f.minutes} 分鐘`}</span> <span class="jl-pill">草稿自動保留</span></p>${DEMO_TOOLS ? `<div class="fl-demo">${button("journey-fill-demo", "填入示範答案", "ghost", { id: task.id })}<span class="jl-muted">驗收用：填好答案並停在確認頁，由你勾選確認後再按「提交作品」。</span></div>` : ""}</header>
    <ol class="fl-steps" aria-label="步驟">${dots}</ol>
    <form class="jl-panel fl-form" data-form="journey-flow" data-task="${task.id}" novalidate>
      <h2>第 ${step + 1} 步：${escape(steps[step].title)}</h2>
      ${body}
      <div class="actions">
        ${step > 0 ? button("journey-flow-prev", "上一步", "secondary") : ""}
        ${button("journey-flow-save", "儲存草稿", "ghost")}
        ${last ? button("journey-flow-submit", "提交作品", "primary") : button("journey-flow-next", "下一步", "primary")}
      </div>
    </form>`);
}

// 從畫面上讀出目前步驟的欄位
function readForm() {
  const form = app.querySelector("form[data-form='journey-flow']");
  if (!form) return null;
  const fields = {};
  for (const el of form.elements) {
    if (!el.name) continue;
    if (el.type === "radio") { if (el.checked) fields[el.name] = el.value; continue; }
    fields[el.name] = el.type === "checkbox" ? el.checked : el.value;
  }
  return { taskId: form.dataset.task, fields };
}

let timer;
const cancelAutosave = () => { clearTimeout(timer); timer = undefined; };
async function save(patch = {}) {
  cancelAutosave();
  const cur = readForm();
  if (!cur) return null;
  const step = state.journey.flows[cur.taskId]?.step ?? 0;
  return mutate({ type: "journey:save-draft", taskId: cur.taskId, step, fields: cur.fields, ...patch });
}

// 邊打字邊保留草稿（不重畫畫面，避免游標跳掉）
app.addEventListener("input", event => {
  const form = event.target.closest?.("form[data-form='journey-flow']");
  if (!form) return;
  const count = app.querySelector("#draft-count");
  if (count && event.target.name === "draft") count.textContent = `目前 ${[...event.target.value].length} 字`;
  cancelAutosave();
  timer = setTimeout(() => {
    const cur = readForm();
    if (!cur) return;
    const step = state.journey.flows[cur.taskId]?.step ?? 0;
    mutate({ type: "journey:save-draft", taskId: cur.taskId, step, fields: cur.fields }, { quiet: true }).catch(() => {});
  }, 400);
});
// 切到背景或離開前，把還沒存的字寫進草稿
window.addEventListener("pagehide", () => { if (timer) save().catch(() => {}); });

const shift = delta => async () => {
  const cur = readForm();
  if (!cur) return;
  const step = state.journey.flows[cur.taskId]?.step ?? 0;
  await save({ step: step + delta });
};

async function submit() {
  cancelAutosave();
  const cur = readForm();
  if (!cur) return;
  const sub = await mutate({ type: "journey:submit", taskId: cur.taskId, fields: cur.fields });
  const j = state.journey;
  const e = j.eligibilities.find(item => !item.usedAt);
  const skill = SKILLS[sub.skillId];
  const lit = TRACK.units.filter(u => u.skillId === sub.skillId).every(u => j.done.includes(u.id));
  const next = TRACK.units.find(u => !j.done.includes(u.id));
  const m = selectMyResults(state).milestone;
  const gacha = m.available ? `累計 ${m.totalMinutes} 分鐘，目前可抽取 <strong>${m.available}</strong> 次。`
    : m.allOwned ? "收藏已全部集齊。"
    : m.canEarnMore ? `累計 ${m.totalMinutes} 分鐘，再 ${m.needMinutes} 分鐘可抽下一顆。`
    : `累計 ${m.totalMinutes} 分鐘，三個單元都完成了，這次沒有更多抽取。`;
  modal("提交完成", tag("已提交", "success", "check"), `「${sub.title}」已送出（${sub.minutes} 分鐘版），技能「${skill.name}」${lit ? "亮起" : "進行中，完成下一個單元後亮起"}。`,
    `<p>目前完成 ${j.done.length}／${TRACK.units.length} 個單元。${gacha}</p>
     <div class="actions">${e ? button("journey-draw", "立即抽取收藏", "primary", { id: e.id }) : next ? link(`scenario-${next.taskId}`, `前往下一個單元：${escape(next.title)}`, "primary") : ""}${link("my-results", "查看我的成果", e || next ? "secondary" : "primary")}</div>`);
}

registerPage("flow", guard("student", flow));
registerActions({
  "journey-flow-prev": shift(-1),
  "journey-flow-next": shift(1),
  "journey-flow-save": async () => { await save(); say("草稿已儲存。"); },
  "journey-flow-submit": submit,
  "journey-fill-demo": async id => {
    cancelAutosave();
    const minutes = state.journey.flows[id]?.minutes;
    await mutate({ type: "journey:fill-demo", taskId: id, minutes });
    say("已填入示範答案。請看過內容、勾選確認，再按「提交作品」。");
  },
});
registerForms({ "journey-flow": async () => { await save(); say("草稿已儲存。"); } });
