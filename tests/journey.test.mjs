// 規則測試：node --test tests/journey.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { newState, apply } from "../model.js";
import { selectStudentHome, selectMyResults, selectTrainerOverview, selectTrainerDashboard, selectTrainerWorks, workDetail, skillDetail, stepsOf, entryOf, demoOf, checklistOf, normalizeJourney, SKILLS, COLLECTIBLES, TASKS, TRACK, skillCardFor } from "../journey.js";
import { CHECKS } from "../checks.js";
import { wbTable, intentOf, INTENT_KW, abCount } from "../workbench.js";

const T0 = Date.parse("2026-12-06T10:00:00Z");
const J = (s, type, extra = {}, now = T0) => apply(s, { type: `journey:${type}`, ...extra }, now);
const demo = (id, minutes, checked = true) => { const dm = demoOf(TASKS[id], minutes); return { ...Object.fromEntries(TASKS[id].fields.filter(d => !d.when || d.when === minutes).map(d => [d.key, dm[d.key]])), checked }; };
const submit = (s, id, minutes, patch = {}, now = T0) => { J(s, "save-draft", { taskId: id, minutes, step: 0, fields: {} }, now); return J(s, "submit", { taskId: id, fields: { ...demo(id, minutes), ...patch } }, now); };
const ELIG = n => `ms:minutes:${n}`;

test("第一次使用的學員從 0／6 開始：六個技能、全部開放、沒有進度與收藏", () => {
  const s = newState();
  const home = selectStudentHome(s);
  assert.equal(home.track.total, 6);
  assert.equal(home.track.doneCount, 0);
  assert.deepEqual(home.track.units.map(u => u.status), ["current", "current", "current", "current", "current", "current"]);
  assert.deepEqual(home.skills.map(k => k.code), ["M01", "M02", "M03", "M04", "M05", "M06"]);
  assert.deepEqual(home.skills.map(k => k.status), ["unlit", "unlit", "unlit", "unlit", "unlit", "unlit"]);
  assert.equal(home.currentTaskId, "m01");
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
    // 四個版本都走 AI 實戰工作台：固定四步
    for (const m of [15, 30]) { assert.equal(t.versions[m].workbench, true); assert.equal(stepsOf(t, m).length, 4); }
  }
});

test("草稿保留步驟與欄位；步驟不會超出該版本的步數；沒開放的技能不能開始", () => {
  const s = newState();
  J(s, "save-draft", { taskId: "m05", minutes: 15, step: 1, fields: { pain: "重複計算指標" } });
  assert.equal(selectStudentHome(s).currentTaskId, "m05", "有草稿的技能優先");
  assert.equal(selectStudentHome(s).practice.status, "in-progress");
  J(s, "save-draft", { taskId: "m05", step: 2, fields: { focus: "降低轉換成本（CPA）" } });
  assert.equal(s.journey.flows.m05.fields.pain, "重複計算指標", "後存的草稿不能洗掉先前欄位");
  J(s, "save-draft", { taskId: "m04", minutes: 15, step: 9, fields: {} });
  assert.equal(s.journey.flows.m04.step, 3);
  assert.throws(() => J(s, "save-draft", { taskId: "m07", fields: {} }), /找不到|還沒開放/);
});

test("提交：必填、15 分鐘版不要求 30 分鐘欄位、要勾選確認、驗證失敗不留資料", () => {
  const s = newState();
  J(s, "save-draft", { taskId: "m04", minutes: 15, fields: {} });
  assert.throws(() => J(s, "submit", { taskId: "m04", fields: { ...demo("m04", 15), focus: "" } }), /請選擇/);
  assert.throws(() => J(s, "submit", { taskId: "m04", fields: demo("m04", 15, false) }), /勾選/);
  assert.equal(s.journey.submissions.length, 0);
  const sub = J(s, "submit", { taskId: "m04", fields: demo("m04", 15) });
  assert.equal(sub.code, "M04-15");
  assert.equal(sub.title, "建立 AI 輔助 UTM 追蹤連結工作流程");
  assert.equal(sub.fields.x01, "", "15 分鐘版沒有 30 分鐘的欄位");
  assert.deepEqual(s.journey.done, ["m04"]);
  assert.equal(skillDetail(s, "m04").lit, true);
});

test("示範答案：四個版本的自動檢查全部通過", () => {
  for (const id of ["m04", "m05"]) for (const m of [15, 30]) {
    const items = checklistOf(TASKS[id], m, demo(id, m));
    const want = TASKS[id].versions[m].checklist.map(c => c.auto === null ? "self" : "pass"); // 沒有自動檢查的項目要學員自己核對
    assert.deepEqual(items.map(i => i.status), want, `${id}-${m} ${JSON.stringify(items.flatMap(i => i.problems))}`);
  }
});

