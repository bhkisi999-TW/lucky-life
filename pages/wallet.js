// 幸運幣錢包頁面：示範優惠、我的券、交易紀錄（3D 傾斜在 effects.js，全站共用）
// 負責人：錢包組
import { coupons } from "../content.js";
import { activeRun, checkinCoins, dayKey, balance, missionById } from "../model.js";
import {
  state, mutate, say, escape, fmtDate, latestCompletion, tag, button, link, points, modal, dialog, go, view,
  registerPage, registerActions,
} from "../core.js";

export function offerCards(offers, { compact = false } = {}) {
  const today = dayKey();
  const coins = balance(state);
  return offers.map(c => {
    const held = state.vouchers.some(item => item.couponId === c.id && dayKey(item.redeemedAt) === today);
    if (compact) {
      const status = held ? "今日已兌換" : `還差 ${c.cost - coins} 枚`;
      return `<article class="item-card wallet-offer">
        <div><h3>${c.name}</h3><p>${c.merchant}</p>
        ${held || coins < c.cost ? `<p class="wallet-offer-status">${status}</p>` : ""}</div>
        ${held || coins < c.cost ? tag(`${c.cost} 枚`, "gold") :
          button("redeem", `兌換 · ${c.cost} 枚`, "primary", { id: c.id })}
      </article>`;
    }
    return `<article class="item-card">
      <div><div class="tags">${tag("模擬優惠", "gold")} ${points(c.cost)}</div><h3><span class="mark">${c.mark}</span> ${c.name}</h3><p>${c.merchant}</p></div>
      ${button("redeem", held ? "今日已兌換" : coins < c.cost ? `還差 ${c.cost - coins} 幸運幣` : "兌換示範券", "secondary", { id: c.id, disabled: held || coins < c.cost })}</article>`;
  }).join("");
}

function wallet() {
  const last = latestCompletion();
  const lastTopic = last ? missionById.get(last.missionId).topic : null;
  const offers = [...coupons].sort((a, b) => Number(b.topic === lastTopic) - Number(a.topic === lastTopic));
  const coins = balance(state);
  const now = Date.now();
  const today = dayKey(now);
  const run = activeRun(state, now);
  const missionView = run && run.status !== "offered" ? "missions" : "home";
  const available = offers.filter(c => !state.vouchers.some(v => v.couponId === c.id && dayKey(v.redeemedAt) === today));
  const target = available.reduce((lowest, c) => !lowest || c.cost < lowest.cost ? c : lowest, null);
  const gap = target ? Math.max(0, target.cost - coins) : 0;
  const targetName = target?.id === "coffee" ? "咖啡券" : target?.name;
  const vouchers = state.vouchers.filter(voucher => coupons.some(coupon => coupon.id === voucher.couponId)).reverse();
  const usable = vouchers.filter(v => v.usedAt === null);
  const used = vouchers.filter(v => v.usedAt !== null);
  const ledger = [...state.ledger].reverse().map(e => `<li><span>${escape(e.label)}<span class="ledger-time">${fmtDate.format(e.time)}</span></span><span class="${e.delta > 0 ? "ledger-positive" : "ledger-negative"}">${e.delta > 0 ? "+" : ""}${e.delta} 幸運幣</span></li>`).join("");
  return `<div class="wallet-page">
    <header class="page-head"><h1>幸運幣錢包</h1></header>
    <section class="wallet-top" aria-label="可用餘額">
      <span class="wallet-label">可用餘額</span>
      <div class="wallet-total"><span class="coin" aria-hidden="true">幸</span><strong>${coins}</strong><span>枚</span></div>
      ${target ? `<div class="wallet-goal"><span>${gap ? `距離${targetName}還差 ${gap} 枚` : `可兌換${targetName}`}</span><span>${Math.min(coins, target.cost)} / ${target.cost}</span></div>
        <progress max="${target.cost}" value="${Math.max(0, Math.min(coins, target.cost))}" aria-label="兌換進度"></progress>` : '<p class="hint">今日示範優惠皆已兌換。</p>'}
      <div class="wallet-actions">${link(missionView, "去做任務賺幣 →", "primary")}${button("wallet-earn", "怎麼賺幣？", "ghost")}</div>
    </section>
    <nav class="wallet-shortcuts" aria-label="錢包捷徑">
      ${button("wallet-jump", `我的券（${state.vouchers.length}）`, "secondary", { id: "wallet-vouchers" })}
      ${button("wallet-jump", "點數明細 ↓", "secondary", { id: "wallet-ledger" })}
    </nav>
    <section class="section" id="wallet-offers" tabindex="-1"><h2>示範優惠</h2><p class="hint">優惠券僅供課堂試玩，無法在店家使用。</p><div class="item-list">${offerCards(offers, { compact: true })}</div></section>
    <section class="section" id="wallet-vouchers" tabindex="-1" aria-labelledby="wallet-vouchers-title">
      <h2 id="wallet-vouchers-title">我的券</h2>
      <p class="hint">優惠券僅供課堂試玩。</p>
      <section class="section" aria-label="可使用的券">
        <div class="section-head"><h3>可使用（${usable.length}）</h3></div>
        <div class="item-list">${usable.map(voucherCard).join("") || '<p class="hint">目前沒有可使用的券。</p>'}</div>
        ${!vouchers.length ? button("wallet-jump", "查看示範優惠", "secondary", { id: "wallet-offers" }) : ""}
      </section>
      <section class="section" aria-label="已使用的券">
        <div class="section-head"><h3>已使用（${used.length}）</h3></div>
        <div class="item-list">${used.map(voucherCard).join("") || '<p class="hint">使用過的券會保留在這裡。</p>'}</div>
      </section>
    </section>
    <section class="section" id="wallet-ledger" tabindex="-1"><h2>點數明細</h2><div class="panel">${ledger ? `<ul class="ledger">${ledger}</ul>` : '<p>簽到或完成任務後會新增交易。</p>'}</div></section>
  </div>`;
}

