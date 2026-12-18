-- U3.10 Japanese Quiz translation batch 09.
-- Completes the minimum translated question pools for Japanese Quiz availability.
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
-- English course: advanced
('quiz-advanced-019',1,'ja',1,'次の英文を完成させる正しい受け身の倒置表現を選んでください：At no point ___ of the change to the contract.','「At no point」は否定的な表現なので倒置が起こります。受け身の正しい形は「was the client informed」です。','[{"id":"a","text":"the client received notice（顧客は通知を受け取った）"},{"id":"b","text":"did the client inform（顧客は通知した）"},{"id":"c","text":"was the client informed（顧客は通知を受けた）"},{"id":"d","text":"the client did inform（顧客は確かに通知した）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-020',1,'ja',1,'次の英文を完成させる正しい倒置表現を選んでください：So unexpected ___ that the committee requested a second review.','文頭の「So + 形容詞」は倒置を引き起こします。正しい形は「So unexpected was the result that …」です。','[{"id":"a","text":"the result was（結果は〜だった）"},{"id":"b","text":"did the result（結果は〜した）"},{"id":"c","text":"was the result（結果は〜だった）"},{"id":"d","text":"had the result（結果は〜していた）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-039',1,'ja',1,'次の英文の慣用句「in the long run」は何を意味しますか。','「in the long run」は、長い期間を経た後に現れる最終的な結果を指します。','[{"id":"a","text":"Immediately after the purchase.（購入直後に）"},{"id":"b","text":"Over an extended period of time.（長い期間を経て）"},{"id":"c","text":"Only during the first week.（最初の1週間だけ）"},{"id":"d","text":"Before the project begins.（プロジェクト開始前に）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-042',1,'ja',1,'次の英文の空欄に入る正しい語を選んでください：The new attendance rule may ___ how employees plan their shifts.','「affect」は影響を与えるという意味の動詞で、「effect」は結果を表す名詞として使われることが多い語です。','[{"id":"a","text":"effect（影響・結果：主に名詞）"},{"id":"b","text":"affect（影響を与える：動詞）"},{"id":"c","text":"effective（効果的な）"},{"id":"d","text":"affection（愛情）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-043',1,'ja',1,'次の英文の空欄に入る正しい動詞を選んでください：Please ___ a complete backup of all files before the server is replaced.','「ensure」は、何かが確実に起こる、または確実に存在するようにすることを意味します。「assure」は通常、人に安心を与えることを表します。','[{"id":"a","text":"assure（人に保証する・安心させる）"},{"id":"b","text":"ensure（確実にする）"},{"id":"c","text":"insure（保険をかける）"},{"id":"d","text":"reassure（再び安心させる）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-advanced-021',1,'ja',1,'混合条件文を正しく完成させてください：If I had accepted the scholarship, I ___ at university now.','過去完了形は実現しなかった過去の選択を表し、「would be studying」はその現在の結果を表します。','[{"id":"a","text":"would have studied（本来は勉強しただろう）"},{"id":"b","text":"will be studying（勉強しているだろう）"},{"id":"c","text":"would be studying（今ごろ勉強しているだろう）"},{"id":"d","text":"had studied（以前勉強していた）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course: advanced
('zh-en-a-complex-sentences-07',3,'ja',1,'宿題をすべて書き終えたことを明確に示す「把」構文はどれですか。','「我把作业写完了」では、「把」が目的語「作业」を動詞の前に置き、「写完」が動作の完了を示します。','[{"id":"o1","text":"我把作业写完了（私は宿題を書き終えました）"},{"id":"o2","text":"我把作业写得很快（私は宿題をとても速く書きました）"},{"id":"o3","text":"我把作业写在本子上（私は宿題をノートに書きました）"},{"id":"o4","text":"我把作业写到一半（私は宿題を半分まで書きました）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-extra-03',2,'ja',1,'「この手紙を発送してください」という意味を正しく表す「把」構文はどれですか。','「请把这封信寄出去」では、処理の対象「这封信」を動詞句の前に置き、「寄出去」で発送することを表します。','[{"id":"o1","text":"请把这封信寄出去（この手紙を発送してください）"},{"id":"o2","text":"请把这封信放在桌上（この手紙を机の上に置いてください）"},{"id":"o3","text":"请把这封信写完（この手紙を書き終えてください）"},{"id":"o4","text":"请把这封信拿回来（この手紙を持ち帰ってください）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-a-connectors-07',3,'ja',1,'ある状況の後に続いて起きる行動や結果を導入する接続表現はどれですか。','「于是」は、前の状況を受けて次に起きる行動や結果を導入します。','[{"id":"o1","text":"于是（そこで・その結果）"},{"id":"o2","text":"尽管（〜にもかかわらず）"},{"id":"o3","text":"然而（しかし）"},{"id":"o4","text":"尤其（特に）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-extra-05',2,'ja',1,'「成功するには努力が必要である」という必要条件を表す関連表現はどれですか。','「只有努力，才能成功」では、「只有」が必要条件を示し、「才」以降がその条件を満たした場合の結果を示します。','[{"id":"o1","text":"只有……才……（〜して初めて……する）"},{"id":"o2","text":"虽然……但是……（〜だけれども……）"},{"id":"o3","text":"不但……而且……（〜だけでなく……も）"},{"id":"o4","text":"一边……一边……（〜しながら……する）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-a-editing-precision-pinyin-01',1,'ja',1,'「文章校正と表現の正確さ」のテーマで、「歧义」のピンインは何ですか。','「歧义」のピンインは qí yì です。','[{"id":"o1","text":"jiào duì"},{"id":"o2","text":"qí yì"},{"id":"o3","text":"rǒng yú"},{"id":"o4","text":"biāo diǎn"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-a-editing-precision-pinyin-02',1,'ja',1,'「文章校正と表現の正確さ」のテーマで、「冗余」の正しいピンインはどれですか。','「冗余」のピンインは rǒng yú です。','[{"id":"o1","text":"rǒng yú"},{"id":"o2","text":"biāo diǎn"},{"id":"o3","text":"jiào duì"},{"id":"o4","text":"qí yì"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course: beginner
('zh-en-b-describing-people-pinyin-03',1,'ja',1,'「人の特徴を表す語」のテーマで、「友好」のピンインはどれですか。','「友好」のピンインは yǒu hǎo です。','[{"id":"o1","text":"ǎi"},{"id":"o2","text":"yǒu hǎo"},{"id":"o3","text":"rèn zhēn"},{"id":"o4","text":"gāo"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-describing-people-pinyin-04',1,'ja',1,'「人の特徴を表す語」のテーマで、「认真」のピンインはどれですか。','「认真」のピンインは rèn zhēn です。','[{"id":"o1","text":"rèn zhēn"},{"id":"o2","text":"gāo"},{"id":"o3","text":"ǎi"},{"id":"o4","text":"yǒu hǎo"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-directions-location-pinyin-01',1,'ja',1,'「方向と位置」のテーマで、「左边」のピンインは何ですか。','「左边」のピンインは zuǒ biān です。','[{"id":"o1","text":"duì miàn"},{"id":"o2","text":"zuǒ biān"},{"id":"o3","text":"yòu biān"},{"id":"o4","text":"qián miàn"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-directions-location-pinyin-02',1,'ja',1,'「方向と位置」のテーマで、「右边」の正しいピンインはどれですか。','「右边」のピンインは yòu biān です。','[{"id":"o1","text":"yòu biān"},{"id":"o2","text":"qián miàn"},{"id":"o3","text":"duì miàn"},{"id":"o4","text":"zuǒ biān"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-family-relationships-pinyin-01',1,'ja',1,'「家族と人間関係」のテーマで、「父母」のピンインは何ですか。','「父母」のピンインは fù mǔ です。','[{"id":"o1","text":"hái zi"},{"id":"o2","text":"fù mǔ"},{"id":"o3","text":"gē ge"},{"id":"o4","text":"mèi mei"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('zh-en-b-family-relationships-pinyin-02',1,'ja',1,'「家族と人間関係」のテーマで、「哥哥」のピンインはどれですか。','「哥哥」のピンインは gē ge です。','[{"id":"o1","text":"gē ge"},{"id":"o2","text":"mèi mei"},{"id":"o3","text":"hái zi"},{"id":"o4","text":"fù mǔ"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course: advanced
('quiz-ms-en-b081',1,'ja',1,'次の文の原因と結果の関係を保つ言い換えはどれですか：「Hujan lebat menyebabkan acara ditangguhkan.」','「akibat」は大雨が延期の原因であることを保ちます。','[{"id":"a","text":"Acara ditangguhkan akibat hujan yang lebat.（大雨のためイベントは延期されました）"},{"id":"b","text":"Acara diteruskan walaupun hujan lebat.（大雨にもかかわらずイベントは続行されました）"},{"id":"c","text":"Hujan lebat berlaku selepas acara tamat.（イベント終了後に大雨が降りました）"},{"id":"d","text":"Acara menyebabkan hujan turun.（イベントが雨を降らせました）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b111',1,'ja',1,'次の文の意味を保つ言い換えはどれですか：「Pihak sekolah meluluskan permohonan itu.」','能動文を受け身文に変えても、学校が申請を承認したという意味は保たれます。','[{"id":"a","text":"Permohonan itu diluluskan oleh pihak sekolah.（その申請は学校によって承認されました）"},{"id":"b","text":"Permohonan itu ditolak oleh pihak sekolah.（その申請は学校によって却下されました）"},{"id":"c","text":"Pihak sekolah menarik balik permohonan itu.（学校はその申請を取り下げました）"},{"id":"d","text":"Permohonan itu meluluskan pihak sekolah.（その申請は学校を承認しました）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b108',1,'ja',1,'受け身文「Keputusan itu diumumkan oleh pengerusi」で、「oleh pengerusi」はどの役割を示しますか。','「oleh pengerusi」は、動作を行った人、つまり動作主を示します。','[{"id":"a","text":"Menamakan pelaku perbuatan（動作を行う人を示す）"},{"id":"b","text":"Menamakan tempat kejadian（出来事の場所を示す）"},{"id":"c","text":"Menunjukkan masa lampau（過去の時点を示す）"},{"id":"d","text":"Menafikan keputusan（決定を否定する）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b037',1,'ja',1,'組織宛ての正式な手紙に最も適した書き出しはどれですか。','「Tuan/Puan」は、正式な手紙で使われる一般的な敬称です。','[{"id":"a","text":"Tuan/Puan,（拝啓・ご担当者様）"},{"id":"b","text":"Hai semua!（みなさん、こんにちは）"},{"id":"c","text":"Oi,（おい）"},{"id":"d","text":"Apa cerita?（最近どう？）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b069',1,'ja',1,'名前が分からない担当者に正式な手紙を書くとき、最も適切な呼びかけはどれですか。','受取人の名前が分からない場合、「Tuan/Puan」は丁寧な正式表現です。','[{"id":"a","text":"Tuan/Puan（拝啓・ご担当者様）"},{"id":"b","text":"Hai semua（みなさん、こんにちは）"},{"id":"c","text":"Oi kawan（やあ、友だち）"},{"id":"d","text":"Apa cerita?（最近どう？）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b046',1,'ja',1,'証拠に基づく短い議論を組み立てる最も論理的な順序はどれですか。','明確な議論では、主張を示し、証拠で支え、その関連性を説明します。','[{"id":"a","text":"Dakwaan, bukti, huraian（主張、証拠、説明）"},{"id":"b","text":"Bukti, kesimpulan, tajuk（証拠、結論、題名）"},{"id":"c","text":"Huraian, tajuk, dakwaan（説明、題名、主張）"},{"id":"d","text":"Kesimpulan, dakwaan, bukti tanpa kaitan（結論、主張、無関係な証拠）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course: beginner
('quiz-ms-en-b016',1,'ja',1,'助けを求める丁寧な表現はどれですか。','「Boleh saya…」は依頼を柔らかくし、丁寧にします。','[{"id":"a","text":"Boleh saya minta bantuan?（助けをお願いできますか）"},{"id":"b","text":"Kamu mesti buat sekarang.（あなたは今すぐしなければなりません）"},{"id":"c","text":"Pergi dari sini.（ここから出て行ってください）"},{"id":"d","text":"Saya tidak peduli.（私は気にしません）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b017',1,'ja',1,'本を借りる場所は通常どこですか。','「Perpustakaan」は本を借りることができる図書館です。','[{"id":"a","text":"Perpustakaan（図書館）"},{"id":"b","text":"Balai bomba（消防署）"},{"id":"c","text":"Klinik（診療所）"},{"id":"d","text":"Pasar（市場）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b090',1,'ja',1,'次の文を完成させる、順序を示す語はどれですか：「Saya bersarapan. ___, saya pergi ke sekolah.」','「Kemudian」は、前の活動の後に次の活動が起きることを示します。','[{"id":"a","text":"Kemudian（その後）"},{"id":"b","text":"Walaupun（〜だけれども）"},{"id":"c","text":"Kerana（〜なので）"},{"id":"d","text":"Tetapi（しかし）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b053',1,'ja',1,'マレー語で「コップ1杯の水」を注文するときの正しい表現はどれですか。','「Segelas」は、コップ1杯分の飲み物を表す類別表現です。','[{"id":"a","text":"segelas air（コップ1杯の水）"},{"id":"b","text":"seekor air（水1匹）"},{"id":"c","text":"sebatang air（水1本）"},{"id":"d","text":"sehelai air（水1枚）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b093',1,'ja',1,'余暇の活動が好きであることを表す文はどれですか。','「Saya gemar …」は、活動への好みや関心を表します。','[{"id":"a","text":"Saya gemar berkebun pada hujung minggu.（私は週末にガーデニングをするのが好きです）"},{"id":"b","text":"Saya berada di klinik semalam.（私は昨日診療所にいました）"},{"id":"c","text":"Cuaca hari ini mendung.（今日は曇りです）"},{"id":"d","text":"Buku itu milik guru.（その本は先生のものです）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('quiz-ms-en-b055',1,'ja',1,'夜に眠るために通常使う部屋はどれですか。','「Bilik tidur」は寝室を意味します。','[{"id":"a","text":"Bilik tidur（寝室）"},{"id":"b","text":"Dapur（台所）"},{"id":"c","text":"Ruang tamu（居間）"},{"id":"d","text":"Bilik mandi（浴室）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1')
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
