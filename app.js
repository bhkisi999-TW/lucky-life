// 網站入口：把各頁面接起來，處理點擊、表單與換頁
// 負責人：主視覺。一般不需要修改；新增頁面時才在這裡加一行 import。
import { icon } from "./icons.js";
import {
  state, app, dialog, key, mutate, render, go, tag, button, modal, ordered,
  runAction, runForm, registerActions, sharePreference, reloadState, returnFocus, lineMode, initializeLine, checkLineSession,
} from "./core.js";
import "./pages/gacha.js";
import "./pages/missions.js";
import "./pages/wallet.js";
import "./pages/results.js";
import "./effects.js";

// 跨頁面共用的動作
registerActions({
  close: () => dialog.close(),
  reset: () => modal("開始新一輪試玩？", tag("重新開始"), "這會清除這台裝置的試玩進度、幸運幣、示範券和回饋。請先複製想留存的內容。",
    `<div class="actions">${button("confirm-reset", "清除這輪試玩並重新開始", "danger")}${button("profile", "返回偏好設定", "secondary")}</div>`),
  "confirm-reset": async () => { await mutate({ type: "reset" }); go("home"); },
});

document.addEventListener("click", event => {
  const route = event.target.closest('dialog a[href^="#"]');
  if (route) {
    event.preventDefault();
    go(route.getAttribute("href").slice(1));
    return;
  }
  const target = event.target.closest("[data-action]");
  if (!target || target.disabled) return;
  ordered(() => runAction(target.dataset.action, target.dataset.id));
});

for (const root of [dialog, app]) {
  root.addEventListener("submit", event => {
    const form = event.target;
    if (!form.dataset.form) return;
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    ordered(() => runForm(form.dataset.form, form, values));
  });
}

function isBackdrop(event) {
  if (!dialog.open || event.target !== dialog) return false;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
}

let pressedBackdrop = false;
dialog.addEventListener("pointerdown", event => { pressedBackdrop = event.button === 0 && isBackdrop(event); });
dialog.addEventListener("pointercancel", () => { pressedBackdrop = false; });
dialog.addEventListener("click", event => {
  const shouldClose = pressedBackdrop && isBackdrop(event);
  pressedBackdrop = false;
  if (shouldClose) dialog.close();
});
dialog.addEventListener("close", () => {
  pressedBackdrop = false;
  returnFocus();
});
window.addEventListener("hashchange", () => {
  if (dialog.open) dialog.close();
  render();
  window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
});
window.addEventListener("storage", event => {
  if (event.key !== key) return;
  reloadState();
  render();
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) {
    checkLineSession();
    render();
  }
});

for (const mark of document.querySelectorAll("[data-icon]")) mark.outerHTML = icon(mark.dataset.icon);
if (lineMode) ordered(initializeLine);
else if (state.profile && !state.profile.user_id) ordered(() => mutate({ type: "profile", profile: state.profile }));
else sharePreference();
render();
