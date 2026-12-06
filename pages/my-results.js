// 我的成果。數量、點亮及配備狀態均來自 vm；不變更收藏規則。
import { fmtDate, escape, button, link } from "../core.js";
import { icon } from "../icons.js";
import { skillTreeView } from "./student-home.js";

// 透明素材圖的象限（狐狸、星星燈）；觀察盆栽與藍色披風目前是暫用向量圖，待正式素材。
const PLANT = `<svg viewBox="0 0 100 100" class="jl-svg" focusable="false"><path d="M50 62C48 46 38 38 26 36c0 14 10 24 24 26Z" fill="#6aa563"/><path d="M50 62C52 42 62 30 76 28c1 16-10 30-26 34Z" fill="#4f8a50"/><path d="M50 62C50 44 50 30 50 18c8 10 10 28 0 44Z" fill="#7fbf74"/><path d="M30 62h40l-5 28a5 5 0 0 1-5 4H40a5 5 0 0 1-5-4Z" fill="#c9774f"/><path d="M28 58h44a3 3 0 0 1 3 3v3H25v-3a3 3 0 0 1 3-3Z" fill="#dc8d62"/></svg>`;
const CAPE = `<svg viewBox="0 0 100 100" class="jl-svg" focusable="false"><path d="M30 14h40l9 30 7 42c1 5-3 8-8 8H22c-5 0-9-3-8-8l7-42Z" fill="#3b6fd4"/><path d="M30 14h40l-4 12H34Z" fill="#2c57ad"/><path d="M50 30v62" stroke="#5b8de6" stroke-width="3" opacity=".7"/><circle cx="50" cy="20" r="5" fill="#f2c14e" stroke="#c9984c" stroke-width="1.5"/></svg>`;
// 穿在狐狸身上的披風：座標對應狐狸素材的方形範圍
const CAPE_ON_FOX = `<svg class="mr-fox-cape" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><defs><linearGradient id="capeg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b8de6"/><stop offset=".55" stop-color="#3b6fd4"/><stop offset="1" stop-color="#2a4f9e"/></linearGradient></defs><path d="M44 46C32 48 21 61 19 80c-1 8 3 13 9 13 6-3 12 2 22 0 2-13 5-28 6-41-5 3-9 0-12-6Z" fill="url(#capeg)"/><path d="M35 58c-5 9-8 19-8 30M43 55c-3 10-4 21-3 33" stroke="#2a4f9e" stroke-width="1.2" fill="none" opacity=".55"/><path d="M44 46c4 6 8 9 12 6l1-4c-4 1-9-1-13-2Z" fill="#2c57ad"/><circle cx="51" cy="50" r="2.4" fill="#f2c14e" stroke="#c9984c" stroke-width=".8"/></svg>`;

function art(id, extra = "", inner = "") {
  const sprite = { fox: "fox", "star-lamp": "lamp" }[id];
  if (sprite) return `<span class="jl-sprite ${sprite} ${extra}" aria-hidden="true"><img src="img/journey/room-assets.png" alt="" width="1024" height="1024" loading="lazy">${inner}</span>`;
  return `<span class="jl-sprite svg ${id} ${extra}" aria-hidden="true">${id === "blue-cape" ? CAPE : PLANT}</span>`;
}

// 小屋：初始狐狸沒有披風；取得藍色披風並穿上後才會穿上。其他收藏擺在小屋裡。
function foxRoom(decorations) {
  const equipped = decorations.filter(d => d.equipped);
  const cape = equipped.some(d => d.collectibleId === "blue-cape");
  const props = equipped.filter(d => d.collectibleId !== "blue-cape");
  const names = equipped.map(d => escape(d.name)).join("、");
  return `<div class="mr-room" data-cape="${cape}" role="img" aria-label="狐狸的小屋${equipped.length ? `，已使用${names}${cape ? "，狐狸穿著藍色披風" : ""}` : "，尚未擺放收藏"}">
    ${art("fox", "mr-room-fox", cape ? CAPE_ON_FOX : "")}
    ${props.map(d => `<span class="mr-room-prop prop-${escape(d.collectibleId)}">${art(d.collectibleId)}</span>`).join("")}
  </div>`;
}

