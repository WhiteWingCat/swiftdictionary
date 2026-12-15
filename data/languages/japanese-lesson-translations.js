/* U3.10 Japanese support-language translations for existing permanent Lessons.
 * Source lesson IDs and practice answer indexes are preserved. Machine-assisted draft;
 * human linguistic review is post-release follow-up, not a development gate.
 */
(() => {
  const current = window.SWIFT_LESSON_TRANSLATIONS_JA || {};
  const en = current.en || {};
  Object.assign(en, {
    "b-sentence": {
      topic:"文の基本",
      title:"わかりやすい基本文を作る",
      summary:"英語の基本的な文で一般的な語順を学びます。",
      explanation:"英語の平叙文では、通常、動詞の前に主語を置きます。動詞が目的語を取る場合、目的語は通常その後に続きます。この語順によって、誰が動作を行い、何がその動作の対象なのかが分かります。基本的な文では、there is / there are を使って、何かが存在することや、ある場所にあることも表します。there is は単数名詞または不可算名詞と使い、there are は複数名詞と使います。現在形の疑問文では、I・you・we・they を主語にすると通常 do で始まり、he・she・it を主語にすると does で始め、その後に動詞の原形を置きます。形容詞は通常、説明する名詞の前に置きます。",
      points:["基本的な平叙文は、主語＋動詞＋目的語の語順になることがよくあります。","主語は、文が誰または何について述べているかを示します。","there is は単数名詞または不可算名詞と使い、there are は複数名詞と使います。","you を使う疑問文では Do you…?、he を使う疑問文では Does he…? とします。does の後の主要動詞は原形にします。","説明を表す形容詞は、a red bag のように通常名詞の前に置きます。"],
      examples:["Maya reads a book every evening.","The small dog follows its owner.","There is a book on the table.","There are three chairs in the room.","Do you like music? Does he work here?","She has a red bag."],
      breakdown:{title:"文の各要素を確認する",intro:"次のラベルは、例文の各部分がどのような役割を果たすかを示しています。",sentence:[{text:"Maya",role:"subject"},{text:"reads",role:"verb"},{text:"a book every evening.",role:"object"}],parts:[{text:"Maya",label:"主語 · 動作をする人"},{text:"reads",label:"動詞 · 動作"},{text:"a book",label:"目的語 · 読まれるもの"}]},
      mistakes:["誤：Reads Maya a book. 正：Maya reads a book."],
      practices:[
        {q:"基本的な平叙文の一般的な語順を選びましょう。",options:["Verb + subject + object","Subject + verb + object","Object + subject + verb"],answer:1},
        {q:"「The young artist painted a mural.」の主語はどの部分ですか？",options:["The young artist","painted","a mural"],answer:0},
        {q:"主語・動詞・目的語の一般的な語順になっている文を選びましょう。",options:["The children planted flowers.","Planted the children flowers.","Flowers the children planted."],answer:0},
        {q:"正しい文を選びましょう。",options:["There is three chairs.","There are three chairs.","There be three chairs."],answer:1},
        {q:"正しい疑問文を選びましょう。",options:["Does he works here?","Does he work here?","Do he work here?"],answer:1}
      ]
    },
    "b-present": {
      topic:"動詞の時制",
      title:"現在形を使う",
      summary:"習慣、事実、規則的に起こることを表します。",
      explanation:"現在形は、習慣、繰り返される動作、一般的な事実を表します。肯定文では、三人称単数の主語に対して、通常、動詞に -s または -es を付けます。現在形の否定文と疑問文は do または does を使って作ります。I・you・we・they には do not / don't を使い、he・she・it には does not / doesn't を使います。疑問文では do または does を主語の前に置き、主要動詞は原形にします。usually のような頻度を表す副詞は、通常、一般動詞の前に置きますが、be 動詞の後に置きます。",
      points:["I・you・we・they には動詞の原形を使います。","he・she・it には動詞の末尾に -s または -es を付けます。","否定文：They do not like coffee; he does not work here.","疑問文：Do you like music? Does she walk to work?","usually は通常、一般動詞の前に置きます：She usually drinks tea in the evening."],
      examples:["I walk to work every day.","She walks to work every day.","They do not like coffee.","Does your brother go to school by bus?","She usually drinks tea in the evening.","The shop opens at nine every morning."],
      breakdown:{title:"現在形の文の構造",intro:"頻度を表す副詞は通常、主要動詞の前に置きます。主語・動詞・目的語は文の中心的な構造を保ちます。",sentence:[{text:"She",role:"subject"},{text:"usually",role:"adverbial"},{text:"drinks",role:"verb"},{text:"tea",role:"object"},{text:"in the evening.",role:"adverbial"}],parts:[{text:"She",label:"主語 · 動作をする人"},{text:"usually",label:"副詞 · 頻度"},{text:"drinks",label:"動詞 · 動作"},{text:"tea",label:"目的語 · 飲むもの"},{text:"in the evening",label:"時を表す句"}]},
      mistakes:["誤：He work here. 正：He works here.","誤：She usually drinks tea usually in the evening. 正：She usually drinks tea in the evening.","does の後は動詞の原形を使います：Does he work?（Does he works? ではありません）"],
      practices:[
        {q:"正しい文を選びましょう。",options:["She play tennis on Sundays.","She plays tennis on Sundays.","She playing tennis on Sundays."],answer:1},
        {q:"弟は毎日、電車で仕事に行きます。空欄に入る動詞の形を選びましょう。 My brother ___ to work by train every day.",options:["travel","travels","is travel"],answer:1},
        {q:"一般的な事実を表す文はどれですか？",options:["Water boiled at 100°C at sea level.","Water boils at 100°C at sea level.","Water is boil at 100°C at sea level."],answer:1},
        {q:"正しい否定文を選びましょう。",options:["They doesn't like coffee.","They don't like coffee.","They not like coffee."],answer:1},
        {q:"usually の自然な位置を選びましょう。",options:["She drinks usually tea.","She usually drinks tea.","Usually she drinks usually tea."],answer:1}
      ]
    },
    "b-articles": {
      topic:"名詞と冠詞",
      title:"a・an・the を使い分ける",
      summary:"英語の名詞に冠詞が必要となる場合を理解します。",
      explanation:"a と an は、まだ特定されていない単数の可算名詞を初めて話題にするときに使います。どちらを使うかは、最初の文字ではなく最初の音で決めます。the は、状況や前後の文脈から聞き手が特定できる名詞に使います。身近な物を使った例も確認しましょう。umbrella は /ʌ/ という母音で始まるため、初めて紹介するときは an umbrella と言います。つづりは u で始まりますが、冠詞の選択は発音に基づきます。",
      points:["子音の音で始まる名詞の前には a、母音の音で始まる名詞の前には an を使います。","聞き手が特定のものを識別できる場合は the を使います。","umbrella は母音の音で始まるため an umbrella と言います。"],
      examples:["I saw an owl near the tree.","Please close the door.","She took an umbrella because it looked like rain."],
      mistakes:["hour は母音の音で始まるため an hour と言います。","特定できる名詞を指す場合に the を使います。すべての名詞に自動的に the を付けるわけではありません。"],
      breakdown:{title:"冠詞を選ぶ手がかり",intro:"名詞が初めて登場するのか、文脈から特定できるのか、母音の音で始まるのかを確認しましょう。",parts:[{text:"an owl",label:"初めて登場する名詞 · 母音の音"},{text:"the tree",label:"文脈から特定できる名詞"},{text:"an hour",label:"h で始まるが、最初の音は母音"}]},
      practices:[
        {q:"初めて話題にする場合、正しい表現を選びましょう。",options:["a apple","an apple","the apple in every context"],answer:1},
        {q:"冠詞を選びましょう：She waited for ___ bus we had booked.",options:["a","an","the"],answer:2},
        {q:"自然な表現を選びましょう。",options:["a honest answer","an honest answer","the honest answer in every context"],answer:1},
        {q:"なぜ an hour と言うのでしょうか。",options:["h は母音字だから","最初の音が母音だから","h で始まる単語はすべて an を使うから"],answer:1},
        {q:"正しい表現を選びましょう：“She packed ___ umbrella.”",options:["a","an","the"],answer:1}
      ]
    }
,
    "b-verb-combinations": {
      topic:"日常で使う語彙",
      title:"日常でよく使う語彙を身につける",
      summary:"日常の場面で使う動詞と名詞の自然な組み合わせや、様子を表す形容詞を学びます。",
      explanation:"日常の動作は、よく使われる動詞と名詞の組み合わせで表すことが多くあります。英語では do homework（宿題をする）、make breakfast（朝食を作る）、take a break（休憩する）、catch a bus（バスに乗る）のように言います。自然な動詞の選択は名詞によって決まるため、単語を一つずつ訳すのではなく、組み合わせ全体を覚えましょう。日常語彙には、物事の特徴を説明する形容詞も含まれます。exciting は強い関心や熱意を引き起こす様子、beautiful は見た目がとても美しい様子を表します。crowded は人が多く空間に余裕がない場所、comfortable は気持ちよくくつろげる状態、delicious はとてもおいしい食べ物を表します。boring は興味を引かない様子で、exciting の反対の意味です。friendly は親切で親しみやすい人や態度、quiet は静かな様子、useful は目的に役立つこと、expensive は値段が高いことを表します。make a mistake、take a break、have breakfast、do homework、pay attention、keep a promise は慣用的な動詞と名詞の組み合わせです。単語を別々に訳すのではなく、表現全体を覚えましょう。",
      points:[
        "よく使われる動詞と名詞の組み合わせは、ひとまとまりの表現として覚えましょう。",
        "似た意味でも、名詞によって自然に使われる動詞は異なります。",
        "自然な組み合わせを選ぶときは、前後の状況を手がかりにしましょう。",
        "形容詞は、人、場所、食べ物、経験などの特徴や状態を説明します。",
        "exciting は強い関心や熱意を引き起こすこと、beautiful は見た目がとても美しいことを表します。",
        "crowded は人が多い場所、comfortable は気持ちよくくつろげる状態を表します。",
        "delicious は食べ物や飲み物がとてもおいしいことを表します。",
        "boring は興味を引かないこと、exciting は興味や熱意を引き起こすことを表します。",
        "friendly は親切で親しみやすいこと、quiet は音が少なく静かなことを表します。",
        "useful は目的に役立つこと、expensive は値段が高いことを表します。",
        "make a mistake は間違えること、take a break は短い休憩を取ることです。",
        "have breakfast は朝食を食べること、do homework は宿題や学習課題を行うことです。",
        "pay attention は注意を払うこと、keep a promise は約束を守ることです。"
      ],
      examples:[
        "夕食の前に宿題をしなければなりません。（I need to do my homework before dinner.）",
        "私たちはたいてい次の停留所でバスに乗ります。（We usually catch the bus at the next stop.）",
        "少し休憩しましょう。（Let's take a short break.）",
        "その科学番組はわくわくする内容でした。（The science show was exciting.）",
        "駅の近くで美しい庭を見ました。（We saw a beautiful garden near the station.）",
        "カフェは混んでいましたが、座席は快適でした。（The café was crowded, but the seats were comfortable.）",
        "スープはおいしく、スタッフは親切でした。（The soup was delicious, and the staff were friendly.）",
        "講義は退屈でしたが、実習はわくわくする内容でした。（The lecture was boring, but the practical activity was exciting.）",
        "スタッフは親切で、図書館は静かでした。（The staff were friendly, and the library was quiet.）",
        "この便利なガイドは高価ではありません。（This useful guide is not expensive.）",
        "疲れているときは誰でも間違えることがあります。（Everyone can make a mistake when they are tired.）",
        "この練習の後で休憩しましょう。（Let's take a break after this exercise.）",
        "私は家で朝食を食べ、夕食の後に宿題をします。（I have breakfast at home and do my homework after dinner.）",
        "道路に注意を払い、約束を守ってください。（Please pay attention to the road and keep your promise.）"
      ],
      mistakes:["誤：make homework。正：do homework（宿題をする）。","誤：do a break。正：take a break（休憩する）。"],
      practices:[
        {q:"自然な英語の表現を選びましょう。",options:["make homework（宿題を作る）","do homework（宿題をする）","take homework（宿題を取る）"],answer:1},
        {q:"私たちは通常、午前8時にバスに ___。",options:["catch（乗る）","make（作る）","do（する）"],answer:0},
        {q:"2時間勉強したので、少し休憩を ___。",options:["do（する）","make（作る）","take（取る）"],answer:2},
        {q:"朝食を準備する自然な表現を選びましょう。",options:["make breakfast（朝食を作る）","catch breakfast","do breakfast"],answer:0},
        {q:"exciting の意味として最も適切なものはどれですか？",options:["強い関心や熱意を引き起こす","人を眠くさせる","人が多く、空間が狭い"],answer:0},
        {q:"「We saw a ___ garden.」に最も適切な形容詞はどれですか？",options:["beautiful（美しい）","crowded（混雑した）","delicious（おいしい）"],answer:0},
        {q:"人が多く、空間に余裕がない場所を表す語はどれですか？",options:["quiet（静かな）","crowded（混雑した）","comfortable（快適な）"],answer:1},
        {q:"とてもおいしい食べ物を表す語はどれですか？",options:["delicious（おいしい）","expensive（高価な）","exciting（わくわくする）"],answer:0},
        {q:"興味を引かないものを表す語はどれですか？",options:["boring（退屈な）","exciting（わくわくする）","delicious（おいしい）"],answer:0},
        {q:"「親切で親しみやすいスタッフ」を表す語はどれですか？",options:["friendly（親切な）","crowded（混雑した）","expensive（高価な）"],answer:0},
        {q:"「目的に役立つ」という意味の語はどれですか？",options:["useful（役に立つ）","quiet（静かな）","boring（退屈な）"],answer:0},
        {q:"「Please ___ attention to the road.」に入る語を選びましょう。",options:["pay（払う・向ける）","make（作る）","do（する）"],answer:0},
        {q:"約束したことを実行する、という意味の表現はどれですか？",options:["keep a promise（約束を守る）","take a break（休憩する）","make a mistake（間違える）"],answer:0}
      ]
    }
,
    ,
    "i-perfect": {
      topic:"動詞の時制と相",
      title:"過去の出来事を現在と結びつける",
      summary:"経験や現在との関係を表す現在完了形を使いましょう。",
      explanation:"現在完了形は、過去の出来事や状態を現在と結びつけて表します。人生経験、最近起きたことの結果、または過去に始まり現在も続いている状態などによく使われます。yesterday（昨日）のように終わった過去の時点を示す場合は、通常、過去形を使います。完了相には、ほかにも便利な形があります。現在完了進行形は have / has been + 動詞の -ing 形で作り、過去に始まり現在も続いている活動や、その継続時間を強調します。過去完了形は had + 過去分詞で作り、別の過去の出来事より前に完了した動作を表します。since は開始時点、for は期間と一緒に使います。already は完了した動作を示すことが多く、yet は否定文や疑問文でよく使われます。",
      points:[
        "基本形：have / has + 過去分詞。",
        "過去の出来事が現在にも関係している場合に使います。",
        "現在完了進行形：have / has been + -ing。継続中の活動やその期間を強調します。",
        "過去完了形：had + 過去分詞。二つの過去の出来事のうち、先に起きたことを示します。",
        "since は開始時点、for は継続期間と一緒に使います。",
        "yet は否定文や疑問文で使い、already は完了を示すことがよくあります。"
      ],
      examples:[
        "私はペナンを2回訪れたことがあります。（I have visited Penang twice.）",
        "彼女は鍵をなくしてしまったので、入ることができません。（She has lost her keys, so she cannot enter.）",
        "私はここで3年間働いています。（I have been working here for three years.）",
        "レナは3時間ずっと勉強しています。（Lena has been studying for three hours.）",
        "私たちが到着したときには、映画はすでに始まっていました。（By the time we arrived, the film had started.）",
        "私は2020年からこの学校で働いていますが、報告書はまだ完成していません。（I have worked at this school since 2020, but I have not finished the report yet.）",
        "招待客はすでに帰りました。（The guests have already left.）"
      ],
      mistakes:["誤：I have seen him yesterday. 正：I saw him yesterday.（yesterday のように終わった過去の時点には過去形を使います。）"],
      practices:[
        {q:"終わった過去の時点を表す語句と正しく使われている文はどれですか？",options:["I have finished it last night.","I finished it last night.","I has finished it last night."],answer:1},
        {q:"彼女は報告書を ___ ので、今は休むことができます。",options:["has finished","had finish","finishes yesterday"],answer:0},
        {q:"人生経験について尋ねる疑問文はどれですか？",options:["Did you ever visit Japan last year?","Have you ever visited Japan?","Have you visit Japan yesterday?"],answer:1},
        {q:"現在完了進行形を選びましょう。",options:["has studied","has been studying","had study"],answer:1},
        {q:"どちらの出来事が先に起きましたか？映画が始まったこと、それとも私たちが到着したこと？",options:["映画が先に始まっていました。","私たちが先に到着しました。","二つの出来事は同時に起きました。"],answer:0}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA = Object.freeze({
    ...current,
    en:Object.freeze(en),
    zh:Object.freeze(current.zh || {}),
    ms:Object.freeze(current.ms || {})
  });
})();

/* Additional source-course translations: Simplified Chinese and Malaysian Standard Malay. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const zh={
    "zh-b-pinyin-foundations":{
      topic:"ピンインと発音",
      title:"ピンインの基礎と四つの声調",
      summary:"漢語拼音の役割、四つの声調と軽声を学び、よく使う音節を正確に発音する練習をします。",
      explanation:[
        "漢語拼音は、ラテン文字を使って標準中国語の発音を表記する仕組みです。",
        "音節は通常、声母・韻母・声調から成ります。声母を持たない音節もあります。",
        "第一声は高く平らに、第二声は上昇し、第三声は低く下がってから上昇し、第四声は急に下降します。",
        "軽声には固定した声調記号がなく、通常は短く軽く発音します。",
        "声調によって単語の意味が変わるため、新しい語を学ぶときは綴りと声調を一緒に覚えましょう。"
      ],
      points:[
        "声母は音節の最初に来る子音で、韻母はその後に続く部分です。",
        "四つの声調は、ā・á・ǎ・à のような記号で表します。",
        "軽声には声調記号がありません。たとえば「妈妈」の二つ目の音節がそうです。",
        "「你好」は標準表記では nǐ hǎo です。第三声が二つ続く会話では、最初の音節の声調が変化することがあります。"
      ],
      breakdown:{
        title:"文の例：「你好」",
        intro:"書くときは元の声調記号を保ち、話すときは自然な声調変化に注意しましょう。",
        sentence:[{text:"你",role:"主語"},{text:"好",role:"述語"}],
        parts:[{text:"你",label:"代名詞"},{text:"好",label:"形容詞。あいさつにも使われます。"}]
      },
      examples:[
        "「妈」「麻」「马」「骂」は声調が異なり、意味も異なります。",
        "こんにちは。今日はどのように過ごしていますか？",
        "今日は天気がとても良いです。",
        "もう一度言ってください。"
      ],
      mistakes:[
        "文字だけを覚えて、声調を無視しないでください。",
        "第四声を平らな声で発音しないでください。",
        "ピンインの声調記号は、正しい母音の上に付けてください。"
      ],
      practices:[
        {q:"第一声で発音する音節はどれですか？",options:["妈（mā）","麻（má）","马（mǎ）","骂（mà）"],answer:0},
        {q:"第三声の mǎ と読む漢字はどれですか？",options:["妈","麻","马","骂"],answer:2},
        {q:"第二声を最も正確に説明しているものはどれですか？",options:["声が高いところから低くなる。","声が低いところから高く上がる。","声が高く平らなまま続く。","声が急に下降する。"],answer:1},
        {q:"漢語拼音の主な役割は何ですか？",options:["標準中国語の発音を表す。","漢字の筆順を示す。","すべての漢字を置き換える。","文の文法構造を示す。"],answer:0},
        {q:"「妈妈」では、通常どの音節が軽声になりますか？",options:["最初の「妈」","二つ目の「妈」","両方とも第一声","両方とも第四声"],answer:1},
        {q:"「你好」の標準的なピンイン表記はどれですか？",options:["nǐ hǎo（標準表記）","ní hǎo（声調変化の発音）","nǐ hào（第二音節の声調が誤り）","nì hǎo（第一音節の声調が誤り）"],answer:0},
        {q:"第三声について、最も正確な説明はどれですか？",options:["常に完全に下降してから上昇する。","単独または句末では、低く下がってから上昇することが多い。","音の高さは常に変わらない。","常に急に下降する。"],answer:1}
      ]
    }
  };
  const ms={
    "ms-b-greetings":{
      topic:"あいさつと声かけ",
      title:"あいさつをして人に声をかける",
      summary:"よく使うあいさつ、お礼の言葉、丁寧な返答を学びます。",
      explanation:[
        "朝には「Selamat pagi」、夕方には「Selamat petang」、夜には「Selamat malam」を使います。",
        "「Apa khabar?」は相手の調子を尋ねる表現です。よくある返答は「Khabar baik, terima kasih.」です。",
        "感謝を伝えるときは「terima kasih」を使い、その返答には「sama-sama」を使います。"
      ],
      points:[
        "時間帯や状況に合ったあいさつを選びましょう。",
        "あまり親しくない人と話すときは、丁寧な表現を使いましょう。"
      ],
      examples:[
        "先生、おはようございます。お元気ですか？（Selamat pagi, cikgu. Apa khabar?）",
        "手伝ってくださってありがとうございます。（Terima kasih kerana membantu saya.）"
      ],
      mistakes:[
        "「sama-sama」はお礼を言う表現ではありません。通常は「terima kasih」への返答として使います。"
      ],
      practices:[
        {q:"朝に適したあいさつはどれですか？",options:["Selamat pagi（おはようございます）","Selamat malam（おやすみなさい）","Selamat tinggal（さようなら）","Sama-sama（どういたしまして）"],answer:0},
        {q:"「Apa khabar?」はどういう意味ですか？",options:["お名前は何ですか？","お元気ですか？","家はどこですか？","今何時ですか？"],answer:1},
        {q:"誰かに「Terima kasih」と言われたとき、適切な返答はどれですか？",options:["Sama-sama（どういたしまして）","Selamat pagi（おはようございます）","Apa khabar?（お元気ですか？）","Maafkan saya（ごめんなさい）"],answer:0}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    zh:Object.freeze({...current.zh,...zh}),
    ms:Object.freeze({...current.ms,...ms})
  });
})();


/* Content tranche 02: one additional permanent lesson for each existing course. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const en={
    "b-countable-nouns":{
      topic:"名詞と数量",
      title:"可算名詞と不可算名詞を使い分ける",
      summary:"名詞の形と数量を表す語を正確に選びましょう。",
      explanation:"可算名詞には単数形と複数形があります。たとえば one book、two books のように数えられます。information、advice、water などの不可算名詞は、通常そのまま数字で数えず、複数形の -s も付けません。量や一つ分を示す場合は、a piece of advice や some information のような表現を使います。equipment は活動に必要な道具や器具、furniture は部屋にある机や椅子などの家具を表し、標準英語では通常不可算名詞として扱います。そのため equipments や furnitures とは通常言いません。数える必要がある場合は a piece of equipment や an item of furniture とします。child の複数形は不規則な children です。bread は slice などの単位を使って数えます。料理の文脈で sugar は不可算名詞なので、how many sugars ではなく how much sugar と尋ねます。",
      points:[
        "単数の可算名詞には a / an を使います。例：a book。",
        "many は可算名詞の複数形、much は不可算名詞と使います。",
        "不可算名詞の単位を数えるには a piece of advice のような表現を使います。",
        "equipment と furniture は標準英語では通常、不可算名詞です。",
        "一つの品目を数えるときは a piece of equipment や an item of furniture とします。",
        "child の不規則な複数形は children です。",
        "bread は two slices of bread のように単位を使って数えます。",
        "この文脈で sugar は不可算名詞なので much sugar を使います。"
      ],
      examples:[
        "役に立つ助言をいくつかもらいました。",
        "彼女はノートを三冊買いました。",
        "その講座について情報を一つ教えていただけますか？",
        "そのスタジオは新しい機材をいくつか購入しました。",
        "その活動には機材が一つ必要です。",
        "その部屋にはまだ家具があまりありません。",
        "子どもが一人待っていて、二人が遊んでいます。",
        "皿の上にパンが二切れあります。",
        "このレシピには砂糖がどれくらい必要ですか？"
      ],
      breakdown:{
        title:"数量を表す句の構造",
        intro:"数量表現は、数・単位を表す語・数えられる名詞を組み合わせて作ります。",
        sentence:[{text:"パン二切れ",role:"主語"},{text:"あります",role:"動詞"},{text:"皿の上に。",role:"場所を表す語句"}],
        parts:[{text:"パン二切れ",label:"主語 · 何について述べているか"},{text:"あります",label:"動詞 · 状態を表す"},{text:"皿の上に",label:"場所を表す語句"}]
      },
      mistakes:[
        "誤：an advice。正：some advice または a piece of advice。",
        "誤：many information。正：much information または a lot of information。",
        "誤：two equipments。正：two pieces of equipment。",
        "誤：many furnitures。正：several items of furniture。"
      ],
      practices:[
        {q:"正しい表現を選びましょう。",options:["an advice","some advice","many advice"],answer:1},
        {q:"How ___ books did you borrow? に入る語を選びましょう。",options:["much","many","any of"],answer:1},
        {q:"We do not have ___ information about the event yet. に入る語を選びましょう。",options:["many","a few","much"],answer:2},
        {q:"自然な表現を選びましょう。",options:["two pieces of advice","two advices","two advice"],answer:0},
        {q:"正しい表現を選びましょう。",options:["three equipments","three pieces of equipment","three equipment"],answer:1},
        {q:"標準英語として正しい文を選びましょう。",options:["We bought new furnitures.","We bought some new furniture.","We bought many furniture."],answer:1},
        {q:"one child, two ___ に入る正しい複数形を選びましょう。",options:["childs","children","childes"],answer:1},
        {q:"自然な表現を選びましょう。",options:["two breads","two slices of bread","two slice bread"],answer:1}
      ]
    }
  };
  const zh={
    "zh-b-greetings-introductions":{
      topic:"问候与自我介绍",
      title:"问候、感谢并介绍自己",
      summary:"学习常见问候语、礼貌表达，以及介绍姓名的基本句型。",
      explanation:[
        "中文问候语会因一天中的时间、双方关系和具体场合而有所不同。",
        "谢谢用于表达感谢；不客气是常见的回应。",
        "介绍姓名时，可以说“我叫……”，也可以问“你叫什么名字？”。"
      ],
      points:[
        "早上好用于早晨问候。",
        "请问常用于礼貌地开始提问。",
        "很高兴认识你表示初次见面时的愉快。"
      ],
      examples:[
        "老师，早上好。",
        "谢谢你的帮助。",
        "你好，我叫李明。"
      ],
      mistakes:[
        "不要把谢谢和不客气当作同一个意思。",
        "介绍姓名时，叫后面直接接名字。"
      ],
      breakdown:{
        title:"句子示例：我叫李明。",
        intro:"注意说话者如何用“我叫”介绍自己的姓名。",
        sentence:[{text:"我",role:"主语"},{text:"叫",role:"动词"},{text:"李明。",role:"姓名"}],
        parts:[{text:"我",label:"主语 · 说话者"},{text:"叫",label:"动词 · 用于介绍姓名"},{text:"李明",label:"姓名 · 说话者的名字"}]
      },
      practices:[
        {q:"哪个表达表示“早上好”？",options:["早上好","再见","晚安","谢谢"],answer:0},
        {q:"哪个表达表示“谢谢”？",options:["谢谢","不客气","对不起","请问"],answer:0},
        {q:"哪个短语可以礼貌地引出一个问题？",options:["请问","再见","晚安","不客气"],answer:0},
        {q:"回应“谢谢”时，哪种说法最自然？",options:["不客气","谢谢","早上好","请问"],answer:0},
        {q:"哪个表达表示“再见”？",options:["再见","你好","谢谢","请问"],answer:0},
        {q:"哪个句子表示“我叫李明”？",options:["我叫李明","你叫什么名字","他是李明","我认识李明"],answer:0},
        {q:"哪个短语表示“很高兴认识你”？",options:["很高兴认识你","你好吗","我很好","再见"],answer:0}
      ]
    }
  };
  const ms={
    "ms-b-basic-sentence-order":{
      topic:"句子结构",
      title:"构建简单的陈述句",
      summary:"认识主语和谓语，以及常见马来语陈述句的语序。",
      explanation:[
        "陈述句通常由主语和谓语组成。主语说明谈论的对象，谓语则提供关于主语的信息。",
        "主语在前、谓语在后的结构很常见，例如“Murid itu membaca buku.”。"
      ],
      points:[
        "先找出句子的主语，也就是句子谈论的人或事物。",
        "确认谓语提供了关于主语的完整信息。"
      ],
      examples:["那名学生在图书馆读书。（Murid itu membaca buku di perpustakaan.）"],
      mistakes:["不要认为每个句子都必须有宾语。“Adik tidur”（弟弟／妹妹睡觉）也是完整的句子。"],
      practices:[
        {q:"在“Kakak memasak nasi”这句话中，主语是什么？",options:["Kakak（姐姐）","memasak（烹煮）","nasi（米饭）","ayat（句子）"],answer:0},
        {q:"选择主语和谓语顺序清晰的句子。",options:["Mereka bermain bola.（他们踢球。）","Bola mereka bermain.（球他们踢。）","Bermain mereka bola.（踢他们球。）","Mereka bola bermain.（他们球踢。）"],answer:0},
        {q:"“Adik tidur”是完整句子，因为它包含什么？",options:["主语和谓语","两个宾语","连词","两个主语"],answer:0}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en}),
    zh:Object.freeze({...current.zh,...zh}),
    ms:Object.freeze({...current.ms,...ms})
  });
})();


/* Permanent Lessons tranche 03: additional English, Chinese and Malay lessons. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const en={
    "b-greetings-polite-expressions":{
      topic:"日常表現",
      title:"あいさつと丁寧な表現を使う",
      summary:"日常会話で自然なあいさつや礼儀正しい表現を選びましょう。",
      explanation:"あいさつは、親しみやすく会話を始めるために使います。Good morning、Good afternoon、Good evening は、それぞれ異なる時間帯に使います。Thanks は感謝を表し、excuse me は相手の注意を丁寧に引いたり、質問を始めたりするときに使います。Take care は別れ際に相手の健康や安全を願う親しみのある表現です。これらは単語ごとに訳すよりも、社会的な意味を含む一つの表現として覚えると自然に使えます。",
      points:[
        "Good morning は朝、Good afternoon は午後、Good evening は夕方から夜のあいさつです。",
        "Thanks は感謝を伝える一般的で親しみやすい表現です。",
        "Excuse me は、丁寧に注意を引いたり、知らない人に質問したりするときに使います。",
        "Take care は、相手の無事を願う親しみのある別れの表現です。",
        "状況や相手との関係に合った表現を選びましょう。"
      ],
      examples:[
        "皆さん、おはようございます。お元気ですか？",
        "こんにちは。タンさんとお話しできますか？",
        "こんばんは。イベントへようこそ。",
        "待っていてくれてありがとう。",
        "すみません、一番近いバス停はどこですか？",
        "気をつけて。また来週会いましょう。"
      ],
      mistakes:[
        "Good night は、初めて会ったときの通常のあいさつではなく、別れるときや寝る前によく使います。",
        "Excuse me は丁寧に話しかける表現であり、ありがとうという意味ではありません。"
      ],
      practices:[
        {q:"午前9時に先生に会いました。最も適切なあいさつはどれですか？",options:["Good evening","Good morning","Take care"],answer:1},
        {q:"質問する前に、知らない人の注意を丁寧に引く表現はどれですか？",options:["Excuse me","Thanks","Good night"],answer:0},
        {q:"誰かが本を運ぶのを手伝ってくれました。何と言えますか？",options:["Exit","Thanks","Good evening"],answer:1},
        {q:"別れ際に相手の無事を願う親しみのある表現はどれですか？",options:["Good afternoon","Excuse me","Take care"],answer:2}
      ]
    },
    "b-places-getting-around":{
      topic:"日常表現",
      title:"町の身近な場所を表す",
      summary:"公共の場所や道案内で使う基本語彙を理解しましょう。",
      explanation:"日常会話では、場所を尋ねたり簡単な道案内を理解したりすることがよくあります。station は電車やバスに乗る場所、market は食べ物や商品を売る場所、library は本を読んだり借りたり勉強したりする場所です。hospital では医療を受け、restaurant では食事をし、museum では展示物を見学できます。建物や通りを移動するとき、entrance は入る場所、exit は出る場所です。corner は道や端が交わる場所、bridge は障害物を越えるための橋、platform は乗客が電車に乗る場所を表します。",
      points:[
        "Station は電車やバスに乗る場所で、platform は乗客が電車に乗り降りする場所です。",
        "Market は商品を売る場所、library は読書・貸し出し・学習をする場所です。",
        "Hospital は医療を提供し、restaurant は調理された食事を提供します。",
        "Museum では、来館者が学べる物や情報を展示します。",
        "Entrance は入る場所、exit は出る場所です。",
        "Ticket は乗車や入場を許可する券で、bridge は障害物を越えるための橋です。",
        "Corner は道路や端が交わる場所を表します。"
      ],
      examples:[
        "駅は市場の隣にあります。",
        "図書館から本を借りました。",
        "病院は橋の向こう側にあります。",
        "博物館の近くにあるレストランで夕食を食べました。",
        "正面入口でお待ちください。",
        "一番近い出口は角を曲がったところにあります。",
        "私たちの電車は二番線から出発します。切符を用意してください。"
      ],
      mistakes:[
        "Entrance と exit を混同しないでください。entrance は入る場所、exit は出る場所です。",
        "Platform は駅全体ではなく、乗客が電車に乗り降りする場所です。"
      ],
      practices:[
        {q:"本を借りるにはどこへ行きますか？",options:["図書館","病院","レストラン"],answer:0},
        {q:"医療を提供する場所はどこですか？",options:["博物館","病院","市場"],answer:1},
        {q:"乗客が通常電車に乗る場所はどこですか？",options:["プラットホーム","博物館の入口","市場"],answer:0},
        {q:"建物から外へ出る場所を表す語はどれですか？",options:["入口","角","出口"],answer:2}
      ]
    }
  };
  const zh={
    "zh-b-pronouns-basic-sentences":{
      topic:"代名詞と基本文型",
      title:"代名詞と「是」を使う文",
      summary:"よく使う人称代名詞を学び、主語＋是＋名詞の基本文を作ります。",
      explanation:[
        "中国語の基本的な平叙文では、通常、主語を先に置き、その後に述語を続けます。",
        "我、你、他、她 は、それぞれ「私」「あなた」「彼」「彼女」を表します。",
        "是 は主語と身分・分類を結びます。形容詞が述語になる文では、通常 是 は必要ありません。"
      ],
      points:[
        "中国語の代名詞は、通常、性別によって発音が変わりません。",
        "我们 は話し手を含む複数の「私たち」を表します。",
        "这是…… は、近くにある人や物を紹介するときに使えます。"
      ],
      examples:["私は学生です。","彼女は私の先生です。","これは私の本です。"],
      mistakes:[
        "一般的な形容詞述語の前に機械的に 是 を加えないでください。たとえば「我很忙」は自然な表現です。",
        "他 と 她 は同じ発音ですが、書くときは異なる漢字を使います。"
      ],
      breakdown:{
        title:"文の構造：「我是学生」",
        intro:"主語、是、身分を表す名詞がどのようにつながるかを確認しましょう。",
        sentence:[{text:"我",role:"主語"},{text:"是",role:"動詞"},{text:"学生。",role:"身分"}],
        parts:[{text:"我",label:"主語 · 話し手"},{text:"是",label:"動詞 · 身分や分類を結ぶ"},{text:"学生",label:"名詞 · 身分"}]
      },
      practices:[
        {q:"「私」を表す代名詞はどれですか？",options:["我","你","他","她"],answer:0},
        {q:"女性の「彼女」を書くとき、通常どの漢字を使いますか？",options:["她","他","我","们"],answer:0},
        {q:"「私たち」を表す語はどれですか？",options:["我们","你们","他们","你"],answer:0},
        {q:"「私は学生です」を表す文はどれですか？",options:["我是学生","我很学生","学生是我吗","我有学生"],answer:0},
        {q:"「我是学生」のような文で、身分をつなぐ語はどれですか？",options:["是","在","有","去"],answer:0},
        {q:"「これは私の本です」を表す文はどれですか？",options:["这是我的书","我书这是","这是书我","我的这是书"],answer:0}
      ]
    }
  };
  const ms={
    "ms-b-personal-information":{
      topic:"個人情報",
      title:"自分について紹介する",
      summary:"名前、居住地、使用言語を伝える簡単な文を作りましょう。",
      explanation:[
        "名前を紹介するときは「Nama saya …」または「Saya bernama …」を使います。",
        "現在住んでいる場所は「Saya tinggal di …」、出身地は「Saya berasal dari …」で表します。"
      ],
      points:["明確な文の順序を保ち、最初に主語を置いてから主語について説明しましょう。"],
      examples:["私の名前はアイナです。シャー・アラムに住んでいます。（Nama saya Aina. Saya tinggal di Shah Alam.）"],
      mistakes:["現在住んでいる場所と、もともとの出身地を区別しましょう。"],
      practices:[
        {q:"名前を紹介する文を選びましょう。",options:["Nama saya Farid.（私の名前はファリドです。）","Saya makan nasi.（私はご飯を食べます。）","Hari ini hujan.（今日は雨です。）","Buku itu tebal.（その本は厚いです。）"],answer:0},
        {q:"住んでいる場所を表すフレーズはどれですか？",options:["Saya suka（私は好きです）","Saya tinggal di（私は〜に住んでいます）","Saya berumur（私は〜歳です）","Saya mahu（私は〜が欲しいです）"],answer:1},
        {q:"文を完成させましょう：Saya berasal ___ Johor.",options:["di（〜で）","dari（〜から）","ke（〜へ）","pada（〜に）"],answer:1}
      ]
    },
    "ms-i-imbuhan-meN":{
      topic:"動詞の接辞",
      title:"meN- 接頭辞を使う",
      summary:"meN- の働きと、語根によって形が変わる仕組みを理解しましょう。",
      explanation:[
        "meN- 接頭辞は、一般に能動態の動詞を作ります。表面上の形は語根の最初の音によって変わり、membaca、menulis、mengangkat などの形になります。",
        "この変化は、文字を任意に削除してよいという意味ではありません。標準的な派生形を語根と一緒に覚えましょう。"
      ],
      points:[
        "meN- は多くの能動態動詞を作ります。",
        "meN- + baca → membaca のような形の変化に注目しましょう。"
      ],
      examples:["ファラは毎週その小説を読みます。（Farah membaca novel itu setiap minggu.）"],
      mistakes:["「membacabuku」のように動詞と目的語を続けて書かないでください。動詞と目的語の間には空白が必要です。"],
      practices:[
        {q:"語根「baca」から作られる正しい派生形はどれですか？",options:["membaca","menbaca","mengbaca","mem-baca"],answer:0},
        {q:"meN- 接頭辞は通常、何を作りますか？",options:["能動態の動詞","前置詞","数詞","感嘆詞"],answer:0},
        {q:"派生形を正しく使っている文を選びましょう。",options:["Mereka membaca arahan itu.（彼らはその指示を読みます。）","Mereka menbaca arahan itu.","Mereka mengbaca arahan itu.","Mereka mem-baca arahan itu."],answer:0}
      ]
    },
    "ms-i-penjodoh-bilangan":{
      topic:"類別詞",
      title:"適切な類別詞を選ぶ",
      summary:"人、動物、物に合った類別詞を使いましょう。",
      explanation:[
        "類別詞は数詞と名詞の間に置きます。たとえば seorang murid、seekor kucing、sebatang pensel のように使います。",
        "どの類別詞を選ぶかは、数える対象の種類や形によって決まります。"
      ],
      points:[
        "seorang は人を数えるときに使います。",
        "seekor は動物を数えるときに使います。",
        "sebatang は適切な文脈で、細長い物を数えるときに使います。"
      ],
      examples:["二人の作業員が三本のパイプを運んでいます。（Dua orang pekerja membawa tiga batang paip.）"],
      mistakes:["類別詞を機械的に選ばず、名詞の種類に合わせて選びましょう。"],
      practices:[
        {q:"適切な類別詞を選びましょう：___ ekor ayam.",options:["seekor","seorang","sebatang","sehelai"],answer:0},
        {q:"人を数えるときによく使う類別詞はどれですか？",options:["orang","ekor","biji","utas"],answer:0},
        {q:"正しい表現を選びましょう。",options:["sebatang pensel（鉛筆一本）","seekor pensel","seorang pensel","sehelai pensel"],answer:0}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en}),
    zh:Object.freeze({...current.zh,...zh}),
    ms:Object.freeze({...current.ms,...ms})
  });
})();
