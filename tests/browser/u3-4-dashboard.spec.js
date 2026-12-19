const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const dashboardCss = fs.readFileSync(path.resolve(__dirname,"../../dashboard-ui.css"),"utf8");
const dashboardJs = path.resolve(__dirname,"../../dashboard.js");

const indexHtml = fs.readFileSync(path.resolve(__dirname,"../../index.html"),"utf8");
const appStylesStart=indexHtml.indexOf("<style>");
const appStylesEnd=indexHtml.indexOf("</style>",appStylesStart)+8;
const profileStart=indexHtml.indexOf('<section id="profilePage"');
const profileEnd=indexHtml.indexOf('<section id="preferencesPage"',profileStart);
if(appStylesStart<0||appStylesEnd<8||profileStart<0||profileEnd<=profileStart)throw new Error("Could not extract the real Dashboard markup and shared styles from index.html");
const appStyles=indexHtml.slice(appStylesStart,appStylesEnd);
const profileMarkup=indexHtml.slice(profileStart,profileEnd)
  .replace('id="profilePage" class="page-panel" hidden','id="profilePage" class="page-panel"')
  .replace('<div id="profileContent" hidden>','<div id="profileContent">');
const featureLoaderUrl="http://127.0.0.1:4173/js/core/feature-loader.js?v=3.2.1-p80";

