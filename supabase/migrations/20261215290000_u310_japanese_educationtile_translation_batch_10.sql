-- U3.10 Japanese EducationTile translation batch 10.
-- Completes the initial balanced 30-per-type Japanese sample for each existing course.
begin;

insert into private.educationtile_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,hint_text,explanation_text,option_translations,
 status,automated_qa_status,translation_method,automated_qa_version
) values
-- English course
('et-en-en-native-zh-b-18',1,'ja',1,'改訂された指針は、合理的な柔軟性を制限する{{blank}}、手順を明確にすることを目的としています。',null,'「without + 動名詞」は、付随する動作を伴わないことを表します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-06',1,'ja',1,'彼女は2020年{{blank}}ジョホールバルに住んでいます。',null,'「since」は、ある期間の開始時点を示します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-12',1,'ja',1,'チームは合意された期限{{blank}}に審査を完了しました。',null,'「before」は、期限より早く完了したことを示します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-30',1,'ja',1,'英単語を完成させてください：so＿hi＿t＿ca＿ed（複雑で高度に発達した）。',null,'完成する単語は「sophisticated」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-10',1,'ja',1,'英単語を完成させてください：bu＿＿er（クリームから作られる食品）。',null,'完成する単語は「butter」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-20',1,'ja',1,'英単語を完成させてください：co＿m＿n＿c＿te（情報や考えを伝えること）。',null,'完成する単語は「communicate」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-18',1,'ja',1,'制約を示すのに最も適切な接続表現を選んでください：The method is efficient; ___, it requires specialist equipment.',null,'「nevertheless」は、対比や制約を示します。','[{"id":"a","text":"nevertheless（それにもかかわらず）"},{"id":"b","text":"for example（例えば）"},{"id":"c","text":"similarly（同様に）"},{"id":"d","text":"as a result（その結果）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-06',1,'ja',1,'正しい動詞の形を選んでください：They ___ football every Saturday.',null,'複数主語「they」には、現在形の動詞の原形「play」を使います。','[{"id":"a","text":"plays（三人称単数形）"},{"id":"b","text":"play（原形）"},{"id":"c","text":"playing（-ing形）"},{"id":"d","text":"played（過去形）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-12',1,'ja',1,'次の英文の空欄に入る正しい関係代名詞を選んでください：The woman ___ called you is my lecturer.',null,'関係節の主語として人を指す場合は「who」を使います。','[{"id":"a","text":"which（物を指す）"},{"id":"b","text":"who（人を指す）"},{"id":"c","text":"where（場所を指す）"},{"id":"d","text":"whose（所有を表す）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-30',1,'ja',1,'文法的に正しい文でも、正式なメールでは語調や場面に合わず不適切な場合があります。正しいですか、それとも間違いですか。',null,'文体や丁寧さは、文法だけでなく相手や状況にも左右されます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-10',1,'ja',1,'「does」を使う疑問文では、通常、主動詞に原形を使います。正しいですか、それとも間違いですか。',null,'「Does she work?」は正しい形ですが、「Does she works?」は正しくありません。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-20',1,'ja',1,'過去完了形は、2つの過去の出来事のうち、どちらが先に起きたかを示せます。正しいですか、それとも間違いですか。',null,'過去完了形は、別の過去の出来事より前に起きた出来事を示すことがよくあります。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course
('et-zh-zh-native-en-b-13',1,'ja',1,'次の中国語文を完成させてください：只有完成所有必要检查，申请{{blank}}获批准。',null,'「只有……才……」は、必要条件を表します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-zh-zh-native-en-b-01',1,'ja',1,'次の中国語文を完成させてください：我每天早上七点{{blank}}起床。',null,'「准时」は、約束または予定された時刻どおりであることを表します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-zh-zh-native-en-b-07',1,'ja',1,'次の中国語文を完成させてください：他已经在这家公司工作{{blank}}三年。',null,'文末の「了」は、状態が現在まで続いていることを示す場合があります。「三年」は期間を示します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-zh-zh-native-en-l-21',1,'ja',1,'簡体字中国語の語句を完成させてください：可＿性（可能である、または実現できるという性質）。',null,'完成する語句は「可能性」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-zh-zh-native-en-l-01',1,'ja',1,'簡体字中国語の語句を完成させてください：图＿馆（本を借りたり読んだりする場所）。',null,'完成する語句は「图书馆」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-zh-zh-native-en-l-11',1,'ja',1,'簡体字中国語の語句を完成させてください：环＿（人々を取り巻く自然界）。',null,'完成する語句は「环境」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-zh-zh-native-en-q-13',1,'ja',1,'補足情報を導入するのに最も適切な接続表現はどれですか。',null,'「此外」は、別の情報を付け加えるときに使います。','[{"id":"a","text":"此外（そのうえ・さらに）"},{"id":"b","text":"然而（しかし）"},{"id":"c","text":"因此（したがって）"},{"id":"d","text":"否则（さもなければ）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-zh-zh-native-en-q-01',1,'ja',1,'「图书馆」は、どのようなことをする場所ですか。',null,'図書館は、人々が本を読んだり借りたり、学習したりする場所です。','[{"id":"a","text":"借阅和阅读书籍（本を借りたり読んだりする）"},{"id":"b","text":"修理汽车（車を修理する）"},{"id":"c","text":"种植蔬菜（野菜を育てる）"},{"id":"d","text":"购买药物（薬を買う）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-zh-zh-native-en-q-07',1,'ja',1,'「安静」の反対語はどれですか。',null,'「吵闹」は「安静」と反対の意味です。','[{"id":"a","text":"吵闹（騒がしい）"},{"id":"b","text":"平静（穏やかな）"},{"id":"c","text":"轻声（小さな声）"},{"id":"d","text":"认真（真剣な）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-zh-zh-native-en-t-21',1,'ja',1,'「无论……都……」は、条件が変わっても結果が変わらないことを表します。正しいですか、それとも間違いですか。',null,'例：「どんなに忙しくても、彼は読書をします。」',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-zh-zh-native-en-t-01',1,'ja',1,'標準中国語には4つの主要な声調があり、それに加えて軽声があります。正しいですか、それとも間違いですか。',null,'標準中国語には声調記号で示す4つの声調があり、軽声は通常、固定の声調として示されません。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-zh-zh-native-en-t-11',1,'ja',1,'助詞「了」は過去時制だけを表し、状態の変化を表すことはできません。正しいですか、それとも間違いですか。',null,'「了」は動作の完了を示す場合も、新しい状況や状態の変化を示す場合もあり、英語の過去時制と同じではありません。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course
('et-ms-ms-native-en-b-13',1,'ja',1,'その提案は検討する価値がありますが、実施費用はまだ確定していない{{blank}}。',null,'「walaupun」は、譲歩を表す節を導入します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-b-01',1,'ja',1,'ファラは毎朝、仕事に行く前に朝食を{{blank}}。',null,'朝食を用意することは、食事の準備をするという意味に合う表現です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-b-09',1,'ja',1,'学校は、すべての候補者の面接が終わった{{blank}}、結果を発表します。',null,'「selepas」は、ある動作の後に別の動作が起きることを示します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-l-21',1,'ja',1,'マレー語の語句を完成させてください：ket＿da＿se＿ar＿san（物事の間に一貫性が欠けている状態）。',null,'完成する語句は「ketidakselarasan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-l-01',1,'ja',1,'マレー語の単語を完成させてください：bu＿u（読むもの）。',null,'完成する単語は「buku」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-l-11',1,'ja',1,'マレー語の単語を完成させてください：ke＿u＿u＿an（検討した後に決められた選択や結果）。',null,'完成する単語は「keputusan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-q-13',1,'ja',1,'標準マレー語で、三人称複数の人称代名詞を正しく使っている文はどれですか。',null,'「mereka」は標準的な三人称複数代名詞です。「dia orang」は口語的で、「mereka-mereka」は複数を示すために重ねる必要がありません。','[{"id":"a","text":"Mereka akan menghadiri mesyuarat itu.（彼らはその会議に出席します）"},{"id":"b","text":"Dia orang akan menghadiri mesyuarat itu.（彼らはその会議に出席します・口語）"},{"id":"c","text":"Mereka akan menghadiri mesyuarat itu, tetapi mereka tidak akan hadir.（彼らは会議に出席しますが、出席しません）"},{"id":"d","text":"Mereka-mereka akan menghadiri mesyuarat itu.（彼らたちは会議に出席します）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-q-01',1,'ja',1,'本を保管し、貸し出す場所を表す名詞はどれですか。',null,'「perpustakaan」は、読書資料や本の貸し出しサービスを提供する場所です。','[{"id":"a","text":"perpustakaan（図書館）"},{"id":"b","text":"hospital（病院）"},{"id":"c","text":"lapangan terbang（空港）"},{"id":"d","text":"bengkel（作業場）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-q-07',1,'ja',1,'「buku」の正しい複数形はどれですか。',null,'「buku-buku」のような完全な重複形は、複数の本を表すことができます。','[{"id":"a","text":"buku-buku（本々・複数）"},{"id":"b","text":"berbuku"},{"id":"c","text":"membuku"},{"id":"d","text":"kebukuan"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-t-21',1,'ja',1,'正式な文体では、伝える目的、相手、コミュニケーションの状況を考慮する必要があります。正しいですか、それとも間違いですか。',null,'これら3つの要素は、語彙や文調の選択に影響します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-t-01',1,'ja',1,'名詞は、人、場所、物、または概念を指します。正しいですか、それとも間違いですか。',null,'名詞には、人、場所、物、概念の名前が含まれます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-ms-ms-native-en-t-11',1,'ja',1,'接頭辞「meN-」は、能動動詞を作るときに語幹の形を変えることがあります。正しいですか、それとも間違いですか。',null,'例：「tulis」は「menulis」に、「sapu」は「menyapu」になります。',null,'approved','passed','ai_generated','u3.10-ja-1');

commit;
