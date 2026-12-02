// 正式 MVP 題庫：與 Google Sheets missions 工作表 10 筆 active 任務對齊。
export const topics = {
  ai: { label: "AI 技能", mark: "AI" },
  reading: { label: "閱讀", mark: "讀" },
};

export const rarity = {
  common: { label: "普通", weight: 75 },
  rare: { label: "稀有", weight: 20 },
  limited: { label: "限定", weight: 5 },
};

export const missions = [
  {
    id: "ai-tool", topic: "ai", rarity: "common", title: "AI 工具初體驗", minutes: 30, coins: 35,
    desc: "找一件小事，用 AI 工具完成初稿，核對內容並保留成果。", skill: "工具實作",
    steps: ["找一件小事，例如把公開的活動資訊整理成三點", "用 AI 工具試做一版，核對至少一處內容", "記下你改了什麼，以及最後完成的成果"],
    example: ["用 AI 整理公開活動資訊，再對照原文修正時間。", "完成一份經過核對的三點活動摘要。"],
  },
  {
    id: "ai-compare", topic: "ai", rarity: "rare", title: "提示詞對照實驗", minutes: 25, coins: 35,
    desc: "選一個公開資料的小任務，改變一個提示條件，比較兩版結果。", skill: "提示詞",
    steps: ["選一個公開資料的小任務", "試做兩版，改變一個提示條件", "記下差異，以及你採用哪一版"],
    example: ["用同一段公開文字，比較一般摘要和限定三項欄位的摘要。", "留下兩版比較，保留可直接貼進表格的版本。"],
  },
  {
    id: "ai-guide", topic: "ai", rarity: "limited", title: "把 AI 工作流教給別人", minutes: 30, coins: 35,
    desc: "把一個 AI 用法整理成三步操作方式，並加入品質檢查。", skill: "工具實作",
    steps: ["選一個能省下重複操作的 AI 用法", "寫三步操作方式，加入一個品質檢查", "記下這張卡能幫人完成什麼"],
    example: ["用公開範例測試 AI 摘要，整理提示、檢查和輸出三步。", "完成一張三步操作卡，附上一個摘要核對範例。"],
  },
  {
    id: "read-micro", topic: "reading", rarity: "common", title: "閱讀微挑戰", minutes: 20, coins: 20,
    desc: "讀 10 頁或一篇短文，留下一個想帶走的想法。", skill: "摘錄",
    steps: ["選一份手邊的讀物，場地可以在家、圖書館或咖啡店", "讀 10 頁或讀完一篇短文", "用自己的話寫下心得與一個用法"],
    example: ["讀完一篇談時間安排的短文，摘出一個適用在小組討論的做法。", "寫成一則心得，下次討論先用一分鐘確認議程。"],
  },
  {
    id: "read-question", topic: "reading", rarity: "rare", title: "帶著一個問題去讀", minutes: 25, coins: 25,
    desc: "先寫下想弄懂的一個問題，再從閱讀內容找出線索。", skill: "提問",
    steps: ["寫下一個可以回答的小問題", "讀一篇短文或一節書，找出對應線索", "把找到的答案濃縮成兩句"],
    example: ["帶著「如何讓筆記下次找得到」的問題讀完一篇短文。", "整理兩個做法，決定用主題詞和日期命名筆記。"],
  },
  {
    id: "read-card", topic: "reading", rarity: "limited", title: "做一張閱讀分享卡", minutes: 30, coins: 25,
    desc: "把讀到的觀念變成一張可以分享的重點卡。", skill: "分享",
    steps: ["閱讀一篇短文或 10 頁書", "挑一個想法，用例子解釋它", "保留來源名稱與你的摘要"],
    example: ["閱讀一篇溝通文章，找出可用在會議的觀念並自寫範例。", "整理成一張重點卡，包含「先重述再提問」的對話範例。"],
  },
  {
    id: "ai-slide", topic: "ai", rarity: "common", title: "把文字變成一頁簡報", minutes: 20, coins: 25,
    desc: "用 AI 把一小段文字整理成一頁簡報草稿，核對資訊後修正。", skill: "工具實作",
    steps: ["選一小段公開或自編文字", "用 AI 產出一頁簡報草稿", "核對兩處資訊，保留修正版"],
    example: ["用一段公開活動介紹文字請 AI 整理一頁簡報草稿。", "核對日期與地點，完成修正版一頁簡報。"],
  },
  {
    id: "ai-outline", topic: "ai", rarity: "rare", title: "用 AI 整理學習計畫", minutes: 30, coins: 30,
    desc: "請 AI 協助拆解學習目標，修正不可行的步驟並留下定稿。", skill: "提示詞",
    steps: ["選定一項想學的技能及時間上限", "請 AI 草擬三個有明確成果的步驟", "修正一個不可行的步驟，留下定稿"],
    example: ["選擇想學習的 Excel 樞紐分析。", "用 AI 列出三個步驟，修正不合理的時間安排。"],
  },
  {
    id: "read-share", topic: "reading", rarity: "common", title: "準備一分鐘讀書分享", minutes: 20, coins: 20,
    desc: "將閱讀內容整理成一分鐘口稿，加入觀點和例子。", skill: "讀書會",
    steps: ["選一段讀物，記下書名或篇名", "寫一分鐘口稿，包含觀點和一個例子", "試講一次並保留口稿"],
    example: ["閱讀一本書中的一段內容，整理成一分鐘口稿。", "口稿包含一個觀點與一個生活例子。"],
  },
  {
    id: "read-character", topic: "reading", rarity: "rare", title: "找出小說人物的轉折", minutes: 30, coins: 25,
    desc: "從小說段落找出人物選擇，說明它如何改變情節。", skill: "小說",
    steps: ["讀一段小說並記下篇名", "指出人物的一個選擇與對應段落", "用兩句話解釋這個選擇如何改變情節"],
    example: ["閱讀小說中人物做出關鍵選擇的段落。", "指出人物選擇及情節轉折的關聯。"],
  },
];

export const coupons = [
  { id: "coffee", topic: "reading", mark: "☕", name: "咖啡店飲品折抵 NT$30", cost: 20, merchant: "示範咖啡店" },
  { id: "books", topic: "reading", mark: "📚", name: "書店購書折抵 NT$50", cost: 30, merchant: "示範書店" },
  { id: "workshop", topic: "ai", mark: "✧", name: "AI 入門工作坊體驗券", cost: 35, merchant: "示範學習教室" },
];

export const resources = {
  ai: {
    before: [{ type: "工具", title: "ChatGPT 網頁版", desc: "拿公開資料做一版摘要，再自行核對結果。", source: "OpenAI", url: "https://chatgpt.com/" }],
    after: [
      { type: "公司", title: "彩蛋島科技（虛構企業）", desc: "課堂示範用的虛構公司，設定為協助小型店家導入 AI 工具的團隊。" },
      { type: "職涯", title: "AI 應用助理（模擬職缺）", desc: "課堂示範用，並非真實徵才。設定工作為整理資料、測試提示詞與撰寫操作說明。" },
      { type: "課程", title: "生成式 AI 基礎", desc: "延伸了解提示詞、語言模型與使用情境。", source: "Microsoft Learn", url: "https://learn.microsoft.com/zh-tw/training/modules/fundamentals-generative-ai/" },
    ],
  },
  reading: {
    before: [{ type: "場域", title: "在家或圖書館閱讀", desc: "用手邊的讀物就可以開始。" }, { type: "場域", title: "書店或咖啡店", desc: "想換個環境時可自行找喜歡的店，消費由你決定。" }],
    after: [],
  },
};
