// 規則測試：node --test tests/journey.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { newState, apply } from "../model.js";
import { selectStudentHome, selectMyResults, selectTrainerOverview, selectTrainerWorks, workDetail, skillDetail, stepsOf, entryOf, checklistOf, normalizeJourney, SKILLS, COLLECTIBLES, TASKS, TRACK, CARD_FIELDS } from "../journey.js";
import { CHECKS } from "../checks.js";

const T0 = Date.parse("2026-12-06T10:00:00Z");
const J = (s, type, extra = {}, now = T0) => apply(s, { type: `journey:${type}`, ...extra }, now);
const demo = (id, minutes, checked = true) => ({ ...Object.fromEntries(TASKS[id].fields.filter(d => !d.when || d.when === minutes).map(d => [d.key, TASKS[id].demo[d.key]])), checked });
const submit = (s, id, minutes, patch = {}, now = T0) => { J(s, "save-draft", { taskId: id, minutes, step: 0, fields: {} }, now); return J(s, "submit", { taskId: id, fields: { ...demo(id, minutes), ...patch } }, now); };
const ELIG = n => `ms:minutes:${n}`;
const cardFields = () => Object.fromEntries(CARD_FIELDS.map(d => [d.key, d.example]));

test("第一次使用的學員從 0／6 開始：六個技能、兩個開放、沒有進度與收藏", () => {
  const s = newState();
  const home = selectStudentHome(s);
  assert.equal(home.track.total, 6);
  assert.equal(home.track.doneCount, 0);
  assert.deepEqual(home.track.units.map(u => u.status), ["locked", "locked", "locked", "current", "current", "locked"]);
  assert.deepEqual(home.skills.map(k => k.code), ["M01", "M02", "M03", "M04", "M05", "M06"]);
  assert.deepEqual(home.skills.map(k => k.status), ["soon", "soon", "soon", "unlit", "unlit", "soon"]);
  assert.equal(home.currentTaskId, "m04");
  assert.equal(home.eligibility.available, 0);
  assert.equal(home.collection.ownedCount, 0);
});

test("技能名稱照試算表原文", () => {
  assert.deepEqual(Object.values(SKILLS).map(k => k.name), ["從顧客回饋萃取洞察", "品牌社群文案改寫", "把搜尋意圖轉成內容簡報", "製作與驗證 UTM 追蹤連結", "把廣告數據轉成週報", "規劃單變因 A/B 測試"]);
});

test("開放的任務都有 15、30 分鐘版，各有編號、驗收清單三項、AI 協作步驟", () => {
  for (const t of Object.values(TASKS)) {
    assert.deepEqual(t.minutes, [15, 30], t.id);
    for (const m of [15, 30]) {
      const v = t.versions[m];
      assert.equal(v.code, `${t.id.toUpperCase()}-${m}`);
      assert.equal(v.checklist.length, 3, `${v.code} 驗收清單`);
      assert.ok(v.aiSteps.includes("→") && v.deliverable, v.code);
      for (const c of v.checklist) assert.ok(c.auto === null || CHECKS[c.auto], `${v.code} 檢查 ${c.auto} 要存在`);
    }
    // 每個版本都有 AI 協作記錄三欄
    for (const m of [15, 30]) for (const k of ["prompt", "aiOut", "human"]) assert.ok(t.versions[m].workbench || t.fields.some(d => d.key === k && (!d.when || d.when === m)));
  }
  assert.equal(stepsOf(TASKS.m04, 15).length, 3);
  assert.equal(stepsOf(TASKS.m05, 15).length, 4);
});

test("草稿保留步驟與欄位；步驟不會超出該版本的步數；沒開放的技能不能開始", () => {
  const s = newState();
  J(s, "save-draft", { taskId: "m05", minutes: 15, step: 1, fields: { d01_ctr: "5.00%" } });
  assert.equal(selectStudentHome(s).currentTaskId, "m05", "有草稿的技能優先");
  assert.equal(selectStudentHome(s).practice.status, "in-progress");
  J(s, "save-draft", { taskId: "m05", step: 2, fields: { d01_cpa: "TWD 200.00" } });
  assert.equal(s.journey.flows.m05.fields.d01_ctr, "5.00%", "後存的草稿不能洗掉先前欄位");
  J(s, "save-draft", { taskId: "m04", minutes: 15, step: 9, fields: {} });
  assert.equal(s.journey.flows.m04.step, 2);
  assert.throws(() => J(s, "save-draft", { taskId: "m01", fields: {} }), /找不到|還沒開放/);
});

