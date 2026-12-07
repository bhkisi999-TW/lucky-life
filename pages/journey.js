// 學習旅程總接線：路由、導覽、身分切換，以及兩窗共用的動作（查看作品、抽取、配備）
// 負責人：整合窗。學員首頁與我的成果的畫面在 pages/student-home.js、pages/my-results.js（另一窗）。
import { icon } from "../icons.js";
import { machineHTML, playDraw } from "./gacha-machine.js";
import { COLLECTIBLES, TASKS, PRESETS, currentTaskId, selectStudentHome, selectMyResults, workDetail, skillDetail } from "../journey.js";
import { DEMO_TOOLS } from "../demo-config.js";
import {
  state, dialog, mutate, go, say, escape, fmtDate, tag, button, link, modal,
  registerPage, registerActions, registerNav, setDefaultView, setDrawing,
} from "../core.js";
import { studentHomeView } from "./student-home.js";
import { myResultsView } from "./my-results.js";
import "./identity.js";
import "./scenario.js";
import "./flow.js";
import "./trainer.js";

import { role, guard, MARK, markHTML } from "./journey-shared.js";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

setDefaultView("identity");
registerPage("student-home", guard("student", () => studentHomeView(selectStudentHome(state))));
registerPage("my-results", guard("student", () => myResultsView(selectMyResults(state))));

// [網址, 名稱, 圖示, 對應頁面]；工作情境與流程卡會帶到「目前該做的練習」
const NAV = {
  student: () => {
    const cur = currentTaskId(state.journey);
    return [
      ["student-home", "學員首頁", "sparkles", "student-home"],
      [`scenario-${cur}`, "工作情境", "calendar", "scenario"],
      ["my-results", "我的成果", "book", "my-results"],
      [`flow-${cur}`, "工作流程卡", "list", "flow"],
    ];
  },
  trainer: () => [["trainer-overview", "班級總覽", "users", "trainer-overview"], ["trainer-works", "學員作品", "book", "trainer-works"]],
};
registerNav(current => {
  const r = role();
  const nav = document.querySelector("#main-nav");
  if (!nav) return;
  nav.innerHTML = (NAV[r]?.() ?? []).map(([href, label, glyph, view]) =>
    `<a href="#${href}" data-view="${view}"${current === view ? ' aria-current="page"' : ""}>${icon(glyph)}${label}</a>`).join("");
  const chip = document.querySelector("#role-chip");
  if (chip) chip.innerHTML = `${icon("users")}<span>${r === "trainer" ? "培訓單位" : r === "student" ? "學員 01" : "選擇身分"}</span><small>切換</small>`;
});

const shortLabel = label => label.replace(/（.*?）/g, "").replace(/[？?]$/, "");
function workModal(id) {
  const w = workDetail(state, id);
  if (!w) return say("找不到這份作品。");
  const task = TASKS[w.taskId];
  const rows = task.fields.filter(d => w.fields[d.key]).map(d => `<dt>${escape(shortLabel(d.label))}</dt><dd${d.kind === "area" ? ' class="jr-draft"' : ""}>${escape(w.fields[d.key])}</dd>`).join("");
  modal(w.title, tag(`${escape(w.studentName)}・${escape(w.trackTitle)}`, "rare"), `提交於 ${fmtDate.format(new Date(w.submittedAt))}（${task.minutes.length > 1 ? `${w.minutes} 分鐘版` : `預估 ${w.minutes} 分鐘`}）`,
    `<div class="jr-work" data-task="${escape(w.taskId)}">
      <p class="hint">技能：${escape(w.skillName)}</p>
      <dl>${rows}</dl>
      <p class="hint">示範資料：情境與公司皆為虛構。</p>
    </div>`);
}

