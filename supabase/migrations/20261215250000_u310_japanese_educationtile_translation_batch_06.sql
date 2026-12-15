-- U3.10 Japanese EducationTile translation batch 06.
-- Sixth balanced sample for each existing course/type/difficulty.
begin;

insert into private.educationtile_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,hint_text,explanation_text,option_translations,
 status,automated_qa_status,translation_method,automated_qa_version
) values
-- English course
('et-en-en-native-zh-b-14',1,'ja',1,'その提案は、費用が承認済み予算の範囲内に収まることを条件として実行可能です。',null,'「provided that」は条件を導入し、主語が複数形の「costs」なので「remain」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-02',1,'ja',1,'本を棚の上に置いてください。',null,'物が表面に接して置かれる場合は「on」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-b-08',1,'ja',1,'マネージャーは、金曜日までに書類を提出するよう私たちに頼みました。',null,'「by」は期限を表し、金曜日より遅くならないことを意味します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-26',1,'ja',1,'英単語を完成させてください：in＿vi＿a＿le（必ず起こること）。',null,'完成した単語は「inevitable」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-06',1,'ja',1,'英単語を完成させてください：mo＿n＿ng（一日の早い時間帯）。',null,'完成した単語は「morning」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-16',1,'ja',1,'英単語を完成させてください：ne＿e＿s＿ry（必要であり、任意ではないこと）。',null,'完成した単語は「necessary」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-14',1,'ja',1,'正しい未来の条件文を選んでください：明日雨が降ったら、私たちは屋内に___。',null,'起こり得る未来の条件には、if 節で現在形、結果節で will を使うのが一般的です。','[{"id":"a","text":"屋内にいる"},{"id":"b","text":"屋内にいるでしょう"},{"id":"c","text":"屋内にいた"},{"id":"d","text":"屋内にいただろう（文法的に誤り）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-02',1,'ja',1,'正しい冠詞を選んでください：彼女は保護施設から猫を1匹引き取りました。',null,'子音で始まる単数可算名詞の前には「a」を使います。','[{"id":"a","text":"不定冠詞 a"},{"id":"b","text":"不定冠詞 an"},{"id":"c","text":"定冠詞 the"},{"id":"d","text":"冠詞なし"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-q-08',1,'ja',1,'正しい比較級を選んでください：このルートは以前のものより___。',null,'「short」の比較級は「shorter」です。','[{"id":"a","text":"短い"},{"id":"b","text":"より短い"},{"id":"c","text":"最も短い"},{"id":"d","text":"もっと短い（標準的でない比較級）"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-26',1,'ja',1,'懸垂修飾語は、誰が動作を行っているのかを不明確にすることがあります。正しいですか、それとも間違いですか。',null,'修飾語が意図した主語に論理的に結び付いていないように見えることがあります。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-06',1,'ja',1,'「went」は「go」の過去形です。正しいですか、それとも間違いですか。',null,'「go」の不規則な過去形は「went」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-16',1,'ja',1,'第二条件文では、一般に if 節に過去形、結果節に would を使います。正しいですか、それとも間違いですか。',null,'例：「If I had time, I would help.」',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course
('et-exp-zh-zh-b-advanced-07',1,'ja',1,'旅行はあなたの{{blank}}を変えることがあります。',null,'空欄に入る語は「观点」（見解・視点）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-beginner-06',1,'ja',1,'少しの間、あなたの鉛筆を借りてもいいですか。',null,'空欄に入る語は「借用」（借りる）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-intermediate-06',1,'ja',1,'雨が降っているにもかかわらず、試合は続いています。',null,'空欄に入る語は「尽管」（〜にもかかわらず）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-advanced-06',1,'ja',1,'語句を完成させてください：妥＿（双方が譲り合って達成する合意）。',null,'完成した語句は「妥协」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-beginner-06',1,'ja',1,'語句を完成させてください：借＿（他人の物を一時的に使い、後で返すこと）。',null,'完成した語句は「借用」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-intermediate-06',1,'ja',1,'語句を完成させてください：尽＿（前の内容と対比する語句を導く表現）。',null,'完成した語句は「尽管」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-advanced-06',1,'ja',1,'「双方が譲り合って達成する合意」を意味する語はどれですか。',null,'「妥协」は、双方が譲り合って達成する合意を意味します。','[{"id":"a","text":"見解"},{"id":"b","text":"妥協する"},{"id":"c","text":"持続可能な"},{"id":"d","text":"信頼できる"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-beginner-06',1,'ja',1,'「他人の物を一時的に使い、後で返すこと」を意味する語はどれですか。',null,'「借用」は、他人の物を一時的に使い、後で返すことを意味します。','[{"id":"a","text":"到着する"},{"id":"b","text":"借りる"},{"id":"c","text":"静かな"},{"id":"d","text":"空腹の"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-intermediate-06',1,'ja',1,'「前の内容と対比する語句を導く表現」を意味する語はどれですか。',null,'「尽管」は、前の内容と対比する語句を導く表現です。','[{"id":"a","text":"証拠"},{"id":"b","text":"〜にもかかわらず"},{"id":"c","text":"減らす"},{"id":"d","text":"必要とする"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-advanced-06',1,'ja',1,'「妥协」は「物事を捉えたり理解したりする特定の角度」という意味です。正しいですか、それとも間違いですか。',null,'「妥协」の正しい意味は「双方が譲り合って達成する合意」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-beginner-06',1,'ja',1,'「借用」は「ある場所に到着する」という意味です。正しいですか、それとも間違いですか。',null,'「借用」の正しい意味は「他人の物を一時的に使い、後で返すこと」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-intermediate-06',1,'ja',1,'「尽管」は「結論を裏付ける事実や情報」という意味です。正しいですか、それとも間違いですか。',null,'「尽管」の正しい意味は「前の内容と対比する語句を導く表現」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course
('et-exp-ms-ms-b-advanced-06',1,'ja',1,'双方は妥協に達しました。',null,'空欄に入る語は「kompromi」（妥協）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-beginner-06',1,'ja',1,'少しの間、あなたの鉛筆を借りてもいいですか。',null,'空欄に入る語は「meminjam」（借りる）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-intermediate-09',1,'ja',1,'この課題には忍耐が必要です。',null,'空欄に入る語は「memerlukan」（必要とする）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-advanced-06',1,'ja',1,'単語を完成させてください：komp＿omi（双方が譲り合って達成する合意）。',null,'完成した単語は「kompromi」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-beginner-06',1,'ja',1,'単語を完成させてください：memi＿jam（他人の物を一時的に使い、後で返すこと）。',null,'完成した単語は「meminjam」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-intermediate-06',1,'ja',1,'単語を完成させてください：wala＿pun（前の内容と対比する接続詞）。',null,'完成した単語は「walaupun」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-advanced-06',1,'ja',1,'「双方が譲り合って達成する合意」を意味する語はどれですか。',null,'「kompromi」は「双方が譲り合って達成する合意」を意味します。','[{"id":"a","text":"視点"},{"id":"b","text":"妥協"},{"id":"c","text":"持続可能な"},{"id":"d","text":"信頼できる"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-beginner-06',1,'ja',1,'「他人の物を一時的に使い、後で返すこと」を意味する語はどれですか。',null,'「meminjam」は、他人の物を一時的に使い、後で返すことを意味します。','[{"id":"a","text":"到着する"},{"id":"b","text":"借りる"},{"id":"c","text":"静かな"},{"id":"d","text":"空腹の"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-intermediate-06',1,'ja',1,'「何かを必要とする」という意味の語はどれですか。',null,'「memerlukan」は「何かを必要とする」という意味です。','[{"id":"a","text":"証拠"},{"id":"b","text":"〜にもかかわらず"},{"id":"c","text":"減らす"},{"id":"d","text":"必要とする"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-advanced-06',1,'ja',1,'「kompromi」は「物事を捉えたり理解したりする特定の角度」という意味です。正しいですか、それとも間違いですか。',null,'「kompromi」の正しい意味は「双方が譲り合って達成する合意」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-beginner-06',1,'ja',1,'「meminjam」は「ある場所に到着する」という意味です。正しいですか、それとも間違いですか。',null,'「meminjam」の正しい意味は「他人の物を一時的に使い、後で返すこと」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-intermediate-06',1,'ja',1,'「walaupun」は「結論を裏付ける事実や情報」という意味です。正しいですか、それとも間違いですか。',null,'「walaupun」の正しい意味は「前の内容と対比する接続詞」です。',null,'approved','passed','ai_generated','u3.10-ja-1');

commit;
