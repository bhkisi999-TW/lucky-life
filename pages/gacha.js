// 扭蛋機頁面：登入／偏好、首頁扭蛋機、抽扭蛋
// 負責人：主視覺
import { topics, rarity } from "../content.js";
import { icon } from "../icons.js";
import { dayKey, balance, checkedIn, todayRuns, activeRun, drawPlan, drawOdds, costFor, checkinCoins, paidRerollCoins, makeUserId } from "../model.js";
import {
  state, drawing, setDrawing, dialog, mutate, render, say, view, escape, tag, button, modal, selectOptions,
  registerPage, registerActions, registerForms,
} from "../core.js";
import { showTask } from "./missions.js";

let pendingId = makeUserId();
export const newPendingId = () => { pendingId = makeUserId(); };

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

export function showProfile(scenario = "", thenDraw = false) {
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

export async function draw() {
  if (!state.profile) {
    showProfile("", true);
    return;
  }
  const plan = drawPlan(state, Date.now());
  if (plan.error) throw new Error(plan.error);
  if (balance(state) < costFor(plan.kind)) throw new Error("幸運幣不足，無法重抽。");
  setDrawing(true);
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
    setDrawing(false);
    render();
  }
  showTask(run.id, true);
}

registerPage("home", home);

registerActions({
  profile: () => showProfile(),
  scenario: id => showProfile(id, !activeRun(state, Date.now()) && !todayRuns(state, dayKey()).length),
  rules: () => showRules(),
  draw: () => draw(),
  checkin: async () => {
    const result = await mutate({ type: "checkin" });
    say(`簽到成功，+${result.earned} 幸運幣。連續簽到 ${result.streak} 天。`);
  },
});

registerForms({
  profile: async (form, values) => {
    const thenDraw = form.dataset.draw === "true";
    await mutate({ type: "profile", profile: { ...values, minutes: Number(values.minutes) } });
    if (thenDraw) await draw();
    else { dialog.close(); say("偏好已儲存。"); }
  },
  welcome: async (form, values) => {
    await mutate({ type: "profile", profile: { ...values, minutes: Number(values.minutes) } });
    newPendingId();
    say(`歡迎！你的試玩 ID 是 ${state.profile.user_id}`);
    await draw();
  },
});