test("提交：必填、15 分鐘版不要求 30 分鐘欄位、要勾選確認、驗證失敗不留資料", () => {
  const s = newState();
  J(s, "save-draft", { taskId: "m04", minutes: 15, fields: {} });
  assert.throws(() => J(s, "submit", { taskId: "m04", fields: { ...demo("m04", 15), c01_url: "" } }), /請填寫/);
  assert.throws(() => J(s, "submit", { taskId: "m04", fields: demo("m04", 15, false) }), /勾選/);
  assert.throws(() => J(s, "submit", { taskId: "m04", fields: { ...demo("m04", 15), prompt: "短" } }), /至少/);
  assert.equal(s.journey.submissions.length, 0);
  const sub = J(s, "submit", { taskId: "m04", fields: demo("m04", 15) });
  assert.equal(sub.code, "M04-15");
  assert.equal(sub.title, "產生一條可解析的追蹤連結");
  assert.equal(sub.fields.c02_url, "", "15 分鐘版沒有 30 分鐘的欄位");
  assert.deepEqual(s.journey.done, ["m04"]);
  assert.equal(skillDetail(s, "m04").lit, true);
});

test("示範答案：四個版本的自動檢查全部通過", () => {
  for (const id of ["m04", "m05"]) for (const m of [15, 30]) {
    const items = checklistOf(TASKS[id], m, demo(id, m));
    const want = TASKS[id].versions[m].workbench ? ["pass", "self", "pass"] : ["pass", "pass", "pass"]; // 工作台版本的第 2 項要學員自己核對
    assert.deepEqual(items.map(i => i.status), want, `${id}-${m} ${JSON.stringify(items.flatMap(i => i.problems))}`);
  }
});

test("M04 自動檢查：source 大小寫、lang 重複、缺少 content、X01 與 C01 不一致都抓得到", () => {
  const f = demo("m04", 30);
  const bad = (patch) => CHECKS.m04_30_url({ ...f, ...patch });
  assert.ok(bad({ c01_url: f.c01_url.replace("instagram", "Instagram") }).some(x => x.includes("utm_source")));
  assert.ok(bad({ c02_url: f.c02_url + "&lang=en" }).some(x => x.includes("lang")));
  assert.ok(bad({ c03_url: f.c03_url.replace("&utm_content=hero", "") }).some(x => x.includes("utm_content")));
  assert.ok(bad({ x01_fix: "https://example.com/workshop?lang=zh-tw&utm_source=Instagram" }).some(x => x.includes("X01")));
  assert.ok(bad({ c01_url: "不是網址" }).some(x => x.includes("C01")));
  // 15 分鐘版 content 可省略，但出現就要對
  const g = demo("m04", 15);
  assert.deepEqual(CHECKS.m04_15_url({ c01_url: g.c01_url.replace("&utm_content=bio", "") }), []);
  assert.ok(CHECKS.m04_15_url({ c01_url: g.c01_url.replace("bio", "x") }).length > 0);
  assert.ok(CHECKS.m04_30_cause({ x01_cause: "寫錯了" }).length === 3);
});

test("M05 自動檢查：數字重算、單位、資料 ID、期間", () => {
  const f = demo("m05", 30);
  assert.deepEqual(CHECKS.m05_30_calc(f), []);
  assert.ok(CHECKS.m05_30_calc({ ...f, d01_ctr: "5.00" }).some(x => x.includes("單位")));
  assert.ok(CHECKS.m05_30_calc({ ...f, d02_cpa: "TWD 410.00" }).some(x => x.includes("D02")));
  assert.ok(CHECKS.m05_30_calc({ ...f, now_cpa: "TWD 258.00" }).some(x => x.includes("本週整體")));
  assert.ok(CHECKS.m05_30_calc({ ...f, prev_cpa: "TWD 219.44" }).length === 0);
  assert.ok(CHECKS.m05_30_changes({ change1: "搜尋變好了", change2: f.change2 }).length === 2);
  // M05-15 AI 工作台：D01 的 CPA 要驗算為 200 並修正，且要保存目標與格式
  const w = demo("m05", 15);
  assert.deepEqual(CHECKS.m05_wb_verify(w), []);
  assert.ok(CHECKS.m05_wb_verify({ ...w, verified: "NT$250" }).length === 1);
  assert.ok(CHECKS.m05_wb_verify({ ...w, fixed: "" }).length === 1);
  assert.ok(CHECKS.m05_wb_skill({ ...w, focus: "" }).length === 1);
});

