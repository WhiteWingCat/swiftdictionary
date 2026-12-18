-- U3.10 Japanese Quiz translation batch 01.
-- The overlay changes prompt/choice/explanation language only; answer language and keys stay canonical.
-- Insert only when the exact source revision is still approved in this environment; stale/retired Staging rows are skipped without changing source data.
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
-- English course (en-zh canonical source rows; only English-answer question types)
('u31-en-adv-001',1,'ja',1,'証拠について、これほど慎重な分析を目にすることはめったにありません。','「rarely」のような否定的な副詞の後では、助動詞を主語の前に置く倒置が使われます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-en-beg-001',1,'ja',1,'現在形では、動詞「travel」の三人称単数形は{{blank}}です。','三人称単数の現在形を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-en-int-001',1,'ja',1,'私たちが到着した時には、映画はすでに{{blank}}始まっていました。','より前に起きた過去の出来事には過去完了形を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-001',1,'ja',1,'次の主張を断定しすぎずに述べるのに、最も適切な動詞はどれですか。「初期の結果は、新しい工程によって遅延が減る可能性を___。」','「suggest」は決定的な証明を主張せず、可能性のある解釈を示します。','[{"id":"a","text":"証明する"},{"id":"b","text":"示唆する"},{"id":"c","text":"保証する"},{"id":"d","text":"確立する"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-beginner-001',1,'ja',1,'正しい動詞を選んでください：疲れているときは、誰でも間違いを___ことがあります。','自然な語の組み合わせは「make a mistake」です。','[{"id":"a","text":"する"},{"id":"b","text":"取る"},{"id":"c","text":"（間違いを）する"},{"id":"d","text":"持つ"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-intermediate-001',1,'ja',1,'新しい研修プログラムは、従業員のコミュニケーション能力の向上に役立つはずです。','自然な語の組み合わせは「make progress」です。','[{"id":"a","text":"行う"},{"id":"b","text":"取る"},{"id":"c","text":"進歩を遂げる"},{"id":"d","text":"持つ"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-def-001',1,'ja',1,'「imply」という語の意味として最も適切な定義はどれですか。','「imply」は、考えを明言せずに間接的に伝えることです。','[{"id":"a","text":"何かを直接述べずに示唆すること。"},{"id":"b","text":"入手可能な証拠から結論を導くこと。"},{"id":"c","text":"考えを公然と拒否すること。"},{"id":"d","text":"発言を一語一句繰り返すこと。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-beginner-def-001',1,'ja',1,'「exciting」という語の意味として最も適切な定義はどれですか。','「exciting」は、強い関心や熱意、期待を生み出すものを表します。','[{"id":"a","text":"強い関心や熱意を引き起こすこと。"},{"id":"b","text":"人を眠く、落ち着いた気分にさせること。"},{"id":"c","text":"人が多く、空間にほとんど余裕がないこと。"},{"id":"d","text":"とても心地よい味がすること。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-intermediate-def-001',1,'ja',1,'句動詞「give up」の意味として最も適切な定義はどれですか。','「give up」は、何かをしようとするのをやめる、または何かをやめるという意味です。','[{"id":"a","text":"何かをしようとするのをやめること。"},{"id":"b","text":"活動を延期すること。"},{"id":"c","text":"新しいことを発見すること。"},{"id":"d","text":"困難があっても続けること。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course (zh-en canonical source rows)
('zh-en-a-academic-explanation-sentence-01',1,'ja',1,'この文章では、言語変化における3つの主な要因について論じます。','「本文将讨论语言变化的三个主要因素。」は、設問の英文に対応する自然な中国語表現です。','[{"id":"o1","text":"呼称は人間関係や状況によって変化します。"},{"id":"o2","text":"この文章では、言語変化における3つの主な要因について論じます。"},{"id":"o3","text":"修正後、文の意味がより明確になりました。"},{"id":"o4","text":"コストと実際の成果を比較する必要があります。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-actions-translation-01',1,'ja',1,'「私は中国語を学びたいです」という意味の文はどれですか。','「想」は意志を表し、「学习中文」は中国語を学ぶことを表します。この2つを組み合わせると、中国語を学びたいという意味になります。','[{"id":"o1","text":"私は中国語を勉強しています。"},{"id":"o2","text":"私は中国語を学びたいです。"},{"id":"o3","text":"私は中国語を勉強しません。"},{"id":"o4","text":"私は中国語を読みたいです。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-i-aspect-contrast-sentence-01',1,'ja',1,'彼は会議中で、まだ戻ってきていません。','「他正在开会，还没有回来。」は、設問の英文に対応する自然な中国語表現です。','[{"id":"o1","text":"私たちは決断する必要があります。"},{"id":"o2","text":"テーブルの上に本が2冊あります。"},{"id":"o3","text":"彼は会議中で、まだ戻ってきていません。"},{"id":"o4","text":"この録音は聞き取れます。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-adv-001',1,'ja',1,'天候が悪いにもかかわらず、行事は{{blank}}開催されました。','「如期」は、予定された時刻どおりに行われることを表します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-beg-001',1,'ja',1,'廊下でうっかりクラスメートにぶつかったときは、すぐに「{{blank}}」と言いましょう。','「对不起」は謝罪を表し、誤って人にぶつかったときに使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-zh-int-001',1,'ja',1,'この店は新しい机を3台買いました。','量詞「张」は、机や紙などの平らな物を数えるときによく使われます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-a-academic-explanation-pinyin-01',1,'ja',1,'「学術的な説明と定義」というテーマで、「定义」のピンインは何ですか。','「定义」の発音は dìng yì です。','[{"id":"o1","text":"yīn sù（要因）"},{"id":"o2","text":"lì zhèng（例証）"},{"id":"o3","text":"dìng yì（定義）"},{"id":"o4","text":"gài niàn（概念）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-asking-help-pinyin-01',1,'ja',1,'「依頼と助けを求める」というテーマで、「请」のピンインは何ですか。','「请」の発音は qǐng です。','[{"id":"o1","text":"qǐng（どうぞ／招待する）"},{"id":"o2","text":"bāng máng（手伝う）"},{"id":"o3","text":"kě yǐ（できる／してもよい）"},{"id":"o4","text":"méi guān xi（大丈夫／問題ない）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-extra-01',3,'ja',1,'話し手が実際に経験したことがあると示すために使われる助詞はどれですか。','「过」は動詞「去」の後に置かれ、以前に北京へ行った経験を表します。文末の「吗」は文をはい／いいえで答える疑問文にします。','[{"id":"o1","text":"过（過去の経験を表す）"},{"id":"o2","text":"了（完了した変化や動作を表す）"},{"id":"o3","text":"着（継続中の状態を表す）"},{"id":"o4","text":"的（修飾語と名詞をつなぐ）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course (ms-en canonical source rows)
('u31-ms-adv-001',1,'ja',1,'公式な文章では、人称代名詞を{{blank}}に使用する必要があります。','人称代名詞を一貫して使うことで、適切な文体が保たれます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-ms-beg-001',1,'ja',1,'午後1時には、「Selamat {{blank}}」というあいさつで友人に声をかけます。','「tengah hari」は正午から午後の早い時間帯を指します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('u31-ms-int-001',1,'ja',1,'動詞「tulis」に meN- 接頭辞を正しく付けると、「{{blank}}」になります。','meN- 接頭辞は、語根の最初の文字に応じて形が変わります。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b005',1,'ja',1,'同じ事柄について2つの情報源が異なる数値を示している場合、最も適切な対応は何ですか。','数値は、確認可能な元の情報源と方法に基づいて比較する必要があります。','[{"id":"a","text":"方法、日付、元データの出典を確認する。"},{"id":"b","text":"最も大きい数値を選ぶ。"},{"id":"c","text":"両方の情報源を無視する。"},{"id":"d","text":"確認せずに数値を組み合わせる。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b001',1,'ja',1,'午前8時に教室に着きました。最も適切なあいさつはどれですか。','「Selamat pagi」は朝に使うあいさつです。','[{"id":"a","text":"おはようございます"},{"id":"b","text":"おやすみなさい"},{"id":"c","text":"さようなら"},{"id":"d","text":"どういたしまして"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b006',1,'ja',1,'語根「tulis」から meN- 接頭辞を付けて正しく作られた動詞はどれですか。','標準的な形は「menulis」です。','[{"id":"a","text":"menulis（書く）"},{"id":"b","text":"metulis（標準的でない形）"},{"id":"c","text":"memtulis（接頭辞の誤った形）"},{"id":"d","text":"mengtulis（子音の組み合わせが誤っている形）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1')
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
