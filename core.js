// 共用核心：資料儲存、畫面切換、共用小工具
// 負責人：主視覺。各頁面都會用到這個檔案，要修改請先在 PR 說明。
import { icon } from "./icons.js";
import { newState, apply, balance, preferencePayload, dayKey, missionById } from "./model.js";
import { missions, topics, rarity } from "./content.js";
import { apiRequest, beginLineLogin, initLiff, lineToken } from "./api.js";

export const app = document.querySelector("#app");
export const dialog = document.querySelector("#dialog");
const toast = document.querySelector("#toast");
export const key = "lucky-life-public:v1";
export const lineMode = new URLSearchParams(location.search).get("mode") === "line";
const demoMissions = [...missions];
const prefKey = "lucky-life:preference";
let localSupported = true;
let busy = false;
let toastTimer;
let trigger;

// 目前的試玩資料（其他檔案只能讀，要改資料請用 mutate）
export let state = lineMode ? newState() : loadState();
// 扭蛋是否正在滾動
export let drawing = false;
export const setDrawing = value => { drawing = value; };

// 各頁面註冊自己的畫面、按鈕動作、表單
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
export const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

export function loadState(fallback = newState()) {
  try {
    const local = JSON.parse(localStorage.getItem(key));
    return local && Array.isArray(local.ledger) && Array.isArray(local.runs) && Array.isArray(local.vouchers) ? local : fallback;
  } catch {
    return fallback;
  }
}
export function reloadState() { if (!lineMode) state = loadState(); }

export async function mutate(input) {
  if (lineMode) return mutateLine(input);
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

function webUrl(value) {
  try {
    const url = new URL(value);
    if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password) return url.href;
  } catch {}
  return "";
}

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
  })).filter(m => m.id && Object.hasOwn(topics, m.topic) && Object.hasOwn(rarity, m.rarity));
  missions.splice(0, missions.length, ...apiMissions);
  apiMissions.forEach(m => missionById.set(m.id, m));

  const submissions = data.submissions || [];
  const runs = (data.runs || []).slice().reverse().map(row => {
    const submitted = submissions.findLast(s => String(s.user_mission_id) === String(row.user_mission_id));
    const statusMap = { drawn: "offered", accepted: "accepted", in_progress: "doing", pending_review: "review", completed: "completed", skipped: "skipped", rerolled: "skipped", retry: "doing" };
    const createdAt = asDate(row.draw_at);
    const report = submitted ? {
      action: String(submitted.action_text || ""),
      outcome: String(submitted.outcome_text || ""),
      link: webUrl(submitted.evidence_url),
      sample: boolValue(submitted.is_sample),
    } : { action: "", outcome: "", link: "", sample: false };
    const missionId = String(row.mission_id);
    if (!missionById.has(missionId)) {
      missionById.set(missionId, {
        id: missionId, topic: "", rarity: "common", title: "過往任務",
        minutes: 0, coins: 0, desc: "", skill: "", steps: [], example: [],
      });
    }
    return {
      id: String(row.user_mission_id), day: dayKey(createdAt),
      missionId: String(row.mission_id), status: statusMap[row.status] || "skipped",
      createdAt, completedAt: row.completed_at ? asDate(row.completed_at) : null,
      deadlineAt: row.deadline_at ? asDate(row.deadline_at) : null,
      report, savedStory: boolValue(row.saved_story), drawType: String(row.draw_type || "initial"),
    };
  }).sort((a, b) => a.createdAt - b.createdAt);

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

let lineSession = null;

function resetLineState() {
  lineSession = null;
  clearTimeout(toastTimer);
  toast.textContent = "";
  state = newState();
  missions.splice(0, missions.length, ...demoMissions);
  missionById.clear();
  demoMissions.forEach(mission => missionById.set(mission.id, mission));
  if (dialog.open) dialog.close();
  sharePreference();
  render();
}

async function readLineState(token) {
  const snapshot = await apiRequest("getAppState", {}, token);
  if (lineSession !== token || lineToken() !== token) {
    throw new Error("LINE 登入狀態已變更，請重新登入。");
  }
  if (!snapshot.user?.user_id) throw new Error("後端未回傳 LINE 會員資料。");
  if (state.login && state.login.user_id !== String(snapshot.user.user_id)) {
    resetLineState();
    throw new Error("會員狀態已變更，請重新登入。");
  }
  hydrateSnapshot(snapshot);
}

async function loginLine(token) {
  resetLineState();
  lineSession = token;
  try {
    await apiRequest("login", {}, token);
    await readLineState(token);
  } catch (error) {
    if (lineSession === token) resetLineState();
    throw error;
  }
}

export async function initializeLine() {
  await initLiff();
  const token = lineToken();
  if (token) await loginLine(token);
}

const lineOperation = {
  accept: "accept", start: "start", skip: "skip", preview: "submit",
  "edit-report": "editReport", complete: "complete", "save-story": "saveStory",
  checkin: "checkin", redeem: "redeem", use: "useVoucher", feedback: "feedback",
  profile: "savePreference", draw: "draw",
};

