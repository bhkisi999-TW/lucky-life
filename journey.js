// 學習旅程：資料、規則與 view-model（純邏輯，不碰畫面，可在 node 直接測試）
// 負責人：共用（整合窗）。另一窗的頁面只讀 selectStudentHome / selectMyResults 的輸出。
// 任務內容來自 data/training-tasks.js（培訓單位的訓練任務試算表快照）；收藏名稱仍是示範用。
import { SKILL_ROWS, TASK_DATA, WB_STEPS, WB_OPTIONS } from "./data/training-tasks.js";
import { skillCardOf } from "./skill-card.js";
export { WB_OPTIONS };
import { evaluateChecklist } from "./checks.js";

export const STUDENT = { id: "student-01", name: "學員 01" };
export const CLASS_NAME = "AI 行銷實戰班"; // Demo 班級名稱

// 六個技能各是一個單元，學員自己選要練哪一個（不用依序）；open＝這一輪有開放練習。
// 每個技能做一次，可選 15 或 30 分鐘版；提交後技能點亮。
export const TRACK = {
  id: "training-tasks",
  title: "訓練任務",
  units: SKILL_ROWS.map(s => ({ id: s.id, title: s.name, skillId: s.id, minutes: [15, 30], taskId: s.id, open: Boolean(TASK_DATA[s.id]?.open) })),
};

// 排列順序即成果樹的顯示順序。技能與收藏沒有對應關係：收藏只由里程碑扭蛋隨機取得。
export const SKILLS = Object.fromEntries(SKILL_ROWS.map(s => [s.id, { id: s.id, name: s.name, code: s.code }]));

// slot：room＝擺放在小屋；fox＝狐狸穿戴；rug＝地毯；bg＝特殊背景
// source：draw＝練習時間累積後抽取；unlock＝完成指定數量的技能時直接解鎖（unlock.skills）
// art：false＝圖片還在美術窗口製作，畫面先顯示「圖片製作中」，不放進小屋
export const COLLECTIBLES = Object.fromEntries([
  ["observation-plant", "觀察盆栽", "room", { source: "unlock", unlock: { skills: 1 }, art: true }],
  ["star-lamp", "星星燈", "room", { source: "draw", art: true }],
  ["sand-hourglass", "暖砂沙漏", "room", { source: "draw" }],
  ["forest-star-mug", "森林星光陶杯", "room", { source: "draw" }],
  ["star-notebook", "星紋手帳", "room", { source: "draw" }],
  ["star-compass", "星途羅盤", "room", { source: "draw" }],
  ["starnight-lamp", "星夜月燈", "room", { source: "draw" }],
  ["moonboat-lamp", "月舟燈", "room", { source: "draw" }],
  ["blue-cape", "藍色披風", "fox", { source: "draw", art: true }],
  ["forest-beret", "森林青綠貝雷帽", "fox", { source: "draw" }],
  ["wine-beret", "酒紅貝雷帽", "fox", { source: "draw" }],
  ["orange-scarf", "暖橘圍巾", "fox", { source: "draw" }],
  ["traveler-pack", "旅人小背包", "fox", { source: "draw" }],
  ["rug-purple", "紫色地毯", "rug", { source: "unlock", unlock: { skills: 2 } }],
  ["rug-navy", "深藍色地毯", "rug", { source: "unlock", unlock: { skills: 4 } }],
  ["bg-starnight-house", "星夜小屋", "bg", { source: "unlock", unlock: { skills: 6 } }],
].map(([id, name, slot, o]) => [id, { id, name, slot, art: true, ...o }]));
// 同一組的收藏一次只能使用一件（狐狸身上只有一套「身體配件」、一頂帽子；地毯只鋪一張）
export const EQUIP_GROUPS = [["blue-cape", "orange-scarf", "traveler-pack"], ["forest-beret", "wine-beret"], ["rug-purple", "rug-navy"]];
// 使用某件收藏時，把同一組的其他件收起來
const equipExclusive = (j, id) => { const g = EQUIP_GROUPS.find(x => x.includes(id)); if (g) for (const o of j.collection) if (o.id !== id && g.includes(o.id)) o.equipped = false; };
export const SLOT_NAMES = { room: "小屋擺設", fox: "狐狸穿戴", rug: "地毯", bg: "特殊背景" };

// 扭蛋規則：練習時間累積，每滿 15 分鐘解鎖 1 次抽取；每個技能最多算 30 分鐘，六個技能最多 180 分鐘＝12 次抽取。
// 抽取池是 12 件（擺飾 7、穿戴 5），每次從「還沒拿到」的裡面等機率隨機抽；
// 另外 4 件（觀察盆栽、兩張地毯、星夜小屋）不用抽，完成第 1、2、4、6 個技能時直接解鎖。
// 成果發表展示：第一次抽扭蛋固定抽到的收藏
export const FIRST_DRAW_PRIZE = "blue-cape";
export const GACHA = { cellMinutes: 15, drawMinutes: 15, cells: 12, draws: 12, perSkillMax: 30 };

const CLIENT = "練習用模擬資料";