async function loadDashboard(page,width=1280){
  await page.setViewportSize({width,height:900});
  await page.setContent('<!doctype html><html><head><base href="http://127.0.0.1:4173/">'+appStyles+'</head><body>'+profileMarkup+'</body></html>');
  await page.addScriptTag({url:featureLoaderUrl});
  await page.evaluate(()=>window.SwiftDictionaryFeatureLoader.load("dashboard"));
  await expect(page.locator('link[data-swift-feature-style*="dashboard-ui.css?v=3.4.0-p9"]')).toHaveCount(1);
  await expect(page.locator('script[data-swift-feature-script*="dashboard.js?v=3.10.0-ja55"]')).toHaveCount(1);
  await page.evaluate(()=>{
    const now=Date.now(),day=n=>new Date(now-n*86400000).toISOString();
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

async function showDashboardTab(page,name){
  await page.evaluate(name=>{
    const active=document.getElementById("dashboardTab"+name[0].toUpperCase()+name.slice(1));
    document.querySelectorAll("#profileContent .dashboard-tab-panel").forEach(panel=>{panel.hidden=panel!==active;});
  },name);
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
  await expect(page.locator(".dashboard-achievement-card h4").filter({hasText:"Perfection"})).toHaveCount(1);
  await expect(page.locator(".dashboard-achievement-card h4").filter({hasText:"Rookie English"})).toHaveCount(1);
  await expect(page.locator(".dashboard-achievement-card h4").filter({hasText:"Rookie 简体中文"})).toHaveCount(1);
  await expect(page.locator(".dashboard-achievement-card h4").filter({hasText:"Rookie Bahasa Melayu"})).toHaveCount(1);
});

test("Dashboard course and date filters update progress and Lessons/Quiz analytics",async({page})=>{
  await loadDashboard(page);
  await showDashboardTab(page,"progress");
  await page.locator('[data-dashboard-progress-filter][data-filter-group="course"][data-filter-value="en"]').click();
  await expect(page.locator("#dashboardLearningProgress .dashboard-chart-summary")).toContainText("1 completed learning activities");
  await showDashboardTab(page,"analytics");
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

test("Every Dashboard tab remains within the mobile viewport",async({page})=>{
  await loadDashboard(page,390);
  await page.setViewportSize({width:390,height:844});
  for(const tab of ["favourites","progress","achievements","history","analytics"]){
    await showDashboardTab(page,tab);
    const metrics=await page.evaluate(()=>({
      width:innerWidth,scroll:document.documentElement.scrollWidth,
      cards:getComputedStyle(document.querySelector(".dashboard-achievement-cards")).gridTemplateColumns,
      offenders:[...document.querySelectorAll("#profilePage *")].map(node=>{
        const rect=node.getBoundingClientRect(),style=getComputedStyle(node);
        return {tag:node.tagName,id:node.id,className:typeof node.className==="string"?node.className:"",left:Math.round(rect.left),right:Math.round(rect.right),width:Math.round(rect.width),scrollWidth:node.scrollWidth,clientWidth:node.clientWidth,overflowX:style.overflowX};
      }).filter(item=>item.right>innerWidth+1||item.left< -1||item.scrollWidth>item.clientWidth+2).sort((a,b)=>b.right-a.right).slice(0,16)
    }));
    expect(metrics.scroll,tab+" tab horizontal overflow: "+JSON.stringify(metrics.offenders)).toBeLessThanOrEqual(metrics.width);
    if(tab==="achievements")expect(metrics.cards.split(" ").length).toBe(1);
  }
});

test("achievement cards omit visible status labels while preserving the achievement filters",async({page})=>{
  await loadDashboard(page);
  await showDashboardTab(page,"achievements");
  await expect(page.locator(".dashboard-achievement-status")).toHaveCount(0);
  await expect(page.locator(".dashboard-achievement-card")).toHaveCount(30);
  await page.locator('[data-dashboard-achievement-filter][data-filter-value="unlocked"]').click();
  await expect(page.locator('[data-dashboard-achievement-filter][data-filter-value="unlocked"]')).toHaveAttribute("aria-pressed","true");
});

test("Flashcards and EducationTile analytics charts respond to course filters",async({page})=>{
  await loadDashboard(page);
  await showDashboardTab(page,"analytics");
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

test("Practice Insights removes Topic to review and renders the redesigned Quiz revisit cards",async({page})=>{
  await loadDashboard(page);
  await showDashboardTab(page,"progress");
  await expect(page.locator("#dashboardPracticeTopicChart .dashboard-practice-topic-row")).toHaveCount(1);
  await expect(page.locator("#dashboardPracticeSummary")).toContainText("improving");
  await expect(page.locator("#practiceTopicsDue")).toHaveCount(0);
  await expect(page.getByRole("heading",{name:"Topics to review"})).toHaveCount(0);
  await expect(page.locator("#practiceReviewTopics")).toHaveCount(0);
  await expect(page.locator("#practiceQuizWrongAnswers").locator("xpath=..")).toHaveClass(/dashboard-quiz-review-panel/);
  await page.locator("#practiceQuizWrongAnswers").evaluate(host=>{
    host.innerHTML='<li><div class="practice-quiz-wrong-copy"><strong>Which word means to improve gradually?</strong><small>Vocabulary · 80% topic accuracy</small></div><button type="button" class="secondary-button">Review lesson: Vocabulary</button></li>';
  });
  const quizCard=await page.locator("#practiceQuizWrongAnswers>li").evaluate(node=>({background:getComputedStyle(node).backgroundImage,borderRadius:getComputedStyle(node).borderRadius,buttonBackground:getComputedStyle(node.querySelector("button")).backgroundImage}));
  expect(quizCard.background).toContain("linear-gradient");
  expect(quizCard.borderRadius).not.toBe("0px");
  expect(quizCard.buttonBackground).toContain("linear-gradient");
  await expect(page.locator('[data-dashboard-tab="achievements"] .dashboard-tab-icon')).toHaveText("!");
  await expect(page.locator("#dashboardAchievementsGrid .dashboard-achievement-symbol").first()).toHaveText("!");
  await expect(page.locator("#dashboardAchievementsGrid .dashboard-achievement-course-mark")).toHaveCount(0);
});


test("Chinese saved-word tiles are compact and Dashboard tab symbols are centered",async({page})=>{
  await loadDashboard(page);
  await page.locator("#favoriteChineseGrid").evaluate(host=>{
    host.innerHTML='<button class="word-card"><span class="word-name">蘋</span></button>';
  });
  const chineseTile=await page.locator("#favoriteChineseGrid .word-card").evaluate(node=>{
    const r=node.getBoundingClientRect(),s=getComputedStyle(node);
    return {width:r.width,height:r.height,display:s.display,align:s.alignItems,justify:s.justifyContent};
  });
  expect(chineseTile.width).toBeLessThanOrEqual(62);
  expect(Math.abs(chineseTile.width-chineseTile.height)).toBeLessThanOrEqual(1);
  const icons=await page.locator(".dashboard-tab-icon").evaluateAll(nodes=>nodes.map(node=>{
    const s=getComputedStyle(node);
    return {display:s.display,align:s.alignItems,justify:s.justifyContent,lineHeight:s.lineHeight,textAlign:s.textAlign};
  }));
  for(const icon of icons){
    expect(icon.display).toBe("flex");
    expect(icon.align).toBe("center");
    expect(icon.justify).toBe("center");
    expect(icon.lineHeight).not.toBe("normal");
    expect(icon.textAlign).toBe("center");
  }
  const achievement=await page.locator('[data-dashboard-tab="achievements"]').evaluate(node=>{
    const s=getComputedStyle(node);return {background:s.backgroundImage,border:s.borderTopColor,filter:s.filter};
  });
  const favourites=await page.locator('[data-dashboard-tab="favourites"]').evaluate(node=>{
    const s=getComputedStyle(node);return {border:s.borderTopColor};
  });
  expect(achievement.background).toContain("linear-gradient");
  expect(achievement.border).not.toBe("rgba(0, 0, 0, 0)");
  expect(favourites.border).not.toBe("rgba(0, 0, 0, 0)");
  expect(achievement.filter).not.toBe("none");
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

test("Favourites, Collections, Create folder, Daily History and Daily Allowance use Dashboard styling",async({page})=>{
  await loadDashboard(page);
  await showDashboardTab(page,"favourites");
  await page.locator("#favoriteEnglishGrid").evaluate(host=>{
    host.innerHTML='<button class="word-card"><span class="word-name">Resilient</span><span class="saved-mark">★</span></button>';
  });
  await page.locator("#dashboardTabFavourites").evaluate(panel=>{
    const collection=document.createElement("section");
    collection.id="swiftFavoriteCollections";
    collection.innerHTML='<div class="fc-folder-card"><div class="fc-folder-head"><button class="fc-folder-toggle"><strong>Vocabulary</strong></button></div></div><div class="fc-expanded-grid"><button class="fc-word-open">Resilient</button></div>';
    panel.append(collection);
    const dialog=document.createElement("div");dialog.className="fc-dialog";dialog.innerHTML="<h2>Create a collection</h2>";document.body.append(dialog);
  });
  const favorite=await page.locator("#favoriteEnglishGrid .word-card").evaluate(node=>getComputedStyle(node).backgroundImage);
  const folder=await page.locator("#swiftFavoriteCollections .fc-folder-card").evaluate(node=>getComputedStyle(node).backgroundImage);
  const collectionWord=await page.locator("#swiftFavoriteCollections .fc-word-open").evaluate(node=>getComputedStyle(node).backgroundImage);
  const dialog=await page.locator(".fc-dialog").evaluate(node=>getComputedStyle(node).backgroundImage);
  for(const background of [favorite,folder,collectionWord,dialog])expect(background).toContain("linear-gradient");
  await showDashboardTab(page,"history");
  await page.locator("#dashboardDailyHistory").evaluate(host=>{
    host.innerHTML='<section class="dashboard-history-group"><header><h4>Lessons</h4></header><div class="dashboard-history-group-items"><article class="dashboard-history-row">Completed lesson</article></div></section>';
  });
  const history=await page.locator(".dashboard-history-shell").evaluate(node=>getComputedStyle(node).backgroundImage);
  const historyGroup=await page.locator(".dashboard-history-group").first().evaluate(node=>getComputedStyle(node).backgroundImage);
  expect(history).toContain("linear-gradient");
  expect(historyGroup).toContain("linear-gradient");
  await showDashboardTab(page,"progress");
  await page.locator("#dashboardAllowanceBars").evaluate(host=>{
    host.innerHTML='<div class="dashboard-allowance-card"><strong>Complete lessons</strong><b>2/5</b><div class="dashboard-allowance-progress-track"><span style="width:40%"></span></div></div>';
  });
  const allowance=await page.locator("#dashboardTabProgress>.profile-card").evaluate(node=>getComputedStyle(node).backgroundImage);
  const allowanceCard=await page.locator(".dashboard-allowance-card").first().evaluate(node=>getComputedStyle(node).backgroundImage);
  expect(allowance).toContain("linear-gradient");
  expect(allowanceCard).toContain("linear-gradient");
});

test("Achievement tab remains dim until selected and uses the exclamation icon",async({page})=>{
  await loadDashboard(page);
  const tab=page.locator('[data-dashboard-tab="achievements"]');
  const inactive=await tab.evaluate(node=>({filter:getComputedStyle(node).filter,background:getComputedStyle(node).backgroundImage}));
  expect(inactive.filter).not.toBe("none");
  expect(inactive.background).toContain("linear-gradient");
  await tab.evaluate(node=>node.classList.add("is-active"));
  await expect.poll(()=>tab.evaluate(node=>getComputedStyle(node).filter)).toBe("none");
  const active=await tab.evaluate(node=>({filter:getComputedStyle(node).filter,background:getComputedStyle(node).backgroundImage}));
  expect(active.filter).toBe("none");
  expect(active.background).toContain("linear-gradient");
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
