const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const dashboardCss = fs.readFileSync(path.resolve(__dirname,"../../dashboard-ui.css"),"utf8");
const dashboardJs = path.resolve(__dirname,"../../dashboard.js");

async function loadDashboard(page,width=1280){
  await page.setViewportSize({width,height:900});
  await page.setContent(`
    <style>${dashboardCss}</style>
    <section id="profilePage"><div id="profileContent">
      <nav class="dashboard-tab-bar">
        <button class="dashboard-tab" data-dashboard-tab="favourites">Favourites</button>
        <button class="dashboard-tab" data-dashboard-tab="progress">Learning Progress</button>
        <button class="dashboard-tab" data-dashboard-tab="achievements">Achievements</button>
        <button class="dashboard-tab" data-dashboard-tab="history">Daily History</button>
        <button class="dashboard-tab" data-dashboard-tab="analytics">Analytics</button>
      </nav>
      <div id="dashboardLearningProgress"></div>
      <button data-dashboard-progress-filter data-filter-group="course" data-filter-value="all" aria-pressed="true">All</button>
      <button data-dashboard-progress-filter data-filter-group="course" data-filter-value="en" aria-pressed="false">English</button>
      <button data-dashboard-progress-filter data-filter-group="range" data-filter-value="365" aria-pressed="true">365 days</button>
      <button data-dashboard-progress-filter data-filter-group="range" data-filter-value="30" aria-pressed="false">30 days</button>
      <div id="dashboardLessonsQuizAnalytics"></div>
      <button data-dashboard-analytics-filter data-filter-group="course" data-filter-value="all" aria-pressed="true">All courses</button>
      <button data-dashboard-analytics-filter data-filter-group="course" data-filter-value="zh" aria-pressed="false">Chinese</button>
      <button data-dashboard-analytics-filter data-filter-group="range" data-filter-value="90" aria-pressed="true">90 days</button>
      <div id="dashboardAchievementsGrid"></div>
      <button data-dashboard-achievement-filter data-filter-group="filter" data-filter-value="all" aria-pressed="true">All</button>
      <button data-dashboard-achievement-filter data-filter-group="filter" data-filter-value="unlocked" aria-pressed="false">Unlocked</button>
      <div id="dashboardFlashcardGames"></div><div id="dashboardFlashcardAttempts"></div><div id="dashboardFlashcardAccuracy"></div><div id="dashboardFlashcardStatus"></div>
      <div id="dashboardEducationTileGames"></div><div id="dashboardEducationTileRounds"></div><div id="dashboardEducationTileMistakes"></div><div id="dashboardEducationTileAccuracy"></div><div id="dashboardEducationTileWinRate"></div><div id="dashboardEducationTileStatus"></div>
            <section id="dashboardFlashcardSection" class="dashboard-flashcard-shell"><div id="dashboardFlashcardTrend"></div><div class="dashboard-flashcard-weak-card"><div class="dashboard-weak-memory-heading"><p class="eyebrow">PERSONALISED REVIEW</p><h4>Weak Memory</h4><p id="dashboardFlashcardWeakSummary">48 items to revisit</p></div><button class="dashboard-flashcard-review-button">Review Weak Memory</button></div></section><div id="dashboardEducationTileTrend"></div><div id="dashboardEducationTilePairs"></div>
      <div id="dashboardPracticeTopicChart"></div>
      <div id="dashboardPracticeTrend"></div><strong id="practiceCorrectCount">0</strong><strong id="practiceIncorrectCount">0</strong>
      <div class="dashboard-flashcard-weak-card" id="dashboardWeakMemory"></div>
      <section class="dashboard-educationtile-analytics" id="dashboardEducationTileSection"></section>
      <button data-dashboard-flashcard-filter data-filter-group="course" data-filter-value="all" aria-pressed="true">All courses</button>
      <button data-dashboard-flashcard-filter data-filter-group="course" data-filter-value="en" aria-pressed="false">English</button>
      <button data-dashboard-flashcard-filter data-filter-group="range" data-filter-value="90" aria-pressed="true">90 days</button>
      <button data-dashboard-flashcard-filter data-filter-group="range" data-filter-value="30" aria-pressed="false">30 days</button>
      <button data-dashboard-educationtile-filter data-filter-group="course" data-filter-value="all" aria-pressed="true">All courses</button>
      <button data-dashboard-educationtile-filter data-filter-group="course" data-filter-value="zh" aria-pressed="false">Chinese</button>
      <button data-dashboard-educationtile-filter data-filter-group="range" data-filter-value="30" aria-pressed="false">30 days</button>
      <button data-dashboard-educationtile-filter data-filter-group="range" data-filter-value="90" aria-pressed="true">90 days</button>
      <p id="dashboardPracticeSummary"></p>
    </div></section>`);
  await page.addScriptTag({path:dashboardJs});
  await page.evaluate(()=>{
    const now=Date.now(),day=(n)=>new Date(now-n*86400000).toISOString();
    window.SwiftDictionaryDashboard.render({
      translationLanguage:"en",timezone:"UTC",
      activityRows:[{language_code:"en",created_at:day(2)},{language_code:"zh",created_at:day(3)}],
      activityTotal:2,
      lessonRows:[{learning_language:"en",lesson_id:"en-1",difficulty:"beginner",completed_at:day(2)},{learning_language:"zh",lesson_id:"zh-1",difficulty:"advanced",completed_at:day(3)}],
      quizRows:[{status:"completed",session_id:"q1",learning_language_code:"en",difficulty:"advanced",completed_at:day(2)}],
      quizActivityRows:[{language_code:"en",created_at:day(2)},{language_code:"zh",created_at:day(3)}],quizActivityTotal:2,quizActivityAvailable:true,
      quizAvailable:true,lessonAvailable:true,
      savedWords:[{course:"en",word:"apple"}],savedWordsAvailable:true,
      collectionItemCount:0,collectionsAvailable:true,dailyCount:2,dailyAvailable:true,
      flashcardAnalyticsRows:[{incorrect_count:1,words_seen:10,correct_count:9,learning_language_code:"en",completed_at:day(2)},{incorrect_count:2,words_seen:10,correct_count:8,learning_language_code:"zh",completed_at:day(42)}],flashcardsAvailable:true,
      educationTileAnalyticsRows:[{rounds:8,correct_count:8,incorrect_count:2,status:"won",learning_language_code:"zh",translation_language_code:"en",completed_at:day(3)},{rounds:6,correct_count:6,incorrect_count:4,status:"lost",learning_language_code:"en",translation_language_code:"zh",completed_at:day(42)}],
      gameRows:[{game:"flashcard",mode:"recall",session_id:"f1",rounds:10},{game:"educationtile",mode:"beginner",session_id:"e1",rounds:10}],gamesAvailable:true,
      practice:{sessions:1,correct:8,questions:10,accuracy:80,topics:1,retries:2,topicStats:[{label:"Vocabulary",accuracy:65,questions:10}],trendDelta:4,recentRows:[
        {practice_at:day(1),correct_count:8,question_count:10},
        {practice_at:day(2),correct_count:6,question_count:10},
        {practice_at:day(3),correct_count:9,question_count:10}
      ]}
    });
  });
}

