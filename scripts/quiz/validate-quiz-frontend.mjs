import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const mockTesting = fs.readFileSync(new URL("../../mock-testing.js", import.meta.url), "utf8");
const dailyLearning = fs.readFileSync(new URL("../../daily-learning.js", import.meta.url), "utf8");
const flashcards = fs.readFileSync(new URL("../../flashcards.js", import.meta.url), "utf8");
const quiz = fs.readFileSync(new URL("../../quiz.js", import.meta.url), "utf8");
const featureLoader = fs.readFileSync(new URL("../../js/core/feature-loader.js", import.meta.url), "utf8");
const confirmationScript = fs.readFileSync(new URL("../../permanent-lesson-confirmation.js", import.meta.url), "utf8");
const lessonsCss = fs.readFileSync(new URL("../../lessons-ui.css", import.meta.url), "utf8");
const quizTranslationMigration = fs.readFileSync(new URL("../../supabase/migrations/20261117132100_swiftdictionary_update_2_4_1_quiz_translation_language_fix.sql", import.meta.url), "utf8");
const inlineStyles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)];
if (inlineStyles.length !== 1) {
  throw new Error("The main page must contain one complete inline stylesheet; malformed style boundaries can expose CSS as visible page text.");
}
const pageCss = inlineStyles.map(match => match[1]).join("\n");
for (const selector of [
  ".quiz-home-hero", ".quiz-question-card", ".quiz-review-summary",
  ".quiz-difficulty-option[data-difficulty=beginner]",
  ".quiz-difficulty-option[data-difficulty=intermediate]",
  ".quiz-difficulty-option[data-difficulty=advanced]",
  ".dashboard-hero-banner", ".dashboard-tab-icon",
  ".dashboard-tab[data-dashboard-tab=favourites]",
  ".dashboard-tab[data-dashboard-tab=progress]",
  ".dashboard-tab[data-dashboard-tab=history]",
  ".dashboard-tab[data-dashboard-tab=analytics]",
  ".dashboard-tab-panel[hidden]"
]) {
  if (!pageCss.includes(selector)) {
    throw new Error("Required Quiz/Dashboard styling must remain inside the main stylesheet: " + selector);
  }
}
if (!flashcards.includes(":is(#flashcardsPage,.games-flashcards-dialog) .flash-mode[data-mode=translation]{background:#bd762e")) {
  throw new Error("Translation Recall must retain its orange visual treatment.");
}

const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
const appScript = scripts.map(match => match[1]).find(source => source.includes("let supabaseClient = null"));
if (!appScript) throw new Error("Could not locate the main SwiftDictionary application script.");

new vm.Script(appScript, { filename: "index.html:inline-app-script" });
new vm.Script(confirmationScript, { filename: "permanent-lesson-confirmation.js" });
new vm.Script(dailyLearning, { filename: "daily-learning.js" });
new vm.Script(flashcards, { filename: "flashcards.js" });
new vm.Script(mockTesting, { filename: "mock-testing.js" });
if (!featureLoader.includes("permanent-lesson-confirmation.js?v=2.8.0-r2") || !confirmationScript.includes("window.showLearningAllowanceConfirmation")) throw new Error("Shared centered confirmation dialog is not registered in the lazy feature loader.");
if (!quiz.includes("showLearningAllowanceConfirmation(warning") || !quiz.includes("showLearningAllowanceConfirmation(submitWarning") || (quiz.includes("confirm(") || quiz.includes("window.confirm("))) throw new Error("Quiz start, submission and abandonment must use the website confirmation dialog, not browser prompts.");
if (!dailyLearning.includes("snapshot.completedToday || []") || !dailyLearning.includes("scheduleDailyReset()") || !dailyLearning.includes("refreshDailyWindowIfNeeded") || !dailyLearning.includes("visibilitychange")) throw new Error("Daily Learning reset and current-day display guards are missing.");
if (!pageCss.includes(".dashboard-allowance-progress-track") || !appScript.includes("of any permanent lessons today.") || !appScript.includes("Participate in a Quiz test.") || !appScript.includes("Flashcard game") || !pageCss.includes(".dashboard-daily-history{display:grid;grid-template-columns:1fr") || !pageCss.includes(".dashboard-history-group-items{display:grid;grid-template-columns:1fr") || !pageCss.includes(".dashboard-history-group .dashboard-history-row{align-items:center;flex-direction:row") || !pageCss.includes("body.quiz-focused .hero-banner,body.quiz-focused #quizPage > .learning-banner,body.quiz-focused #profilePage > .dashboard-hero-banner{display:none") || !pageCss.includes(".quiz-history-pagination{display:flex;justify-content:flex-end") || !quiz.includes("data-quiz-review-close") || !flashcards.includes("flash-history-pagination") || !flashcards.includes("flash-modal-close-top") || !flashcards.includes("(state.historyPage+1)*10<state.data.history.length")) throw new Error("Dashboard allowance tasks or row-based Daily History styling is incomplete.");
if (!flashcards.includes("dismiss_my_flashcard_review_item") || !flashcards.includes('data-action="dismiss-review-item"') || !flashcards.includes("flash-review-tab[data-value=translation]{background:#bd762e") || !flashcards.includes(".flash-home > .flash-section:not(.learning-auth-card)") || !mockTesting.includes("seedFlashcardData") || !mockTesting.includes("dismiss_my_flashcard_review_item")) throw new Error("Flashcards panel, Translation Recall, or manual dismissal behavior is incomplete.");
if (!lessonsCss.includes("#permanentLessonsPanel .difficulty-tab.active{border-color:#7894c9;background:#1b2534") || !lessonsCss.includes("#permanentLessonsPanel .difficulty-tab{min-width:112px")) throw new Error("Permanent Lessons difficulty tabs must share a consistent base fill.");

