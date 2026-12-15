-- U3.10 Japanese EducationTile translation batch 01.
-- One balanced sample per question type and difficulty for each existing learning course.
-- Content is AI-generated and passed structural/linguistic automated QA; it is not labelled human-reviewed.
begin;

insert into private.educationtile_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,hint_text,explanation_text,option_translations,
 status,automated_qa_status,translation_method,automated_qa_version
) values
-- English course (en-en canonical source pair)
('et-en-en-native-ms-b-a-001',1,'ja',1,'その報告書は、関連するすべての要素を考慮した{{blank}}な分析が高く評価されました。',null,'「comprehensive」は、関連するすべて、またはほぼすべての側面を網羅しているという意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-b-b-001',1,'ja',1,'出かける前にドアを{{blank}}してください。',null,'この文脈では「close the door」という表現が自然です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-b-i-001',1,'ja',1,'もっと時間が{{blank}}なら、その講座に参加するのに。',null,'仮定法過去では、現実とは異なる仮定を表すために「if」節で過去形（「had」）を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-21',1,'ja',1,'英単語を完成させてください：am＿i＿u＿us（複数の意味に解釈できる）。',null,'完成した単語は「ambiguous」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-01',1,'ja',1,'英単語を完成させてください：c＿t（「ニャー」と鳴く小さな動物）。',null,'完成した単語は「cat」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-11',1,'ja',1,'英単語を完成させてください：ca＿e＿ul（間違いを避けるために注意を払う）。',null,'完成した単語は「careful」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-a-001',1,'ja',1,'「何かの深刻さを和らげる」という意味に最も正確に当てはまる語はどれですか。',null,'「mitigate」は、何かの深刻さや有害性を軽減するという意味です。','[{"id":"a","text":"強める"},{"id":"b","text":"軽減する"},{"id":"c","text":"長引かせる"},{"id":"d","text":"推測する"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-b-001',1,'ja',1,'正しい語を選んでください：私は毎朝7時に朝食を{{blank}}。',null,'自然な語の組み合わせは「have breakfast」です。','[{"id":"a","text":"する"},{"id":"b","text":"食べる"},{"id":"c","text":"作る"},{"id":"d","text":"とる"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-i-001',1,'ja',1,'主語と動詞の一致が正しい英文を選んでください。',null,'「each」のような単数扱いの主語には、単数形の動詞を使います。','[{"id":"a","text":"「Each of the players are ready.」（選手一人ひとりの準備ができている。）"},{"id":"b","text":"「Each of the players is ready.」（選手一人ひとりの準備ができている。）"},{"id":"c","text":"「Each players is ready.」（各選手の準備ができている。）"},{"id":"d","text":"「Each of players are ready.」（選手たちの準備ができている。）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-21',1,'ja',1,'フォーマルな英語では、「between you and I」は標準的な目的格の形です。正しいですか、それとも間違いですか。',null,'前置詞の後には目的格の代名詞を使います。正しい形は「between you and me」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-01',1,'ja',1,'標準的な英語の文には、通常、主語と定形動詞が必要です。正しいですか、それとも間違いですか。',null,'標準的な独立節には、通常、主語と定形動詞が含まれます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-11',1,'ja',1,'現在完了形は、have または has と過去分詞を組み合わせて作ります。正しいですか、それとも間違いですか。',null,'構文は have/has + 過去分詞です。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course (zh-zh canonical source pair)
('et-exp-zh-zh-b-advanced-02',1,'ja',1,'文を完成させてください：この{{blank}}なチームはすぐに立ち直りました。',null,'空欄に入る語は「坚韧」（粘り強い）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-beginner-01',1,'ja',1,'文を完成させてください：彼女は昼食に{{blank}}を一つ持ってきました。',null,'空欄に入る語は「苹果」（りんご）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-intermediate-01',1,'ja',1,'文を完成させてください：毎日練習すれば、発音を{{blank}}できます。',null,'空欄に入る語は「改善」（改善する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-advanced-01',1,'ja',1,'語句を完成させてください：模棱＿可（複数の解釈や意味があり得ること）。',null,'完成した語句は「模棱两可」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-beginner-01',1,'ja',1,'語句を完成させてください：苹＿（果肉がシャキッとした丸い果物）。',null,'完成した語句は「苹果」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-intermediate-01',1,'ja',1,'語句を完成させてください：改＿（何かをより良くすること）。',null,'完成した語句は「改善」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-advanced-01',1,'ja',1,'「複数の解釈や意味があり得ること」を表す語はどれですか。',null,'「模棱两可」は、複数の解釈や意味があり得ることを表します。','[{"id":"a","text":"曖昧な"},{"id":"b","text":"粘り強い"},{"id":"c","text":"避けられない"},{"id":"d","text":"細部まで注意深い"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-beginner-01',1,'ja',1,'「果肉がシャキッとした丸い果物」を表す語はどれですか。',null,'「苹果」は、果肉がシャキッとした丸い果物を表します。','[{"id":"a","text":"りんご"},{"id":"b","text":"いす"},{"id":"c","text":"川"},{"id":"d","text":"図書館"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-intermediate-01',1,'ja',1,'「何かをより良くすること」を表す語はどれですか。',null,'「改善」は、何かをより良くすることを表します。','[{"id":"a","text":"改善する"},{"id":"b","text":"説明する"},{"id":"c","text":"保護する"},{"id":"d","text":"決定する"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-advanced-01',1,'ja',1,'「模棱两可」は「複数の解釈や意味があり得る」という意味です。正しいですか、それとも間違いですか。',null,'「模棱两可」は「複数の解釈や意味があり得る」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-beginner-01',1,'ja',1,'「苹果」は「果肉がシャキッとした丸い果物」という意味です。正しいですか、それとも間違いですか。',null,'「苹果」は「果肉がシャキッとした丸い果物」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-intermediate-01',1,'ja',1,'「改善」は「何かをより良くすること」という意味です。正しいですか、それとも間違いですか。',null,'「改善」は「何かをより良くすること」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course (ms-ms canonical source pair)
('et-exp-ms-ms-b-advanced-01',1,'ja',1,'文を完成させてください：その指示は{{blank}}です。',null,'空欄に入る語は「kabur」（曖昧な）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-beginner-01',1,'ja',1,'文を完成させてください：彼女は昼食に{{blank}}を一つ持ってきました。',null,'空欄に入る語は「epal」（りんご）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-intermediate-01',1,'ja',1,'文を完成させてください：毎日の練習はあなたの発音を{{blank}}できます。',null,'空欄に入る語は「meningkatkan」（向上させる）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-advanced-01',1,'ja',1,'単語を完成させてください：ka＿ur（複数の解釈や意味を持つ）。',null,'完成した単語は「kabur」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-beginner-01',1,'ja',1,'単語を完成させてください：ep＿l（果肉がシャキッとした丸い果物）。',null,'完成した単語は「epal」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-intermediate-01',1,'ja',1,'単語を完成させてください：mening＿atkan（何かをより良くする）。',null,'完成した単語は「meningkatkan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-advanced-01',1,'ja',1,'「複数の解釈や意味を持つ」という意味の語はどれですか。',null,'「kabur」は「複数の解釈や意味を持つ」という意味です。','[{"id":"a","text":"曖昧な"},{"id":"b","text":"粘り強い"},{"id":"c","text":"避けられない"},{"id":"d","text":"細部まで注意深い"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-beginner-01',1,'ja',1,'「果肉がシャキッとした丸い果物」を意味する語はどれですか。',null,'「epal」は、果肉がシャキッとした丸い果物を意味します。','[{"id":"a","text":"りんご"},{"id":"b","text":"いす"},{"id":"c","text":"川"},{"id":"d","text":"図書館"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-intermediate-01',1,'ja',1,'「何かをより良くする」という意味の語はどれですか。',null,'「meningkatkan」は「何かをより良くする」という意味です。','[{"id":"a","text":"向上させる"},{"id":"b","text":"説明する"},{"id":"c","text":"保護する"},{"id":"d","text":"決定する"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-advanced-01',1,'ja',1,'「kabur」は「複数の解釈や意味を持つ」という意味です。正しいですか、それとも間違いですか。',null,'「kabur」は「複数の解釈や意味を持つ」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-beginner-01',1,'ja',1,'「epal」は「果肉がシャキッとした丸い果物」という意味です。正しいですか、それとも間違いですか。',null,'「epal」は「果肉がシャキッとした丸い果物」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-intermediate-01',1,'ja',1,'「meningkatkan」は「何かをより良くする」という意味です。正しいですか、それとも間違いですか。',null,'「meningkatkan」は「何かをより良くする」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1');

commit;
