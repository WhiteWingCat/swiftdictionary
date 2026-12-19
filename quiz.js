/* SwiftDictionary U3.2 — Quiz runtime loaded only when the Quiz route or a review action is requested.
   Shared shell state and helpers (quizPageState, quizHomeRequestId, quizCourseSwitchRequestId, quizEl, quizT) remain classic-script globals. */
// Update 2.4.0 Quiz frontend. All question data and answer keys are served
    // by authenticated RPCs; the browser never queries the private Quiz tables.
    const japaneseQuizUi = Object.freeze({
      "Knowledge check":"理解度チェック","IN PROGRESS":"進行中","Quiz":"クイズ",
      "Test your understanding with mixed-topic questions. There is no timer and no pass or fail.":"さまざまなトピックの問題で理解度を確認しましょう。制限時間や合否判定はありません。",
      "Practise Chinese with mixed-topic questions. A Chinese keyboard is recommended. There is no timer.":"さまざまなトピックの問題で中国語を練習しましょう。中国語キーボードの使用をおすすめします。制限時間はありません。",
      "Quiz is unavailable for this learning language":"この学習コースではクイズを利用できません",
      "Quiz content for the selected learning language is not available in this build. Your translation-language preference is separate and will be preserved.":"選択した学習コースのクイズは、このバージョンではまだ利用できません。翻訳言語の設定は別に保存され、そのまま維持されます。",
      "Sign in to take a Quiz":"サインインしてクイズを始めましょう",
      "Your sessions and progress are saved to your account so you can continue later.":"セッションと進捗はアカウントに保存され、後から続けることができます。",
      "Sign in":"サインイン","Quiz introduction and FAQs":"クイズの紹介とよくある質問","Introduction and FAQs":"紹介とよくある質問",
      "SESSION IN PROGRESS":"セッション進行中","Continue your Quiz":"クイズを再開",
      "Pick up where you left off. Your saved answers are ready.":"前回中断したところから再開できます。保存済みの回答を利用できます。",
      "Continue Quiz":"クイズを続ける","Choose a difficulty":"難易度を選択",
      "Each session contains a fixed set of mixed-topic questions.":"各セッションには、複数のトピックから選ばれた固定数の問題が含まれます。",
      "Daily Quiz allowance":"1日のクイズ利用回数","← Quiz overview":"← クイズ一覧",
      "Previous":"前へ","Next":"次へ",
      "Your answers are saved as you go. You can change them until you submit.":"回答は入力中に保存されます。提出するまでは変更できます。",
      "Abandon Quiz":"クイズを中断","← Back to Quiz":"← クイズに戻る",
      "Quiz history":"クイズ履歴","Your completed sessions and scores.":"完了したセッションとスコアを確認できます。",
      "Allowance resets at midnight in your configured timezone.":"利用回数は設定したタイムゾーンの午前0時にリセットされます。",
      "Beginner":"初級","Intermediate":"中級","Advanced":"上級",
      "SELECTED CHALLENGE":"選択中の難易度","Your Quiz history starts here":"ここからクイズ履歴が始まります",
      "Complete your first session to see your scores and review your answers.":"最初のセッションを完了すると、スコアを確認して回答を復習できます。",
      "Completed":"完了","questions":"問","Quiz history pages":"クイズ履歴のページ",
      "Previous page":"前のページ","Next page":"次のページ",
      "Your Quiz history is empty.":"クイズ履歴はまだありません。",
      "Sign in to access your account's Quiz sessions.":"サインインすると、アカウントに保存されたクイズセッションを利用できます。",
      "Loading Quiz availability…":"クイズの利用状況を確認しています…",
      "Your account changed while the Quiz was loading. Please try again.":"クイズの読み込み中にアカウントが切り替わりました。もう一度お試しください。",
      "Mixed-topic question":"複数トピックの問題","Answer options":"解答の選択肢",
      "Question and typed answer":"問題と入力した回答","Question and answer options":"問題と解答の選択肢",
      "Submit Quiz":"クイズを提出","Answer all questions to submit":"すべての問題に回答してから提出してください",
      "A response is saved, but its text is not restored. Re-enter an answer only if you want to replace it.":"回答は保存されていますが、入力した文章は復元されません。変更する場合のみ、回答を再入力してください。",
      "Your response is saved only after you select Save answer. Correctness stays hidden until final submission.":"「回答を保存」を選択した後に回答が保存されます。正誤は最終提出まで表示されません。",
      "Type the complete Chinese sentence":"中国語の文をすべて入力してください",
      "Type the complete Malay sentence":"マレー語の文をすべて入力してください",
      "Type the complete English sentence":"英語の文をすべて入力してください",
      "Your answer":"あなたの回答","QUESTION":"問題",
      "Question and answer":"問題と回答","Answer has been saved. You can type again to change the answer.":"回答を保存しました。入力し直して変更できます。",
      "The confirmation dialog could not be loaded. Please reopen Quiz and try again.":"確認ダイアログを読み込めませんでした。クイズを開き直して、もう一度お試しください。",
      "Ready to begin?":"開始しますか？","Start Quiz":"クイズを開始","Not now":"今はやめておく",
      "Your account changed while the Quiz was waiting for confirmation. Please try again.":"確認を待っている間にアカウントが切り替わりました。もう一度お試しください。",
      "Preparing your Quiz…":"クイズを準備しています…","Your daily Quiz allowance is exhausted.":"本日のクイズ利用回数を使い切りました。",
      "Submit this Quiz and finish your attempt? You can review your answers afterwards, but you cannot change them.":"クイズを提出して終了しますか？提出後に回答を確認できますが、変更はできません。",
      "Submit your Quiz?":"クイズを提出しますか？","Keep answering":"回答を続ける",
      "Loading answer review…":"回答の復習を読み込んでいます…","Quiz review":"クイズの復習",
      "Abandon this unfinished Quiz? Your answers will not be scored. The questions will remain unavailable for reuse today.":"未完了のクイズを中断しますか？回答は採点されず、これらの問題は本日再利用できません。",
      "Leave this Quiz?":"クイズを終了しますか？","Keep Quiz":"クイズを続ける",
      "This Quiz is showing its learning-language text, which is already included in this session.":"このクイズでは、セッションに含まれている学習言語の文章を表示しています。",
      "This Quiz is using your selected translation, which is included in this session.":"このクイズでは、セッションに含まれている選択中の翻訳を使用しています。",
      "English":"英語","Simplified Chinese":"簡体字中国語","Malay":"マレー語","Japanese":"日本語",
      "Your completed sessions and scores.":"完了したセッションとスコアを確認できます。",
      "Your Quiz history starts here":"ここからクイズ履歴が始まります",
      "questions":"問",
      "correct answers":"正解数",
      "accuracy":"正答率",
      "Review answers for ":"回答を復習：",
      "Review answers":"回答を復習",
      "Quiz history pages":"クイズ履歴のページ",
      "Next":"次へ",
      "Type one word or short phrase":"単語または短いフレーズを入力してください",
      "Save answer":"回答を保存",
      "Answer has been saved. You can type again to change the answer.":"回答を保存しました。入力し直して変更できます。",
      "Starting this Quiz uses one daily Quiz allowance immediately. The allowance will not be refunded if you later abandon the session.":"クイズを開始すると、その日の利用回数が直ちに消費されます。後でセッションを中断しても、利用回数は戻りません。",
      "Start Quiz":"クイズを開始",
      "Not now":"今はやめておく",
      "Keep answering":"回答を続ける",
      "Keep Quiz":"クイズを続ける",
      "Choose difficulty":"難易度を選択",
      "SELECTED CHALLENGE":"選択中の難易度",
      "Build a foundation in Chinese characters, Pinyin, pronunciation and everyday expressions.":"漢字、ピンイン、発音、日常表現の基礎を身につけましょう。",
      "Build confidence with everyday Malay vocabulary, greetings and simple sentences.":"日常のマレー語彙、あいさつ、簡単な文を学び、自信をつけましょう。",
      "Build confidence with essential vocabulary and the foundations of everyday English.":"基本語彙と日常英語の基礎を学び、自信をつけましょう。",
      "Apply Chinese grammar, sentence patterns and common vocabulary in context.":"中国語の文法、文型、よく使う語彙を文脈の中で使いましょう。",
      "Apply Malay affixes, sentence patterns and connected ideas in context.":"マレー語の接辞、文型、つながりのある考え方を文脈の中で使いましょう。",
      "Apply your knowledge across varied situations, sentence patterns and common expressions.":"さまざまな状況、文型、一般的な表現を通して知識を応用しましょう。",
      "Strengthen nuanced vocabulary, complex grammar and natural Chinese expression.":"細かな語彙の使い分け、複雑な文法、自然な中国語表現を強化しましょう。",
      "Strengthen formal Malay, cohesive writing and evidence-based reasoning.":"フォーマルなマレー語、一貫性のある文章、根拠に基づく推論を強化しましょう。",
      "Stretch your command of English with nuanced vocabulary, complex grammar and demanding contexts.":"微妙な語彙の使い分け、複雑な文法、難度の高い文脈を通して英語力を高めましょう。",
      "Start ":"開始：",
      "QUESTION ":"問題 ",
      "Plan: ":"プラン："
    });
    function japaneseQuizText(value) {
      const source=String(value??"");
      if(japaneseQuizUi[source])return japaneseQuizUi[source];
      let match=source.match(/^Question (\d+) of (\d+)$/);
      if(match)return "全"+match[2]+"問中"+match[1]+"問目";
      match=source.match(/^(\d+) answered$/);
      if(match)return match[1]+"問回答済み";
      match=source.match(/^(\d+) of (\d+) remaining$/);
      if(match)return "残り"+match[1]+" / "+match[2];
      match=source.match(/^Plan: (.+)$/);
      if(match)return "プラン："+match[1];
      return "";
    }
    window.SWIFT_JAPANESE_QUIZ_UI=Object.freeze({ ...japaneseQuizUi, translate:japaneseQuizText });
    const quizDifficultyLabels = {beginner:"Beginner",intermediate:"Intermediate",advanced:"Advanced"};
    const quizMalaySupport=()=>window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS?.quiz||{};
    function quizMalayQuestion(q,learningCode){
      const rows=quizMalaySupport()[learningCode||"en"]||{};
      const id=q?.question_id;
      const existing=rows[id];
      if(existing)return existing;
      if(learningCode==="zh"&&id?.startsWith("zh-ms-")){
        const options={};
        for(const option of q.options||[]){
          options[option.id]=q.question_type==="chinese_translation"
            ?{translation:option.learning_text||""}
            :{learning:option.translation_text||""};
        }
        return {promptLearning:q.question_type==="chinese_translation"?"":(q.prompt_translation||""),explanationLearning:q.explanation_translation||"",options};
      }
      return null;
    }
    function quizMalayOption(q,option,learningCode){const row=quizMalayQuestion(q,learningCode)?.options?.[option?.id];return q?.question_type==="chinese_translation"?(row?.translation||""):(row?.learning||"");}
    function quizEscape(value){return escapeHTML(value == null ? "" : String(value));}
    function quizTranslationVisible(code){return code === "zh" || code === "en" || code === "ms" || code === "ja";}
    const quizU311PublishedTargets=new WeakMap();
    function quizEffectiveTranslationCode(snapshot){
      const learningCode=snapshot?.learning_language_code||"en";
      const savedTranslation=snapshot?.translation_language_code||"en";
      if(quizU311PublishedTargets.get(snapshot)?.has(translationLanguage))return translationLanguage;
      if(translationLanguage===learningCode)return learningCode;
      if(translationLanguage==="ms"){
        const questions=Array.isArray(snapshot?.questions)?snapshot.questions:[];
        if(questions.length&&questions.every(q=>quizMalayQuestion(q,learningCode)))return "ms";
      }
      if(translationLanguage===savedTranslation)return translationLanguage;
      return savedTranslation;
    }
    const quizU311TranslationRequests=new WeakMap();
    function quizApplyPublishedTranslations(snapshot){
      if(!snapshot||!Array.isArray(snapshot.questions)||!window.SWIFT_TRANSLATION_CATALOGUE_CLIENT?.applyQuizQuestions)return;
      const source=snapshot.learning_language_code||"en";
      const target=translationLanguage||quizEffectiveTranslationCode(snapshot);
      if(!target||target===source)return;
      const requests=quizU311TranslationRequests.get(snapshot)||new Map();
      if(requests.has(target))return requests.get(target);
      const pending=window.SWIFT_TRANSLATION_CATALOGUE_CLIENT.applyQuizQuestions(snapshot.questions,source,target).then(result=>{
        if(result?.available>0){const targets=quizU311PublishedTargets.get(snapshot)||new Set();targets.add(target);quizU311PublishedTargets.set(snapshot,targets);}
        if(result?.available>0&&quizPageState.session===snapshot&&!quizEl("quizSession").hidden)quizRenderSession();
        else if(result?.available>0&&quizPageState.result===snapshot&&!quizEl("quizResults").hidden)quizRenderResult(snapshot);
      }).catch(error=>console.warn("[SwiftDictionary] Published Quiz translations could not be refreshed; existing question snapshots remain available.",error));
      requests.set(target,pending);quizU311TranslationRequests.set(snapshot,requests);
      return pending;
    }
    function quizUpdateTranslationNotice(snapshot){
      const notice=quizEl("quizTranslationNotice");
      if(!notice)return;
      if(!snapshot){notice.hidden=true;return;}
      const learningCode=snapshot.learning_language_code||"en";
      const savedTranslation=snapshot.translation_language_code||"en";
      if(quizU311PublishedTargets.get(snapshot)?.has(translationLanguage)){notice.textContent=quizTypingT("Published support text is available for this language. Answer choices and scoring remain unchanged.","此语言的辅助翻译已发布。答案选项和评分保持不变。","Terjemahan sokongan untuk bahasa ini tersedia. Pilihan jawapan dan pemarkahan kekal tidak berubah.");return;}
      if(translationLanguage==="ms"&&quizEffectiveTranslationCode(snapshot)==="ms"){
        notice.textContent="Paparan sokongan Bahasa Melayu tersedia untuk soalan, pilihan jawapan dan penerangan dalam sesi ini.";
      }else if(translationLanguage===learningCode){
        notice.textContent=quizT("This Quiz is showing its learning-language text, which is already included in this session.","本次测验正在显示学习语言内容，该内容已包含在当前测验中。");
      }else if(translationLanguage===savedTranslation){
        notice.textContent=quizT("This Quiz is using your selected translation, which is included in this session.","本次测验正在使用你选择的翻译语言，该内容已包含在当前测验中。");
      }else if(translationLanguage==="ja"){
        notice.textContent="このクイズの保存済みスナップショットには日本語訳が含まれていません。現在のセッションでは元の翻訳を維持し、日本語の設定は次回のクイズから適用されます。現在の回答と進捗は変更されません。";
      }else{
        notice.textContent=quizT("Your requested translation ("+(translationLanguage==="zh"?"Simplified Chinese":translationLanguage==="ms"?"Malay":"English")+") is not included in this Quiz snapshot. This session keeps its original translation; your new preference will apply to the next Quiz. Your current answers and progress are unchanged.","你选择的翻译语言（"+(translationLanguage==="zh"?"简体中文":translationLanguage==="ms"?"马来语":"英语")+"）不包含在本次测验快照中。本次测验会保留原有语言设置；新偏好将在下一次测验生效。当前答案和进度不会改变。");
      }
      notice.hidden=false;
    }

    function quizTypingT(en,zh,ms){return translationLanguage==="ja"?(japaneseQuizText(en)||en):translationLanguage==="zh"?zh:(translationLanguage==="ms"||course==="ms"?ms:en);}
    function quizApplyPageTranslation(){
      const page=quizEl("quizPage");if(!page)return;
      const set=(selector,en,zh)=>{const node=page.querySelector(selector);if(node)node.textContent=quizT(en,zh);};
      const set3=(selector,en,zh,ms)=>{const node=page.querySelector(selector);if(node)node.textContent=quizTypingT(en,zh,ms);};
      set(".learning-banner .eyebrow","Knowledge check","知识测验");
      const sessionLabel=page.querySelector(".quiz-session-label");if(sessionLabel)sessionLabel.textContent=quizT("IN PROGRESS","进行中");
      set("#quizHeading","Quiz","测验");
      set(".learning-banner .page-intro",course==="zh"?"Practise Chinese with mixed-topic questions. A Chinese keyboard is recommended. There is no timer.":"Test your understanding with mixed-topic questions. There is no timer and no pass or fail.",course==="zh"?"通过不同主题的问题练习中文。建议使用中文键盘。测验没有计时。":"通过不同主题的问题检验你的理解。测验没有计时，也没有通过或不通过的判定。");
      set("#quizChineseUnavailable h2","Quiz is unavailable for this learning language","当前学习语言暂不提供测验");
      set("#quizChineseUnavailable p","Quiz content for the selected learning language is not available in this build. Your translation-language preference is separate and will be preserved.","当前版本尚未提供所选学习语言的测验内容。翻译语言偏好会独立保留。");
      set("#quizSignedOut h2","Sign in to take a Quiz","登录后开始测验");
      set("#quizSignedOut p","Your sessions and progress are saved to your account so you can continue later.","测验记录和进度会保存到你的账户，方便稍后继续。");
      set("#quizSignIn","Sign in","登录");
      const help=page.querySelector('[data-learning-help="quiz"]');
      if(help){help.setAttribute("aria-label",quizT("Quiz introduction and FAQs","测验介绍与常见问题"));help.title=quizT("Introduction and FAQs","介绍与常见问题");}
      set3("#quizActiveCard .quiz-active-eyebrow","SESSION IN PROGRESS","正在进行","正在进行中");
      set3("#quizActiveCard h2","Continue your Quiz","继续测验","Teruskan Kuiz anda");
      set3("#quizActiveDescription","Pick up where you left off. Your saved answers are ready.","从上次中断的位置继续。已保存的答案会保留。","Sambung dari tempat anda berhenti. Jawapan yang disimpan sedia untuk diteruskan.");
      set3("#quizResume","Continue Quiz","继续测验","Teruskan Kuiz");
      set(".quiz-difficulty-heading h2","Choose a difficulty","选择难度");
      set(".quiz-difficulty-heading > div > p","Each session contains a fixed set of mixed-topic questions.","每次测验包含固定数量的多主题问题。");
      set(".quiz-allowance-card > div > strong","Daily Quiz allowance","每日测验额度");
      set("#quizBackHome","← Quiz overview","← 测验总览");
      set("#quizPrevious","Previous","上一题");
      set("#quizPrevious","Previous","上一题");
      set("#quizNext","Next","下一题");
      set(".quiz-submit-row > p","Your answers are saved as you go. You can change them until you submit.","你的答案会自动保存。提交前可以随时修改。");
      set("#quizAbandon","Abandon Quiz","放弃测验");
      set("#quizResultsHome","← Back to Quiz","← 返回测验");
      const headings=page.querySelectorAll("#quizHome .profile-card h2");
      if(headings.length>=3)headings[2].textContent=quizTypingT("Quiz history","测验记录","Sejarah Kuiz");
      const historyIntro=page.querySelector("#quizHistory")?.closest(".profile-card")?.querySelector(".quiz-section-heading p");
      if(historyIntro)historyIntro.textContent=quizTypingT("Your completed sessions and scores.","查看已完成的测验和成绩。","Lihat sesi yang telah selesai dan markah anda.");
      const allowance=page.querySelector("#quizAllowanceNote");
      if(allowance&&!quizPageState.availability)allowance.textContent=quizT("Allowance resets at midnight in your configured timezone.","每日额度会在你设置的时区午夜重置。");
    }
    function quizStatus(message, isError=false){const el=quizEl("quizStatus");if(el){el.textContent=message||"";el.classList.toggle("quiz-error",!!isError);}}
    function quizCall(name,args){if(!supabaseClient||!currentUser)throw new Error("Please sign in to use Quiz.");return supabaseClient.rpc(name,args||{});}
    function quizAnimateScreen(element){
      if(!element)return;
      element.classList.remove("quiz-screen-enter");void element.offsetWidth;
      element.classList.add("quiz-screen-enter");
      element.addEventListener("animationend",()=>element.classList.remove("quiz-screen-enter"),{once:true});
    }
    function quizShowHome(){
      quizPageState.sessionView=false;document.body.classList.remove("quiz-focused","quiz-test-active");
      quizRenderActiveSession(quizPageState.session);
      const home=quizEl("quizHome");
      home.hidden=false;quizEl("quizSession").hidden=true;quizEl("quizResults").hidden=true;
      quizEl("quizSignedOut").hidden=true;
      quizAnimateScreen(home);
    }
    function quizRenderActiveSession(session){
      const card=quizEl("quizActiveCard");
      if(!card)return;
      if(!session?.session_id){card.hidden=true;return;}
      card.hidden=false;
      const difficulty=quizTypingT(quizDifficultyLabels[session.difficulty]||session.difficulty,({beginner:"初级",intermediate:"中级",advanced:"高级"})[session.difficulty]||session.difficulty,({beginner:"Permulaan",intermediate:"Pertengahan",advanced:"Lanjutan"})[session.difficulty]||session.difficulty);
      const total=Number(session.question_count)||session.questions?.length||0;
      const position=Math.min(Math.max(1,Number(session.current_position)||1),Math.max(1,total));
      const answered=(session.questions||[]).filter(q=>window.SwiftQuizTyping?.isAnswered(q)||q.selected_option_id).length;
      const parts=[difficulty,total?quizTypingT("Question "+position+" of "+total,"第 "+position+" 题，共 "+total+" 题","Soalan "+position+" daripada "+total):"",quizTypingT(answered+" answered","已作答 "+answered+" 题","Telah dijawab: "+answered)].filter(Boolean);
      quizEl("quizActiveMeta").textContent=parts.join("  ·  ");
    }
    function quizRenderAvailability(data){
      data=data&&typeof data==="object"?{...data,learning_language_code:data.learning_language_code||course}:data;
      quizPageState.availability=data;
      const a=data.allowance||{};
      if(Number(a.daily_limit)>=2147483647){quizEl("quizAllowanceText").textContent="Unlimited · Staging QA";quizEl("quizAllowanceNote").textContent="Account-specific staging test access. Production limits are unchanged.";}else{quizEl("quizAllowanceText").textContent=quizT((a.remaining_count??0)+" of "+(a.daily_limit??0)+" remaining",(a.remaining_count??0)+" / "+(a.daily_limit??0)+" 今日剩余");quizEl("quizAllowanceNote").textContent=quizT("Plan: "+(data.plan_code||"free")+" · Resets at midnight ("+(data.timezone||"your timezone")+")","方案："+((data.plan_code||"free")==="premium"?"高级方案":"免费方案")+" · 每日额度于 "+(data.timezone||"你的时区")+" 午夜重置");}
      const active=!!data.active_session_id;
      quizEl("quizActiveCard").hidden=!active;
      if(active)quizEl("quizActiveDescription").textContent=quizTypingT("Pick up where you left off. Your saved answers are ready.","从上次中断的位置继续。已保存的答案会保留。","Sambung dari tempat anda berhenti. Jawapan yang disimpan sedia untuk diteruskan.");
      const list=data.difficulties||[];
      const chineseCourse=data.learning_language_code==="zh";
      const malayCourse=data.learning_language_code==="ms";
      const descriptions={
        beginner:chineseCourse?quizT("Build a foundation in Chinese characters, Pinyin, pronunciation and everyday expressions.","建立汉字、拼音、发音和日常表达的基础。"):malayCourse?quizT("Build confidence with everyday Malay vocabulary, greetings and simple sentences.","通过日常马来语词汇、问候语和简单句建立基础。"):quizT("Build confidence with essential vocabulary and the foundations of everyday English.","通过基础词汇和日常英语基础建立信心。"),
        intermediate:chineseCourse?quizT("Apply Chinese grammar, sentence patterns and common vocabulary in context.","在语境中运用中文语法、句型和常用词汇。"):malayCourse?quizT("Apply Malay affixes, sentence patterns and connected ideas in context.","在语境中运用马来语词缀、句型和衔接表达。"):quizT("Apply your knowledge across varied situations, sentence patterns and common expressions.","在不同情境、句型和常见表达中运用所学知识。"),
        advanced:chineseCourse?quizT("Strengthen nuanced vocabulary, complex grammar and natural Chinese expression.","加强对细微词义、复杂语法和自然中文表达的掌握。"):malayCourse?quizT("Strengthen formal Malay, cohesive writing and evidence-based reasoning.","加强正式马来语、篇章衔接和基于证据的论证。"):quizT("Stretch your command of English with nuanced vocabulary, complex grammar and demanding contexts.","通过细致词义、复杂语法和高阶语境挑战英语能力。")
      };
      const available=list.filter(item=>item.available);
      const selected=list.find(item=>item.difficulty===quizPageState.selectedDifficulty&&item.available)||available[0]||list[0];
      quizPageState.selectedDifficulty=selected?.difficulty||"beginner";
      const renderSelection=()=>{
        const item=list.find(row=>row.difficulty===quizPageState.selectedDifficulty)||selected;
        const label=quizDifficultyLabels[item?.difficulty]||item?.difficulty||"Beginner";
        const translatedLabel=quizT(label,({beginner:"初级",intermediate:"中级",advanced:"高级"})[item?.difficulty]||label);
        const count=item?.difficulty==="beginner"?10:item?.difficulty==="intermediate"?15:20;
        const nav=list.map(row=>{
          const rowLabel=quizT(quizDifficultyLabels[row.difficulty]||row.difficulty,({beginner:"初级",intermediate:"中级",advanced:"高级"})[row.difficulty]||row.difficulty);
          return '<button type="button" class="quiz-difficulty-tab" data-quiz-select="'+quizEscape(row.difficulty)+'" aria-pressed="'+(row.difficulty===item?.difficulty)+'" '+(!row.available?'disabled':'')+'>'+quizEscape(rowLabel)+'</button>';
        }).join("");
        quizEl("quizDifficultyGrid").innerHTML='<div class="quiz-difficulty-picker" role="group" aria-label="'+quizEscape(quizT("Choose difficulty","选择难度"))+'">'+nav+'</div><article class="quiz-difficulty-option" data-difficulty="'+quizEscape(item?.difficulty||"beginner")+'" aria-disabled="'+(!item?.available)+'"><div class="quiz-difficulty-detail-heading"><div><p class="quiz-difficulty-eyebrow">'+quizEscape(quizT("SELECTED CHALLENGE","已选择难度"))+'</p><h3>'+quizEscape(translatedLabel)+'</h3></div><strong class="quiz-difficulty-count">'+count+quizEscape(quizT(" questions"," 道题"))+'</strong></div><p>'+quizEscape(descriptions[item?.difficulty]||"")+'</p><button type="button" class="primary-button" data-quiz-start="'+quizEscape(item?.difficulty||"beginner")+'" '+(!item?.available?'disabled':'')+'>'+quizEscape(quizT("Start ","开始")+translatedLabel)+'</button></article>';
        quizEl("quizDifficultyGrid").querySelectorAll("[data-quiz-select]").forEach(button=>button.addEventListener("click",()=>{
          if(button.disabled)return;
          quizPageState.selectedDifficulty=button.dataset.quizSelect;
          renderSelection();
          quizEl("quizDifficultyGrid").querySelector("[data-quiz-select][aria-pressed=true]")?.focus();
        }));
        quizEl("quizDifficultyGrid").querySelector("[data-quiz-start]")?.addEventListener("click",event=>{if(!event.currentTarget.disabled)quizStart(event.currentTarget.dataset.quizStart);});
      };
      renderSelection();
      quizApplyPageTranslation();
    }
    function quizRenderHistory(rows){
      quizPageState.history=Array.isArray(rows)?rows:[];
      quizPageState.historyPage=Math.min(quizPageState.historyPage||0,Math.max(0,Math.ceil(quizPageState.history.length/10)-1));
      const host=quizEl("quizHistory");
      if(!quizPageState.history.length){
        host.innerHTML='<div class="quiz-history-empty"><span class="quiz-history-empty-mark" aria-hidden="true">✓</span><div><strong>'+quizEscape(quizTypingT("Your Quiz history starts here","测验记录会显示在这里","Sejarah Kuiz anda bermula di sini"))+'</strong><p>'+quizEscape(quizTypingT("Complete your first session to see your scores and review your answers.","完成第一场测验后，即可查看成绩并复习答案。","Selesaikan sesi pertama anda untuk melihat markah dan menyemak jawapan."))+'</p></div></div>';
        return;
      }
      const page=quizPageState.historyPage||0,visible=quizPageState.history.slice(page*10,page*10+10);
      host.innerHTML=visible.map(row=>{
        const date=row.completed_at?new Date(row.completed_at).toLocaleString(translationLanguage==="zh"?"zh-CN":translationLanguage==="ms"?"ms-MY":"en-US"):quizTypingT("Completed","已完成","Selesai");
        const difficultyLabel=quizTypingT(quizDifficultyLabels[row.difficulty]||row.difficulty,({beginner:"初级",intermediate:"中级",advanced:"高级"})[row.difficulty]||row.difficulty,({beginner:"Permulaan",intermediate:"Pertengahan",advanced:"Lanjutan"})[row.difficulty]||row.difficulty);
        const score=Number(row.percentage)||0,correct=Number(row.correct_count)||0,total=Number(row.question_count)||0;
        return '<article class="quiz-history-entry"><div class="quiz-history-entry-copy"><div class="quiz-history-entry-topline"><span class="quiz-history-difficulty">'+quizEscape(difficultyLabel)+'</span><span class="quiz-history-question-count">'+quizEscape(total)+' '+quizEscape(quizTypingT("questions","道题","soalan"))+'</span></div><strong class="quiz-history-entry-date">'+quizEscape(date)+'</strong><span class="quiz-history-entry-detail">'+quizEscape(correct)+' / '+quizEscape(total)+' '+quizEscape(quizTypingT("correct answers","答对","jawapan betul"))+'</span></div><div class="quiz-history-entry-result"><div class="quiz-history-score-pill"><strong>'+quizEscape(score)+'%</strong><span>'+quizEscape(quizTypingT("accuracy","正确率","ketepatan"))+'</span></div><button type="button" class="quiz-history-review-button" data-quiz-review="'+quizEscape(row.session_id)+'" aria-label="'+quizEscape(quizTypingT("Review answers for ","复习答案：","Semak jawapan untuk ")+difficultyLabel+" · "+date)+'">'+quizEscape(quizTypingT("Review answers","查看答案","Semak jawapan"))+' <span aria-hidden="true">→</span></button></div></article>';
      }).join("")+(quizPageState.history.length>10?'<nav class="quiz-history-pagination" aria-label="'+quizEscape(quizTypingT("Quiz history pages","测验记录分页","Halaman sejarah Kuiz"))+'">'+(page>0?'<button type="button" class="quiz-pagination-button" data-quiz-history-prev>← '+quizEscape(quizTypingT("Previous","上一页","Sebelumnya"))+'</button>':'')+((page+1)*10<quizPageState.history.length?'<button type="button" class="quiz-pagination-button" data-quiz-history-next>'+quizEscape(quizTypingT("Next","下一页","Seterusnya"))+' →</button>':'')+'</nav>':'');
      host.querySelector("[data-quiz-history-next]")?.addEventListener("click",()=>{quizPageState.historyPage++;quizRenderHistory(quizPageState.history);});
      host.querySelector("[data-quiz-history-prev]")?.addEventListener("click",()=>{quizPageState.historyPage=Math.max(0,quizPageState.historyPage-1);quizRenderHistory(quizPageState.history);});
    }
    async function quizLoadHome(){
      if(!currentUser){quizEl("quizSignedOut").hidden=false;quizEl("quizHome").hidden=true;quizEl("quizSession").hidden=true;quizEl("quizResults").hidden=true;quizStatus(quizT("Sign in to access your account's Quiz sessions.","登录后即可查看账户中的测验记录。"));return;}
      const requestId=++quizHomeRequestId;
      const requestedCourse=course;
      quizApplyPageTranslation();
      quizStatus(quizT("Loading Quiz availability…","正在加载测验可用情况…"));
      const requestedUserId=currentUser.id;
      const [availability,history,active]=await Promise.all([
        quizCall("get_my_quiz_availability"),
        quizCall("get_my_quiz_history",{p_limit:100}),
        quizCall("get_my_active_quiz")
      ]);
      if(currentUser?.id!==requestedUserId){quizStatus(quizT("Your account changed while the Quiz was loading. Please try again.","账户在测验加载期间发生变化，请重试。"),true);return;}
      // Ignore responses started for a previous course or superseded by a
      // newer refresh (for example, rapid en → zh → ms selector changes).
      if(requestId!==quizHomeRequestId||course!==requestedCourse)return;
      if(availability.error)throw availability.error;if(history.error)throw history.error;if(active.error)throw active.error;
      quizRenderAvailability(availability.data||{});
      quizRenderHistory(history.data||[]);
      // An overview request may have started before the learner opened a
      // session or answer review. Never let that stale response replace the
      // newer in-progress view with the overview.
      if(quizPageState.result){
        quizRenderResult(quizPageState.result);
        quizStatus("");
        return;
      }
      if(quizPageState.sessionView&&quizPageState.session?.session_id){
        if(active.data?.session_id===quizPageState.session.session_id)quizPageState.session=active.data;
        quizRenderActiveSession(quizPageState.session);
        quizRenderSession();
        quizStatus("");
        return;
      }
      quizPageState.session=active.data||null;
      quizPageState.sessionView=false;
      quizRenderActiveSession(quizPageState.session);
      quizShowHome();
      quizStatus("");
    }
    function quizCurrentQuestion(){const s=quizPageState.session;return s&&Array.isArray(s.questions)?s.questions[(s.current_position||1)-1]:null;}
    function quizRenderSession(transitionDirection=null){
      const s=quizPageState.session;if(!s||!s.questions){quizStatus("The saved Quiz session could not be displayed.",true);return;}
      void quizApplyPublishedTranslations(s);
      quizPageState.sessionView=true;document.body.classList.add("quiz-focused","quiz-test-active");
      const sessionWasHidden=quizEl("quizSession").hidden;
      quizEl("quizHome").hidden=true;quizEl("quizSession").hidden=false;quizEl("quizResults").hidden=true;quizEl("quizSignedOut").hidden=true;
      if(sessionWasHidden)quizAnimateScreen(quizEl("quizSession"));
      const pos=Math.min(Math.max(1,Number(s.current_position)||1),s.question_count);
      const q=s.questions[pos-1];if(!q){quizStatus("Question data is missing from this session.",true);return;}
      const answered=s.questions.filter(x=>window.SwiftQuizTyping?.isAnswered(x)||x.selected_option_id).length;
      quizEl("quizSessionDifficulty").textContent=quizT(quizDifficultyLabels[s.difficulty]||s.difficulty,({beginner:"初级",intermediate:"中级",advanced:"高级"})[s.difficulty]||s.difficulty);
      quizEl("quizQuestionCounter").textContent=quizT("Question "+pos+" of "+s.question_count,"第 "+pos+" 题，共 "+s.question_count+" 题");
      quizEl("quizAnsweredCounter").textContent=quizT(answered+" answered","已作答 "+answered+" 题");
      quizEl("quizProgressFill").style.width=(answered/s.question_count*100)+"%";
      const effectiveTranslation=quizEffectiveTranslationCode(s);
      const showTranslation=effectiveTranslation!==(s.learning_language_code||"en")&&quizTranslationVisible(effectiveTranslation);
      quizUpdateTranslationNotice(s);
      const area=quizEl("quizQuestionArea");
      area.dataset.questionType=q.question_type||"";
      const chineseTranslationQuestion=q.question_type==="chinese_translation";
      const typedQuestion=window.SwiftQuizTyping?.isTypedQuestion(q)===true;
      const topicLabel=q.topic_id?formatTopicName(q.topic_id):quizT("Mixed-topic question","多主题题目");
      const supportRow=effectiveTranslation==="ms"?quizMalayQuestion(q,s.learning_language_code):null;
      const promptSupport=effectiveTranslation==="ms"?(supportRow?.promptLearning||q.prompt_translation||""):q.prompt_translation;
      const showPromptSupport=showTranslation&&(effectiveTranslation==="ms"||!chineseTranslationQuestion);
      const options=(q.options||[]).map((option,index)=>{
        const primaryText=chineseTranslationQuestion?option.translation_text:option.learning_text;
        const secondaryText=effectiveTranslation==="ms"?quizMalayOption(q,option,s.learning_language_code):(s.learning_language_code==="zh"?"":(chineseTranslationQuestion?(effectiveTranslation==="en"?option.learning_text:""):(showTranslation?option.translation_text:"")));
        return '<button type="button" class="quiz-option" data-quiz-option="'+quizEscape(option.id)+'" aria-pressed="'+(q.selected_option_id===option.id)+'"><span class="quiz-option-letter">'+String.fromCharCode(65+index)+'</span><span class="quiz-option-copy"><span>'+quizEscape(primaryText)+'</span>'+(secondaryText?'<small>'+quizEscape(secondaryText)+'</small>':'')+'</span></button>';
      }).join("");
      const promptMarkup=typedQuestion?quizEscape(q.prompt_learning).replace(/\{\{blank\}\}/g,'<span class="quiz-blank-slot" aria-label="missing word">________</span>'):quizEscape(q.prompt_learning);
      const supportMarkup=typedQuestion?quizEscape(promptSupport).replace(/\{\{blank\}\}/g,'<span class="quiz-blank-slot" aria-hidden="true">________</span>'):quizEscape(promptSupport);
      const typedAnswered=window.SwiftQuizTyping?.isAnswered(q)===true;
      const typedNote=typedAnswered
        ?quizTypingT("A response is saved, but its text is not restored. Re-enter an answer only if you want to replace it.","已保存作答，但不会恢复原文。如需修改，请重新输入。","Jawapan telah disimpan, tetapi teksnya tidak dipulihkan. Masukkan semula hanya jika mahu menggantikannya.")
        :quizTypingT("Your response is saved only after you select Save answer. Correctness stays hidden until final submission.","只有选择保存答案后才会保存作答。正确与否会在最终提交前隐藏。","Jawapan hanya disimpan selepas anda memilih Simpan jawapan. Ketepatan dirahsiakan sehingga penghantaran akhir.");
      const typedPlaceholder=window.SwiftQuizTyping?.isFullSentenceQuestion(q)===true?(s.learning_language_code==="zh"?quizTypingT("Type the complete Chinese sentence","输入完整的中文句子","Taip keseluruhan ayat bahasa Cina"):s.learning_language_code==="ms"?quizTypingT("Type the complete Malay sentence","输入完整的马来语句子","Taip keseluruhan ayat bahasa Melayu"):quizTypingT("Type the complete English sentence","输入完整的英文句子","Taip keseluruhan ayat bahasa Inggeris")):quizTypingT("Type one word or short phrase","输入一个词或短语","Taip satu perkataan atau frasa ringkas");
      const typedMarkup=typedQuestion
        ?'<div class="quiz-typed-answer-wrap"><label for="quizTypedAnswer">'+quizTypingT("Your answer","你的答案","Jawapan anda")+'</label><input id="quizTypedAnswer" class="quiz-typed-answer" type="text" maxlength="256" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="quizTypedNote" placeholder="'+typedPlaceholder+'" value="'+quizEscape(quizPageState.typedAnswersForReview?.[q.question_id]||'')+'"><p id="quizTypedNote" class="quiz-typed-note" role="status">'+quizEscape(typedNote)+'</p><button type="button" class="quiz-typed-save" data-quiz-typed-save>'+quizTypingT("Save answer","保存答案","Simpan jawapan")+'</button></div>'
        :'<div class="quiz-options" role="group" aria-label="'+quizEscape(quizT("Answer options","答案选项"))+'">'+options+'</div>';
      area.innerHTML='<article class="quiz-question-card"><div class="quiz-question-card-head"><span class="quiz-question-index">'+quizT("QUESTION "+pos,"第 "+pos+" 题")+'</span><span class="quiz-question-topic">'+quizEscape(topicLabel)+'</span></div><h2 class="quiz-question-prompt">'+promptMarkup+'</h2>'+(s.learning_language_code==="zh"&&q.prompt_pinyin?'<p class="quiz-question-pinyin">'+quizEscape(q.prompt_pinyin)+'</p>':'')+(showPromptSupport?'<p class="quiz-question-translation">'+supportMarkup+'</p>':'')+typedMarkup+'</article>';
      area.setAttribute("aria-label",typedQuestion?quizT("Question and typed answer","题目与输入答案"):quizT("Question and answer options","题目与答案选项"));
      area.classList.remove("quiz-transition-next","quiz-transition-previous");
      if(transitionDirection==="next"||transitionDirection==="previous"){
        void area.offsetWidth;
        area.classList.add("quiz-transition-"+transitionDirection);
        area.addEventListener("animationend",()=>area.classList.remove("quiz-transition-next","quiz-transition-previous"),{once:true});
      }
      quizEl("quizPrevious").textContent=quizT("Previous","上一题");
      quizEl("quizPrevious").disabled=pos<=1||quizPageState.saving;
      quizEl("quizNext").hidden=pos>=s.question_count;
      quizEl("quizNext").textContent=quizT("Next","下一题");
      quizEl("quizNext").disabled=quizPageState.saving;
      quizEl("quizSubmit").disabled=answered!==s.question_count||quizPageState.saving;
      quizEl("quizSubmit").textContent=answered===s.question_count?quizT("Submit Quiz","提交测验"):quizT("Answer all questions to submit","请回答所有问题后再提交");
      quizStatus("");
    }
    function quizRefreshVisibleTranslation(){
      // Session snapshots are immutable. Refresh immediately when the chosen
      // language is present; otherwise keep the session intact and explain why.
      quizApplyPageTranslation();
      // The rendered screen is authoritative: keep an open session open, but
      // never turn an overview's saved in-progress session into the active view.
      const sessionIsVisible=!!quizPageState.session&&!quizEl("quizSession").hidden;
      if(sessionIsVisible){quizPageState.sessionView=true;quizRenderSession();}
      else if(quizPageState.session){quizPageState.sessionView=false;}
      if(quizPageState.result) quizRenderResult(quizPageState.result);
      const snapshot=quizPageState.session||quizPageState.result;
      if(snapshot) quizUpdateTranslationNotice(snapshot);
    }
    async function quizSaveCurrent(position,selected){
      const s=quizPageState.session,q=quizCurrentQuestion();if(!s||!q)return;
      quizPageState.saving=true;quizEl("quizSubmit").disabled=true;
      quizEl("quizPrevious").disabled=true;quizEl("quizNext").disabled=true;
      try{
        const typed=window.SwiftQuizTyping?.isTypedQuestion(q)===true;
        const {data,error}=typed
          ?await quizCall("set_my_quiz_position",{p_session_id:s.session_id,p_question_id:q.question_id,p_current_position:position})
          :await quizCall("save_my_quiz_answer",{p_session_id:s.session_id,p_question_id:q.question_id,p_selected_option_id:selected===undefined?q.selected_option_id:selected,p_current_position:position});
        if(error)throw error;quizPageState.session=data;return data;
      }catch(error){quizStatus("Your answer could not be saved: "+error.message,true);throw error;}
      finally{
        quizPageState.saving=false;
        const current=quizPageState.session;
        const currentPosition=Number(current?.current_position)||1;
        quizEl("quizPrevious").disabled=!current||currentPosition<=1;
        quizEl("quizNext").disabled=!current||currentPosition>=Number(current.question_count||0);
      }
    }
    async function quizChooseOption(optionId){
      const s=quizPageState.session,q=quizCurrentQuestion();if(!s||!q||quizPageState.saving)return;
      q.selected_option_id=optionId;quizRenderSession();
      try{await quizSaveCurrent(s.current_position,optionId);quizRenderSession();}
      catch(error){await quizReloadActive();quizStatus("Your answer was not saved. Please check your connection and try again. "+(error.message||""),true);}
    }
    async function quizSaveTypedAnswer(){
      const s=quizPageState.session,q=quizCurrentQuestion(),input=quizEl("quizTypedAnswer");
      if(!s||!q||!input||quizPageState.saving||!window.SwiftQuizTyping?.isTypedQuestion(q))return;
      const validation=window.SwiftQuizTyping.validateDraft(input.value);
      if(!validation.valid){
        quizStatus(validation.reason==="too-long"?"Keep your answer within 128 Unicode characters.":"Enter an answer before saving.",true);
        input.focus();return;
      }
      quizPageState.saving=true;quizEl("quizSubmit").disabled=true;
      const pos=Number(s.current_position)||1,submittedAnswer=input.value;
      let saved=false;
      try{
        const {data,error}=await quizCall("save_my_quiz_typed_answer",{
          p_session_id:s.session_id,p_question_id:q.question_id,p_answer:input.value,p_current_position:pos
        });
        if(error)throw error;
        quizPageState.session=data;quizPageState.typedAnswersForReview={...(quizPageState.typedAnswersForReview||{}),[q.question_id]:submittedAnswer};saved=true;
      }catch(error){
        quizStatus("Your answer could not be saved. Please try again.",true);
      }finally{
        quizPageState.saving=false;
        quizRenderSession();
        if(saved)quizStatus(quizTypingT("Answer has been saved. You can type again to change the answer.","答案已保存。你可以继续输入以更改答案。","Jawapan telah disimpan. Anda boleh menaip semula untuk mengubah jawapan."));
      }
    }
    async function quizReloadActive(){
      try{const {data,error}=await quizCall("get_my_active_quiz");if(error)throw error;quizPageState.session=data||null;if(data)quizRenderSession();else await quizLoadHome();}
      catch(error){quizStatus("Could not restore the saved Quiz: "+error.message,true);}
    }
    async function quizMove(position){
      const s=quizPageState.session,q=quizCurrentQuestion();if(!s||!q||quizPageState.saving)return;
      const next=Math.max(1,Math.min(s.question_count,position));if(next===s.current_position)return;
      if(window.SwiftQuizTyping?.isTypedQuestion(q)){
        const draft=quizEl("quizTypedAnswer")?.value||"";
        if(draft.trim()){quizStatus("Save your typed answer before moving to another question.",true);quizEl("quizTypedAnswer")?.focus();return;}
      }
      const direction=next>s.current_position?"next":"previous";
      try{await quizSaveCurrent(next);quizPageState.session.current_position=next;quizRenderSession(direction);}
      catch{}
    }
    async function quizStart(difficulty){
      const courseSelector=document.getElementById("courseSelect");
      const translationSelector=document.getElementById("translationSelect");
      const requestedCourse=courseSelector.value||course||"en";
      const requestedTranslation=translationSelector.value||translationLanguage||"en";
      const requestedUserId=currentUser?.id||null;
      const warning=quizTypingT("Starting this Quiz uses one daily Quiz allowance immediately. The allowance will not be refunded if you later abandon the session.","开始这场测验会立即使用一次每日测验额度。即使之后放弃测验，此额度也不会退还。要继续吗？","Memulakan Kuiz ini akan menggunakan satu kuota Kuiz harian serta-merta. Kuota tidak akan dikembalikan jika anda meninggalkan sesi kemudian.");
      if(typeof window.showLearningAllowanceConfirmation!=="function"){quizStatus(quizTypingT("The confirmation dialog could not be loaded. Please reopen Quiz and try again.","确认对话框无法加载，请重新打开测验后再试。","Dialog pengesahan tidak dapat dimuatkan. Buka semula Kuiz dan cuba lagi."),true);return;}
      const confirmed=await window.showLearningAllowanceConfirmation(warning,{theme:"quiz",title:quizTypingT("Ready to begin?","准备开始测验？","Bersedia untuk bermula?"),confirmLabel:quizTypingT("Start Quiz","开始测验","Mula Kuiz"),cancelLabel:quizTypingT("Not now","暂不开始","Bukan sekarang")});
      if(!confirmed)return;
      if(currentUser?.id!==requestedUserId){quizStatus(quizT("Your account changed while the Quiz was waiting for confirmation. Please try again.","等待确认期间账户发生变化，请重试。"),true);return;}
      quizPageState.userId=requestedUserId||quizPageState.userId;courseSelector.disabled=true;translationSelector.disabled=true;
      try{
        quizStatus(quizT("Preparing your Quiz…","正在准备测验…"));
        // Course preference writes are queued when the global selector changes.
        // Wait for the saved course before the server validates Malay Quiz access.
        if(preferenceWriteQueue)await preferenceWriteQueue;
        // Malay support is rendered from the local translation pack and does not
        // change the server's English/Chinese question-bank composition.
        const serverTranslation=requestedTranslation==="ms"?"en":requestedTranslation;
        const {data,error}=await quizCall("start_my_quiz",{p_difficulty:difficulty,p_learning_language:requestedCourse,p_translation_language:serverTranslation});if(error)throw error;
        if(currentUser?.id!==requestedUserId){quizStatus(quizT("Your account changed while the Quiz was loading. Please try again.","账户在测验加载期间发生变化，请重试。"),true);return;}
        const session=data&&data.session?data.session:data;if(!session||!session.questions)throw new Error("The server did not return a Quiz session.");
        course=requestedCourse;translationLanguage=requestedTranslation;courseSelector.value=requestedCourse;translationSelector.value=requestedTranslation;
        document.getElementById("preferenceLearning").value=requestedCourse;document.getElementById("preferenceTranslation").value=requestedTranslation;
        quizApplyPageTranslation();quizPageState.session=session;quizRenderSession();await quizLoadHistoryAndAvailability();
      }catch(error){if(currentUser?.id===requestedUserId){await quizLoadHome().catch(()=>{});const message=/Daily Quiz (?:allowance exhausted|start limit reached)/i.test(error.message||"")?quizT("Your daily Quiz allowance is exhausted.","今日测验额度已用完。"):(error.message||"Could not start this Quiz.");quizStatus(message,true);}}
      finally{courseSelector.disabled=false;translationSelector.disabled=false;}
    }
    async function quizSubmit(){
      const s=quizPageState.session;if(!s||quizPageState.saving)return;
      const currentQuestion=quizCurrentQuestion();
      if(window.SwiftQuizTyping?.isTypedQuestion(currentQuestion)&&quizEl("quizTypedAnswer")?.value.trim()){
        quizStatus("Save your typed answer before submitting the Quiz.",true);quizEl("quizTypedAnswer")?.focus();return;
      }
      const missing=s.questions.filter(q=>!(window.SwiftQuizTyping?.isAnswered(q)||q.selected_option_id)).length;
      if(missing){quizStatus("Please answer all "+missing+" remaining question"+(missing===1?"":"s")+" before submitting.",true);return;}
      const sessionId=s.session_id,userId=currentUser?.id||null,translationCode=quizEffectiveTranslationCode(s),useChinese=translationCode==="zh";
      const submitWarning=quizTypingT("Submit this Quiz and finish your attempt? You can review your answers afterwards, but you cannot change them.","确定提交并结束本次测验吗？提交后你可以查看答案，但不能再更改作答。","Hantar Kuiz ini untuk menamatkan percubaan anda? Anda boleh menyemak jawapan selepas itu, tetapi tidak boleh mengubahnya.");
      if(typeof window.showLearningAllowanceConfirmation!=="function"){
        quizStatus(quizTypingT("The confirmation dialog could not be loaded. Please reopen Quiz and try again.","确认对话框无法加载，请重新打开测验后再试。","Dialog pengesahan tidak dapat dimuatkan. Buka semula Kuiz dan cuba lagi."),true);
        return;
      }
      const confirmed=await window.showLearningAllowanceConfirmation(submitWarning,{
        theme:"quiz",
        title:quizTypingT("Submit your Quiz?","提交本次测验？","Hantar Kuiz anda?"),
        confirmLabel:quizTypingT("Submit Quiz","提交测验","Hantar Kuiz"),
        cancelLabel:quizTypingT("Keep answering","继续作答","Teruskan menjawab")
      });
      if(!confirmed)return;
      if(currentUser?.id!==userId||quizPageState.session?.session_id!==sessionId){
        quizStatus(useChinese?"测验或账户已发生变化，请检查当前测验后再提交。":"The Quiz or account changed while awaiting confirmation. Please check the current session before submitting.",true);
        return;
      }
      try{
        quizStatus("Submitting your Quiz…");quizPageState.saving=true;
        const {data,error}=await quizCall("submit_my_quiz",{p_session_id:sessionId});if(error)throw error;
        quizPageState.saving=false;quizPageState.result=data;quizRenderResult(data);
        await quizLoadHistoryAndAvailability();
      }catch(error){quizPageState.saving=false;quizStatus(error.message||"Could not submit the Quiz.",true);}
    }
    async function quizLoadHistoryAndAvailability(){
      try{
        const [a,h]=await Promise.all([quizCall("get_my_quiz_availability"),quizCall("get_my_quiz_history",{p_limit:20})]);
        if(!a.error)quizRenderAvailability(a.data||{});if(!h.error)quizRenderHistory(h.data||[]);
      }catch(error){console.warn("Quiz overview refresh failed:",error.message);}
    }
    function quizBuildResultMarkup(data){
      const score=Number(data.correct_count)||0,total=Number(data.question_count)||0,pct=Number(data.percentage)||0,effectiveTranslation=quizEffectiveTranslationCode(data),showTranslation=effectiveTranslation!==(data.learning_language_code||"en")&&quizTranslationVisible(effectiveTranslation),questions=data.questions||[];
      const questionCards=questions.map((q,index)=>{
        const typed=q.question_type==="fill_blank",chineseTranslationQuestion=q.question_type==="chinese_translation";
        const chosen=q.options?.find(o=>o.id===q.selected_option_id);
        const isCorrect=typed?q.is_correct===true:!!chosen&&chosen.id===q.correct_option_id;
        const supportRow=effectiveTranslation==="ms"?quizMalayQuestion(q,data.learning_language_code):null;
        const promptSupport=effectiveTranslation==="ms"?(supportRow?.promptLearning||""):q.prompt_translation;
        const explanationSupport=effectiveTranslation==="ms"?(supportRow?.explanationLearning||q.explanation_translation||""):q.explanation_translation;
        const showPromptSupport=showTranslation&&(effectiveTranslation==="ms"||!chineseTranslationQuestion);
        const opts=(q.options||[]).map((o,i)=>{
          const correct=o.id===q.correct_option_id,selected=o.id===q.selected_option_id,primaryText=chineseTranslationQuestion?o.translation_text:o.learning_text,secondaryText=effectiveTranslation==="ms"?quizMalayOption(q,o,data.learning_language_code):(chineseTranslationQuestion?(effectiveTranslation==="en"?" · "+o.learning_text:""):(showTranslation?" · "+o.translation_text:""));
          return '<div class="quiz-review-answer-card '+(correct?'is-correct':selected?'is-selected-wrong':'')+'" role="listitem"><span class="quiz-review-answer-letter" aria-hidden="true">'+String.fromCharCode(65+i)+'</span><div class="quiz-review-answer-copy"><strong>'+quizEscape(primaryText)+'</strong>'+(data.learning_language_code==="zh"&&o.pinyin?'<small class="quiz-option-pinyin">'+quizEscape(o.pinyin)+'</small>':'')+(secondaryText?'<small>'+quizEscape(secondaryText)+'</small>':'')+'</div><span class="quiz-review-answer-status">'+(correct?'✓ Correct':selected?'Your answer':'')+'</span></div>';
        }).join("");
        const promptHtml=typed?quizEscape(q.prompt_learning).replace(/\{\{blank\}\}/g,'<span class="quiz-blank-slot">________</span>'):quizEscape(q.prompt_learning);
        const submittedTypedAnswer=quizPageState.typedAnswersForReview?.[q.question_id];
        const answerBlock=typed
          ?'<div class="quiz-review-typed-answer"><strong>Your answer</strong><p>'+quizEscape(submittedTypedAnswer??"Your submitted answer is not available in this browser session.")+'</p></div><div class="quiz-review-typed-answer"><strong>Expected answer</strong><p>'+quizEscape(q.typed_expected_answer||"")+'</p></div>'
          :'<div class="quiz-review-answer-cards" role="list" aria-label="Answer options">'+opts+'</div>';
        return '<article class="quiz-review-question"><div class="quiz-review-question-meta"><span class="quiz-review-question-number">QUESTION '+(index+1)+'</span><span class="quiz-review-result-pill '+(isCorrect?'is-correct':'is-incorrect')+'">'+(isCorrect?'Correct':'Review needed')+'</span></div><h3>'+promptHtml+'</h3>'+(data.learning_language_code==="zh"&&q.prompt_pinyin?'<p class="quiz-question-pinyin">'+quizEscape(q.prompt_pinyin)+'</p>':'')+(showPromptSupport?'<p class="quiz-question-translation">'+quizEscape(promptSupport)+'</p>':'')+answerBlock+'<div class="quiz-review-explanation"><strong>Why this is correct</strong><p>'+quizEscape(q.explanation_learning)+'</p>'+(data.learning_language_code==="zh"&&q.explanation_pinyin?'<p class="quiz-question-pinyin">'+quizEscape(q.explanation_pinyin)+'</p>':'')+(showTranslation?'<p>'+quizEscape(explanationSupport)+'</p>':'')+'</div></article>';
      }).join("");
      return '<div class="quiz-review-summary"><div class="quiz-review-heading"><span class="eyebrow">QUIZ COMPLETED</span><h2>Answer review</h2><p>Your answers and the correct explanations are shown below.</p></div><div class="quiz-review-score"><strong>'+pct+'%</strong><span>'+score+' / '+total+' correct</span></div><button type="button" class="secondary-button quiz-review-close-top" data-quiz-review-close aria-label="Close Quiz review" title="Close">×</button></div><div class="quiz-review-list">'+questionCards+'</div>';
    }
    function quizRenderResult(data){
      const resultsWereHidden=quizEl("quizResults").hidden;
      quizPageState.result=data;quizPageState.sessionView=false;document.body.classList.remove("quiz-test-active");void quizApplyPublishedTranslations(data);document.body.classList.add("quiz-focused");quizEl("quizHome").hidden=true;quizEl("quizSession").hidden=true;quizEl("quizResults").hidden=false;
      if(resultsWereHidden)quizAnimateScreen(quizEl("quizResults"));
      quizUpdateTranslationNotice(data);
      quizEl("quizResultsContent").innerHTML=quizBuildResultMarkup(data);
      quizEl("quizResultsHome").textContent=quizPageState.returnPage==="profile"?"← Back to Dashboard":"← Back to Quiz";
      quizEl("quizResults").hidden=false;quizStatus("");
    }
    async function quizReview(sessionId,returnPage="quiz"){
      quizPageState.returnPage=returnPage;
      try{
        quizStatus(quizT("Loading answer review…","正在加载答案复习…"));
        const {data,error}=await quizCall("get_my_quiz_review",{p_session_id:sessionId});if(error)throw error;
        if(returnPage==="dashboard"){
          await quizApplyPublishedTranslations(data);
          document.body.classList.add("quiz-focused");
          openDashboardReview(quizT("Quiz review","测验复习"),quizBuildResultMarkup(data));
          quizStatus("");
          return;
        }
        quizEl("quizHome").hidden=true;quizEl("quizSession").hidden=true;quizEl("quizResults").hidden=true;quizEl("quizSignedOut").hidden=true;
        quizRenderResult(data);
      }catch(error){
        if(returnPage==="dashboard")openDashboardReview(quizT("Quiz review","测验复习"),'<p class="muted-note">'+quizEscape(error.message||"Could not load this Quiz review.")+'</p>');
        else quizStatus("Could not load this Quiz review: "+error.message,true);
      }
    }
    async function quizAbandon(){
      const s=quizPageState.session;if(!s)return;
      const warning=quizTypingT("Abandon this unfinished Quiz? Your answers will not be scored. The questions will remain unavailable for reuse today.","放弃这次尚未完成的测验？你的答案不会计分，今天也无法再次使用这些题目。","Tinggalkan Kuiz yang belum selesai ini? Jawapan anda tidak akan diberi markah dan soalan ini tidak boleh digunakan semula hari ini.");
      if(typeof window.showLearningAllowanceConfirmation!=="function"){quizStatus(quizTypingT("The confirmation dialog could not be loaded. Please reopen Quiz and try again.","确认对话框无法加载，请重新打开测验后再试。","Dialog pengesahan tidak dapat dimuatkan. Buka semula Kuiz dan cuba lagi."),true);return;}
      const confirmed=await window.showLearningAllowanceConfirmation(warning,{theme:"quiz",title:quizTypingT("Leave this Quiz?","离开本次测验？","Tinggalkan Kuiz ini?"),confirmLabel:quizTypingT("Abandon Quiz","放弃测验","Tinggalkan Kuiz"),cancelLabel:quizTypingT("Keep Quiz","继续测验","Teruskan Kuiz")});
      if(!confirmed)return;
      try{quizStatus("Saving your decision…");const {error}=await quizCall("abandon_my_quiz",{p_session_id:s.session_id});if(error)throw error;quizPageState.session=null;quizPageState.sessionView=false;await quizLoadHome();}
      catch(error){quizStatus("Could not abandon this Quiz: "+error.message,true);}
    }
    async function quizSyncCoursePreferences(){
      if(!currentUser||!supabaseClient)return;
      const selectionVersionAtStart=coursePreferenceSelectionVersion;
      const writesSettled=await Promise.race([
        preferenceWriteQueue.then(()=>true),
        new Promise(resolve=>setTimeout(()=>resolve(false),1500))
      ]);
      if(!writesSettled||selectionVersionAtStart!==coursePreferenceSelectionVersion)return;
      const {data,error}=await supabaseClient.from("user_preferences")
        .select("learning_language,translation_language").eq("user_id",currentUser.id).maybeSingle();
      if(error)throw error;
      if(!data||selectionVersionAtStart!==coursePreferenceSelectionVersion)return;
      const nextCourse=activeLanguage(data.learning_language)?data.learning_language:course;
      const nextTranslation=activeLanguage(data.translation_language)?data.translation_language:translationLanguage;
      const courseChanged=course!==nextCourse;
      course=nextCourse;translationLanguage=nextTranslation;
      try{localStorage.setItem(preferenceStorageKey,JSON.stringify({learning_language:course,translation_language:translationLanguage}));}catch{}
      quizEl("courseSelect").value=course;
      quizEl("translationSelect").value=translationLanguage;
      quizEl("preferenceLearning").value=course;
      quizEl("preferenceTranslation").value=translationLanguage;
      words=isChineseCourse()?chineseWords:englishWords;
      categoryRow.hidden=isChineseCourse();
      grid.classList.toggle("character-grid",isChineseCourse());
      search.placeholder=isChineseCourse()?"搜索汉字或拼音（可不标声调）…":"Search a word...";
      if(courseChanged){
        activeLetter="";activeCategory="all";activeChineseCategory="all";onlySaved=false;currentPage=1;
        savedFilter.setAttribute("aria-pressed","false");savedFilter.textContent="☆ Saved words";
        search.value="";makeAlphabet();updateLetterButtons();render();
      }
    }
    async function initialiseQuizPage(){
      if(currentUser)quizPageState.userId=currentUser.id;
      quizApplyPageTranslation();
      if(quizPageState.loading)return;quizPageState.loading=true;
      try{
        if(!currentUser){quizEl("quizSignedOut").hidden=false;quizEl("quizHome").hidden=true;quizEl("quizSession").hidden=true;quizEl("quizResults").hidden=true;quizStatus("Sign in to access Quiz.");return;}
        await quizSyncCoursePreferences();
        applyLearningCourseAvailability();
        await quizLoadHome();quizPageState.loaded=true;
      }catch(error){quizStatus("Quiz is not ready on this environment yet. "+(error.message||""),true);}
      finally{quizPageState.loading=false;}
    }
    quizEl("quizSignIn").addEventListener("click",()=>{quizEl("menuSignIn").click();});

    quizEl("quizHistory").addEventListener("click",event=>{const button=event.target.closest("[data-quiz-review]");if(button)quizReview(button.dataset.quizReview);});
    quizEl("quizResume").addEventListener("click",async()=>{try{const {data,error}=await quizCall("get_my_active_quiz");if(error)throw error;if(!data)throw new Error("No unfinished Quiz was found.");quizPageState.session=data;quizRenderSession();}catch(error){quizStatus(error.message,true);}});
    quizEl("quizQuestionArea").addEventListener("click",event=>{
      const typedSave=event.target.closest("[data-quiz-typed-save]");
      if(typedSave){quizSaveTypedAnswer();return;}
      const button=event.target.closest("[data-quiz-option]");if(button)quizChooseOption(button.dataset.quizOption);
    });
    quizEl("quizPrevious").addEventListener("click",()=>quizMove((quizPageState.session?.current_position||1)-1));
    quizEl("quizNext").addEventListener("click",()=>quizMove((quizPageState.session?.current_position||1)+1));
    quizEl("quizSubmit").addEventListener("click",quizSubmit);
    quizEl("quizAbandon").addEventListener("click",quizAbandon);
    quizEl("quizBackHome").addEventListener("click",async()=>{quizPageState.sessionView=false;await quizLoadHome();});
    quizEl("quizResultsContent").addEventListener("click",async event=>{if(event.target.closest("[data-quiz-review-close]")){const returnPage=quizPageState.returnPage||"quiz";quizPageState.result=null;quizPageState.returnPage="quiz";if(returnPage!=="quiz"){showPage(returnPage);return;}await quizLoadHome();}});
    quizEl("quizResultsHome").addEventListener("click",async()=>{const returnPage=quizPageState.returnPage||"quiz";quizPageState.result=null;quizPageState.returnPage="quiz";if(returnPage!=="quiz"){showPage(returnPage);return;}await quizLoadHome();});
    window.SwiftDictionaryQuiz = Object.freeze({
      deactivate() {
        document.body.classList.remove("quiz-focused","quiz-test-active");
        if (!quizPageState.sessionView && !quizPageState.result) {
          quizPageState.history = [];
          quizPageState.historyPage = 0;
          quizPageState.loaded = false;
          quizPageState.typedAnswersForReview = {};
          quizEl("quizHistory")?.replaceChildren();
        }
      }
    });
    window.addEventListener("swift-auth-updated",()=>{
      const nextUserId=currentUser?.id||null;
      // Supabase emits INITIAL_SESSION after page load. Do not reset a Quiz
      // session that the learner has already resumed when that same account's
      // delayed auth notification arrives. Reset only when identity changes.
      if(quizPageState.userId===nextUserId)return;
      document.body.classList.remove("quiz-focused","quiz-test-active");
      quizPageState={loaded:false,loading:false,userId:nextUserId,availability:null,session:null,sessionView:false,result:null,history:[],historyPage:0,saving:false,selectedReviewId:null,returnPage:"quiz",typedAnswersForReview:{}};
      if(location.hash==="#quiz")initialiseQuizPage();
    });