test("Dashboard removes summary cards and renders the accessible progress chart",async({page})=>{
  await loadDashboard(page);
  await expect(page.locator(".dashboard-progress-bar-column")).toHaveCount(12);
  await expect(page.locator(".dashboard-chart-summary")).toContainText("2 completed learning activities");
  await expect(page.locator("#dashboardPracticeSummary")).toContainText("8 of 10");
  await expect(page.locator("#dashboardPracticeTrend .dashboard-practice-session-row")).toHaveCount(3);
  await expect(page.locator("#practiceCorrectCount")).toHaveText("23");
  await expect(page.locator("#practiceIncorrectCount")).toHaveText("7");
  await expect(page.locator("#practiceChart")).toHaveCount(0);
  await expect(page.locator("#totalActivity,#todayActivity,#activeLanguageCount,#activeLanguagesList")).toHaveCount(0);
});

test("Dashboard presents all course-specific achievement variants as individual panels",async({page})=>{
  await loadDashboard(page);
  await expect(page.locator(".dashboard-achievement-card")).toHaveCount(30);
  await expect(page.locator(".dashboard-achievement-card h4").filter({hasText:"Rookie English"})).toHaveCount(1);
  await expect(page.locator(".dashboard-achievement-card h4").filter({hasText:"Rookie 简体中文"})).toHaveCount(1);
  await expect(page.locator(".dashboard-achievement-card h4").filter({hasText:"Rookie Bahasa Melayu"})).toHaveCount(1);
});