async function mutateLine(input) {
  const { type, id } = input;
  await initLiff();
  const token = lineToken();
  if (type === "login") return token ? loginLine(token) : beginLineLogin();
  if (type === "reset") throw new Error("LINE 會員資料的清除由專案管理者處理。");
  if (!token || token !== lineSession || !state.login) {
    resetLineState();
    throw new Error("LINE 登入狀態已變更，請重新登入。");
  }
  if (!Object.hasOwn(lineOperation, type)) throw new Error("不支援的操作。");

  const payload = {};
  if (["accept", "start", "skip", "preview", "edit-report", "complete", "save-story"].includes(type)) {
    payload.user_mission_id = id;
  }
  if (type === "profile") payload.preference = input.profile;
  if (type === "preview") payload.evidence = input.report;
  if (type === "redeem") payload.coupon_id = id;
  if (type === "use") payload.voucher_id = id;
  if (type === "feedback") payload.feedback = input;
  if (type === "draw" || type === "preview") {
    const prefix = type === "draw" ? "DRAW" : "SUB";
    payload.request_id = `${prefix}_${crypto.randomUUID()}`;
  }
  try {
    const result = await apiRequest(lineOperation[type], payload, token);
    await readLineState(token);
    if (type === "draw") {
      const run = find(String(result.user_mission?.user_mission_id));
      if (!run) throw new Error("已送出抽取，暫時無法顯示任務，請重新整理確認。");
      return run;
    }
    if (payload.user_mission_id) return find(id);
    if (type === "profile") return state.profile;
    return result;
  } catch (error) {
    if (lineSession === token && lineToken() !== token) resetLineState();
    throw error;
  }
}

export function checkLineSession() {
  if (lineMode && state.login && lineToken() !== lineSession) resetLineState();
}

// 偏好傳遞：同時存一份固定格式，給 B/F 或 C03 串接時讀取
export function sharePreference() {
  const payload = preferencePayload(state);
  if (!lineMode) {
    try {
      if (payload) localStorage.setItem(prefKey, JSON.stringify(payload));
      else localStorage.removeItem(prefKey);
    } catch {}
  }
  window.dispatchEvent(new CustomEvent("lucky-life:preference", { detail: payload }));
}
window.LuckyLife = { getPreference: () => preferencePayload(state) };

export function say(text, duration = 4800) {
  const inDialog = dialog.open ? dialog.querySelector(".modal-status") : null;
  if (inDialog) {
    inDialog.textContent = text;
    return;
  }
  clearTimeout(toastTimer);
  toast.textContent = text;
  toastTimer = setTimeout(() => { toast.textContent = ""; }, duration);
}

export function view() {
  if (lineMode && !state.profile) return "home";
  const next = location.hash.slice(1);
  return pages[next] && next !== "home" ? next : "home";
}

export function go(next) {
  if (dialog.open) dialog.close();
  if (view() === next) {
    render();
    return;
  }
  location.hash = next;
}

export function render() {
  const current = view();
  for (const nav of document.querySelectorAll("[data-view]")) {
    if (nav.dataset.view === current) nav.setAttribute("aria-current", "page");
    else nav.removeAttribute("aria-current");
  }
  document.querySelector("#header-coins").textContent = balance(state);
  app.innerHTML = pages[current]();
  document.body.classList.toggle("entry", Boolean(app.querySelector(".entry-screen")));
}

export function tag(text, variant = "", glyph = "") {
  return `<span class="tag ${variant}">${glyph ? icon(glyph) : ""}${text}</span>`;
}

export function button(action, text, variant = "primary", options = {}) {
  const { id, glyph, disabled = false } = options;
  return `<button type="button" class="btn ${variant}" data-action="${action}"${id ? ` data-id="${escape(id)}"` : ""}${disabled ? " disabled" : ""}>${glyph ? icon(glyph) : ""}${text}</button>`;
}
export const link = (anchor, text, variant = "secondary") => `<a href="#${anchor}" class="btn ${variant}">${text}</a>`;
export const points = amount => tag(`<span class="price-flow">${amount} 幸運幣</span>`, "gold");
export const pageHead = (kicker, title, copy) => `<section class="page-head"><span class="kicker">${kicker}</span><h1>${title}</h1><p>${copy}</p></section>`;

export function modal(title, badge, summary, content) {
  if (!dialog.open) trigger = document.activeElement;
  dialog.innerHTML = `<div class="modal">
    <div class="modal-head"><div>${badge}<h2 id="dialog-title" tabindex="-1">${title}</h2>${summary ? `<p class="hint">${summary}</p>` : ""}</div>
    <button type="button" class="icon-button close" data-action="close" aria-label="關閉視窗">${icon("close")}</button></div>
    ${content}<p class="modal-status" role="status" aria-live="polite"></p>
    <footer class="modal-footer">${button("close", "關閉視窗", "secondary", { glyph: "close" })}</footer>
  </div>`;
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

// 一次只處理一個動作，錯誤訊息統一顯示
export async function ordered(fn) {
  if (busy) return;
  busy = true;
  document.body.classList.add("is-busy");
  document.body.setAttribute("aria-busy", "true");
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
    document.body.classList.remove("is-busy");
    document.body.removeAttribute("aria-busy");
  }
}
