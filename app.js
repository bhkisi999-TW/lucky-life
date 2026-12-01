import { topics, rarity, resources, coupons } from "./content.js";
import { icon } from "./icons.js";
import {
  newState, apply, dayKey, balance, checkedIn, todayRuns, activeRun,
  isExpired, drawPlan, drawOdds, costFor, checkinCoins, paidRerollCoins, missionById,
  makeUserId, preferencePayload,
} from "./model.js";

const app = document.querySelector("#app");
const dialog = document.querySelector("#dialog");
const toast = document.querySelector("#toast");
const key = "lucky-life-public:v1";
let localSupported = true;
let state = loadState();
let busy = false;
let drawing = false;
let toastTimer;
let trigger;
let pendingId = makeUserId();
const prefKey = "lucky-life:preference";

const labels = { offered: "待接受", accepted: "已接受", doing: "進行中", review: "待驗證", completed: "已完成", skipped: "已略過" };
const fmtDate = new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
const clarityChoices = ["一看就懂", "玩過才懂", "還不清楚"];
const relevanceChoices = ["有幫助", "普通", "不相符"];
const find = id => state.runs.find(run => run.id === id);
const latestCompletion = () => state.runs.findLast(run => run.status === "completed");
const write = html => { app.innerHTML = html; };
const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

function loadState(fallback = newState()) {
  try {
    const local = JSON.parse(localStorage.getItem(key));
    return local && Array.isArray(local.ledger) && Array.isArray(local.runs) && Array.isArray(local.vouchers) ? local : fallback;
  } catch {
    return fallback;
  }
}

async function mutate(input) {
  const transaction = () => {
    const candidate = input.type === "reset" ? newState() : structuredClone(loadState(state));
    const result = input.type === "reset" ? null : apply(candidate, input);
    try {
      localStorage.setItem(key, JSON.stringify(candidate));
      localSupported = true;
    } catch {
      localSupported = false;
    }
    state = candidate;
    sharePreference();
    return result;
  };
  const result = navigator.locks
    ? await navigator.locks.request(key, transaction)
    : transaction();
  render();
  if (!localSupported) say("目前瀏覽器無法儲存，請在關閉頁面前複製需要保留的成果。");
  return result;
}

// 偏好傳遞：同時存一份固定格式，給 B/F 或 C03 串接時讀取
function sharePreference() {
  const payload = preferencePayload(state);
  try {
    if (payload) localStorage.setItem(prefKey, JSON.stringify(payload));
    else localStorage.removeItem(prefKey);
  } catch {}
  window.dispatchEvent(new CustomEvent("lucky-life:preference", { detail: payload }));
}
window.LuckyLife = { getPreference: () => preferencePayload(state) };

function chips(name, options, value) {
  return `<div class="chips" role="radiogroup">${options.map(([id, text]) =>
    `<label class="chip"><input type="radio" name="${name}" value="${id}"${String(id) === String(value) ? " checked" : ""}><span>${text}</span></label>`).join("")}</div>`;
}

function welcome() {
  return `<section class="welcome" aria-labelledby="welcome-title">
    <form data-form="welcome" class="welcome-card">
      <span class="kicker">${icon("sparkles")} 開始試玩</span>
      <h1 id="welcome-title">嗨！先告訴我<br><strong>你想抽什麼</strong></h1>
      <p class="id-card">試玩 ID：<b>${pendingId}</b><small>（自動產生・不需註冊或真實個資）</small></p>
      <input type="hidden" name="user_id" value="${pendingId}">
      <label>暱稱（選填）<input name="nickname" maxlength="16" autocomplete="off" placeholder="例如：小幸運"></label>
      <fieldset><legend>想試的主題</legend>${chips("topic", Object.entries(topics).map(([id, data]) => [id, data.label]), "ai")}</fieldset>
      <fieldset><legend>可用時間</legend>${chips("minutes", [[30, "30 分鐘"], [60, "60 分鐘"], [180, "3 小時"]], 30)}</fieldset>
      <fieldset><legend>推薦模式</legend>${chips("mode", [["rotate", "輪替探索"], ["focus", "單一主題"]], "rotate")}</fieldset>
      <button class="btn primary draw" type="submit">開始抽扭蛋 ✦</button>
    </form>
  </section>`;
}

