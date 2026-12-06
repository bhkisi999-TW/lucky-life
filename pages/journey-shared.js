// 學習旅程各頁共用的小工具（避免頁面之間互相 import 造成循環）
import { state, button } from "../core.js";

export const role = () => state.journey?.role ?? null;
export const MARK = { "observation-plant": "✿", "star-lamp": "★", "blue-cape": "◥" };

// 沒有指定身分時，不顯示頁面內容，引導回身分選擇頁
export function guard(needed, render) {
  return () => role() === needed ? render() : `<section class="item-card single jr-gate"><h3>請先選擇身分</h3>
    <p>這個頁面是給「${needed === "student" ? "學員" : "培訓單位"}」看的示範頁。</p>
    <div class="actions">${button("journey-switch-role", "選擇身分", "primary")}</div></section>`;
}
