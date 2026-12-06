// 學習旅程：示範資料、規則與 view-model（純邏輯，不碰畫面，可在 node 直接測試）
// 負責人：共用（整合窗）。另一窗的頁面只讀 selectStudentHome / selectMyResults 的輸出。
// 本輪全部是「示範資料」：單元、技能、收藏名稱皆為示範用，之後由培訓單位提供正式內容。

export const STUDENT = { id: "student-01", name: "學員 01" };
export const CLASS_NAME = "AI 行銷實戰班"; // Demo 班級名稱

export const TRACK = {
  id: "content-planning",
  title: "內容企劃",
  units: [
    { id: "u1", title: "認識目標受眾", skillId: "audience", minutes: 20 },
    { id: "u2", title: "規劃貼文主題與角度", skillId: "content", minutes: 25 },
    { id: "u3", title: "社群貼文初稿", skillId: "content", minutes: 30, taskId: "post-draft" },
  ],
};

// 技能點亮規則：客群分析＝單元 1；內容企劃＝單元 2 完成時「進行中」、單元 3 提交後點亮；
// 行銷提案在主流程維持未完成，只在「三件全配備」示範資料點亮。
// 技能與收藏的定案對應：客群分析→觀察盆栽、內容企劃→星星燈、行銷提案→藍色披風
// 排列順序即成果樹的顯示順序。
export const SKILLS = {
  audience: { id: "audience", name: "客群分析", collectibleId: "observation-plant" },
  content: { id: "content", name: "內容企劃", collectibleId: "star-lamp" },
  proposal: { id: "proposal", name: "行銷提案", collectibleId: "blue-cape" },
};

// slot：room＝擺放在小屋；fox＝狐狸穿戴（初始狐狸沒有披風，取得並穿上後才會穿）
export const COLLECTIBLES = {
  "observation-plant": { id: "observation-plant", name: "觀察盆栽", skillId: "audience", slot: "room" },
  "star-lamp": { id: "star-lamp", name: "星星燈", skillId: "content", slot: "room" },
  "blue-cape": { id: "blue-cape", name: "藍色披風", skillId: "proposal", slot: "fox" },
};

// 里程碑：完成指定數量的單元，解鎖「一次」抽取資格。
// demoPrize：示範時讓第一次抽取固定得到星星燈，讓展示結果可重現。
export const MILESTONES = {
  "ms:content-planning:3": { id: "ms:content-planning:3", trackId: TRACK.id, units: 3, label: "內容企劃・完成 3 個單元", demoPrize: "star-lamp" },
};

export const TASKS = {
  "post-draft": {
    id: "post-draft",
    trackId: TRACK.id,
    unitId: "u3",
    title: "社群貼文初稿",
    skillId: "content",
    minutes: [15, 30],
    steps: [
      { id: "brief", title: "確認受眾與主題" },
      { id: "write", title: "撰寫貼文初稿" },
      { id: "review", title: "檢查並提交" },
    ],
    scenario: {
      client: "示範咖啡店（虛構）",
      background: "示範咖啡店下週末要辦一場「週末咖啡體驗日」，想請你先寫一則社群貼文初稿，讓附近的朋友願意報名。這是課堂示範情境，店家與活動皆為虛構。",
      deliverables: [
        "一則 30～300 字的社群貼文初稿",
        "一句清楚的行動呼籲（例如：點連結報名）",
        "寫清楚這則貼文是寫給誰、想談什麼",
      ],
      options: {
        15: "快速版：確認受眾與主題，寫出一則貼文初稿並提交。",
        30: "完整版：除了初稿，再寫第二種開頭做比較，挑出較好的一版。",
      },
    },
  },
};

export const ROSTER = [
  { id: STUDENT.id, name: STUDENT.name, live: true },
  { id: "student-02", name: "學員 02", live: false, doneCount: 3 },
  { id: "student-03", name: "學員 03", live: false, doneCount: 1 },
  { id: "student-04", name: "學員 04", live: false, doneCount: 0 },
];

const DEMO_WORK = {
  audience: "喜歡咖啡、想體驗手沖的上班族與學生",
  topic: "週末咖啡體驗日",
  draft: "這個週末，一起來手沖一杯屬於自己的咖啡。從選豆、研磨到沖煮，現場有人一步一步帶你做，完成後還能把成果帶回家。名額有限，歡迎揪朋友一起報名！",
  cta: "點連結報名，週末一起來手沖咖啡",
};