function resultModal(collectibleId) {
  const c = COLLECTIBLES[collectibleId];
  modal(`抽到「${c.name}」`, tag("收藏", "gold", "sparkles"), c.slot === "fox" ? "已讓狐狸穿上。" : "已擺放到狐狸的小屋。",
    `<div class="jr-prize" data-collectible="${c.id}"><span class="jr-prize-mark" aria-hidden="true">${markHTML(c.id)}</span><strong>${c.name}</strong></div>
     <div class="actions">${link("my-results", "到我的成果看成果樹", "primary")}</div>`);
}

function skillModal(id) {
  const d = skillDetail(state, id);
  if (!d) return say("找不到這個技能。");
  const n = d.next;
  const works = d.works.map(w => `<li class="jr-skill-work"><span>${escape(w.title)}<small>${fmtDate.format(new Date(w.submittedAt))}</small></span>${button("journey-view-work", "查看作品", "secondary", { id: w.id })}</li>`).join("");
  // 下一步：與學員首頁用同一套單元狀態；技能是否點亮與單元可否開始是兩件事
  const nextBlock = {
    start: `<p>對應單元「${escape(n.unitTitle)}」已可開始。</p><div class="actions">${button("journey-start", "開始練習", "primary", { id: n.taskId })}</div>`,
    continue: `<p>對應單元「${escape(n.unitTitle)}」進行中，草稿已保留。</p><div class="actions">${button("journey-continue", "繼續練習", "primary", { id: n.taskId })}</div>`,
    locked: `<p>對應單元「${escape(n.unitTitle)}」尚未解鎖。先完成「${escape(n.needs)}」。</p>`,
    closed: `<p class="hint">這個技能的練習本輪尚未開放。</p>`,
    done: "",
  }[n.state];
  const worksBlock = works ? `<h3>作品</h3><ul class="jr-skill-works">${works}</ul>` : d.lit ? `<h3>作品</h3><p class="hint">這個技能已點亮，作品還沒有收錄在示範資料中。</p>` : "";
  const nextSection = nextBlock ? `<h3>${d.lit ? "接下來" : "下一步"}</h3>${nextBlock}` : "";
  // 已點亮：作品優先、收藏在後；未點亮：先看下一步，再看（若有的）作品與收藏
  modal(d.name, tag({ lit: "已點亮", progress: "進行中", unlit: "未點亮" }[d.status], d.lit ? "gold" : "mute"), `對應單元：${escape(d.unitTitle)}`,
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
  try { await playDraw(dialog.querySelector(".gm"), result.collectibleId === "blue-cape" ? "limited" : "rare"); } finally { setDrawing(false); }
  resultModal(result.collectibleId);
}

registerActions({
  "journey-continue": id => go(`flow-${id}`),
  "journey-start": id => go(`scenario-${id}`),
  "journey-view-work": id => workModal(id),
  "journey-skill": id => skillModal(id),
  "journey-draw": id => draw(id),
  "journey-equip": async id => { await mutate({ type: "journey:equip", id }); },
  "journey-switch-role": () => go("identity"),
  "journey-tools": () => toolsModal(),
  "journey-next-prize": async id => { await mutate({ type: "journey:next-prize", id: id || null }); toolsModal(); },
  "journey-preset": name => hasProgress(state.journey) ? confirmPreset(name) : applyPreset(name),
  "journey-preset-confirm": name => applyPreset(name),
  "journey-trainer-view": async () => {
    await mutate({ type: "journey:role", role: "trainer" });
    const last = state.journey.submissions.at(-1);
    go("trainer-works");
    if (!last) return say("學員還沒有提交作品。請先從工具載入「已提交、尚未抽取」，或在學員端自己提交。");
    await new Promise(r => setTimeout(r, 60));
    workModal(last.id);
  },
  "journey-student-view": async () => { await mutate({ type: "journey:role", role: "student" }); go("student-home"); },
});

// ---------------------------------------------------------------- 驗收工具（只在示範預覽，開關在 demo-config.js）
const PRESET_INFO = {
  zero: ["從 0／3 開始", "第一次使用的學員：沒有進度、作品、收藏，也沒有抽取資格。", "student-home", "已回到 0／3，第一次使用的狀態。"],
  one: ["載入 1／3", "單元 1 做 15 分鐘版，累計 15 分鐘（進度 1 格，還差 15 分鐘可抽第一顆）。", "my-results", "已載入：1／3，累計 15 分鐘。"],
  two: ["回到 2／3 單元起點", "單元 1 做 15 分鐘、單元 2 做 30 分鐘，累計 45 分鐘，可抽 1 次。到流程卡按「填入示範答案」，再自己提交單元 3。", "scenario-post-draft", "已回到 2／3 單元起點，累計 45 分鐘。"],
  submitted: ["載入已提交、尚未抽取", "三個單元都做 30 分鐘版，累計 90 分鐘，3 次抽取都還沒抽。到我的成果自己按「抽取」。", "my-results", "已載入：作品已提交，3 次抽取尚未使用。"],
  full: ["載入三件全配備", "三件收藏都已取得並擺放。測試收起、重新擺放與穿脫披風。", "my-results", "已載入：三件收藏全配備。"],
};
const hasProgress = j => Boolean(j.done.length || j.submissions.length || j.collection.length || j.eligibilities.length || Object.keys(j.flows).length);

function toolsModal() {
  const j = state.journey;
  const items = PRESETS.map(name => `<li class="dt-item">${button("journey-preset", PRESET_INFO[name][0], "secondary", { id: name })}<p class="hint">${PRESET_INFO[name][1]}</p></li>`).join("");
  modal("驗收工具", tag("只在示範預覽"), `目前：${j.role === "trainer" ? "培訓單位" : j.role === "student" ? "學員 01" : "尚未選身分"}・完成 ${j.done.length}／3 單元・作品 ${j.submissions.length} 份・收藏 ${j.collection.length} 件`,
    `<h3 class="dt-title">載入學員狀態</h3><ul class="dt-list">${items}</ul>
     <h3 class="dt-title">培訓單位</h3><ul class="dt-list"><li class="dt-item">${button("journey-trainer-view", "切到培訓端，打開學員作品", "secondary")}<p class="hint">用同一份資料，直接開啟學員最新提交的作品。</p></li>
     <li class="dt-item">${button("journey-student-view", "切回學員端", "ghost")}</li></ul>
     <h3 class="dt-title">下一顆抽到什麼</h3><div class="dt-seg" role="group" aria-label="指定下一顆抽到什麼">${["", ...Object.keys(COLLECTIBLES)].map(id => `<button type="button" class="btn ${(j.nextPrize ?? "") === id ? "primary" : "secondary"}" data-action="journey-next-prize" data-id="${id}" aria-pressed="${(j.nextPrize ?? "") === id}">${id ? COLLECTIBLES[id].name : "隨機"}</button>`).join("")}</div>
     <p class="hint">驗收用：指定後，下一次抽取一定抽到這件（用過就恢復隨機）。學員正常操作永遠是隨機。</p>
     <p class="hint">載入狀態會取代這台裝置目前的示範進度；測完可再載入其他狀態。</p>`);
}
function confirmPreset(name) {
  modal("載入示範資料？", tag("驗收工具"), PRESET_INFO[name][0],
    `<p>${PRESET_INFO[name][1]}</p><p class="hint">會取代這台裝置目前的示範進度（完成 ${state.journey.done.length}／3 單元、作品 ${state.journey.submissions.length} 份、收藏 ${state.journey.collection.length} 件）。</p>
     <div class="actions">${button("journey-preset-confirm", "確定載入", "primary", { id: name })}${button("journey-tools", "返回工具", "secondary")}${button("close", "取消", "ghost")}</div>`);
}
async function applyPreset(name) {
  await mutate({ type: "journey:preset", name });
  await mutate({ type: "journey:role", role: "student" });
  dialog.close();
  go(PRESET_INFO[name][2]);
  say(PRESET_INFO[name][3]);
}
if (DEMO_TOOLS) document.querySelectorAll("[data-demo-tool]").forEach(el => { el.hidden = false; });