test("Dashboard course and date filters update progress and Lessons/Quiz analytics",async({page})=>{
  await loadDashboard(page);
  await page.locator('[data-dashboard-progress-filter][data-filter-group="course"][data-filter-value="en"]').click();
  await expect(page.locator("#dashboardLearningProgress .dashboard-chart-summary")).toContainText("1 completed learning activities");
  await page.locator('[data-dashboard-analytics-filter][data-filter-group="course"][data-filter-value="zh"]').click();
  const table=page.locator("#dashboardLessonsQuizAnalytics table");
  await expect(table.locator("tbody tr")).toHaveCount(1);
  await expect(table.locator("tbody tr")).toContainText("简体中文");
  await expect(table.locator("tbody tr td:nth-child(3)")).toHaveText("1");
  await expect(page.locator("#dashboardLessonsQuizAnalytics .dashboard-course-completion-chart .dashboard-course-bar-group")).toHaveCount(1);
});

test("late Endless review results cannot update a newly loaded account state",async({page})=>{
  await loadDashboard(page);
  await page.evaluate(()=>{
    let resolveOld;
    const oldReview=new Promise(resolve=>{resolveOld=resolve;});
    window.resolveOldEndless=()=>resolveOld([{questions:Array.from({length:50},()=>({is_correct:true}))}]);
    const initial={
      translationLanguage:"en",lessonRows:[],quizRows:[],quizActivityRows:[],quizActivityTotal:0,quizActivityAvailable:true,
      savedWords:[],collectionItemCount:0,dailyCount:0,flashcardRows:[],gameRows:[{game:"educationtile",mode:"endless",session_id:"previous-account",rounds:1}],
      lessonAvailable:true,quizAvailable:true,savedWordsAvailable:true,collectionsAvailable:true,dailyAvailable:true,
      flashcardsAvailable:true,gamesAvailable:true,endlessReviewsAvailable:true,endlessStreak:0,loadEndlessReviews:()=>oldReview
    };
    window.SwiftDictionaryDashboard.render(initial);
    window.SwiftDictionaryDashboard.onTabChange("achievements");
    window.SwiftDictionaryDashboard.render({
      ...initial,gameRows:[],loadEndlessReviews:async()=>[]
    });
    window.SwiftDictionaryDashboard.onTabChange("achievements");
  });
  const streakCard=page.locator("#dashboardAchievementsGrid .dashboard-achievement-card").filter({hasText:"I'm on a roll!"});
  await expect(streakCard).toHaveAttribute("aria-label",/Locked/);
  await page.evaluate(()=>window.resolveOldEndless());
  await expect(streakCard).toHaveAttribute("aria-label",/Locked/);
});