function voucherCard(voucher) {
  const coupon = coupons.find(offer => offer.id === voucher.couponId);
  const used = voucher.usedAt !== null;
  return `<article class="item-card wallet-offer">
    <div>
      <div class="tags">${tag(used ? "已使用" : "可使用", used ? "mute" : "success")}</div>
      <h3>${coupon.name}</h3><p>${coupon.merchant}</p>
      <p>${used ? "使用於" : "兌換於"} ${fmtDate.format(used ? voucher.usedAt : voucher.redeemedAt)}</p>
    </div>
    ${button("voucher", used ? "查看紀錄" : "查看券", "secondary", { id: voucher.id })}
  </article>`;
}

function jumpTo(id) {
  const section = document.getElementById(id);
  section?.scrollIntoView({ block: "start" });
  section?.focus({ preventScroll: true });
}

function returnToVouchers(message) {
  if (dialog.open) dialog.close();
  const reveal = () => {
    jumpTo("wallet-vouchers");
    say(message);
  };
  if (view() === "wallet") {
    reveal();
  } else {
    window.addEventListener("hashchange", reveal, { once: true });
    go("wallet");
  }
}

function showVoucher(id, confirmingUse = false) {
  const voucher = state.vouchers.find(v => v.id === id);
  if (!voucher) throw new Error("找不到此模擬券。");
  const coupon = coupons.find(offer => offer.id === voucher.couponId);
  const summary = `${coupon.merchant} · 僅用於課堂示範`;
  if (voucher.usedAt !== null) {
    modal(coupon.name, tag("已使用", "mute"), summary,
      `<div class="guide">兌換時間 ${fmtDate.format(voucher.redeemedAt)}<br>使用時間 ${fmtDate.format(voucher.usedAt)}</div>`);
  } else if (confirmingUse) {
    modal("確認模擬使用？", tag("課堂示範券", "gold"), coupon.name,
      `<div class="guide">每張券只能使用一次。確認後會移到「已使用」並保留使用時間。</div>
      <div class="actions">${button("voucher", "返回券面", "secondary", { id })}${button("confirm-use", "確認使用", "primary", { id })}</div>`);
  } else {
    modal(coupon.name, tag("可使用", "success"), summary,
      `<div class="guide">兌換時間 ${fmtDate.format(voucher.redeemedAt)}。這張券可模擬使用一次。</div>
      <div class="actions">${button("use", "模擬使用", "primary", { id })}</div>`);
  }
}

registerPage("wallet", wallet);

registerActions({
  "wallet-jump": jumpTo,
  "wallet-earn": () => modal("怎麼賺幣？", tag("幸運幣", "gold"), "簽到與完成任務都能獲得幸運幣。",
    `<div class="guide">每日簽到 +${checkinCoins} 枚，連續第 3 天額外 +5 枚。任務回報確認後，獎勵立即入帳。</div>
    <div class="actions">${button("close", "返回錢包", "primary")}</div>`),
  redeem: id => {
    const c = coupons.find(offer => offer.id === id);
    modal("確認兌換示範券", tag("模擬優惠", "gold"), `${c.name}。將扣除 ${c.cost} 枚，兌換後剩 ${Math.max(0, balance(state) - c.cost)} 枚。`,
      `<div class="actions">${button("confirm-redeem", `扣除 ${c.cost} 幸運幣並兌換`, "primary", { id })}${button("close", "取消", "secondary")}</div>`);
  },
  "confirm-redeem": async id => {
    await mutate({ type: "redeem", id });
    const coupon = coupons.find(offer => offer.id === id);
    returnToVouchers(`兌換成功！已扣 ${coupon.cost} 枚，剩下 ${balance(state)} 枚。`);
  },
  voucher: id => showVoucher(id),
  use: id => showVoucher(id, true),
  "confirm-use": async id => {
    await mutate({ type: "use", id });
    returnToVouchers("已模擬使用，這張券已移到「已使用」。");
  },
});