function say(text) {
  const inDialog = dialog.open ? dialog.querySelector(".modal-status") : null;
  if (inDialog) {
    inDialog.textContent = text;
    return;
  }
  clearTimeout(toastTimer);
  toast.textContent = text;
  toastTimer = setTimeout(() => { toast.textContent = ""; }, 4800);
}

function view() {
  const next = location.hash.slice(1);
  return ["missions", "wallet", "results"].includes(next) ? next : "home";
}

function go(next) {
  if (dialog.open) dialog.close();
  if (view() === next) {
    render();
    return;
  }
  location.hash = next;
}

function tag(text, variant = "", glyph = "") {
  return `<span class="tag ${variant}">${glyph ? icon(glyph) : ""}${text}</span>`;
}

function button(action, text, variant = "primary", options = {}) {
  const { id, glyph, disabled = false } = options;
  return `<button type="button" class="btn ${variant}" data-action="${action}"${id ? ` data-id="${id}"` : ""}${disabled ? " disabled" : ""}>${glyph ? icon(glyph) : ""}${text}</button>`;
}
const link = (anchor, text, variant = "secondary") => `<a href="#${anchor}" class="btn ${variant}">${text}</a>`;
const points = amount => tag(`<span class="price-flow">${amount} 幸運幣</span>`, "gold");
const pageHead = (kicker, title, copy) => `<section class="page-head"><span class="kicker">${kicker}</span><h1>${title}</h1><p>${copy}</p></section>`;
const missionTags = m => `${tag(topics[m.topic].label)} ${tag(rarity[m.rarity].label, m.rarity, m.rarity === "common" ? "" : "sparkles")} ${tag(`${m.minutes} 分鐘`, "mute", "clock")} ${points(`+${m.coins}`)}`;
const missionSteps = m => `<ol class="steps">${m.steps.map(step => `<li>${step}</li>`).join("")}</ol>`;

function render() {
  const current = view();
  for (const nav of document.querySelectorAll("[data-view]")) {
    if (nav.dataset.view === current) nav.setAttribute("aria-current", "page");
    else nav.removeAttribute("aria-current");
  }
  document.querySelector("#header-coins").textContent = balance(state);
  write({ home, missions: missionPage, wallet, results }[current]());
}

