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

const ONET_SEARCH = {
  label: "O*NET OnLine｜Search Marketing Strategists（13-1161.01）",
  note: "Tasks｜結合關鍵字研究與其他資料理解意圖、規劃數位內容、追蹤與報告、分析網路指標及進行 A/B 優化。",
  url: "https://www.onetonline.org/link/summary/13-1161.01",
};

// AI 實戰工作台的固定四步（15 分鐘版：2／4／5／4 分鐘）
export const WB_STEPS = [{ id: "situation", title: "理解情境" }, { id: "prompt", title: "組裝指令" }, { id: "run", title: "執行與驗證" }, { id: "save", title: "儲存 Skill" }];
export const WB_OPTIONS = {
  pain: ["重複計算指標", "整理報告結論", "核對數字"],
  focus: ["降低轉換成本（CPA）", "比較點擊率（CTR）"],
  format: ["重點摘要＋表格", "主管決策建議＋表格"],
  verified: ["NT$200", "NT$250", "NT$400"],
  vtotal: ["TWD 257.14", "TWD 300.00", "TWD 219.44"],
};
// M04（UTM 追蹤連結）工作台的點選選項；正確答案取自試算表素材（C01、X01）
export const WB_UTM = {
  pain: ["手動拼網址", "核對參數有沒有漏", "渠道命名不一致"],
  focus: ["以渠道字典為準（source／medium／content）", "以原網址保留為準（lang 等既有參數）"],
  format: ["連結＋參數表", "追蹤表（含查核狀態）"],
  vurl: ["lang=zh-tw 被漏掉", "utm_source 大小寫：Instagram 應為 instagram", "utm_medium 應為 social"],
  x01: ["只有 source 大小寫不對", "source 大小寫、campaign 值，以及缺少 utm_content", "只有缺少 utm_content"],
};
const AI_STEP = { id: "ai", title: "記錄 AI 協作與查核" };
const REVIEW_STEP = { id: "review", title: "核對驗收清單並提交" };


// M01（顧客回饋洞察）工作台的點選選項；正確答案取自素材（R01–R08 逐筆分類計數）
export const WB_FEEDBACK = {
  pain: ["整理回饋", "統計次數", "回查證據", "提出待查問題"],
  focus: ["整理各主題的回饋與次數", "找出重複出現的回饋主題", "整理完整回饋的主題分布", "找出可進一步查證的問題"],
  format: ["主題在前：主題／證據 ID／出現次數", "次數在前：出現次數／主題／證據 ID"],
  vcount: ["1 次", "2 次", "3 次"],
  vproduct: ["2 次", "4 次", "3 次"],
};

// M02（品牌社群文案改寫）工作台的點選選項；正確答案取自素材（P01–P04 與 G01–G04 逐條核對）
export const WB_COPY = {
  pain: ["調整語氣", "保留原始資訊", "檢查品牌規則"],
  focus: ["把說明改成親切貼文", "把說明改成平實貼文"],
  format: ["編號在前：ID／改寫文案", "文案在前：改寫文案／ID"],
  vexcl: ["G01：新增素材沒有的商品資訊", "G02：使用禁用的驚嘆號", "G03：結尾沒有固定行動句"],
  vcta: ["G03：結尾沒有固定行動句", "G02：使用禁用的驚嘆號", "G01：新增素材沒有的商品資訊"],
};

// M03（搜尋意圖內容簡報）工作台的點選選項；正確答案依 I01→I02→I03 的字詞規則逐列判定
export const WB_INTENT = {
  pain: ["判斷搜尋需求", "規劃內容重點", "檢查意圖分類"],
  focus: ["依搜尋意圖規劃內容", "把關鍵字整理成簡報"],
  format: ["編號在前：ID／關鍵字／搜尋意圖／建議標題／內容重點", "意圖在前：搜尋意圖／ID／關鍵字／建議標題／內容重點"],
  vcomp: ["資訊型", "比較型", "交易型"],
  vtrans: ["資訊型", "比較型", "交易型"],
};

// M06（單變因 A/B 測試）工作台的點選選項；正確答案由 A、B 欄位逐欄比對得出
export const WB_AB = {
  pain: ["釐清測試目標", "清點版本差異", "檢查單變因"],
  focus: ["確認是否符合單變因", "找出需還原的額外改動"],
  format: ["編號在前：設計 ID／預定測試變因／實際變因數", "數量在前：實際變因數／設計 ID／預定測試變因"],
  vcnt15: ["1 個", "2 個", "3 個"],
  vcnt30: ["1 個", "2 個", "3 個"],
};

