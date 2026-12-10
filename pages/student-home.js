// 學員首頁。只讀 view-model，不註冊路由、不修改狀態。
import { escape, button, link } from "../core.js";
import { icon } from "../icons.js";

const stateText = n => n.lit ? "已點亮" : n.status === "soon" ? "即將開放" : n.status === "progress" ? "進行中" : "未點亮";

// 只讀的技能清單（六個技能各一列），同時供成果頁與學員首頁使用，不碰資料與 DOM。
// compact＝只顯示名稱與狀態（學員首頁側欄）；否則多顯示「做了幾分鐘版」。
export function skillListView(nodes, prefix = "mr", compact = false) {
  if (!nodes.length) return '<p class="jl-muted">還沒有技能紀錄，完成練習後會顯示在這裡。</p>';
  return `<ul class="jl-skill-list${compact ? " compact" : ""}" aria-label="技能累積成果">${nodes.map((n, i) => `<li class="jl-skill-row ${n.lit ? "lit" : n.status === "soon" ? "soon" : n.status === "progress" ? "progress" : "unlit"}">
    <button type="button" class="jl-node-btn" data-action="journey-skill" data-id="${escape(n.skillId)}" aria-label="${escape(n.name)}，${stateText(n)}，查看作品與下一步">
    <span class="jl-node-medal" aria-hidden="true">${n.lit ? icon("check") : `<b>${escape(n.code ?? i + 1)}</b>`}</span>
    <span class="jl-skill-copy"><strong id="${prefix}-skill-${i}">${escape(n.name)}</strong>${compact ? "" : `<small>${n.lit ? `已完成・${n.minutes} 分鐘版` : n.status === "soon" ? "這一輪還沒開放" : n.status === "progress" ? "草稿已保留，可繼續" : "可選 15 或 30 分鐘版"}</small>`}</span>
    <span class="jl-skill-state">${stateText(n)}</span></button></li>`).join("")}</ul>`;
}

