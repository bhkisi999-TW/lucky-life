// 訓練任務資料：內容來自培訓單位提供的「訓練任務／素材與來源」試算表（目前是手動抄錄的快照，
// 之後要串聯後端試算表時，只要把這份檔案換成讀取試算表轉出的同格式資料即可，畫面與規則不用改）。
// 欄位文字照試算表原文；「示範答案」是驗收工具用的範例，不是試算表內容。
// open: false 的技能只顯示名稱，內容之後補上。

export const SKILL_ROWS = [
  { id: "m01", code: "M01", name: "從顧客回饋萃取洞察" },
  { id: "m02", code: "M02", name: "品牌社群文案改寫" },
  { id: "m03", code: "M03", name: "把搜尋意圖轉成內容簡報" },
  { id: "m04", code: "M04", name: "製作與驗證 UTM 追蹤連結" },
  { id: "m05", code: "M05", name: "把廣告數據轉成週報" },
  { id: "m06", code: "M06", name: "規劃單變因 A/B 測試" },
];

const AI_RECORD = "附一組使用過的提示或指令、AI 輸出摘錄及人工查核結果。指出對照的素材 ID、資料列或欄位；若採用原輸出，寫明核對結果。";
const ONET_SEARCH = {
  label: "O*NET OnLine｜Search Marketing Strategists（13-1161.01）",
  note: "Tasks｜結合關鍵字研究與其他資料理解意圖、規劃數位內容、追蹤與報告、分析網路指標及進行 A/B 優化。",
  url: "https://www.onetonline.org/link/summary/13-1161.01",
};

// 每個任務共用的「AI 協作記錄」欄位（每個版本都要附）
const aiFields = step => [
  { key: "prompt", label: "使用過的提示或指令", kind: "area", step, rows: 4, min: 8, max: 600, ph: "把你實際貼給 AI 的提示貼在這裡" },
  { key: "aiOut", label: "AI 輸出摘錄", kind: "area", step, rows: 4, min: 8, max: 600, ph: "貼上 AI 回覆中和作答有關的部分" },
  { key: "human", label: "人工查核結果", kind: "area", step, rows: 4, min: 8, max: 600, ph: "寫出你對照了哪個素材 ID、資料列或欄位；若採用原輸出，寫明核對結果" },
];
// AI 實戰工作台的固定四步（15 分鐘版：2／4／5／4 分鐘）
export const WB_STEPS = [{ id: "situation", title: "理解情境" }, { id: "prompt", title: "組裝指令" }, { id: "run", title: "執行與驗證" }, { id: "save", title: "儲存 Skill" }];
export const WB_OPTIONS = {
  pain: ["重複計算指標", "整理報告結論", "核對數字"],
  focus: ["降低轉換成本（CPA）", "比較點擊率（CTR）"],
  format: ["重點摘要＋表格", "主管決策建議＋表格"],
  verified: ["NT$200", "NT$250", "NT$400"],
};
const AI_STEP = { id: "ai", title: "記錄 AI 協作與查核" };
const REVIEW_STEP = { id: "review", title: "核對驗收清單並提交" };

const C01 = "https://example.com/workshop?lang=zh-tw&utm_source=instagram&utm_medium=organic_social&utm_campaign=ai_workshop&utm_content=bio";
const C02 = "https://example.com/workshop?lang=zh-tw&utm_source=line&utm_medium=messaging&utm_campaign=ai_workshop&utm_content=broadcast";
const C03 = "https://example.com/workshop?lang=zh-tw&utm_source=newsletter&utm_medium=email&utm_campaign=ai_workshop&utm_content=hero";
const AI_DEMO = {
  prompt: "請依素材一的活動值與渠道對照，為指定渠道產生追蹤連結，保留原網址的 lang 參數，並分列每個參數與可能的錯誤。（示範資料）",
  aiOut: "AI 回覆了完整連結與參數表，並提醒 source 要用小寫。（示範資料）",
  human: "對照素材一的活動值與渠道對照逐欄核對，lang 與各 UTM 值都和素材一致，採用 AI 輸出。（示範資料）",
};

