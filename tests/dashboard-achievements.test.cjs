const test = require("node:test");
const assert = require("node:assert/strict");
const dashboard = require("../dashboard.js");

const base = () => ({
  translationLanguage:"en",
  lessonRows:[],
  quizRows:[],
  savedWords:[],
  collectionItemCount:0,
  dailyCount:0,
  flashcardRows:[],
  gameRows:[],
  lessonAvailable:true,
  quizAvailable:true,
  quizCourseAvailable:true,quizActivityRows:[],quizActivityTotal:0,quizActivityAvailable:true,
  savedWordsAvailable:true,
  collectionsAvailable:true,
  dailyAvailable:true,
  flashcardsAvailable:true,
  gamesAvailable:true,
  endlessReviewsAvailable:true,
  endlessStreak:0
});

test("all canonical achievement definitions and supported course variants are represented",()=>{
  const rows=dashboard.achievementRows(base());
  assert.equal(rows.length,30);
  for(const code of ["en","zh","ms"]){
    for(const id of ["rookie","educated","master","quiz-course","advanced-master"])
      assert.equal(rows.filter(row=>row.id===id+"-"+code).length,1);
  }
});

test("daily activity achievements use the exact completed-session aggregate",()=>{
  const data=base();data.dailyCount=30;
  const rows=dashboard.achievementRows(data);
  assert.equal(rows.find(r=>r.id==="daily-10").unlocked,true);
  assert.equal(rows.find(r=>r.id==="daily-30").unlocked,true);
  assert.equal(rows.find(r=>r.id==="daily-70").progress,30);
  assert.equal(rows.find(r=>r.id==="daily-70").unlocked,false);
});

test("unavailable source data is never represented as zero progress",()=>{
  const data=base();data.dailyCount=null;data.dailyAvailable=false;data.lessonAvailable=false;data.collectionsAvailable=false;
  const rows=dashboard.achievementRows(data);
  for(const id of ["daily-10","rookie-en","collector"]){
    const row=rows.find(r=>r.id===id);
    assert.equal(row.available,false);
    assert.equal(row.progress,null);
    assert.equal(row.unlocked,false);
  }
});

test("permanent lesson progress is unique by course and lesson identity",()=>{
  const data=base();
  data.lessonRows=[
    ...Array.from({length:10},(_,i)=>({learning_language:"en",lesson_id:"en-"+i,difficulty:i<6?"advanced":"beginner"})),
    {learning_language:"en",lesson_id:"en-0",difficulty:"advanced"}
  ];
  const rows=dashboard.achievementRows(data);
  assert.equal(rows.find(r=>r.id==="rookie-en").progress,10);
  assert.equal(rows.find(r=>r.id==="advanced-master-en").progress,6);
  assert.equal(rows.find(r=>r.id==="master-en").progress,10);
});

test("favourite counts deduplicate course-word identity and collection unlock requires an item",()=>{
  const data=base();
  data.savedWords=[{course:"en",word:"apple"},{course:"en",word:"apple"},{course:"zh",word:"苹果"}];
  data.collectionItemCount=0;
  let rows=dashboard.achievementRows(data);
  assert.equal(rows.find(r=>r.id==="favourite-10").progress,2);
  assert.equal(rows.find(r=>r.id==="collector").unlocked,false);
  data.collectionItemCount=1;
  rows=dashboard.achievementRows(data);
  assert.equal(rows.find(r=>r.id==="collector").unlocked,true);
});

test("course-specific Quiz achievements are unavailable without authoritative course metadata",()=>{
  const data=base();
  data.quizRows=[{status:"completed",difficulty:"advanced"}];
  data.quizActivityAvailable=false;
  const rows=dashboard.achievementRows(data);
  assert.equal(rows.find(r=>r.id==="quiz-course-en").available,false);
  assert.equal(rows.find(r=>r.id==="first-quiz").unlocked,true);
  assert.equal(rows.find(r=>r.id==="advanced-quizzes").progress,1);
});

