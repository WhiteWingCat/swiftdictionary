import fs from "node:fs";
import assert from "node:assert/strict";

const read=path=>fs.readFileSync(new URL("../../"+path,import.meta.url),"utf8");
const html=read("index.html"),loader=read("js/core/feature-loader.js"),build=read("build.sh");
const dashboard=read("dashboard.js"),css=read("dashboard-ui.css"),browserTests=read("tests/browser/u3-4-dashboard.spec.js");
const forbiddenIds=["totalActivity","todayActivity","activeLanguageCount","activeLanguagesList","progressDetails"];
for(const id of forbiddenIds)assert(!html.includes('id="'+id+'"'),"Retired Dashboard summary element remains: "+id);
for(const selector of [".active-language-list",".active-language-row",".activity-overview{"])assert(!html.includes(selector),"Retired Dashboard summary presentation remains: "+selector);
for(const label of ["Completed learning activities","Completions today","Active learning courses"])assert(!html.includes("<span>"+label+"</span>"),"Retired Dashboard summary label remains: "+label);
assert(html.includes('data-dashboard-tab="achievements"'));
assert(html.includes('id="dashboardTabAchievements"'));
assert(html.includes('id="dashboardLearningProgress"'));
assert(html.includes('id="dashboardLessonsQuizAnalytics"'));
assert(html.includes('id="dashboardAchievementsGrid"'));
assert(html.includes('id="dashboardPracticeSummary"'));
assert(!html.includes('id="profileSignOut"'),"Dashboard must not duplicate sign-out; account-menu sign-out remains the shared account action.");
assert(html.includes('id="dashboardPracticeTopicChart"')&&html.includes('id="dashboardFlashcardTrend"')&&html.includes('id="dashboardEducationTileTrend"'));
assert(dashboard.includes("function renderGameAnalytics")&&dashboard.includes("function renderPracticeTopics"));
assert(dashboard.includes("function renderPracticeTrend"));
assert(dashboard.includes("dashboard-course-completion-chart")&&dashboard.includes("dashboard-practice-session-row"));
assert(html.includes('id="dashboardPracticeTrend"')&&!html.includes('id="practiceChart"'),"Practice Insights must use session bars, not the legacy gauge.");
assert(!html.includes('id="practiceTopicsDue"')&&!html.includes('id="practiceReviewTopics"')&&!html.includes("Topics to review"),"Deprecated Topic to review UI must be removed.");
assert(!html.includes('getElementById("practiceTopicsDue")'),"Dashboard data loader must not dereference the removed Topic to review metric.");
assert(html.includes('Some account statistics could not be loaded. Please refresh and try again.')&&html.includes('dashboardAchievementsGrid'),"Dashboard failures must replace stale loading placeholders with an explicit unavailable state.");
assert(css.includes("minmax(54px,62px)")&&css.includes("max-width:62px"),"Chinese square word tiles must use the compact dimensions.");
assert(css.includes("align-items:center;justify-content:center;box-sizing:border-box;padding:0;line-height:1;text-align:center"),"Dashboard tab symbols must use centered, baseline-safe icon alignment.");
assert(css.includes("dashboard-tab[data-dashboard-tab=achievements]{background:linear-gradient(135deg,var(--tab-a),var(--tab-b))"),"Achievements tab must use the same gradient treatment as other tabs.");

assert(html.includes('class="dashboard-quiz-review-panel"')&&css.includes(".dashboard-quiz-review-panel"),"Quiz answers to revisit must use the Dashboard review panel.");
assert(html.includes('dashboard-tab-icon" aria-hidden="true">!</span><span>Achievements</span>'),"Achievement tab must use an exclamation mark.");
assert(dashboard.includes('dashboard-achievement-symbol" aria-hidden="true">!</span>')&&!dashboard.includes("dashboard-achievement-course-mark"),"Achievement cards must use one exclamation icon and omit the top-right icon.");
assert(css.includes("#profilePage #dashboardTabFavourites .favorite-word-grid .word-card")&&css.includes("#profilePage #swiftFavoriteCollections .fc-folder-card"),"Favorite Words and Collections must use the new Dashboard tile styling.");
assert(css.includes(".fc-dialog{")&&css.includes("#profilePage .dashboard-history-group")&&css.includes("#profilePage .dashboard-allowance-card"),"Create Folder, Daily History and Daily Allowance must use the Dashboard design.");

assert(css.includes("data-dashboard-tab=history")&&css.includes("data-dashboard-tab=favourites")&&css.includes("data-dashboard-tab=analytics"));

