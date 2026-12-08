// AI Skill 卡：提交練習後系統自動產生，學員不用再填表；只有「個人化調整」是選填的一行。
// 頁籤名稱仍叫「工作流程卡」，頁面裡呈現的是每個技能的 AI Skill 卡。
import { TASKS, skillCardFor } from "../journey.js";
import { state, mutate, say, go, routeParam, escape, button, link, registerPage, registerActions, registerForms, app } from "../core.js";
import { guard, contextBar } from "./journey-shared.js";

const wrap = inner => `<div class="jl-student jl-side flow-page card-page">${contextBar()}${inner}</div>`;

function card() {
  const taskId = routeParam();
  const c = skillCardFor(state, taskId);
  if (!c) return wrap(`<section class="jl-panel"><h2>先提交練習，就會自動產生 AI Skill 卡</h2><p class="jl-muted">卡片會用你這次的選擇和驗算規則自動整理，不用另外填表。</p><div class="actions">${link("student-home", "回學員首頁", "primary")}</div></section>`);
  const rows = c.rows.map(([k, v]) => `<dt>${escape(k)}</dt><dd>${escape(v)}</dd>`).join("");
  const steps = c.steps.map((s, i) => `<li><span>${i + 1}</span>${escape(s)}</li>`).join("");
  return wrap(`<header><h1>AI Skill 卡</h1><p class="jl-muted">練習提交時自動產生，下次換新資料可以直接重複使用。</p></header>
    <article class="jl-panel sk-card" data-skill="${escape(taskId)}">
      <p><span class="jl-pill">${escape(c.code)}</span> <strong class="sk-name">${escape(c.name)}</strong></p>
      <h2>可重用設定</h2><dl class="sk-rows">${rows}</dl>
      <h2>工作流程</h2><ol class="sk-steps">${steps}</ol>
      <form data-form="journey-tweak" data-task="${escape(taskId)}"><label><h2>個人化調整（選填）</h2><small class="fl-hint">下次要改的地方，一行就好，例如新增渠道時先請負責人確認。</small>
        <textarea name="tweak" rows="2" maxlength="200">${escape(c.tweak)}</textarea></label>
        <div class="actions">${button("journey-skill-copy", "複製 Skill", "primary", { id: escape(taskId) })}${button("journey-tweak-save", "儲存調整", "secondary")}${button("journey-view-work", "看這次作品", "ghost", { id: escape(c.submissionId) })}${link("cards", "回工作流程卡", "ghost")}</div></form>
    </article>`);
}

async function saveTweak() {
  const form = app.querySelector("form[data-form='journey-tweak']");
  if (!form) return;
  await mutate({ type: "journey:save-tweak", taskId: form.dataset.task, tweak: form.elements.tweak.value });
  say("個人化調整已儲存。");
}

async function copySkill(id) {
  const c = skillCardFor(state, id);
  if (!c) return say("找不到這張 AI Skill 卡。");
  const form = app.querySelector("form[data-form='journey-tweak']");
  const text = form?.elements.tweak ? c.text.replace(/\n個人化調整：.*/, "").replace("\n\n完整指令：", `${form.elements.tweak.value.trim() ? `\n個人化調整：${form.elements.tweak.value.trim()}` : ""}\n\n完整指令：`) : c.text;
  try { await navigator.clipboard.writeText(text); say("已複製 Skill，可以貼到任何 AI 工具重複使用。"); }
  catch { say("這個瀏覽器不能自動複製，請改用手動選取文字。"); }
}

// 總覽：六個技能各一列。有提交就已經有 AI Skill 卡；還沒練習的先去練習。
function cardsOverview() {
  const rows = Object.values(TASKS).sort((a, b) => a.id.localeCompare(b.id)).map(t => {
    const c = skillCardFor(state, t.id);
    const code = t.id.toUpperCase();
    const body = c ? `<p class="jl-muted">${escape(c.name)}・${escape(c.code)}${c.tweak ? "・已寫個人化調整" : ""}</p>` : `<p class="jl-muted">完成這個技能的練習後，會自動產生 AI Skill 卡。</p>`;
    const act = c ? `${button("journey-card", "查看 Skill 卡", "secondary", { id: t.id })}${button("journey-skill-copy", "複製 Skill", "ghost", { id: t.id })}` : link(`scenario-${t.id}`, "前往練習", "ghost");
    return `<li class="mr-card cd-row" data-card="${escape(t.id)}"><span class="jl-pill">${code}</span><div class="cd-main"><strong>${escape(t.title)}</strong>${body}</div><span class="jl-pill">${c ? "已產生" : "尚未練習"}</span>${act}</li>`;
  });
  const made = rows.filter(r => r.includes("已產生")).length;
  return wrap(`<header><h1>工作流程卡</h1><p class="jl-muted">每完成一個技能，系統就自動產生一張 AI Skill 卡，可以直接複製重複使用。已產生 ${made}／${rows.length} 張。</p></header>
    <section class="jl-panel"><ul class="mr-card-list">${rows.join("")}</ul></section>`);
}
registerPage("card", guard("student", card));
registerPage("cards", guard("student", cardsOverview));
registerActions({
  "journey-card": id => go(`card-${id}`),
  "journey-skill-copy": copySkill,
  "journey-tweak-save": saveTweak,
});
registerForms({ "journey-tweak": saveTweak });