// 把資料檔轉成任務：欄位定義 key、label、kind（text／area／choice）、step、min／max（字數）、limit、when（只在該分鐘版出現）
export const TASKS = Object.fromEntries(Object.entries(TASK_DATA).filter(([, d]) => d.open).map(([id, d]) => [id, {
  id, trackId: TRACK.id, unitId: id, title: d.title, skillId: d.skillId, minutes: [15, 30], open: true,
  steps: d.steps, fields: d.fields, demo: d.demo, demo30: d.demo30 ?? {}, versions: d.versions, materials: d.materials, brandNote: d.brandNote ?? "", sources: d.sources, sourceNote: d.sourceNote, flow: d.flow,
  scenario: { client: CLIENT, background: d.workContext },
  summary: d.summary,
}]));
// 示範答案：各版本共用 demo，30 分鐘版另有差異時用 demo30 覆蓋
export const demoOf = (task, minutes) => ({ ...task.demo, ...(minutes === 30 ? task.demo30 : {}) });
export const versionOf = (task, minutes) => task.versions[minutes] ?? task.versions[task.minutes[0]];
export const unitOfTask = task => TRACK.units.find(u => u.id === task.unitId);
// 這個版本實際會走的步驟：沒有欄位要填的步驟會跳過；最後一步一定是核對並提交
// 這個版本是不是用「AI 實戰工作台」（固定四步）；是的話走 workbench 頁，不是的話走舊的填答流程頁
export const hasWorkbench = (task, minutes) => Boolean(versionOf(task, minutes).workbench);
export const entryOf = (taskId, minutes) => { const t = TASKS[taskId]; return t && hasWorkbench(t, minutes ?? t.minutes[0]) ? "workbench" : "flow"; };
export const stepsOf = (task, minutes) => hasWorkbench(task, minutes) ? WB_STEPS : task.steps.filter((st, i) => i === task.steps.length - 1 || task.fields.some(d => d.step === i && (!d.when || d.when === minutes)));
// 驗收清單的檢查結果（依目前答案）
export const checklistOf = (task, minutes, fields) => evaluateChecklist(versionOf(task, minutes).checklist, fields);

export const ROSTER = [
  { id: STUDENT.id, name: STUDENT.name, live: true },
  { id: "student-02", name: "學員 02", live: false, doneCount: 2 },
  { id: "student-03", name: "學員 03", live: false, doneCount: 1 },
  { id: "student-04", name: "學員 04", live: false, doneCount: 0 },
];

// ---------------------------------------------------------------- 狀態
export function newJourney() {
  return {
    role: null,
    done: [],                    // 第一次使用的學員：0／6，已完成的技能（單元）
    cards: {},                   // taskId → AI Skill 卡的選填「個人化調整」{ fields:{tweak}, savedAt }；卡片本身由提交內容自動產生
    flows: {},                   // taskId → { step, minutes, fields, updatedAt }
    submissions: [],
    eligibilities: [],           // { id, milestoneId, unlockedAt, usedAt, resultId }
    collection: [],              // { id, at, equipped }
    nextPrize: null,             // 驗收工具：指定下一顆（正常使用永遠是 null＝隨機）
  };
}

export function normalizeJourney(state) {
  const base = newJourney();
  const j = state.journey && typeof state.journey === "object" ? state.journey : {};
  state.journey = { ...base, ...j };
  // 舊版示範存檔（三個舊任務）和現在的訓練任務對不上：整份重來，只保留身分
  const known = id => Boolean(TASKS[id]);
  if (state.journey.submissions.some(x => !known(x.taskId)) || Object.keys(state.journey.flows).some(id => !known(id)) || state.journey.done.some(id => !TRACK.units.some(u => u.id === id))) {
    state.journey = { ...newJourney(), role: state.journey.role ?? null };
  }
  return state.journey;
}

const text = (value, max) => String(value ?? "").trim().slice(0, max);
// 依練習的欄位定義整理輸入；沒定義的欄位一律丟掉
const clean = (task, fields = {}) => {
  const out = {};
  for (const def of task.fields) out[def.key] = text(fields[def.key], def.max);
  out.checked = fields.checked === true || fields.checked === "on" || fields.checked === "1";
  return out;
};
const visible = (def, minutes) => !def.when || def.when === minutes;
// 技能互相獨立、可自選；沒開放的技能（open: false）不能練習
const unlocked = (j, task) => Boolean(task?.open);
const NOT_OPEN = "這個技能的練習這一輪還沒開放。";

