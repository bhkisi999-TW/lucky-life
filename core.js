// 共用核心：正式會員資料由 Apps Script / Google Sheets 管理。
import { icon } from "./icons.js";
import { newState, balance, preferencePayload, dayKey, missionById } from "./model.js";
import { missions } from "./content.js";
import { initLiff, isLineLoggedIn, beginLineLogin, apiRequest } from "./api.js";

export const app = document.querySelector("#app");
export const dialog = document.querySelector("#dialog");
const toast = document.querySelector("#toast");
export const key = "lucky-life-public:v1";
const prefKey = "lucky-life:preference";
let busy = false;
let toastTimer;
let trigger;
let appInitialized = false;
export let state = newState();
export let drawing = false;
export const setDrawing = value => { drawing = value; };

const pages = {};
const actions = {};
const forms = {};
export const registerPage = (name, render) => { pages[name] = render; };
export const registerActions = map => Object.assign(actions, map);
export const registerForms = map => Object.assign(forms, map);
export const runAction = (name, id) => actions[name]?.(id);
export const runForm = (name, form, values) => forms[name]?.(form, values);

export const fmtDate = new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false });
export const find = id => state.runs.find(run => run.id === id);
export const latestCompletion = () => state.runs.findLast(run => run.status === "completed");
export const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

export function loadState() { return newState(); }
export function reloadState() { return refreshState(); }

function asDate(value) {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value < 100000000000 ? Math.round((value - 25569) * 86400000) : value;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : Date.now();
}
function parseArray(value) {
  if (Array.isArray(value)) return value;
  try { const parsed = JSON.parse(String(value || "[]")); return Array.isArray(parsed) ? parsed : []; }
  catch { return []; }
}
function boolValue(value) { return value === true || String(value).toLowerCase() === "true" || value === 1; }

function hydrateSnapshot(data) {
  const apiMissions = (data.missions || []).map(row => ({
    id: String(row.mission_id), topic: String(row.topic), rarity: String(row.rarity),
    title: String(row.title), minutes: Number(row.minutes || 0), coins: Number(row.reward_points || 0),
    desc: String(row.description || ""), skill: String(row.skill || ""),
    steps: parseArray(row.steps), example: parseArray(row.example),
    verificationType: String(row.verification_type || ""), verificationCriteria: String(row.verification_criteria || ""),
  }));
  if (apiMissions.length) {
    missions.splice(0, missions.length, ...apiMissions);
    missionById.clear();
    apiMissions.forEach(m => missionById.set(m.id, m));
  }

  const submissions = data.submissions || [];
  const runs = (data.runs || []).slice().reverse().map(row => {
    const submitted = submissions.find(s => s.user_mission_id === row.user_mission_id);
    const statusMap = { drawn: "offered", accepted: "accepted", in_progress: "doing", pending_review: "review", completed: "completed", skipped: "skipped", rerolled: "skipped", retry: "doing" };
    const createdAt = asDate(row.draw_at);
    const report = submitted ? {
      action: String(submitted.action_text || ""),
      outcome: String(submitted.outcome_text || ""),
      link: String(submitted.evidence_url || ""),
      sample: boolValue(submitted.is_sample),
    } : null;
    return {
      id: String(row.user_mission_id), day: dayKey(createdAt),
      missionId: String(row.mission_id), status: statusMap[row.status] || "skipped",
      createdAt, completedAt: row.completed_at ? asDate(row.completed_at) : null,
      deadlineAt: row.deadline_at ? asDate(row.deadline_at) : null,
      report, savedStory: boolValue(row.saved_story), drawType: String(row.draw_type || "initial"),
    };
  });

  const profile = data.profile ? {
    user_id: String(data.profile.user_id), nickname: String(data.profile.nickname || ""),
    mode: String(data.profile.mode), topic: String(data.profile.topic),
    minutes: Number(data.profile.minutes), updated_at: data.profile.updated_at || null,
  } : null;
  const ledger = (data.ledger || []).slice().reverse().map(row => ({
    id: row.transaction_type === "daily_checkin" ? `checkin:${row.reference_id}` : row.transaction_type === "streak_bonus" ? `streak:${row.reference_id}` : String(row.idempotency_key || row.transaction_id), delta: Number(row.points_delta || 0),
    label: String(row.description || row.transaction_type || "交易"), time: asDate(row.created_at),
  }));
  const vouchers = (data.vouchers || []).map(row => ({
    id: String(row.voucher_id), couponId: String(row.coupon_id),
    redeemedAt: asDate(row.redeemed_at), usedAt: row.used_at ? asDate(row.used_at) : null,
  }));
  const feedback = data.feedback ? {
    clarity: Number(data.feedback.clarity), relevance: Number(data.feedback.relevance), note: String(data.feedback.note || ""),
  } : null;

  state = {
    login: data.user ? { method: "line", user_id: String(data.user.user_id), at: Date.now() } : null,
    profile, runs, ledger, vouchers, feedback,
  };
  sharePreference();
  render();
}