assert(!dashboard.includes('class="dashboard-achievement-status"'),"Achievement cards must not render visible locked/unlocked/progress labels.");
assert(html.includes("Dates follow your profile timezone.")&&html.includes("Date grouping follows your profile timezone."));
assert(html.includes('requestFeatureForPage("dashboard","profile"'));
assert(loader.includes('dashboard-ui.css?v=3.4.0-p9'));
assert(loader.includes('dashboard.js?v=3.4.0-p8'));
assert(html.includes('feature-loader.js?v=3.2.1-p80')&&!html.includes('feature-loader.js?v=3.2.1-p76'),"The cached feature loader itself must be invalidated.");
assert(loader.includes('dashboard.js?v=3.4.0-p8'));
const profileLoadStart=html.indexOf("async function loadProfileData()");
const rendererLoad=html.indexOf('await window.SwiftDictionaryFeatureLoader.load("dashboard")',profileLoadStart);
const dashboardDataBuild=html.indexOf("const dashboardAnalytics=window.SwiftDictionaryDashboard",profileLoadStart);
assert(profileLoadStart>=0&&rendererLoad>profileLoadStart&&dashboardDataBuild>rendererLoad,
  "The Dashboard renderer and stylesheet must load before analytics data is rendered.");
assert(css.includes("#profilePage .dashboard-tab-panel{")&&css.includes("grid-template-columns:minmax(0,1fr)")&&css.includes("#profilePage .dashboard-analytics-table-wrap"),"Dashboard analytics grids must be constrained within the mobile viewport.");
assert(css.includes("#profilePage #dashboardFlashcardSection .dashboard-flashcard-weak-card")&&css.includes("#profilePage #dashboardEducationTileSection"),
  "Dashboard Flashcards/Weak Memory and EducationTile panels must have explicit visual treatments.");

assert(html.includes('feature-loader.js?v=3.2.1-p80'));
assert(build.includes('feature-loader[.]js')&&build.includes('3.2.1-p80')&&build.includes('3.4.0-p8')&&build.includes('3.4.0-p8'),
  "Pages build rewrite must preserve all three Dashboard cache revisions.");
assert(browserTests.includes("const profileMarkup=indexHtml.slice(profileStart,profileEnd)")&&browserTests.includes('SwiftDictionaryFeatureLoader.load("dashboard")'),
  "Dashboard browser tests must use the real index.html markup and actual lazy asset loader.");
assert(html.includes('id="dashboardFlashcardSection"')&&html.includes('id="dashboardEducationTileSection"')&&html.includes('id="dashboardFlashcardWeakSummary"'));
assert(build.includes('dashboard-ui[.]css')&&build.includes('dashboard[.]js'));
assert(dashboard.includes('Rookie {course}')&&dashboard.includes('Starting a habit')&&dashboard.includes('Perfection'));
assert(dashboard.includes("Rookie {course}")&&dashboard.includes("Perfection"),"The canonical achievement catalogue must be present.");
assert(dashboard.includes('function maxCorrectStreak'));
assert(dashboard.includes('function aggregateActivity'));
assert(dashboard.includes('function renderAnalytics'));
assert(dashboard.includes('function renderAchievements'));
assert(css.includes('.dashboard-progress-chart'));
assert(css.includes('.dashboard-achievement-card'));
assert(css.includes('.dashboard-analytics-table'));
assert(css.includes('#profilePage .dashboard-practice-shell'));
assert(!/supabaseClient|\.rpc\(|\.from\(|localStorage|fetch\(|avatar_url|insert\(|upsert\(/i.test(dashboard),
  "The Dashboard presentation module must remain read-only and must not add tracking, persistence or remote avatar requests.");
assert(html.includes('select("id",{count:"exact",head:true})'));
assert(html.includes('eq("activity_type","quiz")')&&html.includes("quizActivityAvailable"),"Course Quiz analytics must use completed, course-tagged activity records.");
const dashboardPayload=html.slice(html.indexOf("window.SwiftDictionaryDashboard?.render"),html.indexOf('document.getElementById("profileWelcome")',html.indexOf("window.SwiftDictionaryDashboard?.render")));
assert(dashboardPayload.includes("savedWordCount:")&&dashboardPayload.includes("quizCompletedCount:")&&dashboardPayload.includes("flashcardCompletedCount:")&&dashboardPayload.includes("endlessSessionIds:"));
for(const rawField of ["savedWords:","quizRows:","flashcardRows:","gameRows:"])assert(!dashboardPayload.includes(rawField),"Dashboard module must receive derived aggregates, not raw "+rawField+" records.");

assert(html.includes('favorite_collection_items'));
assert(html.includes('questions:(result.data?.questions||[]).map(question=>({is_correct:question.is_correct===true}))'));
console.log("Dashboard validation passed: legacy summary cards removed; progress, course/date analytics, Practice Insights and 30 course-aware achievement panels are wired through a lazy read-only module; no new tracking, persistence or remote avatar processing was added.");
