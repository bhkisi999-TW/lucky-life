// 驗收清單的自動檢查（純函式，可在 node 直接測試）。
// 每個檢查回傳「問題清單」：空陣列＝自動檢查通過。只檢查程式判斷得了的部分（網址參數、數字、格式、ID）；
// 「洞察是否忠實」這類要靠人判斷的事項不在這裡，學員自己逐項核對，培訓端人工驗收。

// 這份檔案的檢查都對應 AI 實戰工作台的點選答案；正確答案取自培訓單位試算表的素材。

export const CHECKS = {
  // AI 實戰工作台（M05-15）：驗算 D01 的 CPA 並修正；保存分析目標與輸出格式
  m05_wb_verify: f => [
    ...(f.verified === "NT$200" ? [] : ["D01 的 CPA 驗算結果不是 TWD 200.00（5,000 ÷ 25）。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入人工驗算規則並重新執行。"]),
  ],
  m05_wb_skill: f => (f.focus && f.format ? [] : ["還沒有選分析目標或輸出格式。"]),
  m05_wb30_verify: f => [
    ...(f.vtotal === "TWD 257.14" ? [] : ["本週整體 CPA 驗算結果不是 TWD 257.14（9,000 ÷ 35）。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入人工驗算規則並重新執行。"]),
  ],
  // AI 實戰工作台（M01）：回查原文，把被數錯的主題次數修正並重新執行
  m01_wb_verify: f => [
    ...(f.vcount === "2 次" ? [] : ["配送進度的出現次數是 2（R01、R03）。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入驗算規則並重新執行。"]),
  ],
  m01_wb30_verify: f => [
    ...(f.vproduct === "3 次" ? [] : ["商品資訊的出現次數是 3（R02、R06、R07）。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入驗算規則並重新執行。"]),
  ],
  m01_wb_skill: f => (f.focus && f.format ? [] : ["還沒有選分析目標或輸出格式。"]),
  // AI 實戰工作台（M02）：逐條對照品牌規則，找出唯一的故意錯誤並重新執行
  m02_wb_verify: f => [
    ...(f.vexcl === "G02：使用禁用的驚嘆號" ? [] : ["P01 違反的是 G02：使用了禁用的驚嘆號。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入驗算規則並重新執行。"]),
  ],
  m02_wb30_verify: f => [
    ...(f.vcta === "G03：結尾沒有固定行動句" ? [] : ["P03 違反的是 G03：結尾不是固定行動句。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入驗算規則並重新執行。"]),
  ],
  m02_wb_skill: f => (f.focus && f.format ? [] : ["還沒有選改寫目標或輸出格式。"]),
  // AI 實戰工作台（M03）：依 I01→I02→I03 逐列判定，修正被分錯的那一列
  m03_wb_verify: f => [
    ...(f.vcomp === "比較型" ? [] : ["K02 含「比較」且不含交易型字詞，依 I02 是比較型。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入驗算規則並重新執行。"]),
  ],
  m03_wb30_verify: f => [
    ...(f.vtrans === "交易型" ? [] : ["K03 含「哪裡買」，依 I01 是交易型。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入驗算規則並重新執行。"]),
  ],
  m03_wb_skill: f => (f.focus && f.format ? [] : ["還沒有選分析目標或輸出格式。"]),
  // AI 實戰工作台（M06）：逐欄比對 A、B 值，清點實際變因數
  m06_wb_verify: f => [
    ...(f.vcnt15 === "2 個" ? [] : ["S01 的主標題與按鈕文字不同，實際變因數是 2。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入驗算規則並重新執行。"]),
  ],
  m06_wb30_verify: f => [
    ...(f.vcnt30 === "3 個" ? [] : ["S02 的按鈕文字、按鈕顏色與主視覺不同，實際變因數是 3。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入驗算規則並重新執行。"]),
  ],
  m06_wb_skill: f => (f.focus && f.format ? [] : ["還沒有選分析目標或輸出格式。"]),
  // AI 實戰工作台（M04）：逐欄查出 C01 的 source 大小寫錯誤；30 分鐘版另診斷 X01
  m04_wb_verify: f => [
    ...(f.vurl === "utm_source 大小寫：Instagram 應為 instagram" ? [] : ["C01 連結的錯誤是 utm_source 大小寫（Instagram 應為 instagram）。"]),
    ...(f.fixed === "是" ? [] : ["還沒有加入人工查核規則並重新執行。"]),
  ],
  m04_wb_x01: f => (f.x01 === "source 大小寫、campaign 值，以及缺少 utm_content" ? [] : ["X01 的錯因要包含 source 大小寫、campaign 值與缺少 utm_content。"]),
  m04_wb_skill: f => (f.focus && f.format ? [] : ["還沒有選指令重點或輸出格式。"]),
};

// 依任務版本的驗收清單，替目前的答案跑一次檢查。
// status：pass＝自動檢查通過、warn＝有問題、self＝要自己核對。每一項都另外要學員自己勾選確認。
export function evaluateChecklist(checklist, fields) {
  return checklist.map(item => {
    const problems = item.auto && CHECKS[item.auto] ? CHECKS[item.auto](fields) : null;
    return { text: item.text, status: problems === null ? "self" : problems.length ? "warn" : "pass", problems: problems ?? [] };
  });
}
