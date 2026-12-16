import fs from "node:fs";
import vm from "node:vm";

const html = fs.readFileSync(new URL("../../index.html", import.meta.url), "utf8");
const mockTesting = fs.readFileSync(new URL("../../mock-testing.js", import.meta.url), "utf8");
const dailyLearning = fs.readFileSync(new URL("../../daily-learning.js", import.meta.url), "utf8");
const flashcards = fs.readFileSync(new URL("../../flashcards.js", import.meta.url), "utf8");
const quiz = fs.readFileSync(new URL("../../quiz.js", import.meta.url), "utf8");
const quizCss = fs.readFileSync(new URL("../../quiz-ui.css", import.meta.url), "utf8");
const lessons = fs.readFileSync(new URL("../../lessons.js", import.meta.url), "utf8");
const games = fs.readFileSync(new URL("../../games.js", import.meta.url), "utf8");
const featureLoader = fs.readFileSync(new URL("../../js/core/feature-loader.js", import.meta.url), "utf8");
const confirmationScript = fs.readFileSync(new URL("../../permanent-lesson-confirmation.js", import.meta.url), "utf8");
const lessonsCss = fs.readFileSync(new URL("../../lessons-ui.css", import.meta.url), "utf8");
const quizTranslationMigration = fs.readFileSync(new URL("../../supabase/migrations/20261117132100_swiftdictionary_update_2_4_1_quiz_translation_language_fix.sql", import.meta.url), "utf8");
const inlineStyles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi)];
const styleOpenCount = (html.match(/<style\b/gi) || []).length;
const styleCloseCount = (html.match(/<\/style\s*>/gi) || []).length;
if (styleOpenCount < 1 || styleOpenCount !== styleCloseCount || inlineStyles.length !== styleOpenCount) {
  throw new Error("Every main-page inline stylesheet must have a matching closing tag; malformed style boundaries can expose CSS as visible page text.");
}
const pageCss = inlineStyles.map(match => match[1]).join("\n");
for (const selector of [
  ".quiz-review-summary",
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
for (const selector of ["#quizPage .quiz-question-card", "#quizPage .quiz-difficulty-picker", "#quizPage .quiz-difficulty-tab", "#quizPage .quiz-difficulty-detail-heading", "#quizPage .quiz-history-entry", "#quizPage .quiz-active-card", "#learningIntroBackdrop[data-learning-intro-page=quiz] .learning-intro-dialog"]) {
  if (!quizCss.includes(selector)) throw new Error("On-demand Quiz styling is missing: " + selector);
}
for (const obsoleteSelector of [".quiz-home-hero", ".quiz-home-kicker", ".quiz-home-benefits", ".quiz-page-heading", ".quiz-overview-grid", ".quiz-history-row", ".quiz-history-score{", ".quiz-results-score", ".quiz-session-card"]) {
  if (quizCss.includes(obsoleteSelector)) throw new Error("Obsolete Quiz UI styling must be removed: " + obsoleteSelector);
}
const quizFeatureBlock = featureLoader.match(/quiz:\s*Object\.freeze\(\{([\s\S]*?)\}\),/);
const quizFeatureSource = quizFeatureBlock?.[1] || "";
if (!quizFeatureSource.includes("quiz-ui.css?v=") || !quizFeatureSource.includes("quiz.js?v=")) {
  throw new Error("Quiz UI styles and runtime must remain registered as on-demand feature assets.");
}
if (!quiz.includes("quiz-review-question-meta") || !quiz.includes("quiz-review-answer-card") || !quizCss.includes("#quizPage .quiz-review-question-meta") || !quizCss.includes("#quizPage .quiz-review-answer-card.is-correct") || quiz.includes("quiz-review-question-head") || quiz.includes("quiz-review-option")) {
  throw new Error("Quiz review must use the transparent metadata row and reconstructed answer cards.");
}
if (html.includes("<h2>Choose your challenge</h2>") || quiz.includes('set(".quiz-home-hero h2","Choose your challenge"')) {
  throw new Error("The removed Quiz challenge heading must not return.");
}
if (!quiz.includes("data-quiz-select") || !quiz.includes("quizPageState.selectedDifficulty")) {
  throw new Error("Phase 4 Quiz single-panel difficulty selection is incomplete.");
}
if (!quizCss.includes("linear-gradient(120deg,#315e91 0%,#5d4b88 58%,#963f83 100%)")) {
  throw new Error("Phase 4 Quiz blue-to-magenta selected-difficulty palette is missing.");
}
if (!flashcards.includes(":is(#flashcardsPage,.games-flashcards-dialog) .flash-mode[data-mode=translation]{background:#bd762e")) {
  throw new Error("Translation Recall must retain its orange visual treatment.");
}

const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
const appScript = scripts.map(match => match[1]).find(source => source.includes("let supabaseClient = null"));
if (!appScript) throw new Error("Could not locate the main SwiftDictionary application script.");
const applicationSource = [appScript, quiz, lessons, games].join("\n");

new vm.Script(appScript, { filename: "index.html:inline-app-script" });
new vm.Script(quiz, { filename: "quiz.js" });
new vm.Script(lessons, { filename: "lessons.js" });
new vm.Script(games, { filename: "games.js" });
new vm.Script(confirmationScript, { filename: "permanent-lesson-confirmation.js" });
new vm.Script(dailyLearning, { filename: "daily-learning.js" });
new vm.Script(flashcards, { filename: "flashcards.js" });
new vm.Script(mockTesting, { filename: "mock-testing.js" });
if (!featureLoader.includes("permanent-lesson-confirmation.js?v=2.8.0-r4") || !confirmationScript.includes("window.showLearningAllowanceConfirmation")) throw new Error("Shared centered confirmation dialog is not registered in the lazy feature loader.");
if (!quiz.includes("showLearningAllowanceConfirmation(warning") || !quiz.includes("showLearningAllowanceConfirmation(submitWarning") || (quiz.includes("confirm(") || quiz.includes("window.confirm("))) throw new Error("Quiz start, submission and abandonment must use the website confirmation dialog, not browser prompts.");
if (!dailyLearning.includes("snapshot.completedToday || []") || !dailyLearning.includes("scheduleDailyReset()") || !dailyLearning.includes("refreshDailyWindowIfNeeded") || !dailyLearning.includes("visibilitychange")) throw new Error("Daily Learning reset and current-day display guards are missing.");
if (!pageCss.includes(".dashboard-allowance-progress-track") || !applicationSource.includes("of any permanent lessons today.") || !applicationSource.includes("Participate in a Quiz test.") || !applicationSource.includes("Flashcard game") || !pageCss.includes(".dashboard-daily-history{display:grid;grid-template-columns:1fr") || !pageCss.includes(".dashboard-history-group-items{display:grid;grid-template-columns:1fr") || !pageCss.includes(".dashboard-history-group .dashboard-history-row{align-items:center;flex-direction:row") || !quizCss.includes("body.quiz-focused .hero-banner") || !quizCss.includes(".quiz-history-pagination") || !quiz.includes("data-quiz-review-close") || !flashcards.includes("flash-history-pagination") || !flashcards.includes("flash-modal-close-top") || !flashcards.includes("(state.historyPage+1)*10<state.data.history.length")) throw new Error("Dashboard allowance tasks or row-based Daily History styling is incomplete.");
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
  if (!applicationSource.includes('"' + rpc + '"')) throw new Error("Missing Quiz RPC integration: " + rpc);
}

for (const forbidden of ['.from("quiz_question_bank")', '.from("quiz_sessions")', '.from("quiz_session_questions")']) {
  if (applicationSource.includes(forbidden)) throw new Error("Quiz frontend must not read private tables directly: " + forbidden);
}

if (!applicationSource.includes("function quizRenderResult") || !applicationSource.includes("correct_option_id") || !applicationSource.includes("explanation_learning")) {
  throw new Error("Completed Quiz answer review UI is incomplete.");
}
if (!applicationSource.includes("function quizSaveCurrent") || !applicationSource.includes("function quizAbandon")) {
  throw new Error("Quiz save/resume/abandon flow is incomplete.");
}

const learningPageFeatures = [
  "learningIntroSaveDismissal", "learningIntroLoadPreferences",
  "learningIntroMaybeShow", "learning_page_introduction_preferences",
  "quizEffectiveTranslationCode", "quizUpdateTranslationNotice", "quizSyncCoursePreferences", "applyLearningCourseAvailability",
  "quizRefreshVisibleTranslation", "quizApplyPageTranslation", "showPreferenceRefreshToast", "sessionView"
];
for (const feature of learningPageFeatures) {
  if (!applicationSource.includes(feature)) throw new Error("Missing learning-page feature: " + feature);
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
for (const page of ["lessons", "quiz"]) {
  if (!html.includes('data-learning-help="' + page + '"')) throw new Error("Missing contextual help control: " + page);
}
if (!games.includes('data-help="flashcards"') || !games.includes("openHowToPlayDialog(button.dataset.help)")) {
  throw new Error("Games hub must expose the Flashcards contextual help dialog.");
}
if (!applicationSource.includes("This session keeps its original translation") || !applicationSource.includes("will apply to the next Quiz")) {
  throw new Error("Quiz translation snapshot fallback messaging is incomplete.");
}
if (html.includes('id="preferenceRefreshToast"') ||
    !applicationSource.includes('window.showSwiftDictionaryToast?.(message,"info",2300)') ||
    !applicationSource.includes("Learning course updated.") ||
    !applicationSource.includes("Translation language updated.")) {
  throw new Error("Course and translation selectors must show a transient page-refresh confirmation.");
}
if (!applicationSource.includes("p_learning_language:requestedCourse") || !applicationSource.includes("p_translation_language:serverTranslation") ||
    !applicationSource.includes('const serverTranslation=requestedTranslation==="ms"?"en":requestedTranslation;') ||
    !applicationSource.includes("setTimeout(()=>resolve(false),1500)")) {
  throw new Error("Quiz start must use the current selector values, map local Malay support to the server's supported question-bank pair, and must not block indefinitely on preference synchronization.");
}
if (!applicationSource.includes("function quizApplyPageTranslation") || !applicationSource.includes("知识测验") ||
    !applicationSource.includes("通过不同主题的问题检验你的理解") || !applicationSource.includes("quizPageState.sessionView&&quizPageState.session?.session_id") || !applicationSource.includes("if(quizPageState.result)")) {
  throw new Error("Quiz overview translation or active-session continuity is incomplete.");
}
if (!dailyLearning.includes('.select("id,activity_type,content_id,topic_id,difficulty,source,status,started_at,language_code")')) {
  throw new Error("Daily Learning must select the session ID before attempting expired-session cleanup.");
}
if (!applicationSource.includes("const sessionIsVisible=!!quizPageState.session&&!quizEl(\"quizSession\").hidden;") ||
    !applicationSource.includes("if(sessionIsVisible){quizPageState.sessionView=true;quizRenderSession();}")) {
  throw new Error("Changing translation from the Quiz overview must not auto-open an unfinished session.");
}
if (!applicationSource.includes("const showQuizSession=quizSignedIn&&!showQuizResults&&!!quizPageState.session&&!!quizPageState.sessionView;") ||
    !applicationSource.includes("const showQuizHome=quizSignedIn&&!showQuizResults&&!showQuizSession;")) {
  throw new Error("Course availability must preserve the learner's selected Quiz subview.");
}
if (!applicationSource.includes('const quizViewBefore=location.hash==="#quiz"') ||
    !applicationSource.includes('if (quizViewBefore==="session" && quizPageState.session)') ||
    !applicationSource.includes('else if (quizViewBefore==="home")')) {
  throw new Error("Changing translation must preserve the exact Quiz subview the learner was viewing.");
}
if (!applicationSource.includes("let coursePreferenceSelectionVersion = 0;") ||
    !applicationSource.includes("const selectionVersionAtStart=coursePreferenceSelectionVersion;") ||
    !applicationSource.includes("selectionVersionAtStart!==coursePreferenceSelectionVersion")) {
  throw new Error("A stale cloud preference read must not overwrite a newer local course/translation selection.");
}
if (!applicationSource.includes("const requestedCourse=courseSelector.value||course||\"en\";") ||
    !applicationSource.includes("const requestedTranslation=translationSelector.value||translationLanguage||\"en\";")) {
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
if (applicationSource.includes('if(course==="zh"){quizStatus("The Chinese learning course is not available in Quiz yet.")')) {
  throw new Error("Chinese Quiz must be accessible when Chinese is the selected learning course.");
}
if (!applicationSource.includes('function quizTranslationVisible(code){return code === "zh" || code === "en" || code === "ms" || code === "ja";}') ||
    !applicationSource.includes('showTranslation&&(effectiveTranslation==="ms"||!chineseTranslationQuestion)') ||
    !applicationSource.includes('quizMalayOption(q,option,s.learning_language_code)')) {
  throw new Error("Quiz must display the selected English, Chinese, Malay or Japanese support translation without duplicating translation prompts.");
}
if (!mockTesting.includes("correct_option_id:question.correct_option_id") || !mockTesting.includes("delete item.correct_option_id")) {
  throw new Error("Mock answer shuffling must preserve correct option identity and hide answer keys before submission.");
}
if (!mockTesting.includes('question.question_type==="chinese_translation"') || !applicationSource.includes('q.question_type==="chinese_translation"') ||
    !applicationSource.includes("const primaryText=chineseTranslationQuestion?option.translation_text:option.learning_text")) {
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
    !applicationSource.includes('supabaseClient.rpc("get_my_quiz_review"') ||
    !applicationSource.includes("const quizPracticeRows = []") ||
    !applicationSource.includes("data-practice-lesson") ||
    !applicationSource.includes("openLesson(lessonId)")) {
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
if (!html.includes('quizPageState.result=null;') ||
    !html.includes('quizPageState.sessionView=false;') ||
    !html.includes('if(typeof quizShowHome==="function")quizShowHome();')) {
  throw new Error("Ordinary navigation to Quiz must reset stale completed-review state and show the Quiz overview.");
}
if (!mockTesting.includes("correct_count:row.correct_count")) {
  throw new Error("Mock Quiz history must include the actual correct-answer count.");
}
for (const feature of [
  "function refreshTranslationViews(nextLanguage)",
  "renderLesson(activeLesson, true)",
  'quizEl("quizNext").hidden=pos>=s.question_count',
  "quiz-difficulty-count",
  "Build confidence with essential vocabulary",
  "Stretch your command of English",
  "linear-gradient(135deg,#202b46",
  "Math.random()*(i+1)"
]) {
  if (!html.includes(feature) && !mockTesting.includes(feature) && !lessons.includes(feature) && !applicationSource.includes(feature)) {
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
if (html.includes('id="quizRefresh"') || quiz.includes('quizEl("quizRefresh")') || quiz.includes('set("#quizRefresh"')) {
  throw new Error("The obsolete Quiz Refresh control must remain removed.");
}
if (!quiz.includes('Teruskan Kuiz anda') || !quiz.includes('Sejarah Kuiz') || !quiz.includes('Semak jawapan')) {
  throw new Error("New Quiz resume and history labels must include Malay localization.");
}
if (!html.includes('id="quizActiveMeta"') || !quiz.includes("function quizRenderActiveSession") ||
    !quiz.includes("quiz-history-entry") || !quiz.includes("quiz-history-review-button")) {
  throw new Error("The redesigned Continue your Quiz and Quiz History interfaces are incomplete.");
}
if (!/<section\\b[^>]*id="flashcardsPage"[^>]*class="page-panel"[^>]*aria-label="Games"[^>]*>/.test(html) ||
    html.includes('id="flashcardsHeading"') || games.includes('<h2>Games</h2>') ||
    !games.includes('<h2 id="gamesPageHeading">Games</h2>')) {
  throw new Error("Games must show its heading and description only once inside the Games banner.");
}
if (!quiz.includes('theme:"quiz"') || !confirmationScript.includes('labels.theme === "quiz"') ||
    !html.includes('class="learning-intro-faq-list"') || !quizCss.includes("learning-intro-faq")) {
  throw new Error("Quiz-specific introduction and confirmation prompt treatments are incomplete.");
}
if (!html.includes('id="quizHome"') || html.includes("quiz-home-hero") || html.includes("YOUR NEXT CHALLENGE") ||
    !quiz.includes('class="quiz-question-card"') || !quizCss.includes("quizSlideFromRight") || !quizCss.includes("quizSlideFromLeft")) {
  throw new Error("The streamlined Quiz home, active test UI or directional question transitions are missing.");
}
if (!quizCss.includes("quiz-screen-enter") || !applicationSource.includes("quizAnimateScreen(element)") ||
    !applicationSource.includes("function quizRenderSession(transitionDirection=null)") ||
    !applicationSource.includes('quizRenderSession(direction)') ||
    !applicationSource.includes('data-dashboard-daily-quiz-review') ||
    !dailyLearning.includes('daily-review-correct')) {
  throw new Error("U2.8.0 active-test transitions or completed-activity review contracts are incomplete.");
}
if (!html.includes(".dashboard-tab-panel[hidden]") || !applicationSource.includes("setDashboardTab(activeDashboardTab)") ||
    !applicationSource.includes("data-dashboard-daily-lesson-review") || !applicationSource.includes("data-dashboard-daily-activity-review") ||
    !applicationSource.includes('quizReview(quizReviewButton.dataset.dashboardDailyQuizReview||quizReviewButton.dataset.dashboardQuizReview,"dashboard")') ||
    !applicationSource.includes("window.SwiftDictionaryFlashcards?.reviewGame?.(sessionId)")) {
  throw new Error("Dashboard tabs and in-place review actions for all Daily History activity types are incomplete.");
}
if (!dailyLearning.includes("window.SwiftDictionaryDailyLearning") ||
    !dailyLearning.includes("reviewFromDashboard(row)") ||
    !dailyLearning.includes("options.fromDashboard")) {
  throw new Error("Completed Daily Learning content must be reviewable without navigating away from Dashboard.");
}
if (!applicationSource.includes("function openDashboardLessonReview") || !applicationSource.includes("function openDashboardReview") ||
    !applicationSource.includes('data-dashboard-review-close')) {
  throw new Error("Dashboard must provide an in-place read-only review surface for completed lessons and Quiz sessions.");
}

console.log("Quiz frontend validation passed: inline JavaScript parses, required Quiz screens/RPCs exist, account-scoped learning introductions and Chinese Quiz language routing and selected translation display are wired, lesson translation refresh and Quiz snapshot fallback are wired, simplified difficulty cards and last-question navigation are present, mock answer positions are randomized, answer review is wired, and private Quiz tables are not queried directly.");
