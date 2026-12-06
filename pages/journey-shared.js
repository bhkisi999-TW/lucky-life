// 學習旅程各頁共用的小工具（避免頁面之間互相 import 造成循環）
import { state, button, escape } from "../core.js";
import { CLASS_NAME } from "../journey.js";

export const role = () => state.journey?.role ?? null;
export const MARK = { "observation-plant": "✿", "star-lamp": "★", "blue-cape": "◥" };

// 頁面最上方的班級列（淺色學習空間用）
export const contextBar = (right = "示範學習空間 · 學員 01") =>
  `<div class="jl-context"><span>${escape(CLASS_NAME)}</span><span class="jl-demo">${escape(right)}</span></div>`;

// 沒有指定身分時，不顯示頁面內容，引導回身分選擇頁
export function guard(needed, render) {
  return () => role() === needed ? render() : `<div class="jl-student">${contextBar("示範用身分")}<section class="jl-panel jr-gate"><h2>請先選擇身分</h2>
    <p class="jl-muted">這個頁面是給「${needed === "student" ? "學員" : "培訓單位"}」看的示範頁。</p>
    <div class="actions">${button("journey-switch-role", "選擇身分", "primary")}</div></section></div>`;
}

// 收藏的小圖示：藍色披風用實際素材，其他先用符號
export const markHTML = id => id === "blue-cape" ? `<img src="img/journey/blue-cape.png" alt="" class="jr-mark-img">` : MARK[id];
