// 工作情境頁：工作情境、素材、15／30 分鐘兩個版本的任務與驗收清單、職務依據；按「開始練習」進流程卡
import { TASKS, SKILLS, practiceOf, currentTaskId, versionOf, entryOf } from "../journey.js";
import { state, mutate, go, routeParam, escape, button, link, registerPage, registerActions } from "../core.js";
import { guard, contextBar, materialTableHTML } from "./journey-shared.js";

function scenario() {
  const task = TASKS[routeParam() || currentTaskId(state.journey)];
  if (!task) return `<div class="jl-student jl-side">${contextBar()}<section class="jl-panel"><h2>找不到這個練習</h2><p class="jl-muted">這個技能這一輪還沒開放。</p><div class="actions">${link("student-home", "回學員首頁")}</div></section></div>`;
  const p = practiceOf(state.journey, task.id);
  const minutes = state.journey.flows[task.id]?.minutes ?? task.minutes[0];
  const rows = task.minutes.map(m => `<label class="sc-time-row"><input type="radio" name="minutes" value="${m}"${m === minutes ? " checked" : ""}><span class="sc-time-name">${m} 分鐘</span><span class="sc-time-tag">可開始</span></label>`).join("");
  const goal = m => { const v = versionOf(task, m); return `<div class="sc-goal" data-minutes="${m}"><h3>本次學習目標</h3><p>${escape(v.aiSteps)}</p><p class="jl-muted">${escape(v.title)}：${escape(v.deliverable)}</p></div>`; };
  const action = p.status === "submitted" && !p.canUpgrade ? `<p class="jl-muted">你已提交這份練習。</p>${link("my-results", "到我的成果查看", "primary")}`
    : p.status === "submitted" && p.canUpgrade ? `<p class="jl-muted">你已完成 15 分鐘版。想用完整資料再挑戰一次，可以補做 30 分鐘版（進階）；兩份作品都會留在「我的成果」，技能只點亮一次。</p>${button("journey-upgrade", "補做 30 分鐘版", "primary", { id: task.id })}${link("my-results", "到我的成果查看", "secondary")}`
    : p.status === "in-progress" ? `${button("journey-begin", "繼續練習", "primary", { id: task.id })}<span class="jl-muted">已保留草稿：選回原本的分鐘版會回到第 ${p.step + 1} 步；選另一個分鐘版會從第 1 步開始。</span>`
    : button("journey-begin", "開始練習", "primary", { id: task.id });
  return `<div class="jl-student jl-side scenario-page">
    ${contextBar()}
    <header class="sc-head"><span class="jl-pill">${escape(SKILLS[task.skillId].code)}・練習用模擬資料</span><h1>${escape(task.title)}</h1><p class="jl-muted">不是只完成一份作業，而是留下下週仍可使用的 AI 協作方法。</p></header>
    <div class="sc-grid">
      <section class="jl-panel" aria-labelledby="sc-bg"><h2 id="sc-bg">工作情境</h2><p>${escape(task.scenario.background)}</p>
        <h3>原始流程</h3><p>${escape(task.flow)}</p>
        <h3>練習素材（模擬）</h3>${materialTableHTML(task, minutes)}${task.brandNote ? `<p class="jl-muted">${escape(task.brandNote)}</p>` : ""}</section>
      <section class="jl-panel" aria-labelledby="sc-time"><h2 id="sc-time">選擇練習時間</h2>
        ${p.status === "submitted" ? "" : `<div class="sc-times" role="radiogroup" aria-label="選擇練習版本" id="minutes-group">${rows}</div><p class="jl-muted">每個技能先做一次 15 或 30 分鐘版；做完 15 分鐘版後，還可以補做一次 30 分鐘版（進階）。</p>`}
        ${task.minutes.map(goal).join("")}
        <div class="actions">${action}${link("student-home", "回學員首頁", "ghost")}</div></section>
    </div>
  </div>`;
}

registerPage("scenario", guard("student", scenario));
registerActions({
  "journey-upgrade": async id => {
    await mutate({ type: "journey:save-draft", taskId: id, minutes: 30, step: 0 });
    go(`${entryOf(id, 30)}-${id}`);
  },
  "journey-begin": async id => {
    const picked = document.querySelector("#minutes-group input:checked")?.value;
    const flow = state.journey.flows[id];
    const changed = picked && flow && Number(picked) !== flow.minutes; // 換版時由規則決定回到哪一步（原版草稿恢復、新版從第 1 步）
    await mutate({ type: "journey:save-draft", taskId: id, ...(changed ? {} : { step: flow?.step ?? 0 }), minutes: picked ? Number(picked) : flow?.minutes });
    go(`${entryOf(id, picked ? Number(picked) : flow?.minutes)}-${id}`);
  },
});