const requiredMarkup = [
  'id="quizPage"', 'id="quizSignedOut"', 'id="quizHome"', 'id="quizSession"',
  'id="quizResults"', 'id="quizDifficultyGrid"', 'id="quizHistory"',
  'id="quizQuestionArea"', 'id="quizSubmit"', 'id="quizAbandon"',
  'id="learningIntroBackdrop"', 'id="lessonsChineseUnavailable"',
  'id="quizChineseUnavailable"', 'id="flashcardsChineseUnavailable"',
  'id="quizTranslationNotice"'
];
for (const marker of requiredMarkup) {
  if (!html.includes(marker)) throw new Error("Missing Quiz UI element: " + marker);
}

const requiredRpcs = [
  "get_my_quiz_availability", "start_my_quiz", "get_my_active_quiz",
  "save_my_quiz_answer", "submit_my_quiz", "abandon_my_quiz",
  "get_my_quiz_history", "get_my_quiz_review"
];
for (const rpc of requiredRpcs) {
  if (!appScript.includes('"' + rpc + '"')) throw new Error("Missing Quiz RPC integration: " + rpc);
}

for (const forbidden of ['.from("quiz_question_bank")', '.from("quiz_sessions")', '.from("quiz_session_questions")']) {
  if (appScript.includes(forbidden)) throw new Error("Quiz frontend must not read private tables directly: " + forbidden);
}

if (!appScript.includes("function quizRenderResult") || !appScript.includes("correct_option_id") || !appScript.includes("explanation_learning")) {
  throw new Error("Completed Quiz answer review UI is incomplete.");
}
if (!appScript.includes("function quizSaveCurrent") || !appScript.includes("function quizAbandon")) {
  throw new Error("Quiz save/resume/abandon flow is incomplete.");
}

const learningPageFeatures = [
  "learningIntroSaveDismissal", "learningIntroLoadPreferences",
  "learningIntroMaybeShow", "learning_page_introduction_preferences",
  "quizEffectiveTranslationCode", "quizUpdateTranslationNotice", "quizSyncCoursePreferences", "applyLearningCourseAvailability",
  "quizRefreshVisibleTranslation", "quizApplyPageTranslation", "showPreferenceRefreshToast", "sessionView"
];
for (const feature of learningPageFeatures) {
  if (!appScript.includes(feature)) throw new Error("Missing learning-page feature: " + feature);
}
const courseSwitchStart=appScript.indexOf('window.addEventListener("swiftdictionary:course-changed",async(event)=>');
const courseSwitchEnd=appScript.indexOf("// Resolve the requested route immediately",courseSwitchStart);
const courseSwitchHandler=courseSwitchStart>=0&&courseSwitchEnd>courseSwitchStart
  ?appScript.slice(courseSwitchStart,courseSwitchEnd):"";
