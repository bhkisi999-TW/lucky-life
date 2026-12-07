// 學習旅程：示範資料、規則與 view-model（純邏輯，不碰畫面，可在 node 直接測試）
// 負責人：共用（整合窗）。另一窗的頁面只讀 selectStudentHome / selectMyResults 的輸出。
// 本輪全部是「示範資料」：單元、技能、收藏名稱皆為示範用，之後由培訓單位提供正式內容。

export const STUDENT = { id: "student-01", name: "學員 01" };
export const CLASS_NAME = "AI 行銷實戰班"; // Demo 班級名稱

export const TRACK = {
  id: "content-planning",
  title: "內容企劃",
  units: [
    { id: "u1", title: "認識目標受眾", skillId: "audience", minutes: [15, 30], taskId: "audience-brief" },
    { id: "u2", title: "規劃貼文主題與角度", skillId: "content", minutes: [15, 30], taskId: "topic-angle" },
    { id: "u3", title: "社群貼文初稿", skillId: "content", minutes: [15, 30], taskId: "post-draft" },
  ],
};

// 技能點亮規則：客群分析＝單元 1；內容企劃＝單元 2 完成時「進行中」、單元 3 提交後點亮；
// 行銷提案在主流程維持未完成，只在「三件全配備」示範資料點亮。
// 技能與收藏沒有對應關係：收藏只由里程碑扭蛋隨機取得。
// 排列順序即成果樹的顯示順序。
export const SKILLS = {
  audience: { id: "audience", name: "客群分析" },
  content: { id: "content", name: "內容企劃" },
  proposal: { id: "proposal", name: "行銷提案" },
};

// slot：room＝擺放在小屋；fox＝狐狸穿戴（初始狐狸沒有披風，取得並穿上後才會穿）
export const COLLECTIBLES = {
  "observation-plant": { id: "observation-plant", name: "觀察盆栽", slot: "room" },
  "star-lamp": { id: "star-lamp", name: "星星燈", slot: "room" },
  "blue-cape": { id: "blue-cape", name: "藍色披風", slot: "fox" },
};

// 扭蛋規則：練習時間累積，每滿 30 分鐘解鎖 1 次抽取（15 分鐘版算 15、30 分鐘版算 30）；
// 每格 15 分鐘，6 格（90 分鐘）剛好對應 3 次抽取、3 件收藏。
// 每次只從「還沒拿到」的收藏裡等機率隨機抽。
export const GACHA = { cellMinutes: 15, drawMinutes: 30, cells: 6, draws: 3 };

const CLIENT = "示範咖啡店（虛構）";
const REVIEW_STEP = { id: "review", title: "檢查並提交" };

