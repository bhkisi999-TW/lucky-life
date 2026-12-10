// 共用核心：資料儲存、畫面切換、共用小工具
// 負責人：主視覺。各頁面都會用到這個檔案，要修改請先在 PR 說明。
import { icon } from "./icons.js";
import { newState, apply, balance, preferencePayload } from "./model.js";
import { normalizeJourney } from "./journey.js";

export const app = document.querySelector("#app");
export const dialog = document.querySelector("#dialog");
const toast = document.querySelector("#toast");
export const key = "lucky-life-public:v1";
const prefKey = "lucky-life:preference";
let localSupported = true;
let busy = false;
let toastTimer;
let trigger;

// 目前的試玩資料（其他檔案只能讀，要改資料請用 mutate）
export let state = loadState();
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
    if (!(local && Array.isArray(local.ledger) && Array.isArray(local.runs) && Array.isArray(local.vouchers))) return fallback;
    normalizeJourney(local);
    return local;
  } catch {
    return fallback;
  }
}
export function reloadState() { state = loadState(); }

export async function mutate(input, { quiet = false } = {}) {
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
  if (!quiet) render();
  if (!localSupported) say("目前瀏覽器無法儲存，請在關閉頁面前複製需要保留的成果。");
  return result;
}

// 偏好傳遞：同時存一份固定格式，給 B/F 或 C03 串接時讀取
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
  if (inDialog) {
    inDialog.textContent = text;
    return;
  }
  clearTimeout(toastTimer);
  toast.textContent = text;
  toastTimer = setTimeout(() => { toast.textContent = ""; }, duration);
}

let defaultView = "home";
export const setDefaultView = name => { defaultView = name; };
// 網址格式：#頁面、#頁面-參數（例如 #scenario-m04），舊寫法 #頁面/參數 也可用
function parseRoute() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (pages[h]) return [h, ""];
  const slash = h.indexOf("/");
  if (slash > 0) return [h.slice(0, slash), h.slice(slash + 1)];
  const name = Object.keys(pages).filter(n => h.startsWith(`${n}-`)).sort((x, y) => y.length - x.length)[0];
  return name ? [name, h.slice(name.length + 1)] : [h, ""];
}
export const routeParam = () => parseRoute()[1];
export function view() {
  const [next] = parseRoute();
  return pages[next] && next !== "home" ? next : defaultView;
}

// 頁首導覽由各功能自己提供（身分不同，導覽不同）
let navBuilder = null;
export const registerNav = fn => { navBuilder = fn; };

export function go(next) {
  if (dialog.open) dialog.close();
  if (location.hash.slice(1) === next || (!location.hash && view() === next)) {
    render();
    return;
  }
  location.hash = next;
}

export function render() {
  const current = view();
  navBuilder?.(current);
  for (const nav of document.querySelectorAll("[data-view]")) {
    // 單張 AI Skill 卡（card）屬於「工作流程卡」（cards），側欄一樣要亮起來
    if (nav.dataset.view === current || (nav.dataset.view === "cards" && current === "card")) nav.setAttribute("aria-current", "page");
    else nav.removeAttribute("aria-current");
  }
  const coins = document.querySelector("#header-coins");
  if (coins) coins.textContent = balance(state);
  app.innerHTML = pages[current]();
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

export function modal(title, badge, summary, content, { variant = "", showCloseFooter = true, descriptionId } = {}) {
  if (!dialog.open) trigger = document.activeElement;
  dialog.dataset.variant = variant;
  if (descriptionId) dialog.setAttribute("aria-describedby", descriptionId);
  else dialog.removeAttribute("aria-describedby");
  dialog.innerHTML = `<div class="modal">
    <div class="modal-head"><div>${badge}<h2 id="dialog-title" tabindex="-1">${title}</h2>${summary ? `<p class="hint">${summary}</p>` : ""}</div>
    <button type="button" class="icon-button close" data-action="close" aria-label="關閉視窗">${icon("close")}</button></div>
    ${content}<p class="modal-status" role="status" aria-live="polite"></p>
    ${showCloseFooter ? `<footer class="modal-footer">${button("close", "關閉視窗", "secondary", { glyph: "close" })}</footer>` : ""}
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
