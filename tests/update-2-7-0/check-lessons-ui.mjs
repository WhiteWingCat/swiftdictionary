import fs from "node:fs";
import assert from "node:assert/strict";
import vm from "node:vm";
const html=fs.readFileSync("index.html","utf8");
const css=fs.readFileSync("lessons-ui.css","utf8");
const daily=fs.readFileSync("daily-learning.js","utf8");
const featureLoader=fs.readFileSync("js/core/feature-loader.js","utf8");
const globalSelectors=fs.readFileSync("js/core/global-language-selectors.js","utf8");
const lessonsRuntime=fs.readFileSync("lessons.js","utf8");
const englishLessonsSource=fs.readFileSync("data/languages/english-lessons.js","utf8");
const englishLessonsContext={window:{}};
vm.runInNewContext(englishLessonsSource,englishLessonsContext,{filename:"data/languages/english-lessons.js"});
const englishLessons=englishLessonsContext.window.SWIFT_ENGLISH_LESSONS;
const workflow=fs.readFileSync(".github/workflows/update-2-7-0-chinese-dictionary.yml","utf8");
const build=fs.readFileSync("build.sh","utf8");
const premium=fs.readFileSync("premium-plan.js","utf8");
const startAllowanceMigration=fs.readFileSync("supabase/migrations/20261122143000_update_2_7_0_lesson_start_allowance.sql","utf8");
const count=(s,p)=>(s.match(p)||[]).length;
assert.equal(count(html,/id="dailyPreferencesLegend"/g),1);
assert(html.includes('data-i18n="dictionary.title">Dictionary</h1>') && html.includes('data-i18n="dictionary.eyebrow">WORD EXPLORER</div>'));
assert(html.includes('Explore words, discover meanings and examples, and build your vocabulary.'));
assert(/\.dictionary-filter-pills,\s*#dictionaryFilterColumn\s*\{[^}]*display:flex!important;flex-flow:row nowrap!important/.test(html), "Dictionary filter pills must remain in one horizontal row.");
assert(css.includes('#lessonsPage #dailyActivityGrid .daily-activity-tabs{') && css.includes('display:flex!important;flex-flow:row nowrap!important'));
assert(daily.includes('data-allowance-display="numeric-only"'));
assert(daily.includes("const poolSize = pool.length") && daily.includes("poolSize < 90") && daily.includes("poolSize % 3 !== 0"), "Daily Discovery must use the active language pool while retaining the minimum-size and three-slot safeguards.");
assert(!daily.includes('daily-activity-allowance-track'), "Daily allowance must be numeric only; no progress gauge markup.");

const d0=html.indexOf('<section id="dailyLearningPage"'); const d1=html.indexOf("</section>",d0);
const p0=html.indexOf('<section id="preferencesPage"'); const p1=html.indexOf("</section>\n  </main>",p0);
const l0=html.indexOf('<section id="permanentLessonsPanel"'); const l1=html.indexOf('\n        </section>\n      </div>\n    </section>\n    <section id="lessonDetailPage"',l0);
assert(d0>=0&&d1>d0&&p0>=0&&p1>p0&&l0>=0&&l1>l0&&d0<l0);
assert(!html.slice(d0,d1).includes("daily-preferences"));
assert(html.slice(p0,p1).includes('id="dailyPreferencesLegend"'));
assert(html.slice(p0,p1).includes('id="dailyPreferencesStatus"'));
assert(html.includes('if (page === "preferences") {') && html.includes('requestFeatureForPage("dailyLearning","preferences"'), "Preferences must request the Daily Learning feature through the lazy feature loader.");
assert(daily.includes("function setDailyPreferenceStatus"));
assert(daily.includes('byId("dailyPreferencesStatus")'));
const permanent=html.slice(l0,l1);
for(const id of ['class="difficulty-tabs"','id="lessonAllowance"','id="lessonCards"'])assert(permanent.includes(id));
assert.match(featureLoader,/lessons-ui\.css\?v=4\.0\.0-ja1/);
assert(!css.includes(".daily-activity-tab-indicator{\n  display:inline-flex"), "Daily Learning tabs must not display +/- expand/collapse icons.");
assert(css.includes("#lessonsPage #dailyActivityGrid .daily-activity-tab-indicator{display:none!important}"));
assert(!css.includes(".daily-activity-allowance-track{"), "Daily Learning allowance must not include a gauge or progress track.");
assert(daily.includes('const cardsLayoutClass="single-column";'));
assert(css.includes("#lessonsPage #dailyActivityGrid .daily-activity-cards.premium") && css.includes("grid-template-columns:minmax(0,1fr)!important"));
assert(css.includes(".lesson-start-confirm-dialog") && css.includes(".lesson-start-confirm-actions button"));
assert(css.includes("#dailyActivityReader .daily-discovery-modal"));
assert(css.includes("#lessonsPage #dailyActivityGrid .daily-activity-panel[data-activity-theme]"));
assert(css.includes("--lessons-gradient-deep:linear-gradient(145deg,#1d416f 0%,#142846 55%,#10233f 100%)"));
for(const purple of ["#40325d","#927abf","#514071","#8871b0","#55427f","#684c91","#3d315f","#4c3a70","#584579","#674d8d","#8060a7","#4b396f","#5a477d","#62477f","#59477e","#8563aa","#594579","#574579","#785a9c","#5d4a82"])assert(!css.toLowerCase().includes(purple),"Lessons stylesheet must not retain purple/violet palette stop "+purple);

assert.match(featureLoader,/daily-learning\.js\?v=[^"']+/);
assert(featureLoader.includes("permanent-lesson-confirmation.js?v=2.8.0-r5"));
assert(/#lessonsPage #dailyActivityGrid \.daily-activity-cards\s*\{\s*grid-template-columns:minmax\(0,1fr\)!important/.test(css));
assert(css.includes("#lessonsPage #dailyActivityGrid .daily-activity-heading{"));
assert(css.includes("#learningIntroBackdrop[data-learning-intro-page=\"lessons\"] .learning-intro-dialog"));

assert(css.includes("linear-gradient(135deg,#315f94 0%,#294d7e 52%,#142846 100%)"), "Lessons surfaces must use the blue-to-dark-blue palette.");
assert.match(html, /dailyLearningPage"\)\.hidden=!lessonsSignedIn/); assert(lessonsRuntime.includes('class="lesson-key-point lesson-expandable-item"'));
for(const key of ["daily_topic","daily_application","daily_discovery","daily_revision"])assert(css.includes('.daily-activity-tab[data-daily-tab="'+key+'"]'));
assert(css.includes("Independent rounded tabs sit above a fully rounded activity panel"));
assert(css.includes("display:flex!important;flex-flow:row wrap!important"));
assert(css.includes("border-radius:999px!important"));
assert(css.includes("border-radius:18px!important"));
assert(css.includes("daily-drawer-footer-actions"));
assert(css.includes("text-shadow:0 1px 2px rgba(0,0,0,.48)")); assert(css.includes("width:50vw")); assert(css.includes("max-width:1320px")); assert(css.includes("flex-basis:62vw;width:62vw")); assert(css.includes("flex-basis:100vw;width:100vw"));
assert(css.includes("overflow:hidden")); assert(css.includes("min-inline-size:0"));
assert(css.includes("color:#d9e6fb!important")); assert(css.includes("color:#d5e0f0!important"));
assert(css.includes("prefers-reduced-motion:reduce")); assert(daily.includes("data-activity-theme="));
assert(daily.includes('reader.classList.add("closing")')); assert(daily.includes("document.body.appendChild(reader)")); assert(!daily.includes("daily-activity-allowance-track"), "Daily allowance must be numeric only, with no gauge markup.");
assert(!daily.includes("dailyUi(meta.description,meta.descriptionZh)"));
assert(!daily.includes("const resetMessage =") && !daily.includes("const panelDescription =")); assert(workflow.includes("check-lessons-ui.mjs"));
assert(lessonsRuntime.includes("lessonExpandableGroup")); assert(lessonsRuntime.includes("data-lesson-list-toggle")); assert(lessonsRuntime.includes("lesson-question-title")); assert(lessonsRuntime.includes("lesson-answer-options")); assert(css.includes(".lesson-expandable-item[hidden]")); assert(css.includes(".lesson-question-title")); assert(css.includes(".lesson-answer-options.compact"));
const chineseLessonsSource=fs.readFileSync("data/chinese-lessons.js","utf8");
const chineseLessons=JSON.parse(chineseLessonsSource.replace(/^window\.SWIFT_CHINESE_LESSONS\s*=\s*/,"").replace(/;\s*$/,""));
for(const lessons of Object.values(chineseLessons))for(const lesson of lessons)for(const question of lesson.practices||[lesson.practice]){
  assert(question.q && typeof question.q==="object" && question.q.zh && question.q.pinyin && question.q.en, "Chinese lesson practice prompt must be bilingual and pinyin-supported: "+lesson.id);
}
console.log("U2.7.0 Lessons UI structure, expandable content, practice layout, daily activity drawer and responsive controls passed.");

assert(!html.includes('daily-learning-heading-mark" aria-hidden="true">✧'));
assert(!html.includes('permanent-lessons-mark" aria-hidden="true">✦'));
assert(daily.includes("const chineseDailyLearning = window.SWIFT_CHINESE_DAILY_LEARNING") && daily.includes("const dailyContentFor = language =>") && daily.includes("else if(language===\"zh\")content=window.SWIFT_CHINESE_DAILY_LEARNING||chineseDailyLearning") && daily.includes("const dailyTopicPool = () => dailyContentFor(snapshot.learningLanguage).topics") && daily.includes("const dailyApplicationPool = () => dailyContentFor(snapshot.learningLanguage).applications") && daily.includes("const dailyDiscoveryPool = (language = snapshot.learningLanguage) =>") && daily.includes("window.SWIFT_CHINESE_DAILY_LEARNING?.discovery") && daily.includes("const rebuilt = buildMalayDailyDiscoveryPool()"), "Chinese Daily Learning must be selected through the U3.0 language-owned content package.");
assert(daily.includes("dailyQuestionPrompt(question)") && daily.includes("dailyQuestionOption(option)"));
assert(daily.includes("window.requestAnimationFrame(() =>"));
assert(!css.includes("@keyframes dailyDrawerIn") && !css.includes("@keyframes dailyDrawerOut"), "The drawer should use one transition-based motion system.");
assert(css.includes("transition:transform .48s cubic-bezier(.2,.75,.25,1) !important"));
const drawerMotionStart=css.lastIndexOf("/* U2.7.0 owner feedback round 3");
const drawerMotionBlock=css.slice(drawerMotionStart);
const normalDrawerRule=drawerMotionBlock.match(/#dailyActivityReader \.daily-activity-modal \{([\s\S]*?)\n\}/)?.[1] || "";
assert(normalDrawerRule.includes("opacity:1;") && !normalDrawerRule.includes("opacity:.55;"), "Normal-motion drawer should slide without fading the panel itself.");
assert(!html.includes('id="dailyLearningAllowanceNote"'));
assert(html.includes("How are Daily Learning allowances shared?"));
assert(html.includes("每日学习额度如何共用？"));
assert(daily.includes('if(!cards.length && scheduled[0]) {') && daily.includes('const replayRow=historicalReplayRows.find(row=>row.content_id===scheduled[0].id)') && daily.includes('cards.push(replayRow?renderCard(scheduled[0],0,true,replayRow):renderCard(scheduled[0],0,false))'), "Daily Discovery must keep a scheduled item visible when the shared allowance was spent in another course.");
assert(css.includes("animation:none !important"));
assert(css.includes("transform:translate3d(-100%,0,0) !important") && css.includes("transform:translate3d(0,0,0) !important"));
assert(!css.includes(".permanent-lessons-mark") && !css.includes(".daily-learning-heading-mark"));
assert(!html.includes("permanent-lessons-mark") && !html.includes("daily-learning-heading-mark"));
assert(css.includes("#dailyActivityReader.daily-activity-backdrop.open{opacity:1}"));
assert(lessonsRuntime.includes('translationLanguage==="en"') && lessonsRuntime.includes("lesson-english-line") && css.includes(".lesson-english-line"));
console.log("U2.7.0 feedback regression checks passed: Chinese Daily Learning, translation visibility, decorative marks and drawer transitions.");


assert(daily.includes('const isChineseLearningCourse = () => snapshot.learningLanguage === "zh";'));
assert(daily.includes('drawerPanel.getBoundingClientRect()'));
assert(daily.includes('window.addEventListener("swiftdictionary:course-changed"'));
assert(daily.includes('snapshot.completedToday || []).filter(row => row.activity_type === type && row.status === "completed"'));
assert(daily.includes("snapshot.dailyResults || []"),"All-time history remains available to prevent reusing previously completed content.");
assert(daily.includes('.eq("language_code",language).eq("status","completed")'));
assert(daily.includes('.eq("language_code",language).eq("status","in_progress")'));
assert(!daily.includes('panelDescription'));
assert(daily.includes('item.titleEn'));
assert(daily.includes('titleEn:"Review: "+(source.titleEn || source.title)'));
assert(daily.includes('reader.getBoundingClientRect()'));
assert(daily.includes('completedTodayCount') && daily.includes('visibleDailySlots'), 'Historical review cards must not consume today\'s new activity slots.');
const dailyLoadStart=daily.indexOf("async function loadDailyData");
assert(daily.indexOf("const language = prefs.learning_language || \"en\";",dailyLoadStart)<daily.indexOf('from("daily_activity_sessions")',dailyLoadStart),"Daily Learning language must be resolved before language-scoped session queries.");
assert(daily.includes('String(contentId || "").split(":")[2]'),"Completed adaptive revision must replay its original source material.");
assert(css.includes('#lessonReaderContent mark[class*="lesson-focus-"]'));
assert(css.includes("color:#ffffff !important"));
assert(css.includes("font-weight:800 !important"));
assert(!css.includes(".lesson-focus-subject {") && !css.includes(".lesson-focus-verb {") && !css.includes(".lesson-focus-object {"));

assert(html.includes('swiftdictionary:course-changed'));
for(const id of ['b-present','b-countable-nouns','i-conditionals','a-hedging']) {
  const lesson=Object.values(englishLessons||{}).flat().find(item=>item.id===id);
  assert(lesson && lesson.breakdown && Array.isArray(lesson.breakdown.sentence) && lesson.breakdown.sentence.length>=2,"Expected contextual English sentence breakdown: "+id);
}

assert(html.includes("pinyinForSenseExample(example,item.word,sense.part)"),"Polyphonic sense examples must use their selected reading for pinyin.");
const chineseLessonsWithBreakdown=Object.values(chineseLessons).flat().filter(lesson=>lesson.breakdown);
assert(chineseLessonsWithBreakdown.length>=7,"Context-relevant Chinese lessons should include reusable sentence breakdowns.");

const confirmation=fs.readFileSync("permanent-lesson-confirmation.js","utf8");
const topicHighlights=fs.readFileSync("lesson-topic-highlights.js","utf8");
new vm.Script(confirmation,{filename:"permanent-lesson-confirmation.js"});
assert(confirmation.includes("linear-gradient(135deg,#315f94 0%,#294d7e 52%,#142846 100%)"), "Lesson allowance confirmation prompt must use the blue-to-dark-blue palette.");
new vm.Script(topicHighlights,{filename:"lesson-topic-highlights.js"});
assert(topicHighlights.includes('["Choose a, an or the", ["a", "an", "the"]]'));
assert(topicHighlights.includes("lesson-topic-highlight"));
assert(topicHighlights.includes("lesson-role-neutral"));
assert(featureLoader.includes("permanent-lesson-confirmation.js") && featureLoader.includes("lesson-topic-highlights.js"));
assert(startAllowanceMigration.includes("new.event_type <> 'started'"));
assert(startAllowanceMigration.includes("lesson_progress_charge_on_first_start"));
assert(startAllowanceMigration.includes("create or replace function private.record_lesson_start_allowance()"));
assert(startAllowanceMigration.includes("drop function if exists public.record_lesson_start_allowance()"));
assert(startAllowanceMigration.includes("Daily lesson start limit reached"));
assert(startAllowanceMigration.includes("private.learning_allowance_usage"));
assert(build.includes("daily-learning") && build.includes("lessons-ui"));
assert(confirmation.includes("Selecting this lesson will consume one daily lessons allowance, are you sure?"));
assert(confirmation.includes("Lesson started. One daily lesson allowance has been used. Resuming is free."));
assert(confirmation.includes('data-confirm="yes"') && confirmation.includes('data-confirm="no"'));
assert(confirmation.includes('target.click()'));
assert(confirmation.includes('document.querySelectorAll("#lessonCards .lesson-card")'));
assert(confirmation.includes('card.dataset.lessonId === button.dataset.lessonId'));
assert(lessonsRuntime.includes('b.dataset.lessonId=x.id'),"Lesson cards need a stable ID so a confirmation can survive allowance-triggered re-renders.");
assert(confirmation.includes(".lesson-status.completed,.lesson-status.in-progress"));
assert(!daily.includes("daily-activity-allowance-track"), "Daily allowance must be numeric only, with no gauge markup.");
assert(daily.includes("daily-activity-allowance-top"));
assert(!daily.includes("dailyUi(meta.description,meta.descriptionZh)"));
assert(!daily.includes("Your allowance resets at midnight"));
assert(!daily.includes("You have completed all of today’s"));
assert(chineseLessonsSource.includes("二零二六年") && !chineseLessonsSource.includes("二〇二六年"));
assert(!chineseLessonsSource.includes("Maya") && !chineseLessonsSource.includes("玛雅"));
console.log("U2.7.0 owner feedback regression checks passed: confirmation-before-start, free resume/review, allowance copy removal, white topic emphasis and Chinese-native example names.");

assert(css.includes("transition:transform .48s cubic-bezier(.2,.75,.25,1) !important"));
assert(css.includes("#dailyActivityReader.open .daily-activity-modal"));
assert(css.includes("#dailyActivityReader.closing .daily-activity-modal"));
assert(css.includes("transition:opacity .12s ease !important") && css.includes("transform:none !important"), "Reduced-motion users should receive a brief fade without the sliding panel.");
assert.match(featureLoader,/lessons-ui\.css\?v=4\.0\.0-ja1/);
assert(build.includes("daily-learning[.]js") && /3.10.0-ja55/.test(build));
assert(build.split("\n").some(line=>line.includes("daily-learning[.]js") && /v=3\.10\.0-ja55/.test(line)));
assert(build.split("\n").some(line=>line.includes("lessons-ui[.]css") && /v=4\.0\.0-ja1/.test(line)));
assert(build.split("\n").some(line=>line.includes("feature-loader[.]js") && /v=4\.0\.0-ja-preview1/.test(line)));
assert(build.includes("feature-loader[.]js") && /4\.0\.0-ja-preview1/.test(build));

assert(daily.includes(" ? 120 : 500"));

assert(topicHighlights.includes("const allowedSelector ="));
assert(topicHighlights.includes(".lesson-explanation-paragraph"));
assert(topicHighlights.includes(".lesson-example"));
assert(topicHighlights.includes(".lesson-breakdown-sentence"));
assert(topicHighlights.includes("function getExplanationParagraphs"));
assert(topicHighlights.includes("const curatedTopics ="));
assert(!topicHighlights.includes("createTreeWalker(root, NodeFilter.SHOW_TEXT"));

assert(build.includes("lesson-topic-highlights") && build.includes("2.7.0-r7"));


// U3.4 Phase 3: collapsible daily sections, accessible allowances and Lessons hierarchy.
assert(daily.includes("let dailyTabsCollapsed = true;"));
assert(daily.includes('role="group" aria-label="') && daily.includes("Daily activity sections — select one to expand or collapse"));
assert(daily.includes('aria-expanded="\' + expanded + \'" aria-controls="dailyActivityPanel"'));
assert(daily.includes('(dailyTabsCollapsed?" hidden":"")'));
assert(daily.includes('dailyTabsCollapsed=!dailyTabsCollapsed'));
assert(daily.includes('const tabsContainer=grid.querySelector(".daily-activity-tabs")') && daily.includes('if(!grid.dataset.dailyTabsBound)') && daily.includes('grid.addEventListener("click",event=>'));
assert(!daily.includes('role="tablist"'));
assert(!daily.includes('role="tabpanel"'));
assert(html.includes('class="learning-banner lessons-banner section-banner"') && html.includes('id="lessonsBannerDescription"'));
assert(html.includes('class="lessons-help-tip-button" data-learning-help="lessons"') && html.includes('>?</button>'));
const lessonsBannerStart=html.indexOf('<section class="learning-banner lessons-banner section-banner"');
const lessonsBannerEnd=html.indexOf("</section>",lessonsBannerStart);
assert(html.slice(lessonsBannerStart,lessonsBannerEnd).includes('data-learning-help="lessons"'));
assert(!html.includes("lessons-help-row"));
assert(html.includes('id="dictionaryFilterColumn"') && html.includes('id="dictionaryTopicSelect"') && html.includes('id="dictionaryCategorySelect"') && html.includes('id="dictionaryAlphabetSelect"'));
assert(html.includes('id="dictionaryLegacyFilterSources"') && html.includes('id="savedFilter" class="filter-button dictionary-saved-filter"'));
assert(globalSelectors.includes('"dictionaryTopicSelect"') && globalSelectors.includes('"dictionaryCategorySelect"') && globalSelectors.includes('"dictionaryAlphabetSelect"'));
assert(globalSelectors.includes('label.querySelector("span")'));
assert(globalSelectors.includes('"lessonTopicFilter"') && globalSelectors.includes('control.select.dataset.placeholder'));
assert(daily.includes("daily-activity-allowance-top") && !daily.includes('class="daily-activity-tab-indicator"') && daily.includes('querySelectorAll(".daily-activity-tab-indicator,.daily-activity-tab-toggle-icon")'));
assert(html.includes('data-i18n="dictionary.title">Dictionary</h1>') && html.includes("Explore words, discover meanings and examples, and build your vocabulary."));
assert(html.includes("WORD EXPLORER") && html.includes("dataset.learningIntroPage=page"));
assert(html.includes(`id="learningIntroDismiss"`) && !html.includes(`id="learningIntroClose"`));
assert(html.includes(".dictionary-filter-pills .sd-language-trigger{") && html.includes(".dictionary-filter-pills .sd-language-listbox{") && html.includes("position:fixed;z-index:1300"));
assert(/\.dictionary-filter-pills,\s*#dictionaryFilterColumn\s*\{[^}]*display:flex!important;flex-flow:row nowrap!important/.test(html), "Dictionary filter pills must remain in one horizontal row.");
assert(html.includes("border-radius:999px") && html.includes("Saved Words"));
assert(lessonsRuntime.includes('get_my_learning_allowance_usage'));
assert(lessonsRuntime.includes('setCount(remaining+" / "+max,remaining+" of "+max+" lesson completions remaining today.")'));
assert(lessonsRuntime.includes('Resets at midnight ("+tz+").'));
assert(css.includes("#lessonsPage .lessons-banner{") && css.includes("#lessonsPage .lessons-content-stack{") && css.includes("#lessonsPage #lessonCards .lesson-card{"));
assert(css.includes("#lessonsPage .lessons-help-tip-button{") && css.includes("#lessonsPage #permanentLessonsPanel .difficulty-tabs{"));
assert(/\.dictionary-filter-pills,\s*#dictionaryFilterColumn\s*\{[^}]*overflow:visible;scrollbar-width:none;overscroll-behavior:visible;/.test(html), "Dictionary filter pills must preserve their horizontal layout overflow contract.");
assert(html.includes(".dictionary-legacy-filter-sources{display:none!important}"));
assert(css.includes('.daily-activity-panel[hidden]{display:none!important}'));
assert(css.includes("#lessonsPage #dailyActivityGrid .daily-activity-cards.single-column") && css.includes("grid-template-columns:minmax(0,1fr)!important"));
assert(css.includes('.daily-activity-card-action .primary-button{width:100%;min-height:46px'));
assert.match(featureLoader,/daily-learning\.js\?v=[^"']+/);
assert.match(featureLoader,/lessons\.js\?v=4\.0\.0-ja-preview1/);

// U3.4 visual acceptance: the page identity must be expressed through its full gradient surface system.
assert(html.includes("U3.4 Dictionary visual correction"));
assert(html.includes("#dictionaryFiltersPanel{") && html.includes("linear-gradient(145deg,#2b4b76"));
assert(html.includes("#wordGrid .word-card{") && html.includes("linear-gradient(140deg,#416b9d"));
assert(html.includes("#modalBackdrop .detail-section{") && html.includes("linear-gradient(135deg,#355b89"));
assert(css.includes("U3.4 visual correction — consistent blue-to-dark-blue gradient identity"));
assert(css.includes("#lessonsPage #permanentLessonsPanel .difficulty-tab{"));
assert(css.includes("#lessonsPage #lessonLibrary .lesson-card{"));
assert(css.includes("#lessonsPage .daily-activity-panel{"));
assert(css.includes("#lessonDetailPage #lessonReader.lesson-detail-reader{"));
assert(css.includes("#lessonDetailPage #lessonReaderContent .lesson-practice-box{"));
assert.match(featureLoader,/lessons-ui\.css\?v=4\.0\.0-ja1/);


assert(!html.includes('id="dailyLearningIntro"') && !html.includes('id="dailyLearningAllowanceNote"'));
assert(!html.includes('Explore structured lessons at your own pace.'));
assert(html.includes("What is Daily Learning?") && html.includes("What are Permanent Lessons?"));
assert(html.includes("每日学习包含哪些活动？") && html.includes("什么是永久课程？"));
assert(html.includes("Apakah yang terkandung dalam Daily Learning?") && html.includes("Apakah itu Permanent Lessons?"));
assert(!daily.includes("dailyLearningIntro:") && !daily.includes("dailyLearningAllowanceNote:"));
assert(!daily.includes("daily-activity-heading-note") && !daily.includes("panelDescription"));


assert(html.includes("#dictionaryPage .hero-banner::before") && html.includes("rgba(29,66,111,.86)"));
assert(html.includes("U3.4 global backdrop") && html.includes("background-attachment:fixed"));
assert(html.includes('scrollIntoView({behavior:"smooth",block:"center"})'));
assert(html.includes("U3.4 responsive shell correction"));
assert(html.includes('id="menuPremiumPlanOpen"') && html.includes('premium-plan.js?v=2.9.0-p4'));
assert(html.includes("grid-template-columns:repeat(4,minmax(0,1fr))") && html.includes("overflow:visible;padding:7px 0 10px"));
assert(html.includes("grid-column:1;grid-row:1") && html.includes("grid-column:2;grid-row:1"));
assert(premium.includes('getElementById("menuPremiumPlanOpen")') && premium.includes("triggers.forEach"));


assert(html.includes('class="modal-word-navigation"') && html.includes('id="previousButton"') && html.includes('id="nextButton"'));
assert(!html.includes('<button id="previousButton" class="secondary-button" type="button">← Previous</button>'));
assert(html.includes("position:fixed;top:0;right:0;bottom:0;left:auto"));
assert(html.includes("justify-content:flex-end!important") && html.includes("dictionaryDetailFadeIn"));

console.log("U3.4 Dictionary detail, Lessons, Help-tip and responsive shell contracts passed.");