function home() {
  if (!state.profile) return welcome();
  const now = Date.now();
  const today = dayKey(now);
  const used = todayRuns(state, today).length;
  const signed = checkedIn(state, today);
  const active = activeRun(state, now);
  const plan = drawPlan(state, now);
  const title = plan.kind === "paid" ? `用 ${paidRerollCoins} 幸運幣重抽` : plan.kind === "free" ? "免費重抽" : "抽一顆扭蛋";
  const mainAction = active
    ? button("task", "查看手上的任務", "primary draw", { id: active.id, glyph: "list" })
    : button("draw", drawing ? "扭蛋滾動中…" : title, "primary draw", { glyph: "capsule", disabled: drawing || Boolean(state.profile && (plan.error || balance(state) < costFor(plan.kind))) });
  const sub = !state.profile ? "首次試玩先選主題與時間"
    : !active && plan.error ? plan.error
    : !active && balance(state) < costFor(plan.kind) ? `點數重抽需要 ${paidRerollCoins} 幸運幣`
    : `今日免費抽取 ${used ? 0 : 1} 次・免費重抽 ${used > 1 ? 0 : 1} 次`;
  const pref = state.profile;
  return `<section class="hero" aria-labelledby="main-title">
    <div class="hero-copy">
      <span class="kicker">${icon("sparkles")} 每日短任務</span>
      <h1 id="main-title">今天，抽一顆<br><strong>人生扭蛋。</strong></h1>
      <p>做一件今天能完成的小任務，領取幸運幣，解鎖相關資源與示範優惠。</p>
    </div>
    <div class="hero-art${drawing ? " drawing" : ""}" aria-hidden="true"><img src="${drawing && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'capsules-bounce.webp' : 'gacha-idle.webp'}" fetchpriority="high" alt=""></div>
    <div class="hero-action">${mainAction}<span class="hint">${sub}</span></div>
  </section>
  <section class="strip" aria-label="今日試玩狀態">
    <article class="strip-card"><span class="block-icon gold">${icon("calendar")}</span><div><h2>每日簽到</h2><p>${signed ? "今日已入帳" : `領取 +${checkinCoins} 幸運幣`}</p></div>${button("checkin", signed ? "已簽到" : "立即簽到", "secondary", { disabled: signed })}</article>
    <article class="strip-card"><span class="block-icon">${icon("settings")}</span><div><h2>推薦偏好</h2><p>${pref ? `${pref.mode === "focus" ? "單一主題" : "輪替推薦"} · ${topics[pref.topic].label}` : "選擇主題與時間"}</p></div>${button("profile", pref ? "修改偏好" : "設定偏好", "secondary")}</article>
    <article class="strip-card"><span class="block-icon green">${icon("sparkles")}</span><div><h2>抽取規則</h2><p>普通・稀有・限定</p></div>${button("rules", "查看規則", "secondary")}</article>
  </section>
  <section class="section">
    <div class="section-head"><h2>選一條情境試玩</h2>${button("rules", "抽取規則", "text mobile-rules")}</div>
    <div class="scenarios">
      <button class="scenario" data-action="scenario" data-id="ai"><span class="block-icon">AI</span><span><strong>AI 技能任務</strong><small>做一份小作品，探索相關公司、職涯與課程。</small></span></button>
      <button class="scenario" data-action="scenario" data-id="reading"><span class="block-icon green">${icon("book")}</span><span><strong>閱讀任務</strong><small>找個地方閱讀，完成後看書店與咖啡店示範券。</small></span></button>
    </div>
  </section>`;
}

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
    <section class="item-list" aria-label="任務清單">${cards || `<div class="empty"><strong>還沒有任務</strong><p>扭蛋機會依照偏好抽出一個任務。</p>${link("home", "前往扭蛋機", "primary")}</div>`}</section>`;
}

function offerCards(offers) {
  const today = dayKey();
  const coins = balance(state);
  return offers.map(c => {
    const held = state.vouchers.some(item => item.id === `${c.id}:${today}`);
    return `<article class="item-card tilt-card">
      <div><div class="tags">${tag("模擬優惠", "gold")} ${points(c.cost)}</div><h3><span class="mark">${c.mark}</span> ${c.name}</h3><p>${c.merchant}</p></div>
      ${button("redeem", held ? "今日已兌換" : coins < c.cost ? `還差 ${c.cost - coins} 幸運幣` : "兌換示範券", "secondary", { id: c.id, disabled: held || coins < c.cost })}</article>`;
  }).join("");
}

function wallet() {
  const last = latestCompletion();
  const lastTopic = last ? missionById.get(last.missionId).topic : null;
  const offers = [...coupons].sort((a, b) => Number(b.topic === lastTopic) - Number(a.topic === lastTopic));
  const vouchers = [...state.vouchers].reverse().map(v => {
    const c = coupons.find(offer => offer.id === v.couponId);
    return `<article class="item-card tilt-card"><div><div class="tags">${tag("模擬券", "gold")} ${tag(v.usedAt === null ? "可核銷" : "已核銷", v.usedAt === null ? "success" : "mute")}</div>
      <h3>${c.name}</h3><p>兌換於 ${fmtDate.format(v.redeemedAt)}</p></div>
      ${button("voucher", "查看券", "secondary", { id: v.id })}</article>`;
  }).join("");
  const ledger = [...state.ledger].reverse().map(e => `<li><span>${e.label}<span class="ledger-time">${fmtDate.format(e.time)}</span></span><span class="${e.delta > 0 ? "ledger-positive" : "ledger-negative"}">${e.delta > 0 ? "+" : ""}${e.delta} 幸運幣</span></li>`).join("");
  return `${pageHead("點數與兌換", "幸運幣錢包", "看看幸運幣從哪裡來，並用點數試兌換一張優惠券。")}
    <div class="wallet-top"><div class="wallet-total"><span class="coin">幸</span><strong>${balance(state)}</strong></div>${tag("課堂試玩點數", "gold")}</div>
    <section class="section"><h2>示範優惠</h2><p class="hint">券面與核銷只供操作演示，無法在店家使用。</p><div class="item-list">${offerCards(offers)}</div></section>
    <section class="section"><h2>我的券</h2><div class="item-list">${vouchers || '<p class="hint">兌換的券會出現在這裡。</p>'}</div></section>
    <section class="section"><div class="section-head"><h2>幸運幣交易紀錄</h2></div><div class="panel">${ledger ? `<ul class="ledger">${ledger}</ul>` : '<p>簽到或完成任務後會新增交易。</p>'}</div></section>`;
}

function results() {
  const items = state.runs.filter(run => run.status === "completed").reverse().map(run => {
    const m = missionById.get(run.missionId);
    return `<article class="item-card single">
      <div><div class="tags">${tag(m.skill)} ${points(`+${m.coins}`)} ${run.report.sample ? tag("示範回報", "mute") : ""}</div><h3>${m.title}</h3><p>${escape(run.report.outcome)}</p></div>
      ${button("task", run.savedStory ? "查看履歷素材" : "查看成果與資源", "secondary", { id: run.id })}</article>`;
  }).join("");
  return `${pageHead("能力紀錄", "我的成果", "保留做過的事、實際成果與可延伸的資源，想用於求職時可以手動收藏。")}
    <div class="item-list">${items || `<div class="empty"><strong>完成一個任務，建立第一筆能力紀錄</strong>${link("home", "前往扭蛋機")}</div>`}</div>`;
}

function modal(title, badge, summary, content) {
  if (!dialog.open) trigger = document.activeElement;
  dialog.innerHTML = `<div class="modal">
    <div class="modal-head"><div>${badge}<h2 id="dialog-title" tabindex="-1">${title}</h2>${summary ? `<p class="hint">${summary}</p>` : ""}</div>
    <button type="button" class="icon-button close" data-action="close" aria-label="關閉視窗">${icon("close")}</button></div>
    ${content}<p class="modal-status" role="status" aria-live="polite"></p>
  </div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector("#dialog-title").focus({ preventScroll: true });
}

