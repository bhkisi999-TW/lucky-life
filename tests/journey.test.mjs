// 規則測試：node --test tests/
import test from "node:test";
import assert from "node:assert/strict";
import { newState, apply } from "../model.js";
import { selectStudentHome, selectMyResults, selectTrainerOverview, selectTrainerWorks, workDetail, skillDetail, SKILLS, COLLECTIBLES, TASKS } from "../journey.js";

const T0 = Date.parse("2026-12-06T10:00:00Z");
const fields = { audience: "第一次接觸 AI 的朋友", topic: "AI 入門體驗日", draft: "想試試 AI，又怕太難？下週六的體驗日專為新手設計，不用寫程式，一小時完成第一個小作品，現場有人陪你一步一步做。", cta: "點連結報名", alt: "", checked: true };
// 多數規則測試從「前兩個單元已完成」開始；第一次使用（0／3）另有測試
const start2 = () => { const s = newState(); s.journey.done = ["u1", "u2"]; return s; };
const J = (s, type, extra = {}, now = T0) => apply(s, { type: `journey:${type}`, ...extra }, now);

test("2／3 單元起點：尚無資格與收藏", () => {
  const s = start2();
  const home = selectStudentHome(s);
  assert.equal(home.track.doneCount, 2);
  assert.equal(home.track.percent, 67);
  assert.deepEqual(home.track.units.map(u => u.status), ["done", "done", "current"]);
  assert.equal(home.practice.status, "not-started");
  assert.equal(home.eligibility.available, 0);
  assert.equal(home.collection.ownedCount, 0);
  assert.deepEqual(home.skills.map(k => [k.name, k.status]), [["客群分析", "lit"], ["內容企劃", "progress"], ["行銷提案", "unlit"]]);
  assert.deepEqual(home.track.units.map(u => u.title), ["認識目標受眾", "規劃貼文主題與角度", "社群貼文初稿"]);
});

test("草稿保留步驟與欄位，狀態變成進行中", () => {
  const s = start2();
  J(s, "save-draft", { taskId: "post-draft", step: 1, minutes: 15, fields: { audience: "新手", topic: "體驗日" } });
  const p = selectStudentHome(s).practice;
  assert.equal(p.status, "in-progress");
  assert.equal(p.step, 1);
  assert.equal(s.journey.flows["post-draft"].fields.audience, "新手");
  J(s, "save-draft", { taskId: "post-draft", step: 2, fields: { draft: "abc" } });
  assert.equal(s.journey.flows["post-draft"].fields.audience, "新手", "後存的草稿不能洗掉先前欄位");
});

test("提交：驗證欄位、完成第 3 單元、點亮技能、解鎖一次資格", () => {
  const s = start2();
  assert.throws(() => J(s, "submit", { taskId: "post-draft", fields: { ...fields, draft: "太短" } }), /至少 30 字/);
  assert.throws(() => J(s, "submit", { taskId: "post-draft", fields: { ...fields, checked: false } }), /勾選/);
  assert.equal(s.journey.submissions.length, 0, "驗證失敗不能留下資料");
  J(s, "submit", { taskId: "post-draft", fields });
  const home = selectStudentHome(s);
  assert.equal(home.track.doneCount, 3);
  assert.equal(home.practice.status, "submitted");
  assert.deepEqual(home.skills.map(k => [k.name, k.status]), [["客群分析", "lit"], ["內容企劃", "lit"], ["行銷提案", "unlit"]], "提交後內容企劃亮起，行銷提案維持未完成");
  assert.equal(home.eligibility.available, 1);
  assert.equal(selectMyResults(s).submissions.length, 1);
});

test("30 分鐘版必須填第二種開頭", () => {
  const s = start2();
  J(s, "save-draft", { taskId: "post-draft", minutes: 30, step: 0, fields: {} });
  assert.throws(() => J(s, "submit", { taskId: "post-draft", fields }), /第二種開頭/);
  J(s, "submit", { taskId: "post-draft", fields: { ...fields, alt: "第二種開頭：你是不是也覺得 AI 離自己很遠？" } });
  assert.equal(s.journey.submissions[0].minutes, 30);
});

test("重複提交只會留下一份，也不會重複發資格", () => {
  const s = start2();
  J(s, "submit", { taskId: "post-draft", fields });
  assert.throws(() => J(s, "submit", { taskId: "post-draft", fields }), /已經提交/);
  assert.equal(s.journey.submissions.length, 1);
  assert.equal(s.journey.eligibilities.length, 1);
  assert.throws(() => J(s, "save-draft", { taskId: "post-draft", step: 1, fields }), /已提交/);
});

