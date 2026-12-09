// 我的成果。數量、點亮及配備狀態均來自 vm；不變更收藏規則。
import { fmtDate, escape, button, link } from "../core.js";
import { icon } from "../icons.js";
import { skillListView } from "./student-home.js";

// 收藏分類：只是畫面上的篩選，不影響資料；飾品變多時用來縮小範圍
const FILTERS = [["all", "全部"], ["room", "小屋擺設"], ["fox", "狐狸穿戴"], ["rug", "地毯"], ["bg", "特殊背景"]];
const SLOT_NAMES = { room: "小屋擺設", fox: "狐狸穿戴", rug: "地毯", bg: "特殊背景" };
// 已經有圖的收藏；其餘還在美術窗口製作，先顯示「圖片製作中」，也不放進小屋
let filter = "all";
// 換裝列：貼在小屋下面，點小圖就穿上／收起，不用往下捲。分頁狀態在重畫時保留
const DRESS_TABS = [["fox", "穿戴"], ["room", "擺設"], ["rug", "地毯"], ["bg", "背景"]];
let dressTab = "fox";
document.addEventListener("click", event => {
  const tab = event.target.closest?.("[data-dress-tab]");
  if (!tab) return;
  dressTab = tab.dataset.dressTab;
  const bar = tab.closest(".mr-dress");
  for (const t of bar.querySelectorAll("[data-dress-tab]")) t.setAttribute("aria-pressed", String(t === tab));
  for (const list of bar.querySelectorAll("[data-dress-list]")) list.hidden = list.dataset.dressList !== dressTab;
});
let treeOpen = false; // 「其餘技能」展開狀態，重畫畫面時保留
document.addEventListener("toggle", e => { if (e.target.matches?.(".mr-tree-more")) treeOpen = e.target.open; }, true);
const TREE_SHOWN = 6; // 成果樹最多直接顯示幾個（進行中、已點亮優先），其餘收合
function treeView(nodes) {
  const first = nodes.filter(n => n.lit || n.status === "progress");
  const shown = first.slice(0, TREE_SHOWN), rest = [...first.slice(TREE_SHOWN), ...nodes.filter(n => !first.includes(n))];
  if (!rest.length) return skillListView(shown);
  if (!shown.length) return skillListView(rest); // 還沒有成果時直接列出全部，不用多按一次
  return `${skillListView(shown)}<details class="mr-tree-more"${treeOpen ? " open" : ""}><summary>其餘 ${rest.length} 個技能（未點亮）</summary>${skillListView(rest, "mr2")}</details>`;
}
export const setCollectionFilter = value => { filter = FILTERS.some(f => f[0] === value) ? value : "all"; };

// 小屋狐狸用 img/journey/fox-base.webp、fox-cape.webp；藍色披風單品取自首頁狐狸圖 img/mascot/lucky-fox-draw.png。
// 觀察盆栽取自驗收參考圖（正式素材：img/journey/observation-plant.png，已裁到盆底貼齊圖片底緣）。

// 小屋圖片載入失敗時，改顯示可讀的說明（事件不冒泡，所以用捕獲階段監聽）
document.addEventListener("error", event => {
  const img = event.target;
  if (img?.tagName !== "IMG") return;
  const room = img.closest?.(".mr-room");
  if (!room) return;
  img.classList.add("failed");
  room.classList.add("is-broken");
}, true);

const ROOM_BG = "img/journey/room-background.webp";
const ROOM_BG_STARRY = "img/journey/room-starry.webp";
const CABINET = "img/journey/cabinet.webp";

