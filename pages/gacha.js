// 扭蛋機頁面：首頁扭蛋機、偏好設定、抽扭蛋
// 登入頁目前提供試玩入口，之後再串接 LINE。
// 負責人：主視覺
import { topics, rarity } from "../content.js";
import { icon } from "../icons.js";
import { dayKey, balance, checkedIn, todayRuns, activeRun, drawPlan, drawOdds, costFor, checkinCoins, paidRerollCoins, missionById } from "../model.js";
import {
  state, drawing, setDrawing, dialog, mutate, render, say, view, escape, tag, button, modal, lineMode,
  registerPage, registerActions, registerForms,
} from "../core.js";
import { showTask } from "./missions.js";
import { machineHTML, playDraw } from "./gacha-machine.js";

// 稜光流線：彩虹光線從上方流下，碰到扭蛋機就彎曲繞開（樣式在 css/gacha.css）
const streamPaths = [
  "M-30 -10 C 40 -6, 62 90, 70 150 S 60 250, 120 330",
  "M-30 22 C 30 26, 46 100, 52 152 S 40 248, 90 330",
  "M-30 54 C 18 60, 30 112, 34 156 S 20 246, 56 330",
  "M330 -10 C 260 -6, 238 90, 230 150 S 240 250, 180 330",
  "M330 22 C 270 26, 254 100, 248 152 S 260 248, 210 330",
  "M330 54 C 282 60, 270 112, 266 156 S 280 246, 244 330",
];
const sparks = [[34, 70, 1.6, 0], [268, 52, 1.4, -1], [22, 210, 1.2, -2], [280, 196, 1.6, -0.5], [150, 18, 1.2, -1.6], [60, 290, 1.4, -2.4], [244, 286, 1.2, -0.9]];
const prismStreams = `<svg class="prism-streams" viewBox="0 0 300 300" preserveAspectRatio="xMidYMid meet">
  <defs><linearGradient id="prism-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8ff7e4"/><stop offset=".35" stop-color="#c3b0ff"/><stop offset=".7" stop-color="#ff9ad6"/><stop offset="1" stop-color="#ffc98a"/></linearGradient></defs>
  <g class="prism-base">${streamPaths.map(d => `<path d="${d}"/>`).join("")}</g>
  <g class="prism-flow">${streamPaths.map(d => `<path d="${d}"/>`).join("")}</g>
  <g>${sparks.map(([x, y, r, delay]) => `<circle class="prism-spark" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${delay}s"/>`).join("")}</g>