test("course Quiz milestone uses completed course-tagged activity records",()=>{
  const data=base();
  data.quizActivityRows=Array.from({length:10},(_,i)=>({language_code:"zh",created_at:new Date().toISOString()}));
  data.quizActivityTotal=10;
  const rows=dashboard.achievementRows(data);
  assert.equal(rows.find(r=>r.id==="quiz-course-zh").progress,10);
  assert.equal(rows.find(r=>r.id==="quiz-course-zh").unlocked,true);
  assert.equal(rows.find(r=>r.id==="quiz-course-en").available,true);
  data.quizActivityTotal=1200;
  data.quizActivityRows=Array.from({length:1000},(_,i)=>({language_code:i<5?"zh":"en",created_at:new Date().toISOString()}));
  const truncated=dashboard.achievementRows(data);
  assert.equal(truncated.find(r=>r.id==="quiz-course-zh").available,false);
  data.quizActivityRows=Array.from({length:1000},(_,i)=>({language_code:i<10?"zh":"en",created_at:new Date().toISOString()}));
  assert.equal(dashboard.achievementRows(data).find(r=>r.id==="quiz-course-zh").unlocked,true);
});

test("Queen sweep requires a completed Advanced Flashcards game with no incorrect or unanswered cards",()=>{
  const data=base();
  data.flashcardRows=[{difficulty:"advanced",incorrect_count:0,unanswered_count:1}];
  assert.equal(dashboard.achievementRows(data).find(r=>r.id==="queen-sweep").unlocked,false);
  data.flashcardRows=[{difficulty:"advanced",incorrect_count:0,unanswered_count:0}];
  assert.equal(dashboard.achievementRows(data).find(r=>r.id==="queen-sweep").unlocked,true);
});

test("EducationTile Endless streak is evaluated within a single session",()=>{
  assert.equal(dashboard.maxCorrectStreak([{is_correct:true},{is_correct:true},{is_correct:false},{is_correct:true}]),2);
  const data=base();
  data.gameRows=[{game:"educationtile",mode:"endless",rounds:100,session_id:"one"}];
  data.endlessStreak=49;
  let rows=dashboard.achievementRows(data);
  assert.equal(rows.find(r=>r.id==="endless-streak").progress,49);
  assert.equal(rows.find(r=>r.id==="endless-perfection").unlocked,true);
  data.endlessStreak=50;
  rows=dashboard.achievementRows(data);
  assert.equal(rows.find(r=>r.id==="endless-streak").unlocked,true);
});

test("derived-only achievement payload supports unlocks without passing word or session rows",()=>{
  const data=base();
  data.savedWordCount=30;
  data.quizCompletedCount=30;data.advancedQuizCount=5;data.quizHistoryTruncated=true;
  data.flashcardCompletedCount=100;data.queenSweepComplete=true;data.flashcardHistoryTruncated=true;
  data.gameCount=10;data.educationTileGameCount=1;data.endlessSessionIds=["session-1"];
  data.endlessRounds=100;data.gamesHistoryTruncated=true;data.endlessReviewsAvailable=true;data.endlessStreak=50;
  const rows=dashboard.achievementRows(data);
  for(const id of ["favourite-10","favourite-30","first-quiz","quiz-30","advanced-quizzes","flashcards-first","queen-sweep","educationtile-first","games-10","endless-streak","endless-perfection"]){
    assert.equal(rows.find(r=>r.id===id).unlocked,true,id+" should use the derived aggregate");
  }
});

test("bounded histories never turn missing older achievements into locked zeroes",()=>{
  const data=base();
  data.quizRows=Array.from({length:100},(_,i)=>({status:"completed",difficulty:"beginner",session_id:"q"+i}));
  data.gameRows=Array.from({length:50},(_,i)=>({game:"flashcard",mode:"recall",session_id:"f"+i,rounds:10}));
  data.flashcardRows=Array.from({length:100},(_,i)=>({difficulty:"beginner",incorrect_count:1,unanswered_count:0}));
  data.endlessReviewsAvailable=true;data.endlessStreak=0;
  const rows=dashboard.achievementRows(data);
  for(const id of ["advanced-quizzes","educationtile-first","endless-streak","queen-sweep"]){
    const row=rows.find(r=>r.id===id);
    assert.equal(row.available,false,id+" must disclose its bounded history window");
    assert.equal(row.progress,null,id+" must not claim a zero count");
  }
});

