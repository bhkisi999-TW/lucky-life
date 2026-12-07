import { topics, missions, rarity, coupons } from "./content.js";
import { newJourney, applyJourney } from "./journey.js";

export const checkinCoins = 5;
export const paidRerollCoins = 10;
const hours24 = 24 * 60 * 60 * 1000;
const times = [30, 60, 180];
export const missionById = new Map(missions.map(m => [m.id, m]));

const idChars = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const isUserId = value => /^LL-[2-9A-HJ-NP-Z]{5}$/.test(String(value ?? ""));
export function makeUserId(random = Math.random) {
  return "LL-" + Array.from({ length: 5 }, () => idChars[Math.floor(random() * idChars.length)]).join("");
}

// 交給 B/F 的偏好格式（欄位名稱依 S1-A02 待定案後再對齊）
export function preferencePayload(state) {
  const p = state.profile;
  if (!p) return null;
  return { user_id: p.user_id, nickname: p.nickname, mode: p.mode, topic: p.topic, minutes: p.minutes, updated_at: p.updated_at ?? null };
}

export function newState() {
  return { login: null, profile: null, runs: [], ledger: [], vouchers: [], feedback: null, journey: newJourney() };
}

const taipei = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Taipei", year: "numeric", month: "2-digit", day: "2-digit",
});
export const dayKey = (now = Date.now()) => taipei.format(now);
export const balance = state => state.ledger.reduce((sum, entry) => sum + entry.delta, 0);
export const checkedIn = (state, day) => state.ledger.some(entry => entry.id === `checkin:${day}`);
export const todayRuns = (state, day) => state.runs.filter(run => run.day === day);
export const activeRun = (state, now) => state.runs.find(run =>
  !["completed", "skipped"].includes(run.status) && now < run.createdAt + hours24);
export const isExpired = (run, now) => !["completed", "skipped"].includes(run.status) && now >= run.createdAt + hours24;
export const costFor = kind => kind === "paid" ? paidRerollCoins : 0;

export function drawPlan(state, now) {
  const { profile } = state;
  if (!profile) return { error: "先設定試玩偏好。" };
  const today = todayRuns(state, dayKey(now));
  const active = activeRun(state, now);
  if (active && (active.status !== "offered" || active.day !== dayKey(now))) {
    return { error: "請先完成或放棄目前任務。" };
  }
  if (today.some(run => run.status === "completed")) return { error: "已完成今日扭蛋任務，明天再抽。" };
  if (today.length >= 3) return { error: "今天已用完抽取與重抽機會。" };
  const kind = ["initial", "free", "paid"][today.length];
  const used = new Set(today.map(run => run.missionId));
  const applicable = missions.filter(m => m.minutes <= profile.minutes && !used.has(m.id));
  let candidates;
  if (profile.mode === "focus") {
    candidates = applicable.filter(m => m.topic === profile.topic);
  } else {
    const order = Object.keys(topics);
    const previous = state.runs.at(-1);
    const start = previous ? (order.indexOf(missionById.get(previous.missionId).topic) + 1) % order.length : order.indexOf(profile.topic);
    const nextTopic = [...order.slice(start), ...order.slice(0, start)].find(topic => applicable.some(m => m.topic === topic));
    candidates = applicable.filter(m => m.topic === nextTopic);
  }
  if (!candidates.length) return { error: "目前沒有符合偏好的新任務，可切換主題再抽。" };
  const firstPractice = candidates.find(m => m.practice);
  if (firstPractice && !state.runs.some(run => missionById.get(run.missionId)?.topic === firstPractice.topic)) {
    candidates = [firstPractice];
  }
  return { kind, candidates, replaceId: active?.id ?? null };
}

export function drawOdds(candidates) {
  const available = Object.keys(rarity).filter(type => candidates.some(m => m.rarity === type));
  const sum = available.reduce((acc, type) => acc + rarity[type].weight, 0);
  return available.map(type => ({ type, percent: rarity[type].weight / sum * 100 }));
}

function pick(candidates, random) {
  let roll = random() * 100;
  const odds = drawOdds(candidates);
  const selected = odds.find(({ percent }) => (roll -= percent) < 0) ?? odds.at(-1);
  const options = candidates.filter(m => m.rarity === selected.type);
  return options[Math.floor(random() * options.length)];
}

function event(state, id, delta, label, now) {
  if (state.ledger.some(entry => entry.id === id)) throw new Error("這筆點數已經記錄。");
  state.ledger.push({ id, delta, label, time: now });
}

function streakLength(state, now) {
  let days = 0;
  while (checkedIn(state, dayKey(now - days * hours24))) days++;
  return days;
}

function required(value, message, max = 240) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text || text.length > max) throw new Error(message);
  return text;
}

function evidence(report, mission) {
  if (mission.practice) {
    const { outcome } = report;
    if (typeof outcome !== "string" || !outcome.trim() || outcome.length > 240) {
      throw new Error("請寫一句話回覆志工（最多 240 字）。");
    }
    return { action: mission.practice.action, outcome, link: "", sample: false };
  }
  const action = required(report.action, "請填寫你實際做了什麼（最多 240 字）。");
  const outcome = required(report.outcome, "請填寫實際成果（最多 240 字）。");
  const link = String(report.link ?? "").trim();
  if (link) {
    try {
      const url = new URL(link);
      if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || link.length > 600) throw new Error();
    } catch {
      throw new Error("作品網址須為有效的 http 或 https 網址，也可以留空。");
    }
  }
  return { action, outcome, link, sample: Boolean(report.sample) };
}