// 收藏的實物圖：收藏卡、小屋、抽到的彈窗都用這一個，新增飾品只要在這裡加一筆
const ITEM_ART = {
  "sand-hourglass": ["hourglass.webp", 417, 640], "forest-star-mug": ["forest-mug.webp", 640, 526], "star-notebook": ["star-notebook.webp", 393, 640],
  "star-compass": ["compass.webp", 520, 640], "starnight-lamp": ["moon-lamp.webp", 483, 640], "moonboat-lamp": ["moon-boat-lamp.webp", 573, 640],
  "forest-beret": ["green-beret.webp", 640, 408], "wine-beret": ["wine-beret.webp", 640, 404], "orange-scarf": ["scarf.webp", 568, 640],
  "traveler-pack": ["backpack.webp", 544, 640], "rug-purple": ["rug-purple.webp", 922, 384], "rug-navy": ["rug-navy.webp", 922, 384],
  "bg-starnight-house": ["room-starry.webp", 1585, 992],
};
export function art(id, extra = "") {
  if (id === "fox") return `<span class="jl-sprite fox-base ${extra}" aria-hidden="true"><img src="img/journey/fox-base.webp" alt="" width="1024" height="1024"></span>`;
  if (id === "star-lamp") return `<span class="jl-sprite star-lamp ${extra}" aria-hidden="true"><img src="img/journey/star-lamp.webp" alt="" width="623" height="689"></span>`;
  if (id === "blue-cape") return `<span class="jl-sprite cape ${extra}" aria-hidden="true"><img src="img/journey/blue-cape.png" alt="" width="512" height="512"></span>`;
  if (id === "observation-plant") return `<span class="jl-sprite plant ${extra}" aria-hidden="true"><img src="img/journey/observation-plant.png" alt="" width="640" height="658"></span>`;
  const a = ITEM_ART[id];
  if (a) return `<span class="jl-sprite item item-${id} ${extra}" aria-hidden="true"><img src="img/journey/${a[0]}" alt="" width="${a[1]}" height="${a[2]}"></span>`;
  return `<span class="mr-art-wip ${extra}" aria-hidden="true">圖片製作中</span>`;
}

// 狐狸身上同一時間只穿一件「身體配件」（披風／圍巾／背包，各是一張完整的狐狸圖），帽子另外疊在上面；
// 同一組的收藏一次只會有一件使用中（規則在 journey.js 的 EQUIP_GROUPS）。
const FOX_BODY = { "blue-cape": "fox-cape.webp", "orange-scarf": "fox-scarf.webp", "traveler-pack": "fox-backpack.webp" };
const FOX_HAT = { "forest-beret": ["green-beret.webp", 640, 408, "left:37%;top:12%;width:39.9%"], "wine-beret": ["wine-beret.webp", 640, 404, "left:35.3%;top:9.8%;width:41.9%"] };
const RUGS = ["rug-purple", "rug-navy"];
// 彩蛋：穿藍色披風時點一下狐狸，換成開心眼 1 秒並跳一下（純裝飾，不記錄、不影響任何資料）
let eggTimer;
let eggSeen = false; // 「點我一下」氣泡：點過一次就不再出現（只記在這次開啟的頁面，不寫入資料）
document.addEventListener("click", event => {
  const fox = event.target.closest?.(".mr-room-fox[data-egg]");
  if (!fox) return;
  eggSeen = true;
  fox.querySelector(".mr-egg-bubble")?.remove();
  clearTimeout(eggTimer);
  fox.classList.remove("is-happy");
  void fox.offsetWidth; // 連點時讓跳躍動畫重新開始
  fox.classList.add("is-happy");
  eggTimer = setTimeout(() => fox.classList.remove("is-happy"), 1000);
});
// 收藏櫃 2 欄 4 層，每件擺設有固定格子：[欄中心, 層板 bottom]
const CELLS = { "observation-plant": [27.5, 74.35], "star-lamp": [72.5, 74.35], "sand-hourglass": [27.5, 52.2], "forest-star-mug": [72.5, 52.2],
  "star-notebook": [27.5, 30.9], "star-compass": [72.5, 30.9], "starnight-lamp": [27.5, 8.2], "moonboat-lamp": [72.5, 8.2] };

