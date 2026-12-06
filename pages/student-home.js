// 學員首頁：學習進度、練習狀態、技能節點、抽取資格與收藏
// 負責人：另一窗（UI）。這是整合窗先放的「可運作版本」，請直接改寫本檔與 css/student-home.css。
// 介接規格：輸入 vm = selectStudentHome(state)（見 journey.js），輸出 HTML 字串。
// 按鈕只用 data-action：journey-continue / journey-start / journey-view-work / journey-draw（data-id 見下）。
import { fmtDate, escape, tag, button, link, pageHead } from "../core.js";

const unitMark = { done: "已完成", current: "進行中", locked: "未解鎖" };

export function studentHomeView(vm) {
  const { track, practice, skills, eligibility, collection, submissions } = vm;
  const units = track.units.map((u, i) => `<li class="sh-unit ${u.status}"><span class="sh-unit-no">${i + 1}</span>
    <span>${escape(u.title)}</span>${tag(unitMark[u.status], u.status === "done" ? "success" : "mute")}</li>`).join("");
  const practiceAction = !practice.available ? button("journey-start", "請先完成前面的單元", "secondary", { id: practice.taskId, disabled: true })
    : practice.status === "submitted" ? button("journey-view-work", "查看作品", "secondary", { id: submissions[0]?.id })
    : practice.status === "in-progress" ? button("journey-continue", "繼續練習", "primary", { id: practice.taskId })
    : button("journey-start", "開始練習", "primary", { id: practice.taskId });
  const practiceText = { "not-started": "尚未開始", "in-progress": `進行中（第 ${practice.step + 1}／${practice.totalSteps} 步${practice.hasDraft ? "，有草稿" : ""}）`, submitted: "已提交" }[practice.status];
  const skillList = skills.map(s => `<li class="sh-skill${s.lit ? " lit" : ""}">${tag(s.lit ? "已點亮" : "未點亮", s.lit ? "gold" : "mute")} ${escape(s.name)}</li>`).join("");
  const draw = eligibility.items.find(i => !i.used);
  const works = submissions.map(s => `<li><span>${escape(s.title)}<small>${fmtDate.format(new Date(s.submittedAt))}</small></span>${button("journey-view-work", "查看作品", "text", { id: s.id })}</li>`).join("");
  return `<div class="student-home">
    ${pageHead("學員首頁", `${escape(vm.student.name)}，今天練一點`, `${escape(track.title)}　已完成 ${track.doneCount}／${track.total} 個單元`)}
    <section class="item-card single sh-card" aria-label="學習進度">
      <div class="tags">${tag(escape(track.title), "rare")} ${tag(`${track.percent}%`, "gold")}</div>
      <div class="sh-bar" role="progressbar" aria-valuenow="${track.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="單元進度"><i style="width:${track.percent}%"></i></div>
      <ol class="sh-units">${units}</ol>
    </section>
    <section class="item-card single sh-card" aria-label="目前練習">
      <div><div class="tags">${tag(practiceText, practice.status === "submitted" ? "success" : "mute")} ${tag(`預估 ${practice.minutes.join("／")} 分鐘`, "mute", "clock")}</div>
      <h3>${escape(practice.title)}</h3></div>
      <div class="actions">${practiceAction}</div>
    </section>
    <section class="item-card single sh-card" aria-label="技能節點"><h3>技能節點</h3><ul class="sh-skills">${skillList}</ul></section>
    <section class="item-card single sh-card" aria-label="抽取與收藏">
      <h3>里程碑抽取與收藏</h3>
      <p>收藏 ${collection.ownedCount}／${collection.total}　·　可用抽取資格 ${eligibility.available} 次</p>
      <div class="actions">${draw ? button("journey-draw", "抽取收藏", "primary", { id: draw.id }) : button("journey-draw", "完成第 3 個單元即可抽取", "secondary", { disabled: true })}
      ${link("my-results", "前往我的成果")}</div>
    </section>
    ${works ? `<section class="item-card single sh-card" aria-label="已提交作品"><h3>已提交作品</h3><ul class="sh-works">${works}</ul></section>` : ""}
  </div>`;
}
