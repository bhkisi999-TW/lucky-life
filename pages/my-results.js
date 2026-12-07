// 我的成果。數量、點亮及配備狀態均來自 vm；不變更收藏規則。
import { fmtDate, escape, button, link } from "../core.js";
import { icon } from "../icons.js";
import { skillListView } from "./student-home.js";

// 收藏分類：只是畫面上的篩選，不影響資料；飾品變多時用來縮小範圍
const FILTERS = [["all", "全部"], ["room", "小屋擺設"], ["fox", "狐狸穿戴"]];
let filter = "all";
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

// 小屋狐狸用 img/journey/fox-*.webp；藍色披風單品取自首頁狐狸圖 img/mascot/lucky-fox-draw.png。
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
const CABINET = "img/journey/cabinet.webp";

// 其餘收藏的單件圖：id → [檔名, 寬, 高]（都在 img/journey/）
const ITEM_ART = {
  "sand-hourglass": ["hourglass", 417, 640], "forest-star-mug": ["forest-mug", 640, 526],
  "star-notebook": ["star-notebook", 393, 640], "star-compass": ["compass", 520, 640],
  "starnight-lamp": ["moon-lamp", 483, 640], "moonboat-lamp": ["moon-boat-lamp", 573, 640],
  "forest-beret": ["green-beret", 640, 408], "wine-beret": ["wine-beret", 640, 404],
  "orange-scarf": ["scarf", 568, 640], "traveler-pack": ["backpack", 544, 640],
  "rug-purple": ["rug-purple", 922, 384], "rug-navy": ["rug-navy", 922, 384],
  "bg-starnight-house": ["room-starry", 1585, 992],
};

// 小屋裡各 id 的用途：只看 id，不依賴資料的分類欄位
const CABINET_ITEMS = ["observation-plant", "star-lamp", "starnight-lamp", "moonboat-lamp", "sand-hourglass", "forest-star-mug", "star-notebook", "star-compass"];
const BODY_FOX = { "blue-cape": "fox-cape", "orange-scarf": "fox-scarf", "traveler-pack": "fox-backpack" };
const HATS = ["forest-beret", "wine-beret"];
const RUGS = ["rug-purple", "rug-navy"];
const BACKGROUNDS = { "bg-starnight-house": "img/journey/room-starry.webp" };

// 收藏的實物圖：收藏卡、小屋、抽到的彈窗都用這一個，新增飾品只要在這裡加一筆
export function art(id, extra = "") {
  if (id === "fox") return `<span class="jl-sprite fox-base ${extra}" aria-hidden="true"><img src="img/journey/fox-base.webp" alt="" width="1024" height="1024"></span>`;
  if (id === "star-lamp") return `<span class="jl-sprite star-lamp ${extra}" aria-hidden="true"><img src="img/journey/star-lamp.webp" alt="" width="623" height="689"></span>`;
  if (id === "blue-cape") return `<span class="jl-sprite cape ${extra}" aria-hidden="true"><img src="img/journey/blue-cape.png" alt="" width="512" height="512"></span>`;
  if (Object.hasOwn(ITEM_ART, id)) {
    const [file, width, height] = ITEM_ART[id];
    return `<span class="jl-sprite item ${extra}" aria-hidden="true"><img src="img/journey/${file}.webp" alt="" width="${width}" height="${height}"></span>`;
  }
  return `<span class="jl-sprite plant ${extra}" aria-hidden="true"><img src="img/journey/observation-plant.png" alt="" width="640" height="658"></span>`;
}

// 小屋：狐狸身上（披風、圍巾、背包）一次一件，帽子可以同時戴；地毯與特殊背景各一個。
// 取得第一件小屋擺設後，左側出現直立收藏櫃（2 欄 4 層），使用中的擺設各有固定格子。
function foxRoom(decorations) {
  const equipped = decorations.filter(d => d.equipped);
  const using = ids => equipped.find(d => ids.includes(d.collectibleId))?.collectibleId;
  const body = using(Object.keys(BODY_FOX)), hat = using(HATS), rug = using(RUGS), scene = using(Object.keys(BACKGROUNDS));
  const props = equipped.filter(d => CABINET_ITEMS.includes(d.collectibleId));
  const cabinet = decorations.some(d => CABINET_ITEMS.includes(d.collectibleId));
  const names = equipped.map(d => escape(d.name)).join("、");
  const worn = equipped.filter(d => d.collectibleId === body || d.collectibleId === hat).map(d => escape(d.name)).join("與");
  return `<div class="mr-room" data-cape="${body === "blue-cape"}" role="img" aria-label="狐狸的小屋${equipped.length ? `，已使用${names}${worn ? `，狐狸穿戴著${worn}` : ""}` : "，尚未擺放收藏"}">
    <p class="mr-room-fallback"><span class="ld">小屋圖片載入中…</span><span class="bk">小屋圖片暫時載入不了。請重新整理頁面；你的收藏仍保留在下方，可照常擺放。</span></p>
    <img class="mr-room-bg" src="${scene ? BACKGROUNDS[scene] : ROOM_BG}" alt="" width="1586" height="992">
    ${rug ? `<img class="mr-room-rug" src="img/journey/${rug}.webp" alt="" width="922" height="384">` : ""}
    <span class="jl-sprite fox-look mr-room-fox" aria-hidden="true"><img src="img/journey/${body ? BODY_FOX[body] : "fox-base"}.webp" alt="" width="1024" height="1024">${hat ? `<img class="mr-room-hat hat-${hat}" src="img/journey/${ITEM_ART[hat][0]}.webp" alt="" width="${ITEM_ART[hat][1]}" height="${ITEM_ART[hat][2]}">` : ""}</span>
    ${cabinet ? `<div class="mr-room-cabinet"><img src="${CABINET}" alt="" width="600" height="1077">
      ${props.map(d => `<span class="mr-room-prop prop-${escape(d.collectibleId)}">${art(d.collectibleId)}</span>`).join("")}
    </div>` : ""}
  </div>`;
}

