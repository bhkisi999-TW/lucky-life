export const topics = {
  ai: { label: "AI 技能", mark: "AI" },
  reading: { label: "閱讀", mark: "讀" },
  life: { label: "生活探索", mark: "日" },
  health: { label: "健康", mark: "動" },
  career: { label: "職涯", mark: "職" },
};

export const rarity = {
  common: { label: "普通", weight: 75 },
  rare: { label: "稀有", weight: 20 },
  limited: { label: "限定", weight: 5 },
};

export const missions = [
  {
    id: "ai-tool", topic: "ai", rarity: "common", title: "AI 工具初體驗", minutes: 30, coins: 35,
    desc: "選一個 AI 工具，做出一份能實際使用的小作品。", skill: "AI 工具應用",
    steps: ["找一件小事，例如把公開的活動資訊整理成三點。", "用 AI 工具試做一版，核對至少一處內容。", "記下你改了什麼，以及最後完成的成果。"],
    example: ["用 AI 整理公開活動資訊，再對照原文修正時間。", "完成一份經過核對的三點活動摘要。"],
  },
  {
    id: "ai-compare", topic: "ai", rarity: "rare", title: "提示詞對照實驗", minutes: 25, coins: 35,
    desc: "用兩種提示做同一件事，比較哪個版本更能解決問題。", skill: "實驗與結果評估",
    steps: ["選一個公開資料的小任務。", "試做兩版，改變一個提示條件。", "記下差異，以及你採用哪一版。"],
    example: ["用同一段公開文字，比較一般摘要和限定三項欄位的摘要。", "留下兩版比較，保留可直接貼進表格的版本。"],
  },
  {
    id: "ai-guide", topic: "ai", rarity: "limited", title: "把 AI 工作流教給別人", minutes: 30, coins: 35,
    desc: "做一張同學可以照著操作的 AI 工具操作卡。", skill: "工作流程設計",
    steps: ["選一個能省下重複操作的 AI 用法。", "寫三步操作方式，加入一個品質檢查。", "記下這張卡能幫人完成什麼。"],
    example: ["用公開範例測試 AI 摘要，整理提示、檢查和輸出三步。", "完成一張三步操作卡，附上一個摘要核對範例。"],
  },
  {
    id: "read-micro", topic: "reading", rarity: "common", title: "閱讀微挑戰", minutes: 20, coins: 20,
    desc: "讀 10 頁或一篇短文，留下一個想帶走的想法。", skill: "重點摘錄",
    steps: ["選一份手邊的讀物，場地可以在家、圖書館或咖啡店。", "讀 10 頁或讀完一篇短文。", "用自己的話寫下心得與一個用法。"],
    example: ["讀完一篇談時間安排的短文，摘出一個適用在小組討論的做法。", "寫成一則心得，下次討論先用一分鐘確認議程。"],
  },
  {
    id: "read-question", topic: "reading", rarity: "rare", title: "帶著一個問題去讀", minutes: 25, coins: 25,
    desc: "先寫下你想弄懂的一個問題，再去讀一段相關內容。", skill: "問題釐清",
    steps: ["寫下一個可以回答的小問題。", "讀一篇短文或一節書，找出對應線索。", "把找到的答案濃縮成兩句。"],
    example: ["帶著「如何讓筆記下次找得到」的問題讀完一篇短文。", "整理兩個做法，決定用主題詞和日期命名筆記。"],
  },
  {
    id: "read-card", topic: "reading", rarity: "limited", title: "做一張閱讀分享卡", minutes: 30, coins: 25,
    desc: "把讀到的觀念變成一張可以分享的重點卡。", skill: "資訊轉譯",
    steps: ["閱讀一篇短文或 10 頁書。", "挑一個想法，用例子解釋它。", "保留來源名稱與你的摘要。"],
    example: ["閱讀一篇溝通文章，找出可用在會議的觀念並自寫範例。", "整理成一張重點卡，包含「先重述再提問」的對話範例。"],
  },
  {
    id: "desk", topic: "life", rarity: "common", title: "桌面微整理", minutes: 10, coins: 15,
    desc: "把手邊五樣物品重新分類，測試能不能更快找到。", skill: "歸納整理",
    steps: ["挑五樣小物。", "選一種分類規則整理。", "測試是否能更快找到一項常用物。"],
    example: ["用使用頻率重分五樣桌面物品。", "常用筆可在五秒內找到。"],
  },
  {
    id: "drink", topic: "life", rarity: "rare", title: "探索一杯新飲品", minutes: 40, coins: 25,
    desc: "用現有材料或到喜歡的店試一種新搭配。", skill: "觀察與比較",
    steps: ["挑一種之前沒試過的口味。", "選擇手邊材料或自願購買。", "用一句話描述和原本口味的差異。"],
    example: ["用手邊茶葉試做一杯冷泡茶。", "記下浸泡時間與苦味差異，保留想再試的比例。"],
  },
  {
    id: "city", topic: "health", rarity: "common", title: "城市微健走", minutes: 30, coins: 30,
    desc: "走一段平常沒走過的路，記下一個沿途觀察。", skill: "觀察紀錄",
    steps: ["選一段安全、能步行 30 分鐘的路線。", "完成步行並留意環境。", "記下一個你注意到的差異。"],
    example: ["沿校園外圍走一圈，留意路線上的遮蔭。", "記下兩段較有樹蔭的步道，下次可以避開曝曬。"],
  },
  {
    id: "stretch", topic: "health", rarity: "common", title: "今日伸展挑戰", minutes: 10, coins: 15,
    desc: "安排十分鐘做自己熟悉、舒服的伸展。", skill: "時間規劃",
    steps: ["選一組熟悉的伸展動作。", "在安全舒適的範圍進行。", "回報完成的時間和項目。"],
    example: ["在休息時間安排十分鐘做熟悉的伸展。", "完成兩組肩頸和下肢伸展。"],
  },
  {
    id: "career-check-in-reminder", topic: "career", rarity: "common", title: "幫活動新手寫一則報到提醒", minutes: 5, coins: 15,
    desc: "你是社區活動的小幫手。第一次來的志工傳訊息問你：「我幾點要到？去哪裡報到？要帶什麼？」",
    skill: "擷取關鍵資訊",
    steps: ["從公告找出報到時間、地點和要帶的東西。", "寫一句話回覆志工。"],
    practice: {
      role: "活動行政",
      source: "情境練習",
      notice: "週六下午 1 點 30 分，請志工到社區活動中心 1 樓服務台報到，並攜帶水壺。下午 2 點開始活動，結束後會合照。",
      prompt: "寫一句話回覆志工",
      example: "週日上午 9 點到圖書館門口報到，記得帶筆。",
      action: "閱讀活動公告，整理報到時間、地點和應帶物品",
    },
  },
  {
    id: "resume", topic: "career", rarity: "common", title: "履歷亮點挖掘", minutes: 20, coins: 30,
    desc: "挑一件做過的事，寫下你的具體貢獻。", skill: "成果表達",
    steps: ["挑一個小組、課程或生活經驗。", "寫下你負責的動作。", "以可確認的結果收尾。"],
    example: ["把小組的需求整理成一張待辦表，和同學確認分工。", "在一場會議內確認三項交付與負責人。"],
  },
  {
    id: "portfolio", topic: "career", rarity: "limited", title: "整理一頁作品介紹", minutes: 90, coins: 40,
    desc: "整理一件做完的小作品，讓第一次看的人明白你的貢獻。", skill: "作品溝通",
    steps: ["挑一件能公開介紹的作品。", "用一頁描述目標、你的做法與結果。", "找一個可以量化或重現的成果。"],
    example: ["選一份課程作品，用一頁說明需求、資料整理和圖表設計。", "交付一頁作品介紹，列出兩項可重現的操作結果。"],
  },
];

