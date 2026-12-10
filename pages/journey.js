// 學習旅程總接線：路由、導覽、身分切換，以及兩窗共用的動作（查看作品、抽取、配備）
// 負責人：整合窗。學員首頁與我的成果的畫面在 pages/student-home.js、pages/my-results.js（另一窗）。
import { icon } from "../icons.js";
import { machineHTML, playDraw } from "./gacha-machine.js";
import { COLLECTIBLES, TASKS, entryOf, TRACK, PRESETS, currentTaskId, selectStudentHome, selectMyResults, workDetail, skillDetail } from "../journey.js";
import { DEMO_TOOLS } from "../demo-config.js";
import {
  state, dialog, mutate, go, say, escape, fmtDate, tag, button, link, modal,
  registerPage, registerActions, registerNav, setDefaultView, setDrawing, render,
} from "../core.js";
import { studentHomeView } from "./student-home.js";
import { myResultsView, foxHouseView, setCollectionFilter, art } from "./my-results.js";
import "./identity.js";
import "./scenario.js";
import "./flow.js";
import "./workbench.js";
import "./card.js";
import "./trainer.js";

import { role, guard } from "./journey-shared.js";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

setDefaultView("identity");
registerPage("student-home", guard("student", () => studentHomeView(selectStudentHome(state))));
registerPage("my-results", guard("student", () => myResultsView(selectMyResults(state))));
registerPage("fox-house", guard("student", () => foxHouseView(selectMyResults(state))));

// [網址, 名稱, 圖示, 對應頁面]；工作情境與流程卡會帶到「目前該做的練習」
const NAV = {
  student: () => {
    const cur = currentTaskId(state.journey);
    return [
      ["student-home", "學員首頁", "sparkles", "student-home"],
      [`scenario-${cur}`, "工作情境", "calendar", "scenario"],
      ["my-results", "我的成果", "book", "my-results"],
      ["fox-house", "狐狸小屋", "home", "fox-house"],
      ["cards", "工作流程卡", "list", "cards"],
    ];
  },
  trainer: () => [["trainer-overview", "班級總覽", "users", "trainer-overview"], ["trainer-works", "學員作品", "book", "trainer-works"]],
};
registerNav(current => {
  const r = role();
  const nav = document.querySelector("#main-nav");
  if (!nav) return;
  nav.innerHTML = (NAV[r]?.() ?? []).map(([href, label, glyph, view]) =>
    `<a href="#${href}" data-view="${view}"${current === view || (view === "cards" && current === "card") ? ' aria-current="page"' : ""}>${icon(glyph)}${label}</a>`).join("");
  // 「載入全收集示範」是給學員看小屋與收藏用的，培訓單位身分不顯示
  const collected = document.querySelector('[data-action="journey-demo-collected"]');
  if (collected) collected.hidden = !DEMO_TOOLS || r === "trainer";
  const chip = document.querySelector("#role-chip");
  if (chip) chip.innerHTML = `${icon("users")}<span>${r === "trainer" ? "培訓單位" : r === "student" ? "學員 01" : "選擇身分"}</span><small>切換</small>`;
});