test("M04 自動檢查：source 大小寫要查出、要重新執行、X01 錯因要完整", () => {
  const f = demo("m04", 30);
  assert.deepEqual(CHECKS.m04_wb_verify(f), []);
  assert.equal(CHECKS.m04_wb_verify({ ...f, vurl: "lang=zh-tw 被漏掉" }).length, 1);
  assert.equal(CHECKS.m04_wb_verify({ ...f, fixed: "" }).length, 1);
  assert.deepEqual(CHECKS.m04_wb_x01(f), []);
  assert.equal(CHECKS.m04_wb_x01({ ...f, x01: "只有缺少 utm_content" }).length, 1);
  assert.equal(CHECKS.m04_wb_skill({ ...f, format: "" }).length, 1);
});

test("M05 自動檢查：D01 與整體 CPA 要驗算並修正，且要保存目標與格式", () => {
  const w = demo("m05", 15);
  assert.deepEqual(CHECKS.m05_wb_verify(w), []);
  assert.ok(CHECKS.m05_wb_verify({ ...w, verified: "NT$250" }).length === 1);
  assert.ok(CHECKS.m05_wb_verify({ ...w, fixed: "" }).length === 1);
  assert.ok(CHECKS.m05_wb_skill({ ...w, focus: "" }).length === 1);
  const t = demo("m05", 30);
  assert.deepEqual(CHECKS.m05_wb30_verify(t), []);
  assert.equal(CHECKS.m05_wb30_verify({ ...t, vtotal: "TWD 300.00" }).length, 1);
  assert.equal(CHECKS.m05_wb30_verify({ ...t, fixed: "" }).length, 1);
});

test("自動檢查有問題仍可提交，結果隨作品保留", () => {
  const s = newState();
  const sub = submit(s, "m04", 15, { vurl: "lang=zh-tw 被漏掉" });
  assert.equal(sub.checks[0].status, "warn");
  assert.ok(sub.checks[0].problems.length > 0);
  assert.equal(workDetail(s, sub.id).checks[0].status, "warn");
});

test("練習時間累積：每滿 15 分鐘解鎖 1 次抽取，每個技能最多算 30 分鐘", () => {
  const s = newState();
  const step = (id, total, avail) => { submit(s, id, 15); const m = selectMyResults(s).milestone; assert.equal(m.totalMinutes, total, id); assert.equal(m.available, avail, id); return m; };
  let m = step("m04", 15, 1); assert.equal(m.cells, 1); assert.equal(m.needMinutes, 15); assert.equal(m.canEarnMore, true);
  step("m05", 30, 2); step("m01", 45, 3); step("m02", 60, 4); step("m03", 75, 5);
  m = step("m06", 90, 6);
  assert.equal(m.canEarnMore, true, "六個技能都只做過 15 分鐘版，還能補做 30 分鐘版累積");
  assert.equal(m.maxMinutes, 180);
  assert.equal(selectMyResults(s).milestone.slots.length, 12);
});

test("兩個開放技能都做 30 分鐘版：累計 60 分鐘，4 次抽取", () => {
  const s = newState();
  submit(s, "m04", 30); submit(s, "m05", 30);
  const r = selectMyResults(s);
  assert.equal(r.milestone.totalMinutes, 60);
  assert.equal(r.milestone.available, 4);
  assert.deepEqual(r.milestone.slots.map(x => x.state), [...Array(4).fill("ready"), ...Array(8).fill("locked")]);
  assert.equal(r.progress.skills.lit, 2);
  assert.equal(r.progress.minutes.total, 60);
});

test("六個技能都做 30 分鐘版：180 分鐘、12 次抽取、4 件固定解鎖，抽取池剛好 12 件", () => {
  const s = newState();
  for (const id of ["m01", "m02", "m03", "m04", "m05", "m06"]) submit(s, id, 30);
  const m = selectMyResults(s).milestone;
  assert.equal(m.totalMinutes, 180); assert.equal(m.available, 12);
  const pool = Object.values(COLLECTIBLES).filter(c => c.source === "draw");
  const unlock = Object.values(COLLECTIBLES).filter(c => c.source === "unlock");
  assert.equal(Object.keys(COLLECTIBLES).length, 16); assert.equal(pool.length, 12); assert.equal(unlock.length, 4);
  assert.deepEqual(unlock.map(c => c.unlock.skills), [1, 2, 4, 6]);
  const got = Array.from({ length: 12 }, (_, i) => J(s, "draw", { id: ELIG(i + 1), roll: 0 }).collectibleId);
  assert.deepEqual([...got].sort(), pool.map(c => c.id).sort(), "12 次抽完正好是整個抽取池，沒有重複");
  const r = selectMyResults(s);
  assert.equal(r.collection.ownedCount, 16); assert.equal(r.milestone.allOwned, true);
  assert.throws(() => J(s, "draw", { id: ELIG(13) }), /沒有可用/);
});

