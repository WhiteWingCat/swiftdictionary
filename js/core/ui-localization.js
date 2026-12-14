/* SwiftDictionary U3.10 — translation-language driven interface localization.
 * Japanese remains unavailable while its translation profile is inactive. This module
 * only localizes explicitly keyed UI copy; learning content remains feature-owned.
 */
(() => {
  "use strict";
  const messages = Object.freeze({
    ja:Object.freeze({
      "loading.account.title":"SwiftDictionaryを準備しています",
      "loading.account.message":"サインイン状態を確認し、アカウントを読み込んでいます…",
      "loading.page.title":"コンテンツを読み込んでいます…",
      "loading.page.message":"このセクションを準備しています。しばらくお待ちください。",
      "shell.learningSettings":"学習言語の設定",
      "shell.learningCourse":"学習コース",
      "shell.translationLanguage":"翻訳言語",
      "shell.premiumPlan":"プレミアムプラン",
      "shell.account":"アカウント",
      "shell.accountOptions":"アカウントの操作",
      "shell.notSignedIn":"サインインしていません",
      "shell.install":"SwiftDictionaryをインストール",
      "shell.installStatus":"このデバイスにSwiftDictionaryをインストールします。",
      "shell.chooseAvatar":"プロフィールアイコンを選択",
      "shell.signIn":"サインイン",
      "shell.dashboard":"ダッシュボード",
      "shell.preferences":"設定",
      "shell.switchAccount":"アカウントを切り替える",
      "shell.signOut":"サインアウト",
      "nav.dictionary":"辞書",
      "nav.lessons":"レッスン",
      "nav.quiz":"クイズ",
      "nav.games":"ゲーム",
      "dictionary.eyebrow":"単語を探す",
      "dictionary.title":"辞書",
      "dictionary.intro":"単語を調べ、意味や用例を確認して、語彙を増やしましょう。",
      "dictionary.searchPlaceholder":"単語を検索…",
      "dictionary.searchLabel":"単語を検索",
      "dictionary.filters":"絞り込み",
      "account.title":"SwiftDictionaryアカウント",
      "account.close":"アカウント画面を閉じる",
      "account.description":"Googleでサインインすると、保存した単語や学習履歴をデバイス間で同期できます。",
      "account.continueGoogle":"Googleで続行",
      "account.signOut":"サインアウト",
      "account.setupStatus":"アカウント同期は現在、サイト所有者による設定が必要です。保存した単語はこのデバイスで引き続き利用できます。",
      "account.setupTip":"アカウント機能はSupabase認証を使用します。公開前にREADMEの設定手順を確認してください。",
      "intro.eyebrow":"学習ガイド",
      "intro.welcome":"ようこそ",
      "intro.dismiss":"閉じる",
      "intro.gotIt":"わかりました",
      "premium.notForSale":"購入できません。",
      "premium.close":"閉じる",
      "premium.compare":"プランの詳細を比較",
      "common.loading":"読み込み中…",
      "common.retry":"再試行",
      "common.cancel":"キャンセル",
      "common.confirm":"確認",
      "common.save":"保存",
      "common.close":"閉じる",
      "common.back":"戻る",
      "common.next":"次へ",
      "common.previous":"前へ",
      "common.search":"検索",
      "common.noResults":"該当する項目はありません。",
      "common.error":"問題が発生しました。もう一度お試しください。",
      "common.signInRequired":"続行するにはサインインしてください。",
      "common.saving":"保存しています…",
      "common.saved":"保存しました。",
      "common.loadingFailed":"読み込みに失敗しました。ページを更新してもう一度お試しください。",
      "lessons.title":"レッスン",
      "quiz.title":"クイズ",
      "games.title":"ゲーム",
      "dashboard.title":"ダッシュボード",
      "preferences.title":"設定",
      "premium.title":"プレミアムプラン",
      "dashboard.kicker":"あなたの学習スペース",
      "dashboard.title":"ダッシュボード",
      "dashboard.intro":"学習の進捗とアカウントの概要を確認できます。",
      "dashboard.signInTitle":"ダッシュボードを表示するにはサインインしてください",
      "dashboard.signInDescription":"サインインすると、ダッシュボードと学習の進捗を確認できます。",
      "dashboard.tabsLabel":"ダッシュボードのセクション",
      "dashboard.favourites":"お気に入り",
      "dashboard.learningProgress":"学習の進捗",
      "dashboard.achievements":"実績",
      "dashboard.dailyHistory":"学習履歴",
      "dashboard.analytics":"分析",
      "dashboard.favoriteWords":"お気に入りの単語",
      "dashboard.favoriteDescription":"辞書から保存した単語を、学習コースごとに表示します。",
      "dashboard.learningJourney":"あなたの学習の歩み",
      "dashboard.progressDescription":"コースや日付ごとに、完了した学習アクティビティを確認できます。検索や単語の保存は学習完了数に含まれません。日付はプロフィールのタイムゾーンに従います。",
      "dashboard.course":"コース",
      "dashboard.allCourses":"すべてのコース",
      "dashboard.date":"期間",
      "dashboard.days30":"30日間",
      "dashboard.days90":"90日間",
      "dashboard.days365":"365日間",
      "dashboard.allTime":"全期間",
      "dashboard.progressLoading":"学習の進捗を読み込んでいます…",
      "dashboard.dailyAllowance":"毎日の利用回数",
      "dashboard.allowanceLoading":"毎日の利用回数がここに表示されます。",
      "dashboard.milestones":"目標と習熟度",
      "dashboard.achievementDescription":"各目標は、開始回数や途中終了したセッションではなく、完了した学習記録に基づいて判定されます。",
      "dashboard.all":"すべて",
      "dashboard.inProgress":"進行中",
      "dashboard.unlocked":"達成済み",
      "dashboard.locked":"未達成",
      "dashboard.achievementLoading":"記録の読み込み後に実績の進捗が表示されます。",
      "dashboard.dataNote":"実績の進捗は既存のアカウント記録から算出されます。実績専用の台帳や追加のアクティビティ追跡データは書き込まれません。",
      "dashboard.yourActivity":"あなたのアクティビティ",
      "dashboard.historyDescription":"完了した学習セッションを、アクティビティ別にまとめて表示します。",
      "dashboard.historyLoading":"今日の学習履歴を読み込んでいます…",
      "dashboard.coursePerformance":"コース別の成績",
      "dashboard.analyticsTitle":"レッスンとクイズの分析",
      "dashboard.analyticsDescription":"コースや期間ごとに、完了したレッスンとクイズのセッションを比較します。日付の区切りはプロフィールのタイムゾーンに従います。",
      "dashboard.analyticsLoading":"コースの分析を読み込んでいます…",
      "dashboard.recallPerformance":"想起の成績",
      "dashboard.flashcardsInsights":"フラッシュカードの分析",
      "dashboard.flashcardsDescription":"最近の想起正答率と、もう一度練習したい分野を確認できます。",
      "dashboard.gamesCompleted":"完了したゲーム",
      "dashboard.cardsReviewed":"確認したカード",
      "dashboard.recallAccuracy":"想起正答率",
      "dashboard.flashcardsLoading":"フラッシュカードの成績を読み込んでいます…",
      "dashboard.personalizedReview":"個別復習",
      "dashboard.weakMemory":"苦手な記憶項目",
      "dashboard.weakMemoryLoading":"苦手項目のサマリーを読み込んでいます…",
      "dashboard.reviewWeakMemory":"苦手項目を復習",
      "dashboard.flashcardStatus":"統計は最近完了したフラッシュカードゲームに基づいています。",
      "dashboard.tileChallenge":"タイルチャレンジの成績",
      "dashboard.educationTileInsights":"EducationTileの分析",
      "dashboard.educationTileDescription":"完了したチャレンジの成功ラウンド数、正答率、結果を確認できます。",
      "dashboard.successfulRounds":"成功したラウンド",
      "dashboard.mistakesMade":"間違えた回数",
      "dashboard.answerAccuracy":"解答正答率",
      "dashboard.winRate":"勝率",
      "dashboard.educationTileLoading":"EducationTileの成績を読み込んでいます…",
      "dashboard.recentCoursePairs":"最近使用したコースの組み合わせ",
      "dashboard.pairStatsLoading":"EducationTileのコース組み合わせ統計がここに表示されます。",
      "dashboard.educationTileStatus":"統計は最近完了したEducationTileゲームに基づいています。",
      "dashboard.learningSignals":"学習の記録",
      "dashboard.practiceInsights":"練習の分析",
      "dashboard.practiceDescription":"最近の練習の進み具合を確認し、間違えたクイズ問題をもう一度復習できます。",
      "dashboard.practiceAccuracy":"最近の練習正答率",
      "dashboard.practiceSummaries":"最近の練習サマリー",
      "dashboard.retryAttempts":"再挑戦の回数",
      "dashboard.recentPracticeSessions":"最近の練習セッション",
      "dashboard.practiceAccuracyDescription":"採点済みアクティビティ最新10件の初回正答率",
      "dashboard.correct":"正解",
      "dashboard.missed":"不正解",
      "dashboard.practiceLoading":"練習の成績を読み込んでいます…",
      "dashboard.correctFirstAttempts":"初回正解",
      "dashboard.missedFirstAttempts":"初回不正解",
      "dashboard.topicAccuracy":"トピック別正答率の概要",
      "dashboard.targetedPractice":"重点練習",
      "dashboard.quizAnswersToRevisit":"復習が必要なクイズの回答",
      "dashboard.reviewMissed":"間違えた問題を復習し、関連するレッスンに戻りましょう。",
      "dashboard.quizReviewEmpty":"クイズを完了すると、間違えた問題と関連レッスンがここに表示されます。",
      "dashboard.practiceDetails":"練習の分析には、最近のレッスン練習、毎日の学習、完了したクイズの結果が含まれます。クイズの回答はアカウント内で非公開に保たれ、元のレッスンにリンクできます。",
      "dashboard.activityReview":"アクティビティの復習",
      "dashboard.closeReview":"復習を閉じる"
    })
  });
  const englishCopy = Object.freeze({
    "YOUR GAME SPACE":"ゲームスペース",
    "Games":"ゲーム",
    "Build vocabulary through focused recall and interactive challenges.":"集中して思い出す練習や対話型チャレンジを通して語彙を増やしましょう。",
    "Sign in to use Games and save your progress.":"ゲームを利用して進捗を保存するにはサインインしてください。",
    "This difficulty is not ready for this language pair yet.":"この言語の組み合わせでは、この難易度はまだ利用できません。",
    "EducationTile is being prepared for this language pair. It will become playable when the question bank is ready.":"この言語の組み合わせに対応するEducationTileを準備しています。問題バンクの準備ができるとプレイできます。",
    "Loading your Games…":"ゲームを読み込んでいます…",
    "Available games":"利用できるゲーム",
    "How to play Flashcards — Aa 文 · 語":"フラッシュカードの遊び方",
    "How to play EducationTile":"EducationTileの遊び方",
    "Flashcards":"フラッシュカード",
    "Practise word, definition, translation and sentence recall using your selected course.":"選択したコースに合わせて、単語・意味・翻訳・文を思い出す練習をしましょう。",
    "Play Flashcards":"フラッシュカードをプレイ",
    "Reveal question tiles, build successful rounds and avoid five mistakes. No timer.":"タイルをめくって問題に答え、正解ラウンドを重ねましょう。5回間違えると終了します。制限時間はありません。",
    "Play EducationTile":"EducationTileをプレイ",
    "Resume EducationTile":"EducationTileを再開",
    "Coming soon":"準備中",
    "Recent Games":"最近のゲーム",
    "Completed games will appear here.":"完了したゲームがここに表示されます。",
    "Review":"復習",
    "Close":"閉じる",
    "Loading your game":"ゲームを読み込んでいます",
    "Choose your difficulty":"難易度を選択",
    "Choose a difficulty":"難易度を選択",
    "Select a challenge level. Click the difficulty to start.":"チャレンジの難易度を選んでください。難易度を選択すると開始します。",
    "Beginner":"初級",
    "Intermediate":"中級",
    "Advanced":"上級",
    "Endless":"エンドレス",
    "10 rounds":"10ラウンド",
    "15 rounds":"15ラウンド",
    "20 rounds":"20ラウンド",
    "Up to 100 rounds":"最大100ラウンド",
    "Cancel":"キャンセル",
    "Previous":"前へ",
    "Next":"次へ",
    "Review Weak Memory":"苦手項目を復習",
    "Word Recall":"単語を思い出す",
    "Definition Recall":"意味を思い出す",
    "Translation Recall":"翻訳を思い出す",
    "Mixed Recall":"ミックス復習",
    "Sentence Recall":"文を完成させる",
    "Choose one correct answer from four options.":"4つの選択肢から正しい答えを1つ選びます。",
    "decide whether a statement is true or false.":"文が正しいか間違っているかを判断します。",
    "type the complete word, including the letters already shown in the prompt.":"問題文に表示されている文字も含めて、単語をすべて入力します。",
    "complete a sentence with the missing word.":"空欄に入る単語を選んで文を完成させます。",
    "Correct!":"正解！",
    "Not quite.":"もう少し！",
    "Great work. Your tile is secured.":"よくできました。タイルを確保しました。",
    "This tile is locked for the rest of the game.":"このタイルはゲーム終了までロックされます。",
    "Correct answer":"正解",
    "Explanation":"解説",
    "Take a moment to review your answer before continuing.":"続ける前に、回答を確認しましょう。",
    "MULTIPLE CHOICE":"選択問題",
    "TRUE OR FALSE":"正誤問題",
    "COMPLETE THE WORD":"単語を完成させる",
    "SENTENCE BLANK":"文の空欄",
    "Submit answer":"回答を送信",
    "Enter the complete word":"単語をすべて入力してください",
    "Type the complete word":"単語をすべて入力",
    "Enter the missing word":"空欄の単語を入力",
    "Abandon this game?":"ゲームを中断しますか？",
    "Your current board progress will be lost. This will not use a Games allowance.":"現在のボードの進捗は失われます。ゲームの利用回数は消費されません。",
    "Keep playing":"プレイを続ける",
    "Abandon game":"ゲームを中断",
    "Loading your Flashcards…":"フラッシュカードを読み込んでいます…",
    "Choose a recall mode and a 60- or 120-second challenge. Memory and answer windows adapt to your difficulty, with a consistent two-second transition between rounds.":"復習モードと60秒または120秒のチャレンジを選択します。記憶時間と回答時間は難易度に応じて変わり、ラウンド間の切り替え時間は常に2秒です。",
    "Weak Memory":"苦手な記憶項目",
    "Games completed":"完了したゲーム",
    "Cards reviewed":"確認したカード",
    "Recall accuracy":"想起正答率",
    "Loading weak-memory summary…":"苦手項目のサマリーを読み込んでいます…",
    "No completed sessions match these filters.":"選択した条件に一致する完了済みセッションはありません。",
    "Statistics are temporarily unavailable. Please try again later.":"統計を一時的に利用できません。しばらくしてからもう一度お試しください。",
    "Course":"コース",
    "Date":"期間",
    "All courses":"すべてのコース",
    "30 days":"30日間",
    "90 days":"90日間",
    "365 days":"365日間",
    "All time":"全期間",
    "English":"英語",
    "Simplified Chinese":"簡体字中国語",
    "Bahasa Melayu":"マレー語",
    "Favorite words":"お気に入りの単語",
    "Favourites":"お気に入り",
    "Learning Progress":"学習の進捗",
    "Achievements":"実績",
    "Daily History":"学習履歴",
    "Analytics":"分析",
    "Daily allowance":"毎日の利用回数",
    "All":"すべて",
    "In progress":"進行中",
    "Unlocked":"達成済み",
    "Locked":"未達成",
    "Loading course analytics…":"コースの分析を読み込んでいます…",
    "Loading today's learning history…":"今日の学習履歴を読み込んでいます…",
    "Achievement progress will appear after your records load.":"記録の読み込み後に実績の進捗が表示されます。",
    "Recall the word, meaning or pronunciation from the cue shown in each round.":"各ラウンドで表示される手がかりから、単語・意味・発音を思い出します。",
    "Identify the matching word from its meaning or description.":"意味や説明に合う単語を選びます。",
    "Recall the equivalent in your selected translation language.":"選択した翻訳言語で対応する表現を思い出します。",
    "Switch between word, meaning and sentence-based recall prompts.":"単語・意味・文を使った復習問題に取り組みます。",
    "Choose the correct word to complete the sentence in context.":"文脈に合う単語を選び、文を完成させます。",
    "English course":"英語コース",
    "Simplified Chinese course":"簡体字中国語コース",
    "Malay course":"マレー語コース",
    "Unknown course":"不明なコース",
    "No description is available for this card yet.":"このカードの説明はまだありません。",
    "Sign in to use Flashcards":"フラッシュカードを利用するにはサインインしてください",
    "Your learning progress is saved securely to your account.":"学習の進捗はアカウントに安全に保存されます。",
    "Saving your game":"ゲーム結果を保存しています",
    "Your results are being saved securely.":"結果を安全に保存しています。",
    "Choose your Flash Recall":"フラッシュカードの復習方法を選択",
    "Four ways to strengthen your memory.":"4つの方法で記憶を強化しましょう。",
    "Challenge duration":"チャレンジ時間",
    "Duration":"時間",
    "Recall the pronunciation":"発音を思い出す",
    "Identify the word from a Chinese description":"中国語の説明から単語を選ぶ",
    "Recall the direct equivalent in your selected language":"選択した言語で直接対応する表現を思い出す",
    "Recall the missing word from a sentence":"文中の空欄に入る単語を思い出す",
    "Recall the meaning of a word":"単語の意味を思い出す",
    "Identify the word from its meaning":"意味から単語を選ぶ",
    "Word, meaning and sentence prompts":"単語・意味・文の問題",
    "Complete a sentence with the right word":"適切な単語を入れて文を完成させる",
    "Daily games:":"本日のゲーム：",
    "used":"使用済み",
    "remaining":"残り",
    "Review weak memory":"苦手な項目を復習",
    "Revisit answers you missed in previous games.":"以前のゲームで間違えた回答をもう一度確認しましょう。",
    "Choose the correct Pinyin pronunciation":"正しいピンインの発音を選びましょう",
    "Which Chinese word matches this description?":"この説明に合う中国語の単語はどれですか？",
    "Choose the Chinese word or expression with the closest equivalent meaning":"最も近い意味を持つ中国語の単語または表現を選びましょう",
    "Choose the Chinese expression with this direct English equivalent":"この英語表現に直接対応する中国語表現を選びましょう",
    "Which Chinese word completes this sentence?":"この文を完成させる中国語の単語はどれですか？",
    "Choose the correct meaning":"正しい意味を選びましょう",
    "Which word matches this meaning?":"この意味に合う単語はどれですか？",
    "Which word completes the sentence?":"文を完成させる単語はどれですか？",
    "Get ready":"準備してください",
    "Pick your answers":"回答を選択",
    "Answer now":"今すぐ回答",
    "Memorise the card":"カードを覚えましょう",
    "Hidden answer":"答えを隠しています",
    "Round feedback":"ラウンドの結果",
    "Attempted":"回答済み",
    "Correct":"正解",
    "Incorrect":"不正解",
    "Leave Game":"ゲームを終了",
    "Next round":"次のラウンド",
    "All unique questions completed":"すべての問題に回答しました",
    "You have completed every unique question in this card set. Your results will appear when the challenge ends.":"このカードセットのすべての問題に回答しました。チャレンジ終了時に結果が表示されます。",
    "Time expired":"時間切れ",
    "Correct!":"正解！",
    "Not quite":"不正解",
    "Correct answer:":"正解：",
    "Time's Up!":"時間終了！",
    "Your results could not be saved":"結果を保存できませんでした",
    "Please retry saving this game.":"ゲーム結果の保存をもう一度お試しください。",
    "Retry saving":"保存を再試行",
    "Return to Games":"ゲームに戻る",
    "Your game results":"ゲーム結果",
    "Accuracy":"正答率",
    "Unanswered:":"未回答：",
    "Characters":"漢字",
    "Vocabulary":"語彙",
    "Useful expressions":"便利な表現",
    "All available words":"利用可能なすべての単語",
    "Common words":"よく使う単語",
    "Nouns":"名詞",
    "Verbs":"動詞",
    "Adjectives":"形容詞",
    "Adverbs":"副詞",
    "Everyday phrases":"日常表現",
    "Subject terms":"専門用語",
    "Multi-character vocabulary cards are not included in this recall mode yet. Choose All eligible cards, Characters or Useful expressions.":"この復習モードでは、複数文字の語彙カードはまだ利用できません。「利用可能なすべてのカード」「漢字」「便利な表現」から選択してください。",
    "Memory and answer windows become shorter after every round, including incorrect answers and timeouts.":"不正解や時間切れを含め、ラウンドごとに記憶時間と回答時間が短くなります。",
    "Difficulty":"難易度",
    "Card set":"カードセット",
    "Beginner starts with longer memory and answer windows. Intermediate and Advanced reduce the time more quickly.":"初級では記憶時間と回答時間が長く設定されます。中級と上級では時間がより速く短くなります。",
    "Begin":"開始",
    "Select an answer to review its meaning and example.":"回答を選ぶと、意味と例文を確認できます。",
    "Loading description…":"説明を読み込んでいます…",
    "This card description could not be loaded.":"このカードの説明を読み込めませんでした。",
    "Selected card description":"選択したカードの説明",
    "Description":"説明",
    "The selected card could not be found in its course dictionary.":"選択したカードはコースの辞書に見つかりませんでした。",
    "Word":"単語",
    "Definition":"定義",
    "Translation":"翻訳",
    "Expected answer":"想定される回答",
    "Type your answer":"回答を入力してください",
    "Check answer":"回答を確認",
    "Correct":"正解",
    "Not quite":"不正解",
    "Show answer":"答えを表示",
    "Try again":"もう一度",
    "Your answer":"あなたの回答",
    "Practice":"練習",
    "Question":"問題",
    "Save answer":"回答を保存",
    "Continue":"続ける",
    "Back to lessons":"レッスンに戻る",
    "Lesson complete":"レッスン完了",
    "Mark as complete":"完了にする",
    "Previous lesson":"前のレッスン",
    "Next lesson":"次のレッスン",
    "Open lesson":"レッスンを開く",
    "Saved words":"保存した単語",
    "All Categories":"すべてのカテゴリー",
    "Alphabet":"アルファベット順",
    "Topic":"トピック",
    "Saved Words":"保存した単語",
    "No lessons found":"レッスンが見つかりません。",
    "Loading lessons…":"レッスンを読み込んでいます…",
    "Daily Learning":"毎日の学習",
    "Daily Topic":"今日のトピック",
    "Daily Application":"今日の応用",
    "Daily Discovery":"今日の発見",
    "Revision":"復習"
  });
  function translateCopy(value) {
    const source=String(value??"");
    if(englishCopy[source])return englishCopy[source];
    let match=source.match(/^Preparing your (.+) session\. Please wait…$/);
    if(match)return match[1]+"のセッションを準備しています。しばらくお待ちください…";
    match=source.match(/^Daily Games: (\d+) \/ (\d+) · (\d+) remaining$/);
    if(match)return "本日のゲーム："+match[1]+" / "+match[2]+" · 残り"+match[3];
    match=source.match(/^Showing (\d+)–(\d+) of (\d+)$/);
    if(match)return match[3]+"件中"+match[1]+"–"+match[2]+"件を表示";
    match=source.match(/^Question (\d+) of (\d+)$/);
    if(match)return "全"+match[2]+"問中"+match[1]+"問目";
    return "";
  }
  const activeLanguage = () => String(window.SWIFT_ACTIVE_TRANSLATION || "en").toLowerCase();
  const t = (key, fallback = key, vars = {}) => {
    const language = activeLanguage();
    let value = messages[language]?.[key] || fallback;
    return String(value).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
  };
  const applyText = target => {
    if(!target)return 0;
    const language=activeLanguage(),isJapanese=language==="ja";
    let changed=0;
    const translateNode=node=>{
      if(node.nodeType!==3||node.parentElement?.closest?.("[data-i18n]")||!node.parentElement?.closest?.("[data-ui-surface]"))return;
      const original=node.__swiftUiDefaultText??node.nodeValue;
      if(node.__swiftUiDefaultText===undefined)node.__swiftUiDefaultText=original;
      const translated=isJapanese?translateCopy(original.trim()):"";
      const next=isJapanese&&translated?original.replace(original.trim(),translated):node.__swiftUiDefaultText;
      if(node.nodeValue!==next){node.nodeValue=next;changed++;}
    };
    if(target.nodeType===3)translateNode(target);
    else if(target.nodeType===1||target.nodeType===9){
      const walker=document.createTreeWalker(target,4);
      let node;while((node=walker.nextNode()))translateNode(node);
    }
    const elements=[];
    if(target.nodeType===1)elements.push(target);
    elements.push(...(target.querySelectorAll?.("*")||[]));
    for(const element of elements){
      if(!element.closest?.("[data-ui-surface]")||element.hasAttribute?.("data-i18n-aria-label")||element.hasAttribute?.("data-i18n-placeholder"))continue;
      for(const attribute of ["aria-label","title","placeholder"]){
        const property="__swiftUiDefault_"+attribute.replace(/-/g,"_");
        const original=element[property]??element.getAttribute(attribute);
        if(original===null||original===undefined)continue;
        if(element[property]===undefined)element[property]=original;
        const translated=isJapanese?translateCopy(original):"";
        const next=isJapanese&&translated?translated:element[property];
        if(element.getAttribute(attribute)!==next){element.setAttribute(attribute,next);changed++;}
      }
    }
    return changed;
  };
  function apply(root = document) {
    const language = activeLanguage();
    document.documentElement.lang = language === "ja" ? "ja" : "en";
    let count = 0;
    const selectNodes = selector => {
      const nodes = [];
      if (root.matches?.(selector)) nodes.push(root);
      nodes.push(...(root.querySelectorAll?.(selector) || []));
      return nodes;
    };
    selectNodes("[data-i18n]").forEach(node => {
      if (!Object.prototype.hasOwnProperty.call(node.dataset,"i18nDefault")) node.dataset.i18nDefault = node.textContent;
      const fallback = node.dataset.i18nDefault;
      const value = language === "ja" ? t(node.dataset.i18n, fallback) : fallback;
      if (node.textContent !== value) { node.textContent = value; count += 1; }
    });
    selectNodes("[data-i18n-placeholder]").forEach(node => {
      if (!Object.prototype.hasOwnProperty.call(node.dataset,"i18nPlaceholderDefault")) node.dataset.i18nPlaceholderDefault = node.getAttribute("placeholder") || "";
      const fallback = node.dataset.i18nPlaceholderDefault;
      const value = language === "ja" ? t(node.dataset.i18nPlaceholder, fallback) : fallback;
      if (node.getAttribute("placeholder") !== value) { node.setAttribute("placeholder", value); count += 1; }
    });
    selectNodes("[data-i18n-aria-label]").forEach(node => {
      if (!Object.prototype.hasOwnProperty.call(node.dataset,"i18nAriaLabelDefault")) node.dataset.i18nAriaLabelDefault = node.getAttribute("aria-label") || "";
      const fallback = node.dataset.i18nAriaLabelDefault;
      const value = language === "ja" ? t(node.dataset.i18nAriaLabel, fallback) : fallback;
      if (node.getAttribute("aria-label") !== value) { node.setAttribute("aria-label", value); count += 1; }
    });
    applyText(root);
    return count;
  }
  window.SwiftUILocalization = Object.freeze({ t, apply, applyText, translateCopy, get language(){ return activeLanguage(); }, supportedLanguages:Object.freeze(["ja"]) });
  window.addEventListener("swiftdictionary:translation-changed", () => apply());
  const observe = () => {
    apply();
    if (document.body && typeof MutationObserver !== "undefined") {
      const observer = new MutationObserver(records => {
        for (const record of records) {
          for (const node of record.addedNodes) if (node.nodeType === 1 || node.nodeType === 3) { apply(node.nodeType === 3 ? node.parentElement : node); applyText(node); }
        }
      });
      observer.observe(document.body,{childList:true,subtree:true});
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", observe, { once:true });
  else observe();
})();