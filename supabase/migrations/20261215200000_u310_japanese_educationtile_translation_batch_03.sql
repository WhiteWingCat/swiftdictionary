-- U3.10 Japanese EducationTile translation batch 03.
-- Third balanced sample for each existing course/type/difficulty; source question identities stay canonical.
begin;

insert into private.educationtile_question_translation_overlays(
 question_id,question_revision,target_language_code,translation_revision,
 prompt_text,hint_text,explanation_text,option_translations,
 status,automated_qa_status,translation_method,automated_qa_version
) values
-- English course
('et-en-en-native-ms-b-a-003',1,'ja',1,'その提案は人気がありましたが、委員会は懐疑的な姿勢を保ち、さらなる証拠を求めました。',null,'「sceptical」は、簡単には納得せず、証拠を求める態度を表します。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-b-b-003',1,'ja',1,'傘は雨が降るときに使います。',null,'三人称単数の現在形では「rains」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-b-i-003',1,'ja',1,'マネージャーは、金曜日までに報告書を完成させるよう私たちに頼みました。',null,'動詞「ask」の後には、目的語と to 不定詞を続けることができます。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-23',1,'ja',1,'英単語を完成させてください：co＿s＿q＿e＿ce（行動や出来事の結果）。',null,'完成した単語は「consequence」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-03',1,'ja',1,'英単語を完成させてください：w＿t＿r（飲む液体）。',null,'完成した単語は「water」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-l-13',1,'ja',1,'英単語を完成させてください：en＿i＿o＿m＿nt（私たちを取り巻く自然界）。',null,'完成した単語は「environment」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-a-003',1,'ja',1,'一見すると矛盾しているようでありながら、真実を示すことがある表現を指す語はどれですか。',null,'「paradox」は、一見矛盾しているように見え、深く考えるきっかけとなる表現です。','[{"id":"a","text":"逆説"},{"id":"b","text":"類推"},{"id":"c","text":"逸話"},{"id":"d","text":"婉曲表現"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-b-003',1,'ja',1,'正しい前置詞を選んでください：猫はベッドの___に隠れています。',null,'「under」は、ベッドより下の位置を表します。','[{"id":"a","text":"下に"},{"id":"b","text":"〜の間に"},{"id":"c","text":"横切って"},{"id":"d","text":"〜の間に"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-ms-q-i-003',1,'ja',1,'正しい間接話法を選んでください：「私は忙しい」と彼女は言いました。',null,'この間接話法では、通常、現在形を過去形に戻します。','[{"id":"a","text":"彼女は自分が忙しいと言った（時制の後退なし）。"},{"id":"b","text":"彼女は自分が忙しかったと言った（過去形）。"},{"id":"c","text":"彼女は私が忙しかったと言った（主語は「私」）。"},{"id":"d","text":"彼女は自分が忙しいを持っていると言った（文法的に誤り）。"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-23',1,'ja',1,'短縮関係詞節は、完全な関係詞節の代わりに使える場合があります。正しいですか、それとも間違いですか。',null,'「the person standing there」は「the person who is standing there」を意味することがあります。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-03',1,'ja',1,'現在形では、「she walk」は文法的に正しい表現です。正しいですか、それとも間違いですか。',null,'三人称単数の主語には、通常「walk」ではなく「walks」を使います。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-en-en-native-zh-t-13',1,'ja',1,'限定用法の関係詞節は、どの人や物を指しているのかを特定します。正しいですか、それとも間違いですか。',null,'限定用法の関係詞節は、名詞を特定するために必要な情報を加えます。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Simplified Chinese course
('et-exp-zh-zh-b-advanced-04',1,'ja',1,'細部まで注意深い編集者は、すべての行を確認しました。',null,'空欄に入る語は「一丝不苟」（細部まで注意深い）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-beginner-03',1,'ja',1,'川が村のそばを流れています。',null,'空欄に入る語は「河流」（川）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-b-intermediate-03',1,'ja',1,'ヘルメットは頭部を守ることができます。',null,'空欄に入る語は「保护」（守る／保護する）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-advanced-03',1,'ja',1,'語句を完成させてください：不可＿免（必ず起こり、避けられないこと）。',null,'完成した語句は「不可避免」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-beginner-03',1,'ja',1,'語句を完成させてください：河＿（陸地を自然に流れる水路）。',null,'完成した語句は「河流」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-l-intermediate-03',1,'ja',1,'語句を完成させてください：保＿（人や物を危害から守ること）。',null,'完成した語句は「保护」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-advanced-03',1,'ja',1,'「必ず起こり、避けられないこと」を意味する語はどれですか。',null,'「不可避免」は、必ず起こり、避けられないことを意味します。','[{"id":"a","text":"細部まで注意深い"},{"id":"b","text":"割り当てる"},{"id":"c","text":"避けられない"},{"id":"d","text":"妥協する"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-beginner-03',1,'ja',1,'「陸地を自然に流れる水路」を意味する語はどれですか。',null,'「河流」は、陸地を自然に流れる水路を意味します。','[{"id":"a","text":"図書館"},{"id":"b","text":"注意深い"},{"id":"c","text":"川"},{"id":"d","text":"借りる"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-q-intermediate-03',1,'ja',1,'「人や物を危害から守ること」を意味する語はどれですか。',null,'「保护」は、人や物を危害から守ることを意味します。','[{"id":"a","text":"決定する"},{"id":"b","text":"比較する"},{"id":"c","text":"保護する"},{"id":"d","text":"〜にもかかわらず"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-advanced-03',1,'ja',1,'「不可避免」は「必ず起こり、避けられない」という意味です。正しいですか、それとも間違いですか。',null,'「不可避免」は「必ず起こり、避けられない」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-beginner-03',1,'ja',1,'「河流」は「陸地を自然に流れる水路」という意味です。正しいですか、それとも間違いですか。',null,'「河流」は「陸地を自然に流れる水路」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-zh-zh-t-intermediate-03',1,'ja',1,'「保护」は「人や物を危害から守る」という意味です。正しいですか、それとも間違いですか。',null,'「保护」は「人や物を危害から守る」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),

-- Malaysian Standard Malay course
('et-exp-ms-ms-b-advanced-03',1,'ja',1,'変化の中には、避けられないものもあります。',null,'空欄に入る語は「tidak dapat dielakkan」（避けられない）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-beginner-04',1,'ja',1,'私たちは{{blank}}で静かに勉強します。',null,'空欄に入る語は「perpustakaan」（図書館）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-b-intermediate-03',1,'ja',1,'ヘルメットは頭を守ってくれます。',null,'空欄に入る語は「melindungi」（守る）です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-advanced-03',1,'ja',1,'単語を完成させてください：tidak dapa＿ dielakkan（必ず起こり、避けられない）。',null,'完成した語句は「tidak dapat dielakkan」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-beginner-03',1,'ja',1,'単語を完成させてください：sun＿ai（陸地を自然に流れる水路）。',null,'完成した単語は「sungai」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-l-intermediate-03',1,'ja',1,'単語を完成させてください：melin＿ungi（人や物を危険から守ること）。',null,'完成した単語は「melindungi」です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-advanced-03',1,'ja',1,'「必ず起こり、避けられない」という意味の語はどれですか。',null,'「tidak dapat dielakkan」は「必ず起こり、避けられない」という意味です。','[{"id":"a","text":"注意深い"},{"id":"b","text":"割り当てる"},{"id":"c","text":"避けられない"},{"id":"d","text":"妥協する"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-beginner-03',1,'ja',1,'「陸地を自然に流れる水路」を意味する語はどれですか。',null,'「sungai」は「陸地を自然に流れる水路」を意味します。','[{"id":"a","text":"図書館"},{"id":"b","text":"注意深い"},{"id":"c","text":"川"},{"id":"d","text":"借りる"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-q-intermediate-03',1,'ja',1,'「人や物を危害から守る」という意味の語はどれですか。',null,'「melindungi」は「人や物を危害から守る」という意味です。','[{"id":"a","text":"決定"},{"id":"b","text":"比較する"},{"id":"c","text":"保護する"},{"id":"d","text":"〜にもかかわらず"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-advanced-03',1,'ja',1,'「tidak dapat dielakkan」は「必ず起こり、避けられない」という意味です。正しいですか、それとも間違いですか。',null,'「tidak dapat dielakkan」は「必ず起こり、避けられない」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-beginner-03',1,'ja',1,'「sungai」は「陸地を自然に流れる水路」という意味です。正しいですか、それとも間違いですか。',null,'「sungai」は「陸地を自然に流れる水路」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1'),
('et-exp-ms-ms-t-intermediate-03',1,'ja',1,'「melindungi」は「人や物を危害から守る」という意味です。正しいですか、それとも間違いですか。',null,'「melindungi」は「人や物を危害から守る」という意味です。',null,'approved','passed','ai_generated','u3.10-ja-1');

commit;