export const TASK_DATA = {
  m04: {
    open: true,
    skillId: "m04",
    title: "製作與驗證 UTM 追蹤連結",
    workContext: "同一場線上活動分渠道導流，需給執行同事可核對的連結清單。",
    materials: [
      { title: "活動與渠道", lines: ["活動值 ai_workshop。", "基本網址 https://example.com/workshop?lang=zh-tw 。", "C01 IG 自然貼文 → instagram / organic_social / bio。", "C02 LINE 通知 → line / messaging / broadcast。", "C03 EDM → newsletter / email / hero。", "斜線依序為 source、medium、content。"] },
      { title: "錯誤樣本", lines: ["X01 = https://example.com/workshop?lang=zh-tw&utm_source=Instagram&utm_medium=organic_social&utm_campaign=workshop 。", "預期對應 C01。", "全部是供解析的練習網址。"] },
    ],
    sourceNote: "追蹤與報告屬數位行銷職責；UTM 欄位及組法依 Google Analytics 說明。",
    sources: [
      ONET_SEARCH,
      { label: "Google Analytics 說明｜網址產生器：透過自訂網址收集廣告活動資料", note: "「在網址中加入 UTM 參數」及「最佳做法」｜source、medium、campaign 及素材區分的 content。", url: "https://support.google.com/analytics/answer/10917952?hl=zh-Hant" },
    ],
    flow: "確認網址與命名 → 逐筆加參數 → 解析核對 → 交付追蹤表。",
    versions: {
      15: {
        code: "M04-15", title: "產生一條可解析的追蹤連結", brief: "為 C01 建立連結，保留原參數 lang。",
        aiSteps: "3 分拆解命名 → 5 分請 AI 依 C01 起草網址並分列參數 → 5 分用網址解析器或逐欄比對 → 2 分記錄結果。",
        deliverable: "一列 C01，含三個必填 UTM、標記後網址與檢查結果。",
        checklist: [
          { text: "網址基底與原網址一致，lang=zh-tw 恰一次，三個必填 UTM 各一次並匹配素材；content 可省略，若出現須正確。", auto: "m04_15_url" },
          { text: "提交者能對照每個參數的用途與值，並指出如何確認原查詢參數仍存在。", auto: "m04_15_check" },
          { text: AI_RECORD, auto: "ai_record" },
        ],
      },
      30: {
        code: "M04-30", title: "製作跨渠道追蹤表並修正錯例", brief: "完成 C01–C03，保留既有參數並驗證素材區分；修正 X01。",
        aiSteps: "5 分鎖定命名 → 8 分請 AI 起草三列並診斷 X01 → 10 分逐列解析與查錯 → 7 分交付修正紀錄。",
        deliverable: "三列追蹤表（含 utm_content）＋X01 錯因與修正紀錄。",
        checklist: [
          { text: "C01–C03 各一次；每列原網址及 lang 保留，四個 UTM 各一次，值符合渠道字典。X01 修正版與 C01 解析結果一致。", auto: "m04_30_url" },
          { text: "錯因完整指出 source 大小寫、campaign 值與本任務要求的 content 缺漏，並記錄修正依據。", auto: "m04_30_cause" },
          { text: AI_RECORD, auto: "ai_record" },
        ],
      },
    },
    steps: [{ id: "work", title: "完成追蹤連結" }, AI_STEP, REVIEW_STEP],
    fields: [
      { key: "c01_url", label: "C01 標記後網址", kind: "area", step: 0, rows: 3, min: 20, max: 400, ph: "貼上完整網址" },
      { key: "c01_check", label: "檢查結果：你怎麼確認每個參數都對、原本的 lang 還在？", kind: "area", step: 0, when: 15, rows: 3, min: 8, max: 300 },
      { key: "c02_url", label: "C02 標記後網址", kind: "area", step: 0, when: 30, rows: 3, min: 20, max: 400, ph: "貼上完整網址" },
      { key: "c03_url", label: "C03 標記後網址", kind: "area", step: 0, when: 30, rows: 3, min: 20, max: 400, ph: "貼上完整網址" },
      { key: "table_status", label: "各列查核狀態：C01–C03 逐列解析的結果", kind: "area", step: 0, when: 30, rows: 3, min: 8, max: 300 },
      { key: "x01_fix", label: "X01 修正版網址", kind: "area", step: 0, when: 30, rows: 3, min: 20, max: 400, ph: "貼上修正後的完整網址" },
      { key: "x01_cause", label: "X01 錯因與修正紀錄", kind: "area", step: 0, when: 30, rows: 4, min: 8, max: 400, ph: "說明哪裡錯了、為什麼要這樣修" },
      ...aiFields(1),
    ],
    demo: {
      c01_url: C01,
      c01_check: "用網址解析逐欄比對：lang=zh-tw 仍在且只出現一次；utm_source、utm_medium、utm_campaign 各一次，值和素材一致。（示範答案）",
      c02_url: C02, c03_url: C03,
      table_status: "C01–C03 已逐列解析：lang 保留、四個 UTM 各一次、值符合渠道字典。（示範答案）",
      x01_fix: C01,
      x01_cause: "X01 的 source 寫成 Instagram，大小寫不符，應為 instagram；campaign 寫成 workshop，應為 ai_workshop；缺少 utm_content=bio，無法和其他素材區分。修正後與 C01 解析結果一致。（示範答案）",
      ...AI_DEMO,
    },
    summary: f => f.c01_url,
  },

  m05: {
    open: true,
    skillId: "m05",
    title: "把廣告數據轉成週報",
    workContext: "主管要決定下週先檢查哪個廣告渠道，希望看到數字與行動。",
    materials: [
      { title: "模擬平台匯出", lines: ["每列為 ID／期間／渠道／曝光／點擊／花費 TWD／轉換。", "D01／11-23 至 11-29／搜尋／10000／500／5000／25", "D02／11-23 至 11-29／社群／20000／400／4000／10", "D03／11-16 至 11-22／搜尋／10000／400／4400／22", "D04／11-16 至 11-22／社群／20000／500／3500／14"] },
      { title: "口徑", lines: ["期間皆為 2026 年，轉換為相同口徑的報名數。", "CTR＝點擊÷曝光，CPA＝花費÷轉換。", "百分比與差值顯示至小數點後 2 位，CPA 顯示至 TWD 小數點後 2 位。", "整體比率用總分子÷總分母。"] },
    ],
    sourceNote: "來源涵蓋分析廣告成效、報告網路指標，以及製作流量分析報告。",
    sources: [
      { label: "O*NET OnLine｜Market Research Analysts and Marketing Specialists（13-1161.00）", note: "Tasks｜顧客偏好與需求分析、研究結果報告、行銷與廣告成效衡量。", url: "https://www.onetonline.org/link/summary/13-1161.00" },
      ONET_SEARCH,
      { label: "勞動部 iCAP｜數位行銷企劃主管（KMC2431-008v3）", note: "第 3 頁 T3.1｜彙整行銷數據與分析流量來源並完成報告。本案擷取可由執行人員練習的工作片段。", url: "https://icap.wda.gov.tw/File/datum/108084001v3.pdf#page=3" },
    ],
    flow: "抄錄平台數據 → 對齊週期與口徑 → 重算指標 → 寫變動與下一步。",
    versions: {
      15: {
        code: "M05-15", title: "建立 AI 輔助廣告週報工作流程", brief: "在平台內請 AI 教練帶你組指令、執行、驗算，並把做法存成可重複使用的 Skill。",
        workbench: true,
        rows: ["D01", "D02"],
        aiSteps: "2 分理解情境 → 4 分組裝指令 → 5 分平台內執行與驗證 → 4 分儲存與重用。",
        deliverable: "一份可重用的 AI 週報 Skill（指令、驗算規則、輸出格式）＋ D01 的驗算紀錄。",
        checklist: [
          { text: "D01 的 CPA 已用原始資料驗算為 TWD 200.00，並修正 AI 輸出的錯誤後重新執行。", auto: "m05_wb_verify" },
          { text: "報告觀察寫明比較期間與渠道、附有效資料 ID，沒有把差異寫成因果。", auto: null },
          { text: "分析目標與輸出格式已保存，下週可換新資料重新使用。", auto: "m05_wb_skill" },
        ],
      },
      30: {
        code: "M05-30", title: "製作週對週成效摘要", brief: "納入 D01–D04，比對渠道與整體並提出下週驗證建議。",
        aiSteps: "5 分確認兩期口徑 → 8 分請 AI 生成表格和可能解釋 → 10 分用總分子分母重算 → 7 分寫趨勢及驗證行動。",
        deliverable: "四列渠道週報＋兩列整體指標＋兩條附資料 ID 的變動與一項後續驗證。",
        checklist: [
          { text: "D01 5.00%／200.00；D02 2.00%／400.00；D03 4.00%／200.00；D04 2.50%／250.00。本週整體 3.00%／257.14，前週 3.00%／219.44。", auto: "m05_30_calc" },
          { text: "至少兩項變動可回算且標對期間；分清整體取自合計，建議列出可查驗的資料或指標，不宣稱因果。", auto: "m05_30_changes" },
          { text: AI_RECORD, auto: "ai_record" },
        ],
      },
    },
    steps: [{ id: "calc", title: "重算渠道指標" }, { id: "write", title: "寫出變動與下一步" }, AI_STEP, REVIEW_STEP],
    fields: [
      { key: "d01_ctr", when: 30, label: "D01 CTR（含單位）", kind: "text", step: 0, max: 20, ph: "例如 12.34%" },
      { key: "d01_cpa", when: 30, label: "D01 CPA（含單位）", kind: "text", step: 0, max: 20, ph: "例如 TWD 123.45" },
      { key: "d02_ctr", when: 30, label: "D02 CTR（含單位）", kind: "text", step: 0, max: 20, ph: "例如 12.34%" },
      { key: "d02_cpa", when: 30, label: "D02 CPA（含單位）", kind: "text", step: 0, max: 20, ph: "例如 TWD 123.45" },
      { key: "d03_ctr", label: "D03 CTR（含單位）", kind: "text", step: 0, when: 30, max: 20, ph: "例如 12.34%" },
      { key: "d03_cpa", label: "D03 CPA（含單位）", kind: "text", step: 0, when: 30, max: 20, ph: "例如 TWD 123.45" },
      { key: "d04_ctr", label: "D04 CTR（含單位）", kind: "text", step: 0, when: 30, max: 20, ph: "例如 12.34%" },
      { key: "d04_cpa", label: "D04 CPA（含單位）", kind: "text", step: 0, when: 30, max: 20, ph: "例如 TWD 123.45" },
      { key: "now_ctr", label: "本週整體 CTR（用總點擊÷總曝光）", kind: "text", step: 1, when: 30, max: 20 },
      { key: "now_cpa", label: "本週整體 CPA（用總花費÷總轉換）", kind: "text", step: 1, when: 30, max: 20 },
      { key: "prev_ctr", label: "前週整體 CTR", kind: "text", step: 1, when: 30, max: 20 },
      { key: "prev_cpa", label: "前週整體 CPA", kind: "text", step: 1, when: 30, max: 20 },
      { key: "change1", label: "變動一（寫出期間、資料 ID 與數字）", kind: "area", step: 1, when: 30, rows: 3, min: 10, max: 250 },
      { key: "change2", label: "變動二（寫出期間、資料 ID 與數字）", kind: "area", step: 1, when: 30, rows: 3, min: 10, max: 250 },
      { key: "verify", label: "一項後續驗證（要查哪些資料或指標）", kind: "area", step: 1, when: 30, rows: 3, min: 10, max: 250 },
      { key: "pain", label: "這次要改善的環節", kind: "choice", options: WB_OPTIONS.pain, step: 0, when: 15, max: 20 },
      { key: "before", label: "原本完成週報需要幾分鐘", kind: "text", step: 0, when: 15, max: 4 },
      { key: "focus", label: "分析目標", kind: "choice", options: WB_OPTIONS.focus, step: 1, when: 15, max: 30 },
      { key: "format", label: "輸出格式", kind: "choice", options: WB_OPTIONS.format, step: 1, when: 15, max: 30 },
      { key: "executed", label: "已在平台內執行週報分析", kind: "choice", options: ["是"], step: 2, when: 15, max: 4 },
      { key: "verified", label: "D01 的 CPA 驗算結果", kind: "choice", options: WB_OPTIONS.verified, step: 2, when: 15, max: 10 },
      { key: "fixed", label: "已加入人工驗算規則並重新執行", kind: "choice", options: ["是"], step: 2, when: 15, max: 4 },
      { key: "after", label: "AI 協作後（含查核）預估分鐘", kind: "text", step: 3, when: 15, max: 4 },
      ...aiFields(2).map(f => ({ ...f, when: 30 })),
    ],
    demo: {
      pain: "重複計算指標", before: "60", focus: "降低轉換成本（CPA）", format: "重點摘要＋表格", executed: "是", verified: "NT$200", fixed: "是", after: "40",
      d01_ctr: "5.00%", d01_cpa: "TWD 200.00", d02_ctr: "2.00%", d02_cpa: "TWD 400.00",
      d03_ctr: "4.00%", d03_cpa: "TWD 200.00", d04_ctr: "2.50%", d04_cpa: "TWD 250.00",
      now_ctr: "3.00%", now_cpa: "TWD 257.14", prev_ctr: "3.00%", prev_cpa: "TWD 219.44",
      change1: "搜尋：D03（11-16 至 11-22）CTR 4.00% → D01（11-23 至 11-29）5.00%，CPA 維持 TWD 200.00。（示範答案）",
      change2: "社群：D04（11-16 至 11-22）CTR 2.50% → D02（11-23 至 11-29）2.00%，CPA 由 TWD 250.00 升到 TWD 400.00；整體 CPA 由 219.44 升到 257.14，整體取自合計。（示範答案）",
      verify: "下週先查社群渠道 D02 的轉換追蹤與曝光、點擊、轉換口徑，再決定是否調整；不把差異寫成因果。（示範答案）",
      ...AI_DEMO,
    },
    summary: f => f.change1 || (f.focus ? `AI Skill：${f.focus}，${f.format}` : ""),
  },
};