test("抽取：示範固定得到星星燈，同一次資格不能重複抽", () => {
  const s = start2();
  assert.throws(() => J(s, "draw", { id: "ms:content-planning:3" }), /沒有可用/);
  J(s, "submit", { taskId: "post-draft", fields });
  const r = J(s, "draw", { id: "ms:content-planning:3" });
  assert.equal(r.collectibleId, "star-lamp");
  assert.throws(() => J(s, "draw", { id: "ms:content-planning:3" }), /已經抽過/);
  const res = selectMyResults(s);
  assert.equal(res.collection.ownedCount, 1);
  assert.equal(res.eligibility.available, 0);
  assert.deepEqual(res.tree.decorations.map(d => d.collectibleId), ["star-lamp"]);
});

test("抽取結果可重現（同樣資料、同樣結果）", () => {
  const run = () => { const s = start2(); J(s, "submit", { taskId: "post-draft", fields }); return J(s, "draw", { id: "ms:content-planning:3" }).collectibleId; };
  assert.equal(run(), run());
});

test("沒有收藏就不能配備；配備可切換", () => {
  const s = start2();
  assert.throws(() => J(s, "equip", { id: "star-lamp" }), /尚未收藏/);
  J(s, "submit", { taskId: "post-draft", fields });
  J(s, "draw", { id: "ms:content-planning:3" });
  assert.equal(J(s, "equip", { id: "star-lamp" }).equipped, false);
  assert.equal(J(s, "equip", { id: "star-lamp" }).equipped, true);
});

test("三件全配備的示範資料", () => {
  const s = start2();
  J(s, "role", { role: "student" });
  J(s, "preset", { name: "full" });
  const res = selectMyResults(s);
  assert.equal(res.collection.ownedCount, 3);
  assert.ok(res.collection.items.every(i => i.owned && i.equipped));
  assert.equal(res.submissions.length, 3);
  assert.equal(res.eligibility.available, 0);
  assert.ok(res.tree.nodes.every(n => n.lit), "全配備資料三個技能都亮");
  assert.equal(s.journey.role, "student", "載入示範資料不能把身分洗掉");
  J(s, "preset", { name: "two" });
  assert.equal(selectStudentHome(s).track.doneCount, 2);
  assert.throws(() => J(s, "preset", { name: "nope" }), /找不到/);
});

test("培訓端讀到與學員同一筆提交", () => {
  const s = start2();
  assert.equal(selectTrainerWorks(s).works.length, 0);
  J(s, "submit", { taskId: "post-draft", fields });
  const works = selectTrainerWorks(s).works;
  assert.equal(works.length, 1);
  assert.equal(works[0].id, selectMyResults(s).submissions[0].id);
  assert.equal(workDetail(s, works[0].id).fields.draft, fields.draft);
  const ov = selectTrainerOverview(s);
  assert.equal(ov.students[0].doneCount, 3);
  assert.equal(ov.totals.submissions, 1);
});

test("單元未完成時不能提交；身分只接受學員／培訓單位", () => {
  const s = start2();
  s.journey.done = ["u1"];
  assert.throws(() => J(s, "submit", { taskId: "post-draft", fields }), /前面的單元/);
  assert.throws(() => J(s, "role", { role: "admin" }), /請選擇/);
});

test("舊版存檔（沒有 journey 欄位）會補上預設值", async () => {
  const { normalizeJourney } = await import("../journey.js");
  const old = { ledger: [], runs: [], vouchers: [], login: null };
  normalizeJourney(old);
  assert.equal(old.journey.done.length, 0, "第一次使用從 0／3 開始");
});

test("技能與收藏的定案對應", () => {
  assert.deepEqual(Object.values(SKILLS).map(k => [k.name, COLLECTIBLES[k.collectibleId].name]),
    [["客群分析", "觀察盆栽"], ["內容企劃", "星星燈"], ["行銷提案", "藍色披風"]]);
  assert.deepEqual(Object.values(COLLECTIBLES).map(c => c.slot), ["room", "room", "fox"]);
  for (const k of Object.values(SKILLS)) assert.equal(COLLECTIBLES[k.collectibleId].skillId, k.id);
});

