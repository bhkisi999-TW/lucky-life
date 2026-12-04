// 任務頁面：我的任務、任務卡、回報、完成
// 負責人：任務組
import { topics, rarity, resources, coupons, missions } from "../content.js";
import { icon } from "../icons.js";
import { balance, isExpired, drawPlan, costFor, missionById } from "../model.js";
import {
  state, dialog, mutate, go, say, find, escape, tag, button, link, points, pageHead, modal, copy,
  registerPage, registerActions, registerForms,
} from "../core.js";
import { offerCards } from "./wallet.js";

const labels = { offered: "待接受", accepted: "已接受", doing: "進行中", review: "待驗證", completed: "已完成", skipped: "已略過" };
export const missionTags = m => `${tag(topics[m.topic].label)} ${tag(rarity[m.rarity].label, m.rarity, m.rarity === "common" ? "" : "sparkles")} ${tag(`${m.minutes} 分鐘`, "mute", "clock")} ${points(`+${m.coins}`)}`;
const missionSteps = m => `<ol class="steps">${m.steps.map(step => `<li>${step}</li>`).join("")}</ol>`;

function missionPage() {
  const now = Date.now();
  const cards = [...state.runs].reverse().map(run => {
    const m = missionById.get(run.missionId);
    const expired = isExpired(run, now);
    const status = expired ? "已逾時" : labels[run.status];
    const closed = expired || run.status === "skipped";
    return `<article class="item-card"><div><div class="tags">${missionTags(m)} ${tag(status, run.status === "completed" ? "success" : "mute")}</div>
      <h3>${m.title}</h3><p>${m.desc}</p></div>
      ${closed ? "" : button("task", run.status === "completed" ? "查看成果" : "查看任務", "secondary", { id: run.id })}</article>`;
  }).join("");
  return `${pageHead("任務清單", "我的任務", "每次保留一張待處理的任務卡。任務自抽到後保留 24 小時。")}
    <section class="item-list" aria-label="任務清單">${cards || `<div class="empty"><strong>還沒有任務</strong><p>扭蛋機會依照偏好抽出一個任務。</p>${link("home", "前往扭蛋機", "primary")}</div>`}</section>
    ${growthSection()}`;
}

// ===================== 成長時間軸 + 成就徽章 =====================
// 徽章完全由現有的任務紀錄算出來，不需要改 model.js 或 core.js

const TOPIC_KEYS = Object.keys(topics);
const BADGE_ICON = { 起步: "🌱", 累積: "📦", 連續: "🔥", 專精: "🎯", 時間: "⏳", 幸運幣: "🪙", 心態: "💪" };
const minutesOf = run => missionById.get(run.missionId)?.minutes ?? 0;
const topicCount = (c, t) => c.runs.filter(run => missionById.get(run.missionId)?.topic === t).length;

// 最長連續完成天數（同一天只算一次）
function longestStreak(runs) {
  const days = [...new Set(runs.map(run => run.day))].sort();
  let best = 0, cur = 0, prev = null;
  for (const d of days) {
    const diff = prev ? Math.round((new Date(d) - new Date(prev)) / 86400000) : null;
    cur = diff === 1 ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = d;
  }
  return best;
}

