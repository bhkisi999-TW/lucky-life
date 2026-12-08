// 培訓單位：班級總覽、學員作品（與學員端讀同一筆提交資料；淺色版型）
import { selectTrainerOverview, selectTrainerWorks } from "../journey.js";
import { state, fmtDate, escape, button, link, registerPage } from "../core.js";
import { guard, contextBar } from "./journey-shared.js";

const bar = (pct, label) => `<div class="sh-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${escape(label)}"><i style="width:${pct}%"></i></div>`;

// 培訓成效儀表板（版型參考同學的「一頁式儀表板」示意圖；數字全為示範資料，不是真實成效）
const DEMO = {
  trainees: 4,
  workflows: [{ name: "廣告成效分析", before: 120, after: 45 }, { name: "行銷週報製作", before: 90, after: 30 }],
  runsEach: 4,
  funnel: [["參與培訓", 4], ["完成教材", 3], ["獨立提交", 3], ["驗收通過", 2], ["實際應用", 2], ["跨情境複用", 1]],
  review: { passed: 2, pending: 1, missing: 1 },
  skills: ["問題定義", "提示詞", "資料清理", "數據分析", "工作流設計", "成果驗證"],
  matrix: [[1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 1, 1], [1, 1, 1, 1, 0, 0], [1, 0, 0, 0, 0, 0]],
};
const pct = (n, d) => d ? Math.round(n / d * 100) : 0;
const f1 = n => (Math.round(n * 10) / 10).toString();

