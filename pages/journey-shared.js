// 學習旅程各頁共用的小工具（避免頁面之間互相 import 造成循環）
import { state, button, escape, go } from "../core.js";
import { CLASS_NAME } from "../journey.js";

export const role = () => state.journey?.role ?? null;

// 頁面最上方的班級列（淺色學習空間用）
export const contextBar = (right = "示範學習空間 · 學員 01") =>
  `<div class="jl-context"><span>${escape(CLASS_NAME)}</span><span class="jl-demo">${escape(right)}</span></div>`;

// 沒有指定身分時，不顯示頁面內容，引導回身分選擇頁
// 還沒選身分（例如全新瀏覽器直接開到某個頁面）時，直接帶去身分選擇頁，不再多顯示一個擋住的頁面；
// 已選了另一種身分時才顯示這個提示（讓使用者知道要切換身分）。
export function guard(needed, render) {
  return () => {
    if (role() === needed) return render();
    if (!role()) { setTimeout(() => go("identity"), 0); return ""; }
    return `<div class="jl-student">${contextBar("示範用身分")}<section class="jl-panel jr-gate"><h2>請先選擇身分</h2>
    <p class="jl-muted">這個頁面是給「${needed === "student" ? "學員" : "培訓單位"}」看的示範頁。</p>
    <div class="actions">${button("journey-switch-role", "選擇身分", "primary")}</div></section></div>`;
  };
}


// 練習素材與職務依據（情境頁、流程卡共用）
export const materialsHTML = materials => materials.map(m => `<div class="jl-mat"><h3>${escape(m.title)}</h3><ul>${m.lines.map(l => `<li>${escape(l)}</li>`).join("")}</ul></div>`).join("");
export const sourcesHTML = task => `${task.sourceNote ? `<p class="jl-muted">${escape(task.sourceNote)}</p>` : ""}<ul class="jl-sources">${task.sources.map(x => `<li><strong>${escape(x.label)}</strong><span>${escape(x.note)}</span><a href="${escape(x.url)}" target="_blank" rel="noopener noreferrer">開啟出處（另開分頁）</a></li>`).join("")}</ul>`;

// 練習素材的表格版：第一塊素材若是「每列為 欄位／欄位…」加資料列，就畫成表格；其餘照原本的條列。
// 版本設了 rows（例如 M05-15 只看 D01、D02）時，其他列在該版本選取時隱藏（用 data-only 讓情境頁依選擇切換）。
export function materialTableHTML(task, minutes, onlyUsed = false) {
  const first = task.materials[0];
  const head = first?.lines[0]?.match(/^每列為\s*(.+?)。?$/);
  const cols = head ? head[1].split("／") : null;
  const rows = cols ? first.lines.slice(1).map(l => l.split("／")) : [];
  if (!cols || !rows.length || rows.some(r => r.length !== cols.length)) return materialsHTML(task.materials);
  const only = task.versions[task.minutes[0]]?.rows;
  const hideFor15 = only && !only.includes("*");
  // onlyUsed（工作台）：該版本沒用到的資料列直接不顯示；情境頁則用 CSS 隨選擇的版本切換
  const drop = onlyUsed && hideFor15 && minutes === task.minutes[0];
  const body = rows.filter(r => !(drop && !only.includes(r[0]))).map(r => `<tr${hideFor15 && !only.includes(r[0]) ? ' class="sc-row30"' : ""}>${r.map(c => `<td>${escape(c)}</td>`).join("")}</tr>`).join("");
  const rest = task.materials.slice(1);
  const formula = rest.flatMap(m => m.lines).find(l => /[＝=]/.test(l) && /CTR|CPA|÷/.test(l));
  return `<div class="sc-table"><table><thead><tr>${cols.map(c => `<th>${escape(c.replace(/\s*TWD$/, ""))}</th>`).join("")}</tr></thead><tbody>${body}</tbody></table></div>
    ${formula ? `<p class="jl-muted">${escape(formula)}</p>` : ""}
    ${rest.length ? `<details class="sc-more"><summary>查看完整素材與計算口徑</summary>${materialsHTML(rest)}</details>` : ""}`;
}