test("truncated analytics samples show lower bounds or unavailable, never false zeroes",async({page})=>{
  await loadDashboard(page);
  await page.evaluate(()=>{
    const now=new Date().toISOString();
    window.SwiftDictionaryDashboard.render({
      translationLanguage:"en",timezone:"UTC",activityRows:[],activityTotal:1500,
      lessonRows:Array.from({length:500},(_,i)=>({learning_language:"en",lesson_id:"lesson-"+i,difficulty:"beginner",completed_at:now})),
      quizRows:[],quizActivityRows:Array.from({length:1000},(_,i)=>({language_code:"en",created_at:now})),
      quizActivityTotal:1200,quizActivityAvailable:true,quizAvailable:true,lessonAvailable:true,
      savedWords:[],savedWordsAvailable:true,collectionItemCount:0,collectionsAvailable:true,
      dailyCount:0,dailyAvailable:true,flashcardRows:[],flashcardsAvailable:true,gameRows:[],gamesAvailable:true,
      practice:{sessions:0,correct:0,questions:0,accuracy:0,topics:0,retries:0}
    });
  });
  const rows=page.locator("#dashboardLessonsQuizAnalytics tbody tr");
  await expect(rows.filter({hasText:"English"}).locator("td:nth-child(2)")).toHaveText("≥500");
  await expect(rows.filter({hasText:"English"}).locator("td:nth-child(3)")).toHaveText("≥1000");
  await expect(rows.filter({hasText:"简体中文"}).locator("td:nth-child(2)")).toHaveText("—");
  await expect(rows.filter({hasText:"简体中文"}).locator("td:nth-child(3)")).toHaveText("—");
});

test("Dashboard layout remains within the mobile viewport",async({page})=>{
  await loadDashboard(page,390);
  await page.setViewportSize({width:390,height:844});
  const metrics=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,cards:getComputedStyle(document.querySelector(".dashboard-achievement-cards")).gridTemplateColumns}));
  expect(metrics.scroll).toBeLessThanOrEqual(metrics.width);
  expect(metrics.cards.split(" ").length).toBe(1);
});

test("achievement cards omit visible status labels while preserving the achievement filters",async({page})=>{
  await loadDashboard(page);
  await expect(page.locator(".dashboard-achievement-status")).toHaveCount(0);
  await expect(page.locator(".dashboard-achievement-card")).toHaveCount(30);
  await page.locator('[data-dashboard-achievement-filter][data-filter-value="unlocked"]').click();
  await expect(page.locator('[data-dashboard-achievement-filter][data-filter-value="unlocked"]')).toHaveAttribute("aria-pressed","true");
});

test("Flashcards and EducationTile analytics charts respond to course filters",async({page})=>{
  await loadDashboard(page);
  await expect(page.locator("#dashboardFlashcardTrend .dashboard-mini-bar-column")).toHaveCount(2);
  await expect(page.locator("#dashboardEducationTileTrend .dashboard-mini-bar-column")).toHaveCount(2);
  await page.locator('[data-dashboard-flashcard-filter][data-filter-group="course"][data-filter-value="en"]').click();
  await expect(page.locator("#dashboardFlashcardGames")).toHaveText("1");
  await expect(page.locator("#dashboardFlashcardAccuracy")).toHaveText("90%");
  await page.locator('[data-dashboard-educationtile-filter][data-filter-group="course"][data-filter-value="zh"]').click();
  await expect(page.locator("#dashboardEducationTileGames")).toHaveText("1");
  await expect(page.locator("#dashboardEducationTileAccuracy")).toHaveText("80%");
  await page.locator('[data-dashboard-flashcard-filter][data-filter-group="course"][data-filter-value="all"]').click();
  await page.locator('[data-dashboard-flashcard-filter][data-filter-group="range"][data-filter-value="30"]').click();
  await expect(page.locator("#dashboardFlashcardGames")).toHaveText("1");
  await expect(page.locator("#dashboardFlashcardAccuracy")).toHaveText("90%");
  await page.locator('[data-dashboard-educationtile-filter][data-filter-group="course"][data-filter-value="all"]').click();
  await page.locator('[data-dashboard-educationtile-filter][data-filter-group="range"][data-filter-value="30"]').click();
  await expect(page.locator("#dashboardEducationTileGames")).toHaveText("1");
  await expect(page.locator("#dashboardEducationTileAccuracy")).toHaveText("80%");
});