// 小屋：初始狐狸沒有配件；取得第一件小屋擺設後，左側出現直立收藏櫃（2 欄 4 層）。
function foxRoom(decorations) {
  const equipped = decorations.filter(d => d.equipped);
  const has = id => equipped.some(d => d.collectibleId === id);
  const bodyId = Object.keys(FOX_BODY).find(has), hatId = Object.keys(FOX_HAT).find(has), rugId = RUGS.find(has), starry = has("bg-starnight-house");
  const props = equipped.filter(d => d.slot === "room" && CELLS[d.collectibleId]);
  const cabinet = decorations.some(d => d.slot === "room");
  const names = equipped.map(d => escape(d.name)).join("、");
  const hat = hatId ? FOX_HAT[hatId] : null;
  const egg = bodyId === "blue-cape";
  const fox = `<span class="mr-room-fox mr-fox-box"${egg ? " data-egg" : ""} aria-hidden="true"><img class="mr-fox-img" src="img/journey/${bodyId ? FOX_BODY[bodyId] : "fox-base.webp"}" alt="" width="1024" height="1024">${egg ? `<img class="mr-fox-img mr-fox-happy" src="img/journey/fox-cape-happy.webp" alt="" width="1024" height="1024">${eggSeen ? "" : `<span class="mr-egg-bubble">點我一下 ✦</span>`}` : ""}${hat ? `<img class="mr-hat" src="img/journey/${hat[0]}" alt="" width="${hat[1]}" height="${hat[2]}" style="${hat[3]}">` : ""}</span>`;
  return `<div class="mr-room" data-body="${bodyId ?? ""}" data-hat="${hatId ?? ""}" data-rug="${rugId ?? ""}" data-bg="${starry ? "starry" : "default"}" role="img" aria-label="狐狸的小屋${equipped.length ? `，已使用${names}` : "，尚未擺放收藏"}">
    <p class="mr-room-fallback"><span class="ld">小屋圖片載入中…</span><span class="bk">小屋圖片暫時載入不了。請重新整理頁面；你的收藏仍保留在下方，可照常擺放。</span></p>
    <img class="mr-room-bg" src="${starry ? ROOM_BG_STARRY : ROOM_BG}" alt="" width="1586" height="992">
    ${rugId ? `<img class="mr-room-rug" src="img/journey/${rugId}.webp" alt="" width="922" height="384">` : ""}
    ${fox}
    ${cabinet ? `<div class="mr-room-cabinet"><img src="${CABINET}" alt="" width="600" height="1077">
      ${props.map(d => { const [x, y] = CELLS[d.collectibleId]; return `<span class="mr-room-prop prop-${escape(d.collectibleId)}" style="left:${x}%;bottom:${y}%">${art(d.collectibleId)}</span>`; }).join("")}
    </div>` : ""}
  </div>`;
}

const workCard = s => `<li class="mr-work" data-work="${escape(s.id)}"><div class="mr-work-body"><span class="jl-icon-box" aria-hidden="true">${icon("list")}</span>
  <div class="mr-work-copy"><div class="mr-work-kick"><span class="mr-new">剛提交</span><span class="jl-pill">${escape(s.skillName)}・${s.minutes} 分鐘版</span></div><h3>${escape(s.title)}</h3>
  ${s.summary ? `<p>${escape(s.summary)}</p>` : `<p class="mr-work-none">查看完整練習內容</p>`}</div></div>
  <div class="mr-work-foot"><div class="mr-work-meta"><span class="jl-status">${icon("check")}已提交</span><time datetime="${escape(s.submittedAt)}">${fmtDate.format(new Date(s.submittedAt))}</time></div>
  <div class="mr-work-actions">${button("journey-view-work", "查看作品", "primary", { id: escape(s.id) })}${button("journey-card", "查看 AI Skill 卡", "secondary", { id: escape(s.taskId) })}</div></div></li>`;

