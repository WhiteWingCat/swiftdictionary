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
    "Revision":"復習",
    "SwiftDictionary — Everyday English":"SwiftDictionary — 日常英語",
    "Preparing SwiftDictionary":"SwiftDictionaryを準備しています",
    "Checking your sign-in and loading your account…":"サインイン状態を確認し、アカウントを読み込んでいます…",
    "Loading content…":"コンテンツを読み込んでいます…",
    "Please wait while this section is prepared.":"このセクションを準備しています。しばらくお待ちください。",
    "Install SwiftDictionary on this device.":"このデバイスにSwiftDictionaryをインストールします。",
    "Choose profile icon":"プロフィールアイコンを選択",
    "WORD EXPLORER":"単語を探す",
    "Explore words, discover meanings and examples, and build your vocabulary.":"単語を調べ、意味や用例を確認して、語彙を増やしましょう。",
    "☷ Filters":"☷ 絞り込み",
    "Dictionary filters":"辞書の絞り込み",
    "No filters applied":"絞り込み条件はありません",
    "All topics":"すべてのトピック",
    "All categories":"すべてのカテゴリー",
    "Other / multiple uses":"その他・複数の用法",
    "Actions":"動作",
    "Expressions":"表現",
    "Communication":"コミュニケーション",
    "People":"人",
    "Objects":"物",
    "Nature":"自然",
    "Places":"場所",
    "Descriptions":"描写",
    "Pinyin A–Z":"ピンイン順",
    "Clear all":"すべてクリア",
    "Apply filters":"絞り込みを適用",
    "Explore words":"単語を調べる",
    "Loading dictionary…":"辞書を読み込んでいます…",
    "Build language skills through guided explanations, examples and short practice.":"解説、例文、短い練習を通して語学力を身につけましょう。",
    "Sign in to use Lessons":"レッスンを利用するにはサインインしてください",
    "Chinese Lessons are coming soon":"中国語レッスンは近日公開予定です",
    "DAILY PRACTICE":"毎日の練習",
    "Sign in to save daily activity progress across devices.":"毎日の学習進捗をデバイス間で保存するにはサインインしてください。",
    "COURSE LIBRARY":"コースライブラリ",
    "Permanent Lessons":"通常レッスン",
    "Daily lesson allowance":"1日のレッスン利用回数",
    "Sign in to view your daily lesson completions.":"毎日のレッスン完了状況を確認するにはサインインしてください。",
    "← Back to lessons":"← レッスン一覧に戻る",
    "KNOWLEDGE CHECK":"理解度チェック",
    "Test your understanding with mixed-topic questions. There is no timer and no pass or fail.":"複数のトピックから出題される問題で理解度を確認しましょう。制限時間や合否判定はありません。",
    "Quiz is unavailable for this learning language":"この学習言語ではクイズを利用できません",
    "Sign in to take a Quiz":"クイズを受けるにはサインインしてください",
    "SESSION IN PROGRESS":"進行中のセッション",
    "Continue your Quiz":"クイズを続ける",
    "Your saved answers are ready when you are.":"保存した回答はいつでも再開できます。",
    "Continue Quiz":"クイズを再開",
    "Each session contains a fixed set of mixed-topic questions.":"各セッションには複数のトピックから選ばれた一定数の問題が含まれます。",
    "Daily Quiz allowance":"1日のクイズ利用回数",
    "Allowance resets at midnight in your configured timezone.":"利用回数は設定したタイムゾーンの午前0時にリセットされます。",
    "Quiz history":"クイズ履歴",
    "Your completed sessions and scores.":"完了したセッションとスコアを表示します。",
    "Loading history…":"履歴を読み込んでいます…",
    "← Quiz overview":"← クイズ概要に戻る",
    "0 answered":"未回答",
    "Your answers are saved as you go. You can change them until you submit.":"回答は随時保存され、送信するまでは変更できます。",
    "Abandon Quiz":"クイズを中断",
    "Submit Quiz":"クイズを送信",
    "Back to Quiz":"クイズに戻る",
    "Chinese Flashcards are coming soon":"中国語フラッシュカードは近日公開予定です",
    "YOUR LEARNING SPACE":"あなたの学習スペース",
    "Your Dashboard":"ダッシュボード",
    "Your learning progress and account overview.":"学習の進捗とアカウントの概要を確認できます。",
    "Sign in to view your Dashboard":"ダッシュボードを表示するにはサインインしてください",
    "Your dashboard and learning progress are available after signing in.":"サインインすると、ダッシュボードと学習の進捗を確認できます。",
    "Words you have saved from the Dictionary, organised by learning course.":"辞書から保存した単語を、学習コースごとに表示します。",
    "YOUR LEARNING JOURNEY":"あなたの学習の歩み",
    "Loading learning progress…":"学習の進捗を読み込んでいます…",
    "Daily allowances will appear here.":"毎日の利用回数がここに表示されます。",
    "MILESTONES & MASTERY":"目標と習熟度",
    "Every milestone is measured against completed learning records, not starts or abandoned sessions.":"各目標は、開始回数や途中終了したセッションではなく、完了した学習記録に基づいて判定されます。",
    "YOUR ACTIVITY":"あなたのアクティビティ",
    "Your completed learning sessions, grouped by activity.":"完了した学習セッションを、アクティビティ別にまとめて表示します。",
    "COURSE PERFORMANCE":"コース別の成績",
    "Lessons & Quiz analytics":"レッスンとクイズの分析",
    "RECALL PERFORMANCE":"想起の成績",
    "Flashcards Insights":"フラッシュカードの分析",
    "Review recent recall accuracy and the areas that need another pass.":"最近の想起正答率と、もう一度練習したい分野を確認できます。",
    "Loading Flashcards performance…":"フラッシュカードの成績を読み込んでいます…",
    "PERSONALISED REVIEW":"個別復習",
    "Statistics are based on your recent completed Flashcard games.":"統計は最近完了したフラッシュカードゲームに基づいています。",
    "TILE CHALLENGE PERFORMANCE":"タイルチャレンジの成績",
    "EducationTile Insights":"EducationTileの分析",
    "Track successful rounds, accuracy and outcomes across your completed challenges.":"完了したチャレンジの成功ラウンド数、正答率、結果を確認できます。",
    "Successful rounds":"成功したラウンド",
    "Mistakes made":"間違えた回数",
    "Answer accuracy":"解答正答率",
    "Win rate":"勝率",
    "Loading EducationTile performance…":"EducationTileの成績を読み込んでいます…",
    "Recent course pairs":"最近使用したコースの組み合わせ",
    "EducationTile course-pair statistics will appear here.":"EducationTileのコース組み合わせ統計がここに表示されます。",
    "Statistics are based on your latest completed EducationTile games.":"統計は最近完了したEducationTileゲームに基づいています。",
    "LEARNING SIGNALS":"学習の記録",
    "Practice Insights":"練習の分析",
    "See how your recent practice is progressing and revisit Quiz questions you missed.":"最近の練習の進み具合を確認し、間違えたクイズ問題をもう一度復習できます。",
    "Recent practice accuracy":"最近の練習正答率",
    "Recent practice summaries":"最近の練習サマリー",
    "Retry attempts":"再挑戦の回数",
    "Recent practice sessions":"最近の練習セッション",
    "First-attempt accuracy across your 10 latest scored activities":"採点済みアクティビティ最新10件の初回正答率",
    "Correct first attempts":"初回正解",
    "Missed first attempts":"初回不正解",
    "TARGETED PRACTICE":"重点練習",
    "Quiz answers to revisit":"復習が必要なクイズの回答",
    "Review missed questions and return to the lesson behind them.":"間違えた問題を復習し、関連するレッスンに戻りましょう。",
    "Complete a Quiz to see missed questions and their related lessons.":"クイズを完了すると、間違えた問題と関連レッスンがここに表示されます。",
    "DAILY HISTORY":"学習履歴",
    "Activity review":"アクティビティの復習",
    "ACCOUNT SETTINGS":"アカウント設定",
    "Manage your account details, learning preferences, privacy and data.":"アカウント情報、学習設定、プライバシー、データを管理します。",
    "Account preferences":"アカウント設定",
    "Display name":"表示名",
    "Learning language":"学習言語",
    "Translation language":"翻訳言語",
    "Timezone (IANA)":"タイムゾーン（IANA）",
    "Save preferences":"設定を保存",
    "My daily activities":"毎日のアクティビティ",
    "Delete Account":"アカウントを削除",
    "Learning history":"学習履歴",
    "Delete learning history":"学習履歴を削除",
    "ABOUT THE PROJECT":"プロジェクトについて",
    "About SwiftDictionary":"SwiftDictionaryについて",
    "I understand and continue":"理解して続行",
    "Install SwiftDictionary on Windows":"WindowsにSwiftDictionaryをインストール",
    "More tools": "その他のツール",
    "Install page as app":"アプリとしてページをインストール",
    "Confirm the installation.":"インストールを確認します。",
    "Manage or uninstall":"管理またはアンインストール",
    "Uninstall SwiftDictionary":"SwiftDictionaryをアンインストール"
    ,"Terms & Conditions":"利用規約"
    ,"← Back to SwiftDictionary":"← SwiftDictionaryに戻る"
    ,"The Terms & Conditions for SwiftDictionary are not yet published.":"SwiftDictionaryの利用規約は、まだ公開されていません。"
    ,"Publication deferred":"公開を延期しています"
    ,"This page is a publication placeholder, not a contract or a binding set of Terms. No acceptance of Terms is being requested or recorded. A complete version is deferred while the service operator, contact details and data-handling disclosures are confirmed. This page does not claim that legal or privacy review has been completed or that SwiftDictionary is legally approved.":"このページは公開準備中であることを示す案内であり、契約または拘束力のある利用規約ではありません。利用規約への同意を求めたり、同意を記録したりすることはありません。サービス運営者、連絡先、データの取扱いに関する開示内容を確認するまで、完全版の公開を延期しています。このページは、法務・プライバシー審査が完了したことや、SwiftDictionaryが法的な承認を受けたことを示すものではありません。"
    ,"Not yet published — publication deferred":"未公開 — 公開延期中"
    ,"SwiftDictionary · English and Simplified Chinese vocabulary ·":"SwiftDictionary · 英語・簡体字中国語の語彙学習 ·"
    ,"Feedback & suggestions":"フィードバック・ご提案"
    ,"Dictionary Data Sources":"辞書データの出典"
    ,"Dictionary Data Sources — SwiftDictionary":"辞書データの出典 — SwiftDictionary"
    ,"This page identifies third-party data used to support the Chinese single-character dictionary. Individual records may combine source reference data with SwiftDictionary-authored categories, examples, explanations and learning notes. The page is an attribution notice, not a legal compliance certification.":"このページでは、中国語の単漢字辞書を支えるために使用した第三者データを示します。各項目には、出典の参照データと、SwiftDictionaryが作成した分類、例文、説明、学習メモが組み合わされている場合があります。このページは出典表示であり、法令遵守を認証するものではありません。"
    ,"CC-CEDICT Chinese–English dictionary":"CC-CEDICT中国語–英語辞書"
    ,"Selected single-character entries and adapted English glosses are based on CC-CEDICT, a community-maintained Chinese–English dictionary originally made available through MDBG. SwiftDictionary has selected, curated and modified entries and adapted some glosses into concise Simplified Chinese explanations. This content is not endorsed by CC-CEDICT or MDBG.":"一部の単漢字項目と英語語義の調整版は、MDBGを通じて公開されたコミュニティ管理の中国語–英語辞書CC-CEDICTに基づいています。SwiftDictionaryは項目を選定・編集し、一部の語義を簡潔な簡体字中国語の説明に調整しています。このコンテンツはCC-CEDICTまたはMDBGによる推奨・承認を受けたものではありません。"
    ,"U3.5 Chinese expansion:":"U3.5 中国語拡張："
    ,"129 additional single-character records now use the same pinned CC-CEDICT and Unihan references. SwiftDictionary-authored Common Contexts, Related Words, Chinese explanations and Malaysian Malay translations are AI-assisted and owner-approved for community review; they have not been independently verified by native-language reviewers and may contain errors. Feedback is welcome.":"追加された129件の単漢字項目にも、同じ固定版のCC-CEDICTおよびUnihan参照データを使用しています。SwiftDictionaryが作成した共通文脈、関連語、中国語の説明、マレーシア標準マレー語訳はAIの支援を受け、コミュニティでの確認用として運営者が承認した草案です。母語話者による独立した検証は行われておらず、誤りが含まれる可能性があります。フィードバックを歓迎します。"
    ,"Legacy catalogue provenance:":"既存カタログの出典確認："
    ,"all 206 original base records were matched to the pinned CC-CEDICT snapshot by single-character headword and pinyin/tone, normalizing ü/u: and neutral-tone readings. The 519 earlier expansion records retain their source IDs. This is a source-provenance cross-check, not a human review of every gloss. All 854 character records are owner-approved for live community review; this does not claim independent native-speaker verification.":"元の基礎項目206件は、単漢字の見出しとピンイン・声調を照合し、ü/u:および軽声の表記を正規化したうえで、固定版CC-CEDICTのスナップショットと対応付けました。以前に追加した519件は元の出典IDを保持しています。これは出典の追跡確認であり、すべての語義を人が審査したという意味ではありません。854件すべての漢字項目は、コミュニティでの確認用として運営者が承認していますが、母語話者による独立検証を意味するものではありません。"
    ,"SwiftDictionary contributions":"SwiftDictionaryによる追加内容"
    ,"Category assignments, learning examples, mnemonic breakdown notes and lesson curriculum are authored or curated separately by SwiftDictionary. Breakdown notes are learning associations, not claims of historical character etymology. CC-CEDICT-derived gloss adaptations retain the CC BY-SA 4.0 provenance described above.":"分類、学習用例文、記憶補助のための字形メモ、レッスン教材はSwiftDictionaryが別途作成または編集しています。字形メモは学習上の関連付けであり、漢字の歴史的な語源を断定するものではありません。CC-CEDICT由来の語義調整版には、上記のCC BY-SA 4.0の出典表示が適用されます。"
    ,"Help us improve":"改善にご協力ください"
    ,"Found a typo, a pronunciation issue, a confusing definition, or an idea for a new feature? Tell us about it.":"誤字、発音の問題、分かりにくい定義、新機能のアイデアなどがあればお知らせください。"
    ,"SwiftDictionary is a static website, so this form prepares a GitHub feedback issue rather than sending data to a private server. Submitting the issue requires a GitHub account. You can also copy your feedback and share it another way.":"SwiftDictionaryは静的ウェブサイトのため、このフォームは非公開サーバーへデータを送信せず、GitHubのフィードバック課題を作成する準備をします。課題の送信にはGitHubアカウントが必要です。フィードバックをコピーして、別の方法で共有することもできます。"
    ,"Feedback type":"フィードバックの種類"
    ,"Suggestion":"提案"
    ,"Incorrect definition":"定義の誤り"
    ,"Pronunciation correction":"発音の修正"
    ,"Conversation/example correction":"会話・例文の修正"
    ,"Bug or technical issue":"不具合・技術的な問題"
    ,"Other":"その他"
    ,"Word or page (optional)":"単語またはページ（任意）"
    ,"Your feedback":"フィードバック内容"
    ,"Continue to GitHub":"GitHubに進む"
    ,"Copy feedback":"フィードバックをコピー"
    ,"Please avoid including passwords or other sensitive personal information.":"パスワードやその他の機密性の高い個人情報は入力しないでください。"
    ,"Premium Plan | SwiftDictionary":"プレミアムプラン | SwiftDictionary"
    ,"Back to Dictionary":"辞書に戻る"
    ,"Your learning, your pace":"自分のペースで学ぶ"
    ,"Free vs Premium":"無料プランとプレミアムプラン"
    ,"SwiftDictionary keeps dictionary lookup open to everyone. The Premium plan is designed to offer more room for daily learning and organising saved vocabulary.":"SwiftDictionaryの辞書検索は、すべての利用者に無料で開放されています。プレミアムプランでは、毎日の学習量を増やし、保存した語彙を整理するための上限を広げる予定です。"
    ,"Premium is not currently available to purchase.":"プレミアムプランは現在購入できません。"
    ,"This page is an informational comparison of configured learning allowances and active plan-based folder limits. Paddle sandbox integration is being prepared; no public checkout or purchase is available.":"このページは、設定済みの学習回数とプラン別フォルダー上限を比較する案内です。Paddleのサンドボックス連携を準備中であり、一般向けの決済や購入機能は利用できません。"
    ,"Your account plan":"アカウントのプラン"
    ,"Checking your account plan…":"アカウントのプランを確認しています…"
    ,"Your plan status is read from your SwiftDictionary account.":"プランの状態はSwiftDictionaryアカウントから取得します。"
    ,"Return to SwiftDictionary to sign in":"SwiftDictionaryに戻ってサインイン"
    ,"Open sandbox checkout":"サンドボックス決済を開く"
    ,"Manage subscription":"サブスクリプションを管理"
    ,"Plan comparison":"プランの比較"
    ,"All daily allowances reset at midnight Asia/Kuala_Lumpur time. Learning allowances are shared across English, Simplified Chinese and Malaysian Standard Malay courses.":"すべての毎日利用回数はAsia/Kuala_Lumpur時間の午前0時にリセットされます。学習回数は英語、簡体字中国語、マレーシア標準マレー語の各コースで共有されます。"
    ,"Feature":"機能"
    ,"Free":"無料"
    ,"Premium":"プレミアム"
    ,"Dictionary word-grid search":"辞書の単語グリッド検索"
    ,"Search English words, Chinese characters and Malay words":"英単語、中国語の漢字、マレー語の単語を検索"
    ,"✓ Unlimited":"✓ 無制限"
    ,"Always free, with no daily search cap.":"常に無料で、1日の検索回数に上限はありません。"
    ,"The same unrestricted dictionary access.":"同じく制限なく辞書を利用できます。"
    ,"Daily Learning Capacity":"毎日の学習回数"
    ,"Daily Topic, Daily Application, Daily Discovery and Daily Revision":"デイリートピック、デイリー応用、デイリー発見、デイリー復習"
    ,"1 completion per category / day":"各カテゴリにつき1日1回完了"
    ,"Up to one Daily Topic, one Daily Application, one Daily Discovery and one Daily Revision completion each day.":"毎日、デイリートピック、デイリー応用、デイリー発見、デイリー復習を各1回まで完了できます。"
    ,"3 completions per category / day":"各カテゴリにつき1日3回完了"
    ,"Up to three completions in each of the four Daily Learning categories each day.":"毎日、4つのデイリー学習カテゴリをそれぞれ最大3回まで完了できます。"
    ,"Permanent Lessons Daily Allowance":"通常レッスンの1日利用回数"
    ,"New permanent lesson starts":"新しい通常レッスンの開始"
    ,"5 per local day":"現地時間の1日につき5回"
    ,"Five new permanent lesson starts each day.":"毎日、新しい通常レッスンを5回開始できます。"
    ,"15 per local day":"現地時間の1日につき15回"
    ,"Fifteen new permanent lesson starts each day.":"毎日、新しい通常レッスンを15回開始できます。"
    ,"Quiz Daily Allowance":"クイズの1日利用回数"
    ,"New Quiz sessions":"新しいクイズセッション"
    ,"1 per local day":"現地時間の1日につき1回"
    ,"One new Quiz session each day.":"毎日、新しいクイズセッションを1回開始できます。"
    ,"3 per local day":"現地時間の1日につき3回"
    ,"Three new Quiz sessions each day.":"毎日、新しいクイズセッションを3回開始できます。"
    ,"Games Daily Allowance":"ゲームの1日利用回数"
    ,"New Games sessions (Flashcards and EducationTile)":"新しいゲームセッション（フラッシュカードとEducationTile）"
    ,"Three new Games sessions each day, shared by Flashcards and EducationTile.":"フラッシュカードとEducationTileで共有される新しいゲームセッションを毎日3回開始できます。"
    ,"Ten new Games sessions each day, shared by Flashcards and EducationTile.":"フラッシュカードとEducationTileで共有される新しいゲームセッションを毎日10回開始できます。"
    ,"Collections folder capacity":"コレクションのフォルダー数"
    ,"Organise saved English, Chinese and Malay words":"保存した英語・中国語・マレー語の単語を整理"
    ,"Active folder limit":"有効なフォルダーの上限"
    ,"Up to 16 folders":"最大16フォルダー"
    ,"Folder capacity for Free accounts across saved vocabulary in all supported courses.":"無料アカウントで、対応するすべてのコースの保存語彙を整理できるフォルダー数です。"
    ,"Up to 40 folders":"最大40フォルダー"
    ,"Folder capacity for Premium accounts across saved vocabulary in all supported courses.":"プレミアムアカウントで、対応するすべてのコースの保存語彙を整理できるフォルダー数です。"
    ,"How Daily Learning allowances work":"デイリー学習の利用回数について"
    ,"Each of the four categories has its own daily allowance, shared across English, Simplified Chinese and Malaysian Standard Malay. Completing an activity successfully uses one allowance. Starting, resuming or abandoning an activity does not use a completion allowance.":"4つのカテゴリにはそれぞれ独立した1日の利用回数があり、英語、簡体字中国語、マレーシア標準マレー語の各コースで共有されます。アクティビティを正常に完了すると利用回数を1回消費します。開始、再開、中断では完了回数を消費しません。"
    ,"Permanent lesson flexibility":"通常レッスンの柔軟な利用"
    ,"The lesson allowance applies to starting a new permanent lesson. Resuming an unfinished lesson and reopening a completed lesson for review remain free and do not consume another start.":"レッスンの利用回数は、新しい通常レッスンを開始するときに適用されます。未完了レッスンの再開や、完了済みレッスンの復習には追加の開始回数を消費しません。"
    ,"Local-time reset":"現地時間でのリセット"
    ,"Daily limits reset at midnight in the timezone selected in the learner’s preferences. Changing between English, Simplified Chinese and Malaysian Standard Malay does not create a second allowance.":"毎日の上限は、学習者の設定で選択したタイムゾーンの午前0時にリセットされます。英語、簡体字中国語、マレーシア標準マレー語を切り替えても、別の利用回数は付与されません。"
    ,"Collections folder limits":"コレクションのフォルダー上限"
    ,"Folder creation is limited to 16 for Free accounts and 40 for Premium accounts. Existing folders are preserved if an account plan changes; folders are never automatically deleted.":"フォルダーの作成上限は、無料アカウントで16、プレミアムアカウントで40です。アカウントのプランが変更されても既存のフォルダーは保持され、自動削除されることはありません。"
    ,"SwiftDictionary is an independent vocabulary-learning project. Premium is not currently available to purchase. Folder limits follow the plan assigned to the account. Flashcards and EducationTile share one Games allowance.":"SwiftDictionaryは独立した語彙学習プロジェクトです。プレミアムプランは現在購入できません。フォルダー上限はアカウントに割り当てられたプランに従います。フラッシュカードとEducationTileは、1つのゲーム利用回数を共有します。"
    ,"You're offline — SwiftDictionary":"オフラインです — SwiftDictionary"
    ,"You're currently offline":"現在オフラインです"
    ,"SwiftDictionary needs an internet connection for Dictionary content, sign-in, cloud-synced saved words and learning activities. Your account data and learning progress have not been copied into an offline cache.":"辞書コンテンツ、サインイン、クラウド同期された保存単語、学習アクティビティを利用するにはインターネット接続が必要です。アカウントデータや学習進捗はオフラインキャッシュにコピーされていません。"
    ,"Reconnect to the internet, then try again.":"インターネットに再接続してから、もう一度お試しください。"
    ,"Try again":"再試行"

    ,"e.g. yet, or search page":"例：yet、または検索ページ"
    ,"Describe the issue or suggestion as clearly as you can...":"問題や提案の内容を、できるだけ分かりやすく具体的に説明してください…"
    ,"Page navigation":"ページ内の移動"
    ,"Free and Premium plan comparison":"無料プランとプレミアムプランの比較"
    ,"Allowance details":"利用回数の詳細"

    ,"Terms & Conditions — SwiftDictionary":"利用規約 — SwiftDictionary"
    ,"Dictionary Data Sources — SwiftDictionary":"辞書データの出典 — SwiftDictionary"
    ,"Feedback · SwiftDictionary":"フィードバック · SwiftDictionary"
    ,"Premium Plan | SwiftDictionary":"プレミアムプラン | SwiftDictionary"
    ,"You're offline — SwiftDictionary":"オフラインです — SwiftDictionary"
    ,"SwiftDictionary — Everyday English":"SwiftDictionary — 毎日の英語"


    ,"Pinyin:":"ピンイン："
    ,"Course:":"コース："
    ,"Translation:":"翻訳："
    ,"EDUCATIONTILE":"EDUCATIONTILE"
    ,"STAGING PREVIEW · PENDING HUMAN REVIEW":"ステージングプレビュー · 人による確認待ち"
    ,"Not available for this language pair":"この言語の組み合わせでは利用できません"
    ,"Sign in to play Games":"ゲームをプレイするにはサインインしてください"
    ,"Date unavailable":"日付を取得できません"
    ,"Round breakdown":"ラウンドの内訳"
    ,"Success rate":"成功率"
    ,"Mistakes":"ミス"
    ,"Time played":"プレイ時間"
    ,"EDUCATIONTILE REVIEW":"EDUCATIONTILEの振り返り"
    ,"EDUCATIONTILE · SESSION SUMMARY":"EDUCATIONTILE · セッション結果"
    ,"Brilliant work!":"素晴らしい出来です！"
    ,"Keep learning!":"学習を続けましょう！"
    ,"You cleared the board. Every successful round brought you closer to victory.":"ボードをクリアしました。正解を重ねるたびに勝利へ近づきました。"
    ,"Five mistakes ended this round. Your progress is still worth celebrating.":"5回のミスでこのゲームは終了しました。それでも、ここまでの努力は立派な成果です。"
    ,"Victory":"勝利"
    ,"Defeat":"敗北"
    ,"Return to Games":"ゲームに戻る"
    ,"Flashcards are not available for this course yet.":"このコースではフラッシュカードをまだ利用できません。"
    ,"The approved question pool ran out. This session ended without a win/loss or allowance charge.":"承認済みの問題がなくなったため、セッションを終了しました。勝敗は記録されず、利用回数も消費されません。"
    ,"Choose an answer first.":"先に回答を選択してください。"
    ,"Choose True or False first.":"先に「正しい」または「誤り」を選択してください。"
    ,"You can continue in a moment…":"まもなく続行できます…"
    ,"Preview question ID:":"プレビュー問題ID："
    ,"Enter the entire word, including the letters already shown in the question.":"問題にすでに表示されている文字も含めて、単語全体を入力してください。"
    ,"True":"正しい"
    ,"False":"誤り"
    ,"Answer:":"解答："
    ,"Incorrect":"不正解"
    ,"Round":"ラウンド"
    ,"EducationTile board":"EducationTileのボード"
    ,"Return to Games":"ゲームに戻る"
    ,"Flashcards are not available for this course yet.":"このコースではフラッシュカードをまだ利用できません。"
    ,"This game is not available for this language pair yet.":"この言語の組み合わせでは、このゲームをまだ利用できません。"
    ,"The current question pool is not ready for this difficulty.":"現在の問題バンクは、この難易度に対応していません。"
    ,"Your game could not be loaded. Please try again.":"ゲームを読み込めませんでした。もう一度お試しください。"
    ,"The game could not be started. Please try again.":"ゲームを開始できませんでした。もう一度お試しください。"


    ,"Choose one of the recall modes available for your learning course, select a card range and difficulty, then start a 60- or 120-second challenge.":"学習コースで利用できる想起モードを選び、カードの範囲と難易度を設定して、60秒または120秒のチャレンジを開始します。"
    ,"Word Recall:":"単語の想起："
    ,"recall the word, meaning or pronunciation from the cue shown.":"表示された手がかりから、単語・意味・発音を思い出します。"
    ,"Definition Recall:":"意味の想起："
    ,"identify the matching word from its meaning or description.":"意味や説明に合う単語を選びます。"
    ,"Translation Recall:":"翻訳の想起："
    ,"recall the equivalent in your selected translation language.":"選択した翻訳言語で対応する表現を思い出します。"
    ,"Sentence Recall:":"文の想起："
    ,"choose the correct word to complete a sentence.":"正しい単語を選んで文を完成させます。"
    ,"Mixed Recall:":"ミックス復習："
    ,"practise a mixture of recall prompts where supported by your course.":"コースで対応している複数の形式を組み合わせて復習します。"
    ,"Available modes:":"利用できるモード："
    ,"The selected learning course determines which recall modes are available. The setup prompt only shows modes supported by that course. English, Simplified Chinese and Malaysian Standard Malay have their own card banks and supported modes.":"選択した学習コースによって、利用できる想起モードが決まります。設定画面には、そのコースが対応するモードだけが表示されます。英語、簡体字中国語、マレーシア標準マレー語には、それぞれ専用のカードバンクと対応モードがあります。"
    ,"Malay support:":"マレー語のサポート："
    ,"Malaysian Standard Malay has its own card bank and supported recall modes. Where a selected translation pair has Malay meanings or examples, the relevant modes can use them; translation-dependent modes exclude cards without the selected translation.":"マレーシア標準マレー語には、専用のカードバンクと対応する想起モードがあります。選択した翻訳言語の組み合わせにマレー語の意味や例文がある場合、該当するモードで利用できます。翻訳が必要なモードでは、選択した翻訳がないカードは除外されます。"
    ,"Timers and difficulty:":"タイマーと難易度："
    ,"The memory and answer windows depend on the selected mode and difficulty. Both windows shorten by 0.2 seconds after every round until they reach their mode-specific minimums. Select":"記憶時間と回答時間は、選択したモードと難易度によって変わります。各ラウンドの後に両方の時間が0.2秒ずつ短くなり、モードごとの最短時間に達するとそれ以上短くなりません。"
    ,"to skip the remaining memory time, or":"残りの記憶時間をスキップするには、"
    ,"to start another round after answering. The overall challenge lasts 60 or 120 seconds; when that timer ends, your results are saved and shown.":"を選択すると、回答後に次のラウンドを開始できます。チャレンジ全体の制限時間は60秒または120秒です。時間が終了すると、結果が保存され表示されます。"
    ,"Choose your cards:":"カードを選択："
    ,"The setup prompt lets you choose a card range, such as all eligible cards, common words, parts of speech, everyday phrases or subject terms. A card is not repeated within the same challenge.":"設定画面では、利用可能なすべてのカード、よく使う単語、品詞、日常表現、専門用語など、カードの範囲を選択できます。同じチャレンジ中に同じカードが繰り返し出題されることはありません。"
    ,"Weak Memory:":"苦手な記憶項目："
    ,"Incorrect and unanswered questions are saved for review. Open Weak Memory from the Flashcards home screen to revisit them; reviewing does not start a game.":"不正解または未回答の問題は復習用に保存されます。フラッシュカードのホーム画面から「苦手な記憶項目」を開くと、もう一度確認できます。復習によってゲームが開始されることはありません。"
    ,"Translation language:":"翻訳言語："
    ,"Depending on the recall mode, your translation preference changes the language of support cues, meanings or answer choices. Modes that require translation data exclude cards that do not have the selected language available. The course and translation pair is fixed when a game starts, so a later preference change applies to your next game. Choosing the same course and translation language is valid too.":"想起モードに応じて、翻訳言語の設定が補助的な手がかり、意味、または選択肢の言語に反映されます。翻訳データが必要なモードでは、選択した言語が用意されていないカードは除外されます。ゲーム開始時にコースと言語の組み合わせが固定されるため、その後に設定を変更した場合は次のゲームから適用されます。学習コースと言語を同じにする設定も利用できます。"
    ,"Daily Games allowance:":"1日のゲーム利用回数："
    ,"Flashcards and EducationTile share the daily Games allowance. Only completed games count toward it.":"フラッシュカードとEducationTileは、1日のゲーム利用回数を共有します。完了したゲームのみが利用回数に数えられます。"
    ,"Choose a difficulty, then reveal tiles on the 3 × 3 board. Each tile opens one vocabulary question.":"難易度を選び、3×3のボードでタイルをめくります。各タイルから語彙の問題が1問出題されます。"
    ,"Q:":"Q："
    ,"choose one correct answer from four options.":"4つの選択肢から正しい答えを1つ選びます。"
    ,"T:":"T："
    ,"decide whether a statement is true or false.":"文が正しいか間違っているかを判断します。"
    ,"L:":"L："
    ,"type the complete word, including the letters already shown in the prompt.":"問題文に表示されている文字も含めて、単語をすべて入力します。"
    ,"B:":"B："
    ,"complete a sentence with the missing word.":"空欄に入る単語を選んで文を完成させます。"
    ,"R:":"R："
    ,"opens a random question type.":"ランダムな問題形式を開きます。"
    ,"Correct answers secure and replace a tile. Incorrect answers lock the tile. Five mistakes end the game. Beginner, Intermediate and Advanced require 10, 15 and 20 successful rounds; Endless continues up to 100. There is no timer.":"正解するとタイルを確保し、新しいタイルに置き換えます。不正解の場合、そのタイルはロックされます。5回間違えるとゲーム終了です。初級・中級・上級では、それぞれ10・15・20ラウンドの成功が必要です。エンドレスでは最大100ラウンドまで続けられます。制限時間はありません。"
    ,"Courses and translations:":"コースと言語："
    ,"EducationTile supports English, Simplified Chinese and Malaysian Standard Malay. The learning course selects the question bank; the translation language controls available support text. Malay includes native Malay questions with English and Chinese support sets where available. The same-language pair is valid when that question set is available.":"EducationTileは英語、簡体字中国語、マレーシア標準マレー語に対応しています。学習コースによって問題バンクが選ばれ、翻訳言語によって利用できる補助テキストが決まります。マレー語では、利用可能な場合、英語と中国語の補助情報を備えたマレー語の問題が出題されます。問題セットが用意されていれば、学習コースと言語を同じにすることもできます。"
    ,"Choose a difficulty, then reveal tiles on the 3 × 3 board. Each tile opens one vocabulary question.":"難易度を選び、3×3のボードでタイルをめくります。各タイルから語彙の問題が1問出題されます。"
    ,"SELECTED CHALLENGE":"選択したチャレンジ"
    ,"Not available for this language pair":"この言語の組み合わせでは利用できません"
    ,"← Return to Games":"← ゲームに戻る"
    ,"← Games":"← ゲーム"
    ,"Answer now":"今すぐ回答"
    ,"Next":"次へ"
    ,"Resume EducationTile":"EducationTileを再開"
    ,"Play Preview":"プレビューをプレイ"
    ,"Play EducationTile":"EducationTileをプレイ"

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
    match=source.match(/^Round (\d+) · (Correct|Incorrect)$/);
    if(match)return "第"+match[1]+"ラウンド · "+(match[2]==="Correct"?"正解":"不正解");
    match=source.match(/^(\d+) \/ (\d+) rounds · (\d+) \/ 5 mistakes$/);
    if(match)return "ラウンド "+match[1]+" / "+match[2]+" · ミス "+match[3]+" / 5";
    match=source.match(/^(\d+) rounds · (\d+) mistakes$/);
    if(match)return match[1]+"ラウンド · "+match[2]+"回のミス";
    match=source.match(/^(\d+) rounds$/);
    if(match)return match[1]+"ラウンド";
    match=source.match(/^(\d+) mistakes$/);
    if(match)return match[1]+"回のミス";
    match=source.match(/^Course: (.+) · Translation: (.+) · (.+) · (\d+) rounds · (.+)$/);
    if(match)return "コース："+match[1]+" · 翻訳："+match[2]+" · "+match[3]+" · "+match[4]+"ラウンド · "+match[5];
    match=source.match(/^Tile (\d+), ([A-Z]), (.+)$/);
    if(match){const stateLabel=({correct:"正解",incorrect:"不正解",locked:"ロック中",revealed:"表示中"})[match[3].toLowerCase()]||match[3];return "タイル "+match[1]+"、"+match[2]+"、"+stateLabel;}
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
    if(document.__swiftUiDefaultTitle===undefined)document.__swiftUiDefaultTitle=document.title||"";
    const nextTitle=language==="ja"?translateCopy(document.__swiftUiDefaultTitle):document.__swiftUiDefaultTitle;
    if(nextTitle&&document.title!==nextTitle)document.title=nextTitle;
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