// 欄位定義：key、label、kind（text／area／choice）、step（第幾步顯示）、min／max（字數）、limit（驗證上限，預設同 max）、when（只在該分鐘版出現）
export const TASKS = {
  "audience-brief": {
    id: "audience-brief", trackId: TRACK.id, unitId: "u1", title: "認識目標受眾", skillId: "audience", minutes: [15, 30],
    steps: [{ id: "who", title: "寫下目標受眾" }, { id: "where", title: "他們在哪裡看到訊息" }, REVIEW_STEP],
    fields: [
      { key: "who", label: "這群人是誰？", kind: "text", step: 0, max: 60, ph: "例如：住在附近、喜歡咖啡的上班族" },
      { key: "need", label: "他們來咖啡店最在意什麼？", kind: "area", step: 0, rows: 3, min: 8, max: 120, ph: "例如：想找安靜、不趕時間的地方放鬆" },
      { key: "channel", label: "他們平常在哪裡看到活動訊息？", kind: "choice", step: 1, when: 30, options: ["Instagram", "Facebook", "LINE 群組", "朋友推薦"] },
      { key: "summary", label: "用一句話說：他們為什麼會想來體驗？", kind: "area", step: 1, when: 30, rows: 2, min: 8, max: 100, ph: "例如：想在週末學會一件新的小事" },
    ],
    demo: { who: "住在附近、喜歡咖啡的上班族與學生", need: "想找安靜、不趕時間的地方，也想學會自己沖一杯好咖啡", channel: "Instagram", summary: "想在週末花一小時，學會一件有成就感的新小事" },
    scenario: {
      client: CLIENT,
      background: "示範咖啡店想辦「週末咖啡體驗日」，但還沒想清楚要請誰來。這個練習先幫你釐清：這場活動最想邀請的是誰、他們在意什麼、會在哪裡看到訊息。這是課堂示範情境，店家與活動皆為虛構。",
      deliverables: ["寫出目標受眾是誰、在意什麼", "（30 分鐘版）選出他們最常看到訊息的管道", "（30 分鐘版）用一句話說明他們為什麼會想來體驗"],
      options: { 15: "快速版：寫出目標受眾是誰、在意什麼，並提交。", 30: "完整版：再多做一件事，選出他們在哪裡看到訊息，並用一句話總結。" },
    },
  },
  "topic-angle": {
    id: "topic-angle", trackId: TRACK.id, unitId: "u2", title: "規劃貼文主題與角度", skillId: "content", minutes: [15, 30],
    steps: [{ id: "topic", title: "決定主題與角度" }, { id: "reason", title: "說明為什麼適合" }, REVIEW_STEP],
    fields: [
      { key: "topic", label: "貼文想談的主題", kind: "text", step: 0, max: 80, ph: "例如：週末咖啡體驗日" },
      { key: "angle", label: "選一個切入角度", kind: "choice", step: 0, options: ["新手也能上手", "限量名額", "動手做的體驗", "店家小故事"] },
      { key: "reason", label: "這個角度為什麼打動目標受眾？", kind: "area", step: 1, when: 30, rows: 3, min: 8, max: 150, ph: "例如：他們怕太難，所以先說明新手也能完成" },
      { key: "hook", label: "貼文第一句想怎麼開頭？", kind: "area", step: 1, when: 30, rows: 2, min: 5, max: 80, ph: "例如：沒沖過咖啡也沒關係" },
    ],
    demo: { topic: "週末咖啡體驗日", angle: "新手也能上手", reason: "目標受眾多半沒沖過咖啡，先說明新手也能完成，比先講價格或設備更能降低顧慮", hook: "沒沖過咖啡也沒關係，這個週末我們陪你做" },
    scenario: {
      client: CLIENT,
      background: "你已經知道這場活動要邀請誰。接下來要決定貼文想談什麼，以及用哪個角度切入，才能讓目標受眾願意看下去。這是課堂示範情境，店家與活動皆為虛構。",
      deliverables: ["決定貼文主題", "從四種角度中選一個", "（30 分鐘版）說明這個角度為什麼適合目標受眾，並想好第一句開頭"],
      options: { 15: "快速版：決定貼文主題，並從四種角度中選一個。", 30: "完整版：再多做一件事，說明這個角度為什麼適合目標受眾，並想好第一句開頭。" },
    },
  },
  "post-draft": {
    id: "post-draft", trackId: TRACK.id, unitId: "u3", title: "社群貼文初稿", skillId: "content", minutes: [15, 30],
    steps: [{ id: "brief", title: "確認受眾與主題" }, { id: "write", title: "撰寫貼文初稿" }, REVIEW_STEP],
    fields: [
      { key: "audience", label: "這則貼文寫給誰？", kind: "text", step: 0, max: 60, ph: "例如：喜歡咖啡的上班族" },
      { key: "topic", label: "想談的主題", kind: "text", step: 0, max: 80, ph: "例如：週末咖啡體驗日" },
      { key: "draft", label: "貼文初稿（30～300 字）", kind: "area", step: 1, rows: 6, min: 30, max: 400, limit: 300, count: true },
      { key: "cta", label: "行動呼籲（一句話）", kind: "text", step: 1, max: 60, ph: "例如：點連結報名" },
      { key: "alt", label: "第二種開頭（完整版，請寫另一種開場）", kind: "area", step: 1, rows: 3, max: 400, when: 30 },
    ],
    demo: {
      audience: "喜歡咖啡、想體驗手沖的上班族與學生",
      topic: "週末咖啡體驗日",
      draft: "這個週末，一起來手沖一杯屬於自己的咖啡。從選豆、研磨到沖煮，現場有人一步一步帶你做，完成後還能把成果帶回家。名額有限，歡迎揪朋友一起報名！",
      cta: "點連結報名，週末一起來手沖咖啡",
      alt: "沒沖過咖啡也沒關係。這個週末，我們陪你從第一顆咖啡豆開始，慢慢做出屬於自己的那一杯。",
    },
    scenario: {
      client: CLIENT,
      background: "示範咖啡店下週末要辦一場「週末咖啡體驗日」，想請你先寫一則社群貼文初稿，讓附近的朋友願意報名。這是課堂示範情境，店家與活動皆為虛構。",
      deliverables: ["一則 30～300 字的社群貼文初稿", "一句清楚的行動呼籲（例如：點連結報名）", "寫清楚這則貼文是寫給誰、想談什麼"],
      options: {
        15: "快速版：確認受眾與主題，寫出一則貼文初稿並提交。",
        30: "完整版：除了初稿，再寫第二種開頭做比較，挑出較好的一版。",
      },
    },
  },
};
export const unitOfTask = task => TRACK.units.find(u => u.id === task.unitId);
// 這個版本實際會走的步驟：沒有欄位要填的步驟（例如 15 分鐘版沒有的「加做」那一步）會跳過；最後一步一定是檢查並提交
export const stepsOf = (task, minutes) => task.steps.filter((st, i) => i === task.steps.length - 1 || task.fields.some(d => d.step === i && (!d.when || d.when === minutes)));