async function refreshState() {
  if (!isLineLoggedIn()) return;
  const data = await apiRequest("getAppState");
  hydrateSnapshot(data);
  return state;
}

export async function initializeApp() {
  try {
    await initLiff();
    appInitialized = true;
    if (isLineLoggedIn()) {
      await apiRequest("login");
      await refreshState();
    }
  } catch (error) {
    appInitialized = true;
    render();
    say(error.message);
  }
  render();
}

function runIdFor(id) { return state.runs.find(run => run.id === id); }
async function refreshAndReturn(id) {
  await refreshState();
  return id ? runIdFor(id) : null;
}

export async function mutate(input) {
  if (!appInitialized) await initializeApp();
  let result;
  switch (input.type) {
    case "login": {
      await initLiff();
      if (!isLineLoggedIn()) return beginLineLogin();
      result = await apiRequest("login");
      await refreshState();
      return result;
    }
    case "profile":
      result = await apiRequest("savePreference", { preference: input.profile });
      await refreshState();
      return state.profile;
    case "draw": {
      result = await apiRequest("draw", { request_id: `DRAW_${crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}_${Math.random()}`}` });
      await refreshState();
      return runIdFor(result.user_mission.user_mission_id);
    }
    case "accept":
      await apiRequest("accept", { user_mission_id: input.id });
      return refreshAndReturn(input.id);
    case "start":
      await apiRequest("start", { user_mission_id: input.id });
      return refreshAndReturn(input.id);
    case "skip":
      await apiRequest("skip", { user_mission_id: input.id });
      return refreshAndReturn(input.id);
    case "preview":
      await apiRequest("submit", { user_mission_id: input.id, evidence: input.report, request_id: `SUB_${crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}_${Math.random()}`}` });
      return refreshAndReturn(input.id);
    case "edit-report":
      await apiRequest("editReport", { user_mission_id: input.id });
      return refreshAndReturn(input.id);
    case "complete":
      await apiRequest("complete", { user_mission_id: input.id });
      return refreshAndReturn(input.id);
    case "save-story":
      await apiRequest("saveStory", { user_mission_id: input.id });
      return refreshAndReturn(input.id);
    case "checkin":
      result = await apiRequest("checkin");
      await refreshState();
      return result;
    case "redeem":
      result = await apiRequest("redeem", { coupon_id: input.id });
      await refreshState();
      return state.vouchers.find(v => v.id === result.voucher.voucher_id);
    case "use":
      result = await apiRequest("useVoucher", { voucher_id: input.id });
      await refreshState();
      return state.vouchers.find(v => v.id === input.id);
    case "feedback":
      result = await apiRequest("feedback", { feedback: input });
      await refreshState();
      return state.feedback;
    case "reset":
      throw new Error("正式會員資料已保存在雲端，為避免誤刪，前端不提供清空正式帳號資料。請聯絡專案管理者處理測試資料。");
    default:
      throw new Error("不支援的操作。");
  }
}

