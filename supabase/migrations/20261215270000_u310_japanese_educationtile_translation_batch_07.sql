-- U3.10 Japanese EducationTile translation batch 07.
-- Seventh balanced sample for each existing course/type/difficulty.
begin;

insert into private.educationtile_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,hint_text,explanation_text,option_translations,
 status,automated_qa_status,translation_method,automated_qa_version
) values
-- English course
('et-en-en-native-zh-b-15',1,'ja',1,'議論が始まるやいなや、火災警報が鳴りました。',null,'「no sooner…than」は、ある出来事の直後に別の出来事が起きたことを表します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-03',1,'ja',1,'私の兄は日本語を学ぶことに興味があります。',null,'形容詞「interested」の後には前置詞「in」が続きます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-09',1,'ja',1,'もっと時間があれば、最後のセクションを見直すのですが。',null,'第二条件文では、if 節に過去形を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-27',1,'ja',1,'英単語を完成させてください：mi＿co＿c＿pt＿on（誤った考えや信念）。',null,'完成した単語は「misconception」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-07',1,'ja',1,'英単語を完成させてください：sc＿＿ol（生徒が学ぶ場所）。',null,'完成した単語は「school」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-17',1,'ja',1,'英単語を完成させてください：op＿o＿t＿n＿ty（何かをするのに適した機会）。',null,'完成した単語は「opportunity」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-15',1,'ja',1,'文法的に正しい文はどれですか。',null,'標準的なフォーマル英語では、この用法の「neither」は単数として扱います。','[{"id":"a","text":"どちらの答えも正しくありません（複数形の動詞を使用）。"},{"id":"b","text":"どちらの答えも正しくありません（単数形の動詞を使用）。"},{"id":"c","text":"どちらの答えも正しくありません（of the の欠落）。"},{"id":"d","text":"どちらの答えも正しくありません（the の欠落）。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-03',1,'ja',1,'複数形を正しく使っている文はどれですか。',null,'「child」の不規則な複数形は「children」です。','[{"id":"a","text":"2人の子どもが遊んでいます（誤った複数形）。"},{"id":"b","text":"2人の子どもが遊んでいます。"},{"id":"c","text":"2人の子どもが遊んでいます（誤った複数形）。"},{"id":"d","text":"2人の子どもが遊んでいます（誤った複数形）。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-09',1,'ja',1,'過去の出来事を正しく述べている文はどれですか。',null,'「yesterday」は過去を示すため、過去形の「visited」を使います。','[{"id":"a","text":"私たちは昨日、博物館を訪れます。"},{"id":"b","text":"私たちは昨日、博物館を訪れました。"},{"id":"c","text":"私たちは昨日、博物館を訪れている。"},{"id":"d","text":"私たちは昨日、博物館を訪れます（主語と動詞の一致が誤り）。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-27',1,'ja',1,'「data」は、現代英語のあらゆる文脈で常に複数形の動詞を取ります。正しいですか、それとも間違いですか。',null,'一般的な用法では「data」を不可算名詞のように単数扱いすることも多く、専門的な文脈では複数扱いも一般的です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-07',1,'ja',1,'前置詞「at」は、正確な時刻とともによく使われます。正しいですか、それとも間違いですか。',null,'「at 7:30」「at noon」のように使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-17',1,'ja',1,'「fewer」は一般に、数えられる複数名詞とともに使われます。正しいですか、それとも間違いですか。',null,'「fewer errors」「fewer people」は標準的な用例です。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course
('et-exp-zh-zh-b-advanced-08',1,'ja',1,'この都市には{{blank}}な交通手段が必要です。',null,'空欄に入る語は「可持续」（持続可能な）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-beginner-07',1,'ja',1,'バスは正午に到着します。',null,'空欄に入る語は「到达」（到着する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-intermediate-07',1,'ja',1,'その報告書には明確な証拠が含まれています。',null,'空欄に入る語は「证据」（証拠）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-advanced-07',1,'ja',1,'語句を完成させてください：观＿（物事を捉えたり理解したりする特定の角度）。',null,'完成した語句は「观点」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-beginner-07',1,'ja',1,'語句を完成させてください：到＿（ある場所に着くこと）。',null,'完成した語句は「到达」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-intermediate-07',1,'ja',1,'語句を完成させてください：证＿（結論を裏付ける事実や情報）。',null,'完成した語句は「证据」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-advanced-07',1,'ja',1,'「物事を捉えたり理解したりする特定の角度」を意味する語はどれですか。',null,'「观点」は、物事を捉えたり理解したりする特定の角度を意味します。','[{"id":"a","text":"持続可能な"},{"id":"b","text":"信頼できる"},{"id":"c","text":"見解"},{"id":"d","text":"区別する"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-beginner-07',1,'ja',1,'「ある場所に着くこと」を意味する語はどれですか。',null,'「到达」は、ある場所に着くことを意味します。','[{"id":"a","text":"静かな"},{"id":"b","text":"空腹の"},{"id":"c","text":"到着する"},{"id":"d","text":"天気"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-intermediate-07',1,'ja',1,'「結論を裏付ける事実や情報」を意味する語はどれですか。',null,'「证据」は、結論を裏付ける事実や情報を意味します。','[{"id":"a","text":"減らす"},{"id":"b","text":"必要とする"},{"id":"c","text":"証拠"},{"id":"d","text":"防ぐ"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-advanced-07',1,'ja',1,'「观点」は「物事を捉えたり理解したりする特定の角度」という意味です。正しいですか、それとも間違いですか。',null,'「观点」は「物事を捉えたり理解したりする特定の角度」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-beginner-07',1,'ja',1,'「到达」は「ある場所に着くこと」という意味です。正しいですか、それとも間違いですか。',null,'「到达」は「ある場所に着くこと」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-intermediate-07',1,'ja',1,'「证据」は「結論を裏付ける事実や情報」という意味です。正しいですか、それとも間違いですか。',null,'「证据」は「結論を裏付ける事実や情報」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course
('et-exp-ms-ms-b-advanced-07',1,'ja',1,'旅行の経験は、あなたの視点を変えることがあります。',null,'空欄に入る語は「perspektif」（視点）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-beginner-07',1,'ja',1,'バスは正午に到着します。',null,'空欄に入る語は「tiba」（到着する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-intermediate-10',1,'ja',1,'手を洗うことは病気を{{blank}}ことができます。',null,'空欄に入る語は「mencegah」（防ぐ）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-advanced-07',1,'ja',1,'単語を完成させてください：persp＿ktif（物事を捉える特定の角度）。',null,'完成した単語は「perspektif」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-beginner-07',1,'ja',1,'単語を完成させてください：ti＿a（ある場所に着くこと）。',null,'完成した単語は「tiba」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-intermediate-07',1,'ja',1,'単語を完成させてください：bu＿ti（結論を裏付ける事実や情報）。',null,'完成した単語は「bukti」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-advanced-07',1,'ja',1,'「物事を捉える特定の角度」を意味する語はどれですか。',null,'「perspektif」は「物事を捉える特定の角度」を意味します。','[{"id":"a","text":"持続可能な"},{"id":"b","text":"信頼できる"},{"id":"c","text":"視点"},{"id":"d","text":"区別する"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-beginner-07',1,'ja',1,'「ある場所に着くこと」を意味する語はどれですか。',null,'「tiba」は「ある場所に着くこと」を意味します。','[{"id":"a","text":"静かな"},{"id":"b","text":"空腹の"},{"id":"c","text":"到着する"},{"id":"d","text":"天気"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-intermediate-07',1,'ja',1,'「病気を防ぐこと」を意味する語はどれですか。',null,'「mencegah」は「防ぐ」という意味です。','[{"id":"a","text":"証拠"},{"id":"b","text":"〜にもかかわらず"},{"id":"c","text":"減らす"},{"id":"d","text":"防ぐ"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-advanced-07',1,'ja',1,'「perspektif」は「物事を捉える特定の角度」という意味です。正しいですか、それとも間違いですか。',null,'「perspektif」は「物事を捉える特定の角度」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-beginner-07',1,'ja',1,'「tiba」は「ある場所に着くこと」という意味です。正しいですか、それとも間違いですか。',null,'「tiba」は「ある場所に着くこと」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-intermediate-07',1,'ja',1,'「bukti」は「結論を裏付ける事実や情報」という意味です。正しいですか、それとも間違いですか。',null,'「bukti」は「結論を裏付ける事実や情報」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1');

commit;
