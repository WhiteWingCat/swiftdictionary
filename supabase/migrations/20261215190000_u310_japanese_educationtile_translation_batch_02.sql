-- U3.10 Japanese EducationTile translation batch 02.
-- Adds the next balanced source-backed sample for each existing course/type/difficulty.
begin;

insert into private.educationtile_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,hint_text,explanation_text,option_translations,
 status,automated_qa_status,translation_method,automated_qa_version
) values
-- English course
('et-en-en-native-ms-b-a-002',1,'ja',1,'委員会は、事件について信頼できる説明を得られるまで、決定を延期しました。',null,'「reliable」は、信頼でき、頼りになるという意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-b-b-002',1,'ja',1,'「empty」の反対語は{{blank}}です。',null,'「full」は「empty」の一般的な反対語です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-b-i-002',1,'ja',1,'学生たちは科学展示会に興味を持っていました。',null,'形容詞「interested」の後には前置詞「in」が続きます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-22',1,'ja',1,'英単語を完成させてください：co＿si＿t＿nt（同じ状態を保つ、または矛盾しない）。',null,'完成した単語は「consistent」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-02',1,'ja',1,'英単語を完成させてください：bo＿k（読むもの）。',null,'完成した単語は「book」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-12',1,'ja',1,'英単語を完成させてください：de＿is＿on（考えた後に下す選択）。',null,'完成した単語は「decision」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-a-002',1,'ja',1,'慎重な思考と証拠に基づいて導かれた結論を、最もよく表す形容詞はどれですか。',null,'「reasoned」は、論理的な思考と証拠に裏付けられた結論を表します。','[{"id":"a","text":"恣意的な"},{"id":"b","text":"論理的に考えられた"},{"id":"c","text":"付随的な"},{"id":"d","text":"表面的な"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-b-002',1,'ja',1,'正しい語を選んでください：テーブルの上にりんごが2個___。',null,'複数形の名詞「apples」には「are」を使います。','[{"id":"a","text":"is（ある・単数）"},{"id":"b","text":"are（ある・複数）"},{"id":"c","text":"was（あった）"},{"id":"d","text":"be（である）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-i-002',1,'ja',1,'最も適切な接続表現を選んでください：電車に乗り遅れないように、私たちは早く出発しました。',null,'「so that」は、早く出発した目的を導入する表現です。','[{"id":"a","text":"〜だけれども"},{"id":"b","text":"〜でない限り"},{"id":"c","text":"〜するために"},{"id":"d","text":"一方で"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-22',1,'ja',1,'「Not only did she call, but she also wrote」という文では、助動詞の倒置が正しく使われています。正しいですか、それとも間違いですか。',null,'節の先頭が「not only」で始まる場合、主語と助動詞の倒置を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-02',1,'ja',1,'「children」は「child」の複数形です。正しいですか、それとも間違いですか。',null,'「children」は「child」の不規則な複数形です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-12',1,'ja',1,'「since」は通常、開始時点を示し、「for」は期間を示します。正しいですか、それとも間違いですか。',null,'「since Monday」は開始時点を示し、「for three days」は期間を示します。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course
('et-exp-zh-zh-b-advanced-03',1,'ja',1,'変化の中には避けられないものもあります。',null,'空欄に入る語は「不可避免」（避けられない）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-beginner-02',1,'ja',1,'テーブルの近くに{{blank}}を引き寄せてください。',null,'空欄に入る語は「椅子」（いす）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-intermediate-02',1,'ja',1,'最後の手順をもう一度{{blank}}してください。',null,'空欄に入る語は「解释」（説明する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-advanced-02',1,'ja',1,'語句を完成させてください：坚＿（困難に直面した後、回復したり適応したりできること）。',null,'完成した語句は「坚韧」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-beginner-02',1,'ja',1,'語句を完成させてください：椅＿（通常は背もたれがあり、一人が座るための家具）。',null,'完成した語句は「椅子」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-intermediate-02',1,'ja',1,'語句を完成させてください：解＿（考えや過程をより理解しやすくすること）。',null,'完成した語句は「解释」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-advanced-02',1,'ja',1,'「困難に直面した後、回復したり適応したりできること」を表す語はどれですか。',null,'「坚韧」は、困難に直面した後に回復したり適応したりできることを表します。','[{"id":"a","text":"避けられない"},{"id":"b","text":"粘り強い"},{"id":"c","text":"細部まで注意深い"},{"id":"d","text":"割り当てる"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-beginner-02',1,'ja',1,'「通常は背もたれがあり、一人が座るための家具」を表す語はどれですか。',null,'「椅子」は、一人が座るための家具を表します。','[{"id":"a","text":"川"},{"id":"b","text":"いす"},{"id":"c","text":"図書館"},{"id":"d","text":"注意深い"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-intermediate-02',1,'ja',1,'「考えや過程をより理解しやすくすること」を表す語はどれですか。',null,'「解释」は、考えや過程をより理解しやすくすることを表します。','[{"id":"a","text":"保護する"},{"id":"b","text":"説明する"},{"id":"c","text":"決定する"},{"id":"d","text":"比較する"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-advanced-02',1,'ja',1,'「坚韧」は「必ず起こり、避けられない」という意味です。正しいですか、それとも間違いですか。',null,'「坚韧」の正しい意味は「困難に直面した後、回復したり適応したりできること」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-beginner-02',1,'ja',1,'「椅子」は「陸地を自然に流れる水路」という意味です。正しいですか、それとも間違いですか。',null,'「椅子」の正しい意味は「通常は背もたれがあり、一人が座るための家具」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-intermediate-02',1,'ja',1,'「解释」は「人や物を危害から守る」という意味です。正しいですか、それとも間違いですか。',null,'「解释」の正しい意味は「考えや過程をより理解しやすくすること」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course
('et-exp-ms-ms-b-advanced-02',1,'ja',1,'その{{blank}}チームはすぐに立ち直りました。',null,'空欄に入る語は「berdaya tahan」（回復力のある）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-beginner-02',1,'ja',1,'その{{blank}}をテーブルの近くに引き寄せてください。',null,'空欄に入る語は「kerusi」（いす）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-intermediate-02',1,'ja',1,'最後の手順をもう一度説明してください。',null,'空欄に入る語は「menerangkan」（説明する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-advanced-02',1,'ja',1,'単語を完成させてください：berday＿ tahan（困難に直面した後、回復できる）。',null,'完成した語句は「berdaya tahan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-beginner-02',1,'ja',1,'単語を完成させてください：ker＿si（一人が座るための、通常は背もたれのある家具）。',null,'完成した単語は「kerusi」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-intermediate-02',1,'ja',1,'単語を完成させてください：mener＿ngkan（考えや過程をより理解しやすくする）。',null,'完成した単語は「menerangkan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-advanced-02',1,'ja',1,'「困難に直面した後、回復できる」という意味の語はどれですか。',null,'「berdaya tahan」は「困難に直面した後、回復できる」という意味です。','[{"id":"a","text":"避けられない"},{"id":"b","text":"回復力がある"},{"id":"c","text":"細部まで注意深い"},{"id":"d","text":"割り当てる"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-beginner-02',1,'ja',1,'「一人が座るための、通常は背もたれのある家具」を意味する語はどれですか。',null,'「kerusi」は、一人が座るための、通常は背もたれのある家具を意味します。','[{"id":"a","text":"川"},{"id":"b","text":"いす"},{"id":"c","text":"図書館"},{"id":"d","text":"注意深い"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-intermediate-02',1,'ja',1,'「考えや過程をより理解しやすくする」という意味の語はどれですか。',null,'「menerangkan」は「考えや過程をより理解しやすくする」という意味です。','[{"id":"a","text":"保護する"},{"id":"b","text":"説明する"},{"id":"c","text":"決める"},{"id":"d","text":"比較する"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-advanced-02',1,'ja',1,'「berdaya tahan」は「必ず起こり、避けられない」という意味です。正しいですか、それとも間違いですか。',null,'「berdaya tahan」の正しい意味は「困難に直面した後、回復できること」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-beginner-02',1,'ja',1,'「kerusi」は「陸地を自然に流れる水路」という意味です。正しいですか、それとも間違いですか。',null,'「kerusi」の正しい意味は「一人が座るための、通常は背もたれのある家具」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-intermediate-02',1,'ja',1,'「menerangkan」は「人や物を危害から守る」という意味です。正しいですか、それとも間違いですか。',null,'「menerangkan」の正しい意味は「考えや過程をより理解しやすくすること」です。',null,'approved','passed','ai_generated','u3.10-ja-1');

commit;