export const coupons = [
  { id: "coffee", topic: "reading", mark: "☕", name: "咖啡店飲品折抵 NT$30", cost: 20, merchant: "示範咖啡店" },
  { id: "books", topic: "reading", mark: "📚", name: "書店購書折抵 NT$50", cost: 30, merchant: "示範書店" },
  { id: "workshop", topic: "ai", mark: "✧", name: "AI 入門工作坊體驗券", cost: 35, merchant: "示範學習教室" },
];

export const resources = {
  ai: {
    before: [
      { type: "工具", title: "ChatGPT 網頁版", desc: "拿公開資料做一版摘要，再自行核對結果。", source: "OpenAI", url: "https://chatgpt.com/" },
    ],
    after: [
      { type: "公司", title: "彩蛋島科技（虛構企業）", desc: "課堂示範用的虛構公司，設定為協助小型店家導入 AI 工具的團隊。" },
      { type: "職涯", title: "AI 應用助理（模擬職缺）", desc: "課堂示範用，並非真實徵才。設定工作為整理資料、測試提示詞與撰寫操作說明。" },
      { type: "課程", title: "生成式 AI 基礎", desc: "延伸了解提示詞、語言模型與使用情境。", source: "Microsoft Learn", url: "https://learn.microsoft.com/zh-tw/training/modules/fundamentals-generative-ai/" },
    ],
  },
  reading: {
    before: [
      { type: "場域", title: "在家或圖書館閱讀", desc: "用手邊的讀物就可以開始。" },
      { type: "場域", title: "書店或咖啡店", desc: "想換個環境時可自行找喜歡的店，消費由你決定。" },
    ],
    after: [],
  },
};
