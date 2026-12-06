// 我的成果：已提交作品、成果樹、收藏與抽取資格
// 負責人：另一窗（UI）。這是整合窗先放的「可運作版本」，請直接改寫本檔與 css/my-results.css。
// 介接規格：輸入 vm = selectMyResults(state)（見 journey.js），輸出 HTML 字串。
// 按鈕只用 data-action：journey-view-work / journey-draw / journey-equip。
import { fmtDate, escape, tag, button, link, pageHead } from "../core.js";

export function myResultsView(vm) {
  const { submissions, tree, collection, eligibility } = vm;
  const nodes = tree.nodes.map(n => `<li class="mr-node${n.lit ? " lit" : ""}" data-skill="${n.skillId}"><span class="mr-dot" aria-hidden="true"></span>${escape(n.name)}${tag(n.lit ? "已亮起" : "未亮起", n.lit ? "gold" : "mute")}</li>`).join("");
  const deco = tree.decorations.filter(d => d.equipped).map(d => `<li class="mr-deco" data-collectible="${d.collectibleId}">${escape(d.name)}</li>`).join("");
  const items = collection.items.map(i => `<li class="mr-item${i.owned ? " owned" : ""}"><span>${i.owned ? escape(i.name) : "？？？"}<small>對應技能：${escape(i.skillName)}</small></span>
    ${i.owned ? button("journey-equip", i.equipped ? "卸下" : "配備", "secondary", { id: i.id }) : tag("未收藏", "mute")}</li>`).join("");
  const draw = eligibility.items.find(i => !i.used);
  const works = submissions.map(s => `<article class="item-card"><div><div class="tags">${tag(escape(s.trackTitle), "rare")} ${tag(escape(s.skillName), "gold")}</div>
    <h3>${escape(s.title)}</h3><p>${escape(s.summary)}</p><p class="hint">提交於 ${fmtDate.format(new Date(s.submittedAt))}</p></div>
    ${button("journey-view-work", "查看作品", "secondary", { id: s.id })}</article>`).join("");
  return `<div class="my-results">
    ${pageHead("能力紀錄", "我的成果", "回看提交的作品、亮起的技能，以及收藏。")}
    <section class="item-card single" aria-label="成果樹"><h3>成果樹</h3><ul class="mr-tree">${nodes}</ul>
      <ul class="mr-decos" aria-label="已配備的收藏">${deco || "<li class='hint'>還沒有配備的收藏</li>"}</ul></section>
    <section class="item-card single" aria-label="收藏"><h3>收藏 ${collection.ownedCount}／${collection.total}</h3><ul class="mr-items">${items}</ul>
      <div class="actions">${draw ? button("journey-draw", "抽取收藏", "primary", { id: draw.id }) : button("journey-draw", "目前沒有可用的抽取資格", "secondary", { disabled: true })}</div></section>
    <h2 class="mr-h">已提交作品</h2>
    <div class="item-list">${works || `<div class="empty"><strong>還沒有提交作品</strong>${link("student-home", "回學員首頁")}</div>`}</div>
  </div>`;
}
