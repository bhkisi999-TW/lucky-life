// 工作情境頁：任務背景、預估 15／30 分鐘、交付要求；按「開始練習」進流程卡
import { TASKS, practiceOf, currentTaskId } from "../journey.js";
import { state, mutate, go, routeParam, escape, button, link, registerPage, registerActions } from "../core.js";
import { guard, contextBar } from "./journey-shared.js";

function scenario() {
  const task = TASKS[routeParam() || currentTaskId(state.journey)];
  if (!task) return `<div class="jl-student jl-side">${contextBar()}<section class="jl-panel"><h2>找不到這個練習</h2><div class="actions">${link("student-home", "回學員首頁")}</div></section></div>`;
  const p = practiceOf(state.journey, task.id);
  const sc = task.scenario;
  const minutes = state.journey.flows[task.id]?.minutes ?? task.minutes[0];
  const opts = task.minutes.map(m => `<label><input type="radio" name="minutes" value="${m}"${m === minutes ? " checked" : ""}><span>${m} 分鐘</span></label>`).join("");
  const action = !p.available ? `<p class="jl-muted">請先完成前面的單元，才能開始這個練習。</p>`
    : p.status === "submitted" ? `<p class="jl-muted">你已提交這份練習。</p>${link("my-results", "到我的成果查看", "primary")}`
    : p.status === "in-progress" ? `${button("journey-begin", "繼續練習", "primary", { id: task.id })}<span class="jl-muted">已保留草稿，會回到第 ${p.step + 1} 步。</span>`
    : button("journey-begin", "開始練習", "primary", { id: task.id });
  return `<div class="jl-student jl-side scenario-page">
    ${contextBar()}
    <header><h1>${escape(task.title)}</h1><p class="jl-muted">${escape(sc.client)}　<span class="jl-pill">示範情境</span></p></header>
    <section class="jl-panel" aria-labelledby="sc-bg"><h2 id="sc-bg">任務背景</h2><p>${escape(sc.background)}</p></section>
    <section class="jl-panel" aria-labelledby="sc-time"><h2 id="sc-time">預估練習時間${task.minutes.length < 2 ? `：${task.minutes[0]} 分鐘` : ""}</h2>
      ${p.status === "submitted" || task.minutes.length < 2 ? "" : `<div class="jl-seg" role="radiogroup" aria-label="選擇練習版本" id="minutes-group">${opts}</div>`}
      <ul class="sc-options">${task.minutes.map(m => `<li><strong>${m} 分鐘</strong>　${escape(sc.options[m])}</li>`).join("")}</ul></section>
    <section class="jl-panel" aria-labelledby="sc-del"><h2 id="sc-del">交付要求</h2><ul class="sc-list">${sc.deliverables.map(d => `<li>${escape(d)}</li>`).join("")}</ul></section>
    <div class="actions">${action}${link("student-home", "回學員首頁", "ghost")}</div>
  </div>`;
}

registerPage("scenario", guard("student", scenario));
registerActions({
  "journey-begin": async id => {
    const picked = document.querySelector("#minutes-group input:checked")?.value;
    const flow = state.journey.flows[id];
    await mutate({ type: "journey:save-draft", taskId: id, step: flow?.step ?? 0, minutes: picked ? Number(picked) : flow?.minutes });
    go(`flow-${id}`);
  },
});
