// 規則測試：node --test tests/journey.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { newState, apply } from "../model.js";
import { selectStudentHome, selectMyResults, selectTrainerOverview, selectTrainerWorks, workDetail, skillDetail, stepsOf, SKILLS, COLLECTIBLES, TASKS } from "../journey.js";

const T0 = Date.parse("2026-12-06T10:00:00Z");
const J = (s, type, extra = {}, now = T0) => apply(s, { type: `journey:${type}`, ...extra }, now);
const demo = (id, minutes, checked = true) => ({ ...Object.fromEntries(TASKS[id].fields.filter(d => !d.when || d.when === minutes).map(d => [d.key, TASKS[id].demo[d.key]])), checked });
const submit = (s, id, minutes) => { J(s, "save-draft", { taskId: id, minutes, step: 0, fields: {} }); return J(s, "submit", { taskId: id, fields: demo(id, minutes) }); };
const ELIG = n => `ms:minutes:${n}`;

test("第一次使用的學員從 0／3 開始，沒有進度、作品、收藏、抽取資格", () => {
  const s = newState();
  const home = selectStudentHome(s);
  assert.equal(home.track.doneCount, 0);
  assert.deepEqual(home.track.units.map(u => u.status), ["current", "locked", "locked"]);
  assert.equal(home.currentTaskId, "audience-brief");
  assert.deepEqual(home.skills.map(k => k.status), ["unlit", "unlit", "unlit"]);
  assert.equal(home.eligibility.available, 0);
  assert.equal(home.collection.ownedCount, 0);
});

test("三個任務都只有 15、30 分鐘兩種版本；30 分鐘版比 15 分鐘版多做一件事", () => {
  for (const t of Object.values(TASKS)) {
    assert.deepEqual(t.minutes, [15, 30], t.id);
    const f15 = t.fields.filter(d => !d.when).length, f30 = t.fields.length;
    assert.ok(f30 > f15, `${t.id} 30 分鐘版要有多的欄位`);
  }
  // 15 分鐘版沒有欄位的步驟會跳過
  assert.equal(stepsOf(TASKS["audience-brief"], 15).length, 2);
  assert.equal(stepsOf(TASKS["audience-brief"], 30).length, 3);
  assert.equal(stepsOf(TASKS["post-draft"], 15).length, 3);
});

test("草稿保留步驟與欄位，狀態變成進行中；步驟不會超出該版本的步數", () => {
  const s = newState();
  J(s, "preset", { name: "two" });
  J(s, "save-draft", { taskId: "post-draft", step: 1, minutes: 15, fields: { audience: "新手", topic: "體驗日" } });
  const p = selectStudentHome(s).practice;
  assert.equal(p.status, "in-progress");
  assert.equal(p.step, 1);
  J(s, "save-draft", { taskId: "post-draft", step: 2, fields: { draft: "abc" } });
  assert.equal(s.journey.flows["post-draft"].fields.audience, "新手", "後存的草稿不能洗掉先前欄位");
  const t = newState();
  J(t, "save-draft", { taskId: "audience-brief", minutes: 15, step: 9, fields: {} });
  assert.equal(t.journey.flows["audience-brief"].step, 1, "15 分鐘版只有 2 步，最後一步是 index 1");
});

test("提交：驗證欄位、15 分鐘版不必填加做欄位、30 分鐘版必須填", () => {
  const s = newState();
  assert.throws(() => J(s, "save-draft", { taskId: "topic-angle", fields: {} }), /前面的單元/);
  assert.throws(() => J(s, "submit", { taskId: "post-draft", fields: demo("post-draft", 30) }), /前面的單元/);
  J(s, "save-draft", { taskId: "audience-brief", minutes: 15, fields: {} });
  assert.throws(() => J(s, "submit", { taskId: "audience-brief", fields: { ...demo("audience-brief", 15), who: "" } }), /請填寫/);
  assert.throws(() => J(s, "submit", { taskId: "audience-brief", fields: demo("audience-brief", 15, false) }), /勾選/);
  assert.equal(s.journey.submissions.length, 0, "驗證失敗不能留下資料");
  J(s, "submit", { taskId: "audience-brief", fields: demo("audience-brief", 15) });
  assert.equal(s.journey.submissions[0].minutes, 15);
  assert.equal(s.journey.submissions[0].fields.channel, "", "15 分鐘版沒有加做欄位");
  const t = newState();
  J(t, "save-draft", { taskId: "audience-brief", minutes: 30, fields: {} });
  assert.throws(() => J(t, "submit", { taskId: "audience-brief", fields: demo("audience-brief", 15) }), /請選擇|請填寫/);
  J(t, "submit", { taskId: "audience-brief", fields: demo("audience-brief", 30) });
  assert.equal(t.journey.submissions[0].minutes, 30);
});