// 徽章規則清單：c = { runs: 已完成任務, all: 全部任務, ledger: 幸運幣紀錄 }
const BADGES = [
  { id: "first-step", group: "起步", name: "第一步", desc: "完成第 1 個任務",
    check: c => c.runs.length >= 1 },
  { id: "first-link", group: "起步", name: "作品上線", desc: "第一次在回報中附上作品網址",
    check: c => c.runs.some(run => run.report?.link) },
  { id: "first-story", group: "起步", name: "履歷素材", desc: "第一次收藏成果為履歷素材",
    check: c => c.runs.some(run => run.savedStory) },
  { id: "count-5", group: "累積", name: "漸入佳境", desc: "累計完成 5 個任務",
    check: c => c.runs.length >= 5 },
  { id: "collect-all", group: "累積", name: "全收集", desc: `${missions.length} 種任務都至少完成 1 次`,
    check: c => new Set(c.runs.map(run => run.missionId)).size >= missions.length },
  { id: "streak-3", group: "連續", name: "三日不輟", desc: "連續 3 天都有完成任務",
    check: c => longestStreak(c.runs) >= 3 },
  { id: "streak-7", group: "連續", name: "一週達人", desc: "連續 7 天都有完成任務",
    check: c => longestStreak(c.runs) >= 7 },
  ...TOPIC_KEYS.map(t => ({
    id: `topic-${t}`, group: "專精", name: `${topics[t].label}專家`, desc: `完成 3 個「${topics[t].label}」任務`,
    check: c => topicCount(c, t) >= 3,
  })),
  { id: "all-rounder", group: "專精", name: "全方位", desc: `${TOPIC_KEYS.length} 個類別都至少完成 1 個任務`,
    check: c => TOPIC_KEYS.every(t => topicCount(c, t) >= 1) },
  { id: "minutes-300", group: "時間", name: "五小時投入", desc: "完成任務的時間加總達 300 分鐘",
    check: c => c.runs.reduce((sum, run) => sum + minutesOf(run), 0) >= 300 },
  { id: "big-one", group: "時間", name: "挑戰大任務", desc: "完成一個 90 分鐘以上的任務",
    check: c => c.runs.some(run => minutesOf(run) >= 90) },
  { id: "coins-200", group: "幸運幣", name: "小富翁", desc: "累計獲得 200 幸運幣",
    check: c => c.ledger.filter(e => e.delta > 0).reduce((sum, e) => sum + e.delta, 0) >= 200 },
  { id: "comeback", group: "心態", name: "重新出發", desc: "放棄任務後，同一天重抽並完成",
    check: c => c.all.some(s => s.status === "skipped" &&
      c.runs.some(run => run.day === s.day && run.createdAt > s.createdAt)) },
];

// 依完成順序重播紀錄，算出每個徽章是在哪一天解鎖的 → { badgeId: "YYYY-MM-DD" }
function unlockedBadges(s = state) {
  const done = s.runs.filter(run => run.status === "completed")
    .sort((a, b) => (a.completedAt ?? a.createdAt) - (b.completedAt ?? b.createdAt));
  const result = {};
  done.forEach((run, i) => {
    const time = run.completedAt ?? run.createdAt;
    const c = {
      runs: done.slice(0, i + 1),
      all: s.runs.filter(r => r.createdAt <= time),
      ledger: s.ledger.filter(e => (e.time ?? 0) <= time),
    };
    for (const b of BADGES) if (!result[b.id] && b.check(c)) result[b.id] = run.day;
  });
  // 收藏履歷素材、之後才入帳的幸運幣，可能在最後一次完成之後才達成
  if (done.length) {
    const c = { runs: done, all: s.runs, ledger: s.ledger };
    const last = done[done.length - 1].day;
    for (const b of BADGES) if (!result[b.id] && b.check(c)) result[b.id] = last;
  }
  return result;
}

function growthSection() {
  const got = unlockedBadges();
  const badgeCards = BADGES.map(b => `
    <div class="badge ${got[b.id] ? "is-unlocked" : "is-locked"}" title="${escape(b.desc)}">
      <div class="badge-icon" aria-hidden="true">${BADGE_ICON[b.group]}</div>
      <div class="badge-name">${escape(b.name)}</div>
      <div class="badge-desc">${escape(b.desc)}</div>
      <div class="badge-state">${got[b.id] ? `${got[b.id]} 解鎖` : "未解鎖"}</div>
    </div>`).join("");

  const groups = {};
  for (const run of state.runs.filter(r => r.status === "completed")) (groups[run.day] ||= []).push(run);
  const days = Object.keys(groups).sort((a, b) => b.localeCompare(a));
  const timeline = days.length
    ? `<ol class="timeline">${days.map(day => {
        const dayBadges = BADGES.filter(b => got[b.id] === day);
        const items = groups[day].sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0)).map(run => {
          const m = missionById.get(run.missionId);
          return `<details class="timeline-item">
            <summary>${escape(m.title)} <span class="timeline-coins">+${m.coins} 幸運幣</span></summary>
            <p><b>做了什麼：</b>${escape(run.report?.action)}</p>
            <p><b>成果：</b>${escape(run.report?.outcome)}</p>
            ${run.report?.link ? `<a href="${escape(run.report.link)}" target="_blank" rel="noopener noreferrer">查看作品</a>` : ""}
          </details>`;
        }).join("");
        return `<li class="timeline-day">
          <span class="timeline-date">${day}</span>
          ${dayBadges.length ? `<span class="timeline-badges">🏅 ${dayBadges.map(b => escape(b.name)).join("、")}</span>` : ""}
          ${items}
        </li>`;
      }).join("")}</ol>`
    : `<p class="timeline-empty">完成第一個任務後，這裡會出現你的成長紀錄。</p>`;

  return `<section class="growth" aria-label="成長紀錄">
    <div><h2>成就徽章 <small>${Object.keys(got).length} / ${BADGES.length}</small></h2><div class="badge-grid">${badgeCards}</div></div>
    <div><h2>成長時間軸</h2>${timeline}</div>
  </section>`;
}

