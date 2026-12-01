// 幸運幣錢包頁面：示範優惠、我的券、交易紀錄、3D 卡片傾斜
// 負責人：錢包組
import { coupons } from "../content.js";
import { dayKey, balance, missionById } from "../model.js";
import {
  state, mutate, say, fmtDate, latestCompletion, tag, button, link, points, pageHead, modal,
  registerPage, registerActions,
} from "../core.js";

export function offerCards(offers) {
  const today = dayKey();
  const coins = balance(state);
  return offers.map(c => {
    const held = state.vouchers.some(item => item.id === `${c.id}:${today}`);
    return `<article class="item-card tilt-card">
      <div><div class="tags">${tag("模擬優惠", "gold")} ${points(c.cost)}</div><h3><span class="mark">${c.mark}</span> ${c.name}</h3><p>${c.merchant}</p></div>
      ${button("redeem", held ? "今日已兌換" : coins < c.cost ? `還差 ${c.cost - coins} 幸運幣` : "兌換示範券", "secondary", { id: c.id, disabled: held || coins < c.cost })}</article>`;
  }).join("");
}

function wallet() {
  const last = latestCompletion();
  const lastTopic = last ? missionById.get(last.missionId).topic : null;
  const offers = [...coupons].sort((a, b) => Number(b.topic === lastTopic) - Number(a.topic === lastTopic));
  const vouchers = [...state.vouchers].reverse().map(v => {
    const c = coupons.find(offer => offer.id === v.couponId);
    return `<article class="item-card tilt-card"><div><div class="tags">${tag("模擬券", "gold")} ${tag(v.usedAt === null ? "可核銷" : "已核銷", v.usedAt === null ? "success" : "mute")}</div>
      <h3>${c.name}</h3><p>兌換於 ${fmtDate.format(v.redeemedAt)}</p></div>
      ${button("voucher", "查看券", "secondary", { id: v.id })}</article>`;
  }).join("");
  const ledger = [...state.ledger].reverse().map(e => `<li><span>${e.label}<span class="ledger-time">${fmtDate.format(e.time)}</span></span><span class="${e.delta > 0 ? "ledger-positive" : "ledger-negative"}">${e.delta > 0 ? "+" : ""}${e.delta} 幸運幣</span></li>`).join("");
  return `${pageHead("點數與兌換", "幸運幣錢包", "看看幸運幣從哪裡來，並用點數試兌換一張優惠券。")}
    <div class="wallet-top"><div class="wallet-total"><span class="coin">幸</span><strong>${balance(state)}</strong></div>${tag("課堂試玩點數", "gold")}</div>
    <section class="section"><h2>示範優惠</h2><p class="hint">券面與核銷只供操作演示，無法在店家使用。</p><div class="item-list">${offerCards(offers)}</div></section>
    <section class="section"><h2>我的券</h2><div class="item-list">${vouchers || '<p class="hint">兌換的券會出現在這裡。</p>'}</div></section>
    <section class="section"><div class="section-head"><h2>幸運幣交易紀錄</h2></div><div class="panel">${ledger ? `<ul class="ledger">${ledger}</ul>` : '<p>簽到或完成任務後會新增交易。</p>'}</div></section>`;
}

function showVoucher(id) {
  const voucher = state.vouchers.find(v => v.id === id);
  if (!voucher) throw new Error("找不到此模擬券。");
  const c = coupons.find(offer => offer.id === voucher.couponId);
  const used = voucher.usedAt !== null;
  modal(c.name, tag(used ? "已核銷" : "模擬優惠券", used ? "success" : "gold"),
    `${c.merchant} · 僅用於課堂示範`,
    `<div class="guide">${used ? `核銷時間 ${fmtDate.format(voucher.usedAt)}。` : "此處可試用一次核銷操作。核銷後券仍保留在錢包中。"} </div>
    <div class="actions">${used ? "" : button("use", "核銷示範券", "primary", { id })}${link("wallet", "返回幸運幣錢包")}</div>`);
}

registerPage("wallet", wallet);

registerActions({
  redeem: id => {
    const c = coupons.find(offer => offer.id === id);
    modal("確認兌換示範券", tag("模擬優惠", "gold"), `${c.name}，需使用 ${c.cost} 幸運幣。`,
      `<div class="actions">${button("confirm-redeem", `扣除 ${c.cost} 幸運幣並兌換`, "primary", { id })}${button("close", "取消", "secondary")}</div>`);
  },
  "confirm-redeem": async id => {
    const voucher = await mutate({ type: "redeem", id });
    showVoucher(voucher.id);
    say("兌換成功，示範券已放入幸運幣錢包。");
  },
  voucher: id => showVoucher(id),
  use: async id => { await mutate({ type: "use", id }); showVoucher(id); say("示範券已核銷。"); },
});

// 3D 卡片傾斜：示範優惠與我的券（手指或滑鼠移動時往該方向傾斜）
const tiltMax = 16;
let tilted = null;
const noMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function tilt(card, event) {
  const r = card.getBoundingClientRect();
  const x = Math.min(Math.max((event.clientX - r.left) / r.width, 0), 1);
  const y = Math.min(Math.max((event.clientY - r.top) / r.height, 0), 1);
  card.style.setProperty("--ry", `${(x - .5) * 2 * tiltMax}deg`);
  card.style.setProperty("--rx", `${(.5 - y) * 2 * tiltMax}deg`);
  card.style.setProperty("--gx", `${x * 100}%`);
  card.style.setProperty("--gy", `${y * 100}%`);
  card.classList.add("tilting");
  tilted = card;
}
function untilt() {
  if (!tilted) return;
  tilted.classList.remove("tilting");
  for (const prop of ["--rx", "--ry"]) tilted.style.removeProperty(prop);
  tilted = null;
}
document.addEventListener("pointerdown", event => {
  const card = event.target.closest(".tilt-card");
  if (card && !noMotion()) tilt(card, event);
}, { passive: true });
document.addEventListener("pointermove", event => {
  if (noMotion()) return;
  const card = event.target.closest(".tilt-card");
  if (event.pointerType === "mouse") {
    if (tilted && tilted !== card) untilt();
    if (card) tilt(card, event);
  } else if (tilted && card === tilted) {
    tilt(card, event);
  }
}, { passive: true });
document.addEventListener("pointerup", event => { if (event.pointerType !== "mouse") untilt(); });
document.addEventListener("pointercancel", untilt);
document.addEventListener("pointerout", event => {
  if (tilted && event.pointerType === "mouse" && !tilted.contains(event.relatedTarget)) untilt();
});
