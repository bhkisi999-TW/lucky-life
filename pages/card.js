// 工作流程卡：任務提交後，把做法整理成下次可以重用的卡片（欄位與範例來自訓練任務試算表）
import { CARD_FIELDS, TASKS, SKILLS } from "../journey.js";
import { DEMO_TOOLS } from "../demo-config.js";
import { state, mutate, say, go, routeParam, escape, button, link, fmtDate, registerPage, registerActions, registerForms, app } from "../core.js";
import { guard, contextBar } from "./journey-shared.js";

function card() {
  const taskId = routeParam();
  const j = state.journey;
  const sub = j.submissions.find(s => s.taskId === taskId);
  const wrap = inner => `<div class="jl-student jl-side flow-page card-page">${contextBar()}${inner}</div>`;
  if (!sub) return wrap(`<section class="jl-panel"><h2>先提交練習，才能整理工作流程卡</h2><p class="jl-muted">卡片是把「通過驗收的做法」整理成下次可以重用的版本。</p><div class="actions">${link("student-home", "回學員首頁", "primary")}</div></section>`);
  const saved = j.cards[taskId]?.fields ?? { source: sub.code };
  const ADV = ["inputs", "checks", "template", "tweak"]; // 進階欄位收合；全部九個仍然都要填
  const field = def => {
    const v = escape(saved[def.key] ?? (def.key === "source" ? sub.code : ""));
    const ph = escape(def.hint);
    const input = def.kind === "area"
      ? `<textarea name="${def.key}" rows="3" maxlength="${def.max}" placeholder="${ph}" aria-describedby="card-err-${def.key}">${v}</textarea>`
      : `<input name="${def.key}" maxlength="${def.max}" autocomplete="off" value="${v}"${def.readonly ? " readonly" : ""} placeholder="${ph}" aria-describedby="card-err-${def.key}">`;
    return `<label>${escape(def.label)}<small class="fl-hint">${escape(def.hint)}</small>${input}</label><p id="card-err-${def.key}" class="wb-error wb-field-error" role="alert"></p>`;
  };
  const basic = CARD_FIELDS.filter(d => !ADV.includes(d.key)).map(field).join("");
  const adv = CARD_FIELDS.filter(d => ADV.includes(d.key)).map(field).join("");
  const filledAdv = ADV.every(k => saved[k]);
  const example = CARD_FIELDS.map(def => `<dt>${escape(def.label)}</dt><dd>${escape(def.example)}</dd>`).join("");
  return wrap(`<header><h1>工作流程卡</h1><p class="jl-muted"><span class="jl-pill">${escape(sub.code)}</span> ${escape(sub.title)}　${j.cards[taskId] ? `<span class="jl-pill">已整理</span>` : ""}</p>
    <p>任務驗收通過後，把做法整理成下次可以重用的卡片。先填上面的基本欄位，下面的進階欄位也要填完才能儲存。</p></header>
    <form class="jl-panel fl-form" data-form="journey-card" data-task="${escape(taskId)}" novalidate>
      <h2>${escape(SKILLS[sub.skillId].name)}</h2>${basic}
      <details class="fl-adv"${filledAdv ? "" : ""}><summary>進階欄位（${ADV.length} 個，也要填）</summary>${adv}</details>
      <div class="actions">${button("journey-card-save", "儲存卡片", "primary")}${link("cards", "回工作流程卡", "ghost")}</div>
    </form>
    ${DEMO_TOOLS ? `<details class="jl-panel fl-demo-tools"><summary>驗收工具（示範用）</summary>
      <div class="fl-demo">${button("journey-card-demo", "填入範例卡片", "ghost")}<span class="jl-muted">把 M04-30 的範例內容填進除「來源任務」以外的欄位（來源保留這份練習的編號），再由你按「儲存卡片」。</span></div>
      <h3>M04-30 的範例卡片</h3><dl class="fl-example">${example}</dl></details>` : ""}`);
}

const read = () => {
  const form = app.querySelector("form[data-form='journey-card']");
  if (!form) return null;
  return { taskId: form.dataset.task, fields: Object.fromEntries([...form.elements].filter(el => el.name).map(el => [el.name, el.value])) };
};
async function save() {
  const cur = read();
  if (!cur) return;
  // 先在欄位旁指出缺哪一個；缺的在進階欄位就自動展開，焦點移到第一個缺的欄位，已填內容保留
  app.querySelectorAll(".wb-field-error").forEach(el => { el.textContent = ""; });
  app.querySelectorAll("[aria-invalid]").forEach(el => el.removeAttribute("aria-invalid"));
  const form = app.querySelector("form[data-form='journey-card']");
  const missing = CARD_FIELDS.filter(def => !String(cur.fields[def.key] ?? "").trim());
  if (missing.length) {
    let first = null;
    for (const def of missing) {
      const el = form.elements[def.key]; if (!el) continue;
      const slot = app.querySelector(`#card-err-${def.key}`); if (slot) slot.textContent = `請填寫「${def.label}」`;
      el.setAttribute("aria-invalid", "true");
      const d = el.closest("details"); if (d) d.open = true;
      first ??= el;
    }
    say(`還有 ${missing.length} 個欄位沒填，請看標示的欄位。`);
    return first?.focus();
  }
  await mutate({ type: "journey:save-card", taskId: cur.taskId, fields: cur.fields });
  say("工作流程卡已儲存。");
  go("cards");
}

// 工作流程卡總覽：六個技能各一列。有卡的可以查看或修改；做完還沒整理的可以整理；還沒做的先去練習。
function cardsOverview() {
  const j = state.journey;
  const rows = Object.values(TASKS).sort((a, b) => a.id.localeCompare(b.id)).map(t => {
    const sub = j.submissions.find(s => s.taskId === t.id);
    const c = j.cards[t.id];
    const code = t.id.toUpperCase();
    const status = c ? `<span class="jl-pill">已整理</span>` : sub ? `<span class="jl-pill">待整理</span>` : `<span class="jl-pill">尚未練習</span>`;
    const body = c ? `<p class="jl-muted">${escape(c.fields.name ?? "")}・${escape(c.fields.source ?? "")}・${escape(fmtDate.format(new Date(c.savedAt)))}</p>`
      : sub ? `<p class="jl-muted">練習已提交，還沒整理成卡片。</p>` : `<p class="jl-muted">完成這個技能的練習後，可以整理成卡片。</p>`;
    const act = c ? button("journey-card", "查看或修改", "secondary", { id: t.id })
      : sub ? button("journey-card", "整理成工作流程卡", "primary", { id: t.id })
      : link(`scenario-${t.id}`, "前往練習", "ghost");
    return `<li class="mr-card cd-row" data-card="${escape(t.id)}"><span class="jl-pill">${code}</span><div class="cd-main"><strong>${escape(t.title)}</strong>${body}</div>${status}${act}</li>`;
  });
  const made = Object.keys(j.cards).length;
  return `<div class="jl-student jl-side flow-page card-page">${contextBar()}
    <header><h1>工作流程卡</h1><p class="jl-muted">完成練習後，把做法整理成下次可以重用的卡片。已整理 ${made}／${rows.length} 張。</p></header>
    <section class="jl-panel"><ul class="mr-card-list">${rows.join("")}</ul></section></div>`;
}
registerPage("card", guard("student", card));
registerPage("cards", guard("student", cardsOverview));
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
