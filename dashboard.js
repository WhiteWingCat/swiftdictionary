/* SwiftDictionary U3.4 — on-demand Dashboard analytics and achievement presentation.
 * Read-only presentation layer. It never writes analytics or achievement state.
 */
(() => {
  "use strict";

  // Preserve the original achievement eligibility milestones; these are targets, not live catalogue counts.
  // Raising them would change previously earned states and requires separate owner approval.
  const COURSES = Object.freeze([
    {code:"en",name:"English",lessons:20,advancedLessons:6},
    {code:"zh",name:"简体中文",lessons:17,advancedLessons:5},
    {code:"ms",name:"Bahasa Melayu",lessons:72,advancedLessons:24}
  ]);
  const UI = {
    en:{course:"Course",quizSample:"Quiz course/date counts use the latest {count} completed Quiz activity records and may be lower bounds.",allCourses:"All courses",last30:"30 days",last90:"90 days",last365:"365 days",allTime:"All time",progress:"Learning activity",noActivity:"No completed learning activity in this period.",sample:"Showing the latest {shown} of {total} completed activity records. Older records are not included in this chart.",period:"Period",completed:"Completed",lessons:"Lessons",quizzes:"Quizzes",latest:"Latest completion",noRecords:"No completed records match these filters.",historyLimit:"Based on the latest {count} completed records.",all:"All",unlocked:"Unlocked",inProgress:"In progress",locked:"Locked",unavailable:"Data unavailable",achievements:"Achievements",achievementIntro:"Progress is calculated from completed learning records. No raw answers are stored by this Dashboard.",of:"of",progressLabel:"Progress",checkEndless:"Checking Endless session results…",endlessLimited:"Only the latest 50 completed Games sessions are available in this view.",flashcardLimited:"Only the latest 100 completed Flashcards sessions are available in this view.",noEndless:"No completed Endless sessions found.",recentStreak:"Streak checked against completed Endless session reviews.",progressSummary:"Across the selected period, {count} completed learning activities were recorded.",progressLowerBound:"At least {count} completed activities were recorded in the available history.",sampleEmptyCourse:"No matching activity appears in the latest sample for this course. Older records may exist.",practiceSummary:"Across your latest {sessions} practice summaries, you answered {correct} of {questions} questions correctly ({accuracy}%).",practiceEmpty:"Complete lessons, Daily Learning or Quiz sessions to build evidence-based Practice Insights.",practiceTopics:"{count} topics currently need review.",practiceRetries:"{count} retry attempts were recorded in the recent practice sample.",chineseLessonLimit:"The Chinese course now has enough published Permanent Lessons to reach this 20-lesson milestone.",statisticsUnavailable:"Statistics are temporarily unavailable. Please try again later.",noEducationTileGames:"No completed EducationTile games match these filters.",showingEducationTileGames:"Showing {count} completed EducationTile games in the selected period.",noSessions:"No completed sessions match these filters.",flashcardsAccuracy:"Flashcards accuracy across recent completed sessions",educationTileAccuracy:"EducationTile accuracy across recent completed sessions",practiceTrendEmpty:"Complete a lesson, Daily Learning activity or Quiz to see your practice trend.",practiceTopicsEmpty:"More scored practice is needed before topic comparisons are meaningful.",accuracy:"accuracy",correct:"correct",questions:"questions",empty:"No data yet",completedActivitiesCount:"{count} completed activities",completedCourseActivities:"Completed Lessons and Quiz activities by course",percentCorrect:"{percent} percent correct",accuracyImproving:"Recent accuracy is improving.",accuracyDipped:"Recent accuracy has dipped; use the review recommendations below.",accuracySteady:"Recent accuracy is holding steady."},
    zh:{course:"课程",quizSample:"测验课程／日期统计根据最近 {count} 条已完成测验活动记录计算，可能只是最低值。",allCourses:"所有课程",last30:"近 30 天",last90:"近 90 天",last365:"近 365 天",allTime:"全部时间",progress:"学习活动",noActivity:"此期间没有已完成的学习活动。",sample:"显示最近 {shown} 条已完成活动记录中的 {total} 条。图表不包含更早的记录。",period:"期间",completed:"已完成",lessons:"课程",quizzes:"测验",latest:"最近完成",noRecords:"没有符合这些筛选条件的已完成记录。",historyLimit:"根据最近 {count} 条已完成记录。",all:"全部",unlocked:"已解锁",inProgress:"进行中",locked:"未解锁",unavailable:"数据不可用",achievements:"成就",achievementIntro:"进度根据已完成的学习记录计算。此 Dashboard 不会储存原始答案。",of:"/",progressLabel:"进度",checkEndless:"正在检查 Endless 游戏记录…",endlessLimited:"此视图仅提供最近 50 场已完成游戏。",flashcardLimited:"此视图仅提供最近 100 场已完成闪卡游戏。",noEndless:"未找到已完成的 Endless 游戏。",recentStreak:"连续答对次数根据已完成的 Endless 游戏复核记录计算。",progressSummary:"所选期间共记录 {count} 项已完成学习活动。",progressLowerBound:"现有记录中至少完成了 {count} 项学习活动。",sampleEmptyCourse:"最近的记录样本中没有符合此课程的活动；可能仍有更早的记录。",practiceSummary:"在最近 {sessions} 次练习摘要中，你答对了 {correct}/{questions} 题（{accuracy}%）。",practiceEmpty:"完成课程、每日学习或测验后，即可建立有依据的练习分析。",practiceTopics:"目前有 {count} 个主题需要复习。",practiceRetries:"最近的练习记录中共有 {count} 次重试。",chineseLessonLimit:"中文课程目前已有足够数量的永久课程，可以达成 20 节课程里程碑。",empty:"暂无数据",completedActivitiesCount:"已完成 {count} 项学习活动",completedCourseActivities:"按课程统计的已完成课程和测验活动",percentCorrect:"正确率 {percent}%",accuracyImproving:"最近的正确率正在提高。",accuracyDipped:"最近的正确率有所下降；请参考下方的复习建议。",accuracySteady:"最近的正确率保持稳定。"},
    ms:{course:"Kursus",quizSample:"Kiraan Kuiz mengikut kursus/tarikh menggunakan {count} rekod aktiviti Kuiz selesai yang terkini dan mungkin merupakan jumlah minimum.",allCourses:"Semua kursus",last30:"30 hari",last90:"90 hari",last365:"365 hari",allTime:"Sepanjang masa",progress:"Aktiviti pembelajaran",noActivity:"Tiada aktiviti pembelajaran yang selesai dalam tempoh ini.",sample:"Memaparkan {shown} daripada {total} rekod aktiviti selesai yang terkini. Rekod lebih lama tidak disertakan dalam carta ini.",period:"Tempoh",completed:"Selesai",lessons:"Pelajaran",quizzes:"Kuiz",latest:"Penyelesaian terkini",noRecords:"Tiada rekod selesai yang sepadan dengan penapis ini.",historyLimit:"Berdasarkan {count} rekod selesai terkini.",all:"Semua",unlocked:"Dibuka",inProgress:"Sedang berjalan",locked:"Dikunci",unavailable:"Data tidak tersedia",achievements:"Pencapaian",achievementIntro:"Kemajuan dikira daripada rekod pembelajaran yang selesai. Dashboard ini tidak menyimpan jawapan mentah.",of:"daripada",progressLabel:"Kemajuan",checkEndless:"Menyemak keputusan sesi Endless…",endlessLimited:"Paparan ini hanya menyediakan 50 sesi Games selesai yang terkini.",flashcardLimited:"Paparan ini hanya menyediakan 100 sesi Flashcards selesai yang terkini.",noEndless:"Tiada sesi Endless selesai ditemui.",recentStreak:"Rentetan jawapan betul disemak daripada ulasan sesi Endless yang selesai.",progressSummary:"Sebanyak {count} aktiviti pembelajaran selesai direkodkan dalam tempoh pilihan.",progressLowerBound:"Sekurang-kurangnya {count} aktiviti pembelajaran selesai direkodkan dalam sejarah yang tersedia.",sampleEmptyCourse:"Tiada aktiviti kursus yang sepadan dalam sampel terkini. Rekod lebih lama mungkin wujud.",practiceSummary:"Dalam {sessions} ringkasan latihan terkini, anda menjawab {correct} daripada {questions} soalan dengan betul ({accuracy}%).",practiceEmpty:"Selesaikan pelajaran, Pembelajaran Harian atau Kuiz untuk membina Wawasan Latihan berdasarkan rekod sebenar.",practiceTopics:"{count} topik kini memerlukan ulang kaji.",practiceRetries:"{count} percubaan semula direkodkan dalam sampel latihan terkini.",chineseLessonLimit:"Kursus Bahasa Cina kini mempunyai Pelajaran Kekal yang mencukupi untuk mencapai pencapaian 20 pelajaran ini.",empty:"Belum ada data",completedActivitiesCount:"{count} aktiviti selesai",completedCourseActivities:"Aktiviti Pelajaran dan Kuiz yang selesai mengikut kursus",percentCorrect:"{percent} peratus betul",accuracyImproving:"Ketepatan jawapan terkini semakin meningkat.",accuracyDipped:"Ketepatan jawapan terkini menurun; gunakan cadangan ulang kaji di bawah.",accuracySteady:"Ketepatan jawapan terkini kekal stabil."},
    ja:{course:"コース",quizSample:"コース別・日付別のクイズ件数は、最新の完了済みクイズ活動 {count} 件に基づくため、実際の総数より少ない場合があります。",allCourses:"すべてのコース",last30:"過去30日",last90:"過去90日",last365:"過去365日",allTime:"全期間",progress:"学習アクティビティ",noActivity:"この期間に完了した学習アクティビティはありません。",sample:"最新の完了済みアクティビティ {total} 件のうち、{shown} 件を表示しています。これより古い記録はグラフに含まれません。",period:"期間",completed:"完了",lessons:"レッスン",quizzes:"クイズ",latest:"最終完了",noRecords:"選択した条件に一致する完了済み記録はありません。",historyLimit:"最新の完了済み記録 {count} 件に基づいています。",all:"すべて",unlocked:"解除済み",inProgress:"進行中",locked:"未解除",unavailable:"データを利用できません",achievements:"実績",achievementIntro:"進捗は完了した学習記録から計算されます。このダッシュボードでは回答そのものを保存しません。",of:"/",progressLabel:"進捗",checkEndless:"エンドレスモードのセッション結果を確認しています…",endlessLimited:"この画面では、最新の完了済みゲームセッション50件のみを表示できます。",flashcardLimited:"この画面では、最新の完了済みフラッシュカードセッション100件のみを表示できます。",noEndless:"完了したエンドレスモードのセッションはありません。",recentStreak:"連続正解数は、完了したエンドレスモードの振り返り記録から確認されます。",progressSummary:"選択した期間に、完了した学習アクティビティが {count} 件記録されました。",progressLowerBound:"利用可能な履歴では、少なくとも {count} 件の学習アクティビティが完了しています。",sampleEmptyCourse:"最新の記録には、このコースに一致するアクティビティがありません。以前の記録が存在する場合があります。",practiceSummary:"最新の練習サマリー {sessions} 件では、{questions} 問中 {correct} 問正解しました（正答率 {accuracy}%）。",practiceEmpty:"レッスン、毎日の学習、またはクイズを完了すると、記録に基づく学習分析が表示されます。",practiceTopics:"現在、復習が必要なトピックは {count} 件です。",practiceRetries:"最近の練習記録では、{count} 回の再挑戦が記録されています。",chineseLessonLimit:"中国語コースには、この「レッスン20件」の実績条件を満たすのに十分な公開済み常設レッスンがあります。",statisticsUnavailable:"統計を一時的に利用できません。しばらくしてからもう一度お試しください。",noEducationTileGames:"選択した条件に一致する完了済みEducationTileゲームはありません。",showingEducationTileGames:"選択した期間に完了したEducationTileゲームを{count}件表示しています。",noSessions:"選択した条件に一致する完了済みセッションはありません。",flashcardsAccuracy:"最近完了したセッションのフラッシュカード正答率",educationTileAccuracy:"最近完了したセッションのEducationTile正答率",practiceTrendEmpty:"レッスン、毎日の学習、またはクイズを完了すると、練習の推移が表示されます。",practiceTopicsEmpty:"トピックを比較するには、採点済みの練習記録がさらに必要です。",accuracy:"正答率",correct:"正解",questions:"問",empty:"まだデータがありません",completedActivitiesCount:"完了した学習アクティビティ {count} 件",completedCourseActivities:"コース別の完了済みレッスン・クイズのアクティビティ",percentCorrect:"正答率 {percent}%",accuracyImproving:"最近の正答率は上昇しています。",accuracyDipped:"最近の正答率が下がっています。下の復習のおすすめを活用してください。",accuracySteady:"最近の正答率は安定しています。"}
  };
  const TITLES = {
    en:["Rookie {course}","Starting a habit","Punctuality","Dedication","Educated {course}","{course} Master","I love these words","Become a collector","What is Quiz?","Test your {course} knowledge","Is Mayo an instrument?","Squid the Squiz","Advanced {course} Mastery","Pick a tile!","It's my turn to play the game","Can't spell oil without Toilet","Where's the Cheese?","Queen sweep","I'm on a roll!","Perfection"],
    zh:["初学者 {course}","养成习惯","准时学习","坚持不懈","学有所成 {course}","{course} 大师","我喜欢这些词","收藏家","什么是测验？","测试你的 {course} 知识","蛋黄酱是乐器吗？","Squid the Squiz","高级 {course} 知识","选一块拼图！","轮到我玩游戏了","Can't spell oil without Toilet","奶酪在哪里？","完美闪卡","连胜！","完美表现"],
    ms:["Pemula {course}","Mula membina tabiat","Ketepatan masa","Dedikasi","Berilmu {course}","Pakar {course}","Saya suka perkataan ini","Menjadi pengumpul","Apakah itu Kuiz?","Uji pengetahuan {course} anda","Adakah Mayo alat muzik?","Squid the Squiz","Pengetahuan Lanjutan {course}","Pilih satu jubin!","Giliran saya bermain permainan","Can't spell oil without Toilet","Di manakah keju?","Queen sweep","Saya sedang cemerlang!","Kesempurnaan"],
    ja:["{course} ビギナー","学習習慣のスタート","時間どおり","継続は力なり","{course} の学び手","{course} マスター","この単語が好き","コレクターになろう","クイズとは？","{course} の知識を試そう","マヨネーズは楽器？","Squid the Squiz","{course} 上級マスター","タイルを選ぼう！","ゲームで遊ぶ番だ！","Can't spell oil without Toilet","チーズはどこ？","Queen sweep","絶好調！","パーフェクト"]
  };
  const DESCRIPTIONS = {
    en:["Complete 10 Permanent Lessons in {course}.","Complete 10 Daily Learning activities in total.","Complete 30 Daily Learning activities in total.","Complete 70 Daily Learning activities in total.","Complete 20 Permanent Lessons in {course}.","Complete {target} Permanent Lessons in {course}.","Favourite 10 unique words across all courses.","Add a favourited word to a collection folder.","Complete your first Quiz.","Complete 10 Quizzes in {course}.","Complete one Flashcards game.","Complete 5 Advanced-difficulty Quizzes across any courses.","Complete {target} Advanced Permanent Lessons in {course}.","Complete one EducationTile game.","Complete 10 Flashcards and/or EducationTile games.","Favourite 30 unique words across all courses.","Complete 30 Quizzes.","Complete one Advanced Flashcards Recall game with zero incorrect or unanswered cards.","Achieve 50 consecutive correct answers within one EducationTile Endless session.","Complete 100 successful EducationTile Endless rounds without red tiles."],
    zh:["完成 10 节 {course} 永久课程。","累计完成 10 项每日学习活动。","累计完成 30 项每日学习活动。","累计完成 70 项每日学习活动。","完成 20 节 {course} 永久课程。","完成 {course} 的 {target} 节永久课程。","在所有课程中收藏 10 个不同的词语。","将已收藏的词语加入收藏夹。","首次完成测验。","完成 10 次 {course} 测验。","完成一场闪卡游戏。","完成 5 次任意课程的高级难度测验。","完成 {course} 的 {target} 节高级永久课程。","完成一场 EducationTile 游戏。","完成 10 场闪卡和/或 EducationTile 游戏。","在所有课程中收藏 30 个不同的词语。","完成 30 次测验。","完成一场高级闪卡游戏，且没有答错或未作答的卡片。","在同一场 EducationTile Endless 游戏中连续答对 50 题。","在没有红色错误格的情况下，累计完成 100 轮 EducationTile Endless。"],
    ms:["Selesaikan 10 Pelajaran Kekal dalam {course}.","Selesaikan 10 aktiviti Pembelajaran Harian secara keseluruhan.","Selesaikan 30 aktiviti Pembelajaran Harian secara keseluruhan.","Selesaikan 70 aktiviti Pembelajaran Harian secara keseluruhan.","Selesaikan 20 Pelajaran Kekal dalam {course}.","Selesaikan {target} Pelajaran Kekal dalam {course}.","Kegemarkan 10 perkataan unik merentas semua kursus.","Tambahkan perkataan kegemaran ke dalam folder koleksi.","Selesaikan Kuiz pertama anda.","Selesaikan 10 Kuiz dalam {course}.","Selesaikan satu permainan Flashcards.","Selesaikan 5 Kuiz tahap Lanjutan merentas mana-mana kursus.","Selesaikan {target} Pelajaran Kekal tahap Lanjutan dalam {course}.","Selesaikan satu permainan EducationTile.","Mainkan 10 permainan Flashcards dan/atau EducationTile.","Kegemarkan 30 perkataan unik merentas semua kursus.","Selesaikan 30 Kuiz.","Selesaikan satu permainan Flashcards Lanjutan tanpa jawapan salah atau tidak dijawab.","Dapatkan 50 jawapan betul berturut-turut dalam satu sesi EducationTile Endless.","Selesaikan 100 pusingan EducationTile Endless tanpa jubin merah."],
    ja:["{course} の常設レッスンを10件完了する。","毎日の学習アクティビティを合計10件完了する。","毎日の学習アクティビティを合計30件完了する。","毎日の学習アクティビティを合計70件完了する。","{course} の常設レッスンを20件完了する。","{course} の常設レッスンを{target}件完了する。","すべてのコースで異なる単語を10個お気に入りに登録する。","お気に入りの単語をコレクションフォルダーに追加する。","初めてクイズを完了する。","{course} のクイズを10回完了する。","フラッシュカードゲームを1回完了する。","いずれかのコースで上級クイズを5回完了する。","{course} の上級常設レッスンを{target}件完了する。","EducationTileゲームを1回完了する。","フラッシュカードまたはEducationTileのゲームを合計10回完了する。","すべてのコースで異なる単語を30個お気に入りに登録する。","クイズを30回完了する。","上級フラッシュカードの想起ゲームを、誤答・未回答なしで1回完了する。","1回のEducationTileエンドレスセッションで50問連続正解する。","赤いタイルを出さずにEducationTileエンドレスを100ラウンド完了する。"]
  };
  const text = (lang,key,vars={}) => String((UI[lang]||UI.en)[key]||UI.en[key]||key).replace(/\{(\w+)\}/g,(_,name)=>vars[name]??"");
  const esc = value => String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const n = value => Number.isFinite(Number(value))?Math.max(0,Number(value)):0;
  const courseName = (code,lang) => lang==="ja"?(code==="zh"?"中国語":code==="ms"?"マレー語":"英語"):lang==="zh"?(code==="zh"?"简体中文":code==="ms"?"马来语":"英语"):lang==="ms"?(code==="zh"?"Bahasa Cina":code==="ms"?"Bahasa Melayu":"Bahasa Inggeris"):(COURSES.find(c=>c.code===code)?.name||code);
  const dateKey = (value,timezone) => {
    if(!value)return "";
    try{return new Intl.DateTimeFormat("en-CA",{timeZone:timezone||"UTC",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(value));}
    catch{return new Date(value).toISOString().slice(0,10);}
  };
  const withinDays = (value,days,timezone) => {
    if(!days)return true;
    const key=dateKey(value,timezone),today=dateKey(Date.now(),timezone);
    if(!key||!today)return false;
    const d=new Date(today+"T00:00:00Z"),start=new Date(d);start.setUTCDate(start.getUTCDate()-days+1);
    return key>=start.toISOString().slice(0,10)&&key<=today;
  };
  const courseVariants = [0,4,5,9,12];
  function achievementRows(data){
    const lang=["en","zh","ms","ja"].includes(data.translationLanguage)?data.translationLanguage:"en",rows=[],lessons=data.lessonRows||[],quizzes=data.quizRows||[],games=data.gameRows||[],flashcards=data.flashcardRows||[];
    const lessonSet=new Set(lessons.map(r=>(r.learning_language||r.learning_language_code||"en")+"|"+r.lesson_id));
    const quizActivityRows=data.quizActivityRows||[];
    const lessonCount=code=>[...lessonSet].filter(key=>key.startsWith(code+"|")).length;
    const advancedCount=code=>lessons.filter(r=>(r.learning_language||r.learning_language_code||"en")===code&&r.difficulty==="advanced").map(r=>r.lesson_id).filter(Boolean).filter((id,i,a)=>a.indexOf(id)===i).length;
    const completedQuizzes=quizzes.filter(r=>r.status==="completed");
    const completedQuizCount=n(data.quizCompletedCount??completedQuizzes.length);
    const advancedQuizCount=n(data.advancedQuizCount??completedQuizzes.filter(q=>q.difficulty==="advanced").length);
    const quizHistoryTruncated=data.quizHistoryTruncated??(completedQuizzes.length>=100);
    const advancedQuizAvailable=data.quizAvailable!==false&&!(quizHistoryTruncated&&advancedQuizCount<5);
    const daily=data.dailyCount;
    const favCount=n(data.savedWordCount??new Set((data.savedWords||[]).map(r=>(r.course||"en")+"|"+String(r.word||"").normalize("NFC"))).size);
    const gameRows=games.filter(r=>r.game==="flashcard"||r.game==="educationtile");
    const gameCount=n(data.gameCount??gameRows.length),gamesHistoryTruncated=data.gamesHistoryTruncated??(gameRows.length>=50);
    const educationTileGameCount=n(data.educationTileGameCount??gameRows.filter(r=>r.game==="educationtile").length);
    const endlessSessionIds=data.endlessSessionIds??gameRows.filter(r=>r.game==="educationtile"&&r.mode==="endless").map(r=>r.session_id);
    const flashRows=flashcards;
    const flashcardGameCount=n(data.flashcardCompletedCount??flashRows.length),flashcardHistoryTruncated=data.flashcardHistoryTruncated??(flashRows.length>=100);
    const queen=data.queenSweepComplete??flashRows.some(r=>r.difficulty==="advanced"&&n(r.incorrect_count)===0&&n(r.unanswered_count)===0);
    const endlessRoundsData=n(data.endlessRounds??gameRows.filter(r=>r.game==="educationtile"&&r.mode==="endless").reduce((sum,r)=>sum+n(r.rounds),0));
    const add=(id,title,description,progress,target,available=true,note="")=>{
      const hasProgress=progress!==null&&progress!==undefined&&Number.isFinite(Number(progress));
      const safeProgress=available&&hasProgress?Math.min(target,n(progress)):null;
      rows.push({id,title,description,progress:safeProgress,target,available:available&&hasProgress,unlocked:available&&hasProgress&&safeProgress>=target,note});
    };
    const addCourse=(baseId,templateIndex,code,progress,target,available,note)=>{
      const c=COURSES.find(x=>x.code===code),title=(TITLES[lang]||TITLES.en)[templateIndex].replace("{course}",courseName(code,lang));
      const description=(DESCRIPTIONS[lang]||DESCRIPTIONS.en)[templateIndex].replaceAll("{course}",courseName(code,lang)).replaceAll("{target}",String(target));
      add(baseId+"-"+code,title,description,progress,target,available,note);
    };
    for(const c of COURSES){
      const count=lessonCount(c.code),adv=advancedCount(c.code),valid=data.lessonAvailable!==false;
      addCourse("rookie",0,c.code,count,10,valid);
      addCourse("educated",4,c.code,count,20,valid,c.code==="zh"?text(lang,"chineseLessonLimit"):"");
      addCourse("master",5,c.code,count,c.lessons,valid);
      const courseQuizCount=quizActivityRows.filter(row=>row.language_code===c.code).length;
      const courseQuizComplete=data.quizActivityAvailable!==false&&(n(data.quizActivityTotal)<=quizActivityRows.length||courseQuizCount>=10);
      addCourse("quiz-course",9,c.code,courseQuizCount,10,courseQuizComplete);
      addCourse("advanced-master",12,c.code,adv,c.advancedLessons,valid);
    }
    add("daily-10",TITLES[lang][1],DESCRIPTIONS[lang][1],daily,10,data.dailyAvailable!==false);
    add("daily-30",TITLES[lang][2],DESCRIPTIONS[lang][2],daily,30,data.dailyAvailable!==false);
    add("daily-70",TITLES[lang][3],DESCRIPTIONS[lang][3],daily,70,data.dailyAvailable!==false);
    add("favourite-10",TITLES[lang][6],DESCRIPTIONS[lang][6],favCount,10,data.savedWordsAvailable!==false);
    add("collector",TITLES[lang][7],DESCRIPTIONS[lang][7],data.collectionItemCount,1,data.collectionsAvailable!==false);
    add("first-quiz",TITLES[lang][8],DESCRIPTIONS[lang][8],completedQuizCount,1,data.quizAvailable!==false);
    add("flashcards-first",TITLES[lang][10],DESCRIPTIONS[lang][10],flashcardGameCount,1,data.flashcardsAvailable!==false);
    add("advanced-quizzes",TITLES[lang][11],DESCRIPTIONS[lang][11],advancedQuizCount,5,advancedQuizAvailable);
    add("educationtile-first",TITLES[lang][13],DESCRIPTIONS[lang][13],educationTileGameCount,1,data.gamesAvailable!==false&&!(educationTileGameCount===0&&gamesHistoryTruncated));
    add("games-10",TITLES[lang][14],DESCRIPTIONS[lang][14],gameCount,10,data.gamesAvailable!==false,gamesHistoryTruncated?text(lang,"historyLimit",{count:50}):"");
    add("favourite-30",TITLES[lang][15],DESCRIPTIONS[lang][15],favCount,30,data.savedWordsAvailable!==false);
    add("quiz-30",TITLES[lang][16],DESCRIPTIONS[lang][16],completedQuizCount,30,data.quizAvailable!==false);
    add("queen-sweep",TITLES[lang][17],DESCRIPTIONS[lang][17],queen?1:0,1,data.flashcardsAvailable!==false&&!(flashcardHistoryTruncated&&!queen),flashcardHistoryTruncated&&!queen?text(lang,"flashcardLimited"): "");
    const streak=data.endlessStreak;
    const streakAvailable=data.endlessReviewsAvailable===true&&(!gamesHistoryTruncated||n(streak)>=50);
    add("endless-streak",TITLES[lang][18],DESCRIPTIONS[lang][18],streak,50,streakAvailable,
      data.endlessReviewsAvailable===true?(gamesHistoryTruncated&&n(streak)<50?text(lang,"endlessLimited"):text(lang,"recentStreak")):text(lang,"checkEndless"));
    const endlessRounds=endlessRoundsData;
    const perfectionAvailable=data.gamesAvailable!==false&&(endlessRounds>=100||!gamesHistoryTruncated||endlessSessionIds.length>0);
    add("endless-perfection",TITLES[lang][19],DESCRIPTIONS[lang][19],endlessRounds,100,perfectionAvailable,
      gamesHistoryTruncated&&endlessRounds<100?text(lang,"endlessLimited"):"");
    return rows;
  }
  function maxCorrectStreak(questions){
    let best=0,current=0;
    for(const q of questions||[]){if(q.is_correct===true){current++;best=Math.max(best,current);}else current=0;}
    return best;
  }
  function buildBuckets(range,timezone,rows=[],lang="en"){
    const today=dateKey(Date.now(),timezone),end=new Date(today+"T00:00:00Z"),buckets=[];
    if(range==="all"){
      const years=(rows||[]).map(r=>Number(dateKey(r.created_at,timezone).slice(0,4))).filter(Number.isFinite);
      const first=Math.max(years.length?Math.min(...years):end.getUTCFullYear(),end.getUTCFullYear()-11);
      for(let year=first;year<=end.getUTCFullYear();year++)buckets.push({start:year+"-01-01",end:year+"-12-31",label:String(year),count:0});
      return buckets;
    }
    if(range==="365"){
      for(let i=11;i>=0;i--){
        const start=new Date(Date.UTC(end.getUTCFullYear(),end.getUTCMonth()-i,1));
        const finish=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0));
        buckets.push({start:start.toISOString().slice(0,10),end:finish.toISOString().slice(0,10),label:new Intl.DateTimeFormat(lang==="zh"?"zh-CN":lang==="ms"?"ms-MY":lang==="ja"?"ja-JP":"en-US",{month:"short",timeZone:"UTC"}).format(start),count:0});
      }
      return buckets;
    }
    const span=range==="30"?5:15;
    for(let i=5;i>=0;i--){
      const finish=new Date(end);finish.setUTCDate(finish.getUTCDate()-i*span);
      const start=new Date(finish);start.setUTCDate(start.getUTCDate()-(span-1));
      buckets.push({start:start.toISOString().slice(0,10),end:finish.toISOString().slice(0,10),label:new Intl.DateTimeFormat(lang==="zh"?"zh-CN":lang==="ms"?"ms-MY":lang==="ja"?"ja-JP":"en-US",{month:"short",day:"numeric",timeZone:"UTC"}).format(start)+"–"+new Intl.DateTimeFormat(lang==="zh"?"zh-CN":lang==="ms"?"ms-MY":lang==="ja"?"ja-JP":"en-US",{month:"short",day:"numeric",timeZone:"UTC"}).format(finish),count:0});
    }
    return buckets;
  }
  function aggregateActivity(rows,{course="all",range="365",timezone="UTC",lang="en"}={}){
    const days=range==="all"?null:Number(range),filtered=(rows||[]).filter(r=>(course==="all"||r.language_code===course)&&withinDays(r.created_at,days,timezone));
    const buckets=buildBuckets(range,timezone,filtered,lang);
    for(const row of filtered){const key=dateKey(row.created_at,timezone);const bucket=buckets.find(b=>key>=b.start&&key<=b.end);if(bucket)bucket.count++;}
    return {filtered,buckets};
  }
  function formatDate(value,lang,timezone){
    if(!value)return "—";
    try{return new Intl.DateTimeFormat(lang==="zh"?"zh-CN":lang==="ms"?"ms-MY":lang==="ja"?"ja-JP":"en-US",{dateStyle:"medium",timeZone:timezone||"UTC"}).format(new Date(value));}
    catch{return "—";}
  }
  function renderBarChart(host,rows,filters,data){
    if(!host)return;
    rows=Array.isArray(rows)?rows:[];filters=filters||{};data=data||{};
    const lang=data.translationLanguage||"en",copy=UI[lang]||UI.en,activity=aggregateActivity(rows,{...filters,lang,timezone:data.timezone}),max=Math.max(1,...activity.buckets.map(b=>b.count));
    if(!activity.filtered.length){
      const uncertain=n(data.activityTotal)>rows.length&&filters.course!=="all";
      host.innerHTML='<p class="dashboard-chart-empty">'+esc(uncertain?copy.sampleEmptyCourse:copy.noActivity)+'</p>'+(uncertain?'<p class="dashboard-data-note">'+esc(text(lang,"sample",{shown:rows.length,total:n(data.activityTotal)}))+'</p>':'<p class="dashboard-chart-summary">'+esc(copy.progressSummary.replace("{count}","0"))+'</p>');
      return;
    }
    const bars=activity.buckets.map(b=>'<div class="dashboard-progress-bar-column"><span class="dashboard-progress-bar-value">'+b.count+'</span><div class="dashboard-progress-bar-track"><span style="height:'+Math.max(2,b.count/max*100)+'%"></span></div><span class="dashboard-progress-bar-label">'+esc(b.label)+'</span></div>').join("");
    const table=activity.buckets.map(b=>'<tr><th scope="row">'+esc(b.label)+'</th><td>'+b.count+'</td></tr>').join("");
    const sampleIncomplete=n(data.activityTotal)>rows.length;
    const sampleNote=sampleIncomplete?text(lang,"sample",{shown:rows.length,total:n(data.activityTotal)}):"";
    const summaryText=sampleIncomplete?text(lang,"progressLowerBound",{count:activity.filtered.length}):text(lang,"progressSummary",{count:activity.filtered.length});
    host.innerHTML='<div class="dashboard-progress-chart" role="img" aria-label="'+esc(copy.progress)+': '+esc(text(lang,"completedActivitiesCount",{count:activity.filtered.length}))+'">'+bars+'</div><p class="dashboard-chart-summary">'+esc(summaryText)+'</p>'+(sampleNote?'<p class="dashboard-data-note">'+esc(sampleNote)+'</p>':'')+'<details class="dashboard-chart-data"><summary>'+esc(copy.progress)+' — '+esc(copy.completed)+'</summary><table><thead><tr><th>'+esc(copy.period)+'</th><th>'+esc(copy.completed)+'</th></tr></thead><tbody>'+table+'</tbody></table></details>';
  }
  function renderAnalytics(host,data,filters){
    if(!host)return;
    const lang=data.translationLanguage||"en",copy=UI[lang]||UI.en,days=filters.range==="all"?null:Number(filters.range),course=filters.course;
    const lessons=(data.lessonRows||[]).filter(r=>(course==="all"||(r.learning_language||r.learning_language_code)===course)&&withinDays(r.completed_at,days,data.timezone));
    const quizzes=(data.quizActivityRows||[]).filter(r=>(course==="all"||r.language_code===course)&&withinDays(r.created_at,days,data.timezone));
    const courses=course==="all"?COURSES:COURSES.filter(c=>c.code===course);
    const lessonTruncated=(data.lessonRows||[]).length>=500,quizTruncated=n(data.quizActivityTotal)>(data.quizActivityRows||[]).length;
    const chartRows=courses.map(c=>{
      const lessonCount=lessons.filter(r=>(r.learning_language||r.learning_language_code)===c.code).length;
      const quizCount=quizzes.filter(r=>r.language_code===c.code).length;
      const lessonKnown=data.lessonAvailable!==false&&!(lessonTruncated&&lessonCount===0);
      const quizKnown=data.quizActivityAvailable!==false&&!(quizTruncated&&quizCount===0);
      return {code:c.code,label:courseName(c.code,lang),lessons:lessonCount,quizzes:quizCount,
        lessonKnown,quizKnown,lessonLabel:lessonKnown?(lessonTruncated?"≥":"")+lessonCount:"—",
        quizLabel:quizKnown?(quizTruncated?"≥":"")+quizCount:"—"};
    });
    const maxCount=Math.max(1,...chartRows.flatMap(row=>[row.lessons,row.quizzes]));
    const chart='<div class="dashboard-course-completion-chart" role="img" aria-label="'+esc(text(lang,"completedCourseActivities"))+'">'+chartRows.map(row=>'<div class="dashboard-course-bar-group"><div class="dashboard-course-bar-title">'+esc(row.label)+'</div><div class="dashboard-course-bar-pair"><div class="dashboard-course-bar-item"><span class="dashboard-course-bar-value">'+row.lessonLabel+'</span><span class="dashboard-course-bar-track"><i class="is-lessons" style="height:'+(row.lessonKnown?Math.max(row.lessons?3:0,row.lessons/maxCount*100):0)+'%"></i></span><small>'+esc(copy.lessons)+'</small></div><div class="dashboard-course-bar-item"><span class="dashboard-course-bar-value">'+row.quizLabel+'</span><span class="dashboard-course-bar-track"><i class="is-quizzes" style="height:'+(row.quizKnown?Math.max(row.quizzes?3:0,row.quizzes/maxCount*100):0)+'%"></i></span><small>'+esc(copy.quizzes)+'</small></div></div></div>').join('')+'</div>';
    const body=chartRows.map((row,index)=>{
      const c=courses[index],ls=lessons.filter(r=>(r.learning_language||r.learning_language_code)===c.code),qs=quizzes.filter(r=>r.language_code===c.code);
      const latest=[...ls.map(r=>r.completed_at),...qs.map(r=>r.created_at||r.completed_at)].filter(Boolean).sort().pop();
      const lessonCell=data.lessonAvailable===false||(lessonTruncated&&ls.length===0)?"—":(lessonTruncated?"≥":"")+ls.length;
      const quizCell=data.quizActivityAvailable===false||(quizTruncated&&qs.length===0)?"—":(quizTruncated?"≥":"")+qs.length;
      return '<tr><th scope="row">'+esc(row.label)+'</th><td>'+lessonCell+'</td><td>'+quizCell+'</td><td>'+esc(formatDate(latest,lang,data.timezone))+'</td></tr>';
    }).join("");
    const notes=[];
    if((data.lessonRows||[]).length>=500)notes.push(text(lang,"historyLimit",{count:500}));
    if(n(data.quizActivityTotal)>(data.quizActivityRows||[]).length)notes.push(text(lang,"quizSample",{count:(data.quizActivityRows||[]).length}));
    host.innerHTML=chart+'<div class="dashboard-analytics-table-wrap"><table class="dashboard-analytics-table"><thead><tr><th scope="col">'+esc(copy.course)+'</th><th scope="col">'+esc(copy.lessons)+'</th><th scope="col">'+esc(copy.quizzes)+'</th><th scope="col">'+esc(copy.latest)+'</th></tr></thead><tbody>'+body+'</tbody></table></div>'+(notes.length?'<p class="dashboard-data-note">'+esc(notes.join(" "))+'</p>':'');
  }
  function renderAchievements(host,summary,filter){
    if(!host)return;
    const lang=["en","zh","ms","ja"].includes(summary.translationLanguage)?summary.translationLanguage:"en",copy=UI[lang]||UI.en,rows=achievementRows(summary);
    const filtered=rows.filter(r=>filter==="all"||(filter==="unlocked"&&r.unlocked)||(filter==="progress"&&r.available&&!r.unlocked&&r.progress>0)||(filter==="locked"&&r.available&&!r.unlocked&&r.progress===0));
    const unlocked=rows.filter(r=>r.unlocked).length;
    const cards=filtered.map(r=>{
      const percent=r.available?Math.round(r.progress/r.target*100):0;
      const accessibleState=!r.available?copy.unavailable:r.unlocked?copy.unlocked:r.progress>0?copy.inProgress:copy.locked;
      return '<article class="dashboard-achievement-card'+(r.unlocked?' is-unlocked':'')+'" aria-label="'+esc(r.title)+'. '+esc(accessibleState)+'."><div class="dashboard-achievement-top"><span class="dashboard-achievement-symbol" aria-hidden="true">!</span></div><h4>'+esc(r.title)+'</h4><p>'+esc(r.description)+'</p><div class="dashboard-achievement-progress"><div class="dashboard-achievement-progress-label"><span>'+esc(copy.progressLabel)+'</span><strong>'+(r.available?esc(r.progress)+' '+esc(copy.of)+' '+esc(r.target):'—')+'</strong></div><div class="dashboard-achievement-track"'+(r.available?' role="progressbar" aria-valuemin="0" aria-valuemax="'+r.target+'" aria-valuenow="'+r.progress+'" aria-label="'+esc(r.title)+' '+esc(copy.progressLabel)+'"':' aria-hidden="true"')+'><span style="width:'+percent+'%"></span></div></div>'+(r.note?'<small class="dashboard-achievement-note">'+esc(r.note)+'</small>':'')+'</article>';
    }).join("");
    host.innerHTML='<div class="dashboard-achievement-summary"><strong>'+unlocked+' / '+rows.length+'</strong><span>'+esc(copy.unlocked)+'</span></div><div class="dashboard-achievement-cards">'+(cards||'<p class="dashboard-chart-empty">'+esc(copy.empty)+'</p>')+'</div>';
  }
  const gameFilters={flashcard:{course:"all",range:"90"},educationtile:{course:"all",range:"90"}};
  function gameDate(row){return row.completed_at||row.created_at||row.started_at||row.finished_at||null;}
  function gameCourse(row){return row.learning_language_code||row.learning_language||row.language_code||row.course||"";}
  function renderGameAnalytics(kind){
    if(!state)return;
    const isFlash=kind==="flashcard",rows=(isFlash?state.flashcardAnalyticsRows:state.educationTileAnalyticsRows)||[];
    const filters=gameFilters[kind],host=document.getElementById(isFlash?"dashboardFlashcardTrend":"dashboardEducationTileTrend");
    const lang=state.translationLanguage||"en",copy=UI[lang]||UI.en;
    const filtered=rows.filter(row=>(filters.course==="all"||gameCourse(row)===filters.course)&&withinDays(gameDate(row),filters.range==="all"?null:Number(filters.range),state.timezone));
    const available=isFlash?state.flashcardsAvailable!==false:state.gamesAvailable!==false;
    const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=String(value);};
    if(!available){
      const unavailable=copy.statisticsUnavailable;
      if(isFlash){
        set("dashboardFlashcardGames","—");set("dashboardFlashcardAttempts","—");set("dashboardFlashcardAccuracy","—");
        set("dashboardFlashcardStatus",unavailable);
      }else{
        set("dashboardEducationTileGames","—");set("dashboardEducationTileRounds","—");set("dashboardEducationTileMistakes","—");
        set("dashboardEducationTileAccuracy","—");set("dashboardEducationTileWinRate","—");
        set("dashboardEducationTileStatus",unavailable);
        const pairHost=document.getElementById("dashboardEducationTilePairs");
        if(pairHost)pairHost.innerHTML='<p class="dashboard-chart-empty">'+esc(unavailable)+'</p>';
      }
      if(host)host.innerHTML='<p class="dashboard-chart-empty">'+esc(unavailable)+'</p>';
      return;
    }
    const attempts=filtered.reduce((sum,row)=>sum+(isFlash?n(row.words_seen):n(row.correct_count??row.rounds)+n(row.incorrect_count)),0);
    const correct=filtered.reduce((sum,row)=>sum+(isFlash?n(row.correct_count):n(row.correct_count??row.rounds)),0);
    const mistakes=filtered.reduce((sum,row)=>sum+n(row.incorrect_count),0);
    const accuracy=attempts?Math.round(correct/attempts*100):null;
    if(isFlash){
      set("dashboardFlashcardGames",filtered.length);set("dashboardFlashcardAttempts",filtered.reduce((sum,row)=>sum+n(row.words_seen),0));
      set("dashboardFlashcardAccuracy",accuracy===null?"—":accuracy+"%");
    }else{
      const rounds=filtered.reduce((sum,row)=>sum+n(row.correct_count??row.rounds),0),wins=filtered.filter(row=>row.status==="won").length;
      set("dashboardEducationTileGames",filtered.length);set("dashboardEducationTileRounds",rounds);
      set("dashboardEducationTileMistakes",mistakes);set("dashboardEducationTileAccuracy",accuracy===null?"—":accuracy+"%");
      set("dashboardEducationTileWinRate",filtered.length?Math.round(wins/filtered.length*100)+"%":"—");
      const pairs=new Map();filtered.forEach(row=>{const key=gameCourse(row)+"|"+(row.translation_language_code||"en");pairs.set(key,(pairs.get(key)||0)+1);});
      const pairHost=document.getElementById("dashboardEducationTilePairs");
      if(pairHost)pairHost.innerHTML=[...pairs.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4).map(([key,count])=>{const [learning,translation]=key.split("|");return '<span class="dashboard-educationtile-pair">'+esc(courseName(learning,state.translationLanguage||"en"))+' → '+esc(courseName(translation,state.translationLanguage||"en"))+' <strong>'+count+'</strong></span>';}).join("")||'<p class="muted-note">'+esc(copy.noEducationTileGames)+'</p>';
      set("dashboardEducationTileStatus",filtered.length?text(lang,"showingEducationTileGames",{count:filtered.length}):copy.noEducationTileGames);
    }
    if(host){
      const latest=[...filtered].sort((a,b)=>Date.parse(gameDate(b)||0)-Date.parse(gameDate(a)||0)).slice(0,8).reverse();
      const bars=latest.map(row=>{
        const total=isFlash?n(row.words_seen):n(row.correct_count??row.rounds)+n(row.incorrect_count),good=isFlash?n(row.correct_count):n(row.correct_count??row.rounds);
        const pct=total?Math.round(good/total*100):0,label=formatDate(gameDate(row),state.translationLanguage||"en",state.timezone);
        return '<div class="dashboard-mini-bar-column" title="'+esc(label)+': '+pct+'%"><strong>'+pct+'%</strong><span class="dashboard-mini-bar-track"><i style="height:'+Math.max(2,pct)+'%"></i></span><small>'+esc(label)+'</small></div>';
      }).join("");
      host.innerHTML=bars?'<div class="dashboard-mini-bars" role="img" aria-label="'+esc(isFlash?copy.flashcardsAccuracy:copy.educationTileAccuracy)+'">'+bars+'</div>':'<p class="dashboard-chart-empty">'+esc(copy.noSessions)+'</p>';
    }
  }
  function comparePracticeTrend(rows){
    const sorted=[...(rows||[])].sort((a,b)=>Date.parse(b.practice_at||0)-Date.parse(a.practice_at||0));
    const accuracy=items=>{const questions=items.reduce((sum,row)=>sum+n(row.question_count),0);return questions?Math.round(items.reduce((sum,row)=>sum+n(row.correct_count),0)/questions*100):null;};
    const latest=accuracy(sorted.slice(0,5)),previous=accuracy(sorted.slice(5,10));
    return {latestAccuracy:latest,previousAccuracy:previous,delta:sorted.length>=10&&latest!==null&&previous!==null?latest-previous:null};
  }
  function aggregatePracticeTopics(rows,labelForTopic=id=>id){
    const byTopic=new Map();
    for(const row of rows||[]){
      if(!row.topic_id)continue;
      const entries=byTopic.get(row.topic_id)||[];
      if(entries.length<3)entries.push(row);
      byTopic.set(row.topic_id,entries);
    }
    return [...byTopic.entries()].map(([topicId,entries])=>{
      const questions=entries.reduce((sum,row)=>sum+n(row.question_count),0);
      const correct=entries.reduce((sum,row)=>sum+n(row.correct_count),0);
      return {topicId,label:labelForTopic(topicId),questions,accuracy:questions?Math.round(correct/questions*100):0};
    }).filter(row=>row.questions>=3).sort((a,b)=>a.accuracy-b.accuracy||b.questions-a.questions).slice(0,6);
  }
  function renderPracticeTrend(host,practice,lang,timezone){
    if(!host)return;
    const copy=UI[lang]||UI.en;
    const rows=(practice?.recentRows||[]).filter(row=>Number(row.question_count)>0).slice(0,10);
    const correct=rows.reduce((sum,row)=>sum+n(row.correct_count),0);
    const questions=rows.reduce((sum,row)=>sum+n(row.question_count),0);
    const missed=Math.max(0,questions-correct);
    const totals=document.getElementById("practiceCorrectCount"),missedTotal=document.getElementById("practiceIncorrectCount");
    if(totals)totals.textContent=String(correct);
    if(missedTotal)missedTotal.textContent=String(missed);
    if(!rows.length){host.innerHTML='<p class="dashboard-chart-empty">'+esc(copy.practiceTrendEmpty)+'</p>';return;}
    const bars=rows.slice().reverse().map(row=>{
      const total=n(row.question_count),good=n(row.correct_count),pct=total?Math.round(good/total*100):0;
      const label=formatDate(row.practice_at,lang,timezone);
      return '<div class="dashboard-practice-session-row"><div class="dashboard-practice-session-meta"><strong>'+esc(label)+'</strong><span>'+pct+'% '+esc(copy.accuracy)+' · '+good+'/'+total+' '+esc(copy.correct)+'</span></div><div class="dashboard-practice-session-track" role="img" aria-label="'+esc(label)+': '+esc(text(lang,"percentCorrect",{percent:pct}))+'"><i class="is-correct" style="width:'+pct+'%"></i><i class="is-incorrect" style="width:'+(100-pct)+'%"></i></div></div>';
    }).join("");
    host.innerHTML='<div class="dashboard-practice-session-bars">'+bars+'</div>';
  }
  function renderPracticeTopics(host,practice){
    if(!host)return;
    const copy=UI[state?.translationLanguage||"en"]||UI.en;
    const rows=(practice?.topicStats||[]).slice(0,6);
    host.innerHTML=rows.length?'<div class="dashboard-practice-topic-bars">'+rows.map(row=>'<div class="dashboard-practice-topic-row"><div><strong>'+esc(row.label)+'</strong><span>'+row.accuracy+'% · '+row.questions+' '+esc(copy.questions)+'</span></div><div class="dashboard-practice-topic-track"><i class="'+(row.accuracy<70?"is-low":row.accuracy<85?"is-mid":"is-high")+'" style="width:'+Math.max(2,Math.min(100,row.accuracy))+'%"></i></div></div>').join("")+'</div>':'<p class="dashboard-chart-empty">'+esc(copy.practiceTopicsEmpty)+'</p>';
  }
  let state=null,stateVersion=0,achievementFilter="all",progressFilters={course:"all",range:"365"},analyticsFilters={course:"all",range:"90"},endlessLoad=null;
  function bindFilterButtons(root,selector,onChange,current){
    root.querySelectorAll(selector).forEach(button=>button.addEventListener("click",()=>{
      const group=button.dataset.filterGroup,value=button.dataset.filterValue;
      onChange(group,value);
      root.querySelectorAll(selector).forEach(other=>{if(other.dataset.filterGroup===group){const active=other===button;other.setAttribute("aria-pressed",active?"true":"false");}});
      current[group]=value;
    }));
  }
  function render(){
    if(!state)return;
    const root=document.getElementById("profileContent"),lang=state.translationLanguage||"en";
    renderBarChart(root?.querySelector("#dashboardLearningProgress"),state.activityRows,progressFilters,state);
    renderAnalytics(root?.querySelector("#dashboardLessonsQuizAnalytics"),state,analyticsFilters);
    renderAchievements(root?.querySelector("#dashboardAchievementsGrid"),state,achievementFilter);
    renderGameAnalytics("flashcard");renderGameAnalytics("educationtile");
    renderPracticeTrend(root?.querySelector("#dashboardPracticeTrend"),state.practice||{},lang,state.timezone);
    renderPracticeTopics(root?.querySelector("#dashboardPracticeTopicChart"),state.practice||{});
    const practice=root?.querySelector("#dashboardPracticeSummary");
    if(practice){
      const p=state.practice||{};
      const summary=p.questions?text(lang,"practiceSummary",{sessions:p.sessions,correct:p.correct,questions:p.questions,accuracy:p.accuracy}):text(lang,"practiceEmpty");
      const extras=[];
      if(p.topics>0)extras.push(text(lang,"practiceTopics",{count:p.topics}));
      if(p.retries>0)extras.push(text(lang,"practiceRetries",{count:p.retries}));
      if(p.trendDelta!==null&&p.trendDelta!==undefined)extras.push(p.trendDelta>2?text(lang,"accuracyImproving"):p.trendDelta< -2?text(lang,"accuracyDipped"):text(lang,"accuracySteady"));
      practice.textContent=[summary,...extras].filter(Boolean).join(" ");
    }
  }
  function onTabChange(tab){
    if(!state)return;
    const targetState=state,version=stateVersion;
    if(tab==="achievements"&&targetState.gamesAvailable===false){
      targetState.endlessReviewsAvailable=false;targetState.endlessStreak=null;
      renderAchievements(document.getElementById("dashboardAchievementsGrid"),targetState,achievementFilter);return;
    }
    if(tab==="achievements"&&typeof targetState.loadEndlessReviews==="function"&&!endlessLoad){
      const sessionIds=targetState.endlessSessionIds||(targetState.gameRows||[]).filter(r=>r.game==="educationtile"&&r.mode==="endless").map(r=>r.session_id);
      endlessLoad=Promise.resolve(targetState.loadEndlessReviews(sessionIds)).then(result=>{
        if(version!==stateVersion||state!==targetState)return;
        if(!result||result.error){
          targetState.endlessReviewsAvailable=false;targetState.endlessStreak=null;endlessLoad=null;
          renderAchievements(document.getElementById("dashboardAchievementsGrid"),targetState,achievementFilter);return;
        }
        targetState.endlessStreak=Math.max(0,...result.map(item=>maxCorrectStreak(item.questions||[])));
        targetState.endlessReviewsAvailable=true;
        renderAchievements(document.getElementById("dashboardAchievementsGrid"),targetState,achievementFilter);
      }).catch(()=>{
        if(version!==stateVersion||state!==targetState)return;
        targetState.endlessReviewsAvailable=false;targetState.endlessStreak=null;endlessLoad=null;
        renderAchievements(document.getElementById("dashboardAchievementsGrid"),targetState,achievementFilter);
      });
      renderAchievements(document.getElementById("dashboardAchievementsGrid"),targetState,achievementFilter);
    }
  }
  function init(){
    const root=document.getElementById("profileContent");if(!root||root.dataset.dashboardUiBound==="true")return;
    root.dataset.dashboardUiBound="true";
    bindFilterButtons(root,"[data-dashboard-progress-filter]",(group,value)=>{progressFilters[group]=value;renderBarChart(root.querySelector("#dashboardLearningProgress"),state?.activityRows,progressFilters,state||{});},progressFilters);
    bindFilterButtons(root,"[data-dashboard-analytics-filter]",(group,value)=>{analyticsFilters[group]=value;renderAnalytics(root.querySelector("#dashboardLessonsQuizAnalytics"),state||{},analyticsFilters);},analyticsFilters);
    bindFilterButtons(root,"[data-dashboard-achievement-filter]",(_,value)=>{achievementFilter=value;renderAchievements(root.querySelector("#dashboardAchievementsGrid"),state||{},achievementFilter);}, {filter:achievementFilter});
    bindFilterButtons(root,"[data-dashboard-flashcard-filter]",(group,value)=>{gameFilters.flashcard[group]=value;renderGameAnalytics("flashcard");},gameFilters.flashcard);
    bindFilterButtons(root,"[data-dashboard-educationtile-filter]",(group,value)=>{gameFilters.educationtile[group]=value;renderGameAnalytics("educationtile");},gameFilters.educationtile);
  }
  function renderDashboard(data){
    init();
    state={...data};
    stateVersion++;
    endlessLoad=null;
    render();
    onTabChange(window.__swiftDashboardActiveTab||"progress");
  }
  const api=Object.freeze({render:renderDashboard,onTabChange,achievementRows,maxCorrectStreak,aggregateActivity,renderAnalytics,comparePracticeTrend,aggregatePracticeTopics,renderPracticeTrend,buildBuckets,COURSES});
  if(typeof window!=="undefined")window.SwiftDictionaryDashboard=api;
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
})();

/* U3.4 Dashboard renderer cache revision p8: resilient achievement language and render guard. */