test("練習時間累積：每滿 30 分鐘解鎖 1 次抽取", () => {
  const s = newState();
  submit(s, "audience-brief", 15);
  let m = selectMyResults(s).milestone;
  assert.equal(m.totalMinutes, 15); assert.equal(m.cells, 1); assert.equal(m.available, 0); assert.equal(m.needMinutes, 15);
  submit(s, "topic-angle", 15);
  m = selectMyResults(s).milestone;
  assert.equal(m.totalMinutes, 30); assert.equal(m.available, 1);
  submit(s, "post-draft", 15);
  m = selectMyResults(s).milestone;
  assert.equal(m.totalMinutes, 45); assert.equal(m.available, 1, "45 分鐘仍只有 1 次");
  assert.equal(m.cells, 3); assert.equal(m.needMinutes, 15);
  assert.equal(m.canEarnMore, false, "三個單元都做完了，不會再多");
});

test("三個都做 30 分鐘版：累計 90 分鐘，3 次抽取", () => {
  const s = newState();
  submit(s, "audience-brief", 30);
  assert.equal(selectMyResults(s).milestone.available, 1);
  submit(s, "topic-angle", 30);
  assert.equal(selectMyResults(s).milestone.available, 2);
  submit(s, "post-draft", 30);
  const r = selectMyResults(s);
  assert.equal(r.milestone.totalMinutes, 90); assert.equal(r.milestone.available, 3); assert.equal(r.milestone.cells, 6);
  assert.equal(selectStudentHome(s).track.doneCount, 3);
  assert.equal(selectTrainerWorks(s).works.length, 3, "培訓端看到三份作品");
});

test("重複提交只會留下一份，也不會重複發資格", () => {
  const s = newState();
  submit(s, "audience-brief", 30);
  assert.throws(() => J(s, "submit", { taskId: "audience-brief", fields: demo("audience-brief", 30) }), /已經提交/);
  assert.equal(s.journey.submissions.length, 1);
  assert.equal(s.journey.eligibilities.length, 1);
});

test("抽取：只從還沒拿到的收藏抽；每次資格只能用一次；3 次剛好集齊", () => {
  const s = newState();
  J(s, "preset", { name: "submitted" });
  const got = [];
  for (const n of [1, 2, 3]) {
    const r = J(s, "draw", { id: ELIG(n), roll: [0.9, 0.0, 0.5][n - 1] });
    assert.ok(!got.includes(r.collectibleId), "不會重複");
    got.push(r.collectibleId);
    assert.throws(() => J(s, "draw", { id: ELIG(n) }), /已經抽過/);
  }
  assert.deepEqual([...got].sort(), Object.keys(COLLECTIBLES).sort());
  assert.equal(selectMyResults(s).milestone.available, 0);
  assert.equal(selectMyResults(s).milestone.allOwned, true);
});

test("抽取是等機率隨機：不同的亂數會抽到不同的第一顆", () => {
  const first = roll => { const s = newState(); J(s, "preset", { name: "submitted" }); return J(s, "draw", { id: ELIG(1), roll }).collectibleId; };
  const ids = Object.keys(COLLECTIBLES);
  assert.equal(first(0.0), ids[0]); assert.equal(first(0.34), ids[1]); assert.equal(first(0.99), ids[2]);
  // 第二顆從剩下兩件裡各 1/2
  const s = newState(); J(s, "preset", { name: "submitted" });
  const a = J(s, "draw", { id: ELIG(1), roll: 0 }).collectibleId;
  const rest = ids.filter(x => x !== a);
  const t = newState(); J(t, "preset", { name: "submitted" }); J(t, "draw", { id: ELIG(1), roll: 0 });
  assert.equal(J(t, "draw", { id: ELIG(2), roll: 0.7 }).collectibleId, rest[1]);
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
  const s = newState(); J(s, "preset", { name: "full" });
  const d = skillDetail(s, "audience");
  assert.equal(d.collectible, undefined);
  assert.deepEqual(selectStudentHome(s).skills.map(k => k.status), ["lit", "lit", "lit"]);
});

test("驗收用示範狀態：zero／one／two／submitted／full", () => {
  const s = newState();
  J(s, "role", { role: "student" });
  J(s, "preset", { name: "one" });
  let r = selectMyResults(s);
  assert.equal(r.milestone.totalMinutes, 15); assert.equal(r.milestone.cells, 1); assert.equal(selectStudentHome(s).track.doneCount, 1);
  J(s, "preset", { name: "two" });
  r = selectMyResults(s);
  assert.equal(r.milestone.totalMinutes, 45); assert.equal(r.milestone.available, 1); assert.equal(selectStudentHome(s).track.doneCount, 2);
  J(s, "preset", { name: "submitted" });
  r = selectMyResults(s);
  assert.equal(r.milestone.available, 3); assert.equal(r.collection.ownedCount, 0); assert.equal(r.submissions.length, 3);
  J(s, "preset", { name: "full" });
  r = selectMyResults(s);
  assert.equal(r.collection.ownedCount, 3); assert.ok(r.collection.items.every(i => i.owned && i.equipped));
  assert.equal(r.milestone.available, 0); assert.ok(r.tree.nodes.every(n => n.lit));
  assert.equal(s.journey.role, "student", "載入示範資料不能把身分洗掉");
  J(s, "preset", { name: "zero" });
  assert.equal(selectStudentHome(s).track.doneCount, 0);
  assert.throws(() => J(s, "preset", { name: "nope" }), /找不到/);
});