function selectOptions(options, value) {
  return options.map(([id, text]) => `<option value="${id}"${String(id) === String(value) ? " selected" : ""}>${text}</option>`).join("");
}

function showProfile(scenario = "", thenDraw = false) {
  const pref = state.profile;
  const selected = scenario || pref?.topic || "ai";
  const active = activeRun(state, Date.now());
  const submitLabel = thenDraw ? "儲存並抽扭蛋" : "儲存偏好";
  modal("設定試玩偏好", tag("快速開始", "", "settings"),
    active ? "今天已抽到的任務會保留，新設定從下一次抽取生效。" : "用暱稱即可試玩。偏好會決定下一張任務卡的主題與時間。",
    `<form data-form="profile" data-draw="${thenDraw}">
      ${pref?.user_id ? `<p class="id-card">試玩 ID：<b>${pref.user_id}</b></p>` : ""}
      <label>試玩暱稱（選填）<input name="nickname" maxlength="16" autocomplete="off" placeholder="例如：小幸運" value="${escape(pref?.nickname)}"></label>
      <label>推薦模式<select name="mode">${selectOptions([["rotate", "輪替推薦・探索不同主題"], ["focus", "單一主題・集中練習"]], scenario ? "focus" : pref?.mode || "rotate")}</select></label>
      <label>想試的主題<select name="topic">${selectOptions(Object.entries(topics).map(([id, data]) => [id, data.label]), selected)}</select></label>
      <label>可用時間<select name="minutes">${selectOptions([[30, "30 分鐘以內"], [60, "60 分鐘以內"], [180, "3 小時以內"]], scenario ? 30 : pref?.minutes || 30)}</select></label>
      <div class="actions"><button class="btn primary" type="submit">${submitLabel}</button>${state.runs.length || state.ledger.length ? button("reset", "重新開始試玩", "text") : ""}</div>
    </form>`);
}

