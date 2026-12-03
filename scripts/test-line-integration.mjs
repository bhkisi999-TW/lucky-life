import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dayKey, drawPlan } from "../model.js";

const storage = new Map([
  ["lucky-life-public:v1", '{"demo":"must stay unchanged"}'],
  ["lucky-life:preference", '{"demo":"must stay unchanged"}'],
]);
const coins = {};
const toast = {};
const app = { innerHTML: "", querySelector: () => null };
const dialog = { open: false, close() { this.open = false; } };
const nodes = new Map([["#app", app], ["#header-coins", coins], ["#toast", toast], ["#dialog", dialog]]);
let token = "test-token-A";
globalThis.location = { hash: "#home", search: "?mode=line" };
globalThis.window = {
  location: { href: "https://example.test/?mode=line#home" },
  dispatchEvent() {},
  liff: {
    async init() {},
    isLoggedIn: () => Boolean(token),
    isInClient: () => false,
    getIDToken: () => token,
  },
};
globalThis.localStorage = {
  getItem: key => storage.get(key),
  setItem: (key, value) => storage.set(key, value),
};
globalThis.document = {
  querySelector: selector => nodes.get(selector),
  querySelectorAll: () => [],
  body: { classList: { toggle() {} } },
};

const now = Date.now();
const catalog = ["a", "b", "c", "d"].map(key => ({
  mission_id: key, topic: "ai", rarity: "common", title: key, minutes: 15, reward_points: 5,
}));
const account = name => ({
  user: { user_id: name },
  missions: catalog,
  profile: { user_id: name, mode: "focus", topic: "ai", minutes: 30 },
  runs: [],
  ledger: [{ transaction_id: name, points_delta: 20, created_at: now }],
});
const accounts = new Map([["test-token-A", account("member-A")], ["test-token-B", account("member-B")]]);
const draws = new Set();
let releaseSnapshot;
let pauseSnapshot;
globalThis.fetch = async (_url, options) => {
  const { action, id_token, request_id } = JSON.parse(options.body);
  const member = accounts.get(id_token);
  assert.ok(member, "Each call uses a mock LINE token.");
  const ok = data => new Response(JSON.stringify({ success: true, ...data }));
  if (action === "login") return ok({});
  if (action === "getAppState") {
    if (pauseSnapshot && id_token === "test-token-A") {
      await new Promise(resolve => { releaseSnapshot = resolve; pauseSnapshot(); });
    }
    return ok(member);
  }
  if (action === "savePreference") return ok({});
  if (action === "draw") {
    if (member.runs.length >= 3) {
      return new Response(JSON.stringify({ success: false, message: "今日額度已用完" }));
    }
    assert.match(request_id, /^DRAW_/);
    assert.ok(!draws.has(request_id));
    draws.add(request_id);
    const index = member.runs.length;
    if (index > 0) member.runs.at(-1).status = "rerolled";
    const run = {
      user_mission_id: `${member.user.user_id}:${index}`, mission_id: catalog[index].mission_id,
      status: "drawn", draw_at: now + index, draw_type: ["initial", "free", "paid"][index],
    };
    member.runs.push(run);
    if (index === 2) member.ledger.push({ transaction_id: "paid-draw", points_delta: -10, created_at: now });
    return ok({ user_mission: run });
  }
  throw new Error(`Unexpected action: ${action}`);
};

const core = await import("../core.js");
core.registerPage("home", () => core.state.login?.user_id ?? "");
await core.initializeLine();
assert.equal(app.innerHTML, "member-A");
for (const [index, expected] of ["initial", "free", "paid"].entries()) {
  const plan = drawPlan(core.state, now);
  assert.equal(plan.kind, expected);
  const run = await core.mutate({ type: "draw", kind: expected });
  assert.equal(run.drawType, expected);
  assert.equal(coins.textContent, index === 2 ? 10 : 20);
}
assert.equal(core.state.runs.length, 3);
assert.ok(drawPlan(core.state, now).error);
await assert.rejects(core.mutate({ type: "draw" }), /額度/);
assert.equal(coins.textContent, 10);
assert.equal(core.state.runs[2].day, dayKey(now));

const staleRequest = new Promise(resolve => { pauseSnapshot = resolve; });
const oldRequest = core.mutate({ type: "profile", profile: core.state.profile });
await staleRequest;
token = "test-token-B";
core.checkLineSession();
assert.equal(app.innerHTML, "");
assert.equal(coins.textContent, 0);
await core.mutate({ type: "login" });
releaseSnapshot();
await assert.rejects(oldRequest, /登入狀態已變更/);
assert.equal(app.innerHTML, "member-B");
assert.equal(coins.textContent, 20);
assert.equal(core.state.runs.length, 0);

assert.equal(storage.get("lucky-life-public:v1"), '{"demo":"must stay unchanged"}');
assert.equal(storage.get("lucky-life:preference"), '{"demo":"must stay unchanged"}');
assert.ok(!JSON.stringify([...storage]).includes("test-token"));
assert.match(readFileSync(new URL("../core.js", import.meta.url), "utf8"), /class="modal-footer"/);
console.log("PASS: LINE fixture, first/free/paid draws, fourth-draw rejection, account switch and stale response.");