test("Dashboard chart date buckets follow the selected translation language",()=>{
  const zh=dashboard.aggregateActivity([],{course:"all",range:"30",timezone:"UTC",lang:"zh"});
  const ms=dashboard.aggregateActivity([],{course:"all",range:"30",timezone:"UTC",lang:"ms"});
  const ja=dashboard.aggregateActivity([],{course:"all",range:"30",timezone:"UTC",lang:"ja"});
  const date=new Date(zh.buckets[0].start+"T00:00:00Z");
  const zhLabel=new Intl.DateTimeFormat("zh-CN",{month:"short",day:"numeric",timeZone:"UTC"}).format(date);
  const msLabel=new Intl.DateTimeFormat("ms-MY",{month:"short",day:"numeric",timeZone:"UTC"}).format(date);
  assert.ok(zh.buckets[0].label.startsWith(zhLabel));
  assert.ok(ms.buckets[0].label.startsWith(msLabel));
  const jaLabel=new Intl.DateTimeFormat("ja-JP",{month:"short",day:"numeric",timeZone:"UTC"}).format(date);
  assert.ok(ja.buckets[0].label.startsWith(jaLabel));
});

test("Dashboard course analytics localizes its table and bounded-history note",()=>{
  const host={innerHTML:""};
  dashboard.renderAnalytics(host,{
    translationLanguage:"zh",timezone:"UTC",lessonRows:[],
    quizActivityRows:[{language_code:"zh",created_at:new Date().toISOString()}],
    quizActivityTotal:1001,lessonAvailable:true,quizActivityAvailable:true
  },{course:"all",range:"all"});
  assert.ok(host.innerHTML.includes("课程"));
  assert.ok(host.innerHTML.includes("测验"));
  assert.ok(host.innerHTML.includes("最近 1 条已完成测验活动记录"));
});

test("course/date chart aggregation excludes other courses and out-of-range activity",()=>{
  const now=new Date(),within=new Date(now.getTime()-2*86400000).toISOString(),outside=new Date(now.getTime()-40*86400000).toISOString();
  const rows=[
    {language_code:"en",created_at:within},
    {language_code:"zh",created_at:within},
    {language_code:"en",created_at:outside}
  ];
  const result=dashboard.aggregateActivity(rows,{course:"en",range:"30",timezone:"UTC"});
  assert.equal(result.filtered.length,1);
  assert.equal(result.buckets.reduce((sum,b)=>sum+b.count,0),1);
});


test("Practice Insights compares the latest five scored summaries with the previous five",()=>{
  const rows=Array.from({length:10},(_,i)=>({
    practice_at:new Date(Date.UTC(2026,11,7-i)).toISOString(),
    question_count:10,
    correct_count:i<5?9:6
  }));
  const trend=dashboard.comparePracticeTrend(rows);
  assert.equal(trend.latestAccuracy,90);
  assert.equal(trend.previousAccuracy,60);
  assert.equal(trend.delta,30);
  assert.equal(dashboard.comparePracticeTrend(rows.slice(0,9)).delta,null);
  assert.equal(dashboard.comparePracticeTrend(rows.slice(0,5)).delta,null);
});

test("Practice topic bars use the latest three records and omit under-sampled topics",()=>{
  const rows=[
    {topic_id:"vocabulary",question_count:3,correct_count:1,practice_at:"2026-12-07T00:00:00Z"},
    {topic_id:"vocabulary",question_count:3,correct_count:2,practice_at:"2026-12-06T00:00:00Z"},
    {topic_id:"vocabulary",question_count:3,correct_count:3,practice_at:"2026-12-05T00:00:00Z"},
    {topic_id:"vocabulary",question_count:3,correct_count:0,practice_at:"2026-12-04T00:00:00Z"},
    {topic_id:"grammar",question_count:2,correct_count:2,practice_at:"2026-12-07T00:00:00Z"}
  ];
  const topics=dashboard.aggregatePracticeTopics(rows,id=>id.toUpperCase());
  assert.equal(topics.length,1);
  assert.equal(topics[0].label,"VOCABULARY");
  assert.equal(topics[0].questions,9);
  assert.equal(topics[0].accuracy,67);
});

