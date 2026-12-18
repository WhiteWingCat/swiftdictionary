-- U3.10 Japanese EducationTile translation batch 05.
-- Fifth balanced sample for each existing course/type/difficulty.
begin;

insert into private.educationtile_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,hint_text,explanation_text,option_translations,
 status,automated_qa_status,translation_method,automated_qa_version
) values
-- English course
('et-en-en-native-zh-b-13',1,'ja',1,'もし警告がもっと明確だったなら、同じ間違いをするユーザーはもっと少なかったでしょう。',null,'これは過去の事実と異なる結果を表す、倒置を伴う第三条件文です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-01',1,'ja',1,'電車が到着するまで、私たちは駅で待ちました。',null,'ある時点まで続く動作には「until」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-07',1,'ja',1,'タスクは難しかったものの、彼らはそれを終えることができました。',null,'「manage」の後には to 不定詞が続きます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-25',1,'ja',1,'英単語を完成させてください：en＿r＿pr＿n＿ur（事業を始める人）。',null,'完成した単語は「entrepreneur」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-05',1,'ja',1,'英単語を完成させてください：fr＿＿nd（知り合いで、好意を持っている人）。',null,'完成した単語は「friend」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-15',1,'ja',1,'英単語を完成させてください：kn＿w＿e＿ge（情報と理解）。',null,'完成した単語は「knowledge」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-13',1,'ja',1,'「延期する」という意味の句動詞はどれですか。',null,'「put off」は、何かを後の時点に延期するという意味です。','[{"id":"a","text":"延期する"},{"id":"b","text":"世話をする"},{"id":"c","text":"偶然出会う"},{"id":"d","text":"続ける"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-01',1,'ja',1,'「a ___ of water」という表現を完成させる語はどれですか。',null,'水の量を表す容器として「a glass of water」がよく使われます。','[{"id":"a","text":"コップ"},{"id":"b","text":"薄切り"},{"id":"c","text":"房"},{"id":"d","text":"一片"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-07',1,'ja',1,'丁寧な依頼を表す表現はどれですか。',null,'「Could you…?」に「please」を添えると、丁寧な依頼になります。','[{"id":"a","text":"それを私に渡して。"},{"id":"b","text":"それを渡していただけますか。"},{"id":"c","text":"あなたはそれを渡さなければならない。"},{"id":"d","text":"今すぐ渡して。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-25',1,'ja',1,'フォーマルな英語では、「recommend」などの動詞の後に仮定法現在の原形が続くことがあります。正しいですか、それとも間違いですか。',null,'「We recommend that she attend」は、標準的な要求・提案を表す仮定法現在の構文です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-05',1,'ja',1,'「An」は、文字 h で始まるすべての単語の前に使われます。正しいですか、それとも間違いですか。',null,'冠詞の選択は、最初の文字だけでなく、最初の音によって決まります。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-15',1,'ja',1,'「Although」と「but」は、通常、同じ文の組み合わせで両方必要です。正しいですか、それとも間違いですか。',null,'「although」を従属節で使う場合、同じ構文に「but」を追加しません。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course
('et-exp-zh-zh-b-advanced-06',1,'ja',1,'双方は{{blank}}に達しました。',null,'空欄に入る語は「妥协」（妥協）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-beginner-05',1,'ja',1,'道路を横断するときは、{{blank}}してください。',null,'空欄に入る語は「小心」（注意する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-intermediate-05',1,'ja',1,'ルートを選ぶ前に、この2枚の地図を{{blank}}してください。',null,'空欄に入る語は「比较」（比較する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-advanced-05',1,'ja',1,'語句を完成させてください：分＿（特定の目的のために資源や仕事を割り当てること）。',null,'完成した語句は「分配」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-beginner-05',1,'ja',1,'語句を完成させてください：小＿（危険や間違いを避けるために慎重に行動すること）。',null,'完成した語句は「小心」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-intermediate-05',1,'ja',1,'語句を完成させてください：比＿（2つ以上の物事の類似点と相違点を調べること）。',null,'完成した語句は「比较」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-advanced-05',1,'ja',1,'「特定の目的のために資源や仕事を割り当てること」を意味する語はどれですか。',null,'「分配」は、特定の目的のために資源や仕事を割り当てることを意味します。','[{"id":"a","text":"割り当てる"},{"id":"b","text":"妥協する"},{"id":"c","text":"見解"},{"id":"d","text":"持続可能な"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-beginner-05',1,'ja',1,'「危険や間違いを避けるために慎重に行動すること」を意味する語はどれですか。',null,'「小心」は、危険や間違いを避けるために慎重に行動することを意味します。','[{"id":"a","text":"注意する"},{"id":"b","text":"借りる"},{"id":"c","text":"到着する"},{"id":"d","text":"静かな"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-intermediate-05',1,'ja',1,'「2つ以上の物事の類似点と相違点を調べること」を意味する語はどれですか。',null,'「比较」は、2つ以上の物事の類似点と相違点を調べることを意味します。','[{"id":"a","text":"比較する"},{"id":"b","text":"〜にもかかわらず"},{"id":"c","text":"証拠"},{"id":"d","text":"減らす"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-advanced-05',1,'ja',1,'「分配」は「特定の目的のために資源や仕事を割り当てる」という意味です。正しいですか、それとも間違いですか。',null,'「分配」は「特定の目的のために資源や仕事を割り当てる」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-beginner-05',1,'ja',1,'「小心」は「危険や間違いを避けるために慎重に行動する」という意味です。正しいですか、それとも間違いですか。',null,'「小心」は「危険や間違いを避けるために慎重に行動する」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-intermediate-05',1,'ja',1,'「比较」は「2つ以上の物事の類似点と相違点を調べる」という意味です。正しいですか、それとも間違いですか。',null,'「比较」は「2つ以上の物事の類似点と相違点を調べる」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course
('et-exp-ms-ms-b-advanced-05',1,'ja',1,'マネージャーは予算を公平に{{blank}}します。',null,'空欄に入る語は「memperuntukkan」（割り当てる）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-beginner-05',1,'ja',1,'道路を横断するときは、{{blank}}してください。',null,'空欄に入る語は「berhati-hati」（注意する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-intermediate-08',1,'ja',1,'私たちはプラスチックごみを{{blank}}するべきです。',null,'空欄に入る語は「mengurangkan」（減らす）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-advanced-05',1,'ja',1,'単語を完成させてください：memperu＿tukkan（特定の目的のために資源を割り当てること）。',null,'完成した単語は「memperuntukkan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-beginner-05',1,'ja',1,'単語を完成させてください：berhat＿-hati（危険や間違いを避けるために慎重に行動すること）。',null,'完成した単語は「berhati-hati」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-intermediate-05',1,'ja',1,'単語を完成させてください：memban＿ingkan（物事の類似点と相違点を調べること）。',null,'完成した単語は「membandingkan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-advanced-05',1,'ja',1,'「特定の目的のために資源を割り当てること」を意味する語はどれですか。',null,'「memperuntukkan」は「特定の目的のために資源を割り当てること」を意味します。','[{"id":"a","text":"割り当てる"},{"id":"b","text":"妥協"},{"id":"c","text":"視点"},{"id":"d","text":"持続可能な"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-beginner-05',1,'ja',1,'「危険や間違いを避けるために慎重に行動すること」を意味する語はどれですか。',null,'「berhati-hati」は、危険や間違いを避けるために慎重に行動することを意味します。','[{"id":"a","text":"注意する"},{"id":"b","text":"借りる"},{"id":"c","text":"到着する"},{"id":"d","text":"静かな"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-intermediate-05',1,'ja',1,'「物事の類似点と相違点を調べること」を意味する語はどれですか。',null,'「membandingkan」は「物事の類似点と相違点を調べること」を意味します。','[{"id":"a","text":"比較する"},{"id":"b","text":"〜にもかかわらず"},{"id":"c","text":"証拠"},{"id":"d","text":"減らす"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-advanced-05',1,'ja',1,'「memperuntukkan」は「特定の目的のために資源を割り当てる」という意味です。正しいですか、それとも間違いですか。',null,'「memperuntukkan」は「特定の目的のために資源を割り当てる」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-beginner-05',1,'ja',1,'「berhati-hati」は「危険や間違いを避けるために慎重に行動する」という意味です。正しいですか、それとも間違いですか。',null,'「berhati-hati」は「危険や間違いを避けるために慎重に行動する」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-intermediate-05',1,'ja',1,'「membandingkan」は「物事の類似点と相違点を調べる」という意味です。正しいですか、それとも間違いですか。',null,'「membandingkan」は「物事の類似点と相違点を調べる」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1');

commit;
