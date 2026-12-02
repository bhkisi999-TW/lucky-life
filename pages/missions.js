// 任務頁面：我的任務、任務卡、回報、完成
// 負責人：任務組
import { topics, rarity, resources, coupons } from "../content.js";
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
    <section class="item-list" aria-label="任務清單">${cards || `<div class="empty"><strong>還沒有任務</strong><p>扭蛋機會依照偏好抽出一個任務。</p>${link("home", "前往扭蛋機", "primary")}</div>`}</section>`;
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

export function evidenceUI(report) {
  return `<div class="guide report-block"><h4>我的行動</h4><p>${escape(report.action)}</p><h4>實際成果</h4><p>${escape(report.outcome)}</p>
  ${report.link ? `<h4>作品網址</h4><a href="${escape(report.link)}" target="_blank" rel="noopener noreferrer">${escape(report.link)}</a>` : ""}</div>`;
}

function showReview(run) {
  modal("確認並提交回報", tag("待驗證", "gold"), "按下確認後完成示範審核並發放幸運幣；此版本尚未串接 AI 自動審核。",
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

registerPage("missions", missionPage);

const stepAndShow = async (type, id) => { await mutate({ type, id }); showTask(id); };
registerActions({
  task: id => showTask(id),
  accept: id => stepAndShow("accept", id),
  start: id => stepAndShow("start", id),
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
  complete: async id => showCompletion(await mutate({ type: "complete", id }), true),
  "save-story": async id => { showCompletion(await mutate({ type: "save-story", id })); say("已收藏在我的成果。"); },
  "copy-story": id => copy(story(find(id))),
});

registerForms({
  report: async (form, values) => {
    const report = { ...values, sample: form.dataset.sample === "true" };
    const run = await mutate({ type: "preview", id: form.dataset.id, report });
    showReview(run);
  },
});
