-- U3.10 Japanese EducationTile translation batch 09.
-- Ninth balanced source-backed sample for each existing course/type/difficulty.
begin;

insert into private.educationtile_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,hint_text,explanation_text,option_translations,
 status,automated_qa_status,translation_method,automated_qa_version
) values
-- English course
('et-en-en-native-zh-b-17',1,'ja',1,'次の英文の空欄に接続表現を補ってください：The committee postponed the vote, not because the proposal lacked merit, {{blank}} because two members were absent.',null,'「not because ... but because ...」は、実際の理由を対比して示す構文です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-05',1,'ja',1,'次の英文の空欄に入る前置詞を補ってください：The meeting starts {{blank}} 9.30 a.m.',null,'正確な時刻には前置詞「at」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-11',1,'ja',1,'次の英文を完成させてください：The evidence was not strong enough to {{blank}} the conclusion.',null,'「support」は、結論を裏付ける証拠を提供するという意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-29',1,'ja',1,'英単語を完成させてください：ph＿no＿e＿on（観察できる出来事または事実）。',null,'完成する単語は「phenomenon」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-09',1,'ja',1,'英単語を完成させてください：ki＿c＿en（食べ物を準備する部屋）。',null,'完成する単語は「kitchen」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-19',1,'ja',1,'英単語を完成させてください：su＿ce＿s＿ul（望んだ結果を達成していること）。',null,'完成する単語は「successful」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-17',1,'ja',1,'正式な提案の後に仮定法現在を正しく使っている英文はどれですか。',null,'提案を表す「recommend that」の後には、動詞の原形を使う仮定法現在が用いられます。','[{"id":"a","text":"We recommend that he attends.（彼が出席することを勧めます）"},{"id":"b","text":"We recommend that he attend.（彼が出席することを勧めます）"},{"id":"c","text":"We recommend that he attending.（彼が出席していることを勧めます）"},{"id":"d","text":"We recommend that he attended.（彼が出席したことを勧めます）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-05',1,'ja',1,'「borrow」の反対の意味を持つ語はどれですか。',null,'「borrow」は一時的に受け取ること、「lend」は一時的に貸すことを意味します。','[{"id":"a","text":"lend（貸す）"},{"id":"b","text":"keep（保管する）"},{"id":"c","text":"hold（持つ）"},{"id":"d","text":"owe（借りがある）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-11',1,'ja',1,'「used to」を正しく使っている英文はどれですか。',null,'「used to + 動詞の原形」は、現在とは異なる過去の習慣や状態を表します。','[{"id":"a","text":"I use to walk here as a child.（子どもの頃、ここを歩く習慣があります）"},{"id":"b","text":"I used to walk here as a child.（子どもの頃、ここを歩いていました）"},{"id":"c","text":"I am used walk here as a child.（子どもの頃、ここを歩くことに慣れています）"},{"id":"d","text":"I used walking here as a child.（子どもの頃、ここを歩くことを使いました）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-29',1,'ja',1,'「Had I known」は「If I had known」と同じ意味を持つ倒置表現です。正しいですか、それとも間違いですか。',null,'「had」を主語の前に移動すると、条件を表す「if」を省略できます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-09',1,'ja',1,'「their」と「there」は同じ意味です。正しいですか、それとも間違いですか。',null,'「their」は所有を表し、「there」は場所を指すか存在を示します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-19',1,'ja',1,'「advice」は標準英語では通常、不可算名詞です。正しいですか、それとも間違いですか。',null,'「some advice」または「a piece of advice」と言い、「an advice」とは言いません。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course
('et-exp-zh-zh-b-advanced-10',1,'ja',1,'事実と意見を{{blank}}することは重要です。',null,'空欄に入る中国語は「区分」（区別する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-beginner-10',1,'ja',1,'今日の午後は{{blank}}で、晴れるでしょう。',null,'空欄に入る中国語は「天气」（天気）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-intermediate-09',1,'ja',1,'この課題には{{blank}}が必要です。',null,'空欄に入る中国語は「需要」（必要とする）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-advanced-10',1,'ja',1,'中国語の語句を完成させてください：区＿（物事の違いを見分けたり説明したりすること）。',null,'完成する語句は「区分」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-beginner-10',1,'ja',1,'中国語の語句を完成させてください：天＿（特定の場所や時刻の大気の状態）。',null,'完成する語句は「天气」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-intermediate-09',1,'ja',1,'中国語の語句を完成させてください：需＿（何か、または特定の条件を必要とすること）。',null,'完成する語句は「需要」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-advanced-10',1,'ja',1,'「物事の違いを見分けたり説明したりすること」を意味する中国語はどれですか。',null,'「区分」は、物事の違いを見分けたり説明したりすることを意味します。','[{"id":"a","text":"模棱两可（曖昧な）"},{"id":"b","text":"区分（区別する）"},{"id":"c","text":"坚韧（粘り強い）"},{"id":"d","text":"不可避免（避けられない）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-beginner-10',1,'ja',1,'「特定の場所や時刻の大気の状態」を意味する中国語はどれですか。',null,'「天气」は、特定の場所や時刻の大気の状態を意味します。','[{"id":"a","text":"苹果（りんご）"},{"id":"b","text":"天气（天気）"},{"id":"c","text":"椅子（いす）"},{"id":"d","text":"河流（川）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-intermediate-10',1,'ja',1,'「何か、または特定の条件を必要とすること」を意味する中国語はどれですか。',null,'「需要」は、何か、または特定の条件を必要とすることを意味します。','[{"id":"a","text":"需要（必要とする）"},{"id":"b","text":"防止（防ぐ）"},{"id":"c","text":"改善（改善する）"},{"id":"d","text":"解释（説明する）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-advanced-10',1,'ja',1,'「区分」は「複数の解釈や意味があり得ること」を意味します。正しいですか、それとも間違いですか。',null,'「区分」の正しい意味は「物事の違いを見分けたり説明したりすること」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-beginner-10',1,'ja',1,'「天气」は「果肉がシャキッとした丸い果物」を意味します。正しいですか、それとも間違いですか。',null,'「天气」の正しい意味は「特定の場所や時刻の大気の状態」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-intermediate-10',1,'ja',1,'「防止」は「何かをより良くすること」を意味します。正しいですか、それとも間違いですか。',null,'「防止」の正しい意味は「何かが起こるのを防ぐこと」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course
('et-exp-ms-ms-b-advanced-10',1,'ja',1,'事実と意見を{{blank}}ことが重要です。',null,'空欄に入るマレー語は「membezakan」（区別する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-beginner-09',1,'ja',1,'その子どもは遊んだ後、{{blank}}でした。',null,'空欄に入るマレー語は「lapar」（空腹の）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-intermediate-10',1,'ja',1,'手洗いは病気を{{blank}}ことができます。',null,'空欄に入るマレー語は「mencegah」（防ぐ）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-advanced-10',1,'ja',1,'マレー語の単語を完成させてください：membe＿akan（違いを見分けたり説明したりすること）。',null,'完成する単語は「membezakan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-beginner-09',1,'ja',1,'マレー語の単語を完成させてください：la＿ar（食べ物を必要とする、または食べたいと感じること）。',null,'完成する単語は「lapar」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-intermediate-10',1,'ja',1,'マレー語の単語を完成させてください：menc＿gah（何かが起こるのを防ぐこと）。',null,'完成する単語は「mencegah」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-advanced-10',1,'ja',1,'「違いを見分けたり説明したりすること」を意味するマレー語はどれですか。',null,'「membezakan」は、違いを見分けたり説明したりすることを意味します。','[{"id":"a","text":"kabur（曖昧な）"},{"id":"b","text":"membezakan（区別する）"},{"id":"c","text":"berdaya tahan（回復力のある）"},{"id":"d","text":"tidak dapat dielakkan（避けられない）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-beginner-09',1,'ja',1,'「食べ物を必要とする、または食べたいと感じること」を意味するマレー語はどれですか。',null,'「lapar」は、食べ物を必要とする、または食べたいと感じることを意味します。','[{"id":"a","text":"lapar（空腹の）"},{"id":"b","text":"cuaca（天気）"},{"id":"c","text":"epal（りんご）"},{"id":"d","text":"kerusi（いす）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-intermediate-10',1,'ja',1,'「何かが起こるのを防ぐこと」を意味するマレー語はどれですか。',null,'「mencegah」は、何かが起こるのを防ぐことを意味します。','[{"id":"a","text":"meningkatkan（増やす）"},{"id":"b","text":"mencegah（防ぐ）"},{"id":"c","text":"menerangkan（説明する）"},{"id":"d","text":"melindungi（守る）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-advanced-10',1,'ja',1,'「membezakan」は「複数の解釈や意味があり得ること」を意味します。正しいですか、それとも間違いですか。',null,'「membezakan」の正しい意味は「物事の違いを見分けたり説明したりすること」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-beginner-09',1,'ja',1,'「lapar」は「食べ物を必要とする、または食べたいと感じること」を意味します。正しいですか、それとも間違いですか。',null,'「lapar」は、食べ物を必要とする、または食べたいと感じることを意味します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-intermediate-10',1,'ja',1,'「mencegah」は「何かをより良くすること」を意味します。正しいですか、それとも間違いですか。',null,'「mencegah」の正しい意味は「何かが起こるのを防ぐこと」です。',null,'approved','passed','ai_generated','u3.10-ja-1');

commit;