test("Practice Insights renders topic accuracy bars and a meaningful trend",async({page})=>{
  await loadDashboard(page);
  await expect(page.locator("#dashboardPracticeTopicChart .dashboard-practice-topic-row")).toHaveCount(1);
  await expect(page.locator("#dashboardPracticeSummary")).toContainText("improving");
});


test("Dashboard tabs use five distinct gradient identities with outlines and shadows",async({page})=>{
  await loadDashboard(page);
  const styles=await page.locator("[data-dashboard-tab]").evaluateAll(nodes=>nodes.map(node=>{
    const style=getComputedStyle(node);
    return {a:style.getPropertyValue("--tab-a").trim(),b:style.getPropertyValue("--tab-b").trim(),border:style.borderTopColor,shadow:style.boxShadow};
  }));
  expect(new Set(styles.map(item=>item.a+"|"+item.b)).size).toBe(5);
  for(const item of styles){expect(item.border).not.toBe("rgba(0, 0, 0, 0)");expect(item.shadow).not.toBe("none");}
});

test("Dashboard visualisations render instead of retaining loading placeholders",async({page})=>{
  await loadDashboard(page);
  await expect(page.locator("#dashboardPracticeTrend")).not.toContainText("Loading");
  await expect(page.locator("#dashboardPracticeTrend .dashboard-practice-session-row")).toHaveCount(3);
  await expect(page.locator("#dashboardFlashcardTrend")).not.toContainText("Loading");
  await expect(page.locator("#dashboardEducationTileTrend")).not.toContainText("Loading");
});

test("EducationTile Insights and Weak Memory use Dashboard gradients",async({page})=>{
  await loadDashboard(page);
  const styles=await page.evaluate(()=>{
    const weak=document.querySelector("#dashboardFlashcardSection .dashboard-flashcard-weak-card");
    const flashcards=document.querySelector("#dashboardFlashcardSection");
    const education=document.querySelector("#dashboardEducationTileSection");
    return {
      weakBackground:getComputedStyle(weak).backgroundImage,
      weakRadius:getComputedStyle(weak).borderRadius,
      weakDisplay:getComputedStyle(weak).display,
      flashcardsBackground:getComputedStyle(flashcards).backgroundImage,
      educationBackground:getComputedStyle(education).backgroundImage
    };
  });
  for(const background of [styles.weakBackground,styles.flashcardsBackground,styles.educationBackground])expect(background).toContain("linear-gradient");
  expect(styles.weakRadius).not.toBe("0px");
  expect(styles.weakDisplay).toBe("flex");
});

test("unavailable game analytics remain unavailable instead of displaying false zeroes",async({page})=>{
  await loadDashboard(page);
  await page.evaluate(()=>{
    window.SwiftDictionaryDashboard.render({
      translationLanguage:"en",timezone:"UTC",
      flashcardsAvailable:false,gamesAvailable:false,
      flashcardAnalyticsRows:[],educationTileAnalyticsRows:[],
      practice:{sessions:0,correct:0,questions:0,accuracy:0,topics:0,retries:0}
    });
  });
  for(const id of ["#dashboardFlashcardGames","#dashboardFlashcardAttempts","#dashboardFlashcardAccuracy","#dashboardEducationTileGames","#dashboardEducationTileRounds","#dashboardEducationTileMistakes","#dashboardEducationTileAccuracy","#dashboardEducationTileWinRate"])
    await expect(page.locator(id)).toHaveText("—");
  await expect(page.locator("#dashboardFlashcardTrend")).toContainText("temporarily unavailable");
  await expect(page.locator("#dashboardEducationTileTrend")).toContainText("temporarily unavailable");
  await expect(page.locator("#dashboardEducationTilePairs")).toContainText("temporarily unavailable");
});