test("自動檢查有問題仍可提交，結果隨作品保留", () => {
  const s = newState();
  const sub = submit(s, "m04", 15, { c01_url: "https://example.com/workshop?lang=zh-tw&utm_source=Instagram&utm_medium=organic_social&utm_campaign=ai_workshop" });
  assert.equal(sub.checks[0].status, "warn");
  assert.ok(sub.checks[0].problems.length > 0);
  assert.equal(workDetail(s, sub.id).checks[0].status, "warn");
});

test("練習時間累積：每滿 30 分鐘解鎖 1 次抽取，15 分鐘版算 15", () => {
  const s = newState();
  submit(s, "m04", 15);
  let m = selectMyResults(s).milestone;
  assert.equal(m.totalMinutes, 15); assert.equal(m.cells, 1); assert.equal(m.available, 0); assert.equal(m.needMinutes, 15);
  submit(s, "m05", 15);
  m = selectMyResults(s).milestone;
  assert.equal(m.totalMinutes, 30); assert.equal(m.available, 1);
  assert.equal(m.canEarnMore, false, "這一輪只開放兩個技能，不能再累積");
});

test("兩個開放技能都做 30 分鐘版：累計 60 分鐘，2 次抽取", () => {
  const s = newState();
  submit(s, "m04", 30); submit(s, "m05", 30);
  const r = selectMyResults(s);
  assert.equal(r.milestone.totalMinutes, 60);
  assert.equal(r.milestone.available, 2);
  assert.deepEqual(r.milestone.slots.map(x => x.state), ["ready", "ready", "locked"]);
  assert.equal(r.progress.skills.lit, 2);
  assert.equal(r.progress.minutes.total, 60);
});

test("重複提交只會留下一份，也不會重複發資格", () => {
  const s = newState();
  submit(s, "m04", 30);
  assert.throws(() => J(s, "submit", { taskId: "m04", fields: demo("m04", 30) }), /已經提交/);
  assert.equal(s.journey.submissions.length, 1);
  assert.equal(s.journey.eligibilities.length, 1);
});

test("抽取：只從還沒拿到的收藏抽；每次資格只能用一次", () => {
  const s = newState();
  J(s, "preset", { name: "submitted" });
  const a = J(s, "draw", { id: ELIG(1), roll: 0.9 }).collectibleId;
  const b = J(s, "draw", { id: ELIG(2), roll: 0.0 }).collectibleId;
  assert.notEqual(a, b);
  assert.throws(() => J(s, "draw", { id: ELIG(1) }), /已經抽過/);
  assert.throws(() => J(s, "draw", { id: ELIG(3) }), /沒有可用/);
  assert.equal(selectMyResults(s).milestone.available, 0);
});

test("抽取是等機率隨機：不同的亂數會抽到不同的第一顆", () => {
  const first = roll => { const s = newState(); J(s, "preset", { name: "submitted" }); return J(s, "draw", { id: ELIG(1), roll }).collectibleId; };
  const ids = Object.keys(COLLECTIBLES);
  assert.equal(first(0.0), ids[0]); assert.equal(first(0.34), ids[1]); assert.equal(first(0.99), ids[2]);
});

test("驗收工具可指定下一顆；用過就恢復隨機；正常狀態是隨機", () => {
  const s = newState();
  J(s, "preset", { name: "submitted" });
  assert.equal(s.journey.nextPrize, null);
  J(s, "next-prize", { id: "blue-cape" });
  assert.equal(J(s, "draw", { id: ELIG(1), roll: 0 }).collectibleId, "blue-cape");
  assert.equal(s.journey.nextPrize, null);
  assert.throws(() => J(s, "next-prize", { id: "nope" }), /找不到/);
});

test("沒有收藏就不能配備；配備可切換；取得披風前狐狸沒有披風", () => {
  const s = newState();
  assert.throws(() => J(s, "equip", { id: "star-lamp" }), /尚未收藏/);
  J(s, "preset", { name: "submitted" });
  assert.equal(selectMyResults(s).tree.decorations.some(d => d.collectibleId === "blue-cape"), false);
  J(s, "next-prize", { id: "star-lamp" });
  J(s, "draw", { id: ELIG(1) });
  J(s, "equip", { id: "star-lamp" });
  assert.equal(selectMyResults(s).tree.decorations.find(d => d.collectibleId === "star-lamp").equipped, false);
  J(s, "equip", { id: "star-lamp" });
  assert.equal(selectMyResults(s).tree.decorations.find(d => d.collectibleId === "star-lamp").equipped, true);
});