export function studentHomeView(vm) {
  const { student, track, practice, skills, submissions } = vm;
  const submitted = practice.status === "submitted";
  const underway = practice.status === "in-progress";
  const ready = practice.available !== false;
  const action = !ready ? button("journey-start", "這一輪還沒開放", "secondary", { disabled: true })
    : submitted ? link("my-results", "到我的成果", "primary")
    : button(underway ? "journey-continue" : "journey-start", underway ? "繼續練習" : "開始練習", "primary", { id: escape(practice.taskId) });
  const status = submitted ? "目前開放的練習都完成了" : underway ? "繼續上次練習" : ready ? "你的下一個練習" : "尚未開放";
  const description = submitted ? "可以回頭看自己的 Skill、作品和飾品，新的練習開放後會出現在這裡。"
    : underway ? `第 ${Math.min(practice.step + 1, practice.totalSteps)} 步／共 ${practice.totalSteps} 步${practice.hasDraft ? "，草稿已保留" : ""}`
    : practice.minutes.length > 1 ? `一個工作情境・${practice.minutes.join(" 或 ")} 分鐘・產出可重複使用的工作流。` : `一個工作情境・${practice.minutes[0]} 分鐘・產出可重複使用的工作流。`;
  const versionLines = ready && practice.versions?.length > 1 && !submitted ? `<ul class="sh-versions">${practice.versions.map(v => `<li><strong>${v.minutes} 分鐘版</strong>：${escape(v.brief)}</li>`).join("")}</ul>` : "";
  const units = track.units.map((u, i) => {
    const go = u.status === "current" && u.taskId;
    const inner = `<span class="sh-unit-no" aria-hidden="true">${u.status === "done" ? icon("check") : u.status === "locked" ? icon("lock") : i + 1}</span>
    <span class="sh-unit-name">${escape(u.title)}<small>${u.status === "done" ? "已完成" : u.status === "current" ? (u.draft ? "草稿已保留，可以繼續" : "可以練習") : "這一輪還沒開放"}</small></span>
    <span class="sh-unit-state">${u.status === "done" ? "已完成" : u.status === "current" ? (u.draft ? "繼續練習" : "開始練習") : "即將開放"}</span>`;
    return go ? `<li class="sh-unit ${escape(u.status)} go"><a href="#scenario-${escape(u.taskId)}" class="sh-unit-link">${inner}</a></li>` : `<li class="sh-unit ${escape(u.status)}">${inner}</li>`;
  }).join("");
  return `<div class="student-home jl-student jl-side jl-aurora">
    <div class="jl-context"><span>${escape(vm.className)}</span><span class="jl-demo">示範學習空間 · ${escape(student.name)}</span></div>
    <header class="sh-welcome"><div><h1>今天，練習一件工作。</h1><p><span class="nb">每次練習，</span><span class="nb">留下一份自己的成果。</span></p></div>
      <div class="sh-welcome-art" aria-hidden="true"><img class="sh-capsule" src="img/gacha/ball-star.webp" width="110" height="110" alt=""><span class="sh-fox"><img src="img/mascot/lucky-fox-draw.png" alt="" width="740" height="400"></span></div>
    </header>
    <section class="sh-resume jl-panel" aria-labelledby="sh-practice-title"><span class="jl-icon-box" aria-hidden="true">${icon(submitted ? "check" : "list")}</span>
      <div class="sh-resume-copy"><p class="jl-overline">${status}</p><h2 id="sh-practice-title">${submitted ? "<span class=\"nb\">做得好，</span><span class=\"nb\">作品都留在「我的成果」</span>" : escape(practice.title)}</h2><p>${description}</p>${versionLines}</div>${action}
    </section>
    <div class="sh-dashboard"><section class="jl-panel sh-learning" aria-labelledby="sh-units-title">
      <div class="jl-section-title"><h2 id="sh-units-title">我的學習單元</h2><span class="jl-pill">${escape(track.title)}</span></div>
      <p class="jl-muted">六個技能由你自己選，每個技能先做一次 15 或 30 分鐘版，做完 15 分鐘版還可以補做 30 分鐘版，把練習累積成看得見的能力。</p>
      <ol class="sh-units">${units}</ol>
      <div class="sh-duration">${icon("clock")}<span>目前練習預估 ${practice.minutes.join("／")} 分鐘</span></div>
    </section>
    <aside class="jl-panel sh-progress" aria-labelledby="sh-progress-title"><h2 id="sh-progress-title">我的學習進度</h2>
      <div class="sh-progress-number"><strong>${track.doneCount}<span>／${track.total}</span></strong><span>個技能已完成</span></div>
      <div class="sh-bar" role="progressbar" aria-label="單元完成進度" aria-valuenow="${track.percent}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0, Math.min(100, track.percent))}%"></i></div>
      <div class="sh-progress-meta"><span>${track.percent}% 完成</span><span>${submissions.length} 份作品</span></div>
      <ol class="sh-units sh-progress-units" aria-label="六個技能的完成狀況">${skills.map(k => `<li class="sh-unit ${k.lit ? "done" : k.status === "progress" ? "current" : "locked"}">
        <span class="sh-unit-no" aria-hidden="true">${k.lit ? icon("check") : icon(k.status === "progress" ? "list" : "lock")}</span>
        <span class="sh-unit-name">${escape(k.name)}<small>${escape(k.code)}</small></span>
        <span class="sh-unit-state">${k.lit ? "已點亮" : k.status === "progress" ? "進行中" : k.status === "soon" ? "即將開放" : "未點亮"}</span></li>`).join("")}</ol>
      ${link("my-results", `查看我的成果 ${icon("external")}`, "text")}
    </aside></div>
    <section class="jl-panel sh-method" aria-labelledby="sh-method-title"><div><h2 id="sh-method-title">學習成果，成為工作方法</h2><p>完成練習後，把做法存成可重複使用的 Skill，成果會留在「我的成果」。</p></div>${link("my-results", "查看我的成果", "secondary")}</section>
  </div>`;
}
