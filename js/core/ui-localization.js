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
      "dashboard.flashcardStatus":"統計は最近完了したフラッシュカードゲームに基づいています。"
    })
  });
  const activeLanguage = () => String(window.SWIFT_ACTIVE_TRANSLATION || "en").toLowerCase();
  const t = (key, fallback = key, vars = {}) => {
    const language = activeLanguage();
    let value = messages[language]?.[key] || fallback;
    return String(value).replace(/\{(\w+)\}/g, (_, name) => vars[name] ?? "");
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
    return count;
  }
  window.SwiftUILocalization = Object.freeze({ t, apply, get language(){ return activeLanguage(); }, supportedLanguages:Object.freeze(["ja"]) });
  window.addEventListener("swiftdictionary:translation-changed", () => apply());
  const observe = () => {
    apply();
    if (document.body && typeof MutationObserver !== "undefined") {
      const observer = new MutationObserver(records => {
        for (const record of records) {
          for (const node of record.addedNodes) if (node.nodeType === 1) apply(node);
        }
      });
      observer.observe(document.body,{childList:true,subtree:true});
    }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", observe, { once:true });
  else observe();
})();