export function sharePreference() {
  const payload = preferencePayload(state);
  try {
    if (payload) localStorage.setItem(prefKey, JSON.stringify(payload));
    else localStorage.removeItem(prefKey);
  } catch {}
  window.dispatchEvent(new CustomEvent("lucky-life:preference", { detail: payload }));
}
window.LuckyLife = { getPreference: () => preferencePayload(state) };

export function say(text, duration = 4800) {
  const inDialog = dialog.open ? dialog.querySelector(".modal-status") : null;
  if (inDialog) { inDialog.textContent = text; return; }
  clearTimeout(toastTimer);
  toast.textContent = text;
  toastTimer = setTimeout(() => { toast.textContent = ""; }, duration);
}
export function view() {
  const next = location.hash.slice(1);
  return pages[next] && next !== "home" ? next : "home";
}
export function go(next) {
  if (dialog.open) dialog.close();
  if (view() === next) { render(); return; }
  location.hash = next;
}
export function render() {
  if (!app || !pages[view()]) return;
  const current = view();
  for (const nav of document.querySelectorAll("[data-view]")) {
    if (nav.dataset.view === current) nav.setAttribute("aria-current", "page");
    else nav.removeAttribute("aria-current");
  }
  document.querySelector("#header-coins").textContent = balance(state);
  if (app.contains(toast)) document.body.append(toast);
  app.innerHTML = pages[current]();
  app.querySelector(".login-screen")?.append(toast);
  document.body.classList.toggle("entry", Boolean(app.querySelector(".entry-screen")));
}
export function tag(text, variant = "", glyph = "") {
  return `<span class="tag ${variant}">${glyph ? icon(glyph) : ""}${text}</span>`;
}
export function button(action, text, variant = "primary", options = {}) {
  const { id, glyph, disabled = false } = options;
  return `<button type="button" class="btn ${variant}" data-action="${action}"${id ? ` data-id="${id}"` : ""}${disabled ? " disabled" : ""}>${glyph ? icon(glyph) : ""}${text}</button>`;
}
export const link = (anchor, text, variant = "secondary") => `<a href="#${anchor}" class="btn ${variant}">${text}</a>`;
export const points = amount => tag(`<span class="price-flow">${amount} 幸運幣</span>`, "gold");
export const pageHead = (kicker, title, copy) => `<section class="page-head"><span class="kicker">${kicker}</span><h1>${title}</h1><p>${copy}</p></section>`;
export function modal(title, badge, summary, content) {
  if (!dialog.open) trigger = document.activeElement;
  dialog.innerHTML = `<div class="modal"><div class="modal-head"><div>${badge}<h2 id="dialog-title" tabindex="-1">${title}</h2>${summary ? `<p class="hint">${summary}</p>` : ""}</div><button type="button" class="icon-button close" data-action="close" aria-label="關閉視窗">${icon("close")}</button></div>${content}<p class="modal-status" role="status" aria-live="polite"></p></div>`;
  dialog.classList.toggle("task-dialog", Boolean(dialog.querySelector(".modal > :is(.steps, form[data-form='report'])")));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  dialog.querySelector("#dialog-title").focus({ preventScroll: true });
}
export const returnFocus = () => { if (!dialog.open && trigger?.isConnected) trigger.focus({ preventScroll: true }); };
export function selectOptions(options, value) {
  return options.map(([id, text]) => `<option value="${id}"${String(id) === String(value) ? " selected" : ""}>${text}</option>`).join("");
}
export async function copy(value) {
  try { await navigator.clipboard.writeText(value); say("已複製。"); }
  catch { modal("手動複製", "", "選取下方內容後即可複製。", `<textarea aria-label="可複製內容" rows="5" readonly>${escape(value)}</textarea>`); const area = dialog.querySelector("textarea"); area.focus(); area.select(); }
}
export async function ordered(fn) {
  if (busy) return;
  busy = true;
  try { await fn(); }
  catch (error) { if (drawing) { drawing = false; render(); } say(error.message); }
  finally { busy = false; }
}
