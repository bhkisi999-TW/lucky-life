// 工作情境頁：工作情境、素材、15／30 分鐘兩個版本的任務與驗收清單、職務依據；按「開始練習」進流程卡
import { TASKS, SKILLS, practiceOf, currentTaskId, versionOf, entryOf } from "../journey.js";
import { state, mutate, go, routeParam, escape, button, link, registerPage, registerActions } from "../core.js";
import { guard, contextBar, materialsHTML, sourcesHTML } from "./journey-shared.js";

const steps = text => `<ol class="sc-ai">${text.split("→").map(x => `<li>${escape(x.trim())}</li>`).join("")}</ol>`;

function scenario() {
  const task = TASKS[routeParam() || currentTaskId(state.journey)];
  if (!task) return `<div class="jl-student jl-side">${contextBar()}<section class="jl-panel"><h2>找不到這個練習</h2><p class="jl-muted">這個技能這一輪還沒開放。</p><div class="actions">${link("student-home", "回學員首頁")}</div></section></div>`;
  const p = practiceOf(state.journey, task.id);
  const minutes = state.journey.flows[task.id]?.minutes ?? task.minutes[0];
  const opts = task.minutes.map(m => `<label><input type="radio" name="minutes" value="${m}"${m === minutes ? " checked" : ""}><span>${m} 分鐘</span></label>`).join("");
  const action = p.status === "submitted" ? `<p class="jl-muted">你已提交這份練習。</p>${link("my-results", "到我的成果查看", "primary")}`
    : p.status === "in-progress" ? `${button("journey-begin", "繼續練習", "primary", { id: task.id })}<span class="jl-muted">已保留草稿，會回到第 ${p.step + 1} 步。</span>`
    : button("journey-begin", "開始練習", "primary", { id: task.id });
  const versions = task.minutes.map(m => {
    const v = versionOf(task, m);
    return `<details class="sc-ver" data-minutes="${m}" open><summary><strong>${m} 分鐘版</strong>　${escape(v.title)}<small>${escape(v.code)}</small></summary>
      <p>${escape(v.brief)}</p>
      <h3>AI 協作步驟</h3>${steps(v.aiSteps)}
      <h3>提交成果</h3><p>${escape(v.deliverable)}</p>
      <h3>驗收勾選清單</h3><ol class="sc-check">${v.checklist.map(c => `<li>${escape(c.text)}</li>`).join("")}</ol></details>`;
  }).join("");
  const wb = task.minutes.some(m => versionOf(task, m).workbench);
  const goals = wb ? `<h3>本次學習目標（15 分鐘版）</h3><ol class="sc-goals"><li><b>2 分</b>理解情境</li><li><b>4 分</b>組裝指令</li><li><b>5 分</b>平台內執行與驗證</li><li><b>4 分</b>儲存與重用</li></ol>
      <p class="jl-muted">AI 教練會一步步帶你做，不需要切換其他 AI 工具；最後把做法存成可重複使用的 Skill。</p>` : "";
  return `<div class="jl-student jl-side scenario-page">
    ${contextBar()}
    <header class="sc-head"><p class="jl-overline">${escape(SKILLS[task.skillId].code)}・練習用模擬資料</p><h1>${escape(task.title)}</h1><p class="jl-muted">不是只完成一份作業，而是留下下週仍可使用的 AI 協作方法。</p></header>
    <div class="sc-grid">
    <div class="sc-col">
      <section class="jl-panel" aria-labelledby="sc-bg"><h2 id="sc-bg">工作情境</h2><p>${escape(task.scenario.background)}</p>
        <h3>原始流程</h3><p>${escape(task.flow)}</p></section>
      <section class="jl-panel" aria-labelledby="sc-mat"><h2 id="sc-mat">練習素材</h2>${materialsHTML(task.materials)}</section>
      <section class="jl-panel" aria-labelledby="sc-src"><h2 id="sc-src">職務依據與出處</h2>${sourcesHTML(task)}</section>
    </div>
    <div class="sc-col">
      <section class="jl-panel" aria-labelledby="sc-time"><h2 id="sc-time">選擇練習時間</h2>
        ${p.status === "submitted" ? "" : `<div class="jl-seg" role="radiogroup" aria-label="選擇練習版本" id="minutes-group">${opts}</div>`}
        ${goals}${versions}
        <div class="actions">${action}${link("student-home", "回學員首頁", "ghost")}</div></section>
    </div></div>
  </div>`;
}

registerPage("scenario", guard("student", scenario));
registerActions({
  "journey-begin": async id => {
    const picked = document.querySelector("#minutes-group input:checked")?.value;
    const flow = state.journey.flows[id];
    await mutate({ type: "journey:save-draft", taskId: id, step: flow?.step ?? 0, minutes: picked ? Number(picked) : flow?.minutes });
    go(`${entryOf(id, picked ? Number(picked) : flow?.minutes)}-${id}`);
  },
});