test("填入示範答案：停在確認頁、不替學員勾選、不提交；30 分鐘版含加做欄位", () => {
  const s = newState(); J(s, "preset", { name: "two" });
  J(s, "save-draft", { taskId: "post-draft", minutes: 30, step: 0, fields: {} });
  J(s, "fill-demo", { taskId: "post-draft" });
  const f = s.journey.flows["post-draft"];
  assert.equal(f.step, 2); assert.equal(f.minutes, 30); assert.equal(f.fields.checked, false);
  assert.ok(f.fields.alt.length > 0);
  assert.ok([...f.fields.draft].length >= 30 && [...f.fields.draft].length <= 300);
  assert.throws(() => J(s, "submit", { taskId: "post-draft" }), /勾選/);
  J(s, "submit", { taskId: "post-draft", fields: { checked: true } });
  assert.equal(s.journey.submissions.length, 3);
  const q = newState(); J(q, "save-draft", { taskId: "audience-brief", minutes: 15, fields: {} }); J(q, "fill-demo", { taskId: "audience-brief" });
  assert.equal(q.journey.flows["audience-brief"].fields.channel, "", "15 分鐘版不填加做欄位");
  assert.equal(q.journey.flows["audience-brief"].step, 1);
});

test("技能詳情的下一步與單元可用狀態一致", () => {
  const s = newState();
  assert.deepEqual(skillDetail(s, "audience").next, { state: "start", unitTitle: "認識目標受眾", taskId: "audience-brief" });
  const c = skillDetail(s, "content").next;
  assert.equal(c.state, "locked"); assert.equal(c.needs, "認識目標受眾");
  assert.equal(skillDetail(s, "proposal").next.state, "closed");
  J(s, "save-draft", { taskId: "audience-brief", step: 1, fields: { who: "x" } });
  assert.equal(skillDetail(s, "audience").next.state, "continue");
  J(s, "preset", { name: "two" });
  assert.equal(skillDetail(s, "audience").next.state, "done");
  assert.equal(skillDetail(s, "content").next.taskId, "post-draft");
});

test("我的成果：最近作品在前、摘要取自學員回答、三種進度、扭蛋三組", () => {
  const s = newState(); J(s, "preset", { name: "submitted" });
  const r = selectMyResults(s);
  assert.deepEqual(r.submissions.map(x => x.title), ["社群貼文初稿", "規劃貼文主題與角度", "認識目標受眾"]);
  assert.match(r.submissions[2].summary, /^目標受眾：/);
  assert.match(r.submissions[1].summary, /^主題：.*角度：/);
  assert.deepEqual(r.progress, { units: { done: 3, total: 3 }, skills: { lit: 2, total: 3 }, collection: { owned: 0, total: 3 } });
  assert.deepEqual(r.milestone.slots.map(x => [x.state, x.cells]), [["ready", 2], ["ready", 2], ["ready", 2]]);
  J(s, "draw", { id: ELIG(1), roll: 0 });
  const r2 = selectMyResults(s);
  assert.deepEqual(r2.milestone.slots.map(x => x.state), ["drawn", "ready", "ready"]);
  assert.ok(r2.milestone.slots[0].collectibleName);
  assert.equal(r2.milestone.available, 2); assert.equal(r2.progress.collection.owned, 1);
  const z = selectMyResults(newState());
  assert.equal(z.submissions.length, 0); assert.equal(z.milestone.totalMinutes, 0); assert.equal(z.practice.taskId, "audience-brief");
  assert.deepEqual(z.milestone.slots.map(x => x.state), ["locked", "locked", "locked"]);
});

test("培訓端讀到與學員同一筆提交，案例是學員 01／社群貼文初稿／週末咖啡體驗日", () => {
  const s = newState(); J(s, "preset", { name: "full" });
  const mine = selectMyResults(s).submissions.find(x => x.title === "社群貼文初稿");
  const theirs = selectTrainerWorks(s).works.find(x => x.title === "社群貼文初稿");
  assert.equal(theirs.studentName, "學員 01");
  assert.equal(workDetail(s, mine.id).fields.topic, "週末咖啡體驗日");
  assert.equal(selectStudentHome(s).className, "AI 行銷實戰班");
  assert.equal(selectTrainerOverview(s).className, "AI 行銷實戰班");
});

test("身分只接受學員／培訓單位；舊版存檔會補上預設值", async () => {
  const s = newState();
  assert.throws(() => J(s, "role", { role: "admin" }), /請選擇/);
  const { normalizeJourney } = await import("../journey.js");
  const old = { ledger: [], runs: [], vouchers: [], login: null };
  normalizeJourney(old);
  assert.equal(old.journey.done.length, 0);
  assert.equal(old.journey.nextPrize, null);
});
