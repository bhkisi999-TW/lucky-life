// 我的成果。數量、點亮及配備狀態均來自 vm；不變更收藏規則。
import { fmtDate, escape, button, link } from "../core.js";
import { icon } from "../icons.js";
import { skillTreeView } from "./student-home.js";

// 透明素材圖的象限（狐狸、星星燈）；藍色披風與穿披風的狐狸取自首頁狐狸圖 img/mascot/lucky-fox-draw.png。
// 觀察盆栽目前仍是暫用向量圖，待正式素材。
const PLANT = `<svg viewBox="0 0 100 100" class="jl-svg" focusable="false"><g stroke="#4c9a35" stroke-width=".9" stroke-linejoin="round"><path d="M48 58C30 60 14 54 8 42c8-8 30-8 40 16Z" fill="#86d055"/><path d="M52 58C70 58 88 52 94 40c-10-8-32-6-42 18Z" fill="#7cc84e"/><path d="M50 54C36 44 34 24 44 8c14 8 16 30 6 46Z" fill="#9ddd68"/><path d="M52 54C58 40 70 26 88 22c0 16-14 32-36 32Z" fill="#8bd45a"/><path d="M50 62C38 66 24 66 16 58c10-8 26-6 34 4Z" fill="#6fba45"/><path d="M52 62C64 64 78 62 84 56c-8-6-24-4-32 6Z" fill="#74c04a"/><path d="M50 64C38 56 38 44 50 34c12 10 12 22 0 30Z" fill="#a8e473"/></g><path d="M50 36v26" stroke="#5aa83a" stroke-width=".8" fill="none"/><path d="M22 62c0-3 3-5 7-5h42c4 0 7 2 7 5 3 18-8 32-28 32S19 80 22 62Z" fill="#e9c999"/><path d="M22 62c0-3 3-5 7-5h42c4 0 7 2 7 5-14 5-42 5-56 0Z" fill="#f6e3c0"/><path d="M50 84V76" stroke="#4f8a3a" stroke-width="1.8" stroke-linecap="round"/><path d="M50 78c-7 0-10-4-10-8 7 0 10 4 10 8Z" fill="#5da042"/><path d="M50 76c0-6 4-9 10-9 0 6-4 9-10 9Z" fill="#4f8a3a"/></svg>`;

function art(id, extra = "") {
  const sprite = { fox: "fox", "star-lamp": "lamp" }[id];
  if (sprite) return `<span class="jl-sprite ${sprite} ${extra}" aria-hidden="true"><img src="img/journey/room-assets.png" alt="" width="1024" height="1024" loading="lazy"></span>`;
  if (id === "blue-cape") return `<span class="jl-sprite cape ${extra}" aria-hidden="true"><img src="img/journey/blue-cape.png" alt="" width="234" height="234" loading="lazy"></span>`;
  return `<span class="jl-sprite svg ${id} ${extra}" aria-hidden="true">${PLANT}</span>`;
}

// 小屋：初始狐狸沒有披風；取得藍色披風並穿上後，換成穿著深藍短披肩的狐狸。其他收藏擺在小屋裡。
function foxRoom(decorations) {
  const equipped = decorations.filter(d => d.equipped);
  const cape = equipped.some(d => d.collectibleId === "blue-cape");
  const props = equipped.filter(d => d.collectibleId !== "blue-cape");
  const names = equipped.map(d => escape(d.name)).join("、");
  const fox = cape
    ? `<span class="jl-sprite fox-cape mr-room-fox" aria-hidden="true"><img src="img/journey/fox-cape.png" alt="" width="384" height="384"></span>`
    : art("fox", "mr-room-fox");
  return `<div class="mr-room" data-cape="${cape}" role="img" aria-label="狐狸的小屋${equipped.length ? `，已使用${names}${cape ? "，狐狸穿著藍色披風" : ""}` : "，尚未擺放收藏"}">
    ${fox}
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
  return `<div class="my-results jl-student jl-side">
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