export const ROSTER = [
  { id: STUDENT.id, name: STUDENT.name, live: true },
  { id: "student-02", name: "學員 02", live: false, doneCount: 3 },
  { id: "student-03", name: "學員 03", live: false, doneCount: 1 },
  { id: "student-04", name: "學員 04", live: false, doneCount: 0 },
];

// ---------------------------------------------------------------- 狀態
export function newJourney() {
  return {
    role: null,
    done: [],                    // 第一次使用的學員：0／3 單元
    skillsLit: [],               // 不屬於本單元路徑、由示範資料直接點亮的技能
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
const prevUnit = task => TRACK.units[TRACK.units.findIndex(u => u.id === task.unitId) - 1];
const unlocked = (j, task) => { const p = prevUnit(task); return !p || j.done.includes(p.id); };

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

export const minutesOf = j => j.submissions.reduce((sum, x) => sum + (Number(x.minutes) || 0), 0);

// 累積每滿 30 分鐘解鎖 1 次抽取；資格 id 固定（ms:minutes:1、2、3），重複呼叫不會多發
function unlockMilestones(j, now) {
  const earned = Math.min(Math.floor(minutesOf(j) / GACHA.drawMinutes), GACHA.draws);
  for (let n = 1; n <= earned; n++) {
    const id = `ms:minutes:${n}`;
    if (!j.eligibilities.some(e => e.id === id)) {
      j.eligibilities.push({ id, milestoneId: id, label: `累計 ${n * GACHA.drawMinutes} 分鐘`, unlockedAt: now, usedAt: null, resultId: null });
    }
  }
}

// 驗收用示範狀態：
// zero＝第一次使用（0／3）；one＝1／3（單元 1 做 15 分鐘版，累計 15 分鐘）；
// two＝2／3 起點（單元 1 做 15、單元 2 做 30，累計 45 分鐘，可抽 1 次）；
// submitted＝三個單元都做 30 分鐘版，累計 90 分鐘，3 次抽取都還沒抽；full＝三件全配備
export const PRESETS = ["zero", "one", "two", "submitted", "full"];
function seed(j, now, plan) {
  plan.forEach(([unitId, minutes], i) => {
    const task = Object.values(TASKS).find(t => t.unitId === unitId);
    const fields = Object.fromEntries(task.fields.filter(d => visible(d, minutes)).map(d => [d.key, task.demo[d.key]]));
    j.submissions.push(makeSubmission(task, clean(task, { ...fields, checked: true }), minutes, now - (plan.length - i + 1) * 3600e3));
    j.done.push(unitId);
  });
  unlockMilestones(j, now - 1800e3);
}
function preset(j, name, now) {
  if (!PRESETS.includes(name)) throw new Error("找不到這份示範資料。");
  const role = j.role;
  Object.assign(j, newJourney(), { role });
  if (name === "one") seed(j, now, [["u1", 15]]);
  if (name === "two") seed(j, now, [["u1", 15], ["u2", 30]]);
  if (name === "submitted" || name === "full") seed(j, now, [["u1", 30], ["u2", 30], ["u3", 30]]);
  if (name === "full") {
    j.skillsLit = ["proposal"];
    const ids = Object.keys(COLLECTIBLES);
    j.eligibilities.forEach((e, i) => { e.usedAt = now - 1800e3 + i; e.resultId = ids[i]; });
    j.collection = ids.map(id => ({ id, at: now - 1800e3, equipped: true }));
  }
}

function makeSubmission(task, fields, minutes, now) {
  return {
    id: `sub:${STUDENT.id}:${task.id}`,
    studentId: STUDENT.id,
    taskId: task.id,
    trackId: TRACK.id,
    unitId: task.unitId,
    skillId: task.skillId,
    title: task.title,
    minutes,
    fields,
    submittedAt: now,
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
      if (j.submissions.some(s => s.taskId === task.id)) throw new Error("這份練習已提交，不能再改草稿。");
      if (!unlocked(j, task)) throw new Error("請先完成前面的單元。");
      const prev = j.flows[task.id] ?? {};
      const minutes = task.minutes.includes(Number(input.minutes)) ? Number(input.minutes) : prev.minutes ?? task.minutes[0];
      const step = Math.min(Math.max(Number(input.step ?? prev.step ?? 0) | 0, 0), stepsOf(task, minutes).length - 1);
      j.flows[task.id] = { step, minutes, fields: clean(task, { ...prev.fields, ...input.fields }), updatedAt: now };
      return j.flows[task.id];
    }
    case "journey:fill-demo": {
      // 驗收用：把示範答案寫進草稿並停在「檢查並提交」；不替學員提交，也不勾選確認
      const task = TASKS[input.taskId];
      if (!task) throw new Error("找不到這個練習。");
      if (j.submissions.some(s => s.taskId === task.id)) throw new Error("這份練習已提交，不能再填入。");
      if (!unlocked(j, task)) throw new Error("請先完成前面的單元。");
      const prev = j.flows[task.id] ?? {};
      const minutes = task.minutes.includes(Number(input.minutes)) ? Number(input.minutes) : prev.minutes ?? task.minutes[0];
      const fields = Object.fromEntries(task.fields.filter(d => visible(d, minutes)).map(d => [d.key, task.demo[d.key]]));
      j.flows[task.id] = { step: stepsOf(task, minutes).length - 1, minutes, fields: clean(task, fields), updatedAt: now };
      return j.flows[task.id];
    }
    case "journey:submit": {
      const task = TASKS[input.taskId];
      if (!task) throw new Error("找不到這個練習。");
      if (j.submissions.some(s => s.taskId === task.id)) throw new Error("這份練習已經提交過了。");
      if (!unlocked(j, task)) throw new Error("請先完成前面的單元。");
      const prev = j.flows[task.id] ?? { minutes: task.minutes[0], fields: {} };
      const flow = { ...prev, minutes: task.minutes.includes(Number(input.minutes)) ? Number(input.minutes) : prev.minutes, fields: { ...prev.fields, ...input.fields } };
      const fields = validateSubmission(task, flow);
      const sub = makeSubmission(task, fields, flow.minutes, now);
      j.submissions.push(sub);
      if (!j.done.includes(task.unitId)) j.done.push(task.unitId);
      delete j.flows[task.id];
      unlockMilestones(j, now);
      return sub;
    }
    case "journey:draw": {
      const e = j.eligibilities.find(item => item.id === input.id);
      if (!e) throw new Error("目前沒有可用的抽取資格。");
      if (e.usedAt) throw new Error("這次資格已經抽過了。");
      // 只從還沒拿到的收藏裡抽，等機率；驗收工具可以指定下一顆（用過就清掉）
      const pool = Object.keys(COLLECTIBLES).filter(id => !j.collection.some(c => c.id === id));
      if (!pool.length) throw new Error("收藏已全部集齊。");
      const roll = Number.isFinite(input.roll) && input.roll >= 0 && input.roll < 1 ? input.roll : seeded(`${STUDENT.id}:${e.id}`)();
      const result = pool.includes(j.nextPrize) ? j.nextPrize : pool[Math.floor(roll * pool.length)];
      j.nextPrize = null;
      e.usedAt = now;
      e.resultId = result;
      j.collection.push({ id: result, at: now, equipped: true });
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
      return item;
    }
    default:
      throw new Error("找不到此操作。");
  }
}

// ---------------------------------------------------------------- view-model
const iso = t => new Date(t).toISOString();
const unitStatus = (j, unit, index) => j.done.includes(unit.id) ? "done" : (index === 0 || j.done.includes(TRACK.units[index - 1].id)) ? "current" : "locked";

function skillsOf(j) {
  return Object.values(SKILLS).map(k => {
    const units = TRACK.units.filter(u => u.skillId === k.id);
    const lit = units.length ? units.every(u => j.done.includes(u.id)) : j.skillsLit.includes(k.id);
    const status = lit ? "lit" : units.some(u => j.done.includes(u.id)) ? "progress" : "unlit";
    return { id: k.id, name: k.name, lit, status, unitTitles: units.map(u => u.title) };
  });
}

function collectionOf(j) {
  const items = Object.values(COLLECTIBLES).map(c => {
    const own = j.collection.find(o => o.id === c.id);
    return { id: c.id, name: c.name, slot: c.slot, owned: Boolean(own), equipped: Boolean(own?.equipped) };
  });
  return { ownedCount: items.filter(i => i.owned).length, total: items.length, items };
}

function eligibilityOf(j) {
  const items = j.eligibilities.map(e => ({ id: e.id, label: e.label ?? "里程碑扭蛋", used: Boolean(e.usedAt) }));
  return { available: items.filter(i => !i.used).length, items };
}

// 作品卡的短摘要：優先取自學員自己的回答
const SUMMARY = {
  "audience-brief": f => f.who && `目標受眾：${f.who}`,
  "topic-angle": f => f.topic && `主題：${f.topic}${f.angle ? `・角度：${f.angle}` : ""}`,
  "post-draft": f => f.draft,
};
const summaryOf = s => String(SUMMARY[s.taskId]?.(s.fields ?? {}) ?? "").trim();

const briefSub = (s, withSummary = false) => ({
  id: s.id, taskId: s.taskId, title: s.title, trackTitle: TRACK.title, skillId: s.skillId, skillName: SKILLS[s.skillId].name, submittedAt: iso(s.submittedAt),
  ...(withSummary ? { summary: summaryOf(s) } : {}),
});

// 目前該做的練習：第一個還沒完成的單元；全部完成就停在最後一個
export function currentTaskId(j) {
  const unit = TRACK.units.find(u => !j.done.includes(u.id)) ?? TRACK.units.at(-1);
  return unit.taskId;
}

export function practiceOf(j, taskId = currentTaskId(j)) {
  const task = TASKS[taskId];
  const submitted = j.submissions.some(s => s.taskId === taskId);
  const flow = j.flows[taskId];
  const ready = unlocked(j, task);
  const filled = flow && (flow.step > 0 || Object.values(flow.fields).some(v => v && v !== false));
  return {
    taskId, title: task.title, minutes: task.minutes,
    status: submitted ? "submitted" : filled ? "in-progress" : "not-started",
    available: ready,
    step: submitted ? stepsOf(task, flow?.minutes ?? task.minutes[0]).length : flow?.step ?? 0,
    totalSteps: stepsOf(task, flow?.minutes ?? task.minutes[0]).length,
    hasDraft: Boolean(filled),
  };
}

export function selectStudentHome(state) {
  const j = normalizeJourney(state);
  const units = TRACK.units.map((u, i) => ({ id: u.id, title: u.title, status: unitStatus(j, u, i) }));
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

export function selectMyResults(state) {
  const j = normalizeJourney(state);
  const col = collectionOf(j);
  const skills = skillsOf(j);
  const elig = eligibilityOf(j);
  const used = j.eligibilities.filter(e => e.usedAt).length;
  // 扭蛋進度：每格 15 分鐘，6 格＝3 組；每組 2 格＝1 次抽取
  const total = minutesOf(j);
  const earned = Math.min(Math.floor(total / GACHA.drawMinutes), GACHA.draws);
  const cells = Math.min(Math.floor(total / GACHA.cellMinutes), GACHA.cells);
  const reachable = total + TRACK.units.filter(u => !j.done.includes(u.id)).length * Math.max(...TASKS["post-draft"].minutes);
  const slots = Array.from({ length: GACHA.draws }, (_, k) => {
    const e = j.eligibilities.find(x => x.id === `ms:minutes:${k + 1}`);
    return { index: k + 1, minutes: (k + 1) * GACHA.drawMinutes, cells: Math.max(0, Math.min(2, cells - 2 * k)), state: e ? (e.usedAt ? "drawn" : "ready") : "locked", collectibleId: e?.resultId ?? null, collectibleName: e?.resultId ? COLLECTIBLES[e.resultId]?.name ?? "" : "" };
  });
  return {
    className: CLASS_NAME,
    // 最近提交的在前
    submissions: [...j.submissions].sort((a, b) => b.submittedAt - a.submittedAt).map(s => briefSub(s, true)),
    tree: {
      nodes: skills.map(({ id, name, lit, status }) => ({ skillId: id, name, lit, status })),
      decorations: col.items.filter(i => i.owned).map(i => ({ collectibleId: i.id, name: i.name, slot: i.slot, equipped: i.equipped })),
    },
    collection: col,
    eligibility: elig,
    // 三種進度各自用真實資料：完成單元、點亮技能、取得收藏
    progress: {
      units: { done: j.done.length, total: TRACK.units.length },
      skills: { lit: skills.filter(k => k.lit).length, total: skills.length },
      collection: { owned: col.ownedCount, total: col.total },
    },
    milestone: {
      totalMinutes: total, cells, totalCells: GACHA.cells, slots,
      available: elig.available, used, allOwned: col.ownedCount >= col.total,
      needMinutes: earned >= GACHA.draws ? 0 : GACHA.drawMinutes - (total % GACHA.drawMinutes),
      canEarnMore: earned < GACHA.draws && reachable >= (earned + 1) * GACHA.drawMinutes,
      maxMinutes: GACHA.draws * GACHA.drawMinutes,
    },
    practice: practiceOf(j),
    currentTaskId: currentTaskId(j),
  };
}

export function selectTrainerOverview(state) {
  const j = normalizeJourney(state);
  const total = TRACK.units.length;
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
    track: { id: TRACK.id, title: TRACK.title, total },
    students,
    totals: {
      students: students.length,
      submissions: j.submissions.length,
      finished: students.filter(s => s.doneCount >= total).length,
      averagePercent: Math.round(sum / (students.length * total) * 100),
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

export function workDetail(state, id) {
  const j = normalizeJourney(state);
  const s = j.submissions.find(item => item.id === id);
  if (!s) return null;
  return { ...briefSub(s, true), taskId: s.taskId, studentName: STUDENT.name, minutes: s.minutes, fields: s.fields };
}

// 這個技能的下一步：對應單元可開始／可繼續／尚未解鎖／本輪未開放（與學員首頁用同一套單元狀態）
function nextStepOf(j, skillId) {
  const units = TRACK.units.filter(u => u.skillId === skillId);
  if (!units.length) return { state: "closed" };
  const u = units.find(x => !j.done.includes(x.id));
  if (!u) return { state: "done" };
  const prev = TRACK.units[TRACK.units.indexOf(u) - 1];
  if (prev && !j.done.includes(prev.id)) return { state: "locked", unitTitle: u.title, taskId: u.taskId, needs: prev.title };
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
    unitTitle: k.unitTitles.length ? k.unitTitles.join("、") : "本輪主流程尚未開放",
    works: j.submissions.filter(s => s.skillId === skillId).map(s => briefSub(s, true)),
    next: nextStepOf(j, skillId),
  };
}