export function apply(state, input, now = Date.now(), random = Math.random) {
  const day = dayKey(now);
  const found = state.runs.find(run => run.id === input.id);
  const active = activeRun(state, now);
  switch (input.type) {
    case "login": {
      // 目前是示範登入；之後串接 LINE 時，改成存 LINE 回傳的使用者 ID
      state.login = { method: "line-demo", at: now };
      return state.login;
    }
    case "profile": {
      const { mode, topic, minutes } = input.profile;
      if (!["rotate", "focus"].includes(mode) || !Object.hasOwn(topics, topic) || !times.includes(minutes)) {
        throw new Error("請選擇主題、推薦模式和任務時間。");
      }
      const user_id = state.profile?.user_id || (isUserId(input.profile.user_id) ? input.profile.user_id : makeUserId(random));
      state.profile = { user_id, mode, topic, minutes, nickname: String(input.profile.nickname ?? "").trim().slice(0, 16), updated_at: new Date(now).toISOString() };
      return state.profile;
    }
    case "checkin": {
      if (checkedIn(state, day)) throw new Error("今天已經簽到。");
      event(state, `checkin:${day}`, checkinCoins, "每日簽到", now);
      const streak = streakLength(state, now);
      if (streak === 3) event(state, `streak:${day}`, 5, "連續 3 天簽到", now);
      return { earned: streak === 3 ? 10 : 5, streak };
    }
    case "draw": {
      const plan = drawPlan(state, now);
      if (plan.error) throw new Error(plan.error);
      if (input.kind !== plan.kind || (input.replaceId ?? null) !== plan.replaceId) {
        throw new Error("抽取狀態已更新，請確認目前的扭蛋。");
      }
      const cost = costFor(plan.kind);
      if (balance(state) < cost) throw new Error("幸運幣不足，無法進行點數重抽。");
      const m = pick(plan.candidates, random);
      const run = { id: `${day}:${todayRuns(state, day).length + 1}`, day, missionId: m.id, status: "offered", createdAt: now };
      if (active) active.status = "skipped";
      if (cost) event(state, `reroll:${run.id}`, -cost, "點數重抽", now);
      state.runs.push(run);
      return run;
    }
    case "accept":
    case "start":
    case "skip": {
      const expected = { accept: "offered", start: "accepted" }[input.type];
      if (!found || active?.id !== found.id || (expected && found.status !== expected)) {
        throw new Error("這張任務卡的狀態已變更。");
      }
      found.status = input.type === "skip" ? "skipped" : "doing";
      return found;
    }
    case "preview": {
      if (!found || active?.id !== found.id || found.status !== "doing") throw new Error("目前無法回報這個任務。");
      found.report = evidence(input.report, missionById.get(found.missionId));
      found.status = "review";
      return found;
    }
    case "edit-report": {
      if (!found || active?.id !== found.id || found.status !== "review") throw new Error("目前無法修改這份回報。");
      found.status = "doing";
      return found;
    }
    case "complete": {
      if (!found || active?.id !== found.id || found.status !== "review") throw new Error("這個任務已提交或已失效。");
      const m = missionById.get(found.missionId);
      evidence(found.report, m);
      event(state, `task:${found.id}`, m.coins, m.title, now);
      found.status = "completed";
      found.completedAt = now;
      return found;
    }
    case "save-story": {
      if (found?.status !== "completed") throw new Error("完成任務後即可收藏成果。");
      found.savedStory = true;
      return found;
    }
    case "redeem": {
      const offer = coupons.find(c => c.id === input.id);
      if (!offer) throw new Error("找不到此模擬優惠。");
      const id = `${offer.id}:${day}`;
      if (state.vouchers.some(v => v.id === id)) throw new Error("今天已兌換此優惠。");
      if (balance(state) < offer.cost) throw new Error("幸運幣不足，這次沒有扣點。");
      event(state, `voucher:${id}`, -offer.cost, offer.name, now);
      const voucher = { id, couponId: offer.id, redeemedAt: now, usedAt: null };
      state.vouchers.push(voucher);
      return voucher;
    }
    case "use": {
      const voucher = state.vouchers.find(v => v.id === input.id);
      if (!voucher || voucher.usedAt !== null) throw new Error("這張券已核銷或找不到。");
      voucher.usedAt = now;
      return voucher;
    }
    case "feedback": {
      if (![1, 2, 3].includes(input.clarity) || ![1, 2, 3].includes(input.relevance)) {
        throw new Error("請先回答兩個選擇題。");
      }
      state.feedback = { clarity: input.clarity, relevance: input.relevance, note: String(input.note ?? "").trim().slice(0, 180) };
      return state.feedback;
    }
    default:
      if (String(input.type).startsWith("journey:")) return applyJourney(state, input, now);
      throw new Error("找不到此操作。");
  }
}