test("固定解鎖：完成第 1、2、4、6 個技能時直接取得，不用抽，也不會重複", () => {
  const s = newState();
  const owned = () => selectMyResults(s).collection.items.filter(i => i.owned && i.source === "unlock").map(i => i.id);
  assert.deepEqual(owned(), []);
  submit(s, "m04", 15); assert.deepEqual(owned(), ["observation-plant"]);
  submit(s, "m05", 15); assert.deepEqual(owned(), ["observation-plant", "rug-purple"]);
  submit(s, "m01", 15); assert.equal(owned().length, 2);
  submit(s, "m02", 15); assert.equal(owned().includes("rug-navy"), true);
  submit(s, "m03", 15); assert.equal(owned().length, 3);
  submit(s, "m06", 15); assert.equal(owned().includes("bg-starnight-house"), true);
  assert.equal(s.journey.collection.length, new Set(s.journey.collection.map(c => c.id)).size);
  assert.equal(selectMyResults(s).records.every(r => !r.text.includes("抽取扭蛋")), true, "固定解鎖不算抽取紀錄");
});

test("重複提交只會留下一份，也不會重複發資格", () => {
  const s = newState();
  submit(s, "m04", 30);
  assert.throws(() => J(s, "submit", { taskId: "m04", fields: demo("m04", 30) }), /已經提交/);
  assert.equal(s.journey.submissions.length, 1);
  assert.equal(s.journey.eligibilities.length, 2);
});

test("抽取：只從還沒拿到的收藏抽；每次資格只能用一次", () => {
  const s = newState();
  J(s, "preset", { name: "submitted" });
  const a = J(s, "draw", { id: ELIG(1), roll: 0.9 }).collectibleId;
  const b = J(s, "draw", { id: ELIG(2), roll: 0.0 }).collectibleId;
  assert.notEqual(a, b);
  assert.throws(() => J(s, "draw", { id: ELIG(1) }), /已經抽過/);
  assert.throws(() => J(s, "draw", { id: ELIG(5) }), /沒有可用/);
  assert.equal(selectMyResults(s).milestone.available, 2);
});

test("成果發表展示：整場第一次抽一定是藍色披風，不管亂數是多少", () => {
  for (const roll of [0, 0.34, 0.99]) {
    const s = newState(); J(s, "preset", { name: "submitted" });
    assert.equal(J(s, "draw", { id: ELIG(1), roll }).collectibleId, "blue-cape");
  }
});

test("第一顆之後照原本等機率隨機：不同的亂數會抽到不同的第二顆（披風已拿到，不會再出現）", () => {
  const second = roll => { const s = newState(); J(s, "preset", { name: "submitted" }); J(s, "draw", { id: ELIG(1), roll: 0.5 }); return J(s, "draw", { id: ELIG(2), roll }).collectibleId; };
  const ids = Object.values(COLLECTIBLES).filter(c => c.source === "draw" && c.id !== "blue-cape").map(c => c.id);
  assert.equal(second(0.0), ids[0]); assert.equal(second(0.99), ids[10]);
  assert.notEqual(second(0.0), second(0.99));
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
  assert.equal(selectStudentHome(s).eligibility.available, 1);
  J(s, "preset", { name: "two" });
  assert.equal(selectMyResults(s).milestone.totalMinutes, 30);
  assert.equal(selectStudentHome(s).eligibility.available, 2);
  assert.equal(selectStudentHome(s).currentTaskId, "m01");
  J(s, "preset", { name: "submitted" });
  assert.equal(selectStudentHome(s).eligibility.available, 4);
  assert.equal(selectStudentHome(s).collection.ownedCount, 2, "做完 2 個技能：觀察盆栽、紫色地毯已固定解鎖");
  J(s, "preset", { name: "full" });
  const r = selectMyResults(s);
  assert.equal(r.collection.ownedCount, 16);
  const on = r.tree.decorations.filter(d => d.equipped).map(d => d.collectibleId);
  assert.equal(on.length, 16 - 4, "同組只使用一件：身體配件 3 選 1、帽子 2 選 1、地毯 2 選 1");
  for (const g of [["blue-cape", "orange-scarf", "traveler-pack"], ["forest-beret", "wine-beret"], ["rug-purple", "rug-navy"]]) assert.equal(g.filter(id => on.includes(id)).length, 1);
  J(s, "equip", { id: "orange-scarf" });
  assert.equal(selectMyResults(s).tree.decorations.find(d => d.collectibleId === "orange-scarf").equipped, true);
  assert.equal(selectMyResults(s).tree.decorations.find(d => d.collectibleId === "blue-cape").equipped, false, "穿圍巾時披風自動脫下");
  assert.equal(r.eligibility.available, 0);
  J(s, "preset", { name: "collected" });
  const c = selectMyResults(s);
  assert.equal(c.collection.ownedCount, 16, "全收集示範：16 件都到手");
  assert.equal(c.eligibility.available, 0, "全收集示範：12 次抽取都已抽完");
  assert.equal(c.tree.doneCount ?? selectStudentHome(s).track.doneCount, 6);
  J(s, "preset", { name: "tester" });
  assert.equal(selectStudentHome(s).eligibility.available, 12, "預期成果示範：12 次還沒抽");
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
  assert.equal(flow.fields.vtotal, "TWD 257.14");
  assert.equal(s.journey.submissions.length, 0);
  J(s, "fill-demo", { taskId: "m05", minutes: 15 });
  assert.equal(s.journey.flows.m05.fields.vtotal, "", "15 分鐘版不填 30 分鐘欄位");
  assert.throws(() => J(s, "submit", { taskId: "m05", fields: {} }), /勾選/);
  assert.equal(J(s, "submit", { taskId: "m05", fields: { checked: true } }).minutes, 15);
});

