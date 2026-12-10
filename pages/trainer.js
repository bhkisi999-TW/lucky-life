// 培訓單位：班級總覽、學員作品（與學員端讀同一筆提交資料；淺色版型）
import { selectTrainerOverview, selectTrainerDashboard, selectTrainerWorks } from "../journey.js";
import { state, fmtDate, escape, button, link, registerPage } from "../core.js";
import { guard, contextBar } from "./journey-shared.js";

const bar = (pct, label) => `<div class="sh-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${escape(label)}"><i style="width:${pct}%"></i></div>`;

// 培訓成效儀表板（版型參考同學的「一頁式儀表板」）。
// 數字只來自「學員 01」在這個瀏覽器留下的真實紀錄（selectTrainerDashboard）。
// 工時是學員自己填的「原本」與「AI 協作後預估」分鐘，尚未經培訓單位驗證，所以一律標「學員自報」；沒有紀錄的指標顯示「尚無資料」，不編數字。
const pct = (n, d) => d ? Math.round(n / d * 100) : null;
const show = (p, unit = "%") => p === null ? "尚無資料" : `${p}${unit}`;
const f1 = n => (Math.round(n * 10) / 10).toString();

function overview() {
  const D = selectTrainerDashboard(state), T = D.totals, N = D.total;
  const kpi = (t, v, s, warn) => `<div class="td-kpi${warn ? " warn" : ""}"><div class="t">${t}</div><div class="v${v === "尚無資料" ? " none" : ""}">${v}</div><div class="s">${s}</div></div>`;
  const hours = D.work.length ? `${f1(T.savedMin / 60)} 小時` : "尚無資料";
  const maxMin = Math.max(1, ...D.work.map(w => Math.max(w.before, w.after)));
  const cmp = D.work.length ? D.work.map(w => `<div class="td-cmp"><div class="n" title="${escape(w.title)}">${escape(w.code)}<small>${escape(w.title)}</small></div><div class="bars">
      <div class="row"><b style="width:${w.before / maxMin * 100}%"></b>${w.before}</div>
      <div class="row after"><b style="width:${w.after / maxMin * 100}%"></b>${w.after}</div></div>
      <div class="d${w.after > w.before ? " up" : ""}"><small>${w.after > w.before ? "增加" : "節省"}</small>${f1(Math.abs(w.before - w.after) / w.before * 100)}%</div></div>`).join("")
    : `<p class="td-none">尚無資料：還沒有作品填寫「原本需要」與「AI 協作後預估」分鐘。</p>`;
  const stages = [["開始練習", T.started], ["提交作品", T.submitted], ["填寫前後工時", T.timed], ["自動檢查全過", T.allClear], ["補做 30 分鐘版", T.upgraded]];
  const fun = stages.map(([n, c]) => `<div class="td-fun${n === "填寫前後工時" ? " hi" : ""}"><span>${n}</span><div class="tr"><b style="width:${pct(c, N)}%"></b></div><span class="p">${c}/${N} ${pct(c, N)}%</span></div>`).join("");
  const checkTotal = T.pass + T.warn + T.self;
  const stat = (cls, label, n) => `<div><div class="l"><i class="${cls}"></i>${label}</div><div class="pc ${cls}">${show(pct(n, checkTotal))}</div></div>`;
  const head = `<div></div>${D.skills.map(k => `<div class="h" title="${escape(k.name)}">${k.code}</div>`).join("")}`;
  const cell = ok => `<div class="c ${ok ? "ok" : "pd"}">${ok ? "✓" : "待"}</div>`;
  const mxRow = (label, f) => `<div class="lab">${label}</div>${D.skills.map(k => cell(f(k))).join("")}`;
  const names = D.skills.map(k => `${k.code} ${escape(k.name)}`).join("　");
  const w = D.work.length;
  const defs = [
    ["學員自報節省工時", "學員自己填的「原本」減「AI 協作後預估」分鐘加總（尚未驗證）", `原本分鐘、AI 協作後（含查核）預估分鐘；共 ${w} 份作品有填`, `Σ（原本分鐘－預估分鐘）÷ 60 = ${w ? f1(T.savedMin / 60) + " 小時" : "尚無資料"}`, 1],
    ["單次作業時間節省率", "相同工作的耗時下降比例（以各作品加總計）", `原本分鐘合計 ${T.beforeSum}、節省 ${T.savedMin} 分鐘`, `${T.savedMin} ÷ ${T.beforeSum} × 100% = ${show(T.saveRate)}`, 1],
    ["自動檢查通過率", "系統能自動判斷的驗收項目中，通過的比例", `通過 ${T.pass}、有問題 ${T.warn}；「需自己核對」${T.self} 項不計入分母`, `${T.pass} ÷ ${T.pass + T.warn} × 100% = ${show(T.autoPassRate)}`, 1],
    ["已提交作品", "學員提交的作品份數與涵蓋的技能數", `提交 ${T.works} 份、涵蓋 ${T.submitted}／${N} 項技能`, `${T.works} 份`, 1],
    ["學習階段轉化率", "各階段達成的技能數占開放技能數", stages.map(x => `${x[0]} ${x[1]}`).join("、"), `各階段技能數 ÷ ${N} × 100%`],
    ["驗收項目結果占比", "每份作品的驗收清單，各種結果的項目數占比", `通過 ${T.pass}、有問題 ${T.warn}、需自己核對 ${T.self}；共 ${checkTotal} 項`, `各結果項數 ÷ ${checkTotal} × 100%`],
    ["單項技能完成狀況", "每個技能的 15／30 分鐘版是否已提交", "各技能提交紀錄", "已提交 ✓、未提交 待"],
  ].map(r => `<tr><td${r[4] ? ' class="g"' : ""}>${r[0]}</td><td data-label="定義">${r[1]}</td><td data-label="資料內容">${r[2]}</td><td data-label="公式／結果">${r[3]}</td></tr>`).join("");
  return `<div class="jl-student trainer-page td-page">
    <div class="jl-context"><span>${escape(D.className)}</span><span class="jl-demo">培訓單位 · 示範資料</span></div>
    <header><h1>培訓成效總覽</h1><p class="jl-muted">統計${escape(D.student)}在這個瀏覽器裡的作品紀錄（含「載入示範成果」帶入的示範作品）；學員 02～04 是示範名單，沒有作品細節，不納入。<b>工時是學員自報的預估，尚未經培訓單位驗證。</b></p></header>
    <section class="td-kpis" aria-label="關鍵指標">
      ${kpi("學員自報節省工時", hours, `${w} 份作品有填前後分鐘・尚未驗證`)}
      ${kpi("單次作業時間節省率", show(T.saveRate), `節省 ${T.savedMin} ÷ 原本 ${T.beforeSum} 分鐘`, true)}
      ${kpi("自動檢查通過率", show(T.autoPassRate), `${T.pass} / ${T.pass + T.warn} 項可自動判斷`)}
      ${kpi("已提交作品", `${T.works} 份`, `涵蓋 ${T.submitted} / ${N} 項技能`)}
    </section>
    <div class="td-grid">
      <section class="td-card"><h2>01 工作效率改善</h2><div class="td-legend"><span><i class="b"></i>原本</span><span><i class="a"></i>AI 協作後預估</span><span class="r">分鐘／次・學員自報</span></div>${cmp}</section>
      <section class="td-card"><h2>02 學習歷程</h2><div class="td-bars">${fun}</div></section>
      <section class="td-card"><h2>03 驗收項目結果</h2>
        ${checkTotal ? `<div class="td-stack" style="grid-template-columns:${[T.pass, T.warn, T.self].filter(Boolean).map(n => n + "fr").join(" ")}">${[[T.pass, "s1"], [T.warn, "s2"], [T.self, "s3"]].filter(x => x[0]).map(x => `<div class="${x[1]}">${x[0]} 項</div>`).join("")}</div>` : `<p class="td-none">尚無資料：還沒有提交作品。</p>`}
        <div class="td-leg3">${stat("c1", "自動通過", T.pass)}${stat("c2", "有問題", T.warn)}${stat("c3", "需自己核對", T.self)}</div>
        <p class="td-note">這是系統的自動檢查，不是培訓單位的人工驗收。人工驗收功能目前沒有，所以不顯示「已審查」數字。</p></section>
      <section class="td-card"><h2>04 技能實作</h2><div class="td-legend"><span class="r">✓ 已提交　待：未提交</span></div>
        <div class="td-mx">${head}${mxRow("15 分鐘版", k => k.has15)}${mxRow("30 分鐘版", k => k.has30)}</div>
        <p class="td-note">${names}</p></section>
    </div>
    <section class="td-defs" aria-label="指標定義與計算方式"><div class="td-sec"><h2>指標定義與計算方式</h2><span>${escape(D.student)}・${N} 項技能・即時紀錄</span></div>
      <div class="td-tw"><table><thead><tr><th>指標</th><th>定義</th><th>資料內容</th><th>公式／結果</th></tr></thead><tbody>${defs}</tbody></table></div>
      <p class="td-foot"><b>目前系統沒有、所以沒放進來的指標：</b>「已驗證」節省工時（需要實際工時含人工校核、執行紀錄與主管確認）、實際工作應用率、跨情境複用、主管確認的驗收通過率。這些需要培訓單位另外收集真實工作紀錄與人工審查結果後才能計算。<br>負節省（預估比原本更久）照實計入；分母為 0 顯示「尚無資料」。</p></section>
    <div class="actions">${link("trainer-works", "看學員作品", "secondary")}</div>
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