function overview() {
  const D = DEMO, N = D.trainees;
  const saved = D.workflows.reduce((a, w) => a + (w.before - w.after) * D.runsEach, 0) / 60;
  const applied = D.funnel.find(f => f[0] === "實際應用")[1];
  const { passed, pending, missing } = D.review;
  const reviewed = passed + pending, assigned = passed + pending + missing;
  const cells = D.matrix.flat(), okCount = cells.filter(Boolean).length;
  const maxMin = Math.max(...D.workflows.map(w => w.before));
  const kpi = (t, v, s, warn) => `<div class="td-kpi${warn ? " warn" : ""}"><div class="t">${t}</div><div class="v">${v}</div><div class="s">${s}</div></div>`;
  const cmp = D.workflows.map(w => `<div class="td-cmp"><div class="n">${escape(w.name)}</div><div class="bars">
    <div class="row"><b style="width:${w.before / maxMin * 100}%"></b>${w.before}</div>
    <div class="row after"><b style="width:${w.after / maxMin * 100}%"></b>${w.after}</div></div>
    <div class="d">−${f1((w.before - w.after) / w.before * 100)}%</div></div>`).join("");
  const fun = D.funnel.map(([n, c]) => `<div class="td-fun${n === "實際應用" ? " hi" : ""}${n === "跨情境複用" ? " am" : ""}"><span>${n}</span><div class="tr"><b style="width:${pct(c, N)}%"></b></div><span class="p">${c}/${N} ${pct(c, N)}%</span></div>`).join("");
  const head = `<div></div>${D.skills.map(s => `<div class="h">${s}</div>`).join("")}`;
  const rows = D.matrix.map((r, i) => `<div class="lab">學員 0${i + 1}</div>${r.map(v => `<div class="c ${v ? "ok" : "pd"}">${v ? "✓" : "待"}</div>`).join("")}`).join("");
  const rates = D.skills.map((_, c) => { const p = pct(D.matrix.filter(r => r[c]).length, N); return `<div class="rate${p <= 50 ? " a" : ""}">${p}%</div>`; }).join("");
  const stat = (cls, label, n) => `<div><div class="l"><i class="${cls}"></i>${label}</div><div class="pc ${cls}">${pct(n, assigned)}%</div></div>`;
  const defs = [
    ["已驗證節省工時", "實際執行且品質合格的淨節省工時", "原工時、實際工時（含人工校核）、執行紀錄", `Σ（基準分鐘－實際分鐘）÷ 60 = ${f1(saved)} 小時`, 1],
    ["實際工作應用率", "有實際使用紀錄的培訓員工占比", `已應用 ${applied} 人／培訓 ${N} 人（人數去重）`, `${applied} ÷ ${N} × 100% = ${pct(applied, N)}%`, 1],
    ["工作流驗收通過率", "已審查作品中符合標準的比例", `通過 ${passed}、待補件 ${pending}；未提交 ${missing} 不計入分母`, `${passed} ÷ ${reviewed} × 100% ≈ ${pct(passed, reviewed)}%`, 1],
    ["技能實作達成率", "指派技能中通過實作驗收的比例", `${okCount} 項通過／${cells.length} 項指派（${N} 人×${D.skills.length} 技能）`, `${okCount} ÷ ${cells.length} × 100% ≈ ${pct(okCount, cells.length)}%`, 1],
    ["單次作業時間節省率", "相同工作範圍及品質的耗時下降比例", D.workflows.map(w => `${w.name} ${w.before}→${w.after}`).join("；") + " 分鐘", `(前－後) ÷ 前 × 100% = ${D.workflows.map(w => f1((w.before - w.after) / w.before * 100) + "%").join("、")}`],
    ["學習階段轉化率", "同一批員工各階段達成人數占比", `依序 ${D.funnel.map(f => f[1]).join("、")} 人`, `各階段去重人數 ÷ ${N} × 100%`],
    ["驗收狀態占比", "各狀態占全部指派作品的比例", `通過 ${passed}、待補件 ${pending}、未提交 ${missing}；指派 ${assigned} 份`, `各狀態份數 ÷ ${assigned} × 100% = ${[passed, pending, missing].map(n => pct(n, assigned)).join("/")}%`],
    ["單項技能通過率", "單項技能通過人數占指派該技能人數", `各技能通過人數 ${D.skills.map((_, c) => D.matrix.filter(r => r[c]).length).join("、")}`, `通過人數 ÷ ${N} × 100% = ${D.skills.map((_, c) => pct(D.matrix.filter(r => r[c]).length, N)).join("/")}%`],
  ].map(r => `<tr><td${r[4] ? ' class="g"' : ""}>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("");
  return `<div class="jl-student trainer-page td-page">
    <div class="jl-context"><span>${escape(selectTrainerOverview(state).className)}</span><span class="jl-demo">培訓單位 · 示範數據</span></div>
    <header><h1>培訓成效總覽</h1><p class="jl-muted">${N} 位行銷員工・${D.skills.length} 項技能・4 週。以下數字為示範資料，不是真實成效。</p></header>
    <section class="td-kpis" aria-label="關鍵指標">
      ${kpi("已驗證節省工時", `${saved.toFixed(1)} 小時`, `${D.workflows.length} 項工作流・各 ${D.runsEach} 次`)}
      ${kpi("實際工作應用率", `${pct(applied, N)}%`, `${applied} / ${N} 人`, true)}
      ${kpi("工作流驗收通過率", `${pct(passed, reviewed)}%`, `${passed} / ${reviewed} 份已審查`)}
      ${kpi("技能實作達成率", `${pct(okCount, cells.length)}%`, `${okCount} / ${cells.length} 項`)}
    </section>
    <div class="td-grid">
      <section class="td-card"><h2>01 工作效率改善</h2><div class="td-legend"><span><i class="b"></i>改善前</span><span><i class="a"></i>改善後</span><span class="r">分鐘／次</span></div>${cmp}</section>
      <section class="td-card"><h2>02 學習到工作落地</h2>${fun}</section>
      <section class="td-card"><h2>03 工作流驗收狀態</h2>
        <div class="td-stack" style="grid-template-columns:${passed}fr ${pending}fr ${missing}fr"><div class="s1">${passed} 份</div><div class="s2">${pending} 份</div><div class="s3">${missing} 份</div></div>
        <div class="td-leg3">${stat("c1", "已通過", passed)}${stat("c2", "待補件", pending)}${stat("c3", "未提交", missing)}</div>
        <p class="td-note">已審查通過率 ${pct(passed, reviewed)}%（${passed}/${reviewed}）｜指派作品通過占比 ${pct(passed, assigned)}%（${passed}/${assigned}）</p></section>
      <section class="td-card"><h2>04 行銷技能實作</h2><div class="td-legend"><span class="r">✓ 通過　待：待驗收</span></div>
        <div class="td-mx">${head}${rows}<div class="lab"><b>通過率</b></div>${rates}</div></section>
    </div>
    <section class="td-defs" aria-label="指標定義與計算方式"><div class="td-sec"><h2>指標定義與計算方式</h2><span>${N} 位行銷員工・${D.skills.length} 項技能・4 週｜示範數據</span></div>
      <div class="td-tw"><table><thead><tr><th>指標</th><th>定義</th><th>資料內容</th><th>公式／結果</th></tr></thead><tbody>${defs}</tbody></table></div>
      <p class="td-foot">工時示例：${D.workflows.map(w => `(${w.before}−${w.after})×${D.runsEach}`).join(" + ")} = ${saved * 60} 分鐘 = ${f1(saved)} 小時；實際工時須包含人工校驗、返工等必要作業。<br>橘色＝優先追蹤（非未達標門檻）；驗收口徑：同等工作量及品質、實際紀錄、主管確認；負節省保留；分母為 0 顯示「尚無資料」；不得將待補件視為已通過。</p></section>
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