</svg>`;

// 打字機標題（T2 循環）：先只有游標 → 一個字一個字打出來 → 停 3 秒 → 刪掉 → 重打
// 第一次打字比較快；首頁重新畫面時，會接著目前的進度，不會從頭開始
const TITLE = "今天，抽一顆人生扭蛋。";
const titleChars = [...TITLE];
const tw = { shown: 0, holding: false, first: true, timer: null };
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function typewriterHTML() {
  const shown = reducedMotion() ? titleChars.length : tw.shown;
  const chars = titleChars.map((c, i) => `<span class="ch${i < shown ? " on" : ""}">${c}</span>`);
  chars.splice(shown, 0, `<span class="caret${tw.holding ? " hold" : ""}"></span>`);
  return `<span class="ghost" aria-hidden="true">${TITLE}</span><span class="live" aria-hidden="true">${chars.join("")}</span>`;
}
function paintTitle() {
  const live = document.querySelector("#main-title .live");
  if (!live) return;
  const chars = live.querySelectorAll(".ch");
  const caret = live.querySelector(".caret");
  chars.forEach((ch, i) => ch.classList.toggle("on", i < tw.shown));
  caret.classList.toggle("hold", tw.holding);
  if (tw.shown) chars[tw.shown - 1].after(caret); else live.prepend(caret);
}
function typewriterStep(phase = "start") {
  clearTimeout(tw.timer);
  if (reducedMotion()) return;
  const next = (ms, p) => { tw.timer = setTimeout(() => typewriterStep(p), ms); };
  if (phase === "start") return next(tw.first ? 400 : 600, "type");
  if (phase === "type") {
    tw.holding = false;
    if (tw.shown < titleChars.length) { tw.shown++; paintTitle(); return next(tw.first ? 70 : 120, "type"); }
    tw.first = false; tw.holding = true; paintTitle(); return next(3000, "erase");
  }
  if (phase === "erase") {
    tw.holding = false;
    if (tw.shown > 0) { tw.shown--; paintTitle(); return next(45, "erase"); }
    return next(0, "start");
  }
}
typewriterStep();

// ===== 入口：① LINE 登入頁（示範）→ ② 第一次登入的興趣偏好頁 → 首頁 =====
const topicColors = { ai: "#ff7cc8", reading: "#4fe0c8", life: "#ffc857", health: "#7cf08a", career: "#a98bff" };
const track = (name, options, value) => `<div class="track" role="radiogroup">${options.map(([v, label]) =>
  `<label><input type="radio" name="${name}" value="${v}"${String(v) === String(value) ? " checked" : ""}><span>${label}</span></label>`).join("")}</div>`;

// 偏好題目：偏好頁與右上角「設定」視窗共用
function prefFields(pref, scenario = "") {
  const topicOptions = Object.entries(topics).filter(([id]) => !lineMode || ["ai", "reading"].includes(id));
  const selected = scenario || pref?.topic;
  const topic = topicOptions.some(([id]) => id === selected) ? selected : topicOptions[0][0];
  const tiles = topicOptions.map(([id, t]) => `<label class="topic-tile" style="--c:${topicColors[id]}">
    <input type="radio" name="topic" value="${id}"${id === topic ? " checked" : ""}><span class="orb">${t.mark}</span><span>${t.label}</span></label>`).join("");
  return `<fieldset class="pref-q"><legend>想試的主題</legend><div class="topic-tiles">${tiles}</div></fieldset>
    <fieldset class="pref-q"><legend>每天可投入的時間</legend>${track("minutes", [[30, "30 分鐘"], [60, "60 分鐘"], [180, "3 小時"]], scenario ? 30 : pref?.minutes || 30)}</fieldset>
    <fieldset class="pref-q"><legend>推薦方式</legend>${track("mode", [["rotate", "輪替探索"], ["focus", "單一主題"]], scenario ? "focus" : pref?.mode || "rotate")}
      <p class="pref-help">輪替探索從所選主題開始找任務，之後會輪換主題。單一主題只抽所選主題。</p></fieldset>`;
}

function loginPage() {
  return `<section class="entry-screen login-screen" aria-labelledby="login-title">
    <div class="login-card">
      <div class="entry-brand"><img src="logo-icon.webp" alt="" width="40" height="40"><span><b>Lucky Life</b><small>人生扭蛋</small></span></div>
      <img class="login-machine" src="gacha-machine.webp" alt="透明水晶扭蛋機">
      <h1 id="login-title" class="login-title">今天，抽一顆人生扭蛋。</h1>
      <p class="login-sub">每天一個小任務，累積幸運幣。</p>
      <div class="login-actions">
        <button type="button" class="btn primary crystal-cta entry-start" data-action="line-login">${lineMode ? "使用 LINE 登入" : "進入 Lucky Life 試玩"}</button>
        <p class="login-note">${lineMode ? "LINE 整合測試。請使用專案測試帳號。" : "試玩無須登入 LINE，進度保存在這個瀏覽器。"}</p>
      </div>
    </div>
  </section>`;
}

function prefPage() {
  return `<section class="entry-screen pref-screen" aria-labelledby="pref-title">
    <div class="entry-brand"><img src="logo-icon.webp" alt="" width="40" height="40"><span><b>Lucky Life</b><small>人生扭蛋</small></span></div>
    <span class="pref-step">步驟 2／2・興趣偏好</span>
    <h1 id="pref-title" class="pref-title">你想從哪裡開始？</h1>
    <form data-form="preference" class="pref-form">
      ${prefFields(null)}
      <button class="btn primary pref-submit" type="submit">儲存偏好並前往首頁</button>
    </form>
  </section>`;
}

function home() {
  if (!state.profile) return state.login ? prefPage() : loginPage();
  const now = Date.now();
  const today = dayKey(now);
  const used = todayRuns(state, today).length;
  const signed = checkedIn(state, today);
  const active = activeRun(state, now);
  const plan = drawPlan(state, now);
  const title = plan.kind === "paid" ? `用 ${paidRerollCoins} 幸運幣重抽` : plan.kind === "free" ? "免費重抽" : "抽一顆扭蛋";
  const capsule = '<img class="draw-capsule" src="logo-icon.webp" alt="" width="34" height="34">';
  const mainAction = drawing
    ? button("draw", capsule + "扭蛋滾動中…", "primary crystal-cta draw", { disabled: true })
    : active
    ? button("task", "查看手上的任務", "primary crystal-cta draw", { id: active.id, glyph: "list" })
    : button("draw", capsule + title, "primary crystal-cta draw", { disabled: Boolean(plan.error || balance(state) < costFor(plan.kind)) });
  const sub = !state.profile ? "首次試玩先選主題與時間"
    : !active && plan.error ? plan.error
    : !active && balance(state) < costFor(plan.kind) ? `點數重抽需要 ${paidRerollCoins} 幸運幣`
    : `今日免費抽取 ${used ? 0 : 1} 次・免費重抽 ${used > 1 ? 0 : 1} 次`;
  const pref = state.profile;
  return `<section class="hero" aria-labelledby="main-title">
    <div class="hero-copy">
      <span class="kicker">${icon("sparkles")} 每日短任務</span>
      <h1 id="main-title" tabindex="-1" class="typewriter" aria-label="${TITLE}">${typewriterHTML()}</h1>
      <p class="phrases"><span>做一件今天能完成的小任務，</span><span>領取幸運幣，</span><span>解鎖相關資源與示範優惠。</span></p>
    </div>
    <div class="hero-art${drawing ? " drawing" : ""}">${prismStreams}<span class="gacha-fox" aria-hidden="true"></span>${machineHTML()}</div>
    <div class="hero-action">${mainAction}<span class="hint">${sub}</span></div>
  </section>
  <section class="strip" aria-label="今日試玩狀態">
    <article class="strip-card checkin-card${signed ? " is-checked-in" : ""}">
      <span class="block-icon">${icon(signed ? "check" : "calendar")}</span>
      <div><h2>每日簽到</h2><p>${signed ? "明天可再次簽到" : `領取 +${checkinCoins} 幸運幣`}</p></div>
      ${signed ? `<span class="checkin-status">${icon("check")}已入帳</span>` : button("checkin", "立即簽到", "checkin-action")}
    </article>
    <article class="strip-card"><span class="block-icon">${icon("settings")}</span><div><h2>推薦偏好</h2><p>${pref ? `${pref.mode === "focus" ? "單一主題" : "輪替推薦"} · ${topics[pref.topic]?.label ?? "未設定主題"}` : "選擇主題與時間"}</p></div>${button("profile", pref ? "修改偏好" : "設定偏好", "secondary")}</article>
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