test("技能詳情：下一步、未開放、已完成", () => {
  const s = newState();
  assert.equal(skillDetail(s, "m06").next.state, "start");
  assert.equal(skillDetail(s, "m06").status, "unlit");
  assert.equal(skillDetail(s, "m04").next.state, "start");
  J(s, "save-draft", { taskId: "m04", minutes: 15, step: 1, fields: { pain: "手動拼網址" } });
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
  assert.ok(r.submissions[1].summary.includes("UTM Skill"));
  assert.equal(r.progress.skills.total, 6);
});

test("AI Skill 卡：提交就自動產生；個人化調整選填，存好後學員與培訓端都看得到", () => {
  const s = newState();
  assert.equal(selectMyResults(s).cards.length, 0);
  assert.throws(() => J(s, "save-tweak", { taskId: "m04", tweak: "x" }), /先提交/);
  const sub = submit(s, "m04", 30);
  const card = workDetail(s, sub.id).card;
  assert.equal(card.code, "M04-30");
  assert.deepEqual(card.rows.map(r => r[0]), ["角色", "輸入", "目標", "規則", "輸出", "限制", "驗算規則"]);
  assert.equal(selectMyResults(s).cards[0].code, "M04-30");
  assert.equal(selectMyResults(s).badges.find(b => b.id === "first-card").earned, false);
  J(s, "save-tweak", { taskId: "m04", tweak: "新增渠道時先請負責人確認" }, T0 + 1000);
  assert.equal(workDetail(s, sub.id).card.tweak, "新增渠道時先請負責人確認");
  assert.ok(skillCardFor(s, "m04").text.includes("個人化調整：新增渠道時先請負責人確認"));
  assert.equal(selectMyResults(s).badges.find(b => b.id === "first-card").earned, true);
});

test("AI Skill 卡：六個技能都能拆出完整欄位，沒有空白", () => {
  const s = newState();
  for (const id of Object.keys(TASKS)) submit(s, id, 15);
  const cards = selectMyResults(s).cards;
  assert.equal(cards.length, 6);
  for (const c of cards) { assert.ok(c.rows.length >= 6, c.code); for (const [k, v] of c.rows) assert.ok(v.length > 1, c.code + k); }
});

