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
      flashcardRows:[{difficulty:"beginner",incorrect_count:0,unanswered_count:0}],flashcardsAvailable:true,
      gameRows:[{game:"flashcard",mode:"recall",session_id:"f1",rounds:10},{game:"educationtile",mode:"beginner",session_id:"e1",rounds:10}],gamesAvailable:true,
      practice:{sessions:1,correct:8,questions:10,accuracy:80,topics:1,retries:2}
    });
  });
}

test("Dashboard removes summary cards and renders the accessible progress chart",async({page})=>{
  await loadDashboard(page);
  await expect(page.locator(".dashboard-progress-bar-column")).toHaveCount(12);
  await expect(page.locator(".dashboard-chart-summary")).toContainText("2 completed learning activities");
  await expect(page.locator("#dashboardPracticeSummary")).toContainText("8 of 10");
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
      flashcardsAvailable:true,gamesAvailable:true,loadEndlessReviews:()=>oldReview
    };
    window.SwiftDictionaryDashboard.render(initial);
    window.SwiftDictionaryDashboard.onTabChange("achievements");
    window.SwiftDictionaryDashboard.render({
      ...initial,gameRows:[],loadEndlessReviews:async()=>[]
    });
    window.SwiftDictionaryDashboard.onTabChange("achievements");
  });
  await expect(page.locator("#dashboardAchievementsGrid .dashboard-achievement-card").filter({hasText:"I'm on a roll!"}).locator(".dashboard-achievement-status")).toHaveText("Locked");
  await page.evaluate(()=>window.resolveOldEndless());
  await expect(page.locator("#dashboardAchievementsGrid .dashboard-achievement-card").filter({hasText:"I'm on a roll!"}).locator(".dashboard-achievement-status")).toHaveText("Locked");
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