test("技能與收藏沒有對應關係", () => {
  for (const k of Object.values(SKILLS)) assert.equal(k.collectibleId, undefined);
  for (const c of Object.values(COLLECTIBLES)) assert.equal(c.skillId, undefined);
});

test("驗收用示範狀態：zero／one／two／submitted／full", () => {
  const s = newState();
  J(s, "preset", { name: "one" });
  assert.equal(selectMyResults(s).milestone.totalMinutes, 15);
  assert.equal(selectStudentHome(s).eligibility.available, 0);
  J(s, "preset", { name: "two" });
  assert.equal(selectMyResults(s).milestone.totalMinutes, 30);
  assert.equal(selectStudentHome(s).eligibility.available, 1);
  assert.equal(selectStudentHome(s).currentTaskId, "m05");
  J(s, "preset", { name: "submitted" });
  assert.equal(selectStudentHome(s).eligibility.available, 2);
  assert.equal(selectStudentHome(s).collection.ownedCount, 0);
  J(s, "preset", { name: "full" });
  const r = selectMyResults(s);
  assert.equal(r.collection.ownedCount, 3);
  assert.equal(r.tree.decorations.every(d => d.equipped), true);
  assert.equal(r.eligibility.available, 0);
  J(s, "preset", { name: "zero" });
  assert.equal(selectStudentHome(s).track.doneCount, 0);
  assert.equal(s.journey.role, null);
  assert.throws(() => J(s, "preset", { name: "bogus" }), /找不到/);
});

test("填入示範答案：停在確認頁、不替學員勾選、不提交；30 分鐘版含 30 分鐘欄位", () => {
  const s = newState();
  J(s, "save-draft", { taskId: "m05", minutes: 30, fields: {} });
  J(s, "fill-demo", { taskId: "m05", minutes: 30 });
  const flow = s.journey.flows.m05;
  assert.equal(flow.step, stepsOf(TASKS.m05, 30).length - 1);
  assert.equal(flow.fields.checked, false);
  assert.equal(flow.fields.d04_cpa, "TWD 250.00");
  assert.equal(s.journey.submissions.length, 0);
  J(s, "fill-demo", { taskId: "m05", minutes: 15 });
  assert.equal(s.journey.flows.m05.fields.d04_cpa, "", "15 分鐘版不填 30 分鐘欄位");
  assert.throws(() => J(s, "submit", { taskId: "m05", fields: {} }), /勾選/);
  assert.equal(J(s, "submit", { taskId: "m05", fields: { checked: true } }).minutes, 15);
});

test("技能詳情：下一步、未開放、已完成", () => {
  const s = newState();
  assert.equal(skillDetail(s, "m01").next.state, "closed");
  assert.equal(skillDetail(s, "m01").status, "soon");
  assert.equal(skillDetail(s, "m04").next.state, "start");
  J(s, "save-draft", { taskId: "m04", minutes: 15, step: 1, fields: { c01_url: "x" } });
  assert.equal(skillDetail(s, "m04").next.state, "continue");
  submit(s, "m04", 30);
  const d = skillDetail(s, "m04");
  assert.equal(d.lit, true); assert.equal(d.next.state, "done"); assert.equal(d.minutes, 30);
  assert.equal(d.works.length, 1);
  assert.equal(skillDetail(s, "nope"), null);
});

test("我的成果：最近作品在前、摘要取自學員回答、六個技能節點", () => {
  const s = newState();
  submit(s, "m04", 15);
  submit(s, "m05", 15, {}, T0 + 60000);
  const r = selectMyResults(s);
  assert.equal(r.tree.nodes.length, 6);
  assert.deepEqual(r.tree.nodes.filter(n => n.lit).map(n => n.skillId), ["m04", "m05"]);
  assert.equal(r.submissions[0].title, "建立 AI 輔助廣告週報工作流程");
  assert.ok(r.submissions[0].summary.includes("降低轉換成本"));
  assert.ok(r.submissions[1].summary.startsWith("https://example.com/workshop"));
  assert.equal(r.progress.skills.total, 6);
});

