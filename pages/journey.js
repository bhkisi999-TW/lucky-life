// 學習旅程總接線：路由、導覽、身分切換，以及兩窗共用的動作（查看作品、抽取、配備）
// 負責人：整合窗。學員首頁與我的成果的畫面在 pages/student-home.js、pages/my-results.js（另一窗）。
import { icon } from "../icons.js";
import { machineHTML, playDraw } from "./gacha-machine.js";
import { COLLECTIBLES, SKILLS, selectStudentHome, selectMyResults, workDetail, skillDetail } from "../journey.js";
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

// [網址, 名稱, 圖示, 對應頁面]
const NAV = {
  student: [
    ["student-home", "學員首頁", "sparkles", "student-home"],
    ["scenario-post-draft", "工作情境", "calendar", "scenario"],
    ["my-results", "我的成果", "book", "my-results"],
    ["flow-post-draft", "工作流程卡", "list", "flow"],
  ],
  trainer: [["trainer-overview", "班級總覽", "users", "trainer-overview"], ["trainer-works", "學員作品", "book", "trainer-works"]],
};
registerNav(current => {
  const r = role();
  const nav = document.querySelector("#main-nav");
  if (!nav) return;
  nav.innerHTML = (NAV[r] ?? []).map(([href, label, glyph, view]) =>
    `<a href="#${href}" data-view="${view}"${current === view ? ' aria-current="page"' : ""}>${icon(glyph)}${label}</a>`).join("");
  const chip = document.querySelector("#role-chip");
  if (chip) chip.innerHTML = `${icon("users")}<span>${r === "trainer" ? "培訓單位" : r === "student" ? "學員 01" : "選擇身分"}</span><small>切換</small>`;
});

function workModal(id) {
  const w = workDetail(state, id);
  if (!w) return say("找不到這份作品。");
  const f = w.fields;
  modal(w.title, tag(`${escape(w.studentName)}・${escape(w.trackTitle)}`, "rare"), `提交於 ${fmtDate.format(new Date(w.submittedAt))}（${w.minutes} 分鐘版）`,
    `<div class="jr-work">
      <p class="hint">技能：${escape(w.skillName)}</p>
      <dl>
        <dt>寫給誰</dt><dd>${escape(f.audience)}</dd>
        <dt>主題</dt><dd>${escape(f.topic)}</dd>
        <dt>貼文初稿</dt><dd class="jr-draft">${escape(f.draft)}</dd>
        <dt>行動呼籲</dt><dd>${escape(f.cta)}</dd>
        ${f.alt ? `<dt>第二種開頭</dt><dd class="jr-draft">${escape(f.alt)}</dd>` : ""}
      </dl>
      <p class="hint">示範資料：情境與公司皆為虛構。</p>
    </div>`);
}

function resultModal(collectibleId) {
  const c = COLLECTIBLES[collectibleId];
  const skill = SKILLS[c.skillId];
  modal(`抽到「${c.name}」`, tag("收藏", "gold", "sparkles"), `對應技能：${skill.name}。${c.slot === "fox" ? "已讓狐狸穿上。" : "已擺放到狐狸的小屋。"}`,
    `<div class="jr-prize" data-collectible="${c.id}"><span class="jr-prize-mark" aria-hidden="true">${markHTML(c.id)}</span><strong>${c.name}</strong></div>
     <div class="actions">${link("my-results", "到我的成果看成果樹", "primary")}</div>`);
}

function skillModal(id) {
  const d = skillDetail(state, id);
  if (!d) return say("找不到這個技能。");
  const c = d.collectible;
  const works = d.works.map(w => `<li class="jr-skill-work"><span>${escape(w.title)}<small>${fmtDate.format(new Date(w.submittedAt))}</small></span>${button("journey-view-work", "查看作品", "text", { id: w.id })}</li>`).join("");
  modal(d.name, tag({ lit: "已點亮", progress: "進行中", unlit: "未點亮" }[d.status], d.lit ? "gold" : "mute"), `對應單元：${escape(d.unitTitle)}`,
    `<div class="jr-skill" data-skill="${escape(d.skillId)}">
      <h3>作品</h3>
      ${works ? `<ul class="jr-skill-works">${works}</ul>` : `<p class="hint">${d.status === "progress" ? "進行中：提交「社群貼文初稿」後，這個技能會亮起。" : d.lit ? "這個技能已點亮，作品還沒有收錄在示範資料中。" : "本輪主流程尚未開放這個技能的練習。"}</p>`}
      <h3>對應收藏</h3>
      <p class="jr-skill-collectible" data-collectible="${escape(c.id)}"><span class="jr-prize-mark small" aria-hidden="true">${c.owned ? markHTML(c.id) : "？"}</span>
        <span><strong>${c.owned ? escape(c.name) : "尚未取得"}</strong><small>${c.owned ? (c.equipped ? (c.slot === "fox" ? "狐狸已穿上" : "已擺放在小屋") : "已收藏，尚未使用") : `由「${escape(c.name)}」對應此技能，完成里程碑抽取後可能取得`}</small></span></p>
    </div>`);
}

async function draw(id) {
  const j = state.journey;
  const e = id ? j.eligibilities.find(item => item.id === id) : j.eligibilities.find(item => !item.usedAt);
  if (!e || e.usedAt) throw new Error("目前沒有可用的抽取資格。");
  // 先扣掉資格並寫入收藏，再播動畫；重整或連點都不會多抽
  const result = await mutate({ type: "journey:draw", id: e.id });
  if (reduced()) return resultModal(result.collectibleId);
  modal("扭蛋滾動中…", "", "", `<div class="draw-modal">${machineHTML("扭蛋機正在轉動")}</div>`);
  setDrawing(true);
  try { await playDraw(dialog.querySelector(".gm"), result.collectibleId === "star-lamp" ? "limited" : "rare"); } finally { setDrawing(false); }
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
  "journey-preset": name => modal("載入示範資料？", tag("展示工具"), name === "full" ? "三件收藏全配備，並已有一份提交作品。" : "回到內容企劃 2／3 單元，尚未提交作品。",
    `<p class="hint">會取代這台裝置目前的示範進度。</p><div class="actions">${button("journey-preset-confirm", "確定載入", "primary", { id: name })}${button("close", "取消", "secondary")}</div>`),
  "journey-preset-confirm": async name => {
    await mutate({ type: "journey:preset", name });
    dialog.close();
    say(name === "full" ? "已載入：三件收藏全配備。" : "已回到 2／3 單元起點。");
  },
});
