// 我的成果頁面：成果列表、試玩回饋
// 負責人：待分配
import { dayKey, missionById } from "../model.js";
import {
  state, mutate, say, escape, tag, button, link, points, pageHead, modal, copy,
  registerPage, registerActions, registerForms,
} from "../core.js";

const clarityChoices = ["一看就懂", "玩過才懂", "還不清楚"];
const relevanceChoices = ["有幫助", "普通", "不相符"];

function results() {
  const items = state.runs.filter(run => run.status === "completed").reverse().map(run => {
    const m = missionById.get(run.missionId);
    if (m.practice) {
      const date = run.completedAt ? dayKey(run.completedAt) : run.day;
      return `<article class="item-card single career-result">
        <div class="tags">${tag(m.practice.source, "mute")} <span class="career-result-date">完成日期 <time datetime="${escape(date)}">${escape(date)}</time></span></div>
        <h3>${m.title}</h3>
        <div class="guide practice-answer"><h4>我的作答</h4><p>${escape(run.report.outcome)}</p></div>
        <p class="career-result-skill">練習能力 <strong>${m.skill}</strong></p>
        ${button("task", "查看成果與公告", "secondary", { id: run.id })}</article>`;
    }
    return `<article class="item-card single">
      <div><div class="tags">${tag(m.skill)} ${points(`+${m.coins}`)} ${run.report.sample ? tag("示範回報", "mute") : ""}</div><h3>${m.title}</h3><p>${escape(run.report.outcome)}</p></div>
      ${button("task", run.savedStory ? "查看履歷素材" : "查看成果與資源", "secondary", { id: run.id })}</article>`;
  }).join("");
  return `${pageHead("能力紀錄", "我的成果", "在這裡回看你完成的任務、練習的能力與實際成果。")}
    <div class="item-list">${items || `<div class="empty"><strong>完成一個任務，建立第一筆能力紀錄</strong>${link("home", "前往扭蛋機")}</div>`}</div>`;
}

function radio(name, labels, value) {
  return `<div class="radio-row">${labels.map((label, i) => `<label><input type="radio" name="${name}" value="${i + 1}" required${value === i + 1 ? " checked" : ""}><span>${label}</span></label>`).join("")}</div>`;
}

function feedback() {
  const f = state.feedback;
  modal("這次試玩感覺如何？", tag("試玩回饋"), "約 15 秒。可把回饋複製給小組。",
    `<form data-form="feedback">
      <fieldset><legend>看到首頁「今天，練習一份工作。」，你知道要做什麼嗎？</legend>${radio("clarity", clarityChoices, f?.clarity)}</fieldset>
      <fieldset><legend>你覺得任務推薦的資源有幫助嗎？</legend>${radio("relevance", relevanceChoices, f?.relevance)}</fieldset>
      <label>哪個步驟最卡？（選填）<textarea name="note" maxlength="180" rows="2">${escape(f?.note)}</textarea></label>
      <div class="actions"><button class="btn primary" type="submit">儲存回饋</button>${f ? button("copy-feedback", "複製已存回饋", "secondary") : ""}</div>
    </form>`);
}

registerPage("results", results);

registerActions({
  feedback: () => feedback(),
  "copy-feedback": () => {
    const f = state.feedback;
    const reports = state.runs.filter(run => run.status === "completed");
    return copy([
      "Lucky Life｜試玩回饋",
      `完成 ${reports.length} 件（示範 ${reports.filter(run => run.report.sample).length} 件）｜兌換 ${state.vouchers.length} 件`,
      `名稱理解度｜${clarityChoices[f.clarity - 1]}`,
      `推薦資源｜${relevanceChoices[f.relevance - 1]}`,
      f.note ? `最卡的一步｜${f.note}` : "",
    ].filter(Boolean).join("\n"));
  },
});

registerForms({
  feedback: async (form, values) => {
    await mutate({ type: "feedback", clarity: Number(values.clarity), relevance: Number(values.relevance), note: values.note });
    feedback();
    say("已儲存回饋。可以複製給課堂小組。");
  },
});