function showRules() {
  const plan = drawPlan(state, Date.now());
  const odds = plan.candidates ? drawOdds(plan.candidates).map(o => `${rarity[o.type].label} ${Number(o.percent.toFixed(1))}%`).join("・") : "";
  modal("抽取與點數規則", tag("遊戲規則"), "每日額度以台灣時間換日。",
    `<ul class="steps">
      <li>每日 1 次免費抽取、1 次免費重抽，再加 1 次 ${paidRerollCoins} 幸運幣重抽。</li>
      <li>重抽會換掉目前待接受的任務。接受後要先完成或放棄。</li>
      <li>完成當日抽到的任務後，隔天再抽。</li>
      <li>三種稀有度齊備時，普通 75%、稀有 20%、限定 5%。可抽到的稀有度依偏好與剩餘題庫調整。${odds ? ` 目前下一抽為 ${odds}。` : ""}</li>
      <li>簽到 +5 幸運幣，連續第 3 天額外 +5 幸運幣。任務回報確認後，幸運幣即時入帳。</li>
    </ul>`);
}

function resourceUI(topic, stage) {
  const matching = resources[topic]?.[stage] ?? [];
  if (!matching.length) return `<p class="hint">${stage === "before" ? "這個主題目前沒有指定場域，可自行選擇合適的方式完成。" : "目前沒有其他相關資源。"}</p>`;
  return `<div class="resource-list">${matching.map(r => `<article class="resource">${tag(r.type, "mute")}<h4>${r.title}</h4><p>${r.desc}</p>
    ${r.url ? `<a href="${r.url}" target="_blank" rel="noopener noreferrer">來源 ${r.source} ${icon("external")}</a>` : ""}</article>`).join("")}</div>`;
}

function showTask(id, justDrawn = false) {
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
  if (status === "doing") {
    showReport(run);
    return;
  }
  if (status === "review") {
    showReview(run);
    return;
  }
  const plan = drawPlan(state, Date.now());
  const canReroll = status === "offered" && !plan.error && plan.kind !== "initial";
  const rerollCost = costFor(plan.kind);
  const actions = status === "offered"
    ? button("accept", "接受任務", "primary", { id }) +
      (canReroll ? button("draw", rerollCost ? `重抽需 ${rerollCost} 幸運幣` : "免費重抽", "secondary", { disabled: balance(state) < rerollCost }) : "")
    : button("start", "開始任務", "primary", { id });
  modal(m.title, `<div class="tags">${missionTags(m)}</div>`,
    `${justDrawn ? "抽到了！" : ""}${m.desc}`,
    `${missionSteps(m)}
    <section class="section"><h3>可選工具與場域</h3>${resourceUI(m.topic, "before")}</section>
    <p class="guide">這個任務可練習<strong>${m.skill}</strong>。用文字回報成果即可。${status === "offered" && canReroll ? "重抽會換掉此任務。" : ""}</p>
    <div class="actions">${actions}${button("skip", status === "offered" ? "略過" : "放棄任務", "text", { id })}</div>`);
}