if(!courseSwitchHandler.includes("await preferenceWriteQueue")||
   !courseSwitchHandler.includes("coursePreferenceSelectionVersion!==requestedSelectionVersion")||
   !courseSwitchHandler.includes("await quizLoadHome()")||
   courseSwitchHandler.includes("await quizSyncCoursePreferences()")){
  throw new Error("Quiz course switching must refresh the selected course after its queued preference write settles, without re-reading and potentially restoring a stale preference.");
}
if(!courseSwitchHandler.includes('from("user_preferences")')||
   !courseSwitchHandler.includes('saved.data?.learning_language!==requestedCourse')||
   !courseSwitchHandler.includes('saved.data?.translation_language!==translationLanguage')||
   !courseSwitchHandler.includes("quizPageState.availability=null")||
   !courseSwitchHandler.includes("quizPageState.history=[]")){
  throw new Error("Quiz course switching must verify the persisted language preference and clear stale course-scoped overview data before refreshing.");
}
if(!flashcards.includes("const reviewDetailCache=new Map()")||
   !flashcards.includes("function reviewItemsForMode(mode)")||
   !flashcards.includes("const queue=[...languages]")||
   !flashcards.includes("requestIdleCallback(warmNext,{timeout:1200})")||
   !flashcards.includes("const item=record.item")||
   !flashcards.includes("allowDictionaryFallback:false")||
   flashcards.includes('if(translationLanguage==="ms")malayGlossLookup();')){
  throw new Error("Weak Memory review must cache mode-filtered items, normalise only selected source records, and spread compact index warming across idle slices.");
}
for (const page of ["lessons", "quiz", "flashcards"]) {
  if (!html.includes('data-learning-help="' + page + '"')) throw new Error("Missing contextual help control: " + page);
}
if (!appScript.includes("This session keeps its original translation") || !appScript.includes("will apply to the next Quiz")) {
  throw new Error("Quiz translation snapshot fallback messaging is incomplete.");
}
if (!html.includes('id="preferenceRefreshToast"') || !appScript.includes("showPreferenceRefreshToast(\"course\")") ||
    !appScript.includes("showPreferenceRefreshToast(\"translation\")")) {
  throw new Error("Course and translation selectors must show a transient page-refresh confirmation.");
}
if (!appScript.includes("p_learning_language:requestedCourse") || !appScript.includes("p_translation_language:serverTranslation") ||
    !appScript.includes('const serverTranslation=requestedTranslation==="ms"?"en":requestedTranslation;') ||
    !appScript.includes("setTimeout(()=>resolve(false),1500)")) {
  throw new Error("Quiz start must use the current selector values, map local Malay support to the server's supported question-bank pair, and must not block indefinitely on preference synchronization.");
}
if (!appScript.includes("function quizApplyPageTranslation") || !appScript.includes("知识测验") ||
    !appScript.includes("通过不同主题的问题检验你的理解") || !appScript.includes("quizPageState.sessionView&&quizPageState.session?.session_id") || !appScript.includes("if(quizPageState.result)")) {
  throw new Error("Quiz overview translation or active-session continuity is incomplete.");
}
if (!dailyLearning.includes('.select("id,activity_type,content_id,topic_id,difficulty,source,status,started_at,language_code")')) {
  throw new Error("Daily Learning must select the session ID before attempting expired-session cleanup.");
}
if (!appScript.includes("const sessionIsVisible=!!quizPageState.session&&!quizEl(\"quizSession\").hidden;") ||
    !appScript.includes("if(sessionIsVisible){quizPageState.sessionView=true;quizRenderSession();}")) {
  throw new Error("Changing translation from the Quiz overview must not auto-open an unfinished session.");
}
if (!appScript.includes("const showQuizSession=quizSignedIn&&!showQuizResults&&!!quizPageState.session&&!!quizPageState.sessionView;") ||
    !appScript.includes("const showQuizHome=quizSignedIn&&!showQuizResults&&!showQuizSession;")) {
  throw new Error("Course availability must preserve the learner's selected Quiz subview.");
}
if (!appScript.includes('const quizViewBefore=location.hash==="#quiz"') ||
    !appScript.includes('if (quizViewBefore==="session" && quizPageState.session)') ||
    !appScript.includes('else if (quizViewBefore==="home")')) {
  throw new Error("Changing translation must preserve the exact Quiz subview the learner was viewing.");
}
if (!appScript.includes("let coursePreferenceSelectionVersion = 0;") ||
    !appScript.includes("const selectionVersionAtStart=coursePreferenceSelectionVersion;") ||
    !appScript.includes("selectionVersionAtStart!==coursePreferenceSelectionVersion")) {
  throw new Error("A stale cloud preference read must not overwrite a newer local course/translation selection.");
}
if (!appScript.includes("const requestedCourse=courseSelector.value||course||\"en\";") ||
    !appScript.includes("const requestedTranslation=translationSelector.value||translationLanguage||\"en\";")) {
  throw new Error("Quiz start must snapshot the current visible course and translation selector values.");
}
if (!quizTranslationMigration.includes("create or replace function private.get_my_quiz_availability_impl()") ||
    !quizTranslationMigration.includes("create or replace function private.start_my_quiz_impl(p_difficulty text, p_learning_language text, p_translation_language text)") ||
    !quizTranslationMigration.includes("create or replace function public.start_my_quiz(")) {
  throw new Error("The Update 2.4.1 Quiz translation migration is incomplete.");
}
if (!mockTesting.includes('"learning_page_introduction_preferences"')) {
  throw new Error("Mock User adapter does not support account-scoped learning introduction preferences.");
}
if (!mockTesting.includes("mock_simulation:true") || html.includes("Draft question-bank preview") || html.includes("not yet accuracy-approved for learners")) {
  throw new Error("The live Quiz page must not display the internal draft question-bank preview notice.");
}
if (!mockTesting.includes("async function loadQuizDraftBank") || !mockTesting.includes('bank.status!=="draft"') ||
    !mockTesting.includes("questions.en-zh.draft.json") || !mockTesting.includes("curriculum-map.en.json")) {
  throw new Error("Mock Quiz must load and validate only the bilingual draft question bank and its curriculum map.");
}
if (!mockTesting.includes("questions.zh-en.draft.json") || !mockTesting.includes("curriculum-map.zh.json") ||
    !mockTesting.includes('learningLanguageCode==="zh"') || !mockTesting.includes('translationLanguageCode==="en"')) {
  throw new Error("Mock Quiz must load the Chinese draft bank and conditionally include English-to-Chinese items.");
}
if (appScript.includes('if(course==="zh"){quizStatus("The Chinese learning course is not available in Quiz yet.")')) {
  throw new Error("Chinese Quiz must be accessible when Chinese is the selected learning course.");
}
if (!appScript.includes('function quizTranslationVisible(code){return code === "zh" || code === "en" || code === "ms";}') ||
    !appScript.includes('showTranslation&&(effectiveTranslation==="ms"||!chineseTranslationQuestion)') ||
    !appScript.includes('quizMalayOption(q,option,s.learning_language_code)')) {
  throw new Error("Quiz must display the selected English, Chinese or Malay support translation without duplicating translation prompts.");
}
if (!mockTesting.includes("correct_option_id:question.correct_option_id") || !mockTesting.includes("delete item.correct_option_id")) {
  throw new Error("Mock answer shuffling must preserve correct option identity and hide answer keys before submission.");
}
if (!mockTesting.includes('question.question_type==="chinese_translation"') || !html.includes('q.question_type==="chinese_translation"') ||
    !html.includes("const primaryText=chineseTranslationQuestion?option.translation_text:option.learning_text")) {
  throw new Error("Chinese integration questions must render Chinese answer choices as the primary answer text.");
}
if (!html.includes('class="course-selector-wrap course-selector-pill"') ||
    html.includes("courseControlTrigger") || html.includes("translationControlTrigger")) {
  throw new Error("Learning and translation language controls must be directly selectable with one interaction.");
}
if (!html.includes("color-scheme:dark") || !html.includes(".course-selector-pill select option")) {
  throw new Error("Course and translation dropdown options must use the dark SwiftDictionary theme rather than the default white popup.");
}
if (!html.includes('id="practiceQuizWrongAnswers"') ||
    !appScript.includes('supabaseClient.rpc("get_my_quiz_review"') ||
    !appScript.includes("const quizPracticeRows = []") ||
    !appScript.includes("data-practice-lesson") ||
    !appScript.includes("openLesson(lessonId)")) {
  throw new Error("Practice Insights must aggregate completed Quiz reviews and link missed questions to their source lessons.");
}
if (!html.includes('data-dashboard-daily-quiz-review=') ||
    !html.includes('quizReviewButton.dataset.dashboardDailyQuizReview||quizReviewButton.dataset.dashboardQuizReview,"dashboard"') ||
    html.includes('quizEl("dashboardQuizHistory").addEventListener') ||
    html.includes('id="dashboardQuizHistory"') ||
    !html.includes('dashboard-history-quiz') ||
    !html.includes('data-dashboard-tab="history"')) {
  throw new Error("Dashboard Quiz history must render inside the Quiz segment of Daily History and retain its direct answer-review action.");
}
if (!html.includes('quizPageState.result = null;') ||
    !html.includes('quizPageState.sessionView = false;') ||
    !html.includes('if (typeof quizShowHome === "function") quizShowHome();')) {
  throw new Error("Ordinary navigation to Quiz must reset stale completed-review state and show the Quiz overview.");
}
if (!mockTesting.includes("correct_count:row.correct_count")) {
  throw new Error("Mock Quiz history must include the actual correct-answer count.");
}
for (const feature of [
  "function refreshTranslationViews(nextLanguage)",
  "renderLesson(activeLesson,true)",
  'quizEl("quizNext").hidden=pos>=s.question_count',
  "quiz-difficulty-count",
  "Build confidence with essential vocabulary",
  "Stretch your command of English",
  "linear-gradient(135deg,#202b46",
  "Math.random()*(i+1)"
]) {
  if (!html.includes(feature) && !mockTesting.includes(feature)) {
    throw new Error("Missing revised learning/Quiz UI behaviour: " + feature);
  }
}
for (const internalLabel of [
  "quiz-bank-status",
  "quizEscape(target)",
  "quizEscape(bankSummary)",
  "quizEscape(reason)",
  "quizEscape(unavailableReason)"
]) {
  if (html.includes(internalLabel)) {
    throw new Error("Internal bank/allowance diagnostics must not be rendered in Quiz difficulty cards: " + internalLabel);
  }
}
if (!html.includes('class="quiz-home-hero"') || !html.includes('class="quiz-question-card"') ||
    !html.includes("quizSlideFromRight") || !html.includes("quizSlideFromLeft")) {
  throw new Error("The U2.8.0 Quiz overview and active test UI redesign or directional question transitions are missing.");
}
if (!html.includes("quiz-screen-enter") || !appScript.includes("quizAnimateScreen(element)") ||
    !appScript.includes("function quizRenderSession(transitionDirection=null)") ||
    !appScript.includes('quizRenderSession(direction)') ||
    !appScript.includes('data-dashboard-daily-quiz-review') ||
    !dailyLearning.includes('daily-review-correct')) {
  throw new Error("U2.8.0 active-test transitions or completed-activity review contracts are incomplete.");
}
if (!html.includes(".dashboard-tab-panel[hidden]") || !appScript.includes("setDashboardTab(activeDashboardTab)") ||
    !appScript.includes("data-dashboard-daily-lesson-review") || !appScript.includes("data-dashboard-daily-activity-review") ||
    !appScript.includes('quizReview(quizReviewButton.dataset.dashboardDailyQuizReview||quizReviewButton.dataset.dashboardQuizReview,"dashboard")') ||
    !appScript.includes("reviewGame(gameReview.dataset.dashboardFlashcardReviewGame)")) {
  throw new Error("Dashboard tabs and in-place review actions for all Daily History activity types are incomplete.");
}
if (!dailyLearning.includes("window.SwiftDictionaryDailyLearning") ||
    !dailyLearning.includes("reviewFromDashboard(row)") ||
    !dailyLearning.includes("options.fromDashboard")) {
  throw new Error("Completed Daily Learning content must be reviewable without navigating away from Dashboard.");
}
if (!appScript.includes("function openDashboardLessonReview") || !appScript.includes("function openDashboardReview") ||
    !appScript.includes('data-dashboard-review-close')) {
  throw new Error("Dashboard must provide an in-place read-only review surface for completed lessons and Quiz sessions.");
}

console.log("Quiz frontend validation passed: inline JavaScript parses, required Quiz screens/RPCs exist, account-scoped learning introductions and Chinese Quiz language routing and selected translation display are wired, lesson translation refresh and Quiz snapshot fallback are wired, simplified difficulty cards and last-question navigation are present, mock answer positions are randomized, answer review is wired, and private Quiz tables are not queried directly.");