export function myResultsView(vm) {
  const { submissions, tree, collection, eligibility } = vm;
  const draw = eligibility.items.find(e => !e.used);
  const lit = tree.nodes.filter(n => n.lit).length;
  const equipped = tree.decorations.filter(d => d.equipped);
  const allOwned = collection.total > 0 && collection.ownedCount >= collection.total;
  const drawLabel = allOwned ? "收藏已全部集齊" : "目前沒有可用的抽取資格";
  const works = submissions.map(s => `<li class="mr-work"><span class="jl-icon-box" aria-hidden="true">${icon("list")}</span>
    <div class="mr-work-copy"><div class="mr-work-top"><h3>${escape(s.title)}</h3><span class="jl-status">${icon("check")}已提交</span></div><p>${escape(s.summary)}</p>
    <div class="mr-work-meta"><span>${s.trackTitle === s.skillName ? escape(s.skillName) : `${escape(s.trackTitle)}／${escape(s.skillName)}`}</span><time datetime="${escape(s.submittedAt)}">${fmtDate.format(new Date(s.submittedAt))}</time></div></div>
    ${button("journey-view-work", `查看作品 ${icon("external")}`, "text", { id: escape(s.id) })}</li>`).join("");
  const items = collection.items.map(i => `<li class="mr-item ${i.owned ? "owned" : "unowned"}" data-collectible="${escape(i.id)}">
    <div class="mr-item-art">${art(i.id)}${!i.owned ? `<span class="mr-item-lock">${icon("lock")}尚未取得</span>` : ""}</div>
    <div class="mr-item-copy"><h3>${escape(i.name)}</h3><p>${escape(i.skillName)}</p><span class="jl-item-state">${i.owned ? i.equipped ? (i.slot === "fox" ? "狐狸已穿上" : "已擺放在小屋") : "已收藏，尚未使用" : "完成里程碑後可抽取"}</span></div>
    ${i.owned ? button("journey-equip", i.slot === "fox" ? (i.equipped ? "脫下披風" : "讓狐狸穿上") : (i.equipped ? "從小屋收起" : "擺放到小屋"), i.equipped ? "secondary" : "primary", { id: escape(i.id) }) : `<span class="mr-locked-label">${icon("lock")}未收藏</span>`}</li>`).join("");
  return `<div class="my-results jl-student">
    <div class="jl-context"><span>${escape(vm.className)}</span><span class="jl-demo">示範學習空間 · 學員 01</span></div>
    <header class="mr-heading"><div><h1>我的成果</h1><p>做過的練習，成為看得見的成長。</p></div>${link("student-home", "回學員首頁", "text")}</header>
    <div class="mr-showcase"><section class="jl-panel mr-tree-panel" aria-labelledby="mr-tree-title"><div class="jl-section-title"><h2 id="mr-tree-title">成果樹</h2><span class="jl-pill">${lit}／${tree.nodes.length} 技能點亮</span></div>
      ${skillTreeView(tree.nodes)}<div class="mr-tree-summary"><span class="jl-icon-box" aria-hidden="true">${icon("book")}</span><div><strong>${submissions.length ? `已留下 ${submissions.length} 份作品` : "還沒有提交作品"}</strong><p>${submissions.length ? "每份作品，都記錄了你實際做過的練習。" : "從一個工作情境開始，完成第一份作品。"}</p></div></div>
    </section>
    <section class="jl-panel mr-house-panel" aria-labelledby="mr-house-title"><div class="jl-section-title"><h2 id="mr-house-title">狐狸的小屋</h2><span class="jl-pill">已使用 ${equipped.length} 件</span></div>
      ${foxRoom(tree.decorations)}<div class="mr-draw-strip"><img src="gacha-machine.webp" alt="" width="64" height="76" loading="lazy"><div><h3>里程碑扭蛋</h3><p>${draw ? `已解鎖 ${eligibility.available} 次收藏抽取` : equipped.length ? equipped.map(d => escape(d.name)).join("、") + "已使用" : collection.ownedCount ? "選擇下方收藏，擺放到狐狸的小屋。" : "完成學習路徑後，解鎖一次收藏抽取。"}</p></div>
      ${draw && !allOwned ? button("journey-draw", "抽取收藏", "primary", { id: escape(draw.id) }) : `<span class="jl-pill">${allOwned ? "全收藏" : collection.ownedCount ? "已收藏" : "待解鎖"}</span>`}</div>
    </section></div>
    <section class="jl-panel mr-works-panel" aria-labelledby="mr-works-title"><div class="jl-section-title"><h2 id="mr-works-title">已提交作品</h2><span class="jl-muted">${submissions.length} 份作品</span></div>
      ${works ? `<ul class="mr-works">${works}</ul>` : `<div class="mr-empty"><span class="jl-icon-box" aria-hidden="true">${icon("list")}</span><div><h3>第一份成果，從一次練習開始。</h3><p>完成並提交練習後，作品會保留在這裡。</p></div>${link("student-home", "前往練習", "secondary")}</div>`}
    </section>
    <section class="mr-collection" aria-labelledby="mr-collection-title"><div class="jl-section-title"><div><h2 id="mr-collection-title">我的收藏 <span class="mr-count">${collection.ownedCount}／${collection.total}</span></h2><p class="jl-muted">完成里程碑，收集能擺放在小屋裡的小物。</p></div>
      ${draw && !allOwned ? button("journey-draw", "抽取收藏", "primary", { id: escape(draw.id) }) : button("journey-draw", drawLabel, "secondary", { disabled: true })}</div><ul class="mr-items">${items}</ul>
    </section>
  </div>`;
}