function showReport(run) {
  const m = missionById.get(run.missionId);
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

function evidenceUI(report) {
  return `<div class="guide report-block"><h4>我的行動</h4><p>${escape(report.action)}</p><h4>實際成果</h4><p>${escape(report.outcome)}</p>
  ${report.link ? `<h4>作品網址</h4><a href="${escape(report.link)}" target="_blank" rel="noopener noreferrer">${escape(report.link)}</a>` : ""}</div>`;
}

function showReview(run) {
  modal("確認並提交回報", tag("待驗證", "gold"), "確認行動與成果後送出，幸運幣將立即入帳。",
    `${run.report.sample ? '<p class="hint">本次將標記為示範回報。</p>' : ""}${evidenceUI(run.report)}
    <div class="actions">${button("complete", "確認完成並領取幸運幣", "primary", { id: run.id, glyph: "check" })}
    ${button("edit-report", "修改回報", "secondary", { id: run.id })}${button("skip", "放棄任務", "text", { id: run.id })}</div>`);
}

function story(run) {
  const report = run.report;
  return `${report.sample ? "【示範素材】" : ""}${report.action.replace(/[。！？\s]+$/u, "")}。成果為${report.outcome.replace(/[。！？\s]+$/u, "")}。`;
}

function showCompletion(run, earned = false) {
  const m = missionById.get(run.missionId);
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

function showVoucher(id) {
  const voucher = state.vouchers.find(v => v.id === id);
  if (!voucher) throw new Error("找不到此模擬券。");
  const c = coupons.find(offer => offer.id === voucher.couponId);
  const used = voucher.usedAt !== null;
  modal(c.name, tag(used ? "已核銷" : "模擬優惠券", used ? "success" : "gold"),
    `${c.merchant} · 僅用於課堂示範`,
    `<div class="guide">${used ? `核銷時間 ${fmtDate.format(voucher.usedAt)}。` : "此處可試用一次核銷操作。核銷後券仍保留在錢包中。"} </div>
    <div class="actions">${used ? "" : button("use", "核銷示範券", "primary", { id })}${link("wallet", "返回幸運幣錢包")}</div>`);
}

function radio(name, labels, value) {
  return `<div class="radio-row">${labels.map((label, i) => `<label><input type="radio" name="${name}" value="${i + 1}" required${value === i + 1 ? " checked" : ""}><span>${label}</span></label>`).join("")}</div>`;
}
function feedback() {
  const f = state.feedback;
  modal("這次試玩感覺如何？", tag("試玩回饋"), "約 15 秒。可把回饋複製給小組。",
    `<form data-form="feedback">
      <fieldset><legend>看到「人生扭蛋」，你知道要做什麼嗎？</legend>${radio("clarity", clarityChoices, f?.clarity)}</fieldset>
      <fieldset><legend>你覺得任務推薦的資源有幫助嗎？</legend>${radio("relevance", relevanceChoices, f?.relevance)}</fieldset>
      <label>哪個步驟最卡？（選填）<textarea name="note" maxlength="180" rows="2">${escape(f?.note)}</textarea></label>
      <div class="actions"><button class="btn primary" type="submit">儲存回饋</button>${f ? button("copy-feedback", "複製已存回饋", "secondary") : ""}</div>
    </form>`);
}

async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
    say("已複製。");
  } catch {
    modal("手動複製", "", "選取下方內容後即可複製。", `<textarea aria-label="可複製內容" rows="5" readonly>${escape(value)}</textarea>`);
    const area = dialog.querySelector("textarea");
    area.focus();
    area.select();
  }
}

async function draw() {
  if (!state.profile) {
    showProfile("", true);
    return;
  }
  const plan = drawPlan(state, Date.now());
  if (plan.error) throw new Error(plan.error);
  if (balance(state) < costFor(plan.kind)) throw new Error("幸運幣不足，無法重抽。");
  drawing = true;
  if (dialog.open) dialog.close();
  render();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced) {
    if (view() !== "home") {
      modal("扭蛋滾動中…", "", "", '<img src="capsules-bounce.webp" alt="球罩裡的彩色扭蛋正在滾動" style="width:100%;border-radius:12px">');
    } else {
      document.querySelector(".hero-art")?.scrollIntoView({ block: "nearest" });
    }
    await new Promise(resolve => setTimeout(resolve, 3100));
  }
  let run;
  try {
    run = await mutate({ type: "draw", kind: plan.kind, replaceId: plan.replaceId });
  } finally {
    drawing = false;
    render();
  }
  showTask(run.id, true);
}

async function ordered(fn) {
  if (busy) return;
  busy = true;
  try {
    await fn();
  } catch (error) {
    if (drawing) {
      drawing = false;
      render();
    }
    say(error.message);
  } finally {
    busy = false;
  }
}

