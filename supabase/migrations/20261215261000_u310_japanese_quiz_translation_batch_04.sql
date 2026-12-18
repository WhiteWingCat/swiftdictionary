-- U3.10 Japanese Quiz translation batch 04.
-- Fourth source-backed translation tranche across the three existing courses.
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
('u31-en-adv-004',1,'ja',1,'最終章を読んで初めて、読者は題名の意味を理解しました。','「not until」が文頭に来ると、主節では助動詞を主語の前に置く倒置が使われます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-en-beg-004',1,'ja',1,'彼女はたいてい夕方に紅茶を飲みます。','習慣を表すときには現在形を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-en-int-004',1,'ja',1,'彼らはここに5年間住んでいます。','「for」は、5年間のような継続期間を表します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-004',1,'ja',1,'観察された傾向は、方法が異なるものの、先行研究と___しています。','「consistent with」は、完全に同一ではなくても、以前の研究結果と一致または整合していることを表します。','[{"id":"a","text":"完全に同一"},{"id":"b","text":"決定的"},{"id":"c","text":"一致している"},{"id":"d","text":"保証されている"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-beginner-004',1,'ja',1,'正しい語を選んでください：私は夕食後に宿題を___。','「do homework」は、宿題をすることを表す一般的な語の組み合わせです。','[{"id":"a","text":"作る"},{"id":"b","text":"取る"},{"id":"c","text":"する"},{"id":"d","text":"持つ"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-intermediate-004',1,'ja',1,'会議中、マヤはカスタマーサポートに関する重要な問題を___。','「raise an issue」は、問題や議題を人々の注意に向けるという意味です。','[{"id":"a","text":"提起した"},{"id":"b","text":"上昇した"},{"id":"c","text":"成長した"},{"id":"d","text":"持ち上げた"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-def-004',1,'ja',1,'「inversion」という語の意味として最も適切な定義はどれですか。','倒置は通常の語順を変えることで、フォーマルな英語では助動詞が主語の前に置かれることがあります。','[{"id":"a","text":"通常の語順を変え、助動詞を主語の前に置くことがある構文。"},{"id":"b","text":"文脈から分かる語を省略すること。"},{"id":"c","text":"接続詞で2つの独立節を結ぶこと。"},{"id":"d","text":"動詞を過去分詞形に変えること。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-beginner-def-004',1,'ja',1,'「comfortable」という語の意味として最も適切な定義はどれですか。','「comfortable」は、気持ちが落ち着き、身体的にも楽だと感じられる状態を表します。','[{"id":"a","text":"気持ちが落ち着き、身体的に楽だと感じられること。"},{"id":"b","text":"値段が高いこと。"},{"id":"c","text":"強い興奮を引き起こすこと。"},{"id":"d","text":"狭い場所に多くの人がいること。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-intermediate-def-004',1,'ja',1,'「clarification」という語の意味として最も適切な定義はどれですか。','「clarification」は、ある点をより明確に理解できるようにする追加情報や説明です。','[{"id":"a","text":"物事を理解しやすくする説明。"},{"id":"b","text":"物事を不確かにする発言。"},{"id":"c","text":"活動を中止する決定。"},{"id":"d","text":"将来の可能性についての説明。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course
('zh-en-a-academic-explanation-word-translation-02',1,'ja',1,'「概念」を意味する中国語の語はどれですか。','「概念」は、この課の語彙における正しい表現です。','[{"id":"o1","text":"gài niàn（概念）"},{"id":"o2","text":"yīn sù（要因）"},{"id":"o3","text":"lì zhèng（例証）"},{"id":"o4","text":"dìng yì（定義）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-asking-help-word-translation-01',1,'ja',1,'「どうぞ／招待する」を意味する中国語の語はどれですか。','「请」は、この課の語彙における正しい表現です。','[{"id":"o1","text":"kě yǐ（できる／してもよい）"},{"id":"o2","text":"méi guān xi（大丈夫／問題ない）"},{"id":"o3","text":"qǐng（どうぞ／招待する）"},{"id":"o4","text":"bāng máng（手伝う）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-i-ba-construction-sentence-01',1,'ja',1,'「ドアを閉めてください」という意味の中国語文はどれですか。','「请把门关上。」は、設問の英文に対応する自然な中国語表現です。','[{"id":"o1","text":"「私の自転車は雨で濡れました。」"},{"id":"o2","text":"「注意深く練習すれば、少しずつ上達します。」"},{"id":"o3","text":"「道は長かったけれど、私たちはそこまでたどり着きました。」"},{"id":"o4","text":"「ドアを閉めてください。」"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-adv-004',1,'ja',1,'この規定が発表されるやいなや、社会から広く{{blank}}を集めました。','「引起关注」は、人々の注意や関心を集めることを意味します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-beg-004',1,'ja',1,'「元気ですか？」は、近況を尋ねる一般的な挨拶です。','これは相手の様子を尋ねる一般的な挨拶の形です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-int-004',1,'ja',1,'辞書を1冊買いたいです。','本や辞書を数えるときには、量詞「本」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-a-academic-explanation-pinyin-04',1,'ja',1,'「学術的な説明と定義」というテーマで、「例证」の正しいピンインはどれですか。','「例证」の発音は lì zhèng です。','[{"id":"o1","text":"dìng yì（定義）"},{"id":"o2","text":"gài niàn（概念）"},{"id":"o3","text":"yīn sù（要因）"},{"id":"o4","text":"lì zhèng（例証）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-asking-help-pinyin-04',1,'ja',1,'「依頼と助けを求める」というテーマで、「没关系」の正しいピンインはどれですか。','「没关系」の発音は méi guān xi です。','[{"id":"o1","text":"kě yǐ（できる／してもよい）"},{"id":"o2","text":"méi guān xi（大丈夫／問題ない）"},{"id":"o3","text":"qǐng（どうぞ／招待する）"},{"id":"o4","text":"bāng máng（手伝う）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-i-aspect-contrast-pinyin-02',1,'ja',1,'「動作の状態とアスペクトの対比」というテーマで、「已经」のピンインはどれですか。','「已经」の発音は yǐ jīng です。','[{"id":"o1","text":"céng jīng（以前に／かつて）"},{"id":"o2","text":"zhèng zài（現在進行中で）"},{"id":"o3","text":"yǐ jīng（すでに）"},{"id":"o4","text":"hái méi（まだ〜していない）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course
('u31-ms-adv-004',1,'ja',1,'学術的な文章では、口語表現の使用を避けましょう。','学術的な文章では、標準的で正確な文体を使う必要があります。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-ms-beg-004',1,'ja',1,'「こんばんは」は夜の時間帯に使われます。','この挨拶は、夕方以降の時間帯に対応します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-ms-int-004',1,'ja',1,'彼らは一緒に決定を下しました。','「membuat keputusan」は、決定を下すという一般的な語の組み合わせです。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b012',1,'ja',1,'公式な報告書に使う、最も明確で文法的に正しい文を選んでください。','最初の文は、主語、述語、状況説明の語順が明確です。','[{"id":"a","text":"学校は月曜日に会議を開きます。"},{"id":"b","text":"学校側 月曜日 会議を 開く予定。"},{"id":"c","text":"会議は 学校側 月曜日 開催する。"},{"id":"d","text":"月曜日に 会議 学校側 開く予定。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b004',1,'ja',1,'「Murid itu membaca buku（その生徒は本を読む）」という文で、主語となる語句はどれですか。','「Murid itu」は、文で述べられている対象なので主語です。','[{"id":"a","text":"その生徒"},{"id":"b","text":"読む"},{"id":"c","text":"本"},{"id":"d","text":"本を読む"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b009',1,'ja',1,'正しい動詞形を選んでください：「Kakak ___ surat itu.（姉／兄はその手紙を___）」','この能動文では「menulis」が適切な動詞です。','[{"id":"a","text":"書く"},{"id":"b","text":"書き記す"},{"id":"c","text":"書かれる"},{"id":"d","text":"偶然書かれている"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1')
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
