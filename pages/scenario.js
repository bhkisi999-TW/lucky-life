// 工作情境頁：任務背景、預估 15／30 分鐘、交付要求；按「開始練習」進流程卡
import { TASKS, practiceOf } from "../journey.js";
import { state, mutate, go, routeParam, escape, tag, button, link, pageHead, registerPage, registerActions } from "../core.js";
import { guard } from "./journey-shared.js";

function scenario() {
  const task = TASKS[routeParam()];
  if (!task) return `<div class="empty"><strong>找不到這個練習</strong>${link("student-home", "回學員首頁")}</div>`;
  const p = practiceOf(state.journey, task.id);
  const sc = task.scenario;
  const minutes = state.journey.flows[task.id]?.minutes ?? 15;
  const opts = task.minutes.map(m => `<label><input type="radio" name="minutes" value="${m}"${m === minutes ? " checked" : ""}><span>${m} 分鐘</span></label>`).join("");
  const action = !p.available ? `<p class="hint">請先完成前面的單元，才能開始這個練習。</p>`
    : p.status === "submitted" ? `<p class="hint">你已提交這份練習。</p>${link("my-results", "到我的成果查看")}`
    : p.status === "in-progress" ? `${button("journey-begin", "繼續練習", "primary", { id: task.id })}<span class="hint">已保留草稿，會回到第 ${p.step + 1} 步。</span>`
    : button("journey-begin", "開始練習", "primary", { id: task.id });
  return `<div class="scenario-page">
    ${pageHead("工作情境", escape(task.title), `${escape(sc.client)}　${tag("示範情境", "mute")}`)}
    <section class="item-card single" aria-label="任務背景"><h3>任務背景</h3><p>${escape(sc.background)}</p></section>
    <section class="item-card single" aria-label="預估時間"><h3>預估時間</h3>
      <div class="track" role="radiogroup" aria-label="選擇練習版本" id="minutes-group">${p.status === "submitted" ? "" : opts}</div>
      <ul class="sc-options">${task.minutes.map(m => `<li><strong>${m} 分鐘</strong>　${escape(sc.options[m])}</li>`).join("")}</ul></section>
    <section class="item-card single" aria-label="交付要求"><h3>交付要求</h3><ul class="sc-list">${sc.deliverables.map(d => `<li>${escape(d)}</li>`).join("")}</ul></section>
    <div class="actions">${action}${link("student-home", "回學員首頁", "ghost")}</div>
  </div>`;
}

registerPage("scenario", guard("student", scenario));
registerActions({
  "journey-begin": async id => {
    const picked = document.querySelector("#minutes-group input:checked")?.value;
    const flow = state.journey.flows[id];
    await mutate({ type: "journey:save-draft", taskId: id, step: flow?.step ?? 0, minutes: picked ? Number(picked) : flow?.minutes ?? 15 });
    go(`flow-${id}`);
  },
});