test("培訓端讀到與學員同一筆提交，總覽以開放的技能計算", () => {
  const s = newState(); J(s, "preset", { name: "submitted" });
  const mine = selectMyResults(s).submissions.find(x => x.code === "M05-30");
  const theirs = selectTrainerWorks(s).works.find(x => x.code === "M05-30");
  assert.equal(theirs.studentName, "學員 01");
  assert.equal(workDetail(s, mine.id).fields.vtotal, "TWD 257.14");
  const o = selectTrainerOverview(s);
  assert.equal(o.track.total, 6);
  assert.equal(o.students[0].percent, 33, "完成 2／6 個開放技能");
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

test("完整測試者環境：6 份作品、12 次抽取都未使用，可抽齊抽取池 12 件", () => {
  const s = newState(); J(s, "preset", { name: "tester" });
  assert.equal(s.journey.submissions.length, 6);
  assert.equal(selectMyResults(s).collection.ownedCount, 4, "固定解鎖 4 件");
  assert.equal(s.journey.eligibilities.filter(e => !e.usedAt).length, 12);
  const got = Array.from({ length: 12 }, (_, i) => J(s, "draw", { id: ELIG(i + 1), roll: (i * 7 % 12) / 12 }).collectibleId);
  assert.equal(new Set(got).size, 12);
});

test("AI 工作台規則模擬：M05 第一次輸出故意錯、修正後正確；M04 的 C01 source 先錯後對", async () => {
  const { wbTable, wbPrompt, wbObservation, wbQuestions } = await import("../workbench.js");
  const f = { focus: "比較點擊率（CTR）", format: "主管決策建議＋表格" };
  assert.equal(wbTable("m05", 15, true).rows[0][3], "250.00");
  assert.equal(wbTable("m05", 15, false).rows[0][3], "200.00");
  assert.equal(wbTable("m05", 15, true).rows[1][3], "400.00");
  const bad = wbTable("m05", 30, true), good = wbTable("m05", 30, false);
  assert.equal(bad.rows.length, 6);
  assert.equal(bad.rows[4][4], "300.00", "錯誤輸出把各渠道 CPA 平均");
  assert.deepEqual([good.rows[4][4], good.rows[5][4], good.rows[4][3]], ["257.14", "219.44", "3.00%"]);
  assert.ok(wbPrompt("m05", 15, f).includes("比較點擊率（CTR）") && wbPrompt("m05", 15, f).includes("11-23 至 11-29"));
  assert.ok(wbPrompt("m05", 30, f).includes("11-16 至 11-22") && wbPrompt("m05", 30, f).includes("總分子÷總分母"));
  assert.ok(!wbPrompt("m05", 15, f).includes("驗算規則") && wbPrompt("m05", 15, f, true).includes("驗算規則"));
  const o = wbObservation("m05", 15, f);
  assert.ok(o.includes("D01") && o.includes("11-23 至 11-29") && o.includes("不能直接推論因果"));
  assert.ok(wbTable("m04", 15, true).rows[0][1].includes("utm_source=Instagram"));
  assert.ok(wbTable("m04", 15, false).rows[0][1].includes("utm_source=instagram") && wbTable("m04", 15, false).rows[0][1].includes("lang=zh-tw"));
  assert.equal(wbTable("m04", 30, false).rows.length, 3);
  assert.deepEqual([wbQuestions("m04", 15).length, wbQuestions("m04", 30).length, wbQuestions("m05", 30)[0].correct], [1, 2, "TWD 257.14"]);
});

test("四個版本都走工作台：固定四步、送出後技能亮起", () => {
  for (const [id, m] of [["m04", 15], ["m04", 30], ["m05", 15], ["m05", 30]]) {
    assert.equal(stepsOf(TASKS[id], m).length, 4, `${id}-${m}`);
    assert.equal(entryOf(id, m), "workbench", `${id}-${m}`);
  }
  const s = newState();
  const sub = submit(s, "m05", 15);
  assert.equal(sub.code, "M05-15");
  assert.deepEqual(sub.checks.map(c => c.status), ["pass", "self", "pass"]);
  assert.ok(s.journey.done.includes("m05"));
  assert.deepEqual(submit(s, "m04", 30).checks.map(c => c.status), ["pass", "pass", "pass"]);
});

test("我的成果：導入前後只用自填數字、徽章依真實紀錄、使用紀錄依時間排序", () => {
  const s = newState();
  let r = selectMyResults(s);
  assert.deepEqual([r.impact.workflows, r.impact.counted, r.impact.savedMinutes], [0, 0, 0]);
  assert.equal(r.badges.filter(b => b.earned).length, 0);
  assert.deepEqual(r.records, []);
  J(s, "preset", { name: "tester" });
  r = selectMyResults(s);
  assert.deepEqual([r.impact.workflows, r.impact.counted, r.impact.savedMinutes, r.impact.avgBefore, r.impact.avgAfter], [6, 6, 90, 42, 27]);
  assert.deepEqual(r.badges.filter(b => b.earned).map(b => b.id), ["first-skill", "bug-hunter", "m01-done", "m02-done", "m03-done", "m04-done", "m05-done", "m06-done", "all-six", "first-30"]);
  assert.equal(r.badges.length, 15);
  assert.equal(r.records.length, 6);
  assert.ok(r.records[0].text.startsWith("提交 Skill："));
  J(s, "preset", { name: "collected" });
  assert.deepEqual(selectMyResults(s).badges.filter(b => !b.earned).map(b => b.id), ["upgrade", "first-card"], "全收集示範：只差補做與 Skill 卡調整");
  const s2 = newState(); submit(s2, "m04", 15, { after: "50" }); // 協作後比原本久：不能出現負數
  assert.equal(selectMyResults(s2).impact.savedMinutes, 0);
  assert.deepEqual(selectMyResults(s2).badges.filter(b => b.earned).map(b => b.id), ["first-skill", "bug-hunter", "m04-done"]);
});

test("M01 工作台：驗算題答案、錯誤與修正都由規則決定，欄位順序可換", () => {
  const t15 = wbTable("m01", 15, false, { format: "次數在前：出現次數／主題／證據 ID" });
  assert.equal(JSON.stringify(t15).includes("配送進度"), true);
  const bad = JSON.stringify(wbTable("m01", 30, true, {}));
  const good = JSON.stringify(wbTable("m01", 30, false, {}));
  assert.notEqual(bad, good, "有錯誤與修正後表格不同");
  const s = newState();
  const a = submit(s, "m01", 15);
  assert.equal(a.minutes, 15);
  assert.equal(submit(newState(), "m01", 30).minutes, 30);
  assert.equal(demoOf(TASKS.m01, 30).vproduct, "3 次");
  const s2 = newState(); J(s2, "save-draft", { taskId: "m01", minutes: 15, step: 0, fields: {} });
  assert.throws(() => J(s2, "submit", { taskId: "m01", fields: { ...demo("m01", 15), fixed: "否" } }), /./);
});

test("M02 工作台：第一次輸出只有一處違規，修正後全部符合品牌規則", () => {
  const bang = t => (JSON.stringify(t.rows).match(/[！!]/g) || []).length;
  const cta = t => t.rows.every(r => r.some(c => /查看商品資訊。?$/.test(c)));
  const bad15 = wbTable("m02", 15, true), ok15 = wbTable("m02", 15, false);
  assert.equal(bang(bad15), 1); assert.equal(bang(ok15), 0); assert.equal(cta(ok15), true);
  const bad30 = wbTable("m02", 30, true), ok30 = wbTable("m02", 30, false);
  assert.equal(bad30.rows.length, 4); assert.equal(bang(bad30), 0); assert.equal(cta(bad30), false);
  assert.equal(bang(ok30), 0); assert.equal(cta(ok30), true);
  const swapped = wbTable("m02", 15, false, { format: "文案在前：改寫文案／ID" });
  assert.deepEqual(swapped.head, ["改寫文案", "ID"]);
  assert.equal(submit(newState(), "m02", 15).minutes, 15);
  assert.equal(submit(newState(), "m02", 30).minutes, 30);
  assert.deepEqual(CHECKS.m02_wb30_verify({ ...demo("m02", 30) }), []);
  assert.equal(CHECKS.m02_wb30_verify({ ...demo("m02", 30), vcta: "G02：使用禁用的驚嘆號" }).length, 1);
  assert.equal(CHECKS.m02_wb_verify({ ...demo("m02", 15), fixed: "" }).length, 1);
});

test("M03 工作台：正確表的意圖與 I01→I02→I03 規則一致，第一次輸出只錯一列", () => {
  for (const m of [15, 30]) {
    const ok = wbTable("m03", m, false), bad = wbTable("m03", m, true);
    assert.equal(ok.rows.length, m === 30 ? 6 : 2);
    ok.rows.forEach(r => assert.equal(r[2], intentOf(INTENT_KW.find(k => k[0] === r[0])[1]), r[0]));
    const diff = ok.rows.flatMap((r, i) => r.map((c, j) => c !== bad.rows[i][j] ? [r[0], j] : [])).filter(x => x.length);
    assert.deepEqual(diff, [[m === 30 ? "K03" : "K02", 2]]);
  }
  assert.equal(wbTable("m03", 15, false, { format: "意圖在前：搜尋意圖／ID／關鍵字／建議標題／內容重點" }).head[0], "搜尋意圖");
  assert.equal(intentOf("沒有關鍵詞"), "待人工判讀");
  assert.equal(submit(newState(), "m03", 15).minutes, 15);
  assert.equal(submit(newState(), "m03", 30).minutes, 30);
  assert.equal(CHECKS.m03_wb30_verify({ ...demo("m03", 30), vtrans: "比較型" }).length, 1);
});

test("M06 工作台：實際變因數由逐欄比對得出，第一次輸出只少算一格", () => {
  assert.equal(abCount("S01"), 2); assert.equal(abCount("S02"), 3);
  const n = (m, fault) => wbTable("m06", m, fault).rows.map(r => r[2]);
  assert.deepEqual(n(15, false), ["2"]); assert.deepEqual(n(15, true), ["1"]);
  assert.deepEqual(n(30, false), ["2", "3"]); assert.deepEqual(n(30, true), ["2", "1"]);
  assert.deepEqual(wbTable("m06", 30, false, { format: "數量在前：實際變因數／設計 ID／預定測試變因" }).rows[1], ["3", "S02", "按鈕顏色"]);
  assert.equal(submit(newState(), "m06", 15).minutes, 15);
  assert.equal(submit(newState(), "m06", 30).minutes, 30);
  assert.equal(CHECKS.m06_wb_verify({ ...demo("m06", 15), vcnt15: "1 個" }).length, 1);
});

test("換成另一個分鐘版：從第 1 步重新開始，不沿用上一版的步驟與答案", () => {
  const s = newState();
  J(s, "save-draft", { taskId: "m01", minutes: 15, step: 3, fields: { pain: "統計次數", vcount: "2 次", fixed: "是" } });
  assert.equal(s.journey.flows.m01.step, 3);
  J(s, "save-draft", { taskId: "m01", minutes: 30, step: 0 });
  const f = s.journey.flows.m01;
  assert.equal(f.minutes, 30); assert.equal(f.step, 0); assert.equal(f.fields.pain, ""); assert.equal(f.fields.vcount, ""); assert.equal(f.fields.fixed, "");
  J(s, "save-draft", { taskId: "m01", minutes: 30, step: 2, fields: { fixed: "是" } });
  J(s, "save-draft", { taskId: "m01", minutes: 30, fields: { pain: "整理回饋" } });
  assert.equal(s.journey.flows.m01.step, 2, "同一版本繼續存草稿不會被重置");
  assert.equal(s.journey.flows.m01.fields.fixed, "是");
});

test("換版本後切回原版本：恢復原本的步驟與答案，另一版的草稿也各自保留", () => {
  const s = newState();
  J(s, "save-draft", { taskId: "m01", minutes: 15, step: 3, fields: { pain: "統計次數", vcount: "2 次", fixed: "是" } });
  J(s, "save-draft", { taskId: "m01", minutes: 30, step: 1, fields: { pain: "整理回饋" } });
  assert.equal(s.journey.flows.m01.step, 1);
  J(s, "save-draft", { taskId: "m01", minutes: 15 });
  let f = s.journey.flows.m01;
  assert.equal(f.minutes, 15); assert.equal(f.step, 3); assert.equal(f.fields.vcount, "2 次"); assert.equal(f.fields.pain, "統計次數");
  J(s, "save-draft", { taskId: "m01", minutes: 30 });
  f = s.journey.flows.m01;
  assert.equal(f.step, 1); assert.equal(f.fields.pain, "整理回饋"); assert.equal(f.fields.vcount, "");
});

test("補做 30 分鐘版：先做 15 分鐘版，之後可補做 30；兩份作品都留著，技能只點亮一次，時間最多算 30", () => {
  const s = newState();
  submit(s, "m03", 15);
  assert.equal(skillDetail(s, "m03").canUpgrade, true);
  assert.equal(selectMyResults(s).milestone.totalMinutes, 15);
  assert.equal(selectStudentHome(s).practice.canUpgrade === undefined, false);
  // 補做：只能做 30 分鐘版，就算要求 15 也會是 30
  J(s, "save-draft", { taskId: "m03", minutes: 15, step: 0, fields: {} });
  assert.equal(s.journey.flows.m03.minutes, 30);
  const sub = J(s, "submit", { taskId: "m03", fields: demo("m03", 30) });
  assert.equal(sub.minutes, 30);
  assert.equal(s.journey.submissions.filter(x => x.taskId === "m03").length, 2);
  assert.equal(new Set(s.journey.submissions.map(x => x.id)).size, 2, "兩份作品 id 不同");
  assert.equal(s.journey.done.filter(id => id === "m03").length, 1, "技能只點亮一次");
  const m = selectMyResults(s).milestone;
  assert.equal(m.totalMinutes, 30, "15＋30 最多算 30"); assert.equal(m.available, 2);
  assert.equal(skillDetail(s, "m03").canUpgrade, false);
  assert.equal(skillDetail(s, "m03").works.length, 2);
  assert.equal(skillDetail(s, "m03").minutes, 30);
  assert.throws(() => J(s, "submit", { taskId: "m03", fields: demo("m03", 30) }), /已經提交/);
  assert.throws(() => J(s, "save-draft", { taskId: "m03", fields: {} }), /已提交/);
  assert.equal(selectMyResults(s).collection.items.find(i => i.id === "observation-plant").owned, true);
});

test("已做 30 分鐘版不能再補 15；15 分鐘版只能補一次 30", () => {
  const s = newState();
  submit(s, "m02", 30);
  assert.equal(skillDetail(s, "m02").canUpgrade, false);
  assert.throws(() => J(s, "save-draft", { taskId: "m02", minutes: 15, fields: {} }), /已提交/);
  const t = newState(); submit(t, "m02", 15); submit(t, "m02", 30);
  assert.throws(() => J(t, "save-draft", { taskId: "m02", minutes: 30, fields: {} }), /已提交/);
  assert.equal(selectMyResults(t).submissions.length, 2);
  assert.equal(selectMyResults(t).impact.workflows, 2);
});

test("培訓成效儀表板：只算學員 01 的真實紀錄，沒有紀錄就是 null，不編數字", () => {
  const z = newState();
  const d0 = selectTrainerDashboard(z);
  assert.equal(d0.total, 6);
  assert.equal(d0.totals.autoPassRate, null, "沒提交時不顯示通過率");
  assert.equal(d0.totals.minutes, 0);
  const s = newState(); J(s, "preset", { name: "submitted" });
  const d = selectTrainerDashboard(s);
  assert.equal(d.totals.lit, 2);
  assert.equal(d.totals.works, 2);
  assert.equal(d.totals.minutes, 60);
  assert.equal(d.totals.upgraded, 2);
  assert.equal(d.totals.pass + d.totals.warn + d.totals.self, d.skills.reduce((a, x) => a + x.pass + x.warn + x.self, 0));
});

test("培訓成效儀表板：前後工時只算學員自填的兩個分鐘都有的作品，節省率照實計算", () => {
  const s = newState(); J(s, "preset", { name: "submitted" });
  const d = selectTrainerDashboard(s);
  const exp = d.work.reduce((a, r) => a + r.before - r.after, 0);
  assert.equal(d.totals.savedMin, exp);
  assert.equal(d.totals.beforeSum, d.work.reduce((a, r) => a + r.before, 0));
  assert.ok(d.work.every(r => r.before > 0 && Number.isFinite(r.after)));
  assert.equal(selectTrainerDashboard(newState()).totals.saveRate, null, "沒有資料不顯示節省率");
});

test("現場寫的 M05（15 分鐘版）載入完整示範後保留，也算進培訓儀表板，不重複計工時", () => {
  const s = newState(); J(s, "role", { role: "student" });
  submit(s, "m05", 15, { before: "100", after: "20" });
  J(s, "preset", { name: "tester" });
  const live = s.journey.submissions.filter(x => x.taskId === "m05");
  assert.equal(live.length, 2, "現場 15 分鐘版＋示範 30 分鐘升級版");
  assert.ok(live.some(x => Number(x.minutes) === 15 && !x.demo && x.fields.before === "100"), "現場作品原樣保留");
  assert.equal(new Set(s.journey.submissions.map(x => x.id)).size, s.journey.submissions.length, "id 不重複");
  assert.equal(s.journey.done.filter(x => x === "m05").length, 1);
  const d = selectTrainerDashboard(s);
  assert.equal(d.totals.minutes, 180, "每個技能最多 30 分鐘，仍是 180");
  const w = d.work.filter(x => x.skillId === TASKS.m05.skillId);
  assert.equal(w.length, 1, "同一技能的工時只算一次");
  assert.equal(w[0].before, 100, "用現場作品的自填工時");
  // 沒有現場作品時行為不變；清除仍會全部清掉
  const t = newState(); J(t, "preset", { name: "tester" });
  assert.equal(t.journey.submissions.filter(x => x.taskId === "m05").length, 1);
  J(s, "preset", { name: "zero" });
  assert.equal(s.journey.submissions.length, 0);
});

test("任何技能現場寫的作品（例如 M02）載入完整示範後都會保留；全收集示範也一樣", () => {
  for (const name of ["tester", "collected"]) {
    const s = newState(); J(s, "role", { role: "student" });
    submit(s, "m02", 15, { before: "60", after: "15" });
    J(s, "preset", { name });
    const m02 = s.journey.submissions.filter(x => x.taskId === "m02");
    assert.equal(m02.length, 2, `${name}：現場 15 分鐘版＋示範 30 分鐘升級版`);
    assert.ok(m02.some(x => Number(x.minutes) === 15 && !x.demo && x.fields.before === "60"));
    assert.equal(new Set(s.journey.submissions.map(x => x.id)).size, s.journey.submissions.length);
    assert.equal(s.journey.submissions.filter(x => x.taskId === "m05").length, 1, "其他技能仍是示範資料");
    const d = selectTrainerDashboard(s);
    assert.equal(d.totals.minutes, 180);
    assert.equal(d.work.find(x => x.skillId === TASKS.m02.skillId).before, 60);
  }
  // 現場寫的是 30 分鐘版：直接取代示範的同一份
  const t = newState(); J(t, "role", { role: "student" });
  submit(t, "m02", 30, { before: "80", after: "30" });
  J(t, "preset", { name: "tester" });
  const m = t.journey.submissions.filter(x => x.taskId === "m02");
  assert.equal(m.length, 1);
  assert.equal(m[0].fields.before, "80");
});