// 比對動作前後的徽章，有新解鎖就跳出提示
async function withBadgeCheck(fn) {
  const before = unlockedBadges();
  const result = await fn();
  const after = unlockedBadges();
  const fresh = BADGES.filter(b => after[b.id] && !before[b.id]);
  if (fresh.length) say(`🏅 解鎖新徽章：${fresh.map(b => b.name).join("、")}`);
  return result;
}

function resourceUI(topic, stage) {
  const matching = resources[topic]?.[stage] ?? [];
  if (!matching.length) return `<p class="hint">${stage === "before" ? "這個主題目前沒有指定場域，可自行選擇合適的方式完成。" : "目前沒有其他相關資源。"}</p>`;
  return `<div class="resource-list">${matching.map(r => `<article class="resource">${tag(r.type, "mute")}<h4>${r.title}</h4><p>${r.desc}</p>
    ${r.url ? `<a href="${r.url}" target="_blank" rel="noopener noreferrer">來源 ${r.source} ${icon("external")}</a>` : ""}</article>`).join("")}</div>`;
}

export function showTask(id, justDrawn = false) {
  const run = find(id);
  if (!run) return;
  if (run.status === "completed") {
    showCompletion(run);
    return;
  }
  const m = missionById.get(run.missionId);
  const status = isExpired(run, Date.now()) ? "expired" : run.status;
  if (["expired", "skipped"].includes(status)) {
    modal(m.title, tag("任務已結束", "mute"), "你可以回到扭蛋機查看今日剩餘次數。", `<div class="actions">${link("home", "前往扭蛋機")}</div>`);
    return;
  }
  if (status === "accepted") return stepAndShow("start", id);
  if (status === "doing") {
    showReport(run);
    return;
  }
  if (status === "review") {
    showReview(run);
    return;
  }
  const plan = drawPlan(state, Date.now());
  const canReroll = !plan.error && plan.kind !== "initial";
  const rerollCost = costFor(plan.kind);
  const actions = button("accept", "接受任務", "primary", { id }) +
    (canReroll ? button("draw", rerollCost ? `重抽需 ${rerollCost} 幸運幣` : "免費重抽", "secondary", { disabled: balance(state) < rerollCost }) : "");
  modal(m.title, `<div class="tags">${missionTags(m)} ${m.practice ? tag(m.practice.source, "mute") : ""}</div>`,
    `${justDrawn ? "抽到了！" : ""}${m.desc}`,
    `${missionSteps(m)}
    ${m.practice ? practiceNotice(m.practice) : `<section class="section"><h3>可選工具與場域</h3>${resourceUI(m.topic, "before")}</section>`}
    <p class="guide">這個任務可練習<strong>${m.skill}</strong>。用文字回報成果即可。${canReroll ? "重抽會換掉此任務。" : ""}</p>
    <div class="actions">${actions}${button("skip", "略過", "text", { id })}</div>`);
}

function practiceNotice(practice, collapsible = false) {
  const notice = `<p class="guide">${escape(practice.notice)}</p>`;
  return collapsible
    ? `<details class="section practice-notice" open><summary>活動公告</summary>${notice}</details>`
    : `<section class="section practice-notice"><h3>活動公告</h3>${notice}</section>`;
}