test("工作流程卡：要先提交；九個欄位都要填；存好後學員與培訓端都看得到", () => {
  const s = newState();
  assert.throws(() => J(s, "save-card", { taskId: "m04", fields: cardFields() }), /先提交/);
  const sub = submit(s, "m04", 30);
  assert.throws(() => J(s, "save-card", { taskId: "m04", fields: { ...cardFields(), steps: "" } }), /執行步驟/);
  assert.equal(workDetail(s, sub.id).card, null);
  J(s, "save-card", { taskId: "m04", fields: { ...cardFields(), source: "M04-30" } }, T0 + 1000);
  assert.equal(workDetail(s, sub.id).card.name, "跨渠道活動 UTM 產製與檢查");
  assert.equal(selectMyResults(s).cards[0].code, "M04-30");
  assert.equal(CARD_FIELDS.length, 9);
});

test("培訓端讀到與學員同一筆提交，總覽以開放的技能計算", () => {
  const s = newState(); J(s, "preset", { name: "submitted" });
  const mine = selectMyResults(s).submissions.find(x => x.code === "M05-30");
  const theirs = selectTrainerWorks(s).works.find(x => x.code === "M05-30");
  assert.equal(theirs.studentName, "學員 01");
  assert.equal(workDetail(s, mine.id).fields.d03_ctr, "4.00%");
  const o = selectTrainerOverview(s);
  assert.equal(o.track.total, 2);
  assert.equal(o.students[0].percent, 100);
  assert.equal(o.className, "AI 行銷實戰班");
});

test("身分只接受學員／培訓單位；舊版存檔會補上預設值，舊的三任務存檔會重來", () => {
  const s = newState();
  assert.throws(() => J(s, "role", { role: "admin" }), /請選擇/);
  const old = { ledger: [], runs: [], vouchers: [], login: null };
  normalizeJourney(old);
  assert.equal(old.journey.done.length, 0);
  assert.equal(old.journey.nextPrize, null);
  const legacy = { journey: { role: "student", done: ["u1"], submissions: [{ taskId: "audience-brief", skillId: "audience", minutes: 15 }], flows: {}, eligibilities: [], collection: [{ id: "star-lamp" }] } };
  normalizeJourney(legacy);
  assert.equal(legacy.journey.role, "student");
  assert.deepEqual(legacy.journey.submissions, []);
  assert.deepEqual(legacy.journey.collection, []);
});

test("完整測試者環境：2 份作品、3 次抽取都未使用，可抽齊三件收藏", () => {
  const s = newState(); J(s, "preset", { name: "tester" });
  assert.equal(s.journey.submissions.length, 2);
  assert.equal(s.journey.eligibilities.filter(e => !e.usedAt).length, 3);
  const got = [0.1, 0.5, 0.9].map((roll, i) => J(s, "draw", { id: ELIG(i + 1), roll }).collectibleId);
  assert.equal(new Set(got).size, 3);
});

test("AI 工作台規則模擬：第一次輸出的 D01 CPA 故意多 50，修正後是 200；指令含目標與期間", async () => {
  const { wbRows, wbPrompt, wbObservation } = await import("../workbench.js");
  assert.equal(wbRows(true)[0].cpa, "250.00");
  assert.equal(wbRows(false)[0].cpa, "200.00");
  assert.equal(wbRows(true)[1].cpa, "400.00");
  const f = { focus: "比較點擊率（CTR）", format: "主管決策建議＋表格" };
  assert.ok(wbPrompt(f).includes("比較點擊率（CTR）") && wbPrompt(f).includes("11-23 至 11-29"));
  assert.ok(!wbPrompt(f).includes("驗算規則") && wbPrompt(f, true).includes("驗算規則"));
  const o = wbObservation(f, wbRows());
  assert.ok(o.includes("D01") && o.includes("11-23 至 11-29") && o.includes("不能直接推論因果"));
});

test("M05-15 走工作台：固定四步、送出後技能亮起", () => {
  const s = newState();
  assert.equal(stepsOf(TASKS.m05, 15).length, 4);
  assert.equal(entryOf("m05", 15), "workbench");
  assert.equal(entryOf("m05", 30), "flow");
  assert.equal(entryOf("m04", 15), "flow");
  const sub = submit(s, "m05", 15);
  assert.equal(sub.code, "M05-15");
  assert.deepEqual(sub.checks.map(c => c.status), ["pass", "self", "pass"]);
  assert.ok(s.journey.done.includes("m05"));
});