async function onAction(action, id) {
  switch (action) {
    case "close": dialog.close(); break;
    case "profile": showProfile(); break;
    case "scenario": showProfile(id, !activeRun(state, Date.now()) && !todayRuns(state, dayKey()).length); break;
    case "rules": showRules(); break;
    case "draw": await draw(); break;
    case "task": showTask(id); break;
    case "checkin": {
      const result = await mutate({ type: "checkin" });
      say(`簽到成功，+${result.earned} 幸運幣。連續簽到 ${result.streak} 天。`);
      break;
    }
    case "accept":
    case "start":
    case "edit-report": {
      await mutate({ type: action, id });
      showTask(id);
      break;
    }
    case "skip":
      modal("要放下這張任務卡嗎？", tag("任務確認"), "放棄後可以使用尚未用掉的重抽次數。",
        `<div class="actions">${button("confirm-skip", "確認放棄", "danger", { id })}${button("task", "繼續任務", "secondary", { id })}</div>`);
      break;
    case "confirm-skip": await mutate({ type: "skip", id }); go("home"); say("已放棄這張任務卡。"); break;
    case "sample": {
      const form = dialog.querySelector("form");
      const m = missionById.get(find(id).missionId);
      if (form.elements.action.value || form.elements.outcome.value || form.elements.link.value) {
        say("示範只會填入空白表單，保留你已輸入的內容。");
        break;
      }
      [form.elements.action.value, form.elements.outcome.value] = m.example;
      form.dataset.sample = "true";
      say("已填入示範文字，回報會標記為示範。");
      break;
    }
    case "complete": showCompletion(await mutate({ type: "complete", id }), true); break;
    case "save-story": showCompletion(await mutate({ type: "save-story", id })); say("已收藏在我的成果。"); break;
    case "copy-story": await copy(story(find(id))); break;
    case "redeem": {
      const c = coupons.find(offer => offer.id === id);
      modal("確認兌換示範券", tag("模擬優惠", "gold"), `${c.name}，需使用 ${c.cost} 幸運幣。`,
        `<div class="actions">${button("confirm-redeem", `扣除 ${c.cost} 幸運幣並兌換`, "primary", { id })}${button("close", "取消", "secondary")}</div>`);
      break;
    }
    case "confirm-redeem": {
      const voucher = await mutate({ type: "redeem", id });
      showVoucher(voucher.id);
      say("兌換成功，示範券已放入幸運幣錢包。");
      break;
    }
    case "voucher": showVoucher(id); break;
    case "use": await mutate({ type: "use", id }); showVoucher(id); say("示範券已核銷。"); break;
    case "feedback": feedback(); break;
    case "copy-feedback": {
      const f = state.feedback;
      const reports = state.runs.filter(run => run.status === "completed");
      await copy([
        "Lucky Life 人生扭蛋｜試玩回饋",
        `完成 ${reports.length} 件（示範 ${reports.filter(run => run.report.sample).length} 件）｜兌換 ${state.vouchers.length} 件`,
        `名稱理解度｜${clarityChoices[f.clarity - 1]}`,
        `推薦資源｜${relevanceChoices[f.relevance - 1]}`,
        f.note ? `最卡的一步｜${f.note}` : "",
      ].filter(Boolean).join("\n"));
      break;
    }
    case "reset":
      modal("開始新一輪試玩？", tag("重新開始"), "這會清除這台裝置的試玩進度、幸運幣、示範券和回饋。請先複製想留存的內容。",
        `<div class="actions">${button("confirm-reset", "清除這輪試玩並重新開始", "danger")}${button("profile", "返回偏好設定", "secondary")}</div>`);
      break;
    case "confirm-reset": pendingId = makeUserId(); await mutate({ type: "reset" }); go("home"); say("可以開始新一輪試玩了。"); break;
  }
}

// 按壓回饋：按下時從手指位置噴出小星星（減少動態效果時關閉）
const pressable = 'button, a.btn, .nav a, .chip, .scenario, .balance-chip';
document.addEventListener("pointerdown", event => {
  const el = event.target.closest(pressable);
  if (!el || el.disabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 6; i++) {
    const spark = document.createElement("span");
    const angle = Math.random() * Math.PI * 2;
    const dist = 26 + Math.random() * 24;
    spark.className = "press-spark";
    spark.textContent = "✦";
    spark.setAttribute("aria-hidden", "true");
    spark.style.left = `${event.clientX}px`;
    spark.style.top = `${event.clientY}px`;
    spark.style.setProperty("--x", `${Math.cos(angle) * dist}px`);
    spark.style.setProperty("--y", `${Math.sin(angle) * dist}px`);
    (dialog.open ? dialog : document.body).appendChild(spark);
    setTimeout(() => spark.remove(), 650);
  }
}, { passive: true });

