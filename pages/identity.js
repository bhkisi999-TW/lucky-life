// 身分選擇頁：學員／培訓單位（示範身分，非正式登入）
import { state, mutate, go, button, registerPage, registerActions } from "../core.js";

function identity() {
  const current = state.journey?.role;
  return `<section class="entry-screen identity">
    <div class="entry-brand"><img src="lucky-fox-logo.png" alt="" width="40" height="40"><div><b>Lucky Life</b><small>人生扭蛋</small></div></div>
    <h1 class="pref-title">選擇你的身分</h1>
    <p class="pref-help">示範用身分，不需要登入。展示時隨時可以從頁首切換。</p>
    <div class="id-choices">
      <button type="button" class="item-card single id-choice" data-action="journey-role" data-id="student"${current === "student" ? ' aria-pressed="true"' : ""}>
        <span class="id-text"><strong>學員</strong><span>看學習進度、做練習、提交作品、抽收藏</span></span><svg class="id-arrow" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 5 7 7-7 7"/></svg></button>
      <button type="button" class="item-card single id-choice" data-action="journey-role" data-id="trainer"${current === "trainer" ? ' aria-pressed="true"' : ""}>
        <span class="id-text"><strong>培訓單位</strong><span>看班級總覽與學員提交的作品</span></span><svg class="id-arrow" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 5 7 7-7 7"/></svg></button>
    </div>
    <p class="hint">課堂示範資料：學員、公司與活動皆為虛構。</p>
  </section>`;
}

registerPage("identity", identity);
registerActions({
  "journey-role": async id => {
    await mutate({ type: "journey:role", role: id });
    go(id === "trainer" ? "trainer-overview" : "student-home");
  },
});