const practiceViewport = window.visualViewport;
function fitPracticeReport() {
  if (!dialog.querySelector(".practice-report")) return;
  const keyboardOpen = practiceViewport.scale === 1 && window.innerHeight - practiceViewport.height > 100;
  dialog.toggleAttribute("data-practice-keyboard", keyboardOpen);
  if (!keyboardOpen) return;
  dialog.style.setProperty("--practice-visible-height", `${practiceViewport.height}px`);
  dialog.style.setProperty("--practice-visible-top", `${practiceViewport.offsetTop}px`);
}
practiceViewport?.addEventListener("resize", fitPracticeReport);
practiceViewport?.addEventListener("scroll", fitPracticeReport);

function practiceReport(run, mission) {
  const practice = mission.practice;
  modal("回報任務成果", tag(practice.source, "mute"), mission.title,
    `${practiceNotice(practice, true)}
    <form data-form="report" data-id="${run.id}" class="practice-report">
      <label for="practice-outcome">${escape(practice.prompt)}</label>
      <p class="hint" id="practice-hint">提示：先找出報到時間、報到地點和要帶的東西。</p>
      <details class="practice-example"><summary>查看其他情境的作答範例</summary><p>「${escape(practice.example)}」</p></details>
      <textarea id="practice-outcome" name="outcome" rows="3" required maxlength="240" aria-describedby="practice-hint">
${escape(run.report?.outcome)}</textarea>
      <div class="actions"><button class="btn primary" type="submit">預覽回報</button>${button("skip", "放棄任務", "text", { id: run.id })}</div>
    </form>`);
  if (practiceViewport) fitPracticeReport();
}

function showReport(run) {
  const m = missionById.get(run.missionId);
  if (m.practice) return practiceReport(run, m);
  const draft = run.report ?? {};
  modal("回報任務成果", `<div class="tags">${tag("進行中", "success")} ${missionTags(m)}</div>`, m.title,
    `<details class="guide"><summary>查看任務步驟</summary>${missionSteps(m)}</details>
    <form data-form="report" data-id="${run.id}" data-sample="${Boolean(draft.sample)}">
      <label>你做了什麼？<textarea name="action" rows="2" required maxlength="240" placeholder="${m.example[0]}">${escape(draft.action)}</textarea></label>
      <label>最後留下什麼成果？<textarea name="outcome" rows="2" required maxlength="240" placeholder="${m.example[1]}">${escape(draft.outcome)}</textarea></label>
      <label>作品網址（選填）<input name="link" type="url" maxlength="600" placeholder="https://…" value="${escape(draft.link)}"></label>
      <p class="hint">請用公開或自編內容，避免填入個人資料。</p>
      <div class="actions"><button class="btn primary" type="submit">預覽回報</button>${button("sample", "填入示範", "secondary", { id: run.id })}${button("skip", "放棄任務", "text", { id: run.id })}</div>
    </form>`);
}

export function evidenceUI(report) {
  return `<div class="guide report-block"><h4>我的行動</h4><p>${escape(report.action)}</p><h4>實際成果</h4><p>${escape(report.outcome)}</p>
  ${report.link ? `<h4>作品網址</h4><a href="${escape(report.link)}" target="_blank" rel="noopener noreferrer">${escape(report.link)}</a>` : ""}</div>`;
}

function practiceOutcome(report) {
  return `<div class="guide report-block practice-answer"><h3>我的作答</h3><p>${escape(report.outcome)}</p></div>`;
}

function showReview(run) {
  const practice = missionById.get(run.missionId).practice;
  const summary = practice ? "確認你的報到提醒後送出，幸運幣將立即入帳。" : "確認行動與成果後送出，幸運幣將立即入帳。";
  modal("確認並提交回報", tag(practice ? "待提交" : "待驗證", "gold"), summary,
    `${run.report.sample ? '<p class="hint">本次將標記為示範回報。</p>' : ""}${practice ? practiceOutcome(run.report) : evidenceUI(run.report)}
    <div class="actions">${button("complete", "確認完成並領取幸運幣", "primary", { id: run.id, glyph: "check" })}
    ${button("edit-report", "修改回報", "secondary", { id: run.id })}${button("skip", "放棄任務", "text", { id: run.id })}</div>`);
}

function story(run) {
  const report = run.report;
  return `${report.sample ? "【示範素材】" : ""}${report.action.replace(/[。！？\s]+$/u, "")}。成果為${report.outcome.replace(/[。！？\s]+$/u, "")}。`;
}

