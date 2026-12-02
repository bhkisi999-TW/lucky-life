// LINE LIFF + Google Apps Script API client.
// Raw ID token is requested from LIFF for each call and never persisted in localStorage.
export const API_URL = "https://script.google.com/macros/s/AKfycbz2G-NoWLoU5kB7F4s2IscUzIu1FPBrG1eSPkNV8a91xiF-fNebTaYHEJxyKWHDGseQJQ/exec";
export const LIFF_ID = "2012918671-TV7342YA";

let initPromise;
let ready = false;

export async function initLiff() {
  if (ready) return window.liff;
  if (!window.liff) throw new Error("LINE LIFF SDK 尚未載入，請重新整理頁面。");
  if (!initPromise) {
    initPromise = window.liff.init({ liffId: LIFF_ID }).then(() => {
      ready = true;
      return window.liff;
    });
  }
  return initPromise;
}

export function isLineLoggedIn() {
  return Boolean(ready && window.liff && (window.liff.isLoggedIn() || window.liff.isInClient()));
}

export async function beginLineLogin() {
  await initLiff();
  if (window.liff.isInClient()) {
    const token = window.liff.getIDToken();
    if (!token) throw new Error("目前 LINE LIFF 尚未取得 ID Token，請確認 LIFF 已開啟 openid 權限。");
    return;
  }
  if (!window.liff.isLoggedIn()) {
    window.liff.login({ redirectUri: window.location.href });
    return;
  }
}

export async function apiRequest(action, payload = {}) {
  await initLiff();
  if (!window.liff.isLoggedIn() && !window.liff.isInClient()) {
    if (action === "login") return beginLineLogin();
    throw new Error("LINE 登入狀態已失效，請重新登入。");
  }
  const idToken = window.liff.getIDToken();
  if (!idToken) throw new Error("無法取得 LINE ID Token，請確認 LIFF 已設定 openid 權限。");

  let response;
  try {
    response = await fetch(API_URL, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action, id_token: idToken, ...payload }),
    });
  } catch (error) {
    throw new Error("無法連線 Lucky Life 後端。請確認網路及 Apps Script 部署權限；若瀏覽器顯示 CORS，請依部署檢查步驟確認 Web App 回應。");
  }

  let result;
  try {
    result = await response.json();
  } catch (error) {
    throw new Error("後端回應不是有效 JSON。請確認 Apps Script 已更新並重新部署。");
  }
  if (!response.ok || !result?.success) {
    throw new Error(result?.message || `後端請求失敗（HTTP ${response.status}）。`);
  }
  return result;
}
