-- U3.10 Japanese Quiz translation batch 03.
-- Third source-backed Japanese translation tranche across the three existing courses.
begin;

insert into private.quiz_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,explanation_text,option_translations,status,
 automated_qa_status,translation_method,automated_qa_version
)
select
 batch.question_id,batch.question_revision,batch.target_language_code,batch.translation_revision,
 batch.prompt_text,batch.explanation_text,batch.option_translations::jsonb,batch.status,
 batch.automated_qa_status,batch.translation_method,batch.automated_qa_version
from (values
-- English course
('u31-en-adv-003',1,'ja',1,'すべての数値を確認して初めて、分析担当者は報告書を公表しました。','前置きの表現が「only after」の場合、主節では助動詞を主語の前に置く倒置が使われます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-en-beg-003',1,'ja',1,'その店は毎朝9時に開店します。','単数形の主語には、三人称単数の動詞形を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-en-int-003',1,'ja',1,'昨年より前に、私はペナンを一度も訪れたことがありませんでした。','過去のある時点より前の経験を表すには、過去分詞と「had」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-003',1,'ja',1,'標本数が限られているため、調査結果は___解釈すべきです。','「cautiously」は、限られた証拠から過度に確信的な結論を出さないことを示します。','[{"id":"a","text":"普遍的に"},{"id":"b","text":"慎重に"},{"id":"c","text":"決定的に"},{"id":"d","text":"文字どおりに"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-beginner-003',1,'ja',1,'朝食を食べることを表す一般的な表現はどれですか。','朝の食事をすることは、一般に「have breakfast」と表現します。','[{"id":"a","text":"朝食を作る"},{"id":"b","text":"朝食を食べる"},{"id":"c","text":"朝食をする"},{"id":"d","text":"朝食を調理する"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-intermediate-003',1,'ja',1,'期限までに仕事を完了することを意味する動詞はどれですか：「___ the deadline」。','「meet the deadline」は、求められた期限までに仕事を終えるという意味です。','[{"id":"a","text":"達成する／満たす"},{"id":"b","text":"逃す"},{"id":"c","text":"延長する"},{"id":"d","text":"取り消す"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-def-003',1,'ja',1,'「hedging」という語の意味として最も適切な定義はどれですか。','「hedging」は、「may」や「suggests」のような慎重な表現を使い、適切な不確実性を示すことです。','[{"id":"a","text":"主張を絶対的・確定的にしない表現を使うこと。"},{"id":"b","text":"主張を強く聞こえるように繰り返すこと。"},{"id":"c","text":"文を疑問文に変えること。"},{"id":"d","text":"議論からすべての裏付けとなる証拠を取り除くこと。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-beginner-def-003',1,'ja',1,'「crowded」という語の意味として最も適切な定義はどれですか。','「crowded」は、多くの人が近くに集まり、空間に余裕が少ない場所を表します。','[{"id":"a","text":"人が多く、空いている場所がほとんどないこと。"},{"id":"b","text":"静かで、ほとんど人がいないこと。"},{"id":"c","text":"場所から場所へ簡単に運べること。"},{"id":"d","text":"見た目が魅力的なこと。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-intermediate-def-003',1,'ja',1,'「collocation」という語の意味として最も適切な定義はどれですか。','「collocation」は、「make a decision」のように、自然に、または一般的に一緒に使われる語の組み合わせです。','[{"id":"a","text":"よく一緒に使われる語の組み合わせ。"},{"id":"b","text":"別の語と反対の意味を持つ語。"},{"id":"c","text":"動詞のない文。"},{"id":"d","text":"すべての複数名詞に適用される綴りの規則。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course
('zh-en-a-academic-explanation-word-translation-01',1,'ja',1,'「定義」を意味する中国語の語はどれですか。','「定义」は、この課の語彙における正しい表現です。','[{"id":"o1","text":"dìng yì（定義）"},{"id":"o2","text":"gài niàn（概念）"},{"id":"o3","text":"yīn sù（要因）"},{"id":"o4","text":"lì zhèng（例証）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-asking-help-sentence-02',1,'ja',1,'「请」はどのような場面で使いますか。','「你会在什么情况下使用“请”？ 」は、設問の英文に対応する自然な中国語表現です。','[{"id":"o1","text":"「银行」はどのような場面で使いますか。"},{"id":"o2","text":"「电话」はどのような場面で使いますか。"},{"id":"o3","text":"「请」はどのような場面で使いますか。"},{"id":"o4","text":"「高」はどのような場面で使いますか。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-i-aspect-contrast-word-translation-02',1,'ja',1,'「すでに」を意味する中国語の語はどれですか。','「已经」は、この課の語彙における正しい表現です。','[{"id":"o1","text":"zhèng zài（現在進行中で）"},{"id":"o2","text":"yǐ jīng（すでに）"},{"id":"o3","text":"hái méi（まだ〜していない）"},{"id":"o4","text":"céng jīng（以前に／かつて）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-adv-003',1,'ja',1,'ただ不満を言うのではなく、積極的に解決策を探しましょう。','「解决办法」は、問題を処理するときによく使われる表現です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-beg-003',1,'ja',1,'故郷を紹介するときは、「私はマレーシア出身です」と言えます。','「来自」は、人がどこから来たのかを示します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-int-003',1,'ja',1,'入口には自転車が2台停まっています。','「辆」は、自動車や自転車などの乗り物を数える量詞です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-a-academic-explanation-pinyin-03',1,'ja',1,'「学術的な説明と定義」というテーマで、「因素」の正しいピンインはどれですか。','「因素」の発音は yīn sù です。','[{"id":"o1","text":"yīn sù（要因）"},{"id":"o2","text":"lì zhèng（例証）"},{"id":"o3","text":"dìng yì（定義）"},{"id":"o4","text":"gài niàn（概念）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-asking-help-pinyin-03',1,'ja',1,'「依頼と助けを求める」というテーマで、「可以」の正しいピンインはどれですか。','「可以」の発音は kě yǐ です。','[{"id":"o1","text":"qǐng（どうぞ／招待する）"},{"id":"o2","text":"bāng máng（手伝う）"},{"id":"o3","text":"kě yǐ（できる／してもよい）"},{"id":"o4","text":"méi guān xi（大丈夫／問題ない）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-i-aspect-contrast-pinyin-01',1,'ja',1,'「動作の状態とアスペクトの対比」というテーマで、「正在」のピンインは何ですか。','「正在」の発音は zhèng zài です。','[{"id":"o1","text":"yǐ jīng（すでに）"},{"id":"o2","text":"hái méi（まだ〜していない）"},{"id":"o3","text":"céng jīng（以前に／かつて）"},{"id":"o4","text":"zhèng zài（現在進行中で）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course
('u31-ms-adv-003',1,'ja',1,'「mohon」は、公式な手紙でより適切に使われる語です。','「mohon」は、公式な手続きや書簡でよく使われます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-ms-beg-003',1,'ja',1,'「Apa khabar?」への一般的な返答は「元気です、ありがとう」です。','この表現は、良好な状態を伝えます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-ms-int-003',1,'ja',1,'語根「ambil」から作られる能動態の動詞は「{{blank}}」です。','語根が母音で始まる場合、meN- 接頭辞は meng- の形になります。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b011',1,'ja',1,'対比を示すのに最も適切な談話標識を選んでください：「その提案はコストを節約します。___、実施には時間がかかります。」','「Walau bagaimanapun」は、異なる情報や対照的な情報を導入します。','[{"id":"a","text":"しかしながら"},{"id":"b","text":"さらに"},{"id":"c","text":"次に"},{"id":"d","text":"例えば"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b003',1,'ja',1,'現在住んでいる場所を表す文はどれですか。','「Saya tinggal di …」は、現在住んでいる場所を表します。','[{"id":"a","text":"私はイポーに住んでいます。"},{"id":"b","text":"私はイポー出身です。"},{"id":"c","text":"私はイポーへ行きます。"},{"id":"d","text":"私はイポーが好きです。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b008',1,'ja',1,'通常の文で、重複形「buku-buku」はどのような機能を持ちますか。','「buku-buku」のような完全な重複形は、通常、複数を表します。','[{"id":"a","text":"本が1冊より多いこと。"},{"id":"b","text":"小さな本であること。"},{"id":"c","text":"新しい本であること。"},{"id":"d","text":"先生の所有物である本であること。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1')
) as batch(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,explanation_text,option_translations,status,
 automated_qa_status,translation_method,automated_qa_version
)
where exists (
 select 1 from private.quiz_question_bank q
 where q.question_id=batch.question_id
   and q.revision=batch.question_revision
   and q.status='approved'
);

commit;