function showPracticeCompletion(run, mission, earned) {
  const { practice } = mission;
  modal(earned ? "任務完成！" : mission.title,
    `<div class="tags">${tag(practice.role)} ${tag(practice.source, "mute")} ${tag(mission.skill)}</div>`,
    earned ? "你寫的報到提醒已存到「我的成果」。" : "這是你在活動行政情境中寫下的報到提醒。",
    `${earned ? `<div class="reward"><span class="coin">幸</span><div><b>+${mission.coins} 幸運幣</b><small>目前餘額 ${balance(state)} 幸運幣</small></div></div>` : ""}
    ${practiceOutcome(run.report)}
    <p class="hint">這則提醒記錄了你怎麼整理活動資訊。未來可從「我的成果」挑選想放進履歷的情境練習。</p>
    ${practiceNotice(practice)}
    <div class="actions">${link("results", "查看我的成果", "primary")}</div>`);
}

function showCompletion(run, earned = false) {
  const m = missionById.get(run.missionId);
  if (m.practice) return showPracticeCompletion(run, m, earned);
  const suggested = coupons.filter(c => c.topic === m.topic);
  modal(earned ? "任務完成！" : m.title, tag("已完成", "success", "check"),
    `累積能力 ${m.skill}${run.report.sample ? " · 示範回報" : ""}`,
    `<div class="reward"><span class="coin">幸</span><div><b>+${m.coins} 幸運幣</b><small>目前餘額 ${balance(state)} 幸運幣</small></div></div>
    <section class="section"><h3>我的成果</h3>${evidenceUI(run.report)}</section>
    <section class="section"><h3>履歷素材</h3>
      ${run.savedStory ? `<div class="guide report-block"><p>${escape(story(run))}</p></div>` : '<p class="hint">確認內容之後，可以收藏為履歷或面試素材。</p>'}
      <div class="actions">${run.savedStory ? button("copy-story", "複製履歷素材", "secondary", { id: run.id, glyph: "copy" }) : button("save-story", "確認收藏成果", "secondary", { id: run.id, glyph: "book" })}</div>
    </section>
    <section class="section"><h3>接下來可以探索</h3>
      ${suggested.length && m.topic === "reading" ? '<p class="hint">閱讀任務可搭配下列書店及咖啡店示範優惠。</p>' : resourceUI(m.topic, "after")}
      ${suggested.length ? `<div class="item-list">${offerCards(suggested)}</div>` : ""}
    </section>
    <div class="actions">${link("wallet", "前往幸運幣錢包", "primary")}${button("feedback", "填寫試玩回饋", "ghost")}</div>`);
}

registerPage("missions", missionPage);

const stepAndShow = async (type, id) => {
  await mutate({ type, id });
  return showTask(id);
};
registerActions({
  task: id => showTask(id),
  accept: id => stepAndShow("accept", id),
  "edit-report": id => stepAndShow("edit-report", id),
  skip: id => modal("要放下這張任務卡嗎？", tag("任務確認"), "放棄後可以使用尚未用掉的重抽次數。",
    `<div class="actions">${button("confirm-skip", "確認放棄", "danger", { id })}${button("task", "繼續任務", "secondary", { id })}</div>`),
  "confirm-skip": async id => { await mutate({ type: "skip", id }); go("home"); say("已放棄這張任務卡。"); },
  sample: id => {
    const form = dialog.querySelector("form");
    const m = missionById.get(find(id).missionId);
    if (form.elements.action.value || form.elements.outcome.value || form.elements.link.value) {
      say("示範只會填入空白表單，保留你已輸入的內容。");
      return;
    }
    [form.elements.action.value, form.elements.outcome.value] = m.example;
    form.dataset.sample = "true";
    say("已填入示範文字，回報會標記為示範。");
  },
  complete: id => withBadgeCheck(async () => showCompletion(await mutate({ type: "complete", id }), true)),
  "save-story": id => withBadgeCheck(async () => { showCompletion(await mutate({ type: "save-story", id })); say("已收藏在我的成果。"); }),
  "copy-story": id => copy(story(find(id))),
});

registerForms({
  report: async (form, values) => {
    const report = { ...values, sample: form.dataset.sample === "true" };
    const run = await mutate({ type: "preview", id: form.dataset.id, report });
    showReview(run);
  },
});
