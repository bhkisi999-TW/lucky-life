// 工作流程卡：3 個步驟，自動保留草稿、可接續進度，最後提交
import { TASKS } from "../journey.js";
import { state, mutate, say, routeParam, escape, tag, button, link, modal, pageHead, registerPage, registerActions, registerForms, app } from "../core.js";
import { guard, contextBar } from "./journey-shared.js";

const val = (flow, name) => escape(flow.fields?.[name] ?? "");

function flow() {
  const task = TASKS[routeParam() || "post-draft"];
  const wrap = inner => `<div class="jl-student jl-side flow-page">${contextBar()}${inner}</div>`;
  if (!task) return wrap(`<section class="jl-panel"><h2>找不到這個練習</h2><div class="actions">${link("student-home", "回學員首頁")}</div></section>`);
  const j = state.journey;
  if (j.submissions.some(s => s.taskId === task.id)) {
    return wrap(`<section class="jl-panel"><h2>這份練習已提交</h2><p class="jl-muted">同一份練習只能提交一次。</p><div class="actions">${link("my-results", "到我的成果查看", "primary")}</div></section>`);
  }
  if (!j.done.includes("u2")) return wrap(`<section class="jl-panel"><h2>請先完成前面的單元</h2><div class="actions">${link("student-home", "回學員首頁")}</div></section>`);
  const f = j.flows[task.id] ?? { step: 0, minutes: 15, fields: {} };
  const step = f.step;
  const dots = task.steps.map((s, i) => `<li${i === step ? ' aria-current="step"' : ""} class="${i < step ? "done" : ""}"><span>${i + 1}</span>${escape(s.title)}</li>`).join("");
  let body;
  if (step === 0) {
    body = `<label>這則貼文寫給誰？<input name="audience" maxlength="60" autocomplete="off" value="${val(f, "audience")}" placeholder="例如：喜歡咖啡的上班族"></label>
      <label>想談的主題<input name="topic" maxlength="80" autocomplete="off" value="${val(f, "topic")}" placeholder="例如：週末咖啡體驗日"></label>`;
  } else if (step === 1) {
    const len = [...(f.fields.draft ?? "")].length;
    body = `<label>貼文初稿（30～300 字）<textarea name="draft" rows="6" maxlength="400">${val(f, "draft")}</textarea></label>
      <p class="jl-muted" id="draft-count">目前 ${len} 字</p>
      <label>行動呼籲（一句話）<input name="cta" maxlength="60" autocomplete="off" value="${val(f, "cta")}" placeholder="例如：點連結報名"></label>
      ${f.minutes === 30 ? `<label>第二種開頭（完整版，請寫另一種開場）<textarea name="alt" rows="3" maxlength="400">${val(f, "alt")}</textarea></label>` : ""}`;
  } else {
    body = `<div class="fl-review"><h3>提交前確認</h3><dl>
      <dt>寫給誰</dt><dd>${val(f, "audience") || "（未填）"}</dd><dt>主題</dt><dd>${val(f, "topic") || "（未填）"}</dd>
      <dt>貼文初稿</dt><dd class="jr-draft">${val(f, "draft") || "（未填）"}</dd><dt>行動呼籲</dt><dd>${val(f, "cta") || "（未填）"}</dd>
      ${f.minutes === 30 ? `<dt>第二種開頭</dt><dd class="jr-draft">${val(f, "alt") || "（未填）"}</dd>` : ""}</dl></div>
      <label class="fl-check"><input type="checkbox" name="checked"${f.fields.checked ? " checked" : ""}> 我確認內容沒有放真實姓名、電話或 Email，也沒有使用真實品牌。</label>`;
  }
  const last = step === task.steps.length - 1;
  return wrap(`<header><h1>${escape(task.title)}</h1><p class="jl-muted"><span class="jl-pill">${f.minutes} 分鐘版</span> <span class="jl-pill">草稿自動保留</span></p></header>
    <ol class="fl-steps" aria-label="步驟">${dots}</ol>
    <form class="jl-panel fl-form" data-form="journey-flow" data-task="${task.id}" novalidate>
      <h2>第 ${step + 1} 步：${escape(task.steps[step].title)}</h2>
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
  modal("提交完成", tag("已提交", "success", "check"), `「${sub.title}」已送出，技能「文案撰寫」亮起。`,
    `${e ? `<p>你完成了 3 個單元，解鎖 <strong>1 次</strong>里程碑抽取。</p>` : ""}
     <div class="actions">${e ? button("journey-draw", "立即抽取收藏", "primary", { id: e.id }) : ""}${link("my-results", "查看我的成果", e ? "secondary" : "primary")}</div>`);
}

registerPage("flow", guard("student", flow));
registerActions({
  "journey-flow-prev": shift(-1),
  "journey-flow-next": shift(1),
  "journey-flow-save": async () => { await save(); say("草稿已儲存。"); },
  "journey-flow-submit": submit,
});
registerForms({ "journey-flow": async () => { await save(); say("草稿已儲存。"); } });
