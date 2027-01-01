/* U4.0 Japanese Lessons outbound translations.
 * Source: Japanese permanent lesson catalogue. Preserve source IDs and answer indexes.
 * Authored lesson content; Japanese example strings are intentionally retained as study material.
 */
(() => {
  const translations = {
    en: {
      "ja.lesson.n5.greetings": {
        topic:"Greetings and basic expressions", title:"Use everyday greetings",
        summary:"Practise greetings and short replies that fit the time of day and the situation.",
        explanation:"Japanese greetings vary according to the time of day and your relationship with the other person. Say “おはようございます” in the morning, “こんにちは” during the day, and “こんばんは” when meeting someone in the evening. “さようなら” is used when parting, especially when you will not see the person for some time or in a more formal situation. In everyday conversation, “またね” and “じゃあ、また” are also common. Use “ありがとうございます” to express thanks and “すみません” to apologise. “すみません” is also a useful way to get someone’s attention.",
        points:["Use “おはようございます” when meeting someone in the morning.","“こんにちは” is a daytime greeting; “こんばんは” is used when meeting someone in the evening.","“ありがとうございます” is a polite way to say thank you, while “ありがとう” is used with people you know well.","“すみません” can express a mild apology or be used to get someone’s attention."],
        examples:[
          {phrase:"おはようございます。",reading:"おはようございます。",romaji:"ohayou gozaimasu",usageNote:"A polite greeting used in the morning."},
          {phrase:"こんにちは。お元気ですか。",reading:"こんにちは。おげんきですか。",romaji:"konnichiwa. ogenki desu ka.",usageNote:"A daytime greeting followed by a question about someone’s well-being."},
          {phrase:"ありがとうございます。助かりました。",reading:"ありがとうございます。たすかりました。",romaji:"arigatou gozaimasu. tasukarimashita.",usageNote:"A polite way to express gratitude."}
        ],
        mistakes:["In “こんにちは” and “こんばんは”, the final は is pronounced “wa”.","Use the polite form rather than a shortened casual expression when meeting someone for the first time or speaking to a person of higher status."],
        practices:[
          {q:"Which is a polite greeting when you meet your teacher in the morning?",options:["こんばんは。","おはようございます。","おやすみなさい。"],answer:1,explanation:"“おはようございます” is the polite greeting used in the morning."},
          {q:"Which expression is used when meeting someone during the day?",options:["こんにちは。","おやすみなさい。","さようなら。"],answer:0,explanation:"“こんにちは” is a daytime greeting."},
          {q:"Which expression politely conveys gratitude?",options:["すみません。","ありがとうございます。","またね。"],answer:1,explanation:"“ありがとうございます” is a polite expression of thanks."}
        ]
      },
      "ja.lesson.n5.self-introduction": {
        topic:"Introducing yourself",title:"Share your name and where you are from",
        summary:"Introduce your name, hometown or country of origin, and status using です and basic particles.",
        explanation:"When introducing yourself, use the pattern “わたしは～です” (I am …). The particle は marks the topic. It is written は but pronounced “wa” when used as a particle. To give your name, say “わたしは田中です” (I am Tanaka), following the pattern “わたしは + name + です”. “～出身です” directly states where you are from, while “～から来ました” tells the listener where you came from or travelled from. When meeting someone for the first time, it is natural to finish with “よろしくお願いします”.",
        points:["Give your name with the pattern “わたしは + name + です”, as in “わたしは田中です”.","The particle は marks the topic and is pronounced “wa”.","“マレーシア出身です” directly states your origin. “マレーシアから来ました” says that you came from Malaysia.","Use “よろしくお願いします” as a polite expression when meeting someone for the first time."],
        examples:[
          {phrase:"わたしは田中です。",reading:"わたしはたなかです。",romaji:"watashi wa Tanaka desu.",usageNote:"A basic self-introduction giving your name."},
          {phrase:"マレーシア出身です。",reading:"マレーシアしゅっしんです。",romaji:"Mareeshia shusshin desu.",usageNote:"A natural way to state your place of origin."},
          {phrase:"大学生です。よろしくお願いします。",reading:"だいがくせいです。よろしくおねがいします。",romaji:"daigakusei desu. yoroshiku onegaishimasu.",usageNote:"States your student status and adds a polite first-meeting expression."}
        ],
        mistakes:["The topic particle は is pronounced “wa” in a sentence.","Say “わたしは田中です”, not “わたしです田中”."],
        practices:[
          {q:"Choose the particle for “わたし ___ アミです。”",options:["を","は","に"],answer:1,explanation:"は marks the topic of the sentence."},
          {q:"Which sentence directly states where someone is from?",options:["マレーシア出身です。","マレーシアを来ました。","マレーシアで来ました。"],answer:0,explanation:"“～出身です” directly identifies a person’s place of origin. “～から来ました” describes where the person came from."},
          {q:"Which expression is natural at the end of a self-introduction when meeting someone for the first time?",options:["いただきます。","よろしくお願いします。","おかえりなさい。"],answer:1,explanation:"“よろしくお願いします” is a common polite expression used when meeting someone for the first time."}
        ]
      },
      "ja.lesson.n5.copula": {
        topic:"Noun sentences and です",title:"Use です and ではありません",
        summary:"Make affirmative, negative, and question sentences about nouns and people’s roles.",
        explanation:"Place “です” after a noun to make a polite affirmative sentence. The negative form is “ではありません”; the conversational form “じゃありません” is also common. Add “か” to the end of a sentence to make a question. Unlike English, Japanese does not require you to state the subject every time. When the topic is already clear, you can omit it and simply say “学生です” (I am a student).",
        points:["Noun + です: 学生です。","Noun + ではありません: 先生ではありません。","Noun + ですか: 会社員ですか。","In conversation, “じゃありません” is also used instead of “ではありません”."],
        examples:[
          {phrase:"わたしは学生です。",reading:"わたしはがくせいです。",romaji:"watashi wa gakusei desu.",usageNote:"An affirmative noun sentence."},
          {phrase:"田中さんは先生ではありません。",reading:"たなかさんはせんせいではありません。",romaji:"Tanaka-san wa sensei dewa arimasen.",usageNote:"A polite negative noun sentence."},
          {phrase:"あなたは会社員ですか。",reading:"あなたはかいしゃいんですか。",romaji:"anata wa kaishain desu ka.",usageNote:"A polite question formed with か at the end."}
        ],
        mistakes:["Remember to add か at the end when turning a sentence with です into a question.","ではありません is the polite negative form. じゃない is more casual."],
        practices:[
          {q:"Choose the negative form of “わたしは学生です”.",options:["わたしは学生ではありません。","わたしは学生ですか。","わたしは学生をありません。"],answer:0,explanation:"The polite negative form of a noun sentence is “ではありません”."},
          {q:"Choose the polite question.",options:["先生です。","先生ですか。","先生ではありません。"],answer:1,explanation:"Adding か at the end of the sentence makes it a question."},
          {q:"Which conversational form can be used like “ではありません”?",options:["じゃありません","じゃあります","ではです"],answer:0,explanation:"“じゃありません” is the conversational form of “ではありません”."}
        ]
      }
    },
    zh: {
      "ja.lesson.n5.greetings": {
        topic:"问候与基本表达",title:"使用日常问候语",
        summary:"练习根据一天中的时间和不同场合使用合适的问候语及简短回应。",
        explanation:"日语问候语会根据时间和双方关系而变化。早上见面时说「おはようございます」，白天说「こんにちは」，晚上见面时说「こんばんは」。分别时可以说「さようなら」，尤其适用于一段时间不会再见面或较正式的场合。日常对话中也常用「またね」和「じゃあ、また」。表达感谢时使用「ありがとうございます」，道歉时使用「すみません」。「すみません」也可以用来礼貌地引起别人的注意。",
        points:["早上见面时使用「おはようございます」。","「こんにちは」是白天的问候语；晚上见面时使用「こんばんは」。","「ありがとうございます」是礼貌的感谢表达，「ありがとう」则常用于熟悉的人之间。","「すみません」既可以表示轻微的道歉，也可以用来引起别人的注意。"],
        examples:[
          {phrase:"おはようございます。",reading:"おはようございます。",romaji:"ohayou gozaimasu",usageNote:"早上使用的礼貌问候语。"},
          {phrase:"こんにちは。お元気ですか。",reading:"こんにちは。おげんきですか。",romaji:"konnichiwa. ogenki desu ka.",usageNote:"白天的问候语，并询问对方近况。"},
          {phrase:"ありがとうございます。助かりました。",reading:"ありがとうございます。たすかりました。",romaji:"arigatou gozaimasu. tasukarimashita.",usageNote:"礼貌地表达感谢。"}
        ],
        mistakes:["「こんにちは」和「こんばんは」末尾的「は」读作 wa。","初次见面或面对长辈、上级时，应选择礼貌表达，而不是随意的缩略说法。"],
        practices:[
          {q:"早上遇到老师时，哪一句是礼貌的问候语？",options:["こんばんは。","おはようございます。","おやすみなさい。"],answer:1,explanation:"「おはようございます」是早上使用的礼貌问候语。"},
          {q:"白天遇到别人时，应该使用哪一句？",options:["こんにちは。","おやすみなさい。","さようなら。"],answer:0,explanation:"「こんにちは」是白天使用的问候语。"},
          {q:"哪一句可以礼貌地表达感谢？",options:["すみません。","ありがとうございます。","またね。"],answer:1,explanation:"「ありがとうございます」是礼貌的感谢表达。"}
        ]
      },
      "ja.lesson.n5.self-introduction": {
        topic:"自我介绍",title:"介绍自己的姓名和籍贯",
        summary:"使用「です」和基本助词介绍姓名、来自哪里以及自己的身份。",
        explanation:"自我介绍时，可以使用「わたしは～です」（我是……）这一句型。助词「は」用于标示主题，写作「は」，作为助词时读作 wa。介绍姓名时可以说「わたしは田中です」，也就是「わたしは＋姓名＋です」的结构。「～出身です」直接说明籍贯或出身地；「～から来ました」则表示从某个地方来到这里。初次见面时，最后加上「よろしくお願いします」会显得自然而有礼貌。",
        points:["使用「わたしは＋姓名＋です」介绍姓名，例如「わたしは田中です」。","助词「は」标示主题，读作 wa。","「マレーシア出身です」直接说明来自马来西亚；「マレーシアから来ました」表示从马来西亚来到这里。","初次见面时可以使用「よろしくお願いします」作为礼貌的结束语。"],
        examples:[
          {phrase:"わたしは田中です。",reading:"わたしはたなかです。",romaji:"watashi wa Tanaka desu.",usageNote:"介绍自己姓名的基本句型。"},
          {phrase:"マレーシア出身です。",reading:"マレーシアしゅっしんです。",romaji:"Mareeshia shusshin desu.",usageNote:"自然地说明自己的出身地。"},
          {phrase:"大学生です。よろしくお願いします。",reading:"だいがくせいです。よろしくおねがいします。",romaji:"daigakusei desu. yoroshiku onegaishimasu.",usageNote:"说明自己的学生身份，并使用初次见面时的礼貌表达。"}
        ],
        mistakes:["助词「は」在句子中标示主题时读作 wa。","应说「わたしは田中です」，而不是「わたしです田中」。"],
        practices:[
          {q:"选择正确的助词：「わたし ___ アミです。」",options:["を","は","に"],answer:1,explanation:"「は」用于标示句子的主题。"},
          {q:"哪一句直接说明一个人的出身地？",options:["マレーシア出身です。","マレーシアを来ました。","マレーシアで来ました。"],answer:0,explanation:"「～出身です」直接说明出身地；「～から来ました」说明从哪里来到这里。"},
          {q:"初次见面时，自我介绍结束后使用哪一句最自然？",options:["いただきます。","よろしくお願いします。","おかえりなさい。"],answer:1,explanation:"「よろしくお願いします」是初次见面时常用的礼貌表达。"}
        ]
      },
      "ja.lesson.n5.copula": {
        topic:"名词句与「です」",title:"使用「です」和「ではありません」",
        summary:"学习用肯定、否定和疑问句介绍名词或身份。",
        explanation:"在名词后面加上「です」，可以构成礼貌的肯定句。否定形式是「ではありません」，口语中也常使用「じゃありません」。在句末加上「か」即可构成疑问句。与英语不同，日语不需要每次都说出主语。当谈论对象已经明确时，可以省略主语，只说「学生です」（我是学生）。",
        points:["名词＋です：学生です。","名词＋ではありません：先生ではありません。","名词＋ですか：会社員ですか。","日常对话中也会用「じゃありません」代替「ではありません」。"],
        examples:[
          {phrase:"わたしは学生です。",reading:"わたしはがくせいです。",romaji:"watashi wa gakusei desu.",usageNote:"名词句的肯定形式。"},
          {phrase:"田中さんは先生ではありません。",reading:"たなかさんはせんせいではありません。",romaji:"Tanaka-san wa sensei dewa arimasen.",usageNote:"名词句的礼貌否定形式。"},
          {phrase:"あなたは会社員ですか。",reading:"あなたはかいしゃいんですか。",romaji:"anata wa kaishain desu ka.",usageNote:"在句末加「か」构成礼貌的疑问句。"}
        ],
        mistakes:["把「です」句改成疑问句时，记得在句末加上「か」。","「ではありません」是礼貌的否定形式；「じゃない」则更为随意。"],
        practices:[
          {q:"选择「わたしは学生です」的否定句。",options:["わたしは学生ではありません。","わたしは学生ですか。","わたしは学生をありません。"],answer:0,explanation:"名词句的礼貌否定形式是「ではありません」。"},
          {q:"选择礼貌的疑问句。",options:["先生です。","先生ですか。","先生ではありません。"],answer:1,explanation:"在句末加上「か」就可以构成疑问句。"},
          {q:"哪一种口语形式可以代替「ではありません」？",options:["じゃありません","じゃあります","ではです"],answer:0,explanation:"「じゃありません」是「ではありません」的口语形式。"}
        ]
      }
    },
    ms: {
      "ja.lesson.n5.greetings": {
        topic:"Ucapan salam dan ungkapan asas",title:"Menggunakan ucapan salam harian",
        summary:"Berlatih menggunakan ucapan salam dan jawapan ringkas yang sesuai dengan waktu dan situasi.",
        explanation:"Ucapan salam dalam bahasa Jepun berubah mengikut waktu dan hubungan dengan orang yang diajak bercakap. Gunakan “おはようございます” pada waktu pagi, “こんにちは” pada waktu siang dan “こんばんは” apabila bertemu seseorang pada waktu malam. “さようなら” digunakan ketika berpisah, terutamanya apabila tidak akan berjumpa untuk suatu tempoh atau dalam keadaan yang lebih rasmi. Dalam perbualan harian, “またね” dan “じゃあ、また” juga biasa digunakan. Gunakan “ありがとうございます” untuk mengucapkan terima kasih dan “すみません” untuk meminta maaf. “すみません” juga boleh digunakan untuk menarik perhatian seseorang dengan sopan.",
        points:["Gunakan “おはようございます” apabila bertemu seseorang pada waktu pagi.","“こんにちは” ialah ucapan salam pada waktu siang, manakala “こんばんは” digunakan apabila bertemu seseorang pada waktu malam.","“ありがとうございます” ialah ungkapan terima kasih yang sopan; “ありがとう” lebih sesuai dengan orang yang rapat.","“すみません” boleh digunakan untuk meminta maaf secara ringan atau menarik perhatian seseorang."],
        examples:[
          {phrase:"おはようございます。",reading:"おはようございます。",romaji:"ohayou gozaimasu",usageNote:"Ucapan salam sopan yang digunakan pada waktu pagi."},
          {phrase:"こんにちは。お元気ですか。",reading:"こんにちは。おげんきですか。",romaji:"konnichiwa. ogenki desu ka.",usageNote:"Ucapan salam pada waktu siang yang diikuti pertanyaan tentang keadaan seseorang."},
          {phrase:"ありがとうございます。助かりました。",reading:"ありがとうございます。たすかりました。",romaji:"arigatou gozaimasu. tasukarimashita.",usageNote:"Ungkapan sopan untuk menyampaikan penghargaan."}
        ],
        mistakes:["Dalam “こんにちは” dan “こんばんは”, huruf は yang terakhir disebut sebagai “wa”.","Gunakan bentuk sopan dan bukannya ungkapan ringkas yang santai apabila bertemu seseorang buat kali pertama atau bercakap dengan orang yang lebih tinggi kedudukannya."],
        practices:[
          {q:"Apakah ucapan sopan apabila bertemu guru pada waktu pagi?",options:["こんばんは。","おはようございます。","おやすみなさい。"],answer:1,explanation:"“おはようございます” ialah ucapan sopan yang digunakan pada waktu pagi."},
          {q:"Ungkapan manakah digunakan apabila bertemu seseorang pada waktu siang?",options:["こんにちは。","おやすみなさい。","さようなら。"],answer:0,explanation:"“こんにちは” ialah ucapan salam pada waktu siang."},
          {q:"Ungkapan manakah menyampaikan rasa terima kasih dengan sopan?",options:["すみません。","ありがとうございます。","またね。"],answer:1,explanation:"“ありがとうございます” ialah ungkapan terima kasih yang sopan."}
        ]
      },
      "ja.lesson.n5.self-introduction": {
        topic:"Memperkenalkan diri",title:"Menyatakan nama dan tempat asal",
        summary:"Perkenalkan nama, tempat asal dan status diri menggunakan です serta partikel asas.",
        explanation:"Semasa memperkenalkan diri, gunakan pola “わたしは～です” yang bermaksud “Saya ialah …”. Partikel は menandakan topik ayat. Partikel ini ditulis sebagai は tetapi disebut “wa”. Untuk menyatakan nama, katakan “わたしは田中です”, mengikut pola “わたしは + nama + です”. Ungkapan “～出身です” menyatakan tempat asal secara langsung, manakala “～から来ました” menerangkan tempat seseorang datang atau bertolak. Ketika bertemu seseorang buat kali pertama, ungkapan “よろしくお願いします” sesuai digunakan pada akhir perkenalan.",
        points:["Nyatakan nama menggunakan pola “わたしは + nama + です”, seperti “わたしは田中です”.","Partikel は menandakan topik ayat dan disebut “wa”.","“マレーシア出身です” menyatakan tempat asal secara langsung. “マレーシアから来ました” bermaksud datang dari Malaysia.","Gunakan “よろしくお願いします” sebagai ungkapan sopan ketika berkenalan buat kali pertama."],
        examples:[
          {phrase:"わたしは田中です。",reading:"わたしはたなかです。",romaji:"watashi wa Tanaka desu.",usageNote:"Pola asas untuk memperkenalkan nama sendiri."},
          {phrase:"マレーシア出身です。",reading:"マレーシアしゅっしんです。",romaji:"Mareeshia shusshin desu.",usageNote:"Cara semula jadi untuk menyatakan tempat asal."},
          {phrase:"大学生です。よろしくお願いします。",reading:"だいがくせいです。よろしくおねがいします。",romaji:"daigakusei desu. yoroshiku onegaishimasu.",usageNote:"Menyatakan status sebagai pelajar dan menambah ungkapan sopan ketika pertemuan pertama."}
        ],
        mistakes:["Partikel は disebut “wa” apabila digunakan untuk menandakan topik dalam ayat.","Katakan “わたしは田中です”, bukannya “わたしです田中”."],
        practices:[
          {q:"Pilih partikel yang betul: “わたし ___ アミです。”",options:["を","は","に"],answer:1,explanation:"は digunakan untuk menandakan topik ayat."},
          {q:"Ayat manakah menyatakan tempat asal seseorang secara langsung?",options:["マレーシア出身です。","マレーシアを来ました。","マレーシアで来ました。"],answer:0,explanation:"“～出身です” menyatakan tempat asal secara langsung. “～から来ました” menerangkan tempat seseorang datang."},
          {q:"Apakah ungkapan yang sesuai pada akhir perkenalan apabila bertemu seseorang buat kali pertama?",options:["いただきます。","よろしくお願いします。","おかえりなさい。"],answer:1,explanation:"“よろしくお願いします” ialah ungkapan sopan yang biasa digunakan ketika pertemuan pertama."}
        ]
      },
      "ja.lesson.n5.copula": {
        topic:"Ayat nama dan です",title:"Menggunakan です dan ではありません",
        summary:"Bina ayat penyata, negatif dan soalan tentang kata nama serta identiti seseorang.",
        explanation:"Letakkan “です” selepas kata nama untuk membentuk ayat penyata yang sopan. Bentuk negatifnya ialah “ではありません”; bentuk perbualan “じゃありません” juga kerap digunakan. Tambahkan “か” pada hujung ayat untuk membentuk soalan. Berbeza daripada bahasa Inggeris, bahasa Jepun tidak memerlukan subjek disebut setiap kali. Apabila topik sudah jelas, subjek boleh digugurkan dan anda hanya perlu berkata “学生です” (Saya pelajar).",
        points:["Kata nama + です: 学生です。","Kata nama + ではありません: 先生ではありません。","Kata nama + ですか: 会社員ですか。","Dalam perbualan, “じゃありません” juga digunakan sebagai ganti “ではありません”."],
        examples:[
          {phrase:"わたしは学生です。",reading:"わたしはがくせいです。",romaji:"watashi wa gakusei desu.",usageNote:"Bentuk penyata bagi ayat nama."},
          {phrase:"田中さんは先生ではありません。",reading:"たなかさんはせんせいではありません。",romaji:"Tanaka-san wa sensei dewa arimasen.",usageNote:"Bentuk negatif yang sopan bagi ayat nama."},
          {phrase:"あなたは会社員ですか。",reading:"あなたはかいしゃいんですか。",romaji:"anata wa kaishain desu ka.",usageNote:"Soalan sopan yang dibentuk dengan meletakkan か pada hujung ayat."}
        ],
        mistakes:["Jangan lupa menambah か pada hujung ayat apabila menukarkan ayat です menjadi soalan.","ではありません ialah bentuk negatif yang sopan. じゃない pula lebih santai."],
        practices:[
          {q:"Pilih ayat negatif bagi “わたしは学生です”.",options:["わたしは学生ではありません。","わたしは学生ですか。","わたしは学生をありません。"],answer:0,explanation:"Bentuk negatif yang sopan bagi ayat nama ialah “ではありません”."},
          {q:"Pilih soalan yang sopan.",options:["先生です。","先生ですか。","先生ではありません。"],answer:1,explanation:"Menambah か pada hujung ayat akan membentuk soalan."},
          {q:"Bentuk perbualan manakah boleh digunakan seperti “ではありません”?",options:["じゃありません","じゃあります","ではです"],answer:0,explanation:"“じゃありません” ialah bentuk perbualan bagi “ではありません”."}
        ]
      }
    }
  };
  window.SWIFT_JAPANESE_LESSON_TRANSLATIONS = Object.freeze(translations);
  window.SWIFT_JAPANESE_LESSON_TRANSLATIONS_BY_TARGET = Object.freeze(translations);
})();