export function showProfile(scenario = "") {
  const pref = state.profile;
  const selected = scenario || pref?.topic || "ai";
  const active = activeRun(state, Date.now());
  modal("設定試玩偏好", tag("快速開始", "", "settings"),
    active ? "今天已抽到的任務會保留，新設定從下一次抽取生效。" : "用暱稱即可試玩。偏好會決定下一張任務卡的主題與時間。",
    `<form data-form="profile" class="pref-form">
      ${pref?.user_id ? `<p class="id-card">試玩 ID：<b>${escape(pref.user_id)}</b></p>` : ""}
      <label>試玩暱稱（選填）<input name="nickname" maxlength="16" autocomplete="off" placeholder="例如：小幸運" value="${escape(pref?.nickname)}"></label>
      ${prefFields(pref, scenario)}
      <div class="actions"><button class="btn primary" type="submit">儲存偏好</button>${!lineMode && (state.runs.length || state.ledger.length) ? button("reset", "重新開始試玩", "text") : ""}</div>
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

export async function draw() {
  if (!state.profile) {
    showProfile();
    return;
  }
  const plan = drawPlan(state, Date.now());
  if (plan.error) throw new Error(plan.error);
  if (balance(state) < costFor(plan.kind)) throw new Error("幸運幣不足，無法重抽。");
  setDrawing(true);
  if (dialog.open) dialog.close();
  // 先決定抽到哪一張任務（存進資料），動畫才知道要掉出哪一種稀有度的扭蛋
  let run;
  try {
    run = await mutate({ type: "draw", kind: plan.kind, replaceId: plan.replaceId });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (view() !== "home") modal("扭蛋滾動中…", "", "", `<div class="draw-modal">${machineHTML("扭蛋機正在轉動")}</div>`);
      const stage = (dialog.open ? dialog : document).querySelector(".gm");
      stage?.scrollIntoView({ block: "nearest" });
      await playDraw(stage, missionById.get(run.missionId).rarity);
    }
  } finally {
    setDrawing(false);
    if (dialog.open) dialog.close();
    render();
  }
  showTask(run.id, true);
}

registerPage("home", home);

registerActions({
  "line-login": () => mutate({ type: "login" }),
  profile: () => showProfile(),
  scenario: id => showProfile(id),
  rules: () => showRules(),
  draw: () => draw(),
  checkin: async () => {
    const result = await mutate({ type: "checkin" });
    say(`簽到成功，+${result.earned} 幸運幣。連續簽到 ${result.streak} 天。`);
  },
});

registerForms({
  preference: async (form, values) => {
    await mutate({ type: "profile", profile: { ...values, minutes: Number(values.minutes) } });
    document.querySelector("#main-title")?.focus({ preventScroll: true });
    say("偏好已儲存。準備好了，就抽一顆扭蛋吧！");
  },
  profile: async (form, values) => {
    await mutate({ type: "profile", profile: { ...values, minutes: Number(values.minutes) } });
    dialog.close();
    say("偏好已儲存，下次抽選時生效。");
  },
});