const shortLabel = label => label.replace(/（.*?）/g, "").replace(/[？?：:].*$/, "");
const CHECK_MARK = { pass: "系統檢查・通過", warn: "系統檢查・需要檢查", self: "人工查核・請自行核對" };
function workModal(id) {
  const w = workDetail(state, id);
  if (!w) return say("找不到這份作品。");
  const task = TASKS[w.taskId];
  const rows = task.fields.filter(d => w.fields[d.key]).map(d => `<dt>${escape(shortLabel(d.label))}</dt><dd${d.kind === "area" ? ' class="jr-draft"' : ""}>${escape(w.fields[d.key])}</dd>`).join("");
  const checks = w.checks.length ? `<ul class="fl-checklist">${w.checks.map(c => `<li class="fl-cl ${c.status}"><span class="fl-cl-mark">${CHECK_MARK[c.status]}</span><span>${escape(c.text)}</span>${c.problems.length ? `<ul>${c.problems.map(x => `<li>${escape(x)}</li>`).join("")}</ul>` : ""}</li>`).join("")}</ul>` : `<p class="hint">這份作品沒有驗收紀錄。</p>`;
  const k = w.card;
  const skillTab = `<dl class="sk-rows">${k.rows.map(([a, v]) => `<dt>${escape(a)}</dt><dd>${escape(v)}</dd>`).join("")}</dl>
    <h3>工作流程</h3><ol class="sk-steps">${k.steps.map((t, i) => `<li><span>${i + 1}</span>${escape(t)}</li>`).join("")}</ol>
    ${k.tweak ? `<h3>個人化調整</h3><p>${escape(k.tweak)}</p>` : ""}
    ${role() === "student" ? `<div class="actions">${button("journey-skill-copy", "複製 Skill", "primary", { id: w.taskId })}${button("journey-card", "到 Skill 卡頁調整", "secondary", { id: w.taskId })}</div>` : ""}`;
  const tabs = [["skill", "AI Skill 卡", skillTab], ["checks", "驗收紀錄", checks], ["answers", "我的答案", `<dl class="jr-answers">${rows}</dl>`]];
  modal(w.title, tag(`${escape(w.studentName)}・${escape(w.code)}`, "rare"), `${escape(w.skillName)}・${w.minutes} 分鐘版・提交於 ${fmtDate.format(new Date(w.submittedAt))}`,
    `<div class="jr-work" data-task="${escape(w.taskId)}">
      <div class="jr-tabs" role="tablist" aria-label="作品內容">${tabs.map(([key, name], i) => `<button type="button" role="tab" id="jr-tab-${key}" class="jr-tab" aria-selected="${i === 0}" aria-controls="jr-panel-${key}" data-action="journey-work-tab" data-id="${key}" tabindex="${i === 0 ? 0 : -1}">${name}</button>`).join("")}</div>
      ${tabs.map(([key, , html], i) => `<section role="tabpanel" id="jr-panel-${key}" class="jr-panel" aria-labelledby="jr-tab-${key}"${i ? " hidden" : ""}>${html}</section>`).join("")}
      <p class="hint">練習用模擬資料。</p>
    </div>`);
}

function workTab(key) {
  document.querySelectorAll(".jr-tab").forEach(t => { const on = t.dataset.id === key; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; });
  document.querySelectorAll(".jr-panel").forEach(p => { p.hidden = p.id !== `jr-panel-${key}`; });
}

function resultModal(collectibleId) {
  const c = COLLECTIBLES[collectibleId];
  // 還有抽取資格時，多一顆「再抽下一顆」；帶著指定的資格 id，連點不會多扣
  const rest = state.journey.eligibilities.filter(e => !e.usedAt);
  const egg = c.id === "blue-cape"; // 披風有隱藏互動：穿上後點狐狸會跳一下，這裡預告一句
  modal(`抽到『<span class="jr-prize-name">${c.name}</span>』`, tag(egg ? "隱藏互動" : "收藏", "gold", "sparkles"), "",
    `<div class="jr-prize" data-collectible="${c.id}"><img class="jr-prize-fox" src="img/journey/fox-happy.webp" alt="" width="640" height="640"><span class="jr-prize-item" aria-hidden="true">${art(c.id)}</span></div>
     ${egg ? `<button type="button" class="jr-secret" data-action="journey-see-room"><span class="jr-spark" aria-hidden="true">✦</span><span>小秘密：快到小屋點擊狐狸一下</span><span class="jr-spark" aria-hidden="true">✦</span></button>` : ""}
     <div class="actions jr-prize-actions">${rest.length ? button("journey-draw", `再抽下一顆（還剩 ${rest.length} 顆）`, "gold", { id: rest[0].id }) + button("journey-see-room", egg ? "到狐狸小屋點點看" : "到狐狸小屋看新飾品", "secondary jr-prize-room", { glyph: "home" }) : button("journey-see-room", egg ? "到狐狸小屋點點看" : "到狐狸小屋看新飾品", "gold", { glyph: "home" })}</div>`);
}

