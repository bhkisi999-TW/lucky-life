// 培訓單位：班級總覽、學員作品（與學員端讀同一筆提交資料）
import { selectTrainerOverview, selectTrainerWorks } from "../journey.js";
import { state, fmtDate, escape, tag, button, link, pageHead, registerPage } from "../core.js";
import { guard } from "./journey-shared.js";

function overview() {
  const vm = selectTrainerOverview(state);
  const t = vm.totals;
  const rows = vm.students.map(s => `<article class="item-card tr-student" data-student="${s.id}">
    <div><div class="tags">${tag(escape(s.status), s.status === "完成" ? "success" : "mute")} ${s.live ? "" : tag("示範名單", "mute")}</div>
    <h3>${escape(s.name)}</h3>
    <div class="sh-bar" role="progressbar" aria-valuenow="${s.percent}" aria-valuemin="0" aria-valuemax="100" aria-label="${escape(s.name)} 單元進度"><i style="width:${s.percent}%"></i></div>
    <p>${escape(vm.track.title)}　${s.doneCount}／${s.total} 單元　${s.live ? `已提交作品 ${s.submitted} 份${s.lastSubmittedAt ? `（${fmtDate.format(new Date(s.lastSubmittedAt))}）` : ""}` : ""}</p></div>
    ${s.live && s.submitted ? link("trainer-works", "看作品", "secondary") : ""}</article>`).join("");
  return `<div class="trainer-page">
    ${pageHead("培訓單位", "班級總覽", `${escape(vm.className)}・${escape(vm.track.title)}　${tag("示範資料", "mute")}`)}
    <section class="tr-totals" aria-label="班級統計">
      <div class="item-card single"><strong>${t.students}</strong><span>學員人數</span></div>
      <div class="item-card single"><strong>${t.finished}</strong><span>已完成 3 單元</span></div>
      <div class="item-card single"><strong>${t.submissions}</strong><span>已提交作品</span></div>
      <div class="item-card single"><strong>${t.averagePercent}%</strong><span>平均進度</span></div>
    </section>
    <div class="item-list">${rows}</div>
    <p class="hint">只有「學員 01」是即時資料，其餘為示範名單。</p>
  </div>`;
}

function works() {
  const { works } = selectTrainerWorks(state);
  const items = works.map(w => `<article class="item-card" data-work="${w.id}"><div><div class="tags">${tag(escape(w.studentName), "rare")} ${tag(escape(w.trackTitle), "mute")} ${tag(escape(w.skillName), "gold")}</div>
    <h3>${escape(w.title)}</h3><p>${escape(w.summary)}</p><p class="hint">提交於 ${fmtDate.format(new Date(w.submittedAt))}（${w.minutes} 分鐘版）</p></div>
    ${button("journey-view-work", "查看作品", "secondary", { id: w.id })}</article>`).join("");
  return `<div class="trainer-page">
    ${pageHead("培訓單位", "學員作品", "學員提交的作品會顯示在這裡。")}
    <div class="item-list">${items || `<div class="empty"><strong>目前還沒有學員提交作品</strong>${link("trainer-overview", "回班級總覽")}</div>`}</div>
  </div>`;
}

registerPage("trainer-overview", guard("trainer", overview));
registerPage("trainer-works", guard("trainer", works));