// ---------------------------------------------------------------- 狀態
export function newJourney() {
  return {
    role: null,
    done: ["u1", "u2"],          // 示範起點：2／3 單元
    skillsLit: [],               // 不屬於本單元路徑、由示範資料直接點亮的技能
    flows: {},                   // taskId → { step, minutes, fields, updatedAt }
    submissions: [],
    eligibilities: [],           // { id, milestoneId, unlockedAt, usedAt, resultId }
    collection: [],              // { id, at, equipped }
  };
}

export function normalizeJourney(state) {
  const base = newJourney();
  const j = state.journey && typeof state.journey === "object" ? state.journey : {};
  state.journey = { ...base, ...j };
  return state.journey;
}

const text = (value, max) => String(value ?? "").trim().slice(0, max);
const clean = (fields = {}) => ({
  audience: text(fields.audience, 60),
  topic: text(fields.topic, 80),
  draft: text(fields.draft, 400),
  cta: text(fields.cta, 60),
  alt: text(fields.alt, 400),
  checked: fields.checked === true || fields.checked === "on" || fields.checked === "1",
});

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
  const f = clean(flow.fields);
  if (!f.audience) throw new Error("請填寫這則貼文是寫給誰（最多 60 字）。");
  if (!f.topic) throw new Error("請填寫貼文想談的主題（最多 80 字）。");
  if (f.draft.length < 30) throw new Error("貼文初稿至少 30 字。");
  if (f.draft.length > 300) throw new Error("貼文初稿最多 300 字。");
  if (!f.cta) throw new Error("請寫一句行動呼籲。");
  if (flow.minutes === 30 && !f.alt) throw new Error("完整版請再寫第二種開頭。");
  if (!f.checked) throw new Error("請先勾選確認事項再提交。");
  return f;
}

function unlockMilestones(j, now) {
  for (const ms of Object.values(MILESTONES)) {
    const id = ms.id;
    if (j.done.length >= ms.units && !j.eligibilities.some(e => e.id === id)) {
      j.eligibilities.push({ id, milestoneId: id, unlockedAt: now, usedAt: null, resultId: null });
    }
  }
}

function preset(j, name, now) {
  const role = j.role;
  Object.assign(j, newJourney(), { role });
  if (name === "full") {
    j.done = TRACK.units.map(u => u.id);
    j.skillsLit = ["proposal"];
    j.submissions.push(makeSubmission(clean({ ...DEMO_WORK, checked: true }), 30, now - 3600e3));
    j.flows = {};
    j.eligibilities.push({ id: "ms:content-planning:3", milestoneId: "ms:content-planning:3", unlockedAt: now - 3600e3, usedAt: now - 1800e3, resultId: "star-lamp" });
    j.collection = Object.keys(COLLECTIBLES).map(id => ({ id, at: now - 1800e3, equipped: true }));
  } else if (name !== "start") {
    throw new Error("找不到這份示範資料。");
  }
}

function makeSubmission(fields, minutes, now) {
  return {
    id: `sub:${STUDENT.id}:post-draft`,
    studentId: STUDENT.id,
    taskId: "post-draft",
    trackId: TRACK.id,
    unitId: "u3",
    skillId: "content",
    title: TASKS["post-draft"].title,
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
      if (!j.done.includes("u2")) throw new Error("請先完成前面的單元。");
      const prev = j.flows[task.id] ?? {};
      const step = Math.min(Math.max(Number(input.step ?? prev.step ?? 0) | 0, 0), task.steps.length - 1);
      const minutes = [15, 30].includes(Number(input.minutes)) ? Number(input.minutes) : prev.minutes ?? 15;
      j.flows[task.id] = { step, minutes, fields: clean({ ...prev.fields, ...input.fields }), updatedAt: now };
      return j.flows[task.id];
    }
    case "journey:submit": {
      const task = TASKS[input.taskId];
      if (!task) throw new Error("找不到這個練習。");
      if (j.submissions.some(s => s.taskId === task.id)) throw new Error("這份練習已經提交過了。");
      if (!j.done.includes("u2")) throw new Error("請先完成前面的單元。");
      const prev = j.flows[task.id] ?? { minutes: 15, fields: {} };
      const flow = { ...prev, minutes: [15, 30].includes(Number(input.minutes)) ? Number(input.minutes) : prev.minutes, fields: { ...prev.fields, ...input.fields } };
      const fields = validateSubmission(task, flow);
      const sub = makeSubmission(fields, flow.minutes, now);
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
      const ms = MILESTONES[e.milestoneId];
      const pool = Object.keys(COLLECTIBLES).filter(id => !j.collection.some(c => c.id === id));
      if (!pool.length) throw new Error("收藏已全部集齊。");
      const result = pool.includes(ms.demoPrize) ? ms.demoPrize : pool[Math.floor(seeded(`${STUDENT.id}:${e.id}`)() * pool.length)];
      e.usedAt = now;
      e.resultId = result;
      j.collection.push({ id: result, at: now, equipped: true });
      return { eligibilityId: e.id, collectibleId: result };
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
    return { id: k.id, name: k.name, lit, status, collectibleId: k.collectibleId, unitTitles: units.map(u => u.title) };
  });
}