test("第一次抽到星星燈：狐狸還沒有披風；全配備後才有披風", () => {
  const s = start2();
  J(s, "submit", { taskId: "post-draft", fields });
  J(s, "draw", { id: "ms:content-planning:3" });
  const deco = selectMyResults(s).tree.decorations;
  assert.deepEqual(deco.map(d => d.collectibleId), ["star-lamp"]);
  assert.ok(!deco.some(d => d.slot === "fox"));
  J(s, "preset", { name: "full" });
  assert.ok(selectMyResults(s).tree.decorations.some(d => d.collectibleId === "blue-cape" && d.equipped));
});

test("成果樹點進技能：作品與收藏對得上", () => {
  const s = start2();
  J(s, "submit", { taskId: "post-draft", fields });
  J(s, "draw", { id: "ms:content-planning:3" });
  const content = skillDetail(s, "content");
  assert.equal(content.works.length, 1);
  assert.equal(content.works[0].title, "社群貼文初稿");
  assert.equal(content.collectible.name, "星星燈");
  assert.equal(content.collectible.owned, true);
  const aud = skillDetail(s, "audience");
  assert.equal(aud.lit, true);
  assert.equal(aud.works.length, 0, "示範資料沒有客群分析的作品");
  assert.equal(aud.collectible.owned, false);
  const prop = skillDetail(s, "proposal");
  assert.equal(prop.lit, false);
  assert.equal(prop.works.length, 0);
  assert.equal(prop.collectible.owned, false);
  assert.equal(skillDetail(s, "proposal").collectible.name, "藍色披風");
  assert.equal(skillDetail(s, "audience").collectible.name, "觀察盆栽");
  assert.equal(skillDetail(s, "nope"), null);
});

test("共同示範案例：學員 01／社群貼文初稿／週末咖啡體驗日，學員端與培訓端同一份", () => {
  const s = start2();
  J(s, "preset", { name: "full" });
  const mine = selectMyResults(s).submissions.find(x => x.title === "社群貼文初稿");
  const theirs = selectTrainerWorks(s).works.find(x => x.title === "社群貼文初稿");
  assert.equal(mine.title, "社群貼文初稿");
  assert.equal(theirs.title, "社群貼文初稿");
  assert.equal(theirs.studentName, "學員 01");
  assert.equal(workDetail(s, mine.id).fields.topic, "週末咖啡體驗日");
  assert.equal(selectStudentHome(s).className, "AI 行銷實戰班");
  assert.equal(selectTrainerOverview(s).className, "AI 行銷實戰班");
});

test("內容企劃：單元 2 完成時進行中，提交後點亮，並從 2／3 走到 3／3", () => {
  const s = start2();
  assert.equal(selectStudentHome(s).track.doneCount, 2);
  assert.equal(selectMyResults(s).tree.nodes.find(n => n.skillId === "content").status, "progress");
  J(s, "submit", { taskId: "post-draft", fields });
  assert.equal(selectStudentHome(s).track.doneCount, 3);
  assert.equal(selectMyResults(s).tree.nodes.find(n => n.skillId === "content").status, "lit");
});

test("第一次使用的學員從 0／3 開始，沒有進度、作品、收藏", () => {
  const s = newState();
  const home = selectStudentHome(s);
  assert.equal(home.track.doneCount, 0);
  assert.deepEqual(home.track.units.map(u => u.status), ["current", "locked", "locked"]);
  assert.equal(home.currentTaskId, "audience-brief");
  assert.deepEqual(home.skills.map(k => k.status), ["unlit", "unlit", "unlit"]);
  assert.equal(home.eligibility.available, 0);
  assert.equal(home.collection.ownedCount, 0);
});

test("0／3 → 3／3：依序提交三個單元，技能依序點亮，第 3 個單元才解鎖抽取", () => {
  const s = newState();
  assert.throws(() => J(s, "save-draft", { taskId: "topic-angle", fields: {} }), /前面的單元/);
  assert.throws(() => J(s, "submit", { taskId: "post-draft", fields }), /前面的單元/);
  const t1 = TASKS["audience-brief"], t2 = TASKS["topic-angle"];
  assert.throws(() => J(s, "submit", { taskId: "audience-brief", fields: { ...t1.demo, channel: "" , checked: true } }), /請選擇/);
  J(s, "submit", { taskId: "audience-brief", fields: { ...t1.demo, checked: true } });
  let home = selectStudentHome(s);
  assert.equal(home.track.doneCount, 1);
  assert.equal(home.currentTaskId, "topic-angle");
  assert.deepEqual(home.skills.map(k => k.status), ["lit", "progress", "unlit"].map((x, i) => i === 1 ? "unlit" : x));
  assert.equal(home.eligibility.available, 0);
  J(s, "submit", { taskId: "topic-angle", fields: { ...t2.demo, checked: true } });
  home = selectStudentHome(s);
  assert.equal(home.track.doneCount, 2);
  assert.deepEqual(home.skills.map(k => k.status), ["lit", "progress", "unlit"]);
  assert.equal(home.eligibility.available, 0, "第 2 個單元完成還不能抽");
  J(s, "submit", { taskId: "post-draft", fields });
  home = selectStudentHome(s);
  assert.equal(home.track.doneCount, 3);
  assert.equal(home.eligibility.available, 1);
  assert.equal(selectTrainerWorks(s).works.length, 3, "培訓端看到三份作品");
});

