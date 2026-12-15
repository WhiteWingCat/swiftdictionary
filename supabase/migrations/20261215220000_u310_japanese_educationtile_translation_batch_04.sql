-- U3.10 Japanese EducationTile translation batch 04.
-- Adds the fourth balanced sample for each existing course/type/difficulty.
begin;

insert into private.educationtile_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,hint_text,explanation_text,option_translations,
 status,automated_qa_status,translation_method,automated_qa_version
) values
-- English course
('et-en-en-native-ms-b-a-004',1,'ja',1,'証人は驚くほど一貫性のある説明をし、捜査官は出来事の経緯を再構成できました。',null,'「coherent」は、論理的で一貫しており、理解しやすいという意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-b-b-004',1,'ja',1,'生徒を教える人は{{blank}}です。',null,'「teacher」は、教える人を表す名詞です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-b-i-004',1,'ja',1,'摂取量を減らしたいなら、砂糖を摂りすぎることは避けるべきです。',null,'「avoid」の後には、「consuming」のような動名詞を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-24',1,'ja',1,'英単語を完成させてください：di＿t＿n＿u＿sh（違いを認識すること）。',null,'完成した単語は「distinguish」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-04',1,'ja',1,'英単語を完成させてください：t＿b＿e（平らな天板がある家具）。',null,'完成した単語は「table」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-14',1,'ja',1,'英単語を完成させてください：im＿r＿ve（何かをより良くすること）。',null,'完成した単語は「improve」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-a-004',1,'ja',1,'物事の性質や意味を理解するために、注意深く調べることを意味する名詞はどれですか。',null,'「scrutiny」は、注意深く批判的に調べることを意味します。','[{"id":"a","text":"精査"},{"id":"b","text":"譲歩"},{"id":"c","text":"迂回"},{"id":"d","text":"回復"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-b-004',1,'ja',1,'正しい語を選んでください：妹は青い自転車を持っています。',null,'三人称単数の主語「my sister」には「has」を使います。','[{"id":"a","text":"持つ"},{"id":"b","text":"持っている（主語が三人称単数）"},{"id":"c","text":"持っていること"},{"id":"d","text":"誤った動詞の形"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-i-004',1,'ja',1,'正しい形を選んでください：その荷物は昨日___。',null,'過去形の受動態は「was delivered」です。','[{"id":"a","text":"配達する"},{"id":"b","text":"配達された"},{"id":"c","text":"配達したことがある"},{"id":"d","text":"配達している"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-24',1,'ja',1,'「Despite」の直後には、主語と動詞で始まる定形節を置きます。正しいですか、それとも間違いですか。',null,'「despite」の後には名詞句または動名詞を置きます。節を導入する場合は「although」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-04',1,'ja',1,'「a quiet room」という表現では、形容詞は通常、名詞の前に置かれます。正しいですか、それとも間違いですか。',null,'「quiet」は「room」を説明し、名詞の前に置かれています。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-14',1,'ja',1,'標準的な英語の be 受動態は、be 動詞の形と過去分詞を組み合わせて作ります。正しいですか、それとも間違いですか。',null,'例：「The report was written yesterday.」英語には get 受動態もありますが、ここでは標準的な be 受動態について述べています。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course
('et-exp-zh-zh-b-advanced-05',1,'ja',1,'マネージャーは予算を公平に{{blank}}します。',null,'空欄に入る語は「分配」（割り当てる）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-beginner-04',1,'ja',1,'私たちは{{blank}}で静かに勉強します。',null,'空欄に入る語は「图书馆」（図書館）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-intermediate-04',1,'ja',1,'彼女の{{blank}}はチーム全員を驚かせました。',null,'空欄に入る語は「决定」（決定）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-advanced-04',1,'ja',1,'語句を完成させてください：一丝＿苟（細部まで非常に注意深く物事を行うこと）。',null,'完成した語句は「一丝不苟」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-beginner-04',1,'ja',1,'語句を完成させてください：图＿馆（人々が本を読んだり借りたりできる場所）。',null,'完成した語句は「图书馆」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-intermediate-04',1,'ja',1,'語句を完成させてください：决＿（考えた後に下す選択）。',null,'完成した語句は「决定」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-advanced-04',1,'ja',1,'「細部まで非常に注意深く物事を行うこと」を意味する語はどれですか。',null,'「一丝不苟」は、細部まで非常に注意深く物事を行うことを意味します。','[{"id":"a","text":"割り当てる"},{"id":"b","text":"妥協する"},{"id":"c","text":"見解"},{"id":"d","text":"細部まで注意深い"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-beginner-04',1,'ja',1,'「人々が本を読んだり借りたりできる場所」を意味する語はどれですか。',null,'「图书馆」は、人々が本を読んだり借りたりできる場所を意味します。','[{"id":"a","text":"注意深い"},{"id":"b","text":"借りる"},{"id":"c","text":"到着する"},{"id":"d","text":"図書館"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-intermediate-04',1,'ja',1,'「考えた後に下す選択」を意味する語はどれですか。',null,'「决定」は、考えた後に下す選択を意味します。','[{"id":"a","text":"比較する"},{"id":"b","text":"〜にもかかわらず"},{"id":"c","text":"証拠"},{"id":"d","text":"決定"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-advanced-04',1,'ja',1,'「一丝不苟」は「特定の目的のために資源や仕事を割り当てる」という意味です。正しいですか、それとも間違いですか。',null,'「一丝不苟」の正しい意味は「細部まで非常に注意深く物事を行うこと」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-beginner-04',1,'ja',1,'「图书馆」は「危険や間違いを避けるために慎重に行動する」という意味です。正しいですか、それとも間違いですか。',null,'「图书馆」の正しい意味は「人々が本を読んだり借りたりできる場所」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-intermediate-04',1,'ja',1,'「决定」は「物事の類似点と相違点を調べる」という意味です。正しいですか、それとも間違いですか。',null,'「决定」の正しい意味は「考えた後に下す選択」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course
('et-exp-ms-ms-b-advanced-04',1,'ja',1,'細部まで注意深い編集者は、すべての行を確認しました。',null,'空欄に入る語は「teliti」（細部まで注意深い）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-beginner-04',1,'ja',1,'私たちは{{blank}}で静かに勉強します。',null,'空欄に入る語は「perpustakaan」（図書館）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-intermediate-07',1,'ja',1,'その報告書には明確な{{blank}}が含まれています。',null,'空欄に入る語は「bukti」（証拠）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-advanced-04',1,'ja',1,'単語を完成させてください：tel＿ti（非常に注意深く、細部に気を配ること）。',null,'完成した単語は「teliti」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-beginner-04',1,'ja',1,'単語を完成させてください：perpus＿akaan（人々が本を読んだり借りたりできる場所）。',null,'完成した単語は「perpustakaan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-intermediate-04',1,'ja',1,'単語を完成させてください：kepu＿usan（考えた後に下す選択）。',null,'完成した単語は「keputusan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-advanced-04',1,'ja',1,'「非常に注意深く、細部に気を配ること」を意味する語はどれですか。',null,'「teliti」は「非常に注意深く、細部に気を配ること」を意味します。','[{"id":"a","text":"割り当てる"},{"id":"b","text":"妥協"},{"id":"c","text":"視点"},{"id":"d","text":"細部まで注意深い"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-beginner-04',1,'ja',1,'「人々が本を読んだり借りたりできる場所」を意味する語はどれですか。',null,'「perpustakaan」は、人々が本を読んだり借りたりできる場所を意味します。','[{"id":"a","text":"注意深い"},{"id":"b","text":"借りる"},{"id":"c","text":"到着する"},{"id":"d","text":"図書館"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-intermediate-04',1,'ja',1,'「考えた後に下す選択」を意味する語はどれですか。',null,'「keputusan」は「考えた後に下す選択」を意味します。','[{"id":"a","text":"比較する"},{"id":"b","text":"〜にもかかわらず"},{"id":"c","text":"証拠"},{"id":"d","text":"決定"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-advanced-04',1,'ja',1,'「teliti」は「特定の目的のために資源を分配する」という意味です。正しいですか、それとも間違いですか。',null,'「teliti」の正しい意味は「非常に注意深く、細部に気を配ること」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-beginner-04',1,'ja',1,'「perpustakaan」は「危険や間違いを避けるために慎重に行動する」という意味です。正しいですか、それとも間違いですか。',null,'「perpustakaan」の正しい意味は「人々が本を読んだり借りたりできる場所」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-intermediate-04',1,'ja',1,'「keputusan」は「物事の類似点と相違点を調べる」という意味です。正しいですか、それとも間違いですか。',null,'「keputusan」の正しい意味は「考えた後に下す選択」です。',null,'approved','passed','ai_generated','u3.10-ja-1');

commit;