// 3D 卡片傾斜：幸運幣錢包的示範優惠與我的券
const tiltMax = 16;
let tilted = null;
function tilt(card, event) {
  const r = card.getBoundingClientRect();
  const x = Math.min(Math.max((event.clientX - r.left) / r.width, 0), 1);
  const y = Math.min(Math.max((event.clientY - r.top) / r.height, 0), 1);
  card.style.setProperty("--ry", `${(x - .5) * 2 * tiltMax}deg`);
  card.style.setProperty("--rx", `${(.5 - y) * 2 * tiltMax}deg`);
  card.style.setProperty("--gx", `${x * 100}%`);
  card.style.setProperty("--gy", `${y * 100}%`);
  card.classList.add("tilting");
  tilted = card;
}
function untilt() {
  if (!tilted) return;
  tilted.classList.remove("tilting");
  for (const prop of ["--rx", "--ry"]) tilted.style.removeProperty(prop);
  tilted = null;
}
const noMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
document.addEventListener("pointerdown", event => {
  const card = event.target.closest(".tilt-card");
  if (card && !noMotion()) tilt(card, event);
}, { passive: true });
document.addEventListener("pointermove", event => {
  if (noMotion()) return;
  const card = event.target.closest(".tilt-card");
  if (event.pointerType === "mouse") {
    if (tilted && tilted !== card) untilt();
    if (card) tilt(card, event);
  } else if (tilted && card === tilted) {
    tilt(card, event);
  }
}, { passive: true });
document.addEventListener("pointerup", event => { if (event.pointerType !== "mouse") untilt(); });
document.addEventListener("pointercancel", untilt);
document.addEventListener("pointerout", event => {
  if (tilted && event.pointerType === "mouse" && !tilted.contains(event.relatedTarget)) untilt();
});

document.addEventListener("click", event => {
  const route = event.target.closest('dialog a[href^="#"]');
  if (route) {
    event.preventDefault();
    go(route.getAttribute("href").slice(1));
    return;
  }
  const target = event.target.closest("[data-action]");
  if (!target || target.disabled) return;
  ordered(() => onAction(target.dataset.action, target.dataset.id));
});
dialog.addEventListener("submit", event => {
  event.preventDefault();
  const form = event.target;
  const values = Object.fromEntries(new FormData(form));
  ordered(async () => {
    if (form.dataset.form === "profile") {
      const thenDraw = form.dataset.draw === "true";
      await mutate({ type: "profile", profile: { ...values, minutes: Number(values.minutes) } });
      if (thenDraw) await draw();
      else { dialog.close(); say("偏好已儲存。"); }
    } else if (form.dataset.form === "report") {
      const report = { ...values, sample: form.dataset.sample === "true" };
      const run = await mutate({ type: "preview", id: form.dataset.id, report });
      showReview(run);
    } else if (form.dataset.form === "feedback") {
      await mutate({ type: "feedback", clarity: Number(values.clarity), relevance: Number(values.relevance), note: values.note });
      feedback();
      say("已儲存回饋。可以複製給課堂小組。");
    }
  });
});
app.addEventListener("submit", event => {
  const form = event.target;
  if (form.dataset.form !== "welcome") return;
  event.preventDefault();
  const values = Object.fromEntries(new FormData(form));
  ordered(async () => {
    await mutate({ type: "profile", profile: { ...values, minutes: Number(values.minutes) } });
    pendingId = makeUserId();
    say(`歡迎！你的試玩 ID 是 ${state.profile.user_id}`);
    await draw();
  });
});
dialog.addEventListener("close", () => {
  if (!dialog.open && trigger?.isConnected) trigger.focus({ preventScroll: true });
});
window.addEventListener("hashchange", () => {
  if (dialog.open) dialog.close();
  render();
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
});
window.addEventListener("storage", event => {
  if (event.key !== key) return;
  state = loadState();
  render();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) render();
});
for (const mark of document.querySelectorAll("[data-icon]")) mark.outerHTML = icon(mark.dataset.icon);
if (state.profile && !state.profile.user_id) ordered(() => mutate({ type: "profile", profile: state.profile }));
else sharePreference();
render();
