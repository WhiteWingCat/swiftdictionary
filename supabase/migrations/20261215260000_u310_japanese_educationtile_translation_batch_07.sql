-- U3.10 Japanese EducationTile translation batch 07.
-- Seventh balanced source-backed sample for each existing course/type/difficulty.
begin;

insert into private.educationtile_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,hint_text,explanation_text,option_translations,
 status,automated_qa_status,translation_method,automated_qa_version
) values
('et-en-en-native-zh-b-15',1,'ja',1,'英文を完成させてください：No sooner had the discussion begun {{blank}} the fire alarm sounded.','「no sooner ... than」の決まった相関表現を確認してください。','正しい構文は「no sooner ... than」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-03',1,'ja',1,'次の英文の空欄に入る前置詞を補ってください：My brother is interested {{blank}} learning Japanese.',null,'形容詞「interested」の後には前置詞「in」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-09',1,'ja',1,'次の英文を完成させてください：If I {{blank}} more time, I would revise the final section.',null,'第二条件文では、if 節に過去形を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-27',1,'ja',1,'英単語を完成させてください：mi＿co＿c＿pt＿on（誤った考えや信念）。',null,'完成する単語は「misconception」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-07',1,'ja',1,'英単語を完成させてください：sc＿＿ol（生徒が学ぶ場所）。',null,'完成する単語は「school」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-17',1,'ja',1,'英単語を完成させてください：op＿o＿t＿n＿ty（何かをするのに適した機会）。',null,'完成する単語は「opportunity」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-15',1,'ja',1,'文法的に正しい英文はどれですか。','ここでは、標準的な形式で「neither」を単数として扱う点に注目してください。','標準的な形式では、この文の「neither」は単数として扱います。','[{"id":"a","text":"Neither of the answers are correct.（どちらの答えも正しくありません）"},{"id":"b","text":"Neither of the answers is correct.（どちらの答えも正しくありません）"},{"id":"c","text":"Neither answers is correct.（どちらの答えも正しくありません）"},{"id":"d","text":"Neither of answers are correct.（どちらの答えも正しいです）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-03',1,'ja',1,'複数形を正しく使っている英文はどれですか。',null,'「child」の不規則な複数形は「children」です。','[{"id":"a","text":"Two child are playing.（子どもが2人遊んでいます）"},{"id":"b","text":"Two children are playing.（子どもが2人遊んでいます）"},{"id":"c","text":"Two childs are playing.（子どもが2人遊んでいます）"},{"id":"d","text":"Two childrens are playing.（子どもが2人遊んでいます）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-09',1,'ja',1,'過去の出来事を正しく表している英文はどれですか。',null,'「yesterday」は過去を示すため、過去形の「visited」を使います。','[{"id":"a","text":"We visit the museum yesterday.（私たちは昨日博物館を訪れます）"},{"id":"b","text":"We visited the museum yesterday.（私たちは昨日博物館を訪れました）"},{"id":"c","text":"We visiting the museum yesterday.（私たちは昨日博物館を訪れている）"},{"id":"d","text":"We visits the museum yesterday.（私たちは昨日博物館を訪れます）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-27',1,'ja',1,'「data」は、現代英語のあらゆる文脈で必ず複数扱いの動詞を取ります。正しいですか、それとも間違いですか。',null,'「data」は一般的な用法では集合的な単数名詞として扱われることもありますが、専門的な文脈では複数扱いもよく見られます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-07',1,'ja',1,'前置詞「at」は、正確な時刻とともによく使われます。正しいですか、それとも間違いですか。',null,'「at 7.30」や「at noon」のように、正確な時刻には「at」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-17',1,'ja',1,'「fewer」は一般に、数えられる複数名詞とともに使われます。正しいですか、それとも間違いですか。',null,'「fewer errors」「fewer people」は標準的な用例です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-advanced-08',1,'ja',1,'文を完成させてください：この都市には{{blank}}な交通手段が必要です。',null,'空欄に入る中国語は「可持续」（持続可能な）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-beginner-07',1,'ja',1,'文を完成させてください：中国語の「巴士将在中午{{blank}}。」',null,'空欄に入る中国語は「到达」（到着する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-intermediate-07',1,'ja',1,'文を完成させてください：報告書には明確な{{blank}}が含まれています。',null,'空欄に入る中国語は「证据」（証拠）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-advanced-07',1,'ja',1,'中国語の語句を完成させてください：观＿（物事を見たり理解したりする特定の視点）。',null,'完成する語句は「观点」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-beginner-07',1,'ja',1,'中国語の語句を完成させてください：到＿（ある場所に着くこと）。',null,'完成する語句は「到达」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-intermediate-07',1,'ja',1,'中国語の語句を完成させてください：证＿（意見や結論を裏付ける事実や資料）。',null,'完成する語句は「证据」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-advanced-07',1,'ja',1,'「物事を見たり理解したりする特定の視点」を意味する中国語はどれですか。',null,'「观点」は、物事を見たり理解したりする特定の視点を意味します。','[{"id":"a","text":"可持续（持続可能な）"},{"id":"b","text":"可信（信頼できる）"},{"id":"c","text":"观点（見解・視点）"},{"id":"d","text":"区分（区別する）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-beginner-07',1,'ja',1,'「ある場所に着くこと」を意味する中国語はどれですか。',null,'「到达」は、ある場所に着くことを意味します。','[{"id":"a","text":"安静（静かな）"},{"id":"b","text":"饥饿（空腹の）"},{"id":"c","text":"到达（到着する）"},{"id":"d","text":"天气（天気）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-intermediate-07',1,'ja',1,'「意見や結論を裏付ける事実や資料」を意味する中国語はどれですか。',null,'「证据」は、意見や結論を裏付ける事実や資料を意味します。','[{"id":"a","text":"减少（減らす）"},{"id":"b","text":"需要（必要とする）"},{"id":"c","text":"证据（証拠）"},{"id":"d","text":"防止（防ぐ）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-advanced-07',1,'ja',1,'「观点」は「物事を見たり理解したりする特定の視点」という意味です。正しいですか、それとも間違いですか。',null,'「观点」は、物事を見たり理解したりする特定の視点という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-beginner-07',1,'ja',1,'「到达」は「ある場所に着く」という意味です。正しいですか、それとも間違いですか。',null,'「到达」は、ある場所に着くという意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-intermediate-07',1,'ja',1,'「证据」は「意見や結論を裏付ける事実や資料」という意味です。正しいですか、それとも間違いですか。',null,'「证据」は、意見や結論を裏付ける事実や資料という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-advanced-07',1,'ja',1,'文を完成させてください：旅の経験はあなたの{{blank}}を変えることがあります。',null,'空欄に入るマレー語は「perspektif」（視点）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-zh-b-b-001',1,'ja',1,'文を完成させてください：母は野菜を{{blank}}で買います。',null,'空欄に入るマレー語は「pasar」（市場）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-b-07',1,'ja',1,'文を完成させてください：その申請書は金曜日{{blank}}に提出する必要があります。',null,'空欄に入るマレー語は「sebelum」（〜より前に）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-advanced-07',1,'ja',1,'マレー語の単語を完成させてください：persp＿ktif（物事を見る特定の方法や視点）。',null,'完成する単語は「perspektif」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-beginner-07',1,'ja',1,'マレー語の単語を完成させてください：ti＿a（ある場所に着くこと）。',null,'完成する単語は「tiba」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-intermediate-07',1,'ja',1,'マレー語の単語を完成させてください：bu＿ti（結論を裏付ける事実や情報）。',null,'完成する単語は「bukti」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-advanced-07',1,'ja',1,'「物事を見る特定の方法や視点」を意味するマレー語はどれですか。',null,'「perspektif」は、物事を見る特定の方法や視点を意味します。','[{"id":"a","text":"mampan（持続可能な）"},{"id":"b","text":"boleh dipercayai（信頼できる）"},{"id":"c","text":"perspektif（視点）"},{"id":"d","text":"membezakan（区別する）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-beginner-07',1,'ja',1,'「ある場所に着くこと」を意味するマレー語はどれですか。',null,'「tiba」は、ある場所に着くことを意味します。','[{"id":"a","text":"senyap（静かな）"},{"id":"b","text":"lapar（空腹の）"},{"id":"c","text":"tiba（到着する）"},{"id":"d","text":"cuaca（天気）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-intermediate-07',1,'ja',1,'「結論を裏付ける事実や情報」を意味するマレー語はどれですか。',null,'「bukti」は、結論を裏付ける事実や情報を意味します。','[{"id":"a","text":"mengurangkan（減らす）"},{"id":"b","text":"memerlukan（必要とする）"},{"id":"c","text":"bukti（証拠）"},{"id":"d","text":"mencegah（防ぐ）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-advanced-07',1,'ja',1,'「perspektif」は「物事を見る特定の方法や視点」という意味です。正しいですか、それとも間違いですか。',null,'「perspektif」は、物事を見る特定の方法や視点という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-beginner-07',1,'ja',1,'「tiba」は「ある場所に着く」という意味です。正しいですか、それとも間違いですか。',null,'「tiba」は、ある場所に着くという意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-intermediate-07',1,'ja',1,'「bukti」は「結論を裏付ける事実や情報」という意味です。正しいですか、それとも間違いですか。',null,'「bukti」は、結論を裏付ける事実や情報という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1');

commit;
