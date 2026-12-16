-- U3.10 Japanese Quiz translation batch 02.
-- Second source-backed translation tranche across the existing courses.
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
-- English course (en-zh canonical source rows)
('u31-en-adv-002',1,'ja',1,'いかなる場合も、機密ファイルをチーム外と共有してはなりません。','「under no circumstances」の後では、助動詞を主語の前に置く倒置が使われます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-en-beg-002',1,'ja',1,'助動詞「does」の後に使う「goes」の基本形は{{blank}}です。','「does」の後では、主動詞に三人称単数の語尾を付けず、基本形を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-en-int-002',1,'ja',1,'彼女は2021年からこの会社で働いています。','「since」は、現在まで続く動作の開始時点を示します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-002',1,'ja',1,'その違いは、標本のばらつきに部分的に起因している可能性があります。','「partly attributable to」は、唯一の原因だと断定せず、考えられる要因の一つを示します。','[{"id":"a","text":"確実に〜が原因である"},{"id":"b","text":"完全に〜によって引き起こされた"},{"id":"c","text":"部分的に〜に起因する"},{"id":"d","text":"疑いなく説明された"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-beginner-002',1,'ja',1,'しばらく仕事を中断して休むことを意味する表現はどれですか。','「take a break」は、短い休憩を取るときの標準的な表現です。','[{"id":"a","text":"休憩を作る"},{"id":"b","text":"休憩をする"},{"id":"c","text":"休憩を取る"},{"id":"d","text":"休憩を保つ"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-intermediate-002',1,'ja',1,'屋外イベントは、___雨のため中止になりました。','英語では、雨が大量に降ることを「heavy rain」と表現します。','[{"id":"a","text":"激しい"},{"id":"b","text":"強力な"},{"id":"c","text":"厚い"},{"id":"d","text":"固体の"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-def-002',1,'ja',1,'「infer」という語の意味として最も適切な定義はどれですか。','「infer」は、証拠や手掛かり、推論に基づいて結論を導くことです。','[{"id":"a","text":"証拠や手掛かりから結論を導くこと。"},{"id":"b","text":"考えを直接述べずに示唆すること。"},{"id":"c","text":"報告書から情報を削除すること。"},{"id":"d","text":"発言の確実性を弱めること。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-beginner-def-002',1,'ja',1,'「beautiful」という語の意味として最も適切な定義はどれですか。','「beautiful」は、見た目がとても魅力的であることを表します。','[{"id":"a","text":"見た目がとても魅力的なこと。"},{"id":"b","text":"人や活動で混み合っていること。"},{"id":"c","text":"食べたり飲んだりしておいしいこと。"},{"id":"d","text":"体をリラックスさせること。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-intermediate-def-002',1,'ja',1,'句動詞「put off」の意味として最も適切な定義はどれですか。','「put off」は、出来事や活動を延期する、または遅らせるという意味です。','[{"id":"a","text":"何かを後の時点まで延期すること。"},{"id":"b","text":"何かを予定より早く完了すること。"},{"id":"c","text":"何かを明確に説明すること。"},{"id":"d","text":"招待を受け入れること。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course (zh-en canonical source rows)
('zh-en-a-academic-explanation-sentence-02',1,'ja',1,'「学術的な説明と定義」という文脈で、「正確な表現を選ぶことは、正式な場面や複雑な文脈で重要です」という意味の中国語文はどれですか。','「在正式或复杂的语境中，选择准确的表达很重要。」は、設問の英文に対応する自然な中国語表現です。','[{"id":"o1","text":"「正式な場面や複雑な文脈では、正確な表現を選ぶことが重要です。」"},{"id":"o2","text":"「私の携帯電話は弟に持っていかれました。」"},{"id":"o3","text":"「さらに、データを確認する必要があります。」"},{"id":"o4","text":"「間違いに気づいたらすぐに修正するのも、失敗を未然に防ぐ方法です。」"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-asking-help-sentence-01',1,'ja',1,'「少し手伝っていただけますか」という意味の中国語文はどれですか。','「请你帮我一下，好吗？」は、設問の英文に対応する自然な中国語表現です。','[{"id":"o1","text":"「彼女は親切で、仕事にも真面目です。」"},{"id":"o2","text":"「薬を買いに薬局へ行きます。」"},{"id":"o3","text":"「メッセージを送ってもよいですか。」"},{"id":"o4","text":"「少し手伝っていただけますか。」"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-i-aspect-contrast-word-translation-01',1,'ja',1,'「現在進行中であること」を意味する中国語の語はどれですか。','「正在」は、動作が現在進行中であることを表します。','[{"id":"o1","text":"曾经（以前に／かつて）"},{"id":"o2","text":"正在（現在進行中で）"},{"id":"o3","text":"已经（すでに）"},{"id":"o4","text":"还没（まだ〜していない）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-adv-002',1,'ja',1,'資料を注意深く照合して初めて、不必要な{{blank}}を避けることができます。','「疏漏」は、不注意によって見落としたり、誤りが生じたりすることを指します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-beg-002',1,'ja',1,'友人が大学に合格したと聞いたら、「あなたの合格を本当にうれしく思います！」と言えます。','「高兴」は、うれしい、楽しいという意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-int-002',1,'ja',1,'先生は生徒一人ひとりに練習用紙を1枚配りました。','紙を数えるときには、量詞「张」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-a-academic-explanation-pinyin-02',1,'ja',1,'「学術的な説明と定義」という課で、「概念」のピンインはどれですか。','「概念」の発音は gài niàn です。','[{"id":"o1","text":"dìng yì（定義）"},{"id":"o2","text":"gài niàn（概念）"},{"id":"o3","text":"yīn sù（要因）"},{"id":"o4","text":"lì zhèng（例証）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-asking-help-pinyin-02',1,'ja',1,'「依頼と助けを求める」という課で、「帮忙」のピンインはどれですか。','「帮忙」の発音は bāng máng です。','[{"id":"o1","text":"kě yǐ（できる／してもよい）"},{"id":"o2","text":"méi guān xi（大丈夫／問題ない）"},{"id":"o3","text":"qǐng（どうぞ／招待する）"},{"id":"o4","text":"bāng máng（手伝う）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-extra-02',3,'ja',1,'話し手が毎朝行っている運動習慣を表す文はどれですか。','「每天早上」は毎朝という決まった時間を示し、「跑步」は走ることを表します。','[{"id":"o1","text":"「私は毎朝走ります。」"},{"id":"o2","text":"不自然な中国語の語順：「私は走る、毎朝、毎日。」"},{"id":"o3","text":"不自然な中国語の語順：「毎日、私は走る、朝。」"},{"id":"o4","text":"不自然な中国語の語順：「私は朝走る、毎日。」"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course (ms-en canonical source rows)
('u31-ms-adv-002',1,'ja',1,'言語使用の文体は、コミュニケーションの{{blank}}に合わせる必要があります。','言語使用の文体は、目的、対象読者、コミュニケーションの文脈によって決まります。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-ms-beg-002',1,'ja',1,'部屋に入る許可を求めるときは、「入ってもよろしいですか」と言うことができます。','「masuk」は、空間や部屋に入ることを意味します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-ms-int-002',1,'ja',1,'語根「sapu」から正しく派生する形は「{{blank}}」です。','meN- 接頭辞が付くと、語根の最初の s が変化します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b010',1,'ja',1,'行政機関に正式なメールを書く場合、最も適切な依頼の書き出しはどれですか。','「Saya ingin memohon…」は、フォーマルで丁寧な語調を保つ表現です。','[{"id":"a","text":"「この件について、さらに詳しい情報をお願いしたく存じます。」"},{"id":"b","text":"「ねえ、そのことを教えて。」"},{"id":"c","text":"「今すぐ答えなければならない。」"},{"id":"d","text":"「それについて知りたい。」"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b002',1,'ja',1,'あなたが手伝った後、相手が「Terima kasih」と言いました。適切な返事はどれですか。','「Sama-sama」は「ありがとう」に対する一般的な返事です。','[{"id":"a","text":"どういたしまして"},{"id":"b","text":"お元気ですか"},{"id":"c","text":"おはようございます"},{"id":"d","text":"許してください"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b007',1,'ja',1,'適切な語を選んでください：「seekor ___」。','「ekor」は、猫などの動物を数えるときに使う助数詞です。','[{"id":"a","text":"猫"},{"id":"b","text":"鉛筆"},{"id":"c","text":"本"},{"id":"d","text":"机"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1')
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