function skillModal(id) {
  const d = skillDetail(state, id);
  if (!d) return say("找不到這個技能。");
  const n = d.next;
  const works = d.works.map(w => `<li class="jr-skill-work"><span>${escape(w.title)}<small>${fmtDate.format(new Date(w.submittedAt))}</small></span>${button("journey-view-work", "查看作品", "secondary", { id: w.id })}</li>`).join("");
  // 下一步：與學員首頁用同一套單元狀態；技能是否點亮與單元可否開始是兩件事
  const nextBlock = {
    start: `<p>可以開始，選 15 或 30 分鐘版。</p><div class="actions">${button("journey-start", "開始練習", "primary", { id: n.taskId })}</div>`,
    continue: `<p>練習進行中，草稿已保留。</p><div class="actions">${button("journey-continue", "繼續練習", "primary", { id: n.taskId })}</div>`,
    closed: `<p class="hint">這個技能的練習這一輪還沒開放，開放後會出現在這裡。</p>`,
    done: d.canUpgrade ? `<p>你已完成 15 分鐘版，可以補做 30 分鐘版（進階）。</p><div class="actions">${button("journey-upgrade", "補做 30 分鐘版", "primary", { id: d.taskId })}</div>` : "",
  }[n.state];
  const worksBlock = works ? `<h3>作品</h3><ul class="jr-skill-works">${works}</ul>` : d.lit ? `<h3>作品</h3><p class="hint">這個技能已點亮。</p>` : "";
  const nextSection = nextBlock ? `<h3>${d.lit ? "接下來" : "下一步"}</h3>${nextBlock}` : "";
  // 已點亮：作品優先、收藏在後；未點亮：先看下一步，再看（若有的）作品與收藏
  modal(d.name, tag({ lit: "已點亮", progress: "進行中", unlit: "未點亮", soon: "即將開放" }[d.status], d.lit ? "gold" : "mute"), `${escape(d.code)}${d.minutes ? `・已完成 ${d.minutes} 分鐘版` : ""}`,
    `<div class="jr-skill" data-skill="${escape(d.skillId)}" data-next="${n.state}">${d.lit ? worksBlock + nextSection : nextSection + worksBlock}</div>`);
}

async function draw(id) {
  const j = state.journey;
  const e = id ? j.eligibilities.find(item => item.id === id) : j.eligibilities.find(item => !item.usedAt);
  if (!e || e.usedAt) throw new Error("目前沒有可用的抽取資格。");
  // 先扣掉資格並寫入收藏，再播動畫；重整或連點都不會多抽
  const roll = crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
  const result = await mutate({ type: "journey:draw", id: e.id, roll });
  if (reduced()) return resultModal(result.collectibleId);
  modal("扭蛋滾動中…", "", "", `<div class="draw-modal">${machineHTML("扭蛋機正在轉動")}</div>`);
  setDrawing(true);
  try { await playDraw(dialog.querySelector(".gm")); } finally { setDrawing(false); }
  resultModal(result.collectibleId);
}

// 關閉抽取結果後，前往（或停留在）狐狸小屋，並平滑捲動到小屋畫面
// 提交成功視窗的「查看剛提交的作品」：到我的成果，定位並標示這一筆作品（不管近期有沒有其他作品）
function openWork(id) {
  if (dialog.open) dialog.close();
  if (location.hash.slice(1) !== "my-results") go("my-results");
  let tries = 0;
  const tick = () => {
    let li = [...document.querySelectorAll("[data-work]")].find(el => el.dataset.work === id);
    if (!li) { if (tries++ < 60) requestAnimationFrame(tick); return; }
    const hidden = li.closest("details"); if (hidden) hidden.open = true; // 作品在「查看全部」裡也要打開
    document.querySelectorAll(".mr-work.is-new").forEach(el => el.classList.remove("is-new"));
    li.classList.add("is-new");
    li.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    li.tabIndex = -1; // 讓螢幕閱讀器與鍵盤焦點落在這份作品上，但不在按鈕外加焦點粗框
    li.focus({ preventScroll: true });
  };
  requestAnimationFrame(tick);
}

// 捲到最上面的「目前的小屋」（等畫面重畫好再捲）
function scrollToRoom() {
  let tries = 0;
  const tick = () => {
    const h = document.querySelector("#mr-house-title");
    if (!h) { if (tries++ < 60) requestAnimationFrame(tick); return; }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    h.closest("section")?.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    h.setAttribute("tabindex", "-1");
    h.focus({ preventScroll: true });
  };
  requestAnimationFrame(tick);
}
function seeRoom() {
  if (dialog.open) dialog.close();
  if (location.hash.slice(1) !== "fox-house") go("fox-house");
  scrollToRoom();
}