const workCard = s => `<li class="mr-work" data-work="${escape(s.id)}"><span class="jl-icon-box" aria-hidden="true">${icon("list")}</span>
  <div class="mr-work-copy"><div class="mr-work-top"><h3>${escape(s.title)}</h3><span class="jl-pill">${escape(s.skillName)}</span></div>
  ${s.summary ? `<p>${escape(s.summary)}</p>` : `<p class="mr-work-none">查看完整練習內容</p>`}
  <div class="mr-work-meta"><span class="jl-status">${icon("check")}已提交</span><time datetime="${escape(s.submittedAt)}">${fmtDate.format(new Date(s.submittedAt))}</time></div></div>
  ${button("journey-view-work", "查看作品", "secondary", { id: escape(s.id) })}</li>`;

export function myResultsView(vm) {
  const { submissions, tree, collection, eligibility, progress, milestone, practice } = vm;
  const draw = eligibility.items.find(e => !e.used);
  const equipped = tree.decorations.filter(d => d.equipped);
  const recent = submissions.slice(0, 3), older = submissions.slice(3);
  const go = button(practice.status === "in-progress" ? "journey-continue" : "journey-start", practice.status === "in-progress" ? "繼續練習" : "開始練習", "primary", { id: escape(practice.taskId) });
  const works = submissions.length
    ? `<ul class="mr-works">${recent.map(workCard).join("")}</ul>${older.length ? `<details class="mr-more"><summary>查看全部作品（${submissions.length} 份）</summary><ul class="mr-works">${older.map(workCard).join("")}</ul></details>` : ""}`
    : `<div class="mr-empty"><span class="jl-icon-box" aria-hidden="true">${icon("list")}</span><div><h3>完成並提交第一份練習後，作品會出現在這裡</h3><p>從一個工作情境開始，留下你的第一份成果。</p></div>${go}</div>`;
  const sorted = [...collection.items].sort((a, b) => Number(b.owned) - Number(a.owned)); // 已取得的排前面
  const items = sorted.map(i => `<li class="mr-item ${i.owned ? "owned" : "unowned"}" data-collectible="${escape(i.id)}"${filter !== "all" && i.slot !== filter ? " hidden" : ""}>
    <div class="mr-item-art">${art(i.id)}${!i.owned ? `<span class="mr-item-lock">${icon("lock")}尚未取得</span>` : ""}</div>
    <div class="mr-item-copy"><h3>${escape(i.name)}</h3><p>${i.slot === "fox" ? "狐狸穿戴" : "小屋擺設"}</p><span class="jl-item-state">${i.owned ? i.equipped ? (i.slot === "fox" ? "狐狸已穿上" : "已擺放在小屋") : "已收藏，尚未使用" : "用扭蛋抽取"}</span></div>
    ${i.owned ? button("journey-equip", i.slot === "fox" ? (i.equipped ? "脫下披風" : "讓狐狸穿上") : (i.equipped ? "從小屋收起" : "擺放到小屋"), i.equipped ? "secondary" : "primary", { id: escape(i.id) }) : `<span class="mr-locked-label">${icon("lock")}未收藏</span>`}</li>`).join("");
  // 里程碑扭蛋：抽取入口只在這裡。每格 15 分鐘，兩格一顆，三顆對應三件收藏
  const status = milestone.allOwned ? "收藏已全部集齊"
    : draw ? `可抽取 ${eligibility.available} 次`
    : milestone.canEarnMore ? `再 ${milestone.needMinutes} 分鐘可抽下一顆`
    : "這一輪開放的技能都完成了，沒有更多抽取";
  const mAction = draw && !milestone.allOwned ? button("journey-draw", "抽取收藏", "primary", { id: escape(draw.id) })
    : milestone.canEarnMore && practice.available ? button(practice.status === "in-progress" ? "journey-continue" : "journey-start", `還差 ${milestone.needMinutes} 分鐘・前往練習`, "secondary", { id: escape(practice.taskId) }) : "";
  const slotCard = sl => `<li class="mr-slot ${sl.state}" data-slot="${sl.index}" data-state="${sl.state}"><span class="mr-slot-item${sl.state === "drawn" ? "" : " q"}">${sl.state === "drawn" ? art(sl.collectibleId) : "？"}</span>
    <span class="mr-slot-cells" aria-hidden="true"><i class="${sl.cells > 0 ? "f" : ""}"></i><i class="${sl.cells > 1 ? "f" : ""}"></i></span>
    <small>${sl.minutes} 分鐘</small><span class="mr-slot-state">${sl.state === "drawn" ? escape(sl.collectibleName) : sl.state === "ready" ? "可抽取" : "尚未解鎖"}</span></li>`;
  const roomNote = equipped.length ? `使用中：${equipped.map(d => escape(d.name)).join("、")}`
    : collection.ownedCount ? "選擇下方收藏，擺放到狐狸的小屋。"
    : "小屋還是空的。練習累計滿 30 分鐘，就能抽第一顆扭蛋，拿到第一件收藏。";
  return `<div class="my-results jl-student jl-side">
    <div class="jl-context"><span>${escape(vm.className)}</span><span class="jl-demo">示範學習空間 · 學員 01</span></div>
    <header class="mr-heading"><div><h1>我的成果</h1><p>做過的練習，成為看得見的成長。</p></div>${link("student-home", "回學員首頁", "text")}</header>
    <div class="mr-top"><section class="jl-panel mr-tree-panel" aria-labelledby="mr-tree-title"><div class="jl-section-title"><h2 id="mr-tree-title">成果樹</h2></div>
      <ul class="mr-progress" aria-label="三種進度">
        <li class="p-skills"><strong>${progress.skills.lit}／${progress.skills.total}</strong>已點亮技能</li>
        <li class="p-units"><strong>${progress.minutes.total}</strong>練習分鐘</li>
        <li class="p-items"><strong>${progress.collection.owned}／${progress.collection.total}</strong>已取得收藏</li></ul>
      ${treeView(tree.nodes)}
    </section>
    <section class="jl-panel mr-works-panel" aria-labelledby="mr-works-title"><div class="jl-section-title"><h2 id="mr-works-title">最近提交的作品</h2><span class="jl-muted">${submissions.length} 份作品</span></div>
      ${works}
    </section></div>
    <section class="jl-panel mr-home" aria-labelledby="mr-house-title"><div class="mr-home-room"><div class="jl-section-title"><h2 id="mr-house-title">狐狸的小屋</h2><span class="jl-pill">已使用 ${equipped.length} 件</span></div>
      ${foxRoom(tree.decorations)}<p class="mr-room-note">${roomNote}</p></div>
      <div class="mr-milestone"><img class="mr-machine" src="gacha-machine.webp" alt="" width="900" height="900"><h3>里程碑扭蛋</h3><p class="mr-ms-status" data-eligible="${draw ? "1" : "0"}">${status}</p>
        <ol class="mr-slots" aria-label="扭蛋進度：每 15 分鐘 1 格，每 30 分鐘抽 1 顆">${milestone.slots.map(slotCard).join("")}</ol>
        <p class="mr-ms-meta">累計 ${milestone.totalMinutes}／${milestone.maxMinutes} 分鐘・已取得 ${progress.collection.owned}／${progress.collection.total} 件收藏<br>每 15 分鐘 1 格，每 30 分鐘抽 1 顆，三顆全抽到就集滿。</p>${mAction}</div>
    </section>
    ${vm.cards.length ? `<section class="jl-panel mr-cards" aria-labelledby="mr-cards-title"><div class="jl-section-title"><h2 id="mr-cards-title">我的工作流程卡</h2><span class="jl-muted">${vm.cards.length} 張</span></div>
      <ul class="mr-card-list">${vm.cards.map(c => `<li class="mr-card" data-card="${escape(c.taskId)}"><span class="jl-pill">${escape(c.code)}</span><strong>${escape(c.name)}</strong>${button("journey-card", "查看或修改", "secondary", { id: escape(c.taskId) })}</li>`).join("")}</ul></section>` : ""}
    <section class="mr-collection" aria-labelledby="mr-collection-title"><div class="jl-section-title"><div><h2 id="mr-collection-title">我的收藏 <span class="mr-count">${collection.ownedCount}／${collection.total}</span></h2><p class="jl-muted">在這裡查看、擺放或收起收藏；抽取請到上方「里程碑扭蛋」。</p></div></div>
      <div class="mr-filter" role="group" aria-label="收藏分類">${FILTERS.map(([k, name]) => `<button type="button" data-action="journey-collection-filter" data-id="${k}" aria-pressed="${filter === k}">${name} ${k === "all" ? collection.items.length : collection.items.filter(i => i.slot === k).length}</button>`).join("")}</div>
      <ul class="mr-items">${items}</ul>
    </section>
  </div>`;
}