test("course mastery descriptions disclose the preserved milestone targets",()=>{
  const rows=dashboard.achievementRows(base());
  const expected={en:{master:20,advanced:6},zh:{master:17,advanced:5},ms:{master:72,advanced:24}};
  for(const [course,targets] of Object.entries(expected)){
    const master=rows.find(row=>row.id==="master-"+course);
    const advanced=rows.find(row=>row.id==="advanced-master-"+course);
    assert.equal(master.target,targets.master);
    assert.equal(advanced.target,targets.advanced);
    assert.ok(master.description.includes(String(targets.master)));
    assert.ok(advanced.description.includes(String(targets.advanced)));
    assert.doesNotMatch(master.description,/every|all currently published|semua|全部/i);
    assert.doesNotMatch(advanced.description,/every|all currently published|semua|全部/i);
  }
  const chinese=rows.find(row=>row.id==="educated-zh");
  assert.match(chinese.note,/20-lesson milestone/);
  assert.doesNotMatch(chinese.note,/17/);
});


test("Japanese translation language localizes Dashboard achievements and course names",()=>{
  const data=base();data.translationLanguage="ja";
  const rows=dashboard.achievementRows(data);
  assert.equal(rows.length,30);
  assert.ok(rows.find(row=>row.id==="rookie-en").title.includes("英語"));
  assert.ok(rows.find(row=>row.id==="rookie-zh").title.includes("中国語"));
  assert.ok(rows.find(row=>row.id==="rookie-ms").title.includes("マレー語"));
  assert.ok(rows.find(row=>row.id==="daily-10").title.includes("学習"));
  assert.ok(rows.find(row=>row.id==="daily-10").description.includes("毎日の学習"));
});

test("Japanese Dashboard analytics localizes labels and bounded-history messages",()=>{
  const host={innerHTML:""};
  dashboard.renderAnalytics(host,{
    translationLanguage:"ja",timezone:"Asia/Kuala_Lumpur",lessonRows:[],
    quizActivityRows:[{language_code:"zh",created_at:new Date().toISOString()}],
    quizActivityTotal:1001,lessonAvailable:true,quizActivityAvailable:true
  },{course:"all",range:"all"});
  assert.ok(host.innerHTML.includes("コース"));
  assert.ok(host.innerHTML.includes("レッスン"));
  assert.ok(host.innerHTML.includes("クイズ"));
  assert.ok(host.innerHTML.includes("最新の完了済みクイズ活動"));
});


test("Dashboard dynamic chart labels and practice trend messages are localized in every supported language",()=>{
 const source=require("node:fs").readFileSync(require("node:path").resolve(__dirname,"../dashboard.js"),"utf8");
 for(const key of ["completedActivitiesCount","completedCourseActivities","percentCorrect","accuracyImproving","accuracyDipped","accuracySteady"]){
  assert.equal((source.match(new RegExp(key+":","g"))||[]).length,4,key+" is defined for en/zh/ms/ja");
  assert.ok(source.includes('text(lang,"'+key+'"'),key+" is selected through the active translation language");
 }
 assert.ok(source.includes("esc(copy.lessons)"),"course chart uses translated lesson label");
 assert.ok(source.includes("esc(copy.quizzes)"),"course chart uses translated Quiz label");
 assert.ok(source.includes("完了した学習アクティビティ {count} 件"));
 assert.ok(source.includes("最近の正答率は安定しています。"));
 assert.ok(!source.includes("Recent accuracy is improving."));
 assert.ok(!source.includes("Recent accuracy has dipped; use the review recommendations below."));
 assert.ok(!source.includes("Recent accuracy is holding steady."));
});