export const TASK_DATA = {
  m01: {
    open: true,
    skillId: "m01",
    title: "從顧客回饋萃取洞察",
    workContext: "主管要整理某品牌 A 的顧客回饋，希望知道哪些問題反覆出現，並能回到原始留言查證。",
    materials: [
      { title: "某品牌 A｜顧客回饋摘錄（模擬資料）", lines: [
        "每列為 ID／期間／顧客代稱／回饋原文",
        "R01／11-23 至 11-29／顧客 01／出貨後看不到配送進度，希望能查詢。",
        "R02／11-23 至 11-29／顧客 02／商品頁沒有寫清楚尺寸，希望補上。",
        "R03／11-23 至 11-29／顧客 03／配送進度一直沒有更新，不知道商品送到哪裡。",
        "R04／11-23 至 11-29／顧客 04／客服回覆等了很久，希望能早點收到答覆。",
        "R05／11-23 至 11-29／顧客 05／找不到配送進度的查詢入口。",
        "R06／11-23 至 11-29／顧客 06／商品頁沒有說明材質，希望補上。",
        "R07／11-23 至 11-29／顧客 07／商品頁缺少清潔方式，希望補充。",
        "R08／11-23 至 11-29／顧客 08／客服回覆只有制式文字，沒有回答我的問題。"] },
      { title: "口徑與規則", lines: [
        "品牌、顧客與回饋皆為虛構，僅供練習。",
        "固定分類：原文包含「配送進度」歸為配送進度；包含「商品頁」歸為商品資訊；包含「客服回覆」歸為客服回覆。",
        "本組素材每則回饋只符合一個主題，每個 ID 只計一次。",
        "出現次數是該主題下不重複的回饋 ID 數量，不是關鍵字出現幾次。",
        "證據 ID 由小到大排列；主題固定依配送進度、商品資訊、客服回覆排列。",
        "觀察須附期間或資料 ID；不推論原因，不把回饋則數當成全體顧客比例。",
        "未來換入新資料，若同時符合多個主題或完全不符合，先標記「待人工分類」，不要硬套本練習答案。"] },
    ],
    sourceNote: "整理原始資料、標記分類及回查證據的做法；本練習的回饋、固定分類與計數規則為原創教學設計。",
    sources: [
      { label: "Nielsen Norman Group｜Analyze Qualitative Data: Thematic Analysis", note: "參考其整理原始資料、標記分類及回查證據的做法。", url: "https://www.nngroup.com/articles/thematic-analysis/" },
    ],
    flow: "讀取原始回饋 → 依規則分類 → 列出證據 ID 並重算次數 → 寫出觀察與待查問題。",
    versions: {
      15: {
        code: "M01-15", title: "建立 AI 輔助回饋分類與驗算工作流程", brief: "用少量回饋練習分類，再用原始 ID 檢查 AI 是否數錯。",
        workbench: true,
        rows: ["R01", "R02", "R03", "R04"],
        aiSteps: "2 分理解情境 → 4 分組裝指令 → 5 分平台內執行與驗證 → 4 分儲存與重用。",
        deliverable: "一份修正後的回饋主題統計表、一句附證據的觀察，以及可重用的 Skill。",
        checklist: [
          { text: "已回查原文，配送進度的次數修正為 2 並重新執行，各主題次數加總等於 4 則。", auto: "m01_wb_verify" },
          { text: "觀察附期間或資料 ID、符合原文，不推論原因，也不泛指全體顧客。", auto: null },
          { text: "分析目標與輸出格式已保存，下次換新回饋可重新使用。", auto: "m01_wb_skill" },
        ],
      },
      30: {
        code: "M01-30", title: "建立 AI 輔助多則回饋洞察與查核工作流程", brief: "整理完整回饋，核對各主題次數與總則數，練習把觀察和後續待查問題分開。",
        workbench: true,
        aiSteps: "5 分理解情境 → 8 分組裝指令 → 10 分平台內執行與驗證 → 7 分儲存與重用。",
        deliverable: "一份修正後的完整主題統計表、一句附證據的觀察、一個待查問題，以及可重用的 Skill。",
        checklist: [
          { text: "已回查原文，商品資訊的次數修正為 3 並重新執行，各主題次數加總等於 8 則，R01 至 R08 各計一次。", auto: "m01_wb30_verify" },
          { text: "觀察附期間或資料 ID、符合原文；待查問題是問句，沒有寫成已確認的原因，也沒有泛指全體顧客。", auto: null },
          { text: "分析目標與輸出格式已保存，下次換新回饋可重新使用。", auto: "m01_wb_skill" },
        ],
      },
    },
    steps: [{ id: "work", title: "完成回饋分類" }, AI_STEP, REVIEW_STEP],
    fields: [
      { key: "pain", label: "這次要改善的環節", kind: "choice", options: WB_FEEDBACK.pain, step: 0, max: 20 },
      { key: "before", label: "原本完成這份回饋整理需要幾分鐘", kind: "text", step: 0, max: 4 },
      { key: "focus", label: "分析目標", kind: "choice", options: WB_FEEDBACK.focus, step: 1, max: 30 },
      { key: "format", label: "輸出格式", kind: "choice", options: WB_FEEDBACK.format, step: 1, max: 40 },
      { key: "executed", label: "已在平台內執行回饋分類", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "vcount", label: "配送進度的出現次數", kind: "choice", options: WB_FEEDBACK.vcount, step: 2, when: 15, max: 6 },
      { key: "vproduct", label: "商品資訊的出現次數", kind: "choice", options: WB_FEEDBACK.vproduct, step: 2, when: 30, max: 6 },
      { key: "fixed", label: "已加入驗算規則並重新執行", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "after", label: "AI 協作後（含查核）預估分鐘", kind: "text", step: 3, max: 4 },
    ],
    demo: {
      pain: "統計次數", before: "20", focus: WB_FEEDBACK.focus[0], format: WB_FEEDBACK.format[0], executed: "是", vcount: "2 次", fixed: "是", after: "12",
    },
    demo30: { pain: "提出待查問題", before: "40", focus: WB_FEEDBACK.focus[3], vproduct: "3 次", after: "25" },
    summary: f => (f.focus ? `回饋 Skill：${f.focus}` : ""),
  },

  m02: {
    open: true,
    skillId: "m02",
    title: "品牌社群文案改寫",
    workContext: "主管要把某居家品牌 A 的商品說明改成社群貼文，希望語氣親切、資訊正確，而且符合品牌規則。",
    materials: [
      { title: "某居家品牌 A｜社群改寫素材與品牌規則（模擬資料）", lines: [
        "每列為 ID／商品代稱／原始說明／固定行動句",
        "P01／商品 A／布面收納袋，可摺疊收起。／查看商品資訊",
        "P02／商品 B／桌面收納盤，可放置文具。／查看商品資訊",
        "P03／商品 C／杯墊組，可用清水擦拭。／查看商品資訊",
        "P04／商品 D／掛式收納袋，可掛在門後。／查看商品資訊"] },
      { title: "品牌規則", lines: [
        "每列為 規則 ID／品牌規則",
        "G01／只使用對應資料列已有的商品資訊，不新增價格、促銷、材質或功效。",
        "G02／不使用全形驚嘆號「！」或半形驚嘆號「!」。",
        "G03／每則結尾固定使用「查看商品資訊」，不可換成其他行動句；行動句後可加句號。",
        "G04／語氣親切、平實，不使用催促、貶低或誇大功效的文字。"] },
      { title: "口徑與規則", lines: [
        "品牌、商品代稱與情境皆為虛構；本練習不使用真實帳號或對外發布。",
        "每個商品 ID 輸出一則文案，ID 由小到大排列，不混用不同列的商品資訊。",
        "G02 以逐字掃描「！」與「!」判定，兩種字元出現次數相加須為零。",
        "G03 只接受結尾「查看商品資訊」或「查看商品資訊。」；其他行動句均不符合。",
        "G01、G04 由學員回查原始說明及語氣；本題唯一故意錯誤只涉及 G02 或 G03。",
        "禁用字元出現在規則說明及錯誤樣本，是教學展示，不是可發布的文案。",
        "本練習的文字規則是品牌自行設定，不代表法規判斷或所有品牌都適用。"] },
    ],
    sourceNote: "品牌語氣可從正式程度、尊重程度與熱情程度等面向設定；本練習的商品與 G01 至 G04 為原創教學規則。",
    sources: [
      { label: "Nielsen Norman Group｜The Four Dimensions of Tone of Voice", note: "參考文字語氣可從正式程度、尊重程度與熱情程度等面向設定。", url: "https://www.nngroup.com/articles/tone-of-voice-dimensions/" },
    ],
    flow: "讀取商品原始說明 → 套用品牌語氣與固定行動句 → 逐條查核規則 → 儲存改寫流程。",
    versions: {
      15: {
        code: "M02-15", title: "建立 AI 輔助品牌文案改寫流程", brief: "改寫少量商品文案，對照品牌規則找出禁用字元。",
        workbench: true,
        rows: ["P01", "P02"],
        aiSteps: "2 分理解情境 → 4 分組裝指令 → 5 分平台內執行與驗證 → 4 分儲存與重用。",
        deliverable: "修正後的商品社群文案表、一句查核觀察，以及可重用的品牌改寫 Skill。",
        checklist: [
          { text: "已找出 P01 違反 G02（使用禁用的驚嘆號），修正後重新執行，兩則文案都沒有驚嘆號且結尾符合 G03。", auto: "m02_wb_verify" },
          { text: "文案特點能回查同 ID 的原始說明；沒有新增資訊，語氣親切、平實，觀察句附資料 ID。", auto: null },
          { text: "目標與格式已保存，下次換商品可重新使用。", auto: "m02_wb_skill" },
        ],
      },
      30: {
        code: "M02-30", title: "建立 AI 輔助多商品文案查核流程", brief: "改寫多則商品文案，逐列核對資訊、語氣與固定行動句。",
        workbench: true,
        aiSteps: "5 分理解情境 → 8 分組裝指令 → 10 分平台內執行與驗證 → 7 分儲存與重用。",
        deliverable: "修正後的商品社群文案表、一句查核觀察，以及可重用的品牌改寫 Skill。",
        checklist: [
          { text: "已找出 P03 違反 G03（結尾不是固定行動句），修正後重新執行，四則文案都沒有驚嘆號且結尾符合 G03。", auto: "m02_wb30_verify" },
          { text: "文案特點能回查同 ID 的原始說明；沒有新增資訊，語氣親切、平實，觀察句附資料 ID。", auto: null },
          { text: "目標與格式已保存，下次換商品可重新使用。", auto: "m02_wb_skill" },
        ],
      },
    },
    steps: [{ id: "work", title: "完成文案改寫" }, AI_STEP, REVIEW_STEP],
    fields: [
      { key: "pain", label: "這次要改善的環節", kind: "choice", options: WB_COPY.pain, step: 0, max: 20 },
      { key: "before", label: "原本完成這份文案改寫需要幾分鐘", kind: "text", step: 0, max: 4 },
      { key: "focus", label: "改寫目標", kind: "choice", options: WB_COPY.focus, step: 1, max: 30 },
      { key: "format", label: "輸出格式", kind: "choice", options: WB_COPY.format, step: 1, max: 40 },
      { key: "executed", label: "已在平台內執行文案改寫", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "vexcl", label: "P01 違反的品牌規則", kind: "choice", options: WB_COPY.vexcl, step: 2, when: 15, max: 40 },
      { key: "vcta", label: "P03 違反的品牌規則", kind: "choice", options: WB_COPY.vcta, step: 2, when: 30, max: 40 },
      { key: "fixed", label: "已加入驗算規則並重新執行", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "after", label: "AI 協作後（含查核）預估分鐘", kind: "text", step: 3, max: 4 },
    ],
    demo: {
      pain: "檢查品牌規則", before: "20", focus: WB_COPY.focus[0], format: WB_COPY.format[0], executed: "是", vexcl: WB_COPY.vexcl[1], fixed: "是", after: "12",
    },
    demo30: { before: "40", vcta: WB_COPY.vcta[0], after: "25" },
    summary: f => (f.focus ? `文案 Skill：${f.focus}` : ""),
  },

  m03: {
    open: true,
    skillId: "m03",
    title: "把搜尋意圖轉成內容簡報",
    workContext: "主管要為某生活用品品牌 A 規劃內容，希望先看懂搜尋者想解決什麼，再決定文章要回答哪些問題。",
    materials: [
      { title: "搜尋關鍵字與內容簡報素材（模擬資料）", lines: [
        "每列為 ID／關鍵字",
        "K01／保溫杯怎麼清洗",
        "K02／玻璃杯與保溫杯比較",
        "K03／保溫杯哪裡買",
        "K04／保溫杯材質差異",
        "K05／保溫杯如何除味",
        "K06／保溫杯線上購買"] },
      { title: "意圖分類規則", lines: [
        "每列為 規則 ID／意圖／本練習判斷標準",
        "I01／交易型／包含「哪裡買」或「購買」，想找購買入口。",
        "I02／比較型／不符合 I01，且包含「比較」或「差異」，想了解選項不同之處。",
        "I03／資訊型／不符合 I01、I02，且包含「怎麼」或「如何」，想知道做法。"] },
      { title: "口徑與規則", lines: [
        "品牌與需求皆為虛構；保溫杯、玻璃杯為通用商品類別，不是品牌商品名稱。關鍵字不是實際搜尋量報表。",
        "依 I01 → I02 → I03 的優先順序判定；符合前一條就停止，因此每個關鍵字只有一個分類。",
        "本組素材每列均符合規則；不要依個人猜測改分類。新資料完全不符合時須標記「待人工判讀」。",
        "依 ID 由小到大排列，每列產出意圖、建議標題與內容重點；重點只是規劃方向，不是已查證的商品知識。",
        "資訊型重點放在做法；比較型重點放在比較條件；交易型重點放在購買入口與下單前確認事項。",
        "本練習的字詞規則是為了讓新手練習查核；真實搜尋意圖仍需研究搜尋結果與受眾，不能只靠關鍵字判定。",
        "不捏造搜尋量、排名、銷售或商品規格，不推論成效。"] },
    ],
    sourceNote: "內容應幫助目標讀者完成需求；本練習的意圖分類、字詞規則與範例均為原創教學設計，不是該來源的官方分類表。",
    sources: [
      { label: "Google Search Central｜Creating helpful, reliable, people-first content", note: "參考內容應幫助目標讀者完成需求的原則。", url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content" },
    ],
    flow: "讀取關鍵字 → 依定義判斷搜尋意圖 → 組成標題與內容重點 → 對照規則查核並儲存簡報流程。",
    versions: {
      15: {
        code: "M03-15", title: "建立 AI 輔助搜尋意圖簡報流程", brief: "用少量關鍵字練習意圖分類，並規劃對應的內容方向。",
        workbench: true,
        rows: ["K01", "K02"],
        aiSteps: "2 分理解情境 → 4 分組裝指令 → 5 分平台內執行與驗證 → 4 分儲存與重用。",
        deliverable: "修正後的搜尋意圖與內容簡報表、一句附 ID 的觀察，以及可重用的 Skill。",
        checklist: [
          { text: "已依 I01 至 I03 對照關鍵字，把 K02 修正為比較型並重新執行，2 個 ID 各出現一次。", auto: "m03_wb_verify" },
          { text: "標題與內容重點符合該意圖，觀察附 ID，且沒有把規劃方向寫成已查證事實或成效。", auto: null },
          { text: "目標與格式已保存，下次換關鍵字可重新使用。", auto: "m03_wb_skill" },
        ],
      },
      30: {
        code: "M03-30", title: "建立 AI 輔助多意圖內容簡報流程", brief: "整理完整關鍵字，區分做法、比較與購買需求，再形成內容簡報。",
        workbench: true,
        aiSteps: "5 分理解情境 → 8 分組裝指令 → 10 分平台內執行與驗證 → 7 分儲存與重用。",
        deliverable: "修正後的搜尋意圖與內容簡報表、一句附 ID 的觀察，以及可重用的 Skill。",
        checklist: [
          { text: "已依 I01 至 I03 對照關鍵字，把 K03 修正為交易型並重新執行，6 個 ID 各出現一次。", auto: "m03_wb30_verify" },
          { text: "標題與內容重點符合該意圖，觀察附 ID，且沒有把規劃方向寫成已查證事實或成效。", auto: null },
          { text: "目標與格式已保存，下次換關鍵字可重新使用。", auto: "m03_wb_skill" },
        ],
      },
    },
    steps: [{ id: "work", title: "完成意圖簡報" }, AI_STEP, REVIEW_STEP],
    fields: [
      { key: "pain", label: "這次要改善的環節", kind: "choice", options: WB_INTENT.pain, step: 0, max: 20 },
      { key: "before", label: "原本完成這份內容簡報需要幾分鐘", kind: "text", step: 0, max: 4 },
      { key: "focus", label: "分析目標", kind: "choice", options: WB_INTENT.focus, step: 1, max: 30 },
      { key: "format", label: "輸出格式", kind: "choice", options: WB_INTENT.format, step: 1, max: 60 },
      { key: "executed", label: "已在平台內執行意圖分類", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "vcomp", label: "K02 的搜尋意圖", kind: "choice", options: WB_INTENT.vcomp, step: 2, when: 15, max: 10 },
      { key: "vtrans", label: "K03 的搜尋意圖", kind: "choice", options: WB_INTENT.vtrans, step: 2, when: 30, max: 10 },
      { key: "fixed", label: "已加入驗算規則並重新執行", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "after", label: "AI 協作後（含查核）預估分鐘", kind: "text", step: 3, max: 4 },
    ],
    demo: {
      pain: "檢查意圖分類", before: "20", focus: WB_INTENT.focus[0], format: WB_INTENT.format[0], executed: "是", vcomp: "比較型", fixed: "是", after: "12",
    },
    demo30: { before: "40", vtrans: "交易型", after: "25" },
    summary: f => (f.focus ? `搜尋意圖 Skill：${f.focus}` : ""),
  },

  m06: {
    open: true,
    skillId: "m06",
    title: "規劃單變因 A/B 測試",
    workContext: "主管想檢查活動頁的單一設計改動，但要先確認兩組版本沒有同時改動其他項目。",
    materials: [
      { title: "某課程品牌 A｜活動頁版本差異表（模擬資料）", lines: [
        "每列為 設計 ID／欄位／A 組／B 組",
        "S01／主標題／認識社群貼文規劃／練習社群貼文規劃",
        "S01／按鈕文字／查看課程內容／查看練習內容",
        "S01／按鈕顏色／深藍／深藍",
        "S01／主視覺代號／素材甲／素材甲",
        "S01／到達頁代號／課程頁甲／課程頁甲",
        "S02／主標題／認識社群貼文規劃／認識社群貼文規劃",
        "S02／按鈕文字／查看課程內容／查看練習內容",
        "S02／按鈕顏色／深藍／暖橘",
        "S02／主視覺代號／素材甲／素材乙",
        "S02／到達頁代號／課程頁甲／課程頁甲"] },
      { title: "預定測試變因與主要指標", lines: [
        "每列為 設計 ID／預定測試變因／主要指標",
        "S01／主標題／活動頁按鈕點擊率",
        "S02／按鈕顏色／活動頁按鈕點擊率"] },
      { title: "口徑與規則", lines: [
        "品牌、頁面與素材代稱皆為虛構；圖片僅以文字代號表示，不使用任何圖片或 Logo。",
        "共同設定：兩個設計分開檢查，不互相比較；正式測試預定以訪客為單位隨機等分 A、B 組，同一訪客固定版本、同時開始與結束，其他流量條件一致。本題沒有實際流量或測試結果。",
        "本題限定「單變因」：每個設計的 A、B 組只能有一個欄位不同，且必須是預定測試變因。",
        "以素材列出的欄位為計數單位。同一欄位不論改幾個字，都只計一個變因；不同欄位各計一個。",
        "A、B 文字或代號完全相同記為 0，不同記為 1；實際變因數為各欄位差異記號加總。",
        "預定測試變因及主要指標是設計說明，不重複計入版本差異。",
        "修正建議保留預定變因的 B 組值，其餘不同欄位還原為 A 組值。",
        "本題無流量數據，不計算點擊率或宣稱勝出版本。",
        "「只改一個變因」是本練習的要求，不表示所有 A/B 測試都只能比較單一欄位。",
        "輸出修正的是 AI 對差異數的判讀；原始素材保留不動，修正設計另以建議文字交付，不混成同一次更動。"] },
    ],
    sourceNote: "參考比較版本、預先設定目標與隨機分組的概念；本練習的單變因限制、版本與差異計數方式為原創教學設計，未沿用來源的醫療案例。",
    sources: [
      { label: "GOV.UK｜A/B testing and other comparative studies", note: "參考比較版本、預先設定目標與隨機分組的概念。", url: "https://www.gov.uk/guidance/ab-testing-comparative-studies" },
    ],
    flow: "確認測試目標 → 逐欄比較 A、B 版本 → 清點變因並提出還原建議 → 儲存測試設計查核流程。",
    versions: {
      15: {
        code: "M06-15", title: "建立 AI 輔助單變因測試查核流程", brief: "逐欄比較單一設計的版本差異，找出被漏算的變因。",
        workbench: true,
        rows: ["S01"],
        aiSteps: "2 分理解情境 → 4 分組裝指令 → 5 分平台內執行與驗證 → 4 分儲存與重用。",
        deliverable: "修正後的變因數查核表、還原建議、一句觀察，以及可重用的 Skill。",
        checklist: [
          { text: "已逐欄比對，S01 的實際變因數修正為 2（主標題與按鈕文字）並重新執行。", auto: "m06_wb_verify" },
          { text: "還原建議保留預定變因，只把額外改動還原；觀察附設計 ID，沒有宣稱測試成效或勝出版本。", auto: null },
          { text: "目標與格式已保存，下次換版本可重新使用。", auto: "m06_wb_skill" },
        ],
      },
      30: {
        code: "M06-30", title: "建立 AI 輔助多設計單變因查核流程", brief: "分別比較兩個設計，檢查 AI 是否把多項改動誤判為單變因。",
        workbench: true,
        aiSteps: "5 分理解情境 → 8 分組裝指令 → 10 分平台內執行與驗證 → 7 分儲存與重用。",
        deliverable: "修正後的變因數查核表、還原建議、一句觀察，以及可重用的 Skill。",
        checklist: [
          { text: "已逐欄比對，S01、S02 的實際變因數依序修正為 2、3 並重新執行。", auto: "m06_wb30_verify" },
          { text: "還原建議保留預定變因，只把額外改動還原；觀察附設計 ID，沒有宣稱測試成效或勝出版本。", auto: null },
          { text: "目標與格式已保存，下次換版本可重新使用。", auto: "m06_wb_skill" },
        ],
      },
    },
    steps: [{ id: "work", title: "完成測試設計查核" }, AI_STEP, REVIEW_STEP],
    fields: [
      { key: "pain", label: "這次要改善的環節", kind: "choice", options: WB_AB.pain, step: 0, max: 20 },
      { key: "before", label: "原本完成這份測試設計查核需要幾分鐘", kind: "text", step: 0, max: 4 },
      { key: "focus", label: "分析目標", kind: "choice", options: WB_AB.focus, step: 1, max: 30 },
      { key: "format", label: "輸出格式", kind: "choice", options: WB_AB.format, step: 1, max: 60 },
      { key: "executed", label: "已在平台內執行變因查核", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "vcnt15", label: "S01 實際改了幾個變因", kind: "choice", options: WB_AB.vcnt15, step: 2, when: 15, max: 6 },
      { key: "vcnt30", label: "S02 實際改了幾個變因", kind: "choice", options: WB_AB.vcnt30, step: 2, when: 30, max: 6 },
      { key: "fixed", label: "已加入驗算規則並重新執行", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "after", label: "AI 協作後（含查核）預估分鐘", kind: "text", step: 3, max: 4 },
    ],
    demo: {
      pain: "檢查單變因", before: "20", focus: WB_AB.focus[0], format: WB_AB.format[0], executed: "是", vcnt15: "2 個", fixed: "是", after: "12",
    },
    demo30: { before: "40", vcnt30: "3 個", after: "25" },
    summary: f => (f.focus ? `A/B 測試 Skill：${f.focus}` : ""),
  },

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
    brandNote: "素材中的平台名稱（Instagram、LINE 等）只是練習用的常見渠道名稱，課堂練習・非官方合作。",
    sources: [
      ONET_SEARCH,
      { label: "Google Analytics 說明｜網址產生器：透過自訂網址收集廣告活動資料", note: "「在網址中加入 UTM 參數」及「最佳做法」｜source、medium、campaign 及素材區分的 content。", url: "https://support.google.com/analytics/answer/10917952?hl=zh-Hant" },
    ],
    flow: "確認網址與命名 → 逐筆加參數 → 解析核對 → 交付追蹤表。",
    versions: {
      15: {
        code: "M04-15", title: "建立 AI 輔助 UTM 追蹤連結工作流程", brief: "在平台內請 AI 教練帶你組指令、產生 C01 連結、逐欄查錯，並把做法存成可重複使用的 Skill。",
        workbench: true,
        aiSteps: "3 分理解情境 → 5 分組裝指令 → 5 分平台內執行與驗證 → 2 分儲存與重用。",
        deliverable: "一份可重用的 UTM 連結 Skill（指令、查核規則、輸出格式）＋ C01 的查錯紀錄。",
        checklist: [
          { text: "C01 連結已逐欄解析：utm_source 修正為小寫 instagram，lang=zh-tw 保留，並重新執行。", auto: "m04_wb_verify" },
          { text: "每個參數的用途與值都和素材一致，並能說明如何確認原網址的 lang 仍在。", auto: null },
          { text: "參數重點與輸出格式已保存，新增渠道時可重新使用。", auto: "m04_wb_skill" },
        ],
      },
      30: {
        code: "M04-30", title: "建立跨渠道 UTM 追蹤表工作流程", brief: "在平台內請 AI 教練完成 C01–C03 追蹤表，逐欄查錯，並診斷 X01 錯誤網址。",
        workbench: true,
        aiSteps: "5 分理解情境 → 8 分組裝指令 → 10 分平台內執行與驗證 → 7 分儲存與重用。",
        deliverable: "一份可重用的跨渠道 UTM Skill（指令、查核規則、追蹤表格式）＋ C01 查錯與 X01 錯因紀錄。",
        checklist: [
          { text: "C01–C03 追蹤表已逐列解析，utm_source 大小寫錯誤已修正並重新執行，原網址 lang 保留。", auto: "m04_wb_verify" },
          { text: "X01 錯因完整指出 source 大小寫、campaign 值與缺少 utm_content。", auto: "m04_wb_x01" },
          { text: "參數重點與輸出格式已保存，新增渠道時可重新使用。", auto: "m04_wb_skill" },
        ],
      },
    },
    steps: [{ id: "work", title: "完成追蹤連結" }, AI_STEP, REVIEW_STEP],
    fields: [
      { key: "pain", label: "這次要改善的環節", kind: "choice", options: WB_UTM.pain, step: 0, max: 30 },
      { key: "before", label: "原本完成這份追蹤連結需要幾分鐘", kind: "text", step: 0, max: 4 },
      { key: "focus", label: "指令重點", kind: "choice", options: WB_UTM.focus, step: 1, max: 40 },
      { key: "format", label: "輸出格式", kind: "choice", options: WB_UTM.format, step: 1, max: 30 },
      { key: "executed", label: "已在平台內執行 UTM 連結產生", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "vurl", label: "C01 連結的錯誤", kind: "choice", options: WB_UTM.vurl, step: 2, max: 60 },
      { key: "x01", label: "X01 的錯因", kind: "choice", options: WB_UTM.x01, step: 2, when: 30, max: 60 },
      { key: "fixed", label: "已加入人工查核規則並重新執行", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "after", label: "AI 協作後（含查核）預估分鐘", kind: "text", step: 3, max: 4 },
    ],
    demo: {
      pain: "手動拼網址", before: "30", focus: WB_UTM.focus[0], format: WB_UTM.format[1], executed: "是",
      vurl: WB_UTM.vurl[1], x01: WB_UTM.x01[1], fixed: "是", after: "20",
    },
    summary: f => (f.focus ? `UTM Skill：${f.format}` : ""),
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
        code: "M05-30", title: "建立週對週 AI 週報工作流程", brief: "在平台內請 AI 教練比對兩週四列渠道與整體指標，驗算整體 CPA，並把做法存成可重複使用的 Skill。",
        workbench: true,
        aiSteps: "5 分理解兩期情境 → 8 分組裝指令 → 10 分平台內執行與驗證 → 7 分儲存與重用。",
        deliverable: "一份可重用的週對週 AI 週報 Skill（指令、整體指標驗算規則、輸出格式）＋ 本週整體 CPA 的驗算紀錄。",
        checklist: [
          { text: "本週整體 CPA 已用總花費÷總轉換驗算為 TWD 257.14，並修正 AI 平均各渠道 CPA 的錯誤後重新執行。", auto: "m05_wb30_verify" },
          { text: "報告觀察寫明兩期期間與渠道、附有效資料 ID（D01–D04），沒有把差異寫成因果。", auto: null },
          { text: "分析目標與輸出格式已保存，下週可換新資料重新使用。", auto: "m05_wb_skill" },
        ],
      },
    },
    steps: [{ id: "calc", title: "重算渠道指標" }, { id: "write", title: "寫出變動與下一步" }, AI_STEP, REVIEW_STEP],
    fields: [
      { key: "pain", label: "這次要改善的環節", kind: "choice", options: WB_OPTIONS.pain, step: 0, max: 20 },
      { key: "before", label: "原本完成週報需要幾分鐘", kind: "text", step: 0, max: 4 },
      { key: "focus", label: "分析目標", kind: "choice", options: WB_OPTIONS.focus, step: 1, max: 30 },
      { key: "format", label: "輸出格式", kind: "choice", options: WB_OPTIONS.format, step: 1, max: 30 },
      { key: "executed", label: "已在平台內執行週報分析", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "verified", label: "D01 的 CPA 驗算結果", kind: "choice", options: WB_OPTIONS.verified, step: 2, when: 15, max: 10 },
      { key: "vtotal", label: "本週整體 CPA 驗算結果", kind: "choice", options: WB_OPTIONS.vtotal, step: 2, when: 30, max: 12 },
      { key: "fixed", label: "已加入人工驗算規則並重新執行", kind: "choice", options: ["是"], step: 2, max: 4 },
      { key: "after", label: "AI 協作後（含查核）預估分鐘", kind: "text", step: 3, max: 4 },
    ],
    demo: {
      pain: "重複計算指標", before: "60", focus: "降低轉換成本（CPA）", format: "重點摘要＋表格", executed: "是", verified: "NT$200", vtotal: "TWD 257.14", fixed: "是", after: "40",
    },
    summary: f => (f.focus ? `AI Skill：${f.focus}，${f.format}` : ""),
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