function parts(vm) {
  const { submissions, tree, collection, eligibility, progress, milestone, practice, impact: im, badges, records } = vm;
  const draw = eligibility.items.find(e => !e.used);
  const equipped = tree.decorations.filter(d => d.equipped);
  const recent = submissions.slice(0, 3), older = submissions.slice(3);
  const go = button(practice.status === "in-progress" ? "journey-continue" : "journey-start", practice.status === "in-progress" ? "繼續練習" : "開始練習", "primary", { id: escape(practice.taskId) });
  const works = submissions.length
    ? `<ul class="mr-works">${recent.map(w => workCard(w)).join("")}</ul>${older.length ? `<details class="mr-more"><summary>查看全部作品（${submissions.length} 份）</summary><ul class="mr-works">${older.map(w => workCard(w)).join("")}</ul></details>` : ""}`
    : `<div class="mr-empty"><span class="jl-icon-box" aria-hidden="true">${icon("list")}</span><div><h3>完成並提交第一份練習後，作品會出現在這裡</h3><p>從一個工作情境開始，留下你的第一份成果。</p></div>${go}</div>`;
  const sorted = [...collection.items].sort((a, b) => Number(b.owned) - Number(a.owned)); // 已取得的排前面
  const items = sorted.map(i => `<li class="mr-item ${i.owned ? "owned" : "unowned"}" data-collectible="${escape(i.id)}"${filter !== "all" && i.slot !== filter ? " hidden" : ""}>
    <div class="mr-item-art">${art(i.id)}${i.id === "blue-cape" ? `<span class="mr-egg-badge">✦ 隱藏互動</span>` : ""}${!i.owned ? `<span class="mr-item-lock">${icon("lock")}尚未取得</span>` : ""}</div>
    <div class="mr-item-copy"><h3>${escape(i.name)}</h3><p>${SLOT_NAMES[i.slot] ?? "小屋擺設"}</p>${i.id === "blue-cape" ? `<p class="mr-egg-hint">穿上後點狐狸有驚喜</p>` : ""}<span class="jl-item-state">${i.owned ? i.equipped ? (i.slot === "fox" ? "狐狸已穿上" : "已擺放在小屋") : "已收藏，尚未使用" : i.source === "unlock" ? `完成 ${i.unlockSkills} 個技能後解鎖` : "用扭蛋抽取"}</span></div>
    ${i.owned ? button("journey-equip", i.slot === "fox" ? (i.equipped ? "脫下" : "讓狐狸穿上") : (i.equipped ? "從小屋收起" : "擺放到小屋"), i.equipped ? "secondary" : "primary", { id: escape(i.id) }) : `<span class="mr-locked-label">${icon("lock")}未收藏</span>`}</li>`).join("");
  // 里程碑扭蛋：抽取入口只在這裡。每格 15 分鐘，兩格一顆，三顆對應三件收藏
  const status = milestone.allOwned ? "扭蛋已全部抽完"
    : draw ? `可抽取 ${eligibility.available} 次`
    : milestone.canEarnMore ? `再 ${milestone.needMinutes} 分鐘可抽下一顆`
    : "這一輪開放的技能都完成了，沒有更多抽取";
  const mAction = draw && !milestone.allOwned ? button("journey-draw", "抽取收藏", "primary", { id: escape(draw.id) })
    : milestone.canEarnMore && practice.available ? button(practice.status === "in-progress" ? "journey-continue" : "journey-start", `還差 ${milestone.needMinutes} 分鐘・前往練習`, "secondary", { id: escape(practice.taskId) }) : "";
  const slotCard = sl => `<li class="mr-slot ${sl.state}" data-slot="${sl.index}" data-state="${sl.state}"><span class="mr-slot-item${sl.state === "drawn" ? "" : " q"}">${sl.state === "drawn" ? art(sl.collectibleId) : "？"}</span>
    <span class="mr-slot-cells" aria-hidden="true"><i class="${sl.cells > 0 ? "f" : ""}"></i></span>
    <small>${sl.minutes} 分鐘</small><span class="mr-slot-state">${sl.state === "drawn" ? escape(sl.collectibleName) : sl.state === "ready" ? "可抽取" : "尚未解鎖"}</span></li>`;
  const roomNote = equipped.length ? `使用中：${equipped.map(d => escape(d.name)).join("、")}`
    : collection.ownedCount ? "選擇下方收藏，擺放到狐狸的小屋。"
    : "小屋還是空的。練習累計滿 15 分鐘，就能抽第一顆扭蛋；完成第一個技能還會直接得到觀察盆栽。";
  const earnedBadges = badges.filter(b => b.earned).length;
  const pct = im.avgBefore ? Math.max(4, Math.round(im.avgAfter / im.avgBefore * 100)) : 0;
  const impact = `<section class="jl-panel mr-impact" aria-labelledby="mr-impact-title"><div class="jl-section-title"><h2 id="mr-impact-title">AI 導入前後</h2><span class="jl-pill">自填估計</span></div>
    ${im.counted ? `<p class="mr-saved"><strong>${im.counted === 1 ? "本次練習預估省時" : "累計預估省時"} ${im.savedMinutes} 分鐘</strong><span>${im.counted === 1 ? "學員自估" : `${im.counted} 份練習合計 · 學員自估`}</span></p>
      <div class="mr-ba"><p class="mr-bar" style="--w:100%"><span>導入前　平均 ${im.avgBefore} 分鐘</span></p><p class="mr-bar after" style="--w:${pct}%"><span>導入後　平均 ${im.avgAfter} 分鐘</span></p></div>
      <p class="jl-muted">依你每次練習填的「原本需要」與「AI 協作後預估」計算，是自填估計，不是系統量測。累計練習時間 ${progress.minutes.total} 分鐘是另一個數字，用來累積扭蛋。</p>`
      : `<p class="jl-muted">完成首份練習後顯示。</p>`}
    <details class="mr-fold"><summary>成就徽章（${earnedBadges}／${badges.length}）</summary><ul class="mr-badges">${badges.map(b => `<li class="mr-badge${b.earned ? " on" : ""}"><span class="mr-badge-art" aria-hidden="true"><img src="img/badges/badge-${escape(b.art)}${b.earned ? "" : "-locked"}.png" alt="" width="512" height="512"></span><strong>${escape(b.name)}</strong><small>${b.earned ? "已達成" : escape(b.hint)}</small></li>`).join("")}</ul></details>
    <details class="mr-fold"><summary>使用紀錄（${records.length} 筆）</summary>${records.length ? `<ul class="mr-records">${records.map(r => `<li><time datetime="${escape(r.at)}">${fmtDate.format(new Date(r.at))}</time><span>${escape(r.text)}</span></li>`).join("")}</ul>` : '<p class="jl-muted">還沒有紀錄。</p>'}</details>
  </section>`;
  const treeP = `    <div class="mr-top solo"><section class="jl-panel mr-tree-panel" aria-labelledby="mr-tree-title"><div class="jl-section-title"><h2 id="mr-tree-title">成果樹</h2></div>
      <ul class="mr-progress" aria-label="三種進度">
        <li class="p-skills"><strong>${progress.skills.lit}／${progress.skills.total}</strong>已點亮技能</li>
        <li class="p-units"><strong>${progress.minutes.total}</strong>練習分鐘</li>
        <li class="p-items"><strong>${progress.collection.owned}／${progress.collection.total}</strong>已取得收藏</li></ul>
      <p class="mr-house-link">${link("fox-house", `到狐狸小屋布置收藏（${progress.collection.owned}／${progress.collection.total}）`, "text")}</p>
      ${treeView(tree.nodes)}
    </section></div>
`;
  const worksP = `<section class="jl-panel mr-works-panel" aria-labelledby="mr-works-title"><div class="jl-section-title"><h2 id="mr-works-title">最近提交的作品</h2><span class="jl-muted">${submissions.length} 份作品</span></div>
      ${works}
    </section>
`;
  const dress = `<div class="mr-dress">
        <div class="mr-dress-tabs" role="group" aria-label="換裝分類">${DRESS_TABS.map(([k, name]) => `<button type="button" data-dress-tab="${k}" aria-pressed="${dressTab === k}">${name}</button>`).join("")}</div>
        ${DRESS_TABS.map(([k, name]) => { const own = collection.items.filter(i => i.slot === k && i.owned); return `<div data-dress-list="${k}"${dressTab === k ? "" : " hidden"}>${own.length ? `<ul class="mr-dress-list">${own.map(i => `<li><button type="button" class="mr-dress-item" data-action="journey-equip" data-id="${escape(i.id)}" aria-pressed="${Boolean(i.equipped)}"><span class="mr-item-art">${art(i.id)}</span><span class="mr-dress-name">${escape(i.name)}</span></button></li>`).join("")}</ul>` : `<p class="jl-muted">還沒有${name}類的收藏。</p>`}</div>`; }).join("")}
      </div>`;
  const home = `    <section class="jl-panel mr-home" aria-labelledby="mr-house-title"><div class="mr-home-room"><div class="jl-section-title"><h2 id="mr-house-title">目前的小屋</h2><span class="jl-pill">已使用 ${equipped.length} 件</span></div>
      ${foxRoom(tree.decorations)}${dress}<p class="mr-room-note">${roomNote}</p></div>
      <div class="mr-milestone"><img class="mr-machine" src="gacha-machine.webp" alt="" width="900" height="900"><h3>里程碑扭蛋</h3><p class="mr-ms-status" data-eligible="${draw ? "1" : "0"}">${status}</p>
        <ol class="mr-slots" aria-label="扭蛋進度：每 15 分鐘抽 1 顆，共 12 顆">${milestone.slots.map(slotCard).join("")}</ol>
        <p class="mr-ms-meta">累計 ${milestone.totalMinutes}／${milestone.maxMinutes} 分鐘・已取得 ${progress.collection.owned}／${progress.collection.total} 件收藏<br>每 15 分鐘抽 1 顆，12 顆全抽到就集滿；另有 4 件在完成技能時直接解鎖。</p>${mAction}</div>
    </section>
`;
  const cards = `    ${vm.cards.length ? `<section class="jl-panel mr-cards" aria-labelledby="mr-cards-title"><div class="jl-section-title"><h2 id="mr-cards-title">我的 AI Skill 卡</h2><span class="jl-muted">${vm.cards.length} 張</span></div>
      <ul class="mr-card-list">${vm.cards.map(c => `<li class="mr-card" data-card="${escape(c.taskId)}"><span class="jl-pill">${escape(c.code)}</span><strong>${escape(c.name)}</strong>${button("journey-card", "查看 Skill 卡", "secondary", { id: escape(c.taskId) })}</li>`).join("")}</ul></section>` : ""}
`;
  const coll = `    <section class="mr-collection" aria-labelledby="mr-collection-title"><div class="jl-section-title"><div><h2 id="mr-collection-title">我的收藏 <span class="mr-count">${collection.ownedCount}／${collection.total}</span></h2><p class="jl-muted">在這裡查看、擺放或收起收藏；抽取請到上方「里程碑扭蛋」。</p></div></div>
      <div class="mr-filter" role="group" aria-label="收藏分類">${FILTERS.map(([k, name]) => `<button type="button" data-action="journey-collection-filter" data-id="${k}" aria-pressed="${filter === k}">${name} ${k === "all" ? collection.items.length : collection.items.filter(i => i.slot === k).length}</button>`).join("")}</div>
      <ul class="mr-items">${items}</ul>
    </section>
`;
  const ctx = `<div class="jl-context"><span>${escape(vm.className)}</span><span class="jl-demo">示範學習空間 · 學員 01</span></div>`;
  return { ctx, impact, treeP, worksP, home, cards, coll };
}

export function myResultsView(vm) {
  const x = parts(vm);
  return `<div class="my-results jl-student jl-side">
    ${x.ctx}
    <header class="mr-heading"><div><h1>我的成果</h1><p>做過的練習，成為看得見的成長。</p></div>${link("student-home", "回學員首頁", "text")}</header>
    ${x.worksP}
    ${x.impact}
    ${x.treeP}
  </div>`;
}

// 狐狸小屋：小屋、里程碑扭蛋、收藏（單欄由上往下），從「我的成果」拆出來獨立成頁
export function foxHouseView(vm) {
  const x = parts(vm);
  return `<div class="my-results fox-house jl-student jl-side">
    ${x.ctx}
    <header class="mr-heading"><div><h1>狐狸小屋</h1><p>用練習得到的收藏，布置狐狸的小屋。</p></div>${link("student-home", "回學員首頁", "text")}</header>
    ${x.home}
    ${x.coll}
  </div>`;
}
