// LINE LIFF + Google Apps Script API client.
// Raw ID token is requested from LIFF for each call and never persisted in localStorage.
export const API_URL = "https://script.google.com/macros/s/AKfycbz2G-NoWLoU5kB7F4s2IscUzIu1FPBrG1eSPkNV8a91xiF-fNebTaYHEJxyKWHDGseQJQ/exec";
export const LIFF_ID = "2012918671-TV7342YA";

let initPromise;

function loadSdk() {
  if (window.liff) return Promise.resolve(window.liff);
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://static.line-scdn.net/liff/edge/2/sdk.js";
    script.onload = () => window.liff ? resolve(window.liff) : reject(new Error("LINE LIFF SDK 尚未載入。"));
    script.onerror = () => {
      script.remove();
      reject(new Error("無法載入 LINE LIFF SDK，請重試。"));
    };
    document.head.append(script);
  });
}

export function initLiff() {
  initPromise ??= loadSdk().then(async liff => {
    await liff.init({ liffId: LIFF_ID });
    return liff;
  }).catch(error => {
    initPromise = undefined;
    throw error;
  });
  return initPromise;
}

export function lineToken() {
  const liff = window.liff;
  return liff && (liff.isLoggedIn() || liff.isInClient()) ? liff.getIDToken() : null;
}

export async function beginLineLogin() {
  const liff = await initLiff();
  if (liff.isLoggedIn() || liff.isInClient()) {
    throw new Error("無法取得 LINE ID Token，請確認 LIFF 已設定 openid 權限。");
  }
  const redirectUri = new URL(window.location.href);
  redirectUri.hash = "";
  liff.login({ redirectUri: redirectUri.href });
}

export async function apiRequest(action, payload = {}, expectedToken = lineToken()) {
  await initLiff();
  const idToken = lineToken();
  if (!idToken || idToken !== expectedToken) throw new Error("LINE 登入狀態已變更，請重新登入。");

  let response;
  try {
    response = await fetch(API_URL, {
      method: "POST",
      redirect: "follow",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ ...payload, action, id_token: idToken }),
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