registerActions({
  "journey-see-room": seeRoom,
  "journey-open-work": openWork,
  "journey-work-tab": workTab,
  "journey-continue": id => go(`${entryOf(id, state.journey.flows[id]?.minutes)}-${id}`),
  "journey-start": id => go(`scenario-${id}`),
  "journey-view-work": id => workModal(id),
  "journey-skill": id => skillModal(id),
  "journey-draw": id => draw(id),
  "journey-collection-filter": id => { setCollectionFilter(id); render(); },
  "journey-equip": async id => {
    // 在下方收藏卡片按「擺放／收起」後，自動回到最上面的小屋，馬上看到差異；小屋下方換裝列本來就貼著小屋，不用捲
    const fromCollection = !document.activeElement?.closest?.(".mr-dress");
    await mutate({ type: "journey:equip", id });
    if (fromCollection) scrollToRoom();
  },
  "journey-switch-role": () => go("identity"),
  "journey-demo-load": () => hasProgress(state.journey) ? confirmPreset("tester") : applyPreset("tester"),
  "journey-demo-collected": () => hasProgress(state.journey) ? confirmPreset("collected") : applyPreset("collected"),
  "journey-demo-clear": () => hasProgress(state.journey) ? confirmPreset("zero") : applyPreset("zero"),
  "journey-preset": name => hasProgress(state.journey) ? confirmPreset(name) : applyPreset(name),
  "journey-preset-confirm": name => applyPreset(name),
});

// ---------------------------------------------------------------- 驗收工具（只在示範預覽，開關在 demo-config.js）
const PRESET_INFO = {
  zero: {
    summary: "清除本次示範",
    detail: "回到第一次使用的狀態，清除學習進度、作品、收藏及抽取資格。",
    completion: "已清除，回到 0／6，第一次使用的狀態。",
  },
  collected: {
    summary: "全收集示範",
    stats: [[TRACK.units.length, "項技能"], [180, "分鐘"], [Object.keys(COLLECTIBLES).length, "件收藏"]],
    detail: "所有技能皆完成 30 分鐘版，抽取已全數使用。載入後會前往狐狸小屋。",
    target: "fox-house",
    completion: "已載入全收集示範：6 份作品、16 件收藏全部到手。",
  },
  tester: {
    summary: "預期成果示範",
    stats: [[TRACK.units.length, "項技能"], [180, "分鐘"], [12, "次可抽"]],
    detail: "所有技能皆完成 30 分鐘版。已解鎖觀察盆栽、兩張地毯與星夜小屋；切換到培訓端可查看六份作品。",
    completion: "已載入預期成果：6 份作品、12 次抽取尚未使用。",
  },
};
const hasProgress = j => Boolean(j.done.length || j.submissions.length || j.collection.length || j.eligibilities.length || Object.keys(j.flows).length);

function confirmPreset(name) {
  const { summary, stats, detail } = PRESET_INFO[name];
  const clearing = name === "zero";
  const { done, submissions, collection } = state.journey;
  const metrics = stats ? `<ul class="preset-guide-stats">${stats.map(([value, label]) => `<li><strong>${value}</strong> ${label}</li>`).join("")}</ul>` : "";
  modal(clearing ? "清除示範資料？" : "載入示範資料？", "", summary,
    `<div class="preset-guide-art" aria-hidden="true"><img src="img/journey/fox-base.webp" alt=""></div>
     <div class="preset-guide-copy">${metrics}<p>${detail}</p></div>
     <div class="preset-guide-warning" id="preset-guide-warning">
       <strong>${clearing ? "將清除這台裝置的示範進度" : "將取代這台裝置的示範進度"}</strong>
       <p>目前已點亮 ${done.length}／${TRACK.units.length} 項技能、${submissions.length} 份作品、${collection.length} 件收藏。</p>
     </div>
     <div class="actions preset-guide-actions">${button("journey-preset-confirm", clearing ? "確認清除" : "確定載入", "primary", { id: name })}${button("close", "取消", "secondary")}</div>`,
    { variant: "preset-guide", showCloseFooter: false, descriptionId: "preset-guide-warning" });
}
async function applyPreset(name) {
  // 只有「全收集示範」要帶去狐狸小屋（切到學員身分）；其他示範載入後留在原本的頁面與身分，只更新數字
  const { target, completion } = PRESET_INFO[name];
  await mutate({ type: "journey:preset", name });
  if (target) await mutate({ type: "journey:role", role: "student" });
  dialog.close();
  if (target) go(target);
  say(completion);
}
if (DEMO_TOOLS) document.querySelectorAll("[data-demo-tool]").forEach(el => { el.hidden = false; });