function seeded(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function validateSubmission(task, flow) {
  const f = clean(task, flow.fields);
  for (const def of task.fields) {
    if (!visible(def, flow.minutes)) { f[def.key] = ""; continue; }
    const v = f[def.key], n = [...v].length, name = def.label.replace(/（.*?）/g, "").replace(/[？?]$/, "");
    if (!v) throw new Error(def.kind === "choice" ? `請選擇「${name}」。` : `請填寫「${name}」。`);
    if (def.kind === "choice" && !def.options.includes(v)) throw new Error(`請從選項中選擇「${name}」。`);
    if (def.min && n < def.min) throw new Error(`「${name}」至少 ${def.min} 字。`);
    if (n > (def.limit ?? def.max)) throw new Error(`「${name}」最多 ${def.limit ?? def.max} 字。`);
  }
  if (!f.checked) throw new Error("請先勾選確認事項再提交。");
  return f;
}

// 每個技能最多算 30 分鐘（之後可補做另一個分鐘版，補到 30 就封頂）
export const minutesOf = j => {
  const per = {};
  for (const x of j.submissions) per[x.skillId] = (per[x.skillId] || 0) + (Number(x.minutes) || 0);
  return Object.values(per).reduce((sum, m) => sum + Math.min(m, GACHA.perSkillMax), 0);
};

// 同一技能的作品：先做 15 分鐘版，之後可以補做 30 分鐘版（進階）；兩份作品都保留，技能只點亮一次
export const subsOf = (j, taskId) => j.submissions.filter(s => s.taskId === taskId);
export const canUpgrade = (j, taskId) => { const subs = subsOf(j, taskId); return subs.length > 0 && !subs.some(s => Number(s.minutes) === 30); };
// 這個練習還能不能提交：還沒做過、或只做過 15 分鐘版（只能補 30 分鐘版）；回傳可用的分鐘版或 null
const openMinutes = (j, task) => { const subs = subsOf(j, task.id); return !subs.length ? null : canUpgrade(j, task.id) ? 30 : false; };

// 累積每滿 15 分鐘解鎖 1 次抽取；資格 id 固定（ms:minutes:1…12），重複呼叫不會多發。
// 同時依「已完成技能數」把固定解鎖的收藏放進收藏（不用抽）。
function unlockMilestones(j, now) {
  const earned = Math.min(Math.floor(minutesOf(j) / GACHA.drawMinutes), GACHA.draws);
  for (let n = 1; n <= earned; n++) {
    const id = `ms:minutes:${n}`;
    if (!j.eligibilities.some(e => e.id === id)) {
      j.eligibilities.push({ id, milestoneId: id, label: `累計 ${n * GACHA.drawMinutes} 分鐘`, unlockedAt: now, usedAt: null, resultId: null });
    }
  }
  for (const c of Object.values(COLLECTIBLES)) {
    if (c.source === "unlock" && j.done.length >= c.unlock.skills && !j.collection.some(o => o.id === c.id)) { j.collection.push({ id: c.id, at: now, equipped: true }); equipExclusive(j, c.id); }
  }
}

// 驗收用示範狀態（這一輪開放 M04、M05 兩個技能）：
// zero＝第一次使用（0／6）；one＝M04 做 15 分鐘版（累計 15 分鐘）；
// two＝M04 做 30 分鐘版（累計 30 分鐘，可抽 2 次），接著自己做 M05；
// submitted＝M04、M05 都做 30 分鐘版（累計 60 分鐘，4 次抽取都還沒抽，已解鎖 2 件固定收藏）；full＝16 件收藏全配備
export const PRESETS = ["zero", "one", "two", "submitted", "full", "tester", "collected"];
function seed(j, now, plan) {
  plan.forEach(([unitId, minutes], i) => {
    const task = TASKS[unitId];
    const fields = Object.fromEntries(task.fields.filter(d => visible(d, minutes)).map(d => [d.key, demoOf(task, minutes)[d.key]]));
    j.submissions.push(makeSubmission(task, clean(task, { ...fields, checked: true }), minutes, now - (plan.length - i + 1) * 3600e3, { demo: true }));
    j.done.push(unitId);
  });
  unlockMilestones(j, now - 1800e3);
}
function preset(j, name, now) {
  if (!PRESETS.includes(name)) throw new Error("找不到這份示範資料。");
  const role = j.role;
  // Demo 現場先寫的作品（任何技能、非示範資料）：載入完整示範時保留，讓它也算進培訓單位的數字
  const keepLive = ["submitted", "full", "tester", "collected"].includes(name);
  const live = keepLive ? j.submissions.filter(x => !x.demo) : [];
  Object.assign(j, newJourney(), { role });
  if (name === "one") seed(j, now, [["m04", 15]]);
  if (name === "two") seed(j, now, [["m04", 30]]);
  if (name === "submitted" || name === "full") seed(j, now, [["m04", 30], ["m05", 30]]);
  // 預期成果（完全品）：六個技能都做了 30 分鐘版＝180 分鐘，12 次抽取都還沒抽，4 件固定解鎖已拿到
  if (name === "tester" || name === "collected") seed(j, now, ["m01", "m02", "m03", "m04", "m05", "m06"].map(id => [id, 30]));
  // 全收集示範：六個技能 180 分鐘，12 次抽取都已抽完，16 件收藏全部到手
  if (name === "full" || name === "collected") {
    // 這一輪的練習最多 60 分鐘，為了驗收收藏，補足示範資格到 12 次，抽取池全抽完，並加上固定解鎖的收藏
    const drawIds = Object.values(COLLECTIBLES).filter(c => c.source === "draw").map(c => c.id);
    for (let n = j.eligibilities.length + 1; n <= GACHA.draws; n++) {
      j.eligibilities.push({ id: `ms:minutes:${n}`, milestoneId: `ms:minutes:${n}`, label: "驗收示範資格", unlockedAt: now - 1800e3, usedAt: null, resultId: null });
    }
    j.eligibilities.forEach((e, i) => { e.usedAt = now - 1800e3 + i; e.resultId = drawIds[i]; });
    j.collection = Object.keys(COLLECTIBLES).map(id => ({ id, at: now - 1800e3, equipped: !EQUIP_GROUPS.some(g => g.includes(id) && g[0] !== id) }));
  }
  if (live.length) {
    // 現場作品放回去；示範的同技能同分鐘版本讓位，不同分鐘版本則當作「升級」另存
    const same = (x, y) => x.taskId === y.taskId && Number(x.minutes) === Number(y.minutes);
    const liveTasks = new Set(live.map(x => x.taskId));
    j.submissions = j.submissions.filter(x => !live.some(l => same(l, x)));
    for (const x of j.submissions) if (liveTasks.has(x.taskId) && Number(x.minutes) === 30 && !x.id.endsWith(":30")) x.id += ":30";
    j.submissions.push(...live);
    for (const id of liveTasks) if (!j.done.includes(id)) j.done.push(id);
  }
  j.done = [...new Set(j.done)];
}

function makeSubmission(task, fields, minutes, now, opts = {}) {
  return {
    id: `sub:${STUDENT.id}:${task.id}${minutes === 30 && opts.upgrade ? ":30" : ""}`,
    studentId: STUDENT.id,
    taskId: task.id,
    trackId: TRACK.id,
    unitId: task.unitId,
    skillId: task.skillId,
    code: versionOf(task, minutes).code,
    title: versionOf(task, minutes).title,
    minutes,
    fields,
    checks: checklistOf(task, minutes, fields).map(c => ({ text: c.text, status: c.status, problems: c.problems })),
    submittedAt: now,
    ...(opts.demo ? { demo: true } : {}),
  };
}

export function applyJourney(state, input, now = Date.now()) {
  const j = normalizeJourney(state);
  switch (input.type) {
    case "journey:role": {
      if (!["student", "trainer"].includes(input.role)) throw new Error("請選擇學員或培訓單位。");
      j.role = input.role;
      return j.role;
    }
    case "journey:preset": {
      preset(j, input.name, now);
      return input.name;
    }
    case "journey:save-draft": {
      const task = TASKS[input.taskId];
      if (!task) throw new Error("找不到這個練習。");
      const only = openMinutes(j, task);
      if (only === false) throw new Error("這份練習已提交，不能再改草稿。");
      if (!unlocked(j, task)) throw new Error(NOT_OPEN);
      const prev = j.flows[task.id] ?? {};
      const minutes = only ?? (task.minutes.includes(Number(input.minutes)) ? Number(input.minutes) : prev.minutes ?? task.minutes[0]);
      // 換成另一個分鐘版：兩個版本的題目與答案不同，所以不沿用上一版的進度與答案；
      // 上一版的草稿另外收起來（drafts），切回去時原樣恢復
      const switched = prev.minutes != null && prev.minutes !== minutes;
      const drafts = { ...prev.drafts };
      if (switched) drafts[prev.minutes] = { step: prev.step, fields: prev.fields };
      const base = switched ? drafts[minutes] ?? { step: 0, fields: {} } : prev;
      if (switched) delete drafts[minutes];
      const step = Math.min(Math.max(Number(input.step ?? base.step ?? 0) | 0, 0), stepsOf(task, minutes).length - 1);
      j.flows[task.id] = { step, minutes, fields: clean(task, { ...base.fields, ...input.fields }), drafts, updatedAt: now };
      return j.flows[task.id];
    }
    case "journey:fill-demo": {
      // 驗收用：把示範答案寫進草稿並停在「檢查並提交」；不替學員提交，也不勾選確認
      const task = TASKS[input.taskId];
      if (!task) throw new Error("找不到這個練習。");
      const only = openMinutes(j, task);
      if (only === false) throw new Error("這份練習已提交，不能再填入。");
      if (!unlocked(j, task)) throw new Error(NOT_OPEN);
      const prev = j.flows[task.id] ?? {};
      const minutes = only ?? (task.minutes.includes(Number(input.minutes)) ? Number(input.minutes) : prev.minutes ?? task.minutes[0]);
      const fields = Object.fromEntries(task.fields.filter(d => visible(d, minutes)).map(d => [d.key, demoOf(task, minutes)[d.key]]));
      j.flows[task.id] = { step: stepsOf(task, minutes).length - 1, minutes, fields: clean(task, fields), updatedAt: now };
      return j.flows[task.id];
    }
    case "journey:submit": {
      const task = TASKS[input.taskId];
      if (!task) throw new Error("找不到這個練習。");
      const only = openMinutes(j, task);
      if (only === false) throw new Error("這份練習已經提交過了。");
      if (!unlocked(j, task)) throw new Error(NOT_OPEN);
      const prev = j.flows[task.id] ?? { minutes: only ?? task.minutes[0], fields: {} };
      const flow = { ...prev, minutes: only ?? (task.minutes.includes(Number(input.minutes)) ? Number(input.minutes) : prev.minutes), fields: { ...prev.fields, ...input.fields } };
      const fields = validateSubmission(task, flow);
      const sub = makeSubmission(task, fields, flow.minutes, now, { upgrade: only === 30 });
      j.submissions.push(sub);
      if (!j.done.includes(task.unitId)) j.done.push(task.unitId);
      delete j.flows[task.id];
      unlockMilestones(j, now);
      return sub;
    }
    case "journey:save-tweak": {
      const sub = j.submissions.find(s => s.taskId === input.taskId);
      if (!sub) throw new Error("請先提交這份練習，才有 AI Skill 卡。");
      const tweak = text(input.tweak, 200);
      if (tweak) j.cards[sub.taskId] = { fields: { tweak }, savedAt: now }; else delete j.cards[sub.taskId];
      return j.cards[sub.taskId] ?? null;
    }
    case "journey:draw": {
      const e = j.eligibilities.find(item => item.id === input.id);
      if (!e) throw new Error("目前沒有可用的抽取資格。");
      if (e.usedAt) throw new Error("這次資格已經抽過了。");
      // 只從還沒拿到的收藏裡抽，等機率；驗收工具可以指定下一顆（用過就清掉）
      const pool = Object.values(COLLECTIBLES).filter(c => c.source === "draw" && !j.collection.some(o => o.id === c.id)).map(c => c.id);
      if (!pool.length) throw new Error("可抽取的收藏已全部集齊。");
      const roll = Number.isFinite(input.roll) && input.roll >= 0 && input.roll < 1 ? input.roll : seeded(`${STUDENT.id}:${e.id}`)();
      // 成果發表展示規則：整場第一次抽（還沒有任何已使用的抽取資格）一定是藍色披風，之後的抽取照原本等機率隨機
      const firstDraw = !j.eligibilities.some(x => x.usedAt) && pool.includes(FIRST_DRAW_PRIZE);
      const result = pool.includes(j.nextPrize) ? j.nextPrize : firstDraw ? FIRST_DRAW_PRIZE : pool[Math.floor(roll * pool.length)];
      j.nextPrize = null;
      e.usedAt = now;
      e.resultId = result;
      j.collection.push({ id: result, at: now, equipped: true });
      equipExclusive(j, result);
      return { eligibilityId: e.id, collectibleId: result };
    }
    case "journey:next-prize": {
      // 驗收工具：指定下一顆抽到什麼（null＝回到隨機）
      if (input.id != null && !COLLECTIBLES[input.id]) throw new Error("找不到這件收藏。");
      j.nextPrize = input.id ?? null;
      return j.nextPrize;
    }
    case "journey:equip": {
      const item = j.collection.find(c => c.id === input.id);
      if (!item) throw new Error("尚未收藏這件物品。");
      item.equipped = !item.equipped;
      if (item.equipped) equipExclusive(j, item.id);
      return item;
    }
    default:
      throw new Error("找不到此操作。");
  }
}

// ---------------------------------------------------------------- view-model
const iso = t => new Date(t).toISOString();
// done＝已完成；current＝可以練習；locked＝這一輪還沒開放
const unitStatus = (j, unit) => j.done.includes(unit.id) ? "done" : unit.open ? "current" : "locked";

function skillsOf(j) {
  return Object.values(SKILLS).map(k => {
    const unit = TRACK.units.find(u => u.skillId === k.id);
    const sub = [...j.submissions.filter(x => x.skillId === k.id)].sort((a, b) => b.minutes - a.minutes)[0];
    const lit = j.done.includes(unit.id);
    const status = lit ? "lit" : !unit.open ? "soon" : j.flows[unit.taskId] ? "progress" : "unlit";
    return { id: k.id, name: k.name, code: k.code, lit, status, minutes: sub?.minutes ?? null, canUpgrade: Boolean(unit.taskId && canUpgrade(j, unit.taskId)), unitTitles: [unit.title] };
  });
}

function collectionOf(j) {
  const items = Object.values(COLLECTIBLES).map(c => {
    const own = j.collection.find(o => o.id === c.id);
    return { id: c.id, name: c.name, slot: c.slot, source: c.source, unlockSkills: c.unlock?.skills ?? 0, art: c.art, owned: Boolean(own), equipped: Boolean(own?.equipped) };
  });
  return { ownedCount: items.filter(i => i.owned).length, total: items.length, items };
}

function eligibilityOf(j) {
  const items = j.eligibilities.map(e => ({ id: e.id, label: e.label ?? "里程碑扭蛋", used: Boolean(e.usedAt) }));
  return { available: items.filter(i => !i.used).length, items };
}

// 作品卡的短摘要：優先取自學員自己的回答
const SUMMARY = Object.fromEntries(Object.values(TASKS).map(t => [t.id, f => f && t.summary?.(f)]));
const summaryOf = s => String(SUMMARY[s.taskId]?.(s.fields ?? {}) ?? "").trim();

const briefSub = (s, withSummary = false) => ({
  id: s.id, taskId: s.taskId, code: s.code, title: s.title, trackTitle: TRACK.title, skillId: s.skillId, skillName: SKILLS[s.skillId].name, minutes: s.minutes, submittedAt: iso(s.submittedAt),
  ...(withSummary ? { summary: summaryOf(s) } : {}),
});

// 目前建議的練習：有草稿的優先，其次是第一個開放又還沒完成的技能；都完成就停在最後一個開放的
export function currentTaskId(j) {
  const open = TRACK.units.filter(u => u.open);
  const unit = open.find(u => j.flows[u.taskId] && !j.done.includes(u.id)) ?? open.find(u => !j.done.includes(u.id)) ?? open.at(-1);
  return unit.taskId;
}

export function practiceOf(j, taskId = currentTaskId(j)) {
  const task = TASKS[taskId];
  const submitted = j.submissions.some(s => s.taskId === taskId);
  const flow = j.flows[taskId];
  const upgradable = canUpgrade(j, taskId);
  const ready = unlocked(j, task);
  const filled = flow && (flow.step > 0 || Object.values(flow.fields).some(v => v && v !== false));
  return {
    taskId, title: task.title, minutes: task.minutes, code: SKILLS[task.skillId].code,
    status: filled ? "in-progress" : submitted ? "submitted" : "not-started",
    canUpgrade: upgradable,
    available: ready,
    step: submitted && !filled ? stepsOf(task, flow?.minutes ?? task.minutes[0]).length : flow?.step ?? 0,
    totalSteps: stepsOf(task, flow?.minutes ?? task.minutes[0]).length,
    hasDraft: Boolean(filled),
    versions: task.minutes.map(m => ({ minutes: m, brief: versionOf(task, m).brief, deliverable: versionOf(task, m).deliverable })),
  };
}

export function selectStudentHome(state) {
  const j = normalizeJourney(state);
  const units = TRACK.units.map(u => ({ id: u.id, taskId: u.taskId, title: u.title, status: unitStatus(j, u), draft: Boolean(j.flows[u.taskId]) }));
  const doneCount = j.done.length;
  return {
    student: { ...STUDENT },
    className: CLASS_NAME,
    track: { id: TRACK.id, title: TRACK.title, doneCount, total: TRACK.units.length, percent: Math.round(doneCount / TRACK.units.length * 100), units },
    practice: practiceOf(j),
    currentTaskId: currentTaskId(j),
    skills: skillsOf(j).map(({ unitTitles, ...k }) => k),
    eligibility: eligibilityOf(j),
    collection: (({ ownedCount, total }) => ({ ownedCount, total }))(collectionOf(j)),
    submissions: j.submissions.map(s => briefSub(s)),
  };
}

// 「AI 導入前後」：只用學員自己填的「原本需要」與「AI 協作後預估」分鐘；兩個都有填的作品才計入
function impactOf(j) {
  const rows = j.submissions.map(s => ({ before: Number(s.fields?.before), after: Number(s.fields?.after) })).filter(r => r.before > 0 && r.after >= 0 && Number.isFinite(r.after));
  const n = rows.length;
  const sum = k => rows.reduce((t, r) => t + r[k], 0);
  return { workflows: j.submissions.length, counted: n, savedMinutes: rows.reduce((t, r) => t + Math.max(0, r.before - r.after), 0), avgBefore: n ? Math.round(sum("before") / n) : 0, avgAfter: n ? Math.round(sum("after") / n) : 0 };
}
// 成就徽章：每個條件都由真實紀錄判斷
export const BADGES = [
  { id: "first-skill", name: "第一份 Skill", hint: "提交第 1 份練習", test: j => j.submissions.length >= 1 },
  { id: "bug-hunter", name: "查錯高手", hint: "在工作台找出並修正 AI 的錯誤", test: j => j.submissions.some(s => s.fields?.fixed === "是") },
  { id: "m01-done", art: "chat-heart", name: "M01 完成", hint: "點亮「從顧客回饋萃取洞察」", test: j => j.done.includes("m01") },
  { id: "m02-done", art: "post-pencil", name: "M02 完成", hint: "點亮「品牌社群文案改寫」", test: j => j.done.includes("m02") },
  { id: "m03-done", art: "chart-search", name: "M03 完成", hint: "點亮「把搜尋意圖轉成內容簡報」", test: j => j.done.includes("m03") },
  { id: "m04-done", name: "M04 完成", hint: "點亮「製作與驗證 UTM 追蹤連結」", test: j => j.done.includes("m04") },
  { id: "m05-done", name: "M05 完成", hint: "點亮「把廣告數據轉成週報」", test: j => j.done.includes("m05") },
  { id: "m06-done", art: "balance-scale", name: "M06 完成", hint: "點亮「規劃單變因 A/B 測試」", test: j => j.done.includes("m06") },
  { id: "all-six", art: "star-network", name: "六技能全亮", hint: "六個技能全部點亮", test: j => j.done.length >= 6 },
  { id: "first-30", art: "summit-flag", name: "進階挑戰", hint: "提交第一份 30 分鐘版", test: j => j.submissions.some(s => Number(s.minutes) === 30) },
  { id: "upgrade", art: "loop-arrow", name: "補做達人", hint: "做完 15 分鐘版後，補做 30 分鐘版", test: j => TRACK.units.some(u => j.submissions.some(s => s.taskId === u.taskId && Number(s.minutes) === 15) && j.submissions.some(s => s.taskId === u.taskId && Number(s.minutes) === 30)) },
  { id: "first-draw", art: "open-capsule", name: "第一顆扭蛋", hint: "第一次抽扭蛋", test: j => j.eligibilities.some(e => e.usedAt) },
  { id: "collector", art: "shelf", name: "收藏過半", hint: "收藏達 8 件", test: j => j.collection.length >= 8 },
  { id: "all-collected", art: "crown", name: "全收集", hint: "16 件收藏全部集齊", test: j => j.collection.length >= Object.keys(COLLECTIBLES).length },
  { id: "first-card", art: "step-card", name: "第一張 Skill 卡", hint: "在 AI Skill 卡寫下一行個人化調整", test: j => Object.values(j.cards).some(c => c.fields?.tweak) },
];
function recordsOf(j) {
  const subs = j.submissions.map(s => ({ at: iso(s.submittedAt), time: s.submittedAt, text: `提交 Skill：${s.title}（${s.minutes} 分鐘版）` }));
  const draws = j.collection.filter(c => COLLECTIBLES[c.id]?.source !== "unlock").map(c => ({ at: iso(c.at), time: c.at, text: `抽取扭蛋：獲得「${COLLECTIBLES[c.id]?.name ?? c.id}」` }));
  return [...subs, ...draws].sort((a, b) => b.time - a.time).map(({ time, ...r }) => r);
}

export function selectMyResults(state) {
  const j = normalizeJourney(state);
  const col = collectionOf(j);
  const skills = skillsOf(j);
  const elig = eligibilityOf(j);
  const used = j.eligibilities.filter(e => e.usedAt).length;
  // 扭蛋進度：每 15 分鐘 1 格＝1 次抽取，最多 12 格
  const total = minutesOf(j);
  const earned = Math.min(Math.floor(total / GACHA.drawMinutes), GACHA.draws);
  const cells = Math.min(Math.floor(total / GACHA.cellMinutes), GACHA.cells);
  const reachable = total + TRACK.units.filter(u => u.open).reduce((t, u) => t + GACHA.perSkillMax - Math.min(GACHA.perSkillMax, subsOf(j, u.taskId).reduce((m, x) => m + x.minutes, 0)), 0);
  const slots = Array.from({ length: GACHA.draws }, (_, k) => {
    const e = j.eligibilities.find(x => x.id === `ms:minutes:${k + 1}`);
    return { index: k + 1, minutes: (k + 1) * GACHA.drawMinutes, cells: e ? 1 : 0, state: e ? (e.usedAt ? "drawn" : "ready") : "locked", collectibleId: e?.resultId ?? null, collectibleName: e?.resultId ? COLLECTIBLES[e.resultId]?.name ?? "" : "" };
  });
  return {
    className: CLASS_NAME,
    // 最近提交的在前
    submissions: [...j.submissions].sort((a, b) => b.submittedAt - a.submittedAt).map(s => briefSub(s, true)),
    tree: {
      nodes: skills.map(({ id, name, code, lit, status, minutes }) => ({ skillId: id, name, code, lit, status, minutes })),
      decorations: col.items.filter(i => i.owned).map(i => ({ collectibleId: i.id, name: i.name, slot: i.slot, equipped: i.equipped })),
    },
    collection: col,
    eligibility: elig,
    // 三種進度各自用真實資料：完成單元、點亮技能、取得收藏
    progress: {
      minutes: { total, max: GACHA.draws * GACHA.drawMinutes },
      units: { done: j.done.length, total: TRACK.units.length },
      skills: { lit: skills.filter(k => k.lit).length, total: skills.length },
      collection: { owned: col.ownedCount, total: col.total },
    },
    milestone: {
      totalMinutes: total, cells, totalCells: GACHA.cells, slots,
      available: elig.available, used, allOwned: Object.values(COLLECTIBLES).filter(c => c.source === "draw").every(c => j.collection.some(o => o.id === c.id)),
      needMinutes: earned >= GACHA.draws ? 0 : GACHA.drawMinutes - (total % GACHA.drawMinutes),
      canEarnMore: earned < GACHA.draws && reachable >= (earned + 1) * GACHA.drawMinutes,
      maxMinutes: GACHA.draws * GACHA.drawMinutes,
    },
    impact: impactOf(j),
    badges: BADGES.map(({ id, art, name, hint, test }) => ({ id, art: art ?? id, name, hint, earned: Boolean(test(j)) })),
    records: recordsOf(j),
    cards: skillCardsOf(j).map(c => ({ taskId: c.taskId, name: c.name, code: c.code, rows: c.rows, steps: c.steps, tweak: c.tweak })),
    practice: practiceOf(j),
    currentTaskId: currentTaskId(j),
  };
}

export function selectTrainerOverview(state) {
  const j = normalizeJourney(state);
  const total = TRACK.units.filter(u => u.open).length; // 這一輪開放練習的技能數
  const students = ROSTER.map(r => {
    const doneCount = r.live ? j.done.length : r.doneCount;
    const sub = r.live ? j.submissions.at(-1) : null;
    return {
      id: r.id, name: r.name, live: r.live, doneCount, total, percent: Math.round(doneCount / total * 100),
      submitted: r.live ? j.submissions.length : 0,
      lastSubmittedAt: sub ? iso(sub.submittedAt) : null,
      status: doneCount >= total ? "完成" : doneCount === 0 ? "尚未開始" : "進行中",
    };
  });
  const sum = students.reduce((a, s) => a + s.doneCount, 0);
  return {
    className: CLASS_NAME,
    track: { id: TRACK.id, title: TRACK.title, total, open: total },
    students,
    totals: {
      students: students.length,
      demoStudents: students.filter(x => !x.live).length,
      submissions: j.submissions.length,
      finished: students.filter(s => s.doneCount >= total).length,
      averagePercent: Math.round(sum / (students.length * total) * 100),
    },
  };
}

// 培訓成效儀表板：只用這個瀏覽器裡「學員 01」真實留下的紀錄（提交、分鐘版、自動檢查結果）。
// 示範名單（學員 02～04）只有人數，沒有任何作品細節，不納入；沒有的資料一律回傳 null，畫面顯示「尚無資料」。
export function selectTrainerDashboard(state) {
  const j = normalizeJourney(state);
  const units = TRACK.units.filter(u => u.open);
  const skills = units.map(u => {
    const subs = subsOf(j, u.taskId);
    const checks = subs.flatMap(x => x.checks ?? []);
    const count = st => checks.filter(c => c.status === st).length;
    return {
      id: u.id, code: SKILLS[u.skillId].code, name: u.title,
      started: subs.length > 0 || Boolean(j.flows[u.taskId]), submitted: subs.length > 0, lit: j.done.includes(u.id),
      has15: subs.some(x => Number(x.minutes) === 15), has30: subs.some(x => Number(x.minutes) === 30),
      minutes: Math.min(subs.reduce((a, x) => a + (Number(x.minutes) || 0), 0), GACHA.perSkillMax),
      pass: count("pass"), warn: count("warn"), self: count("self"),
    };
  });
  const sum = k => skills.reduce((a, x) => a + x[k], 0);
  const n = f => skills.filter(f).length;
  const total = skills.length;
  const auto = sum("pass") + sum("warn");
  // 前後工時：只用學員自己填的「原本需要」與「AI 協作後預估」分鐘（尚未經培訓單位驗證）；兩個都有填的作品才計入，負節省保留
  const pick = new Map();
  for (const x of j.submissions) { const o = pick.get(x.skillId); if (!o || (o.demo && !x.demo) || (o.demo === x.demo && x.minutes > o.minutes)) pick.set(x.skillId, x); }
  const work = [...pick.values()].map(x => ({ id: x.id, code: x.code, title: x.title, skillId: x.skillId, before: Number(x.fields?.before), after: Number(x.fields?.after) }))
    .filter(r => r.before > 0 && r.after >= 0 && Number.isFinite(r.after));
  const beforeSum = work.reduce((a, r) => a + r.before, 0);
  const savedMin = work.reduce((a, r) => a + (r.before - r.after), 0);
  const timed = new Set(work.map(r => r.skillId));
  for (const k of skills) k.timed = timed.has(units.find(u => u.id === k.id).skillId);
  return {
    className: CLASS_NAME, student: STUDENT.name, total, skills, work,
    totals: {
      savedMin, beforeSum, saveRate: beforeSum ? Math.round(savedMin / beforeSum * 1000) / 10 : null, timed: skills.filter(k => k.timed).length,
      lit: n(x => x.lit), submitted: n(x => x.submitted), started: n(x => x.started), upgraded: n(x => x.has30),
      allClear: n(x => x.submitted && x.warn === 0),
      works: j.submissions.length,
      minutes: skills.reduce((a, x) => a + x.minutes, 0), maxMinutes: total * GACHA.perSkillMax,
      pass: sum("pass"), warn: sum("warn"), self: sum("self"),
      autoPassRate: auto ? Math.round(sum("pass") / auto * 100) : null,
    },
  };
}

export function selectTrainerWorks(state) {
  const j = normalizeJourney(state);
  return {
    works: j.submissions.map(s => ({
      ...briefSub(s, true), studentId: s.studentId, studentName: STUDENT.name, minutes: s.minutes,
    })),
  };
}

// 每個技能取分鐘數最多的那一份提交來產生 AI Skill 卡
export const latestSub = (j, taskId) => [...j.submissions.filter(s => s.taskId === taskId)].sort((a, b) => b.minutes - a.minutes)[0];
export function skillCardsOf(j) {
  return Object.keys(TASKS).sort().map(id => latestSub(j, id)).filter(Boolean).map(sub => skillCardOf(sub, j.cards[sub.taskId]?.fields?.tweak));
}
export function skillCardFor(state, taskId) {
  const j = normalizeJourney(state), sub = latestSub(j, taskId);
  return sub ? { ...skillCardOf(sub, j.cards[taskId]?.fields?.tweak), submissionId: sub.id } : null;
}
export function workDetail(state, id) {
  const j = normalizeJourney(state);
  const s = j.submissions.find(item => item.id === id);
  if (!s) return null;
  return { ...briefSub(s, true), taskId: s.taskId, studentName: STUDENT.name, minutes: s.minutes, fields: s.fields, checks: s.checks ?? [], card: (() => { const c = skillCardOf(latestSub(j, s.taskId), j.cards[s.taskId]?.fields?.tweak); return { taskId: c.taskId, name: c.name, code: c.code, rows: c.rows, steps: c.steps, tweak: c.tweak }; })() };
}

// 這個技能的下一步：可開始／可繼續／這一輪未開放／已完成（與學員首頁用同一套單元狀態）
function nextStepOf(j, skillId) {
  const u = TRACK.units.find(x => x.skillId === skillId);
  if (!u || !u.open) return { state: "closed" };
  if (j.done.includes(u.id)) return { state: "done" };
  return { state: practiceOf(j, u.taskId).status === "in-progress" ? "continue" : "start", unitTitle: u.title, taskId: u.taskId };
}

// 成果樹點進技能：這個技能的作品與對應收藏
export function skillDetail(state, skillId) {
  const j = normalizeJourney(state);
  const skill = SKILLS[skillId];
  if (!skill) return null;
  const k = skillsOf(j).find(item => item.id === skillId);
  return {
    skillId, name: skill.name, lit: k.lit, status: k.status,
    code: skill.code, minutes: k.minutes,
    unitTitle: k.unitTitles.join("、"),
    works: j.submissions.filter(s => s.skillId === skillId).map(s => briefSub(s, true)),
    next: nextStepOf(j, skillId),
    canUpgrade: k.canUpgrade, taskId: TRACK.units.find(u => u.skillId === skillId)?.taskId,
  };
}
