// 主視覺特效：按壓回饋（按下時從手指位置噴出小星星）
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
