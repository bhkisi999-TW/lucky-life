// 主視覺特效：按壓回饋（按下時從手指位置噴出小星星）、3D 卡片傾斜
// 負責人：主視覺
import { dialog } from "./core.js";

const pressable = 'button, a.btn, .nav a, .chip, .scenario, .balance-chip';
document.addEventListener("pointerdown", event => {
  const el = event.target.closest(pressable);
  if (!el || el.disabled || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  for (let i = 0; i < 6; i++) {
    const spark = document.createElement("span");
    const angle = Math.random() * Math.PI * 2;
    const dist = 26 + Math.random() * 24;
    spark.className = "press-spark";
    spark.textContent = "✦";
    spark.setAttribute("aria-hidden", "true");
    spark.style.left = `${event.clientX}px`;
    spark.style.top = `${event.clientY}px`;
    spark.style.setProperty("--x", `${Math.cos(angle) * dist}px`);
    spark.style.setProperty("--y", `${Math.sin(angle) * dist}px`);
    (dialog.open ? dialog : document.body).appendChild(spark);
    setTimeout(() => spark.remove(), 650);
  }
}, { passive: true });

// 3D 卡片傾斜：手指按住或滑鼠移到卡片上時往該方向傾斜，放開回正（扭蛋機大卡片與彈出視窗不傾斜）
const tiltable = ".strip-card, .scenario, .item-card, .wallet-top";
const longCards = "#app :is(.item-card, .wallet-top)";
const defaultTiltMax = 14;
const longCardTiltMax = 1.5;
let tilted = null;
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function tilt(card, event) {
  const tiltMax = card.matches(longCards) ? longCardTiltMax : defaultTiltMax;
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
  const card = event.target.closest(tiltable);
  if (card && !still()) tilt(card, event);
}, { passive: true });
document.addEventListener("pointermove", event => {
  if (still()) return;
  const card = event.target.closest(tiltable);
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
