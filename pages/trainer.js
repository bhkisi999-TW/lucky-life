// 培訓單位：班級總覽、學員作品（與學員端讀同一筆提交資料；淺色版型）
import { selectTrainerOverview, selectTrainerWorks } from "../journey.js";
import { state, fmtDate, escape, button, link, registerPage } from "../core.js";
import { guard, contextBar } from "./journey-shared.js";

const bar = (pct, label) => `<div class="sh-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${escape(label)}"><i style="width:${pct}%"></i></div>`;

function overview() {
  const vm = selectTrainerOverview(state);
  const t = vm.totals;
  const rows = vm.students.map(s => `<li class="tr-student" data-student="${s.id}">
    <div class="tr-student-main"><div class="tr-student-top"><h3>${escape(s.name)}</h3><span class="jl-pill">${escape(s.status)}</span>${s.live ? "" : `<span class="jl-pill mute">示範名單</span>`}</div>
    ${bar(s.percent, `${s.name} 單元進度`)}
    <p class="jl-muted">${escape(vm.track.title)}　${s.doneCount}／${s.total} 個技能${s.live ? `　已提交作品 ${s.submitted} 份${s.lastSubmittedAt ? `（${fmtDate.format(new Date(s.lastSubmittedAt))}）` : ""}` : ""}</p></div>
    ${s.live && s.submitted ? link("trainer-works", "看作品", "secondary") : ""}</li>`).join("");
  return `<div class="jl-student trainer-page">
    <div class="jl-context"><span>${escape(vm.className)}</span><span class="jl-demo">培訓單位 · 示範資料</span></div>
    <header><h1>班級總覽</h1><p class="jl-muted">${escape(vm.track.title)}　只有「學員 01」是即時資料，其餘為示範名單。</p></header>
    <section class="tr-totals" aria-label="班級統計">
      <div class="jl-panel"><strong>${t.students}</strong><span>學員人數</span><small>${t.students - t.demoStudents} 位即時資料、${t.demoStudents} 位示範名單</small></div>
      <div class="jl-panel"><strong>${t.finished}／${t.students}</strong><span>位完成全部 ${vm.track.open} 項技能</span><small>含示範名單</small></div>
      <div class="jl-panel"><strong>${t.submissions}</strong><span>份已提交作品</span><small>只計即時學員的提交</small></div>
      <div class="jl-panel"><strong>${t.averagePercent}%</strong><span>平均進度</span><small>${t.students} 位學員、含示範名單</small></div>
    </section>
    <section class="jl-panel" aria-label="學員進度"><h2>學員進度</h2><ul class="tr-students">${rows}</ul></section>
  </div>`;
}

function works() {
  const { works } = selectTrainerWorks(state);
  const items = works.map(w => `<li class="mr-work" data-work="${w.id}"><div class="mr-work-copy"><div class="mr-work-top"><h3>${escape(w.title)}</h3><span class="jl-status">已提交</span></div>
    <p>${escape(w.summary)}</p>
    <div class="mr-work-meta"><span>${escape(w.studentName)}</span><span>${escape(w.skillName)}</span><time datetime="${escape(w.submittedAt)}">${fmtDate.format(new Date(w.submittedAt))}</time><span>${w.minutes} 分鐘版</span></div></div>
    ${button("journey-view-work", "查看作品", "secondary", { id: w.id })}</li>`).join("");
  return `<div class="jl-student trainer-page">
    <div class="jl-context"><span>${escape(selectTrainerOverview(state).className)}</span><span class="jl-demo">培訓單位 · 示範資料</span></div>
    <header><h1>學員作品</h1><p class="jl-muted">學員提交的作品會顯示在這裡。</p></header>
    <section class="jl-panel" aria-label="作品列表">${items ? `<ul class="mr-works">${items}</ul>` : `<h3>目前還沒有學員提交作品</h3><div class="actions">${link("trainer-overview", "回班級總覽", "secondary")}</div>`}</section>
  </div>`;
}

registerPage("trainer-overview", guard("trainer", overview));
registerPage("trainer-works", guard("trainer", works));
