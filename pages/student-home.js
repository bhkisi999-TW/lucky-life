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
  const { student, track, practice, skills, eligibility, collection, submissions } = vm;
  const submitted = practice.status === "submitted";
  const underway = practice.status === "in-progress";
  const work = submissions.find(s => s.taskId === practice.taskId) ?? submissions[0];
  const ready = practice.available !== false;
  const draw = eligibility.items.find(e => !e.used);
  const action = !ready ? button("journey-start", "這一輪還沒開放", "secondary", { disabled: true })
    : submitted ? button("journey-view-work", "查看作品", "primary", { id: escape(work?.id), disabled: !work })
    : button(underway ? "journey-continue" : "journey-start", underway ? "繼續練習" : "開始練習", "primary", { id: escape(practice.taskId) });
  const status = submitted ? "已提交作品" : underway ? "繼續上次練習" : ready ? "你的下一個練習" : "尚未開放";
  const description = submitted ? "作品已保留在「我的成果」，隨時可以回看。"
    : underway ? `第 ${Math.min(practice.step + 1, practice.totalSteps)} 步／共 ${practice.totalSteps} 步${practice.hasDraft ? "，草稿已保留" : ""}`
    : practice.minutes.length > 1 ? `一個工作情境・${practice.minutes.join(" 或 ")} 分鐘・產出可重複使用的工作流。` : `一個工作情境・${practice.minutes[0]} 分鐘・產出可重複使用的工作流。`;
  const units = track.units.map((u, i) => `<li class="sh-unit ${escape(u.status)}">
    <span class="sh-unit-no" aria-hidden="true">${u.status === "done" ? icon("check") : u.status === "locked" ? icon("lock") : i + 1}</span>
    <span class="sh-unit-name">${escape(u.title)}<small>${u.status === "done" ? "已完成" : u.status === "current" ? "可以練習" : "這一輪還沒開放"}</small></span>
    <span class="sh-unit-state">${u.status === "done" ? "已完成" : u.status === "current" ? "待完成" : "即將開放"}</span>
  </li>`).join("");
  return `<div class="student-home jl-student jl-side jl-aurora">
    <div class="jl-context"><span>${escape(vm.className)}</span><span class="jl-demo">示範學習空間 · ${escape(student.name)}</span></div>
    <header class="sh-welcome"><div><h1>今天，練習一件工作。</h1><p>每次練習，留下一份自己的成果。</p></div>
      <div class="sh-welcome-art" aria-hidden="true"><img class="sh-capsule" src="img/gacha/ball-star.webp" width="110" height="110" alt=""><span class="sh-fox"><img src="img/mascot/lucky-fox-draw.png" alt="" width="740" height="400"></span></div>
    </header>
    <section class="sh-resume jl-panel" aria-labelledby="sh-practice-title"><span class="jl-icon-box" aria-hidden="true">${icon(submitted ? "check" : "list")}</span>
      <div class="sh-resume-copy"><p class="jl-overline">${status}</p><h2 id="sh-practice-title">${escape(practice.title)}</h2><p>${description}</p></div>${action}
    </section>
    <div class="sh-dashboard"><section class="jl-panel sh-learning" aria-labelledby="sh-units-title">
      <div class="jl-section-title"><h2 id="sh-units-title">我的學習單元</h2><span class="jl-pill">${escape(track.title)}</span></div>
      <p class="jl-muted">六個技能由你自己選，每個技能做一次 15 或 30 分鐘版，把練習累積成看得見的能力。</p>
      <ol class="sh-units">${units}</ol>
      <div class="sh-duration">${icon("clock")}<span>目前練習預估 ${practice.minutes.join("／")} 分鐘</span></div>
    </section>
    <aside class="jl-panel sh-progress" aria-labelledby="sh-progress-title"><h2 id="sh-progress-title">我的學習進度</h2>
      <div class="sh-progress-number"><strong>${track.doneCount}<span>／${track.total}</span></strong><span>個技能已完成</span></div>
      <div class="sh-bar" role="progressbar" aria-label="單元完成進度" aria-valuenow="${track.percent}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0, Math.min(100, track.percent))}%"></i></div>
      <div class="sh-progress-meta"><span>${track.percent}% 完成</span><span>${submissions.length} 份作品</span></div>
      <h3>正在累積的技能</h3>${skillListView(skills.map(s => ({ skillId: s.id, name: s.name, code: s.code, lit: s.lit, status: s.status })), "sh", true)}
      ${link("my-results", `查看我的成果 ${icon("external")}`, "text")}
    </aside></div>
    <section class="jl-panel sh-method" aria-labelledby="sh-method-title"><div><h2 id="sh-method-title">學習成果，成為工作方法</h2><p>完成練習後，把做法存成可重複使用的 Skill，成果會留在「我的成果」。</p></div>${link("my-results", "查看我的成果", "secondary")}</section>
    <section class="jl-panel sh-milestone" aria-labelledby="sh-milestone-title"><img src="gacha-machine.webp" alt="Lucky Life 水晶扭蛋機" width="130" height="130" loading="lazy">
      <div><p class="jl-overline">學習里程碑</p><h2 id="sh-milestone-title">完成練習，為小屋添一件收藏。</h2><p>${draw ? `已解鎖 ${eligibility.available} 次抽取資格，看看會遇見什麼。` : collection.ownedCount ? `已收藏 ${collection.ownedCount}／${collection.total} 件物品，前往成果頁擺放收藏。` : `練習累計滿 30 分鐘，即可解鎖里程碑抽取。`}</p></div>
      <div class="sh-milestone-action">${draw ? button("journey-draw", `抽取收藏 ${icon("capsule")}`, "primary", { id: escape(draw.id) }) : link("my-results", collection.ownedCount ? "看看狐狸的小屋" : "查看成果與收藏", "secondary")}</div>
    </section>
  </div>`;
}
