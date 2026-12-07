// 工作流程卡：任務提交後，把做法整理成下次可以重用的卡片（欄位與範例來自訓練任務試算表）
import { CARD_FIELDS, TASKS, SKILLS } from "../journey.js";
import { DEMO_TOOLS } from "../demo-config.js";
import { state, mutate, say, go, routeParam, escape, button, link, registerPage, registerActions, registerForms, app } from "../core.js";
import { guard, contextBar } from "./journey-shared.js";

function card() {
  const taskId = routeParam();
  const j = state.journey;
  const sub = j.submissions.find(s => s.taskId === taskId);
  const wrap = inner => `<div class="jl-student jl-side flow-page card-page">${contextBar()}${inner}</div>`;
  if (!sub) return wrap(`<section class="jl-panel"><h2>先提交練習，才能整理工作流程卡</h2><p class="jl-muted">卡片是把「通過驗收的做法」整理成下次可以重用的版本。</p><div class="actions">${link("student-home", "回學員首頁", "primary")}</div></section>`);
  const saved = j.cards[taskId]?.fields ?? { source: sub.code };
  const fields = CARD_FIELDS.map(def => {
    const v = escape(saved[def.key] ?? (def.key === "source" ? sub.code : ""));
    const ph = `範例：${def.example}`;
    const input = def.kind === "area"
      ? `<textarea name="${def.key}" rows="3" maxlength="${def.max}" placeholder="${escape(ph)}">${v}</textarea>`
      : `<input name="${def.key}" maxlength="${def.max}" autocomplete="off" value="${v}"${def.readonly ? " readonly" : ""} placeholder="${escape(ph)}">`;
    return `<label>${escape(def.label)}<small class="fl-hint">${escape(def.hint)}</small>${input}</label>`;
  }).join("");
  const example = CARD_FIELDS.map(def => `<dt>${escape(def.label)}</dt><dd>${escape(def.example)}</dd>`).join("");
  return wrap(`<header><h1>工作流程卡</h1><p class="jl-muted"><span class="jl-pill">${escape(sub.code)}</span> ${escape(sub.title)}　${j.cards[taskId] ? `<span class="jl-pill">已整理</span>` : ""}</p>
    <p>任務驗收通過後，把做法整理成下次可以重用的卡片。九個欄位都要填；輸入框裡的淡色字是 M04-30 的示範。</p>
    ${DEMO_TOOLS ? `<div class="fl-demo">${button("journey-card-demo", "填入範例卡片", "ghost")}<span class="jl-muted">驗收用：把 M04-30 的範例填進來（來源任務保留這份練習的編號），由你按「儲存卡片」。</span></div>` : ""}</header>
    <details class="jl-panel fl-mat"><summary>看 M04-30 的範例卡片</summary><dl class="fl-example">${example}</dl></details>
    <form class="jl-panel fl-form" data-form="journey-card" data-task="${escape(taskId)}" novalidate>
      <h2>${escape(SKILLS[sub.skillId].name)}</h2>${fields}
      <div class="actions">${button("journey-card-save", "儲存卡片", "primary")}${link("my-results", "回我的成果", "ghost")}</div>
    </form>`);
}

const read = () => {
  const form = app.querySelector("form[data-form='journey-card']");
  if (!form) return null;
  return { taskId: form.dataset.task, fields: Object.fromEntries([...form.elements].filter(el => el.name).map(el => [el.name, el.value])) };
};
async function save() {
  const cur = read();
  if (!cur) return;
  await mutate({ type: "journey:save-card", taskId: cur.taskId, fields: cur.fields });
  say("工作流程卡已儲存，可以在「我的成果」找到。");
  go("my-results");
}

registerPage("card", guard("student", card));
registerActions({
  "journey-card": id => go(`card-${id}`),
  "journey-card-save": save,
  "journey-card-demo": () => {
    const form = app.querySelector("form[data-form='journey-card']");
    if (!form) return;
    for (const def of CARD_FIELDS) if (!def.readonly && form.elements[def.key]) form.elements[def.key].value = def.example;
    say("已填入範例卡片，請看過內容再按「儲存卡片」。");
  },
});
registerForms({ "journey-card": save });
