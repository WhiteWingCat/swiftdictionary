-- U3.10 Japanese EducationTile translation batch 08.
-- Eighth balanced source-backed sample for each existing course/type/difficulty.
begin;

insert into private.educationtile_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,hint_text,explanation_text,option_translations,
 status,automated_qa_status,translation_method,automated_qa_version
) values
-- English course
('et-en-en-native-zh-b-16',1,'ja',1,'その調査結果は、さらなる証拠が得られる{{blank}}、暫定的なものとして扱うべきです。','「until」は、暫定的な扱いがいつまで続くかを示します。','「until」は、さらなる証拠が得られる時点までという意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-04',1,'ja',1,'次の英文を完成させてください：There {{blank}} two messages in your inbox.',null,'複数名詞「messages」には「are」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-10',1,'ja',1,'次の英文の空欄に入る関係代名詞を補ってください：The article, {{blank}} was published yesterday, explains the new policy.',null,'物についての非制限用法の関係節を導くには「which」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-28',1,'ja',1,'英単語を完成させてください：ne＿o＿i＿te（合意に達するために条件を話し合うこと）。',null,'完成する単語は「negotiate」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-08',1,'ja',1,'英単語を完成させてください：br＿＿ge（川や道路の上に造られた構造物）。',null,'完成する単語は「bridge」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-18',1,'ja',1,'英単語を完成させてください：re＿ia＿le（信頼できる）。',null,'完成する単語は「reliable」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-16',1,'ja',1,'最も的確な語を選んでください：その報告書は{{blank}}だったため、チームはすぐに行動できました。',null,'「concise」は、必要な情報を保ちながら簡潔であることを意味します。','[{"id":"a","text":"ambiguous（曖昧な）"},{"id":"b","text":"concise（簡潔な）"},{"id":"c","text":"irrelevant（無関係な）"},{"id":"d","text":"redundant（冗長な）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-04',1,'ja',1,'正しい前置詞を選んでください：The keys are ___ the table.',null,'表面に接して置かれている物には「on」を使います。','[{"id":"a","text":"on（〜の上に）"},{"id":"b","text":"at（〜で）"},{"id":"c","text":"to（〜へ）"},{"id":"d","text":"from（〜から）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-10',1,'ja',1,'最も適切な接続詞を選んでください：I was tired, ___ I finished the assignment.',null,'「but」は、疲れていたことと課題を終えたことの対比を示します。','[{"id":"a","text":"but（しかし）"},{"id":"b","text":"because（なぜなら）"},{"id":"c","text":"unless（〜でない限り）"},{"id":"d","text":"therefore（したがって）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-28',1,'ja',1,'限定用法の修飾語は、通常その前後をコンマで囲みません。正しいですか、それとも間違いですか。',null,'限定用法の修飾語は、補足情報を加えるのではなく名詞を特定したり限定したりします。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-08',1,'ja',1,'「more easier」は「easy」の標準的な比較級です。正しいですか、それとも間違いですか。',null,'標準的な比較級は「easier」です。「more」を重ねて付けません。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-18',1,'ja',1,'セミコロンは、密接に関連する2つの独立節をつなぐことができます。正しいですか、それとも間違いですか。',null,'セミコロンは、等位接続詞を使わずに独立節をつなぐことができます。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course
('et-exp-zh-zh-b-advanced-09',1,'ja',1,'証人は{{blank}}な証言をしました。',null,'空欄に入る中国語は「可信」（信頼できる）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-beginner-08',1,'ja',1,'試験中、教室は{{blank}}になりました。',null,'空欄に入る中国語は「安静」（静かな）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-intermediate-08',1,'ja',1,'私たちはプラスチックごみを{{blank}}べきです。',null,'空欄に入る中国語は「减少」（減らす）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-advanced-08',1,'ja',1,'中国語の語句を完成させてください：可＿续（資源を使い果たさず、長期的に続けられること）。',null,'完成する語句は「可持续」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-beginner-08',1,'ja',1,'中国語の語句を完成させてください：安＿（音が小さい、または騒音が少ないこと）。',null,'完成する語句は「安静」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-intermediate-08',1,'ja',1,'中国語の語句を完成させてください：减＿（数量、程度または大きさを少なくすること）。',null,'完成する語句は「减少」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-advanced-08',1,'ja',1,'「資源を使い果たさず、長期的に続けられること」を意味する中国語はどれですか。',null,'「可持续」は、資源を使い果たさず長期的に続けられることを意味します。','[{"id":"a","text":"可信（信頼できる）"},{"id":"b","text":"区分（区別する）"},{"id":"c","text":"模棱两可（曖昧な）"},{"id":"d","text":"可持续（持続可能な）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-beginner-08',1,'ja',1,'「音が小さい、または騒音が少ないこと」を意味する中国語はどれですか。',null,'「安静」は、音が小さい、または騒音が少ないことを意味します。','[{"id":"a","text":"饥饿（空腹の）"},{"id":"b","text":"天气（天気）"},{"id":"c","text":"苹果（りんご）"},{"id":"d","text":"安静（静かな）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-intermediate-08',1,'ja',1,'「数量、程度または大きさを少なくすること」を意味する中国語はどれですか。',null,'「减少」は、数量、程度または大きさを少なくすることを意味します。','[{"id":"a","text":"需要（必要とする）"},{"id":"b","text":"防止（防ぐ）"},{"id":"c","text":"改善（改善する）"},{"id":"d","text":"减少（減らす）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-advanced-08',1,'ja',1,'「可持续」は「信頼でき、信用に値する」という意味です。正しいですか、それとも間違いですか。',null,'「可持续」の正しい意味は「資源を使い果たさず、長期的に続けられること」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-beginner-08',1,'ja',1,'「安静」は「食べ物を必要とする、または食べたいと思うこと」という意味です。正しいですか、それとも間違いですか。',null,'「安静」の正しい意味は「音が小さい、または騒音が少ないこと」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-intermediate-08',1,'ja',1,'「减少」は「何か、または特定の条件を必要とすること」という意味です。正しいですか、それとも間違いですか。',null,'「减少」の正しい意味は「数量、程度または大きさを少なくすること」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course
('et-exp-ms-ms-b-advanced-08',1,'ja',1,'その都市には{{blank}}な交通手段が必要です。',null,'空欄に入るマレー語は「mampan」（持続可能な）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-beginner-08',1,'ja',1,'試験中、教室は{{blank}}になりました。',null,'空欄に入るマレー語は「senyap」（静かな）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-intermediate-10',1,'ja',1,'手洗いは病気を{{blank}}ことができます。',null,'空欄に入るマレー語は「mencegah」（防ぐ）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-advanced-08',1,'ja',1,'マレー語の単語を完成させてください：mam＿an（資源を使い果たさず、続けられること）。',null,'完成する単語は「mampan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-beginner-08',1,'ja',1,'マレー語の単語を完成させてください：sen＿ap（音をほとんど立てないこと）。',null,'完成する単語は「senyap」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-intermediate-08',1,'ja',1,'マレー語の単語を完成させてください：mengur＿ngkan（数量や大きさを少なくすること）。',null,'完成する単語は「mengurangkan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-advanced-08',1,'ja',1,'「資源を使い果たさず、続けられること」を意味するマレー語はどれですか。',null,'「mampan」は、資源を使い果たさず続けられることを意味します。','[{"id":"a","text":"boleh dipercayai（信頼できる）"},{"id":"b","text":"membezakan（区別する）"},{"id":"c","text":"kabur（曖昧な）"},{"id":"d","text":"mampan（持続可能な）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-beginner-08',1,'ja',1,'「音をほとんど立てないこと」を意味するマレー語はどれですか。',null,'「senyap」は、音をほとんど立てないことを意味します。','[{"id":"a","text":"lapar（空腹の）"},{"id":"b","text":"cuaca（天気）"},{"id":"c","text":"epal（りんご）"},{"id":"d","text":"senyap（静かな）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-intermediate-08',1,'ja',1,'「数量や大きさを少なくすること」を意味するマレー語はどれですか。',null,'「mengurangkan」は、数量や大きさを少なくすることを意味します。','[{"id":"a","text":"memerlukan（必要とする）"},{"id":"b","text":"mencegah（防ぐ）"},{"id":"c","text":"meningkatkan（増やす）"},{"id":"d","text":"mengurangkan（減らす）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-advanced-08',1,'ja',1,'「mampan」は「信頼でき、信用に値する」という意味です。正しいですか、それとも間違いですか。',null,'「mampan」の正しい意味は「資源を使い果たさず、続けられること」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-beginner-08',1,'ja',1,'「senyap」は「食べ物を必要とする、または食べたいと思うこと」という意味です。正しいですか、それとも間違いですか。',null,'「senyap」の正しい意味は「音をほとんど立てないこと」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-intermediate-08',1,'ja',1,'「mengurangkan」は「何か、または特定の条件を必要とすること」という意味です。正しいですか、それとも間違いですか。',null,'「mengurangkan」の正しい意味は「数量や大きさを少なくすること」です。',null,'approved','passed','ai_generated','u3.10-ja-1');

commit;