test("填入示範答案：停在確認頁、不替學員勾選、不提交；30 分鐘版含第二種開頭", () => {
  const s = start2();
  J(s, "save-draft", { taskId: "post-draft", minutes: 30, step: 0, fields: {} });
  J(s, "fill-demo", { taskId: "post-draft" });
  const f = s.journey.flows["post-draft"];
  assert.equal(f.step, 2);
  assert.equal(f.minutes, 30);
  assert.equal(f.fields.checked, false);
  assert.ok(f.fields.alt.length > 0);
  assert.ok([...f.fields.draft].length >= 30 && [...f.fields.draft].length <= 300);
  assert.equal(s.journey.submissions.length, 0);
  assert.throws(() => J(s, "submit", { taskId: "post-draft" }), /勾選/);
  J(s, "submit", { taskId: "post-draft", fields: { checked: true } });
  assert.equal(s.journey.submissions.length, 1);
  const q = start2();
  J(q, "save-draft", { taskId: "post-draft", minutes: 15, fields: {} });
  J(q, "fill-demo", { taskId: "post-draft" });
  assert.equal(q.journey.flows["post-draft"].fields.alt, "", "15 分鐘版不填第二種開頭");
});

test("驗收用示範狀態：zero／two／submitted／full，資格與收藏正確", () => {
  const s = newState();
  J(s, "preset", { name: "submitted" });
  let h = selectStudentHome(s);
  assert.equal(h.track.doneCount, 3);
  assert.equal(h.eligibility.available, 1);
  assert.equal(h.collection.ownedCount, 0);
  assert.equal(s.journey.submissions.length, 3);
  const r = J(s, "draw", { id: "ms:content-planning:3" });
  assert.equal(r.collectibleId, "star-lamp");
  assert.throws(() => J(s, "draw", { id: "ms:content-planning:3" }), /已經抽過/);
  J(s, "preset", { name: "two" });
  assert.equal(selectStudentHome(s).track.doneCount, 2);
  assert.equal(selectStudentHome(s).eligibility.available, 0);
  J(s, "preset", { name: "full" });
  h = selectStudentHome(s);
  assert.equal(h.collection.ownedCount, 3);
  assert.equal(h.eligibility.available, 0);
  J(s, "preset", { name: "zero" });
  assert.equal(selectStudentHome(s).track.doneCount, 0);
  assert.throws(() => J(s, "preset", { name: "nope" }), /找不到/);
});

test("技能詳情的下一步與單元可用狀態一致（0／3：客群分析可開始、內容企劃需先完成前一單元、行銷提案未開放）", () => {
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

test("我的成果：最近作品在前、摘要取自學員回答、三種進度與里程碑狀態", () => {
  const s = newState();
  J(s, "preset", { name: "submitted" });
  const r = selectMyResults(s);
  assert.deepEqual(r.submissions.map(x => x.title), ["社群貼文初稿", "規劃貼文主題與角度", "認識目標受眾"]);
  assert.match(r.submissions[2].summary, /^目標受眾：/);
  assert.match(r.submissions[1].summary, /^主題：.*角度：/);
  assert.deepEqual(r.progress, { units: { done: 3, total: 3 }, skills: { lit: 2, total: 3 }, collection: { owned: 0, total: 3 } });
  assert.equal(r.milestone.available, 1);
  J(s, "draw", { id: "ms:content-planning:3" });
  const r2 = selectMyResults(s);
  assert.equal(r2.milestone.available, 0); assert.equal(r2.milestone.used, 1); assert.equal(r2.progress.collection.owned, 1);
  const z = selectMyResults(newState());
  assert.equal(z.submissions.length, 0); assert.equal(z.milestone.done, 0); assert.equal(z.practice.taskId, "audience-brief");
});