function collectionOf(j) {
  const items = Object.values(COLLECTIBLES).map(c => {
    const own = j.collection.find(o => o.id === c.id);
    return { id: c.id, name: c.name, skillId: c.skillId, skillName: SKILLS[c.skillId].name, slot: c.slot, owned: Boolean(own), equipped: Boolean(own?.equipped) };
  });
  return { ownedCount: items.filter(i => i.owned).length, total: items.length, items };
}

function eligibilityOf(j) {
  const items = j.eligibilities.map(e => ({ id: e.id, label: MILESTONES[e.milestoneId].label, used: Boolean(e.usedAt) }));
  return { available: items.filter(i => !i.used).length, items };
}

const briefSub = (s, withSummary = false) => ({
  id: s.id, title: s.title, trackTitle: TRACK.title, skillId: s.skillId, skillName: SKILLS[s.skillId].name, submittedAt: iso(s.submittedAt),
  ...(withSummary ? { summary: s.fields.draft } : {}),
});

export function practiceOf(j, taskId = "post-draft") {
  const task = TASKS[taskId];
  const submitted = j.submissions.some(s => s.taskId === taskId);
  const flow = j.flows[taskId];
  const ready = j.done.includes("u2");
  const filled = flow && (flow.step > 0 || Object.values(flow.fields).some(v => v && v !== false));
  return {
    taskId, title: task.title, minutes: task.minutes,
    status: submitted ? "submitted" : filled ? "in-progress" : "not-started",
    available: ready,
    step: submitted ? task.steps.length : flow?.step ?? 0,
    totalSteps: task.steps.length,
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
    skills: skillsOf(j).map(({ unitTitles, ...k }) => k),
    eligibility: eligibilityOf(j),
    collection: (({ ownedCount, total }) => ({ ownedCount, total }))(collectionOf(j)),
    submissions: j.submissions.map(s => briefSub(s)),
  };
}

export function selectMyResults(state) {
  const j = normalizeJourney(state);
  const col = collectionOf(j);
  return {
    className: CLASS_NAME,
    submissions: j.submissions.map(s => briefSub(s, true)),
    tree: {
      nodes: skillsOf(j).map(({ id, name, lit, status }) => ({ skillId: id, name, lit, status })),
      decorations: col.items.filter(i => i.owned).map(i => ({ collectibleId: i.id, name: i.name, slot: i.slot, equipped: i.equipped })),
    },
    collection: col,
    eligibility: eligibilityOf(j),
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
  return { ...briefSub(s, true), studentName: STUDENT.name, minutes: s.minutes, fields: s.fields };
}

// 成果樹點進技能：這個技能的作品與對應收藏
export function skillDetail(state, skillId) {
  const j = normalizeJourney(state);
  const skill = SKILLS[skillId];
  if (!skill) return null;
  const k = skillsOf(j).find(item => item.id === skillId);
  const col = collectionOf(j).items.find(i => i.id === skill.collectibleId);
  return {
    skillId, name: skill.name, lit: k.lit, status: k.status,
    unitTitle: k.unitTitles.length ? k.unitTitles.join("、") : "本輪主流程尚未開放",
    works: j.submissions.filter(s => s.skillId === skillId).map(s => briefSub(s, true)),
    collectible: col,
  };
}