// 空白工作流程卡的欄位與說明（試算表「Workflow Card」分頁）。範例取自試算表的 M04-30 示範。
export const CARD_FIELDS = [
  { key: "name", label: "卡片名稱", hint: "描述下次可重複執行的工作", example: "跨渠道活動 UTM 產製與檢查", kind: "text", max: 60 },
  { key: "source", label: "來源任務", hint: "填寫這張卡片來自哪一項訓練任務", example: "M04-30", kind: "text", max: 20, readonly: true },
  { key: "when", label: "使用時機", hint: "記錄何時啟動及要解決的工作問題", example: "同場活動需由 IG、LINE、EDM 導流時", kind: "area", max: 200 },
  { key: "inputs", label: "輸入清單", hint: "保留欄位名稱或素材參照", example: "原網址、渠道 ID、source、medium、campaign、content", kind: "area", max: 200 },
  { key: "prompt", label: "可重用提示", hint: "用變數保留可替換素材，指明輸出格式", example: "根據 {原網址} 及 {渠道字典} 逐列產出 UTM 連結。保留既有查詢參數，另列各欄與可能錯誤。", kind: "area", max: 500 },
  { key: "steps", label: "執行步驟", hint: "保留 AI 起草與人工查核的順序", example: "確認命名 → 請 AI 起草 → 逐列解析 → 核對字典 → 交付與記錄修正", kind: "area", max: 300 },
  { key: "checks", label: "人工檢查點", hint: "收錄常見錯誤及例外處理", example: "查 lang、必填 UTM、重複鍵與大小寫；有命名衝突就回查渠道字典。", kind: "area", max: 300 },
  { key: "template", label: "輸出範本", hint: "定義可交付格式與必要欄位", example: "追蹤表：渠道 ID、原網址、四個 UTM、標記後網址、查核狀態", kind: "area", max: 300 },
  { key: "tweak", label: "個人化調整", hint: "記錄本次調整與未來要修改的位置", example: "新增渠道時，先由活動負責人確認 source、medium 和 content。", kind: "area", max: 300 },
];
