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
    },
    "i-phrasal": {
      topic:"句動詞",
      title:"句動詞を文脈の中で理解する",
      summary:"動詞と小辞が組み合わさることで生まれる意味を理解しましょう。",
      explanation:"句動詞は、動詞と小辞が組み合わさった表現として、文脈の中で覚えましょう。give up は「あきらめる」という意味で、物を上方向へ渡すという文字どおりの意味ではありません。句動詞には、目的語を間に置ける分離型と、分離できない型があります。look after は「世話をする」、run into は「偶然出会う」、put off は「延期する」という意味です。put off は postpone と言い換えられます。表現全体と目的語の位置を一緒に覚えましょう。",
      points:["句動詞は動詞と小辞を組み合わせた表現です。","組み合わせた意味は、動詞の文字どおりの意味と異なる場合があります。","look after は「世話をする」という意味です。","run into は「偶然出会う」という意味です。","put off は予定や活動を延期することを表します。"],
      examples:["何度か試した後も、彼はあきらめませんでした。（After several attempts, he did not give up.）","出かける前に電気を消してください。（Please turn off the lights before leaving.）","今週末、私の犬の世話をしてもらえますか？（Could you look after my dog this weekend?）","駅で昔の友人に偶然会いました。（I ran into an old friend at the station.）","彼らは会議を金曜日まで延期しました。（They put off the meeting until Friday.）"],
      mistakes:["分離できる句動詞で代名詞を目的語にするときは turn it off とします。turn off it とはしません。"],
      practices:[
        {q:"「She refused to give up.」の give up はどの意味ですか？",options:["努力を続ける","あきらめる","他の人に何かを渡す"],answer:1},
        {q:"「The meeting was put off until Friday.」の put off はどの意味ですか？",options:["永久に中止する","延期する","早めに始める"],answer:1},
        {q:"代名詞を目的語にするとき、正しい文を選びましょう。",options:["Please turn off it.","Please turn it off.","Please it turn off."],answer:1},
        {q:"look after の意味はどれですか？",options:["世話をする","偶然出会う","延期する"],answer:0},
        {q:"昔の友人に run into した場合、何が起きましたか？",options:["偶然出会った","その人の世話をした","会議を延期した"],answer:0},
        {q:"put off に最も近い意味の単一動詞はどれですか？",options:["postpone（延期する）","discover（発見する）","continue（続ける）"],answer:0}
      ]
    },
    "i-collocations": {
      topic:"語のコロケーション",
      title:"自然な語の組み合わせを使う",
      summary:"特定の単語同士が自然に組み合わされる理由を学びましょう。",
      explanation:"英語では、特定の単語同士が慣用的に組み合わされます。たとえば make a decision（決定する）、heavy rain（大雨）と言います。ほかの組み合わせも論理的には可能に見えるかもしれませんが、自然な表現は決まっています。make a decision は選択肢を検討して決めること、take responsibility は責任を引き受けることです。make progress（進歩する）、meet a deadline（期限を守る）、raise an issue（問題を提起する）、pose a problem（問題を引き起こす）、highly unlikely（可能性が非常に低い）、deeply concerned（深く懸念している）なども覚えましょう。heavy rain は自然な組み合わせで、strong rain とは通常言いません。",
      points:["コロケーションとは、よく一緒に使われる単語の組み合わせです。","文法的に可能かどうかだけでなく、自然に聞こえる組み合わせを選びましょう。","make a decision は選択肢を検討して決めることです。","take responsibility は責任を引き受けることです。","make progress は前進する、または改善することです。","heavy rain は自然な組み合わせで、meet a deadline は期限までに終えることです。","raise an issue は話題を提起し、pose a problem は困難を生み出すことです。","highly unlikely は可能性が非常に低いこと、deeply concerned は強く心配していることです。"],
      examples:[
        "今日は決定する必要があります。（We need to make a decision today.）",
        "大雨のため試合が延期されました。（Heavy rain delayed the match.）",
        "選択肢を比較した後、彼女は決断しました。（After comparing the options, she made a decision.）",
        "チームの各メンバーは、自分の作業を確認する責任を持つべきです。（Every team member should take responsibility for checking their work.）",
        "そのプログラムは従業員の進歩を助けました。（The programme helped employees make progress.）",
        "大雨のためイベントは中止されました。（The event was cancelled because of heavy rain.）",
        "期限を守り、深刻な問題は早めに提起しなければなりません。（We must meet the deadline and raise any serious issue early.）",
        "遅延は問題を引き起こす可能性があり、管理者は深く懸念していました。中止の可能性は非常に低いものでした。（The delay could pose a problem, so the manager was deeply concerned; cancellation was highly unlikely.）"
      ],
      mistakes:["「間違いをする」は make a mistake と言います。この意味で do a mistake は自然ではありません。"],
      practices:[
        {q:"自然なコロケーションを選びましょう。",options:["do a decision","make a decision","build a decision"],answer:1},
        {q:"自然な組み合わせを選びましょう。",options:["strong rain","heavy rain","powerful rain"],answer:1},
        {q:"「間違った番号を写したとき、私は ___ をしました。」",options:["a mistake（間違い）","a decision（決定）","an effort（努力）"],answer:0},
        {q:"自然なコロケーションを選びましょう。",options:["do a decision","make a decision","take a decisioning"],answer:1},
        {q:"take ___ for your actions. に入る語はどれですか？",options:["responsibility（責任）","decision（決定）","progress（進歩）"],answer:0},
        {q:"自然なコロケーションを選びましょう。",options:["strong rain","heavy rain","tall rain"],answer:1},
        {q:"必要な日付までに仕事を終えるという意味の表現はどれですか？",options:["meet a deadline（期限を守る）","raise a deadline","pose a deadline"],answer:0}
      ]
    },
    "i-word-families": {
      topic:"語形成",
      title:"語族と接辞を見分ける",
      summary:"接頭辞や接尾辞を使って、関連する単語を理解しましょう。",
      explanation:"語族には、同じ語幹から作られた単語が含まれます。たとえば decide（決める）、decision（決定）、decisive（決断力のある）です。接頭辞は語幹の前に付いて意味を変え、接尾辞は語幹の後ろに付いて品詞を変えることがよくあります。ただし、文中で適切な形かどうかを確認しましょう。affect は通常「影響を与える」という動詞、effect は「結果」という名詞です。convince は「納得させる」という動詞、convincing は「説得力のある」という形容詞です。clarification は「明確にするための説明」という名詞、unclear は「不明瞭な」という形容詞です。decide → decision、rely → reliable、succeed → successful、create → creativity、danger → dangerous、accurate → accuracy など、接辞による品詞の変化にも注意しましょう。",
      points:["接頭辞は語幹の前に付きます。例：un- + certain = uncertain。","接尾辞は語幹の後ろに付きます。例：care + -ful = careful。","接尾辞は品詞を変えることがあります。decide は動詞、decision は名詞です。","affect は「影響を与える」という動詞、effect は「結果」という名詞です。","convince は動詞、convincing は「説得力のある」という形容詞です。","clarification は明確にするための説明、unclear は不明瞭なことです。","decide（動詞）から decision（名詞）が作られます。","rely（動詞）から reliable（形容詞）、succeed（動詞）から successful（形容詞）が作られます。","create（動詞）から creativity（名詞）、accurate（形容詞）から accuracy（名詞）が作られます。","danger（名詞）から dangerous（形容詞）が作られます。persuade は「説得する」という動詞です。"],
      examples:["説明が不明瞭だったので、私は詳しい説明を求めました。（The instructions were unclear, so I asked for clarification.）","彼女の決定は慎重で、よく考えられたものでした。（Her decision was careful and well considered.）","新しい方針は全職員に影響する可能性があります。（The new policy may affect all staff.）","説得力のある説明によって問題が明確になりました。（The convincing explanation helped clarify the issue.）","変更の結果は明らかでした。（The effect of the change was clear.）","彼女の決断は皆を驚かせました。（Her decision surprised everyone.）","信頼できる情報源が必要です。（We need a reliable source.）","目標を達成したため、そのプロジェクトは成功しました。（The project was successful because it met its goals.）","その芸術家は創造性で知られています。（The artist is known for her creativity.）","話し手は聴衆を説得しようとしました。（The speaker tried to persuade the audience.）","その道路は夜になると危険になります。（The road becomes dangerous at night.）","測定の正確さは重要です。（The accuracy of the measurements is important.）"],
      mistakes:["すべての単語に、どの接頭辞や接尾辞でも付けられるわけではありません。確立された語形を使いましょう。","文中の品詞を確認しましょう。名詞、動詞、形容詞は常に置き換えられるわけではありません。"],
      practices:[
        {q:"「確かではない」という意味の単語はどれですか？",options:["certainly","uncertain","certainty"],answer:1},
        {q:"decide の語族で名詞なのはどれですか？",options:["decisive","decide","decision"],answer:2},
        {q:"「注意深い」という意味の正しい形容詞を選びましょう。",options:["careful","carement","carely"],answer:0},
        {q:"「指示が ___ だったため、誰も何をすべきか分かりませんでした。」",options:["clarity","clarify","unclear"],answer:2},
        {q:"「新しい規則は皆に ___ 可能性があります。」に入る語を選びましょう。",options:["affect","effect","effective"],answer:0},
        {q:"何かを信じる強い理由を与える説明を表す語はどれですか？",options:["convincing","convincedly","convince"],answer:0},
        {q:"accurate の名詞形はどれですか？",options:["accurate","accuracy","accurately"],answer:1},
        {q:"rely から作られる形容詞はどれですか？",options:["reliance","reliable","relying"],answer:1}
      ]
    },
    "i-conditionals": {
      topic:"条件文",
      title:"第一条件文と第二条件文を使い分ける",
      summary:"現実的な未来の可能性と、仮定上の状況を区別しましょう。",
      explanation:"第一条件文は、現実的または起こり得る未来を表します。形は if + 現在形、will + 動詞の原形です。第二条件文は、現実とは異なる想像上の状況や可能性の低い状況を表します。形は if + 過去形、would + 動詞の原形です。第二条件文の過去形は、必ずしも過去の時間ではなく、現実からの距離を示します。unless は「〜でなければ」、even if は「たとえ〜でも」という意味です。ゼロ条件文は一般的な事実を表し、第三条件文は過去の現実とは異なる条件と結果を表します。provided that は「〜という条件で」という意味です。混合条件文では、条件と結果が異なる時間を指します。",
      points:["第一条件文：If it rains, we will stay inside.（雨が降れば、屋内にいます。）","第二条件文：If I had more time, I would learn another language.（もっと時間があれば、別の言語を学ぶのに。）","これらの形では、通常 if 節に will を直接置きません。","unless は「〜でなければ」という意味で、結果を妨げる条件を導きます。","even if は「たとえ〜でも」という意味で、条件にかかわらず結果が変わらないことを示します。","hypothetical は想像上の、realistic は現実的なという意味です。","ゼロ条件文：If you heat ice, it melts.（氷を熱すると溶けます。）","第三条件文：If they had booked earlier, they would have paid less.（もっと早く予約していれば、支払いは少なかったでしょう。）","provided that は「〜という条件で」という意味です。","混合条件文は、条件と結果が異なる時間を指す形です。"],
      examples:[
        "列車が遅れたら、タクシーを呼びます。（If the train is late, we will call a taxi.）",
        "海の近くに住んでいたら、毎朝泳ぐでしょう。（If I lived near the sea, I would swim every morning.）",
        "今出発しなければ、列車に乗り遅れます。（Unless we leave now, we will miss the train.）",
        "たとえ雨が降っても、イベントは続きます。（Even if it rains, the event will continue.）",
        "仮定上の例は想像した状況で、現実的な計画は実際の制約を考慮します。（A hypothetical example is imagined; a realistic plan considers actual limits.）",
        "海面で水を100度まで熱すると沸騰します。（If water reaches 100°C at sea level, it boils.）",
        "もっと早く予約していれば、支払いは少なかったでしょう。（If they had booked earlier, they would have paid less.）",
        "部屋をきれいにしておくという条件で、その部屋を使えます。（You may use the room provided that you leave it clean.）",
        "もしその申し出を受けていたら、今ごろシンガポールに住んでいたでしょう。（If I had accepted the offer, I would be living in Singapore now.）"
      ],
      mistakes:["誤：If it will rain, we will stay inside. 正：If it rains, we will stay inside.","第二条件文の過去形は、必ずしも過去の出来事を表すのではなく、仮定上の状況を示します。"],
      practices:[
        {q:"現実的な未来の条件を完成させましょう。「If she ___ early, we will have time for coffee.」",options:["arrives","will arrive","would arrive"],answer:0},
        {q:"第二条件文を選びましょう。",options:["If I see him, I will tell him.","If I saw him, I would tell him.","If I had seen him, I would have told him."],answer:1},
        {q:"「If we had a bigger kitchen, we ___ more often.」に入る語を選びましょう。",options:["cook","will cook","would cook"],answer:2},
        {q:"起こり得る未来の結果を表す文はどれですか？",options:["If the weather improves, we will go hiking.","If I were taller, I would play basketball.","If she had called, I would have answered."],answer:0},
        {q:"unless you hurry はどの意味ですか？",options:["急がなければ","急いでも","急いだから"],answer:0},
        {q:"条件にかかわらず結果が変わらないことを表す語句はどれですか？",options:["even if","only if","as soon as"],answer:0},
        {q:"一般的な事実を表す文はどれですか？",options:["If you heat ice, it melts.","If you heated ice, it would melt.","If you had heated ice, it would have melted."],answer:0},
        {q:"第三条件文を完成させましょう。「If we had left earlier, we ___ the train.」",options:["would catch","would have caught","will catch"],answer:1}
      ]
    },
    "a-inversion": {
      topic:"上級文法",
      title:"強調のための倒置を使う",
      summary:"否定的または限定的な表現の後に続く、形式的な倒置を理解しましょう。",
      explanation:"never、rarely、not only などの表現を強調のために文頭へ置くと、助動詞が主語の前に来ることがよくあります。助動詞がない場合は do を使います。not until + 節 + did + 主語 + 動詞の原形、only after + 節 + did + 主語 + 動詞の原形、under no circumstances + should + 主語 + 動詞の原形、no sooner had + 主語 + 過去分詞 + than、little did + 主語 + 動詞の原形、at no point + 助動詞 + 主語などの固定パターンもあります。第三条件文の倒置では if を取り除き、had を主語の前に置きます。例：Had I known…, I would have…。",
      points:["否定表現を文頭に置くと、主語と助動詞の倒置が起こることがあります。","この構文は強調を表し、形式的な文章でよく使われます。","not until と only after は主節の倒置を引き起こすことがあります。","under no circumstances と at no point は強い否定や制限を導きます。","no sooner…than は、短い間隔で続けて起きた二つの過去の出来事をつなぎます。","Had I known… は if を省略した第三条件文の倒置です。"],
      examples:["これほど慎重な分析を見たことはめったにありません。（Rarely have we seen such a careful analysis.）","彼女はチームを率いただけでなく、新しいメンバーも育成しました。（Not only did she lead the team, but she also trained new members.）","報告書が公開されて初めて、一般の人々は問題を理解しました。（Not until the report was published did the public understand the problem.）","いかなる状況でも、職員は機密ファイルを共有してはなりません。（Under no circumstances should staff share confidential files.）","私たちが座った途端、電気が消えました。（No sooner had we sat down than the lights went out.）","遅延について知っていれば、もっと早い列車に乗っていたでしょう。（Had I known about the delay, I would have taken an earlier train.）","顧客には変更について一度も通知されませんでした。（At no point was the client informed of the change.）"],
      mistakes:["誤：Rarely we have seen… 正：Rarely have we seen…"],
      practices:[
        {q:"「Never ___ such a result.」に入る語句を選びましょう。",options:["we have seen","have we seen","we saw have"],answer:1},
        {q:"Rarely の後に続く正しい倒置文を選びましょう。",options:["Rarely we witness such care.","Rarely do we witness such care.","Rarely witness we such care."],answer:1},
        {q:"「Not only ___ the proposal, but she also improved it.」に入る語句を選びましょう。",options:["she approved","did she approve","approved she"],answer:1},
        {q:"正しい倒置文を選びましょう。",options:["Not until the end we understood.","Not until the end did we understand.","Not until did we understood the end."],answer:1},
        {q:"第三条件文の倒置を完成させましょう。「Had I known, I ___ earlier.」",options:["would leave","would have left","will leave"],answer:1}
      ]
    },
    "a-idioms": {
      topic:"慣用句と定型表現",
      title:"文字どおりではない慣用句の意味を理解する",
      summary:"文脈を使って比喩的な表現を理解しましょう。",
      explanation:"慣用句は、意味が個々の単語からは予測できないことが多い、定着した表現です。単語を一つずつ訳すのではなく、表現全体の意味、文法的な形、丁寧さやくだけた度合いを覚えましょう。break the ice は初対面の緊張をほぐすこと、scratch the surface は表面的な部分だけを扱うこと、take the plunge は大胆な決断をして始めること、jump to conclusions は十分な情報なしに早まって結論を出すことです。get the ball rolling（物事を始める）、the tip of the iceberg（大きな問題の一部にすぎないもの）、cut corners（質を犠牲にして手を抜く）、back to square one（最初に戻る）、on the fence（決めかねている）、a blessing in disguise（一見悪いことが後に良い結果をもたらす）、under the weather（少し体調が悪い）、in the long run（長期的には）も覚えましょう。",
      points:["慣用句は、単語を文字どおりに解釈しても分からない慣用的な意味を持ちます。","どの慣用句が適切かは、文脈と表現の丁寧さによって決まります。","break the ice は緊張をほぐし、会話を始めやすくすることです。","scratch the surface は表面的な部分だけを調べることです。","take the plunge は大胆な一歩を踏み出すことです。","jump to conclusions は十分な証拠なしに早まって判断することです。","get the ball rolling は物事を始めること、the tip of the iceberg は大きな問題の見えている一部です。","cut corners は質を落として手を抜くこと、back to square one は最初からやり直すことです。","on the fence は決めかねていること、a blessing in disguise は思いがけない良い結果をもたらす一見悪い出来事です。","under the weather は少し体調が悪いこと、in the long run は長期的にはという意味です。"],
      examples:["私たちはそのプロジェクトについて認識を共有しています。（We are on the same page about the project.）","新しい証拠は状況を大きく変えました。（The new evidence was a game changer.）","司会者は軽い話をして、その場の緊張をほぐしました。（The host told a light-hearted story to break the ice.）","その報告書は問題の表面的な部分しか扱っていません。（The report only scratched the surface of the issue.）","彼女は思い切って自分の会社を始めました。（She took the plunge and started her own business.）","双方の話を聞く前に、早まって結論を出してはいけません。（Do not jump to conclusions before hearing both sides.）","短い紹介から始めましょう。（Let's get the ball rolling with a short introduction.）","その苦情は大きな問題のほんの一部にすぎませんでした。（The complaint was only the tip of the iceberg.）","請負業者は費用を節約するために手を抜きました。（The contractor cut corners to save money.）","更新に失敗した後、私たちは最初からやり直すことになりました。（After the failed update, we were back to square one.）","彼女はその申し出を受けるかどうか決めかねています。（She is on the fence about the offer.）","その遅延は結果的に良いことになりました。（The delay was a blessing in disguise.）","私は少し体調が悪いです。（I am feeling under the weather.）","その投資は長期的にはお金を節約するでしょう。（The investment will save money in the long run.）"],
      mistakes:["正式な報告書では、文体が許す場合を除き、くだけた慣用句を避けましょう。"],
      practices:[
        {q:"職場の話し合いで on the same page とはどういう意味ですか？",options:["同じページの文書を読んでいる","同じ理解や合意を持っている","異なる部署で働いている"],answer:1},
        {q:"会議で誰かが break the ice すると、何をしますか？",options:["人々の緊張をほぐして会話を始める","会議を突然終わらせる","すべての提案に反対する"],answer:0},
        {q:"hit the nail on the head の意味はどれですか？",options:["小さな間違いをする","物事を正確に言い当てる","質問への回答を避ける"],answer:1},
        {q:"scratch the surface の意味はどれですか？",options:["表面的な部分だけを調べる","すべての詳細を理解する","大胆な決断をする"],answer:0},
        {q:"take the plunge した人は何をしますか？",options:["大胆な一歩を踏み出す","決断を避ける","会話を終える"],answer:0},
        {q:"双方の話を聞く前に避けるべきことはどれですか？",options:["jumping to conclusions（早まって結論を出すこと）","breaking the ice（緊張をほぐすこと）","getting the ball rolling（物事を始めること）"],answer:0},
        {q:"on the fence とはどういう意味ですか？",options:["決めかねている","体調が悪い","プロジェクトを始めた"],answer:0},
        {q:"cut corners の意味はどれですか？",options:["時間や費用を節約するために質を落とす","慎重に改善する","最初に戻る"],answer:0}
      ]
    },
    "a-hedging": {
      topic:"学術・ビジネス英語",
      title:"正確な表現で主張の確実性を調整する",
      summary:"ヘッジ表現を使って、適切な確実性の度合いを示しましょう。",
      explanation:"学術的または専門的な文章では、不確かな解釈を絶対的な事実として述べないことがよくあります。may、might、appears to、is likely to などは、主張を慎重に示します。ヘッジ表現は、本当に不確実な場合に使いましょう。tentative は暫定的な、cautious は慎重な、effective は意図した結果を生み出すという意味です。attribute a result to a cause は結果を原因に帰すること、consistent はほかの証拠と一致すること、compelling は説得力があること、causal relationship は原因が結果を生み出す、または影響する関係を表します。",
      points:["ヘッジ表現は、主張に制限や慎重さがあること、または証拠に依存することを示します。","証拠の強さに合った確実性の度合いを選びましょう。","tentative は暫定的な、cautious は慎重なという意味です。","effective は意図した結果を生み出すことです。","attribute an outcome to something は結果の原因を何かに帰することです。","consistent はほかの情報と一致すること、compelling は強い説得力があることです。","causal relationship は原因と結果を結びつける関係です。"],
      examples:["結果は、睡眠が集中力に影響する可能性を示しています。（The results suggest that sleep may affect concentration.）","この方法は処理時間を短縮する可能性が高いです。（This approach is likely to reduce processing time.）","調査結果は暫定的なものであり、慎重に解釈する必要があります。（The findings are tentative and should be interpreted cautiously.）","この対策は効果的かもしれませんが、さらなる研究が必要です。（The measure may be effective, but further research is needed.）","減少は需要の低下に起因する可能性があります。（The decline may be attributed to reduced demand.）","数値は以前の推定値とおおむね一致しています。（The figures are broadly consistent with earlier estimates.）","証拠には説得力がありますが、因果関係を証明するものではありません。（The evidence is compelling, but it does not prove a causal relationship.）"],
      mistakes:["may、might、definitely など、確実性の度合いが矛盾する表現を一緒に使わないでください。"],
      practices:[
        {q:"慎重な解釈を示す表現はどれですか？",options:["This proves beyond all doubt…","The findings may indicate…","It is certainly impossible…"],answer:1},
        {q:"「標本数が少ないため、結果は慎重に解釈 ___。」",options:["may（〜かもしれない）","definitely must（絶対に〜しなければならない）","cannot possibly（絶対に〜できない）"],answer:0},
        {q:"適切に限定された主張を選びましょう。",options:["The treatment always causes improvement.","The treatment appears to be associated with improvement.","The treatment proves every case."],answer:1},
        {q:"暫定的、または最終決定ではないという意味の語はどれですか？",options:["tentative","permanent","certain"],answer:0},
        {q:"意図した結果を生み出すという意味の語はどれですか？",options:["effective","incidental","reluctant"],answer:0},
        {q:"因果関係はどの二つを結びつけますか？",options:["原因と結果","似たつづりと音","無関係な二つの出来事"],answer:0}
      ]
    },
    "a-near-synonyms": {
      topic:"正確な語彙",
      title:"似た意味の単語を正確に使い分ける",
      summary:"意味や文脈に基づいて、似た単語の中から適切な語を選びましょう。",
      explanation:"類義語に近い単語は意味の一部を共有しますが、常に置き換えられるわけではありません。imply は何かを間接的に示唆すること、infer は証拠から結論を導くことです。economic は経済に関する、economical はお金や資源を節約するという意味です。tactful は相手を傷つけないよう配慮する、candid は率直で正直な、harsh は厳しい、reluctant は気が進まない、disclose は情報を明らかにするという意味です。historic は歴史的に重要な、historical は過去に関する、ensure は確実にする、assure は相手に請け合う、eminent は著名な、imminent は差し迫った、adopt は採用する、adapt は適応させる、complement は補完する、compliment は褒める、discreet は慎重な、discrete は別々の、credible は信頼できる、credulous は信じやすいという意味です。",
      points:["似た単語の辞書上の重なりだけでなく、正確な意味の関係を確認しましょう。","imply は話し手や文章が示唆すること、infer は聞き手や読者が結論を導くことです。","意図した意味と文法的な文脈に合う単語を選びましょう。","tactful は配慮深い、candid は率直な、harsh は厳しい、または不親切なという意味です。","incidental は副次的な、または主目的ではないことです。","reluctant は気が進まない、disclose は情報を明らかにすることです。","historic は歴史的に重要な、historical は過去に関係するという意味です。","ensure は確実にする、assure は相手に請け合うことです。","eminent は著名な、imminent は差し迫ったという意味です。","adopt は採用する、adapt は適応させるという意味です。","complement は補完する、compliment は褒めるという意味です。","discreet は慎重な、discrete は別々のという意味です。","credible は信頼できる、credulous は何でも信じやすいという意味です。"],
      examples:[
        "その報告書は、来年費用が上がる可能性を示唆しています。（The report implies that costs may rise next year.）",
        "不足しているデータから、分析担当者は調査が不完全だったと推測しました。（From the missing data, the analyst inferred that the survey was incomplete.）",
        "この車は維持費が安いです。（This car is economical to run.）",
        "彼女の配慮深い返答は、話し手を恥ずかしい思いにさせませんでした。（Her tactful response avoided embarrassing the speaker.）",
        "彼はリスクについて率直に話しましたが、厳しい言い方はしませんでした。（He was candid about the risks without being harsh.）",
        "何気ない一言が有益な議論につながりました。（An incidental remark led to a useful discussion.）",
        "彼女は詳細を明らかにすることに気が進みませんでした。（She was reluctant to disclose the details.）",
        "その合意は歴史的な出来事でした。博物館には歴史的な品々が展示されています。（The agreement was a historic moment; the museum displays historical objects.）",
        "ファイルがバックアップされていることを確認してください。手順は安全だと保証します。（Please ensure the files are backed up; I assure you the process is safe.）",
        "著名な学者が、嵐が差し迫っていると警告しました。（An eminent scholar warned that a storm was imminent.）",
        "その組織は方針を採用し、地域に合わせて調整しました。（The organisation adopted the policy and adapted it for local needs.）",
        "カーテンは部屋を引き立て、司会者はデザイナーを褒めました。（The curtains complement the room; the host complimented the designer.）",
        "機密情報は慎重に扱ってください。データは別々のグループに保存されています。（Be discreet with confidential information; the data are stored in discrete groups.）",
        "その証人は信頼できる説明をしました。何でも信じる読者なら、すべてを受け入れるかもしれません。（The witness gave a credible account; a credulous reader might accept every claim.）"
      ],
      mistakes:["imply と infer を取り違えないでください。書き手は imply（示唆）し、読み手は infer（推論）します。","economic growth（経済成長）と an economical design（節約になる設計）は意味が異なります。"],
      practices:[
        {q:"話し手が考えを直接言わず、間接的に示すとき、その行為を表す動詞はどれですか？",options:["infer","imply","assume"],answer:1},
        {q:"読者が証拠から結論を導くとき、その行為を表す動詞はどれですか？",options:["imply","infer","announce"],answer:1},
        {q:"燃料をあまり使わない車を表す自然な表現はどれですか？",options:["an economic car","an economical car","an economy car"],answer:1},
        {q:"国の雇用やインフレに関する政策には、どの形容詞が適切ですか？",options:["economical policy","economic policy","economy policy"],answer:1},
        {q:"正直で率直という意味の語はどれですか？",options:["candid","tactful","reluctant"],answer:0},
        {q:"気が進まない、ためらっているという意味の語はどれですか？",options:["reluctant","incidental","precise"],answer:0},
        {q:"disclose の意味はどれですか？",options:["情報を明らかにする","情報を隠す","決定を延期する"],answer:0},
        {q:"「まもなく起こる」という意味の語はどれですか？",options:["eminent","imminent","historic"],answer:1},
        {q:"「特に個人情報を慎重に扱う」という意味の語はどれですか？",options:["discreet","discrete","credible"],answer:0},
        {q:"「新しい状況に合わせて変更する」という意味の語はどれですか？",options:["adopt","adapt","assure"],answer:1}
      ]
    },
    "a-mixed-conditionals": {
      topic:"上級文法",
      title:"混合条件文を理解する",
      summary:"過去の仮定と現在の結果、または現在の条件と過去の結果を結びつけましょう。",
      explanation:"混合条件文は、異なる時間を指す条件と結果を組み合わせます。よく使われる形の一つは、if + 過去完了形で現実とは異なる過去の条件を示し、would + 動詞の原形で現在の結果を示します。例：If I had studied medicine, I would be a doctor now.（医学を学んでいたら、今ごろ医師だったでしょう。）もう一つの形は、if + 過去形で現在の一般的な条件を示し、would have + 過去分詞で過去の結果を示します。意味する時間関係に応じて形を選びましょう。形式的な文では倒置も使えます。if を省き、had を主語の前に置きます。Had the data been checked, the error would not now be affecting the results. は、過去にデータを確認していれば、現在その誤りが結果に影響していないだろうという意味です。",
      points:["過去の条件から現在の結果：If I had taken the job, I would live abroad now.（その仕事を引き受けていたら、今ごろ海外に住んでいるでしょう。）","現在の条件から過去の結果：If she were more careful, she would not have made that mistake.（もっと注意深い人なら、その間違いをしなかったでしょう。）","条件節と結果節の動詞形は、それぞれ異なる時間を示します。","倒置された混合条件文：Had + 主語 + 過去分詞, would + 動詞の原形 / would be + -ing now.","条件と結果が異なる時間を指すか確認しましょう。倒置は語順を変えますが、時間関係は変えません。"],
      examples:["もっと貯金していたら、今ごろ家を持っていたでしょう。（If he had saved more money, he would own a house now.）","もっと自信があれば、昨日の会議で発言していたでしょう。（If I were more confident, I would have spoken at the meeting yesterday.）","データが確認されていれば、その誤りは今ごろ結果に影響していなかったでしょう。（Had the data been checked, the error would not now be affecting the results.）"],
      mistakes:["結果が現在を指す場合、第三条件文の形だけを使わないでください。","動詞形を選ぶ前に、それぞれの節が過去と現在のどちらを指すか確認しましょう。"],
      practices:[
        {q:"過去の条件と現在の結果を完成させましょう。「If I had accepted the offer, I ___ in London now.」",options:["would live","would have lived","will live"],answer:0},
        {q:"混合条件文はどれですか？",options:["If I had left earlier, I would have caught the train.","If I leave now, I will catch the train.","If she were more organised, she would not have missed the deadline."],answer:2},
        {q:"「If he had taken the medicine, he ___ better now.」に入る語句を選びましょう。",options:["would feel","would have felt","will feel"],answer:0},
        {q:"「If she were more patient, she would have handled the call better.」では、条件はいつに当てはまりますか？",options:["過去だけ","現在の性質や一般的な状態","未来だけ"],answer:1},
        {q:"現在の結果を表す倒置条件文はどれですか？",options:["Had the data been checked, the error would not now be affecting the results.","If the data is checked, the error disappeared yesterday.","Had the data checked, the error would not now affect."],answer:0}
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
    },
    "zh-b-numbers-dates-time":{
      topic:"数字・曜日・日付",
      title:"数字、曜日、日付を表す",
      summary:"基本的な数字や曜日の名前、中国語の日付の並べ方を学びます。",
      explanation:["中国語の日付は通常、年、月、日の順に並べます。","星期の後に数字を付けると曜日を表します。星期一は月曜日です。","今天、明天、昨天はそれぞれ今日、明日、昨日を意味します。"],
      points:["二と两はどちらも「2」に関係しますが、两は量詞の前によく使われます。","数字の後に年・月・日を置くと日付を作れます。","時刻の表現では、通常、大きな単位から小さな単位へと順に述べます。"],
      examples:["今日は月曜日です。（今天是星期一。）","私の誕生日は5月10日です。（我的生日是五月十日。）","明日は2026年11月22日です。（明天是二零二六年十一月二十二日。）"],
      mistakes:["英語でよく使われる月・日・年の順序を、そのまま中国語に当てはめないでください。","星期一の一は月曜日を表し、月の1日を意味するわけではありません。"],
      practices:[
        {q:"数字の7を表す漢字はどれですか？",options:["七（7）","十（10）","九（9）","三（3）"],answer:0},
        {q:"「今日」を意味する語はどれですか？",options:["今天（今日）","明天（明日）","昨天（昨日）","每天（毎日）"],answer:0},
        {q:"月曜日を表す語はどれですか？",options:["星期一（月曜日）","星期三（水曜日）","星期五（金曜日）","星期日（日曜日）"],answer:0},
        {q:"日付の中で「月」を表す漢字はどれですか？",options:["月（月）","年（年）","日（日）","时（時）"],answer:0},
        {q:"中国語の日付は通常どの順序で並びますか？",options:["年・月・日","月・日・年","日・月・年","年・日・月"],answer:0},
        {q:"「明日」を意味する語はどれですか？",options:["明天（明日）","昨天（昨日）","今天（今日）","现在（今）"],answer:0}
      ]
    },
    "zh-b-common-actions":{
      topic:"よく使う動詞と日常動作",
      title:"日常動作を表す動詞を使う",
      summary:"食べる、飲む、行く、来る、見る、学ぶなどの動詞を簡単な文で使います。",
      explanation:["動詞は動作や活動を表し、通常は主語の後に置かれます。","中国語の動詞は通常、主語の人称によって形が変わりません。","目的語は通常、動詞の後に置きます。例：喝水（ 水を飲む）、看书（本を読む）。"],
      points:["吃饭は食事をすること、喝水は水を飲むことを表します。","去は目的地へ向かうこと、来は話し手のいる方向へ向かうことを表します。","学习は勉強する、または学ぶという意味です。"],
      examples:["私は毎日朝食を食べます。（我每天吃早饭。）","彼は家で水を飲みます。（他在家喝水。）","私たちは学校へ行って勉強します。（我们去学校学习。）"],
      mistakes:["去と来を混同しないでください。移動の方向を考えましょう。","動詞の後の名詞は、その動作の対象となる人や物を表すことがよくあります。"],
      practices:[
        {q:"「食べる」を意味する動詞はどれですか？",options:["吃（食べる）","喝（飲む）","看（見る・読む）","听（聞く）"],answer:0},
        {q:"「飲む」を意味する動詞はどれですか？",options:["喝（飲む）","吃（食べる）","去（行く）","来（来る）"],answer:0},
        {q:"「行く」を意味する動詞はどれですか？",options:["去（行く）","来（来る）","看（見る）","说（話す）"],answer:0},
        {q:"「私は水を飲みます」を表す文はどれですか？",options:["我喝水（私は水を飲む）","我吃水（私は水を食べる）","我看水（水を見る）","我去水（水へ行く）"],answer:0},
        {q:"本と一緒に使うと「読む」を表す動詞はどれですか？",options:["看（見る・読む）","喝（飲む）","来（来る）","做（する・作る）"],answer:0},
        {q:"「勉強する・学ぶ」を意味する語はどれですか？",options:["学习（勉強する）","休息（休む）","工作（働く）","睡觉（眠る）"],answer:0}
      ]
    },
    "zh-b-places-getting-around":{
      topic:"場所・方向・道の尋ね方",
      title:"場所や方向を尋ねる",
      summary:"よく使う場所の名前、左右の方向、場所を丁寧に尋ねる方法を学びます。",
      explanation:["場所を表す語は、人や物がどこにあるかを示します。","在は位置を示すときによく使われ、その後に場所を置くことができます。","道を尋ねるときは「请问……在哪里？」という丁寧な表現を使えます。"],
      points:["学校は学校、医院は病院を意味します。","左边と右边はそれぞれ左側と右側を意味します。","哪里は場所を尋ねる疑問詞です。"],
      examples:["地下鉄の駅はどこですか？（地铁站在哪里？）","病院は学校の隣にあります。（医院在学校旁边。）","店は右側にあります。（商店在右边。）"],
      mistakes:["在哪里は場所を尋ね、去哪里は行き先を尋ねます。","方向を表す語に边を付けると、左側・右側を表せます。"],
      practices:[
        {q:"「学校」を意味する語はどれですか？",options:["学校（学校）","医院（病院）","商店（店）","车站（駅）"],answer:0},
        {q:"「病院」を意味する語はどれですか？",options:["医院（病院）","学校（学校）","公园（公園）","饭店（レストラン・ホテル）"],answer:0},
        {q:"「駅」を意味する語はどれですか？",options:["车站（駅）","学校（学校）","医院（病院）","家（家）"],answer:0},
        {q:"「地下鉄の駅はどこですか？」と尋ねる文はどれですか？",options:["地铁站在哪里？（駅はどこですか？）","地铁站是什么？（駅とは何ですか？）","我去地铁站。（駅へ行きます。）","地铁站很大。（駅は大きいです。）"],answer:0},
        {q:"「左側」を意味する語はどれですか？",options:["左边（左側）","右边（右側）","里面（内側）","外面（外側）"],answer:0},
        {q:"「右側」を意味する語はどれですか？",options:["右边（右側）","左边（左側）","前面（前）","后面（後ろ）"],answer:0}
      ]
    },
    "zh-b-questions-negation":{
      topic:"疑問文と否定表現",
      title:"疑問詞を使って質問し、否定を表す",
      summary:"吗、什么、谁などの疑問表現と、不と没有の基本的な違いを学びます。",
      explanation:["吗を平叙文の最後に置くと、はい・いいえで答える疑問文になります。","什么は物事、谁は人、哪里は場所を尋ねます。","不は一般的な否定によく使われ、没有は何かを持っていないことや、出来事が起きなかったことを表す場合によく使われます。"],
      points:["吗を使っても、通常、文の基本的な語順は変わりません。","不と没有は、すべての文で置き換えられるわけではありません。","疑問詞は通常、答えが入る位置にそのまま置かれます。"],
      examples:["あなたは学生ですか？（你是学生吗？）","何を食べたいですか？（你想吃什么？）","私は時間がありません。（我没有时间。）"],
      mistakes:["什么や谁の代わりに吗を使わないでください。","過去に起きなかった動作を否定するときは、通常、不ではなく没または没有を使います。"],
      practices:[
        {q:"はい・いいえで答える疑問文を作る助詞はどれですか？",options:["吗（疑問助詞）","的（連体・所有の助詞）","了（変化・完了の助詞）","呢（疑問・継続の助詞）"],answer:0},
        {q:"「何」を意味する語はどれですか？",options:["什么（何）","谁（誰）","哪里（どこ）","什么时候（いつ）"],answer:0},
        {q:"「誰」を意味する語はどれですか？",options:["谁（誰）","什么（何）","哪里（どこ）","多少（いくつ・いくら）"],answer:0},
        {q:"「私はそれが好きではありません」のような一般的な否定によく使う語はどれですか？",options:["不（〜ない）","吗（疑問助詞）","的（所有の助詞）","在（〜にいる）"],answer:0},
        {q:"「持っていない」を表す表現はどれですか？",options:["没有（持っていない）","不是（〜ではない）","不要（欲しくない・してはいけない）","不会（できない）"],answer:0},
        {q:"「あなたは学生ですか？」を表す文はどれですか？",options:["你是学生吗？","你是什么学生。","你没有学生。","谁是学生。"],answer:0}
      ]
    },
    "zh-b-family-relationships":{
      topic:"家族と親族関係",
      title:"家族や親族の呼び方を使う",
      summary:"家族に関する基本語彙と表現を学び、実際の場面で使う練習をします。",
      explanation:["中国語の単語は、具体的な文脈の中で理解すると覚えやすくなります。","このレッスンでは父母（両親）、哥哥（兄）、妹妹（妹）などの表現を学びます。","例文を読むときは、語の組み合わせと自然な語順に注意しましょう。"],
      points:["父母は両親を意味します。","哥哥は兄を意味します。","妹妹は妹を意味します。","孩子は子どもを意味します。"],
      examples:["私の家族は4人です。（我家有四口人。）","どのような場面で「父母」を使いますか？（你会在什么情况下使用“父母”？）","これらの語を使って日常生活について話すことができます。（我们可以用这些词语谈论日常生活。）"],
      mistakes:["単語だけを暗記せず、例文と一緒に学びましょう。","同じ語でも文脈によって使い方が異なることがあるため、文脈を無視しないでください。"],
      practices:[
        {q:"「父母」は何を意味しますか？",options:["哥哥（兄）","父母（両親）","妹妹（妹）","孩子（子ども）"],answer:1},
        {q:"「哥哥」は何を意味しますか？",options:["妹妹（妹）","孩子（子ども）","哥哥（兄）","父母（両親）"],answer:2},
        {q:"「妹妹」は何を意味しますか？",options:["孩子（子ども）","父母（両親）","哥哥（兄）","妹妹（妹）"],answer:3},
        {q:"「孩子」は何を意味しますか？",options:["孩子（子ども）","父母（両親）","哥哥（兄）","妹妹（妹）"],answer:0},
        {q:"このレッスンの自然な表現はどれですか？",options:["我不知道这个词。（この語を知りません。）","我家有四口人。（私の家族は4人です。）","请再说一遍。（もう一度言ってください。）","今天是星期几？（今日は何曜日ですか？）"],answer:1},
        {q:"新しい語彙を学ぶとき、より効果的な方法はどれですか？",options:["意味を見ずに文字の形だけを覚える","すべての語を同義語として扱う","文と文脈の中で練習する","発音を練習する必要はない"],answer:2}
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
        "役に立つ助言をいくつかもらいました。（I received some useful advice.）",
        "彼女はノートを三冊買いました。（She bought three notebooks.）",
        "その講座について情報を一つ教えていただけますか？（Could you give me a piece of information about the course?）",
        "そのスタジオは新しい機材をいくつか購入しました。（The studio bought some new equipment.）",
        "その活動には機材が一つ必要です。（We need a piece of equipment for the activity.）",
        "その部屋にはまだ家具があまりありません。（There is not much furniture in the room yet.）",
        "子どもが一人待っていて、二人が遊んでいます。（One child is waiting; two children are playing.）",
        "皿の上にパンが二切れあります。（There are two slices of bread on the plate.）",
        "このレシピには砂糖がどれくらい必要ですか？（How much sugar do we need for the recipe?）"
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
        "皆さん、おはようございます。お元気ですか？（Good morning, everyone. How are you?）",
        "こんにちは。タンさんとお話しできますか？（Good afternoon. Could I speak to Mr Tan?）",
        "こんばんは。イベントへようこそ。（Good evening, and welcome to our event.）",
        "待っていてくれてありがとう。（Thanks for waiting for me.）",
        "すみません、一番近いバス停はどこですか？（Excuse me, where is the nearest bus stop?）",
        "気をつけて。また来週会いましょう。（Take care, and see you next week.）"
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
        "駅は市場の隣にあります。（The train station is beside the market.）",
        "図書館から本を借りました。（I borrowed a book from the library.）",
        "病院は橋の向こう側にあります。（The hospital is across the bridge.）",
        "博物館の近くにあるレストランで夕食を食べました。（We had dinner at a restaurant near the museum.）",
        "正面入口でお待ちください。（Please wait at the main entrance.）",
        "一番近い出口は角を曲がったところにあります。（The nearest exit is around the corner.）",
        "私たちの電車は二番線から出発します。切符を用意してください。（Our train leaves from platform two. Keep your ticket ready.）"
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


/* Chinese beginner Lesson tranche 02 — five complete source-linked records. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const zh={...(current.zh||{})};
  Object.assign(zh,{
    "zh-b-daily-routines":{
      topic:"毎日の生活と習慣",
      title:"起床・食事・勉強・休息について話す",
      summary:"毎日の生活で使う基本語彙と表現を学び、自然な文脈で使う練習をします。",
      explanation:["中国語の語彙は、具体的な場面や文の中で理解すると使い方が分かりやすくなります。","このレッスンでは「起床する」「歯を磨く」「朝食を食べる」など、日課を表す表現を学びます。","例文を声に出して読むときは、語の自然な組み合わせと文の語順にも注意しましょう。"],
      points:["「起床」はベッドから起きることを表します。","「刷牙」は歯を磨くことを表します。","「吃早饭」は朝食を食べることを表します。","「睡觉」は眠る、または寝ることを表します。"],
      examples:["私は毎朝七時に起きます。（我每天七点起床。）","「起床」は、朝ベッドから起きる場面で使います。","これらの語を使って、普段の生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","同じ語でも文脈によって使い方が異なることがあるため、場面を無視しないでください。"],
      practices:[
        {q:"「起床」の意味はどれですか？",options:["歯を磨く","起きる","朝食を食べる","眠る"],answer:1},
        {q:"「刷牙」の意味はどれですか？",options:["朝食を食べる","眠る","歯を磨く","起きる"],answer:2},
        {q:"「吃早饭」の意味はどれですか？",options:["眠る","起きる","歯を磨く","朝食を食べる"],answer:3},
        {q:"「睡觉」の意味はどれですか？",options:["眠る","起きる","歯を磨く","朝食を食べる"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","私は毎朝七時に起きます。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-food-meals":{
      topic:"食べ物と食事",
      title:"食べ物や飲み物について話し、注文する",
      summary:"食事の場面で使う基本語彙と表現を学び、実際の会話で使う練習をします。",
      explanation:["中国語の語彙は、具体的な場面や文の中で理解すると使い方が分かりやすくなります。","このレッスンでは「ご飯」「麺」「野菜」など、食事に関する表現を学びます。","例文を声に出して読むときは、語の自然な組み合わせと文の語順にも注意しましょう。"],
      points:["「米饭」は炊いたご飯を表します。","「面条」は麺類を表します。","「蔬菜」は野菜を表します。","「饮料」は飲み物を表します。"],
      examples:["私はご飯を食べて、お茶も飲みたいです。（我想吃米饭，也想喝茶。）","「米饭」は、食事で炊いたご飯について話すときに使います。","これらの語を使って、普段の食事について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","同じ語でも文脈によって使い方が異なることがあるため、場面を無視しないでください。"],
      practices:[
        {q:"「米饭」の意味はどれですか？",options:["麺","ご飯","野菜","飲み物"],answer:1},
        {q:"「面条」の意味はどれですか？",options:["野菜","飲み物","麺","ご飯"],answer:2},
        {q:"「蔬菜」の意味はどれですか？",options:["飲み物","ご飯","麺","野菜"],answer:3},
        {q:"「饮料」の意味はどれですか？",options:["飲み物","ご飯","麺","野菜"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","私はご飯を食べて、お茶も飲みたいです。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-shopping-prices":{
      topic:"買い物と値段",
      title:"商品・数量・値段について尋ねる",
      summary:"買い物や値段について話す基本語彙と表現を学び、実際の場面で使う練習をします。",
      explanation:["中国語の語彙は、具体的な場面や文の中で理解すると使い方が分かりやすくなります。","このレッスンでは「安い」「高い」「現金」「割引」などの表現を学びます。","例文を声に出して読むときは、語の自然な組み合わせと文の語順にも注意しましょう。"],
      points:["「便宜」は値段が安いことを表します。","「贵」は値段が高いことを表します。","「现金」は現金を表します。","「打折」は値引きや割引を表します。"],
      examples:["これはいくらですか？（这个多少钱？）","「便宜」は、商品の値段が安いと伝えるときに使います。","これらの語を使って、買い物や価格について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","同じ語でも文脈によって使い方が異なることがあるため、場面を無視しないでください。"],
      practices:[
        {q:"「便宜」の意味はどれですか？",options:["高い","安い","現金","割引"],answer:1},
        {q:"「贵」の意味はどれですか？",options:["現金","割引","高い","安い"],answer:2},
        {q:"「现金」の意味はどれですか？",options:["割引","安い","高い","現金"],answer:3},
        {q:"「打折」の意味はどれですか？",options:["割引","安い","高い","現金"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","これはいくらですか？","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-clothing-colours":{
      topic:"服装と色",
      title:"服・色・身につける物について説明する",
      summary:"衣服や色について話す基本語彙と表現を学び、買い物などの場面で使う練習をします。",
      explanation:["中国語の語彙は、具体的な場面や文の中で理解すると使い方が分かりやすくなります。","このレッスンでは「シャツ」「ズボン」「靴」「色」などの表現を学びます。","例文を声に出して読むときは、語の自然な組み合わせと文の語順にも注意しましょう。"],
      points:["「衬衫」はシャツを表します。","「裤子」はズボンやパンツを表します。","「鞋子」は靴を表します。","「颜色」は色を表します。"],
      examples:["私は青いシャツを一枚買いたいです。（我想买一件蓝色的衬衫。）","「衬衫」は、シャツについて話すときに使います。","これらの語を使って、服装や身につける物について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","同じ語でも文脈によって使い方が異なることがあるため、場面を無視しないでください。"],
      practices:[
        {q:"「衬衫」の意味はどれですか？",options:["ズボン","シャツ","靴","色"],answer:1},
        {q:"「裤子」の意味はどれですか？",options:["靴","色","ズボン","シャツ"],answer:2},
        {q:"「鞋子」の意味はどれですか？",options:["色","シャツ","ズボン","靴"],answer:3},
        {q:"「颜色」の意味はどれですか？",options:["色","シャツ","ズボン","靴"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","私は青いシャツを一枚買いたいです。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-transportation":{
      topic:"交通と移動",
      title:"よく使う交通手段や行き先について話す",
      summary:"交通や移動に関する基本語彙と表現を学び、日常の移動場面で使う練習をします。",
      explanation:["中国語の語彙は、具体的な場面や文の中で理解すると使い方が分かりやすくなります。","このレッスンでは「バス」「地下鉄」「列車」「空港」などの表現を学びます。","例文を声に出して読むときは、語の自然な組み合わせと文の語順にも注意しましょう。"],
      points:["「公共汽车」はバスを表します。","「地铁」は地下鉄を表します。","「火车」は列車や電車を表します。","「机场」は空港を表します。"],
      examples:["私はバスで学校へ行きます。（我坐公共汽车去学校。）","「公共汽车」は、バスを利用するときやバスについて話すときに使います。","これらの語を使って、交通手段や行き先について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","同じ語でも文脈によって使い方が異なることがあるため、場面を無視しないでください。"],
      practices:[
        {q:"「公共汽车」の意味はどれですか？",options:["地下鉄","バス","列車","空港"],answer:1},
        {q:"「地铁」の意味はどれですか？",options:["列車","空港","地下鉄","バス"],answer:2},
        {q:"「火车」の意味はどれですか？",options:["空港","バス","地下鉄","列車"],answer:3},
        {q:"「机场」の意味はどれですか？",options:["空港","バス","地下鉄","列車"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","私はバスで学校へ行きます。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    }
  });
  const updated={...current,zh:Object.freeze(zh)};
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze(updated);
})();


/* Chinese beginner Lesson tranche 03 — five complete source-linked records. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const zh={...(current.zh||{})};
  Object.assign(zh,{
    "zh-b-calendar-appointments":{
      topic:"カレンダーと約束",
      title:"日付・曜日・簡単な約束を決める",
      summary:"日付や約束について話す基本語彙と表現を学び、実際の場面で使う練習をします。",
      explanation:["中国語の語彙は、具体的な場面や文の中で理解すると使い方が分かりやすくなります。","このレッスンでは「今日」「明日」「曜日」「週末」など、予定を立てるときの表現を学びます。","例文を声に出して読むときは、語の自然な組み合わせと文の語順にも注意しましょう。"],
      points:["「今天」は今日を表します。","「明天」は明日を表します。","「星期」は週や曜日を表す語です。","「周末」は週末を表します。"],
      examples:["土曜日の午前中に会いましょう。（我们星期六上午见面。）","「今天」は、当日について話すときに使います。","これらの語を使って、予定や日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","同じ語でも文脈によって使い方が異なることがあるため、場面を無視しないでください。"],
      practices:[
        {q:"「今天」の意味はどれですか？",options:["明日","今日","曜日","週末"],answer:1},
        {q:"「明天」の意味はどれですか？",options:["曜日","週末","明日","今日"],answer:2},
        {q:"「星期」の意味はどれですか？",options:["週末","今日","明日","週・曜日"],answer:3},
        {q:"「周末」の意味はどれですか？",options:["週末","今日","明日","週・曜日"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","土曜日の午前中に会いましょう。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-school-study":{
      topic:"学校と勉強",
      title:"授業・教室の道具・学習活動について話す",
      summary:"学校や勉強で使う基本語彙と表現を学び、実際の場面で使う練習をします。",
      explanation:["中国語の語彙は、具体的な場面や文の中で理解すると使い方が分かりやすくなります。","このレッスンでは「先生」「学生」「宿題」「図書館」などの表現を学びます。","例文を声に出して読むときは、語の自然な組み合わせと文の語順にも注意しましょう。"],
      points:["「老师」は先生を表します。","「学生」は学生を表します。","「作业」は宿題や課題を表します。","「图书馆」は図書館を表します。"],
      examples:["私は図書館で中国語を復習します。（我在图书馆复习汉语。）","「老师」は、学校で教える人について話すときに使います。","これらの語を使って、学校生活や学習活動について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","同じ語でも文脈によって使い方が異なることがあるため、場面を無視しないでください。"],
      practices:[
        {q:"「老师」の意味はどれですか？",options:["学生","先生","宿題","図書館"],answer:1},
        {q:"「学生」の意味はどれですか？",options:["宿題","図書館","学生","先生"],answer:2},
        {q:"「作业」の意味はどれですか？",options:["図書館","先生","学生","宿題・課題"],answer:3},
        {q:"「图书馆」の意味はどれですか？",options:["図書館","先生","学生","宿題"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","私は図書館で中国語を復習します。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-home-rooms":{
      topic:"家と部屋",
      title:"住まいの空間や家具について説明する",
      summary:"家や部屋について話す基本語彙と表現を学び、実際の場面で使う練習をします。",
      explanation:["中国語の語彙は、具体的な場面や文の中で理解すると使い方が分かりやすくなります。","このレッスンでは「居間」「寝室」「台所」「浴室」など、家の中の場所を表す語を学びます。","例文を声に出して読むときは、語の自然な組み合わせと文の語順にも注意しましょう。"],
      points:["「客厅」は居間・リビングルームを表します。","「卧室」は寝室を表します。","「厨房」は台所・キッチンを表します。","「浴室」は浴室やバスルームを表します。"],
      examples:["台所の隣に小さな食堂があります。（厨房旁边有一个小餐厅。）","「客厅」は、家族や来客が過ごす居間について話すときに使います。","これらの語を使って、住まいや部屋の配置について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","同じ語でも文脈によって使い方が異なることがあるため、場面を無視しないでください。"],
      practices:[
        {q:"「客厅」の意味はどれですか？",options:["寝室","居間","台所","浴室"],answer:1},
        {q:"「卧室」の意味はどれですか？",options:["台所","浴室","寝室","居間"],answer:2},
        {q:"「厨房」の意味はどれですか？",options:["浴室","居間","寝室","台所"],answer:3},
        {q:"「浴室」の意味はどれですか？",options:["浴室","居間","寝室","台所"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","台所の隣に小さな食堂があります。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-hobbies-free-time":{
      topic:"趣味と余暇",
      title:"興味・余暇の活動・好みを表す",
      summary:"趣味や余暇について話す基本語彙と表現を学び、実際の場面で使う練習をします。",
      explanation:["中国語の語彙は、具体的な場面や文の中で理解すると使い方が分かりやすくなります。","このレッスンでは「音楽」「スポーツ」「絵を描く」「旅行」などの表現を学びます。","例文を声に出して読むときは、語の自然な組み合わせと文の語順にも注意しましょう。"],
      points:["「音乐」は音楽を表します。","「运动」はスポーツや運動を表します。","「画画」は絵を描くことを表します。","「旅行」は旅行することを表します。"],
      examples:["私は音楽を聴くこととバスケットボールをすることが好きです。（我喜欢听音乐和打篮球。）","「音乐」は、聴いたり演奏したりする音楽について話すときに使います。","これらの語を使って、趣味や自由時間の過ごし方について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","同じ語でも文脈によって使い方が異なることがあるため、場面を無視しないでください。"],
      practices:[
        {q:"「音乐」の意味はどれですか？",options:["スポーツ","音楽","絵を描く","旅行"],answer:1},
        {q:"「运动」の意味はどれですか？",options:["絵を描く","旅行","スポーツ・運動","音楽"],answer:2},
        {q:"「画画」の意味はどれですか？",options:["旅行","音楽","スポーツ","絵を描く"],answer:3},
        {q:"「旅行」の意味はどれですか？",options:["旅行","音楽","スポーツ","絵を描く"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","私は音楽を聴くこととバスケットボールをすることが好きです。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-body-health":{
      topic:"体と健康",
      title:"体の部位や簡単な体調を説明する",
      summary:"体や健康について話す基本語彙と表現を学び、実際の場面で使う練習をします。",
      explanation:["中国語の語彙は、具体的な場面や文の中で理解すると使い方が分かりやすくなります。","このレッスンでは「頭」「目」「お腹」「休む」など、体や簡単な体調を表す語を学びます。","例文を声に出して読むときは、語の自然な組み合わせと文の語順にも注意しましょう。"],
      points:["「头」は頭を表します。","「眼睛」は目を表します。","「肚子」はお腹を表します。","「休息」は休むことを表します。"],
      examples:["頭が痛いので、少し休みたいです。（我头疼，想休息一下。）","「头」は、頭の部分や頭に関する症状について話すときに使います。","これらの語を使って、体の部位や簡単な体調について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","同じ語でも文脈によって使い方が異なることがあるため、場面を無視しないでください。"],
      practices:[
        {q:"「头」の意味はどれですか？",options:["目","頭","お腹","休む"],answer:1},
        {q:"「眼睛」の意味はどれですか？",options:["お腹","休む","目","頭"],answer:2},
        {q:"「肚子」の意味はどれですか？",options:["休む","頭","目","お腹"],answer:3},
        {q:"「休息」の意味はどれですか？",options:["休む","頭","目","お腹"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","頭が痛いので、少し休みたいです。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,zh:Object.freeze(zh)});
})();


/* Malaysian Standard Malay permanent Lesson tranche — all remaining local source records. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const ms={...(current.ms||{})};
  Object.assign(ms,{
    "ms-i-kata-ganda":{
      topic:"語の重複形",
      title:"マレー語の重複形を理解する",
      summary:"完全重複形と、その文中での意味や働きを学びます。",
      explanation:["完全重複形は、rumah-rumah や buku-buku のように語根全体を繰り返して作ります。","この形は複数や多様性を表すことがありますが、具体的な意味は文脈によって決まります。"],
      points:["標準的な完全重複形の綴りでは、ハイフンを使います。"],
      examples:["子どもたちは棚の本を並べています。（Kanak-kanak itu menyusun buku-buku di rak.）"],
      mistakes:["標準的な完全重複形では、ハイフンを省略しないでください。"],
      practices:[
        {q:"完全重複形の正しい綴りを選んでください。",options:["buku-buku","bukubuku","buku buku","buku2"],answer:0},
        {q:"完全重複形はどのように作りますか？",options:["語根全体を繰り返す","すべての母音を削除する","前置詞を加える","文字の順序を入れ替える"],answer:0},
        {q:"「rumah-rumah」の一般的な意味はどれですか？",options:["たくさんの家","小さな家が一軒","新しい家","家の所有者"],answer:0}
      ]
    },
    "ms-a-ragam-bahasa":{
      topic:"言語の語体",
      title:"状況に応じて適切な語体を選ぶ",
      summary:"目的や話し手同士の関係に応じて、正式・中立・非公式な表現を区別します。",
      explanation:["語体は、受け手、目的、コミュニケーションの手段によって変わります。公的な手紙では、友人との会話よりも正式な表現が必要です。","丁寧さは代名詞の選択だけでは決まりません。文の構造、語調、明確さも重要です。"],
      points:["書いたり話したりする前に、受け手と目的を確認しましょう。","コミュニケーション全体を通して、一貫性があり状況に合った語体を使いましょう。"],
      examples:["正式な表現：「12月15日までに申請書をご提出ください。」（Sila kemukakan borang sebelum 15 Disember.）"],
      mistakes:["公的な文書では、省略形やくだけすぎた表現を避けましょう。"],
      practices:[
        {q:"どの場面で最も正式な語体が適切ですか？",options:["政府機関に手紙を書く","弟や妹と話す","親しい友人に短いメッセージを送る","家族とゲームをする"],answer:0},
        {q:"語体を選ぶ際の主な要素は何ですか？",options:["受け手・目的・状況","単語の長さだけ","母音の数","文書の色"],answer:0},
        {q:"公的な通知に最も適した文はどれですか？",options:["指定された時間にお越しください。","いつでも好きなときに来て。","都合がよければ来てね。","みんな、来るのを忘れないで。"],answer:0}
      ]
    },
    "ms-a-wacana-penanda":{
      topic:"談話標識",
      title:"談話標識を正確に使う",
      summary:"原因・結果・対比・追加の関係を示す談話標識を使います。",
      explanation:["談話標識は、考えと考えの関係を読者に伝えます。「Selain itu」は情報の追加を示し、「walau bagaimanapun」は対比を示します。","論理関係に合った標識を選びましょう。明確なつながりがないのに、原因を示す標識で結論を導かないようにします。"],
      points:["「Oleh itu」は通常、結果や結論を導きます。","「Namun」と「walau bagaimanapun」は対比を示します。"],
      examples:["雨が激しく降りました。そのため、試合は延期されました。（Hujan turun dengan lebat. Oleh itu, perlawanan ditangguhkan.）"],
      mistakes:["考え同士の関係が異なる場合、すべての文で同じ談話標識を繰り返さないでください。"],
      practices:[
        {q:"結果を示す標識を選んでください：道路が閉鎖されました。___、バスは別の道を使いました。",options:["Oleh itu（そのため）","Namun（しかし）","Selain itu（さらに）","Contohnya（例えば）"],answer:0},
        {q:"対比を示す標識はどれですか？",options:["Walau bagaimanapun（それにもかかわらず）","Seterusnya（次に）","Misalnya（例えば）","Akhir sekali（最後に）"],answer:0},
        {q:"「Selain itu」の働きは何ですか？",options:["情報を追加する","過去の時間を示す","文を否定する","疑問を示す"],answer:0}
      ]
    },
    "ms-a-penyuntingan":{
      topic:"文章の編集と校正",
      title:"正確さと明確さを高めるために文章を校正する",
      summary:"文章を仕上げる前に、綴り、接辞、句読点、考えのつながりを確認します。",
      explanation:["校正は、文章の目的と読者を確認することから始めます。その後、綴り、語形、文の構造、句読点を確認します。","文法的に正しい文でも、意味が曖昧な場合があります。指示語の対象を明確にし、各文が中心的な考えを支えているか確認しましょう。"],
      points:["綴りと接辞を一貫して確認しましょう。","文章を読み直し、長すぎる文や曖昧な文を見つけましょう。"],
      examples:["修正前：「彼らは会議に行き、それは終わった。」修正後：「彼らは会議に出席し、その会議は正午に終了しました。」（Mereka menghadiri mesyuarat itu, yang selesai pada tengah hari.）"],
      mistakes:["元の意味が変わるほど、書き手の文体を変更しないでください。"],
      practices:[
        {q:"文章を校正するとき、何を確認するべきですか？",options:["綴り・語形・文の構造","背景色だけ","ページ数だけ","ファイル名だけ"],answer:0},
        {q:"指示語の対象を明確にする必要があるのはなぜですか？",options:["読者が何を指しているか分かるようにするため","文を長くするため","すべての語を繰り返すため","句読点を削除するため"],answer:0},
        {q:"校正の主な目的は何ですか？",options:["正確さと明確さを高める","すべての単語を変更する","すべての段落を長くする","例をすべて削除する"],answer:0}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,ms:Object.freeze(ms)});
})();


/* Malaysian Standard Malay expansion batch 02 — nine permanent Lessons. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const ms={...(current.ms||{})};
  Object.assign(ms,{
    "ms-b-daily-routine":{
      topic:"毎日の生活習慣",
      title:"毎日の生活習慣について話す",
      summary:"動詞と時間表現を使って、日常の活動を順序立てて説明します。",
      explanation:["bangun（起きる）、bersarapan（朝食を取る）、bekerja（働く）、berehat（休む）などの動詞は活動を表します。「朝に」「その後」「夜に」などの時間表現を使うと、説明を順序立てられます。","マレー語の動詞は人称や数によって形が変わりません。動作をする人は代名詞や文脈で示します。"],
      points:["活動を時間の順序に沿って並べましょう。","それぞれの活動に合った動詞を選びましょう。"],
      examples:["私は六時に起きて朝食を取り、その後職場へ行きます。（Saya bangun pada pukul enam, bersarapan, kemudian pergi ke tempat kerja.）"],
      mistakes:["「私」と「彼ら」を区別するためだけに、動詞へ語尾を付け加えないでください。"],
      practices:[
        {q:"適切な動詞を選んでください：Saya ___ pada pukul enam pagi.",options:["起きる（bangun）","昨夜（semalam）","なぜなら（kerana）","美しい（cantik）"],answer:0},
        {q:"ある活動の後に起こることを示す語はどれですか？",options:["その後（kemudian）","しかし（tetapi）","〜だけれども（walaupun）","とても（sangat）"],answer:0},
        {q:"時間の順序に沿っている文はどれですか？",options:["私はシャワーを浴び、その後朝食を取ります。","その後、私はなぜならシャワーを浴びる。","朝食・シャワー・私・その後。","私はその後とても朝食シャワー。"],answer:0}
      ]
    },
    "ms-b-time-and-days":{
      topic:"時間と曜日",
      title:"時刻と曜日を伝える",
      summary:"簡単な文で時刻、曜日、時間を表す前置詞の使い方を学びます。",
      explanation:["時計の時刻の前には「pukul」を使います。たとえば「pukul lapan」は八時です。Isnin（月曜日）やJumaat（金曜日）などの曜日名は、先頭を大文字で書きます。","「pada hari Isnin」は曜日を示し、「pada pukul lapan」は特定の時刻を示します。"],
      points:["時計の時刻を言うときは「pukul」を使います。","曜日・日付・時刻を区別しましょう。"],
      examples:["授業は火曜日の午前九時に始まります。（Kelas bermula pada pukul sembilan pagi, hari Selasa.）"],
      mistakes:["曜日名の前に「pukul」を使わず、「pada hari」を使いましょう。"],
      practices:[
        {q:"七時ちょうどを表す正しい語句はどれですか？",options:["pukul tujuh（七時）","hari tujuh（七日目）","tujuh hari（七日間）","pada Isnin（月曜日に）"],answer:0},
        {q:"水曜日の次の曜日はどれですか？",options:["Khamis（木曜日）","Selasa（火曜日）","Ahad（日曜日）","Isnin（月曜日）"],answer:0},
        {q:"時間の前置詞を正しく使っている文はどれですか？",options:["会議は十時に始まります。","会議はpukul hari Selasaに始まります。","会議はdi pukul sepuluhに始まります。","会議はkepada hari Selasaに始まります。"],answer:0}
      ]
    },
    "ms-b-food-and-ordering":{
      topic:"食べ物と注文",
      title:"丁寧に食べ物を注文する",
      summary:"食べ物や飲み物を注文するときに、簡単で丁寧な依頼文を使います。",
      explanation:["「Saya mahu …」は希望を伝える表現です。接客の場面では「Saya ingin …」や「Boleh saya pesan …?」のほうが丁寧に聞こえます。","「tanpa」は、材料を入れないでほしいと伝えるときに使います。たとえば「tanpa gula」は砂糖抜きです。"],
      points:["丁寧な表現で依頼を始めましょう。","希望や変更点を明確に伝えましょう。"],
      examples:["砂糖抜きのアイスティーを注文してもよろしいですか？（Boleh saya pesan teh ais tanpa gula, tolong?）"],
      mistakes:["「tanpa」の後には、入れないでほしい物を続けましょう。"],
      practices:[
        {q:"丁寧に注文するとき、最も適切な表現はどれですか？",options:["Boleh saya pesan …?（…を注文してもよいですか？）","今すぐよこせ！","あっちへ行け！","分かりません。"],answer:0},
        {q:"「tanpa gula」の意味はどれですか？",options:["砂糖なし","砂糖を追加","黒砂糖","砂糖水"],answer:0},
        {q:"注文内容が明確な文はどれですか？",options:["唐辛子抜きのナシゴレンをお願いします。","私はtanpa ingin nasi。","「ご飯は私に、なぜなら……」という不自然な語順","「唐辛子・時刻・飲む」を並べた不自然な語順"],answer:0}
      ]
    },
    "ms-i-aspek-perbuatan":{
      topic:"動作のアスペクト",
      title:"進行中の動作と完了した動作を表す",
      summary:"時間や文脈に応じてsedang、telah、akanの使い分けを学びます。",
      explanation:["「Sedang」は、話題となっている時点で進行中の動作を示します。例：「Mereka sedang berbincang」（彼らは話し合っている）。","「Telah」はすでに起きた動作を示し、「akan」は未来に起きる動作を示します。"],
      points:["意図する時間に合わせてアスペクト標識を選びましょう。","アスペクト標識の後の動詞は適切な形で使いましょう。"],
      examples:["チームは練習中で、日程をすでに準備し、明日試合に出場します。（Pasukan itu sedang berlatih, telah menyiapkan jadual dan akan bertanding esok.）"],
      mistakes:["文の意味が矛盾する場合、「telah」を「esok」のような未来の時間表現と組み合わせないでください。"],
      practices:[
        {q:"適切な標識を選んでください：Mereka ___ menunggu bas sekarang.",options:["sedang（現在進行中）","telah（すでに）","akan（これから）","pernah（かつて）"],answer:0},
        {q:"すでに完了した動作に適した標識はどれですか？",options:["telah（すでに）","sedang（現在進行中）","akan（これから）","masih（まだ）"],answer:0},
        {q:"未来を表す文はどれですか？",options:["私たちは明日出発します。","私たちは昨日出発しました。","私たちは今出発しているところです。","私たちは先ほど到着しました。"],answer:0}
      ]
    },
    "ms-i-kata-sendi":{
      topic:"前置詞",
      title:"適切な前置詞を選ぶ",
      summary:"場所・方向・受け手の関係に応じてdi、ke、dari、kepadaを使います。",
      explanation:["「Di」は場所、「ke」は方向や目的地、「dari」は出発地点や起点を示します。","「Kepada」は受け手、特に何かを受け取る人や組織を示します。例：「surat kepada pengurus」（管理者宛ての手紙）。"],
      points:["場所と移動の方向を区別しましょう。","受け手を示すときは「kepada」を使いましょう。"],
      examples:["彼らは事務所からホールへ移動し、書類を監督者に渡します。（Mereka bergerak dari pejabat ke dewan dan menyerahkan dokumen kepada penyelia.）"],
      mistakes:["標準的な用法では、場所を示す前置詞「di」は名詞と分けて書きます。一方、受動態の接頭辞「di-」は動詞に続けて書きます。"],
      practices:[
        {q:"正しい前置詞を選んでください：Buku itu terletak ___ atas meja.",options:["di（〜に）","ke（〜へ）","dari（〜から）","kepada（〜宛てに）"],answer:0},
        {q:"目的地を示す前置詞はどれですか？",options:["ke（〜へ）","di（〜に）","dari（〜から）","oleh（〜によって）"],answer:0},
        {q:"「kepada」を正しく使っている文はどれですか？",options:["私は講師にメールを送ります。","私はkepada rumahに住んでいます。","私たちはkepada tamanへ歩きます。","その本はkepada mejaにあります。"],answer:0}
      ]
    },
    "ms-i-kata-hubung":{
      topic:"接続詞",
      title:"接続詞で考えをつなぐ",
      summary:"dan、tetapi、kerana、walaupunを使って考え同士の関係を示します。",
      explanation:["「Dan」は同等の要素を結び、「tetapi」は対比を示し、「kerana」は理由を導きます。","「Walaupun」は、述べられた結果と対照的な状況を導きます。二つの節の意味関係を明確にしましょう。"],
      points:["文の響きだけでなく、意味の関係に基づいて接続詞を選びましょう。"],
      examples:["大雨にもかかわらず、会議が重要だったため、Ainaは出席しました。（Aina tetap hadir walaupun hujan lebat kerana mesyuarat itu penting.）"],
      mistakes:["理由を示すときに「tetapi」を使わないでください。原因と結果には「kerana」を使います。"],
      practices:[
        {q:"対比を示す接続詞を選んでください：Dia rajin, ___ adiknya kurang tekun.",options:["tetapi（しかし）","kerana（なぜなら）","dan（そして）","supaya（〜するために）"],answer:0},
        {q:"理由を導く接続詞はどれですか？",options:["kerana（なぜなら）","tetapi（しかし）","atau（または）","lalu（それから）"],answer:0},
        {q:"「walaupun」を正しく使っている文はどれですか？",options:["疲れていたにもかかわらず、彼は仕事を続けました。","「Walaupun kerana dia tidur」という不自然な語順","「Dia walaupun buku dan meja」という不自然な語順","「Walaupun ke sekolah kepada」という不自然な語順"],answer:0}
      ]
    },
    "ms-a-ayat-pasif":{
      topic:"能動態と受動態",
      title:"能動文を受動文に変える",
      summary:"文の焦点を見極め、意味を変えずに文法的な受動文を作ります。",
      explanation:["能動の他動詞文では、通常、動作主が動詞の前、目的語が動詞の後に置かれます。三人称の受動文では目的語を主語にし、di-で始まる動詞と適切な動作主句を続けます。","一部の一人称・二人称代名詞を使う受動構文では、動詞にdi-を付けず、代名詞を動詞の直前に置きます。例：「Buku itu saya baca」（その本は私が読みます）。"],
      points:["文の形を変える前に、目的語と動作主を特定しましょう。","すべての代名詞に同じ受動構文を当てはめないでください。"],
      examples:["能動：技術者がそのコンピューターを修理します。受動：そのコンピューターは技術者によって修理されます。","受動：その報告書は私が昨日仕上げました。"],
      mistakes:["「Komputer itu oleh juruteknik membaiki」と書かないでください。この語順は意図する標準的な受動文になりません。"],
      practices:[
        {q:"「Mira menutup pintu itu」の正しい三人称受動文はどれですか？",options:["そのドアはMiraによって閉められます。","「Pintu itu Mira menutup oleh」という不自然な語順","「Ditutup Mira pintu oleh itu」という不自然な語順","「Mira oleh pintu itu ditutup」という不自然な語順"],answer:0},
        {q:"一人称代名詞を使う適切な受動構文はどれですか？",options:["その仕事は私が仕上げました。","「Kerja itu disiapkan saya oleh」という不自然な語順","「Saya oleh kerja itu siapkan」という不自然な語順","その仕事が私を準備します。"],answer:0},
        {q:"「Surat itu ditulis oleh Hana」という受動文の焦点は何ですか？",options:["その手紙（Surat itu）","Hanaだけ","oleh（〜によって）","ditulis（書かれた）だけ"],answer:0}
      ]
    },
    "ms-a-kohesi-wacana":{
      topic:"談話の結束性",
      title:"まとまりのある段落を作る",
      summary:"談話標識、指示表現、適度な反復を使って文同士をつなぎます。",
      explanation:["まとまりのある段落には、明確な中心的な考えと、それに関連する支持文があります。selain itu、namun、oleh ituなどの標識は考え同士の関係を示します。","ini、tersebut、beliauなどの指示表現には明確な先行詞が必要です。そうすることで読者は何や誰を指しているのか理解できます。"],
      points:["各文が中心的な考えに貢献していることを確認しましょう。","論理関係に応じて談話標識を使いましょう。"],
      examples:["公共交通は自家用車の台数を減らします。さらに、効率的なサービスは利用者の時間を節約できます。そのため、交通網の改善に注意を向けるべきです。"],
      mistakes:["文同士の関係を理解せずに、すべての文を談話標識で始めないでください。"],
      practices:[
        {q:"考えを追加するときに適切な談話標識はどれですか？",options:["Selain itu（さらに）","Walaupun（〜だけれども）","Sebaliknya（反対に）","Akhirnya（最後に）"],answer:0},
        {q:"指示表現の先行詞を明確にする必要があるのはなぜですか？",options:["読者が指されている対象を特定できるようにするため","すべての文を同じ長さにするため","句読点を削除するため","段落から中心的な考えをなくすため"],answer:0},
        {q:"前述の理由に基づく結論を示す標識はどれですか？",options:["Oleh itu（したがって）","Misalnya（例えば）","Namun（しかし）","Sementara itu（その一方で）"],answer:0}
      ]
    },
    "ms-a-hujah-berasas":{
      topic:"根拠に基づく議論",
      title:"論点と証拠を組み立てる",
      summary:"明確な立場を示し、理由で支え、事実と意見を区別します。",
      explanation:["説得力のある議論は、立場を示し、関連する理由を挙げ、検証可能な証拠を含みます。例やデータは主張を直接支える必要があります。","事実は信頼できる情報源で確認できますが、意見は個人の評価や信念を表します。両者を明確に区別しましょう。"],
      points:["証拠が主張を裏付けていることを確認しましょう。","データや他者の見解を引用するときは、情報源を示しましょう。"],
      examples:["立場：都市の緑地は保護すべきです。理由：緑地はレクリエーションの場を提供します。証拠：自治体の報告書によると、地域の公園は住民に継続的に利用されています。"],
      mistakes:["一つの例だけで一般的な主張が証明されたと考えないでください。"],
      practices:[
        {q:"主張を支えるのに最も適した要素はどれですか？",options:["関連性があり検証可能な証拠","理由のない主張の繰り返し","読者への攻撃","無関係な情報"],answer:0},
        {q:"検証可能な事実に当たる文はどれですか？",options:["その報告書は2024年に発行されました。","その報告書は最も興味深いです。","誰もが必ず気に入るでしょう。","その意見は明らかに最高です。"],answer:0},
        {q:"一つの孤立した例だけに基づく議論の弱点は何ですか？",options:["その証拠は一般的な状況を十分に代表しない可能性がある。","その議論は必ず正しい。","例は決して役に立たない。","主張に証拠は必要ない。"],answer:0}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,ms:Object.freeze(ms)});
})();


/* Malaysian Standard Malay expansion batch 03 — nine permanent Lessons. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const ms={...(current.ms||{})};
  Object.assign(ms,{
    "ms-b-family-and-people":{
      topic:"家族と人間関係",
      title:"家族の関係を説明する",
      summary:"名詞と所有表現を使って家族のメンバーを紹介します。",
      explanation:["ibu（母）、bapa（父）、abang（兄）、kakak（姉）、adik（弟・妹）などの名詞は家族を表します。会話では代名詞や人名を使い、関係を明確にしましょう。","「ini ibu saya」は人を紹介し、「beliau bekerja sebagai guru」はその人について情報を加えます。「ibu saya」のような所有表現では「saya」は名詞の後に置かれます。"],
      points:["所有代名詞は名詞の後に置きます：rumah saya、adik mereka。","関係に合った家族の呼び方を使いましょう。"],
      examples:["こちらは私の姉です。彼女は大学で学んでいます。（Ini kakak saya. Beliau belajar di universiti.）"],
      mistakes:["英語の所有語順をそのまま当てはめないでください。中立的な表現では「saya punya buku」より「buku saya」が一般的です。"],
      practices:[
        {q:"正しい所有表現を選んでください。",options:["rumah saya（私の家）","saya rumah（私 家）","rumah kepada saya（私に家）","saya punya kepada rumah（私 所有する に 家）"],answer:0},
        {q:"兄より年下の男の子を指す一般的な呼び方はどれですか？",options:["adik（弟・妹）","datuk（祖父）","bapa saudara（叔父）","cucu（孫）"],answer:0},
        {q:"家族のメンバーを明確に紹介している文はどれですか？",options:["こちらは私の兄、Amirです。","「Abang kepada ini saya Amir」という不自然な語順","「Saya ini abang kepada Amir」という不自然な語順","「Amir saya abang ini kepada」という不自然な語順"],answer:0}
      ]
    },
    "ms-b-places-and-directions":{
      topic:"場所と方向",
      title:"道を尋ね、方向を説明する",
      summary:"方位語と前置詞を使って、場所や道順を説明します。",
      explanation:["kiri（左）、kanan（右）、hadapan（前）、belakang（後ろ）などの方位語は位置を説明します。「di sebelah kiri」「di hadapan bank」のように適切な前置詞と組み合わせます。","助けを求めるときは「Maaf, boleh tunjukkan jalan ke …?」のような丁寧な表現を使いましょう。相手が分かりやすいように順番に道順を説明します。"],
      points:["位置と移動を区別しましょう：「di hadapan」と「ke hadapan」。","道順に沿って指示を並べましょう。"],
      examples:["まっすぐ進み、その後右に曲がってください。図書館は左側にあります。（Terus berjalan, kemudian belok ke kanan. Perpustakaan terletak di sebelah kiri.）"],
      mistakes:["位置を示す「di sebelah kanan」と、移動方向を示す「ke kanan」を混同しないでください。"],
      practices:[
        {q:"場所を示す語句はどれですか？",options:["di hadapan kedai（店の前に）","ke hadapan（前方へ）","belok ke kiri（左に曲がる）","terus berjalan（まっすぐ進む）"],answer:0},
        {q:"道を尋ねる丁寧な表現はどれですか？",options:["すみません、駅への道を教えていただけますか？","今すぐ教えろ！","あなたはどこへ行くの？","「Jalan itu saya」という不自然な語順"],answer:0},
        {q:"右に曲がることを示す指示はどれですか？",options:["Belok ke kanan（右に曲がる）","Berhenti di hadapan（前で止まる）","Terus ke belakang（後ろへ進む）","Belok ke kiri（左に曲がる）"],answer:0}
      ]
    },
    "ms-b-shopping-and-prices":{
      topic:"買い物と価格",
      title:"価格と数量を尋ねる",
      summary:"買い物で価格の質問、量詞、数量表現を使います。",
      explanation:["価格を尋ねるには「Berapakah harga …?」または「Berapa harga …?」を使います。答えでは「Harganya dua puluh ringgit」のように金額を伝えます。","量詞は「dua helai baju」「tiga biji epal」「sekilogram beras」のように数量を表します。数える物に合った量詞を選びましょう。"],
      points:["ringgitやsenなど正しい単位で価格を伝えましょう。","数量には適切な量詞を使いましょう。"],
      examples:["このマンゴーは1キログラムいくらですか？8リンギットです。（Berapakah harga sekilogram mangga ini? Harganya lapan ringgit.）"],
      mistakes:["「seekor baju」のように、対象と合わない量詞を使わないでください。"],
      practices:[
        {q:"価格を尋ねる正しい質問はどれですか？",options:["Berapakah harga beg ini?（このバッグはいくらですか？）","Di manakah harga beg ini?（このバッグの価格はどこですか？）","Siapakah harga beg ini?（このバッグの価格は誰ですか？）","Bilakah beg ini harga?（このバッグはいつ価格ですか？）"],answer:0},
        {q:"シャツ一枚に適した量詞表現はどれですか？",options:["sehelai kemeja（シャツ一枚）","seekor kemeja（シャツ一匹）","sebatang kemeja（シャツ一本）","seorang kemeja（シャツ一人）"],answer:0},
        {q:"商品が一つRM5で、二つ買うと合計はいくらですか？",options:["10リンギット","5リンギット","2リンギット","15リンギット"],answer:0}
      ]
    },
    "ms-i-perbandingan":{
      topic:"形容詞と比較",
      title:"正確に比較する",
      summary:"lebih、paling、kurang、sama … denganを使って性質を比較します。",
      explanation:["形容詞はtinggi（高い）、cepat（速い）、mahal（高価な）、menarik（興味深い）などの性質を説明します。「lebih … daripada」は二つを比較し、「paling」は集団で最も高い程度を示します。","「sama … dengan」は同じ程度であることを示します。比較する対象が適切に比べられるものであることを確認しましょう。"],
      points:["比較表現「lebih」の後には「daripada」を使います。","集団の中で最も高い程度を示すときは「paling」を使います。"],
      examples:["この道路は古い道路より広いですが、幹線道路が最も広いです。（Jalan ini lebih lebar daripada jalan lama, tetapi jalan utama ialah yang paling lebar.）"],
      mistakes:["標準的な用法では「paling tertinggi」のような重複表現を避け、「paling tinggi」または「tertinggi」を使いましょう。"],
      practices:[
        {q:"文を完成させてください：Bas ini lebih besar ___ van itu.",options:["daripada（〜より）","kepada（〜宛てに）","kerana（なぜなら）","supaya（〜するために）"],answer:0},
        {q:"最上級を示す形はどれですか？",options:["paling tinggi（最も高い）","agak tinggi（やや高い）","kurang tinggi（あまり高くない）","sama tinggi（同じ高さ）"],answer:0},
        {q:"文法的に正しい比較文はどれですか？",options:["この本の価格はあの本の価格と同じです。","「Harga buku ini sama daripada harga itu」という不自然な比較表現","「Harga buku ini paling daripada buku itu」という不自然な比較表現","「Harga buku ini lebih sama buku itu」という不自然な比較表現"],answer:0}
      ]
    },
    "ms-i-kata-penguat":{
      topic:"程度を強める語",
      title:"程度副詞を使う",
      summary:"形容詞句における前置・後置・自由型の程度副詞を見分けます。",
      explanation:["程度副詞は形容詞の意味を強めます。例：「amat menarik」（とても興味深い）、「cantik sekali」（非常に美しい）、「sangat besar」（とても大きい）。","程度副詞の位置は種類と用法によって異なります。一般的な形を覚え、文法的でない過剰な組み合わせを避けましょう。"],
      points:["前置型の程度副詞は形容詞の前に置かれます。例：「terlalu panas」。","後置型の程度副詞は形容詞の後に置かれます。例：「indah sekali」。"],
      examples:["高原地域の景色はとても美しいです。（Pemandangan di kawasan tanah tinggi itu amat indah.）"],
      mistakes:["「sangat amat indah sekali」のように、認められた用法でない複数の程度副詞を連続して使わないでください。"],
      practices:[
        {q:"前置型の程度副詞を使っている語句はどれですか？",options:["terlalu panas（暑すぎる）","panas sekali（非常に暑い）","indah nian（この上なく美しい）","besar benar（本当に大きい）"],answer:0},
        {q:"「cantik sekali」では、程度副詞はどこにありますか？",options:["形容詞の後","形容詞の前","主語の前","目的語の後"],answer:0},
        {q:"程度副詞を過剰に使っていない語句はどれですか？",options:["sangat menarik（とても興味深い）","sangat amat menarik sekali（非常に非常に興味深い）","terlalu paling menarik（過度に最も興味深い）","amat sekali sangat besar（極めて非常に大きい）"],answer:0}
      ]
    },
    "ms-i-ayat-majmuk":{
      topic:"複文",
      title:"文を正確に結合する",
      summary:"並列または従属関係を示す接続詞を使って節を結びます。",
      explanation:["並列複文は「dan」や「tetapi」などで同等の節を結びます。主従複文は、主節とそれに依存する従属節を含みます。","節の働きに応じて接続詞を選びましょう。「Apabila」は時間、「kerana」は理由、「supaya」は目的を示します。"],
      points:["それぞれの節の意味関係を明確にしましょう。","文を長くするだけのために、無関係な節を結び付けないでください。"],
      examples:["大雨が降ったため、私たちは旅行を延期しました。（Kami menangguhkan perjalanan kerana hujan turun dengan lebat.）","請求手続きが簡単になるように、彼女は領収書を保管しました。（Dia menyimpan resit itu supaya urusan tuntutan lebih mudah.）"],
      mistakes:["原因を導くために「supaya」を使わないでください。理由を述べる場合は「kerana」を使います。"],
      practices:[
        {q:"目的を示す接続詞はどれですか？",options:["supaya（〜するために）","kerana（なぜなら）","tetapi（しかし）","atau（または）"],answer:0},
        {q:"原因関係を示す文はどれですか？",options:["球場が水浸しになったため、試合は中止されました。","「Perlawanan dibatalkan supaya padang banjir」という不自然な因果表現","「Perlawanan dibatalkan tetapi padang kerana」という不自然な語順","「Perlawanan apabila padang atau」という不自然な語順"],answer:0},
        {q:"主従複文の特徴は何ですか？",options:["主節と、それに依存する従属節がある。","動詞がない。","すべての節が独立している。","一語だけで構成される。"],answer:0}
      ]
    },
    "ms-a-variasi-struktur":{
      topic:"文構造の変化",
      title:"効果的に多様な文構造を使う",
      summary:"文章の目的に応じて能動文・受動文・倒置文や長短の文を使い分けます。",
      explanation:["文構造の変化は、文章の焦点とリズムを調整するのに役立ちます。能動文は動作主を目立たせ、受動文は動作を受ける対象を前面に出せます。","倒置文は強調のために特定の要素を前に置きます。使いすぎず、主語と述語の関係を明確に保ちましょう。"],
      points:["強調したい情報に合わせて文構造を選びましょう。","明確さを損なわずに文構造を変化させましょう。"],
      examples:["通常：研究者たちはその研究を二年間行いました。期間を強調：その研究は研究者たちによって二年間行われました。"],
      mistakes:["語順を変えることで、動作主・動作・動作の受け手が曖昧にならないようにしてください。"],
      practices:[
        {q:"特定の状況で受動文を使う主な目的は何ですか？",options:["動作を受ける対象に焦点を当てる","すべての情報を削除する","文法的でない文にする","理由なく出来事の時制を変える"],answer:0},
        {q:"倒置文で明確に保つべきものは何ですか？",options:["主語と述語の関係","すべての語の繰り返し","動詞の省略","句読点を使わないこと"],answer:0},
        {q:"文構造の変化が最も効果的なのはいつですか？",options:["文章の焦点・流れ・明確さを高めるとき","すべての文をできるだけ長くするとき","考え同士の関係を混乱させるとき","すべての文を同じ型にするとき"],answer:0}
      ]
    },
    "ms-a-parafrasa":{
      topic:"言い換えと要約",
      title:"意味を変えずに情報を言い換える",
      summary:"正確さと出典の明示を保ちながら、自分の構成で考えを表現し直します。",
      explanation:["言い換えは、元の意味を変えずに異なる語句や文構造で情報を表現し直すことです。数語を置き換えるだけでは、良い言い換えにならない場合があります。","要約は主要な点を選び、補足的な詳細を省きます。情報源から考えや情報を使う場合は、出典を明示する必要があります。"],
      points:["書き直す前に、情報源の意味を理解しましょう。","元の情報源にない主張を言い換えに追加していないか確認しましょう。"],
      examples:["原文：「都市の木々は周囲の気温を下げるのに役立つ。」言い換え：「樹木があることで、都市部の気温を下げることができる。」"],
      mistakes:["同義語を数語置き換えるだけで、情報源の文構造をそのまま写さないでください。"],
      practices:[
        {q:"良い言い換えの特徴は何ですか？",options:["自分の構成や表現を使いながら意味を保つ","原文を完全にコピーする","未確認の事実を追加する","元の意味を変える"],answer:0},
        {q:"言い換えと要約の主な違いは何ですか？",options:["要約は主要な点を選び、言い換えは情報を表現し直す","言い換えは必ず原文より長い","要約はすべての文をコピーする","どちらも理解を必要としない"],answer:0},
        {q:"情報源の考えを使うとき、何をすべきですか？",options:["使用する引用方法に従って出典を明示する","出典を隠す","自分の考えだと主張する","著者名を変更する"],answer:0}
      ]
    },
    "ms-a-bacaan-kritis":{
      topic:"批判的読解",
      title:"主張と情報源の信頼性を評価する",
      summary:"主張を受け入れる前に、証拠、著者の目的、日付、情報源の権威性を評価します。",
      explanation:["批判的な読者は主張と証拠を区別します。データに明確な出典・方法・文脈があるか、証拠が結論を本当に裏付けているかを確認しましょう。","情報源の信頼性は、専門性、透明性、検証可能性、情報の新しさによって決まります。文脈のない引用や数値だけでは、主張を証明できるとは限りません。"],
      points:["公開日と、情報源がテーマに適しているかを確認しましょう。","重要な主張は複数の信頼できる情報源と照合しましょう。"],
      examples:["公共交通の利用率に関する主張を受け入れる前に、元の報告書、データ収集年、計算方法を確認しましょう。"],
      mistakes:["ソーシャルメディアで広く共有されている情報が、必ず正確または検証済みだと考えないでください。"],
      practices:[
        {q:"統計を評価するとき、何を確認すべきですか？",options:["データの出典・日付・方法・文脈","グラフの色だけ","感嘆符の数","タイトルが面白いかどうか"],answer:0},
        {q:"重要な主張を他の情報源と比較するのはなぜですか？",options:["一貫性を確認し、矛盾を見つけるため","すべての情報源が同じ文を使うようにするため","追加の読書を避けるため","最も長い情報源だけを選ぶため"],answer:0},
        {q:"文脈のない数値の引用にはどのような弱点がありますか？",options:["読者が意味や関連性を評価できない","その数値は必ず偽りである","数値に出典は必要ない","統計は一切使えない"],answer:0}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,ms:Object.freeze(ms)});
})();


/* Malaysian Standard Malay expansion batch 04 — nine permanent Lessons. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const ms={...(current.ms||{})};
  Object.assign(ms,{
    "ms-b-weather-and-clothing":{
      topic:"天気と服装",
      title:"天気と服装について話す",
      summary:"簡単な形容詞や表現を使って、天気や適切な服装を説明します。",
      explanation:["panas（暑い）、sejuk（寒い）、hujan（雨）、berangin（風が強い）、mendung（曇り）などの語は天気を説明します。「Hari ini cuaca panas」（今日は暑いです）や「Di luar sedang hujan」（外は雨が降っています）のような文型を使いましょう。","適切さを表すには「sesuai untuk」（〜に適している）や「lebih baik memakai」（〜を着用するほうがよい）を使います。例えば、雨のときは傘が適しています。"],
      points:["説明する状況に合った形容詞を選びましょう。","「ketika」や「apabila」を使って天気と行動をつなぎましょう。"],
      examples:["空は曇っていて、雨が降るかもしれません。出かける前に傘を持っていきましょう。（Cuaca mendung dan mungkin hujan. Bawa payung sebelum keluar.）"],
      mistakes:["あらゆる状況で「cuaca hujan」を使わないでください。「hujan sedang turun」や「hari ini hujan」のほうが自然です。"],
      practices:[
        {q:"雲に覆われた空を表す語はどれですか？",options:["mendung（曇り）","kering（乾燥した）","sempit（狭い）","tajam（鋭い）"],answer:0},
        {q:"文を完成させてください：「Ketika hujan, eloklah kita membawa ___.」",options:["payung（傘）","bantal（枕）","sudu（スプーン）","dompet（財布）"],answer:0},
        {q:"最も自然な文はどれですか？",options:["今日はとても暑いです。","「Hari ini cuaca memakai panas」という不自然な語順","「Panas hari ini cuaca kepada」という不自然な語順","「Cuaca sangat membawa panas」という不自然な語順"],answer:0}
      ]
    },
    "ms-b-transport-and-travel":{
      topic:"交通と旅行",
      title:"移動手段について説明する",
      summary:"交通手段、目的地、移動時間について簡単な文を作ります。",
      explanation:["bas（バス）、kereta api（列車）、teksi（タクシー）、basikal（自転車）などの名詞は交通手段を表します。文脈に応じて「menaiki」「mengambil」「memandu」などの動詞を使いましょう。","目的地には「ke」、出発地には「dari」を使います。「selama」は所要時間を示し、「Perjalanan mengambil masa selama dua jam」は「移動に二時間かかる」という意味です。"],
      points:["交通手段を適切な動詞と一緒に示しましょう。","目的地と出発地を区別しましょう：ke sekolah、dari rumah。"],
      examples:["私は家から市内中心部までバスに乗ります。移動には約三十分かかります。（Saya menaiki bas dari rumah ke pusat bandar. Perjalanan mengambil masa kira-kira tiga puluh minit.）"],
      mistakes:["「ke」と「dari」を入れ替えないでください。両者は異なる移動方向を示します。"],
      practices:[
        {q:"目的地を示す前置詞はどれですか？",options:["ke（〜へ）","dari（〜から）","dengan（〜と／〜で）","tanpa（〜なしで）"],answer:0},
        {q:"適切な動詞を選んでください：「Saya ___ kereta ke tempat kerja.」",options:["memandu（運転する）","meminum（飲む）","menjahit（縫う）","menyapu（掃く）"],answer:0},
        {q:"移動時間を表す文はどれですか？",options:["移動には二時間かかります。","「Perjalanan di sebelah kiri」という不自然な表現","「Perjalanan warna biru」という不自然な表現","「Perjalanan tanpa destinasi」という不自然な表現"],answer:0}
      ]
    },
    "ms-b-health-and-appointments":{
      topic:"健康と予約",
      title:"予約についてやり取りする",
      summary:"予約を取り、一般的な必要事項を説明する基本表現を学びます。",
      explanation:["診察などの時間を希望するときは「Saya ingin membuat janji temu」（予約を取りたいです）を使います。「pada hari Isnin」や「pukul sepuluh pagi」のように日付や時刻を明確に伝えましょう。","一般的な状況では「Saya kurang sihat」（体調があまりよくありません）や「Saya ingin berjumpa doktor」（医師に診てもらいたいです）で、診断を決めつけずに必要を伝えられます。次の手続きは医療スタッフの指示に従いましょう。"],
      points:["「bolehkah」や「saya ingin」などの丁寧な表現を使いましょう。","混乱を避けるため、日付と時刻を伝えましょう。"],
      examples:["おはようございます。空きがあれば、木曜日に医師の予約を取りたいです。（Selamat pagi. Saya ingin membuat janji temu dengan doktor pada hari Khamis, jika ada kekosongan.）"],
      mistakes:["一般的な健康表現を診断とみなさないでください。中立的な言葉を使い、専門家の助言を求めましょう。"],
      practices:[
        {q:"予約を依頼するときに適切な表現はどれですか？",options:["Saya ingin membuat janji temu。（予約を取りたいです。）","「Saya menutup tingkap temu」という不自然な語順（予約の窓を閉めます。）","「Saya memasak janji temu」という不自然な語順（予約を料理します。）","「Saya melukis pukul doktor」という不自然な語順（医師の時刻を描きます。）"],answer:0},
        {q:"予約時の混乱を避けるのに役立つ情報は何ですか？",options:["日付と時刻","服の色","音楽の種類","食べ物の名前"],answer:0},
        {q:"丁寧な文はどれですか？",options:["利用可能な時間について伺ってもよろしいですか？","今すぐ時間を出せ！","私は聞きたくありません。","すべての時間は私のものでなければならない。"],answer:0}
      ]
    },
    "ms-i-reported-speech":{
      topic:"直接話法と間接話法",
      title:"他人の発言を伝える",
      summary:"直接引用と間接的な伝達の違いを理解し、代名詞や時間表現の変化に注意します。",
      explanation:["直接話法は、通常は引用符を使って人の発言をそのまま引用します。間接話法は、元の形を完全には保たずに発言の意味を伝えます。","話法を変えるときは、伝える人の視点に合わせて代名詞や時間・場所の指示語を調整します。接続詞「bahawa」は伝達内容を導くことができます。"],
      points:["文の構造が変わっても、元の意味を保ちましょう。","伝達する状況に合わせて時間表現と代名詞を確認しましょう。"],
      examples:["Ainaは「私は明日来ます」と言いました。→ Ainaは翌日に来ると言いました。（Aina berkata, “Saya akan datang esok.” → Aina berkata bahawa dia akan datang pada keesokan harinya.）"],
      mistakes:["元の発言時刻と報告時刻を確認せずに、「esok」を機械的に置き換えないでください。"],
      practices:[
        {q:"直接話法の主な特徴は何ですか？",options:["発言をそのまま直接引用する","すべての動詞を削除する","語を無作為に並べる","元の意味を変える"],answer:0},
        {q:"伝達内容を導くことができる接続詞はどれですか？",options:["bahawa（〜ということ）","tetapi（しかし）","kerana（なぜなら）","walaupun（〜だけれども）"],answer:0},
        {q:"直接話法を間接話法に変えるとき、何を確認すべきですか？",options:["代名詞と時間表現","引用符の色だけ","すべての文字の長さ","段落数だけ"],answer:0}
      ]
    },
    "ms-i-modality-and-obligation":{
      topic:"意志・能力・義務",
      title:"情態を表す助動詞を使う",
      summary:"能力、可能性、許可、意志、義務を表す語を区別します。",
      explanation:["「Boleh」は文脈によって能力または許可を表します。「Mungkin」は可能性を示し、「mesti」と「perlu」は義務や必要性を表します。","「Ingin」と「hendak」は希望や意図を表します。断定の強さや丁寧さに合う形を選び、「bolehkah」や「sila」で依頼を柔らかくできます。"],
      points:["文脈に基づいて情態語の意味を判断しましょう。","助けや許可を求めるときは、より丁寧な形を使いましょう。"],
      examples:["この部屋を使ってもかまいませんが、使用後は必ずドアに鍵をかけてください。（Anda boleh menggunakan bilik ini, tetapi anda mesti memastikan pintunya dikunci selepas digunakan.）"],
      mistakes:["「boleh」が常に能力を表すとは限りません。状況によっては許可を意味します。"],
      practices:[
        {q:"義務を最も明確に表す語はどれですか？",options:["mesti（必ず〜しなければならない）","mungkin（おそらく）","ingin（〜したい）","pernah（かつて）"],answer:0},
        {q:"「Kamu boleh masuk sekarang」で「boleh」は何を意味しますか？",options:["許可","義務","過去の時間","否定"],answer:0},
        {q:"より丁寧な依頼はどれですか？",options:["お手伝いいただけますか？","今すぐ私を手伝わなければならない！","質問せずにこれをしろ！","私はすぐに全部欲しい！"],answer:0}
      ]
    },
    "ms-i-relative-clauses":{
      topic:"関係節",
      title:"関係語を使って文を広げる",
      summary:"関係語「yang」を使って、人・物・事柄について追加情報を加えます。",
      explanation:["「Yang」は名詞と、その後に続く説明をつなぎます。説明では性質、動作、身元などを示せます。","関係節は名詞を不必要に繰り返さず、関連情報をまとめるのに役立ちます。「yang」の後の説明が正しい名詞を指しているか確認しましょう。"],
      points:["説明は修飾する名詞の後に置きましょう。","「yang」の指示対象を明確にし、曖昧さを避けましょう。"],
      examples:["その大会で優勝した学生は、学校から賞状を受け取りました。（Pelajar yang memenangi pertandingan itu menerima sijil daripada pihak sekolah.）"],
      mistakes:["説明を名詞から遠く離して、何を指すのか曖昧にしないでください。"],
      practices:[
        {q:"関係節における「yang」の主な働きは何ですか？",options:["名詞と説明をつなぐ","数量を示す","過去の時間だけを示す","すべての動詞を置き換える"],answer:0},
        {q:"正しい関係節の文はどれですか？",options:["私が借りた本は面白いです。","「Yang buku saya pinjam itu menarik」という不自然な語順","「Buku menarik yang itu saya」という不自然な語順","「Saya yang buku itu pinjam menarik」という不自然な語順"],answer:0},
        {q:"「yang」の指示対象を明確にする必要があるのはなぜですか？",options:["読者が説明されている名詞を特定できるようにするため","文を常に長くするため","すべての名詞を省略するため","句読点を使わないため"],answer:0}
      ]
    },
    "ms-a-register-and-audience":{
      topic:"語体と受け手",
      title:"受け手に合わせて語体を選ぶ",
      summary:"コミュニケーションの目的と書き手・読み手の関係に合わせて、語彙・構造・語調を調整します。",
      explanation:["正式な語体では通常、完全な表現、正確な用語、抑制された語調を使います。関係や状況が許せば、非公式な語体ではよりくだけた表現を使えます。","語体の選択は単語の置き換えだけではありません。情報の順序、礼儀正しさ、代名詞、呼びかけ方も受け手に合わせる必要があります。"],
      points:["書く前に目的、読者、媒体を確認しましょう。","どちらの語体でも事実の正確さを保ちましょう。"],
      examples:["正式：「5月15日までに申請書をご提出くださいますようお願いいたします。」非公式：「5月15日までにその申請書を送ってもらえますか？」"],
      mistakes:["非公式な語体を雑な言葉遣いと同一視しないでください。くだけたメッセージでも明確さと敬意が必要です。"],
      practices:[
        {q:"語体を選ぶ際の重要な要素は何ですか？",options:["目的と受け手","書き手の名前の長さ","紙の色","画像の数だけ"],answer:0},
        {q:"正式な手紙により適した特徴はどれですか？",options:["正確な言葉と抑制された語調","説明のない俗語","無作為な略語","不適切な呼びかけ"],answer:0},
        {q:"すべての語体で重要な原則は何ですか？",options:["明確さと正確さ","文は必ず長くする","すべての用語を専門的にする","句読点を使わない"],answer:0}
      ]
    },
    "ms-a-editing-and-error-correction":{
      topic:"編集と文章の修正",
      title:"体系的に文章を編集する",
      summary:"複数段階の確認を通して、文章の正確さ・明確さ・一貫性・読みやすさを高めます。",
      explanation:["最初の確認では目的、考えの順序、論証の完全性を評価します。文単位の編集では文法、語句の選択、指示関係、句読点を調べます。","修正後に文章をもう一度読み、新たな誤りがないか確認しましょう。用語、固有名詞の綴り、数字、日付、書式の一貫性も保ちます。"],
      points:["細かな点を直す前に、内容と構成を確認しましょう。","文体を編集するときに、事実や意味を変えないでください。"],
      examples:["構成の確認後、編集者は曖昧な文を修正し、報告書全体の用語を統一します。"],
      mistakes:["自動スペルチェックだけに頼らないでください。意味や指示関係の誤りを検出できない場合があります。"],
      practices:[
        {q:"総合的な編集で最初に確認すべきものは何ですか？",options:["目的と内容の構成","フォントの色","各文字の後の間隔","ページ数だけ"],answer:0},
        {q:"修正後に文章を読み直すのはなぜですか？",options:["新たな誤りや修正の副作用を見つけるため","目的なく文を追加するため","すべての用語を変更するため","すべての句読点を削除するため"],answer:0},
        {q:"文体を編集するときに重要な制約は何ですか？",options:["事実と元の意味を保つ","数字を面白くするために変更する","反対の証拠を削除する","理由なく人名を変える"],answer:0}
      ]
    },
    "ms-a-proposal-and-persuasive-writing":{
      topic:"提案と説得的な文章",
      title:"説得力のある提案を組み立てる",
      summary:"問題、証拠、行動案、利点を整理し、提案を合理的に評価できるようにします。",
      explanation:["良い提案は問題を具体的に説明し、関係者を特定し、評価可能な目標を示します。範囲が明確でない一般論は避けましょう。","行動案は関連する証拠、必要な費用や資源、リスク、利点で裏付けます。最後に実施手順と成功を測る指標を示します。"],
      points:["事実、仮定、提案を区別しましょう。","利点だけでなく、制約やリスクもバランスよく示しましょう。"],
      examples:["この提案では三か月の試行を推奨します。参加率、利用者のフィードバック、運営費用を通じて成果を評価します。"],
      mistakes:["説得的な表現を使って、費用・リスク・矛盾する証拠を隠さないでください。"],
      practices:[
        {q:"解決すべき問題を説明するのに適した項目はどれですか？",options:["問題の説明","表紙の装飾","付録一覧だけ","背景のない結びの言葉"],answer:0},
        {q:"提案を評価しやすくするものは何ですか？",options:["明確な目標と成功指標","尺度のない一般的な約束","標語の繰り返し","費用を無視すること"],answer:0},
        {q:"説得的な文章で最も倫理的な実践はどれですか？",options:["証拠・リスク・制約をバランスよく示す","提案を支持しない証拠を隠す","未検証の結果を誇張する","出典のない数字を使う"],answer:0}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,ms:Object.freeze(ms)});
})();


/* Malaysian Standard Malay expansion batch 05 — nine permanent Lessons. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const ms={...(current.ms||{})};
  Object.assign(ms,{
    "ms-b-home-and-household":{
      topic:"家と日用品",
      title:"住まいと家の中の物を説明する",
      summary:"名詞・形容詞・前置詞を使って、部屋や日常の家用品を説明します。",
      explanation:["ruang tamu（居間）、dapur（台所）、bilik tidur（寝室）、bilik mandi（浴室）などの名詞は家の空間を表します。meja（机）、kerusi（椅子）、almari（戸棚）、peti sejuk（冷蔵庫）などは機能や場所で説明できます。","場所には「di」を使います。例：「Buku itu di atas meja」（本は机の上にあります）。「Ada」は物の存在を表します。例：「Ada sebuah lampu di bilik tidur」（寝室にランプが一つあります）。"],
      points:["部屋や物を正確な名詞で表しましょう。","「di」を使って物の位置を説明しましょう。"],
      examples:["冷蔵庫は台所にあり、ソファは居間に置かれています。（Peti sejuk berada di dapur, manakala sofa diletakkan di ruang tamu.）"],
      mistakes:["場所を示す前置詞「di」と、受動動詞の接頭辞「di-」を混同しないでください。機能によって綴りが異なります。"],
      practices:[
        {q:"家の中で通常食事を準備する場所はどこですか？",options:["dapur（台所）","bilik tidur（寝室）","ruang tamu（居間）","garaj（車庫）"],answer:0},
        {q:"場所を正しく説明している文はどれですか？",options:["本は机の上にあります。","「Buku itu atas kepada meja」という不自然な語順","「Buku itu meja di atas kepada」という不自然な語順","「Buku itu di meja atas kepada」という不自然な語順"],answer:0},
        {q:"「Ada sebuah lampu di bilik」で「ada」はどのような働きをしますか？",options:["存在を表す","禁止を表す","比較を表す","過去の時間を表す"],answer:0}
      ]
    },
    "ms-b-school-and-learning":{
      topic:"学校と学習",
      title:"学習活動について話す",
      summary:"学校の科目、学習教材、学校での活動に関する基本語彙を学びます。",
      explanation:["学校の科目には言語、数学、科学、歴史などがあります。学習教材には教科書、練習帳、ノート、辞書などがあります。","membaca（読む）、menulis（書く）、mengulang kaji（復習する）、berbincang（話し合う）、menyiapkan（仕上げる）などの動詞で活動を説明します。「di dalam kelas」は活動が行われる場所を示します。"],
      points:["科目名と学習教材の名称を区別しましょう。","活動を正確に表す動詞を選びましょう。"],
      examples:["生徒たちは教室で教科書を読み、科学実験について話し合います。（Murid-murid membaca buku teks dan berbincang tentang eksperimen sains di dalam kelas.）"],
      mistakes:["「buku latihan」（練習帳）などの教材名を、科目名のように使わないでください。両者の役割は異なります。"],
      practices:[
        {q:"学校の科目名はどれですか？",options:["sejarah（歴史）","kamus（辞書）","buku teks（教科書）","papan putih（ホワイトボード）"],answer:0},
        {q:"授業を復習するという意味の動詞はどれですか？",options:["mengulang kaji（復習する）","memotong（切る）","menyiram（水をやる）","menjahit（縫う）"],answer:0},
        {q:"学習について適切な文はどれですか？",options:["私たちは科学実験について話し合います。","私たちは科学実験を飲みます。","私たちは教科書を縫います。","私たちは科目に水をやります。"],answer:0}
      ]
    },
    "ms-b-feelings-and-opinions":{
      topic:"感情と簡単な意見",
      title:"感情や意見を表現する",
      summary:"基本的な表現を使って、感情・好み・意見を丁寧に伝えます。",
      explanation:["gembira（うれしい）、sedih（悲しい）、risau（心配）、teruja（わくわくする）、kecewa（がっかりする）などの形容詞は感情を表します。「Saya berasa…」は人の感情を紹介する表現です。","意見を述べるときは「Pada pendapat saya…」（私の意見では）や「Saya fikir…」（私は〜と思います）を使います。「kerana」で簡単な理由を加えると、意見がより明確になります。"],
      points:["感情と意見を区別しましょう。別々の文で表すこともできます。","「kerana」の後には関連する理由を続けましょう。"],
      examples:["私はその大会に参加できるので、わくわくしています。私の意見では、この経験はとても有益です。（Saya berasa teruja kerana dapat menyertai pertandingan itu. Pada pendapat saya, pengalaman ini sangat berguna.）"],
      mistakes:["個人的な意見を、証明済みの事実として扱わないでください。自分の見解を述べるときは「pada pendapat saya」などの表現を使いましょう。"],
      practices:[
        {q:"うれしい気持ちを表す語はどれですか？",options:["gembira（うれしい）","sempit（狭い）","licin（滑らかな）","pahit（苦い）"],answer:0},
        {q:"意見を導入するのに適した表現はどれですか？",options:["Pada pendapat saya（私の意見では）","Di bawah meja（机の下に）","Pada pukul tujuh（七時に）","Dengan segera（すぐに）"],answer:0},
        {q:"文の中で「kerana」はどのような働きをしますか？",options:["理由を導く","場所を示す","人の名前を示す","数量を表す"],answer:0}
      ]
    },
    "ms-i-conditionals":{
      topic:"条件文",
      title:"条件と可能性を表す",
      summary:"条件と、それに関連する結果や行動を結び付ける文を作ります。",
      explanation:["「Jika」と「sekiranya」は条件を導きます。その後の節では、条件が満たされた場合に起こり得る結果を説明します。","節の順序を変えても意味関係は保てます。「Jika hujan turun, perlawanan ditangguhkan」または「Perlawanan ditangguhkan jika hujan turun」です。条件節が主節より前に来る場合は、コンマを使います。"],
      points:["文の中の条件と結果を特定しましょう。","結果が条件と論理的につながっていることを確認しましょう。"],
      examples:["すべての書類がそろっていれば、申請はより早く処理されます。（Sekiranya semua dokumen lengkap, permohonan itu akan diproses dengan lebih cepat.）"],
      mistakes:["節同士に妥当な関係がないのに条件標識を使わないでください。結果は示された条件に関連している必要があります。"],
      practices:[
        {q:"条件を導く語はどれですか？",options:["sekiranya（もし〜なら）","walaupun（〜だけれども）","sementara（〜の間）","malah（さらに）"],answer:0},
        {q:"条件文では、条件の後の節は何を表しますか？",options:["関連する結果や行動","色の名前","タイトルの繰り返し","文字の一覧"],answer:0},
        {q:"文法的に正しい条件文はどれですか？",options:["バスが早く到着すれば、私たちは遅刻しません。","「Jika bas awal kepada kami tidak」という不自然な語順","「Kami jika tidak bas tiba awal akan」という不自然な語順","「Bas tiba awal kerana jika」という不自然な語順"],answer:0}
      ]
    },
    "ms-i-quantifiers-and-classifiers":{
      topic:"量詞と数量表現",
      title:"量詞を正確に使う",
      summary:"数える物の形や種類に合った量詞と数量語を選びます。",
      explanation:["量詞は数字と名詞の間に置かれます。例：「dua orang murid」（二人の生徒）、「tiga ekor kucing」（三匹の猫）、「sehelai kertas」（紙一枚）。量詞は数える物の種類によって選びます。","beberapa（いくつか）、banyak（多くの）、sedikit（少しの）、sejumlah（一定量の）などの数量語は量を示します。文脈と後続する名詞に合わせて選びましょう。"],
      points:["量詞は数字の後、名詞の前に置きます。","音だけで量詞を選ばず、物の種類を考えましょう。"],
      examples:["学校はその活動のために、コンピューター二台、教師五人、紙を数枚用意しました。（Pihak sekolah menyediakan dua buah komputer, lima orang guru dan beberapa helai kertas untuk aktiviti itu.）"],
      mistakes:["すべての名詞に同じ量詞を使わないでください。「orang」「ekor」「buah」「helai」にはそれぞれ異なる用法があります。"],
      practices:[
        {q:"人に一般的に使われる量詞はどれですか？",options:["orang（人）","ekor（匹）","helai（枚）","utas（本・条）"],answer:0},
        {q:"正しい語句を選んでください。",options:["tiga ekor kucing（三匹の猫）","tiga helai kucing（三枚の猫）","tiga orang kucing（三人の猫）","tiga batang kucing（三本の猫）"],answer:0},
        {q:"「beberapa」はどのような働きをしますか？",options:["特定されていない数量を表す","過去の時間を示す","場所の名前を示す","禁止を表す"],answer:0}
      ]
    },
    "ms-i-cause-and-effect":{
      topic:"原因と結果",
      title:"原因と結果をつなぐ",
      summary:"原因・影響・その後の行動を説明するために、適切な接続表現を使います。",
      explanation:["「Oleh sebab」と「kerana」は原因を導きます。「Oleh itu」「akibatnya」「kesannya」は結果や影響を導くことができます。","因果関係は合理的な情報で裏付けましょう。同時に起きた二つの出来事が、必ず因果関係にあるとは限りません。"],
      points:["原因には原因を示す標識、結果には結果を示す標識を使いましょう。","因果関係と、単なる偶然や関連性を区別しましょう。"],
      examples:["水道の供給が中断したため、管理側は清掃作業を延期しました。そのため、新しい日程は後ほど通知されます。（Oleh sebab bekalan air terganggu, pihak pengurusan menangguhkan kerja pembersihan. Oleh itu, jadual baharu akan dimaklumkan kemudian.）"],
      mistakes:["「akibatnya」を原因の導入に使わないでください。通常は影響や結果を導きます。"],
      practices:[
        {q:"原因を導く表現はどれですか？",options:["oleh sebab（〜が原因で）","oleh itu（したがって）","akibatnya（その結果）","kesannya（その影響）"],answer:0},
        {q:"結果を導くのに適した表現はどれですか？",options:["oleh itu（したがって）","kerana（なぜなら）","disebabkan oleh（〜によって）","atas alasan（〜という理由で）"],answer:0},
        {q:"因果関係を主張する前に確認すべきことは何ですか？",options:["その関係が合理的な情報で裏付けられていること","二つの出来事が同じ日に起きただけであること","証拠が不要であること","原因と結果の綴りが同じであること"],answer:0}
      ]
    },
    "ms-a-data-and-statistical-language":{
      topic:"データと統計の表現",
      title:"データを解釈して報告する",
      summary:"定量的な用語を正確に使い、利用可能なデータを超える結論を避けます。",
      explanation:["meningkat（増加）、menurun（減少）、kekal（維持）、majoriti（多数）、minoriti（少数）、purata（平均）、peratusan（割合）などの用語はデータの傾向を説明します。正しく解釈できるよう、期間、集団、測定単位を示しましょう。","絶対数と割合、関連性と因果関係を区別します。標本が小さい場合や収集方法に制限がある場合は、その限界を示し、過度な一般化を避けましょう。"],
      points:["単位、期間、比較する集団を含めましょう。","データが因果関係を証明していない場合は、慎重な表現を使いましょう。"],
      examples:["200人の回答者を対象とした調査では、58%が公共交通を選びました。この結果は調査標本を示すものであり、必ずしも住民全体を代表するわけではありません。"],
      mistakes:["同じ期間に二つの要因が変化したというだけで、一方が他方の変化を引き起こしたと述べないでください。"],
      practices:[
        {q:"数値を正確に解釈するために役立つ情報は何ですか？",options:["単位・期間・集団","タイトルの色だけ","著者名だけ","ページ数だけ"],answer:0},
        {q:"関連性と因果関係の重要な違いは何ですか？",options:["関連性があっても、因果関係が証明されたとは限らない。","両者は常に同じである。","因果関係に証拠は不要である。","関連性は整数だけに関係する。"],answer:0},
        {q:"研究の限界を示すべきなのはいつですか？",options:["標本や方法に制約があるとき","タイトルが長いときだけ","示す必要はない","結果が気に入らないときだけ"],answer:0}
      ]
    },
    "ms-a-policy-and-formal-correspondence":{
      topic:"政策文書と正式な書簡",
      title:"明確な正式文書を書く",
      summary:"正式な構成や表現を使い、決定・手順・申請・責任を正確に伝えます。",
      explanation:["正式な文書では通常、最初に目的を示し、その後に簡潔な背景、行動の詳細、関連する日付を記します。読者が情報を探しやすい見出しや段落を使いましょう。","memohon（申請する）、mengesahkan（確認する）、meluluskan（承認する）、mengemukakan（提出する）、memaklumkan（通知する）など、責任を正確に示す動詞を選びます。義務的な指示と推奨・任意の事項を区別しましょう。"],
      points:["責任を負う当事者と必要な行動を明記しましょう。","日付、参照番号、用語を一貫して使いましょう。"],
      examples:["申請者は2027年6月30日までに、または同日中に補足書類を提出してください。お問い合わせは正式な窓口を通じて事務局へお寄せください。（Pemohon diminta mengemukakan dokumen sokongan sebelum atau pada 30 Jun 2027. Sebarang pertanyaan boleh dikemukakan kepada urus setia melalui saluran rasmi.）"],
      mistakes:["具体的な期限を示せる場合、「できるだけ早く」のような曖昧な表現を使わないでください。"],
      practices:[
        {q:"正式な書簡を明確にする構成はどれですか？",options:["目的・背景・行動・日付","見出しのない無作為な情報","目的より先に結びを書く","詳細のない繰り返し"],answer:0},
        {q:"書類を正式に提出する意味の動詞はどれですか？",options:["mengemukakan（提出する）","mengelakkan（避ける）","menghiburkan（楽しませる）","menghias（飾る）"],answer:0},
        {q:"曖昧な表現より具体的な期限がよいのはなぜですか？",options:["読者が必要な行動の時期を正確に把握できるため","書簡が長くなるため","責任を示す必要がなくなるため","情報が秘密になるため"],answer:0}
      ]
    },
    "ms-a-ethical-and-inclusive-language":{
      topic:"倫理的で包摂的な言葉遣い",
      title:"公平で敬意のある表現を選ぶ",
      summary:"個人や集団に対する言葉の影響を考え、固定観念や侮辱を避けて情報を伝えます。",
      explanation:["包摂的な言葉遣いは、個人の背景、能力、年齢、アイデンティティについての一般化を避けます。コミュニケーションの目的に本当に関係する特徴だけを述べましょう。","文章では、行動や考えへの批判と個人への攻撃を区別します。正確な用語、十分な文脈、検証可能な証拠を使いましょう。"],
      points:["個人の尊厳ではなく、行動・決定・証拠に焦点を当てて批評しましょう。","あるラベルが本当に必要で正確かを確認しましょう。"],
      examples:["その報告書は、特定の個人の背景を推測することなく、記録と利用者への影響に基づいて管理上の決定を評価しています。"],
      mistakes:["侮辱的なラベルを使ったり、一人の行動に基づいて集団全体について結論を出したりしないでください。"],
      practices:[
        {q:"包摂的な言葉遣いの特徴は何ですか？",options:["固定観念や一般化を避ける","すべての人に同じラベルを付ける","異なる意見を持つ人を侮辱する","証拠のない仮定を広める"],answer:0},
        {q:"倫理的な批判は何に向けるべきですか？",options:["行動・決定・考え","個人の尊厳","無関係な背景","集団全体のアイデンティティ"],answer:0},
        {q:"集団にラベルを使う前に何をすべきですか？",options:["必要性・正確さ・文脈を確認する","最も厳しいラベルを使う","確認せず正しいとみなす","できるだけ何度も繰り返す"],answer:0}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,ms:Object.freeze(ms)});
})();


/* Malaysian Standard Malay expansion batch 06 — nine permanent Lessons. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const ms={...(current.ms||{})};
  Object.assign(ms,{
    "ms-b-food-and-drink":{
      topic:"食べ物と飲み物",
      title:"食べ物や飲み物の好みを伝える",
      summary:"食べ物の名詞、味を表す形容詞、簡単な表現で好みや必要を伝えます。",
      explanation:["nasi（ご飯）、mi（麺）、sayur（野菜）、buah（果物）、air（水）などは食べ物や飲み物を表します。manis（甘い）、masam（酸っぱい）、pedas（辛い）、tawar（味が薄い）などの形容詞は味を説明します。","「Saya suka …」は好みを表し、「Saya tidak makan …」は食事制限や選択を伝えます。「Boleh saya minta air kosong?」のように丁寧に依頼しましょう。"],
      points:["食べ物と飲み物の名前を正確に使いましょう。","好みや依頼を伝えるときは丁寧な表現を使いましょう。"],
      examples:["私は甘い果物が好きですが、とても辛い食べ物はあまり好きではありません。（Saya suka buah yang manis, tetapi saya kurang gemar makanan yang terlalu pedas.）"],
      mistakes:["味を表す形容詞を同じ意味として扱わないでください。pedasは唐辛子の辛さ、masamはライムのような酸っぱさを表します。"],
      practices:[
        {q:"「masam」はどのような意味ですか？",options:["manis（甘い）","masam（酸っぱい）","pedas（辛い）","tawar（味が薄い）"],answer:1},
        {q:"好みを表す文はどれですか？",options:["私は牛乳を飲むのが好きです。","私は机の下にいます。","彼は昨日学校へ行きました。","その本はとても遠いです。"],answer:0},
        {q:"最も丁寧な依頼はどれですか？",options:["Boleh saya minta air kosong?（お水をいただけますか？）","今すぐ水をよこせ！","その水を早く私に。","あなたは水をくれなければならない。"],answer:0}
      ]
    },
    "ms-b-daily-activities":{
      topic:"日常の活動",
      title:"日々の活動を順序立てて説明する",
      summary:"動詞と時間の順序を示す語を使って、日課について簡単な文を作ります。",
      explanation:["bangun（起きる）、mandi（入浴する）、bersarapan（朝食を取る）、belajar（学ぶ）、berehat（休む）などの動詞は活動を表します。「pada waktu pagi」（朝に）や「selepas sekolah」（放課後に）などの時間表現を加えましょう。","mula-mula（最初に）、kemudian（次に）、selepas itu（その後）、akhirnya（最後に）などの語は出来事の順序を示します。日課を説明するときは、文の形を一貫させましょう。"],
      points:["それぞれの活動に適した動詞を使いましょう。","明確な順序表現で活動を並べましょう。"],
      examples:["最初に朝食を取り、その後学校へ行って友人と一緒に勉強します。（Mula-mula, saya bersarapan. Kemudian, saya pergi ke sekolah dan belajar bersama rakan.）"],
      mistakes:["出来事の順序が重要な場合、時間を示す語を使わずに活動を並べないでください。"],
      practices:[
        {q:"「bersarapan」はどのような意味ですか？",options:["昼食を取る","朝食を取る","夕食を取る","眠る"],answer:1},
        {q:"通常、最初の段階を示す語はどれですか？",options:["Akhirnya（最後に）","Mula-mula（最初に）","Walaupun（〜だけれども）","Namun（しかし）"],answer:1},
        {q:"日課を明確に説明している文はどれですか？",options:["毎朝、私は六時に起きます。","「Pagi meja kerana buku」という不自然な語順","「Saya sekolah semalam esok」という不自然な時間表現","「Selepas itu kerana biru」という不自然な語順"],answer:0}
      ]
    },
    "ms-b-weather-and-seasons":{
      topic:"天気と自然の状態",
      title:"天気の状態を説明する",
      summary:"天気に関する語彙を学び、屋外の状況について短い文を作ります。",
      explanation:["panas（暑い）、sejuk（寒い）、mendung（曇り）、hujan（雨）、berangin（風が強い）などの語は天気を説明します。「hari ini」（今日）や「sekarang」（今）で時間を示しましょう。","「Cuaca hari ini mendung」は天気の状態を説明します。「Bawa payung kerana hujan」は天気と適切な行動を結び付けます。"],
      points:["天気に合った形容詞を選びましょう。","天気の状態と合理的な行動を結び付けましょう。"],
      examples:["今日の午後は雨なので、私たちは傘を持っていきます。（Cuaca petang ini hujan, jadi kami membawa payung.）"],
      mistakes:["hujanは文脈に応じて名詞または動詞になります。雲の状態を表すだけのmendungと置き換えないでください。"],
      practices:[
        {q:"「berangin」はどのような意味ですか？",options:["風が強い","雪が降っている","ほこりっぽい","静かな"],answer:0},
        {q:"雨が降るときに持っていくのに適した物はどれですか？",options:["Payung（傘）","Cermin（鏡）","Bantal（枕）","Pinggan（皿）"],answer:0},
        {q:"天気を正しく説明している文はどれですか？",options:["雨が降る前に空が曇っています。","「Langit memasak nasi」という不自然な表現","「Hujan memakai kasut」という不自然な表現","「Angin membaca buku」という不自然な表現"],answer:0}
      ]
    },
    "ms-i-pronouns-and-reference":{
      topic:"代名詞と指示対象",
      title:"代名詞を明確に使う",
      summary:"繰り返しを避けるために代名詞を使いながら、指示対象を明確に保ちます。",
      explanation:["saya、kami、kita、dia、merekaなどの人称代名詞は人名の代わりに使います。どの代名詞を選ぶかは、誰が話しているか、誰を含めるかによって決まります。","「kami」は通常、話しかけられている相手を含みませんが、「kita」は相手を含みます。代名詞が前に示された人物や集団を指すことを確認しましょう。"],
      points:["含まれる相手に基づいて「kami」と「kita」を区別しましょう。","代名詞の指示対象が読者を混乱させないようにしましょう。"],
      examples:["私たちは授業の後で、この課題について一緒に話し合います。（Kita akan membincangkan tugasan ini bersama-sama selepas kelas.）"],
      mistakes:["説明がないまま、二人以上の異なる人物や集団を指し得る代名詞を使わないでください。"],
      practices:[
        {q:"通常、聞き手を含む代名詞はどれですか？",options:["Kami（聞き手を含まない私たち）","Kita（聞き手を含む私たち）","Mereka（彼ら）","Dia（彼／彼女）"],answer:1},
        {q:"指示対象が明確な文はどれですか？",options:["Ainaはその本を借り、明日返します。","「Dia memberitahunya bahawa dia melihatnya」という指示対象が曖昧な文","「Mereka berkata mereka kepada mereka」という指示対象が曖昧な文","「Ia itu mereka punya dia」という不自然な語順"],answer:0},
        {q:"代名詞を使う主な目的は何ですか？",options:["人名の過度な繰り返しを避ける","すべての動詞を変える","句読点を削除する","段落数を増やす"],answer:0}
      ]
    },
    "ms-i-noun-and-verb-derivation":{
      topic:"派生名詞と派生動詞",
      title:"派生語の形成を理解する",
      summary:"語根と、品詞や意味を変える接辞によって作られる派生語の関係を見分けます。",
      explanation:["接辞は名詞や動詞を作ることができます。例えば「ajar」は「mengajar」や「pengajaran」と関係し、派生形は異なる文法的役割を持ちます。","接辞一つだけで意味を決めないでください。語根、完全な形、文脈を合わせて派生語の意味を理解しましょう。"],
      points:["派生語の中の語根を特定しましょう。","文法的な働きと文脈を使って意味を解釈しましょう。"],
      examples:["その教師の指導は、生徒が効果的な教え方を理解するのに役立ちます。（Pengajaran guru itu membantu murid memahami cara mengajar yang berkesan.）"],
      mistakes:["同じ語根を共有するすべての語が、同じ意味や品詞を持つと考えないでください。"],
      practices:[
        {q:"「pengajaran」の語根は何ですか？",options:["ajar（教える）","「ajarannya」という別の派生形","「ajaranan」という標準的でない形","「mengajarkan」という別の派生形"],answer:0},
        {q:"「pengajaran」は通常どの品詞として働きますか？",options:["名詞","前置詞","感嘆詞","数詞"],answer:0},
        {q:"派生語の意味を判断する最善の方法は何ですか？",options:["語根・形・文脈を確認する","最初の文字だけを見る","文を読まずに推測する","接辞を無視する"],answer:0}
      ]
    },
    "ms-i-paragraph-development":{
      topic:"段落の展開",
      title:"整理された段落を作る",
      summary:"一つの中心的な考えを、説明・例・関連する結びの文で展開します。",
      explanation:["主題文は中心的な考えを紹介します。説明文はその考えを明らかにし、例は具体的な証拠や説明を提供します。","各文が中心的な考えに貢献していることを確認しましょう。意味関係に応じて「selain itu」「contohnya」「oleh itu」などの接続表現を使います。"],
      points:["明確な中心的な考えで段落を始めましょう。","その考えを本当に支える説明と例を含めましょう。"],
      examples:["読書は知識を広げます。例えば、読者は読書資料を通じて、他の社会の文化や経験を学ぶことができます。"],
      mistakes:["興味深くても、段落の中心的な考えと関係のない例を入れないでください。"],
      practices:[
        {q:"主題文の働きは何ですか？",options:["中心的な考えを紹介する","すべての情報源を列挙する","文書のタイトルを置き換える","エッセイ全体を終わらせる"],answer:0},
        {q:"読書の利点という考えを支える例はどれですか？",options:["読書は新しい情報を得るのに役立ちます。","そのバスは赤色です。","私はオレンジを二つ買いました。","そのドアは木でできています。"],answer:0},
        {q:"一つの段落で避けるべきものは何ですか？",options:["中心的な考えと関係のない文","説明を支える例","明確な主題文","適切な談話標識"],answer:0}
      ]
    },
    "ms-a-nuance-and-stance":{
      topic:"意味の細かな違いと筆者の立場",
      title:"文章のニュアンスと立場を評価する",
      summary:"確実性、評価、筆者の立場を示す語句を見分けます。",
      explanation:["「mungkin」「barangkali」「pasti」などの語は異なる確実性の程度を示します。「wajar」「membimbangkan」「menguntungkan」などは評価を含みます。","証拠で裏付けられた事実と、意見や評価を区別しましょう。筆者が中立的・慎重・説得的な言葉を使っているかに注意してください。"],
      points:["確実性や可能性を示す語を見つけましょう。","事実の記述と筆者の評価を区別しましょう。"],
      examples:["筆者は、その措置が効果的かもしれないと述べていますが、結論を出す前に追加の証拠が必要です。（Penulis menyatakan bahawa langkah itu mungkin berkesan, tetapi bukti tambahan masih diperlukan sebelum kesimpulan dibuat.）"],
      mistakes:["「mungkin」を確実性として解釈しないでください。この語は可能性を示し、確認済みであることを意味しません。"],
      practices:[
        {q:"確実性を最も明確に示す語はどれですか？",options:["Mungkin（おそらく）","Barangkali（たぶん）","Pasti（確かに）","Sekiranya（もし〜なら）"],answer:2},
        {q:"評価に当たる文はどれですか？",options:["その計画は継続する価値があります。","会議は九時に始まります。","その報告書は十ページあります。","その建物は学校の隣にあります。"],answer:0},
        {q:"議論の中で「mungkin berkesan」は何を意味しますか？",options:["有効性はまだ可能性の段階である","有効性が完全に証明された","その措置は必ず失敗する","証拠は必要ない"],answer:0}
      ]
    },
    "ms-a-compare-and-synthesise-sources":{
      topic:"情報源の比較と統合",
      title:"複数の情報源から情報を統合する",
      summary:"自分の総合的な結論を作る前に、情報源の共通点・相違点・強みを比較します。",
      explanation:["すべての情報源に共通する問いを特定することから始めます。一致する点、異なる点、各筆者が使っている証拠を記録しましょう。","統合とは引用を順番に並べるだけではありません。調査結果を関連付け、矛盾を説明し、証拠の限界を示したうえで、バランスの取れた結論を導きます。"],
      points:["関連する問いと証拠に基づいて情報源を比較しましょう。","一致点と矛盾点の両方を認識した総合的な結論を作りましょう。"],
      examples:["二つの研究は参加率の上昇を示していますが、長期的な影響を測定したのは一つだけです。そのため、継続的な有効性については慎重に結論を出す必要があります。"],
      mistakes:["意見が一致する二つの情報源が必ず独立しているとは限りません。両方が同じ元データに依存しているか確認しましょう。"],
      practices:[
        {q:"情報源を統合する前に適した最初の手順は何ですか？",options:["共通する問いを特定する","すべての引用をコピーする","最も長い情報源を選ぶ","相違点を無視する"],answer:0},
        {q:"情報源間の矛盾を説明する必要があるのはなぜですか？",options:["総合的な結論が証拠を正確に反映するようにするため","理由なく一つの情報源を捨てるため","すべての結果を同じに見せるため","結論を長くするため"],answer:0},
        {q:"二つの情報源が一致するとき、何を確認すべきですか？",options:["同じ元データに依存していないか","本の表紙の色","タイトルの文字数","使用されたフォント名"],answer:0}
      ]
    },
    "ms-a-revision-and-proofreading":{
      topic:"編集と最終校正",
      title:"体系的に文章を編集する",
      summary:"複数回の確認を通じて、言語の正確さ、考えの構成、文書の一貫性を改善します。",
      explanation:["内容の確認では事実の正確さと論証の完全性を評価します。構成の確認では考えの順序と段落間の関係を調べます。","最終校正では綴り、句読点、書式、数字、用語の一貫性に集中します。修正後に文章を読み直し、修正によって新しい誤りが生じていないことを確認しましょう。"],
      points:["内容・構成・言語の確認を分けて行いましょう。","重要な変更を行うたびに文章を再確認しましょう。"],
      examples:["事実と論証の構成を確認した後、編集者は綴り、句読点、用語の一貫性を確認します。"],
      mistakes:["自動スペルチェックだけに頼らないでください。意味の誤りや、綴りは正しくても文脈に合わない用語を見落とすことがあります。"],
      practices:[
        {q:"内容の確認では何を評価しますか？",options:["事実の正確さと論証の完全性","ページの背景色","キーボードの種類","入力速度だけ"],answer:0},
        {q:"最終校正の主な焦点は何ですか？",options:["綴り・句読点・一貫性","すべての考えを変更する","確認せず情報源を追加する","すべての例を削除する"],answer:0},
        {q:"修正後に文章を読み直すのはなぜですか？",options:["修正が新しい誤りを生んでいないことを確認するため","すべての文を長くするため","タイトルを無作為に変えるため","すべての句読点を削除するため"],answer:0}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,ms:Object.freeze(ms)});
})();


/* Content tranche 07: Japanese translations for the next nine Malay permanent lessons. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const ms={
    "ms-b-community-places":{
      topic:"地域の施設",title:"地域にある施設を説明する",summary:"公共施設の名称と基本的な用途を学び、場所や目的を簡潔に説明します。",
      explanation:["診療所、図書館、警察署、郵便局、市場などは、それぞれ異なる公共サービスを提供します。施設の名称と役割を結び付けて覚えましょう。","場所を表す「di」と、目的を表す「untuk」を使い分けます。目的地へ向かう場合は「ke」を使います。"],
      points:["施設の名称と提供するサービスを対応させましょう。","場所・方向・目的を表す前置詞を文脈に合わせて選びましょう。"],
      examples:["私は家族に小包を送るために郵便局へ行きます。"],mistakes:["場所を示す「di」と、方向や目的地を示す「ke」を混同しないでください。"],
      practices:[
        {q:"本を借りられる場所はどこですか？",options:["図書館（perpustakaan）","市場（pasar）","診療所（klinik）","警察署（balai polis）"],answer:0},
        {q:"診療所へ行く主な目的は何ですか？",options:["診察や治療を受ける","手紙を送る","バスの切符を買う","小説を借りる"],answer:0},
        {q:"前置詞の使い方が正しい文はどれですか？",options:["Saya pergi ke pasar.（私は市場へ行きます）","市場へ行くという意味ですが、前置詞の使い方が誤っています。","家に住んでいるという意味ですが、前置詞の使い方が誤っています。","その本は机へ、という意味の不完全な文です。"],answer:0}
      ]
    },
    "ms-b-hobbies-and-free-time":{
      topic:"趣味と余暇",title:"趣味について話す",summary:"動詞と頻度を表す表現を使い、好きな活動について伝えます。",
      explanation:["趣味には読書、絵を描くこと、園芸、水泳、楽器演奏などがあります。「gemar」や「suka」は好みや関心を表します。","「selalu（いつも・よく）」「kadang-kadang（ときどき）」「jarang（めったに〜ない）」などの副詞は、活動の頻度を説明します。"],
      points:["活動に合った動詞を使って趣味を説明しましょう。","実際の頻度に合う副詞を選びましょう。"],
      examples:["私は週末に近所の人とバドミントンをすることがあります。"],mistakes:["たまにしか行わない活動について「selalu」を使わないでください。"],
      practices:[
        {q:"「jarang」はどのような意味ですか？",options:["めったに〜ない","いつも","すぐに","一緒に"],answer:0},
        {q:"絵を描く趣味に合う動詞はどれですか？",options:["melukis（描く）","memasak（料理する）","memandu（運転する）","menyiram（水をやる）"],answer:0},
        {q:"頻度が明確に表されている文はどれですか？",options:["Saya selalu membaca sebelum tidur.（私は寝る前によく読みます）","「私は青いので読む」という意味になり、文意が不自然です。","「その本が泳ぐ」という意味になり、文意が不自然です。","「私の趣味は机の上にある」という意味で、趣味の頻度を表していません。"],answer:0}
      ]
    },
    "ms-b-asking-for-help":{
      topic:"助けを求める・申し出る",title:"助けを求める表現を使う",summary:"丁寧に援助を頼み、手助けを申し出たり、申し出に応じたりする表現を学びます。",
      explanation:["「Boleh tolong saya …?」や「Bolehkah anda membantu saya?」は、丁寧に助けを求める表現です。","「Boleh saya bantu?」は手助けを申し出る表現です。申し出を受ける場合も断る場合も、感謝を添えて丁寧に応答しましょう。"],
      points:["会話の目的に合った依頼・申し出の表現を選びましょう。","助けを求めたり断ったりするときは、丁寧な語調を保ちましょう。"],
      examples:["すみません、この箱を部屋の中まで運ぶのを手伝っていただけますか？"],mistakes:["助けを求めているのに、強い命令表現を使わないでください。"],
      practices:[
        {q:"丁寧に助けを求める表現はどれですか？",options:["Boleh tolong saya?（手伝っていただけますか）","「今すぐ実行しろ」という強い命令表現です。（今すぐやれ）","「黙って従え」という失礼な命令表現です。（黙って従え）","「質問するな」という拒絶的な表現です。（聞くな）"],answer:0},
        {q:"手助けを申し出る表現はどれですか？",options:["Boleh saya bantu?（お手伝いしましょうか）","「あなたの名前は何ですか」という質問です。（お名前は何ですか）","「何時ですか」という質問です。（何時ですか）","「店はどこですか」という質問です。（店はどこですか）"],answer:0},
        {q:"援助の申し出を丁寧に断る返答はどれですか？",options:["Terima kasih, saya boleh uruskan sendiri.（ありがとう、自分で対応できます）","「ここから出て行け」という失礼な表現です。（ここから出て行け）","「私の邪魔をしないで」という拒絶的な表現です。（邪魔しないで）","「それはあなたには関係ない」という失礼な表現です。（あなたには関係ない）"],answer:0}
      ]
    },
    "ms-i-word-order-emphasis":{
      topic:"語順と強調",title:"語順で情報の重点を示す",summary:"基本的な文の構成と、語句の前置きによって情報の焦点が変わる仕組みを理解します。",
      explanation:["マレー語の基本文は一般に主語と述語で構成されます。特定の要素を前に置くことで焦点を示せますが、文法上の関係は明確に保つ必要があります。","時間・場所・目的語などを前置きできます。文脈と句読点を適切に使い、不自然さや曖昧さを避けましょう。"],
      points:["語順を変える前に主語と述語を確認しましょう。","情報の焦点が明確になる場合に前置きを使いましょう。"],
      examples:["ワークショップが始まる前に、すべての参加者がその参考書を読んでいました。"],mistakes:["語順を変えた結果、動作主・動作・対象が分かりにくくならないようにしましょう。"],
      practices:[
        {q:"マレー語の一般的な基本語順はどれですか？",options:["主語―述語","動詞―前置詞のみ","目的語―接続詞","状況語―句読点"],answer:0},
        {q:"文の要素を前置きする目的は何ですか？",options:["焦点や強調を示す","述語を削除する","すべての名詞を変える","文の意味をなくす"],answer:0},
        {q:"前置きを使うのに適した場合はどれですか？",options:["情報の重点が明確になるとき","例外なくすべての文で","すべての句読点を置き換えるとき","文法関係が重要でないとき"],answer:0}
      ]
    },
    "ms-i-idioms-and-fixed-expressions":{
      topic:"慣用句と定型表現",title:"文脈から慣用句を理解する",summary:"慣用句の比喩的な意味を理解し、文字どおりの意味と区別します。",
      explanation:["慣用句は、語の組み合わせ全体で特定の意味を表します。たとえば「ringan tulang」は、骨が軽いという意味ではなく、勤勉で人をよく助けることを表します。","表現の意味を判断するときは文脈を確認しましょう。全体の意味が比喩的な場合、各単語を別々に訳すだけでは正しく理解できません。"],
      points:["個々の単語だけでなく、表現全体の意味を捉えましょう。","文脈を確認し、文字どおりの用法か比喩的な用法かを判断しましょう。"],
      examples:["仕事が難しくても、Faridは勤勉で、いつもチームメートを助けていました。"],mistakes:["人の性格や態度を説明する文脈では、「ringan tulang」を文字どおりに解釈しないでください。"],
      practices:[
        {q:"慣用句「ringan tulang」の意味は何ですか？",options:["勤勉で人をよく助ける","けがをしやすい","体が小さい","元気がない"],answer:0},
        {q:"慣用句を理解するとき、なぜ文脈が重要ですか？",options:["表現全体が比喩的な意味を持つことがある","各単語は常に独立している","文脈が文法をなくす","慣用句には意味がない"],answer:0},
        {q:"定型表現を理解する最も適切な方法はどれですか？",options:["文中の文脈で意味を確認する","すべての単語を別々に訳す","周囲の文を無視する","文字の順序を変える"],answer:0}
      ]
    },
    "ms-i-cause-concession-contrast":{
      topic:"原因・譲歩・対比",title:"原因と対比の関係を区別する",summary:"二つの考えの論理的な関係に合う接続詞や談話標識を選びます。",
      explanation:["「kerana」は理由、「oleh itu」は結果、「walaupun」は譲歩、「namun」は対比を示します。","考え同士の関係と接続表現を一致させましょう。後続の節が理由や例外を示しているのに、結果を示す表現を使ってはいけません。"],
      points:["接続詞を選ぶ前に、二つの考えの論理関係を確認しましょう。","理由・結果・譲歩・対比に適した表現を使い分けましょう。"],
      examples:["雨が降っていたため、試合は延期されました。しかし、練習は予定どおり続けられました。"],mistakes:["実際の関係が対比や譲歩なのに、結果を示す接続表現を使わないでください。"],
      practices:[
        {q:"理由を導くマレー語の語はどれですか？",options:["kerana（なぜなら・〜なので）","namun（しかし）","walaupun（〜だけれども）","oleh itu（したがって）"],answer:0},
        {q:"結果を導く表現はどれですか？",options:["oleh itu（したがって）","kerana（〜なので）","walaupun（〜だけれども）","meskipun（〜にもかかわらず）"],answer:0},
        {q:"対比を示す表現はどれですか？",options:["namun（しかし）","kerana（〜なので）","oleh itu（したがって）","supaya（〜するために）"],answer:0}
      ]
    },
    "ms-a-counterargument-and-rebuttal":{
      topic:"反論と再反論",title:"反論を検討し、根拠を示して応答する",summary:"異なる立場を公平に説明し、関連する証拠と論理を用いて応答します。",
      explanation:["強い議論では、反対意見を正確かつ公平に示します。相手の主張を誇張したり、弱く言い換えたりしてはいけません。","再反論では、証拠の質、前提、論理的なつながりを検討します。相手の立場を認める部分があれば認めたうえで、自分の結論を根拠とともに説明しましょう。"],
      points:["反対意見を公平に要約しましょう。","再反論には関連性のある証拠と論理を用いましょう。"],
      examples:["一部の人は公共交通の拡充には費用がかかると主張します。しかし、長期的な混雑緩和と移動機会の改善を示すデータも検討する必要があります。"],mistakes:["反対意見を個人攻撃で退けず、その主張と根拠に応答しましょう。"],
      practices:[
        {q:"反論を紹介するときに大切なことは何ですか？",options:["相手の立場を公平に説明する","相手の主張を誇張する","証拠を隠す","個人を攻撃する"],answer:0},
        {q:"説得力のある再反論に必要なものは何ですか？",options:["関連する証拠と論理","無関係な逸話だけ","相手への侮辱","根拠のない断定"],answer:0},
        {q:"反対意見の一部に妥当性がある場合、どうすべきですか？",options:["妥当な点を認めてから根拠を示して応答する","その意見を無視する","相手の発言を変えて引用する","結論を取り消さず証拠も示さない"],answer:0}
      ]
    },
    "ms-a-ethical-use-of-quotations":{
      topic:"引用の倫理的な使用",title:"引用を正確かつ倫理的に使う",summary:"引用元を明示し、原文の意味を保ちながら他者の考えを適切に取り入れます。",
      explanation:["直接引用では原文を正確に再現し、指定された形式で出典を示します。引用部分を自分の文章のように提示してはいけません。","引用は自分の論点を支えるために使い、前後の文脈を切り離して意味を変えないようにします。要約や言い換えでも出典を示す必要があります。"],
      points:["直接引用は原文どおりに記し、出典を明確にしましょう。","要約や言い換えでも、元の考えの出典を示しましょう。"],
      examples:["研究者は「継続的な参加には、明確な目標と定期的な支援が必要である」と述べています。"],mistakes:["引用符を付けるだけで出典表示が不要になるわけではありません。"],
      practices:[
        {q:"直接引用で守るべきことは何ですか？",options:["原文を正確に再現し出典を示す","文の意味を自由に変える","出典を隠す","引用を自分の考えとして示す"],answer:0},
        {q:"他者の考えを自分の言葉で要約した場合、どうすべきですか？",options:["元の出典を示す","出典を削除する","引用符だけを付ける","作者を推測で記す"],answer:0},
        {q:"引用の文脈を保つことが重要なのはなぜですか？",options:["元の意味を誤って伝えないため","引用を長くするため","すべての意見を同じにするため","参考文献を減らすため"],answer:0}
      ]
    },
    "ms-a-ambiguity-and-precision":{
      topic:"曖昧さと正確さ",title:"曖昧な表現を避け、正確に伝える",summary:"指示対象と専門用語を明確にし、読み手が意図を誤解しない文章を作ります。",
      explanation:["代名詞が複数の名詞を指す可能性があると、指示関係が曖昧になります。必要に応じて人や物の名称を繰り返し、何を指すのか明確にしましょう。","正確な情報が必要な場面では、一般的すぎる語より具体的な用語を選びます。ただし、専門用語は読み手と文脈に合う場合に使いましょう。"],
      points:["代名詞の指示対象が一つに定まるか確認しましょう。","情報を正確に伝えるため、文脈に合う具体的な用語を選びましょう。"],
      examples:["担当者は報告書を編集者に渡し、編集者は翌日にその報告書を返しました。"],mistakes:["複数の候補を指す代名詞を使い、読み手に推測させないでください。"],
      practices:[
        {q:"指示関係の曖昧さを生む原因は何ですか？",options:["代名詞に複数の指示対象がある","主語が明確である","専門用語が正確に使われる","日付が完全に示される"],answer:0},
        {q:"曖昧な指示を改善する方法はどれですか？",options:["対象となる人や物を具体的に示す","代名詞をさらに増やす","すべての名詞を削除する","文脈を無視する"],answer:0},
        {q:"具体的な用語が適しているのはいつですか？",options:["情報の正確さが必要なとき","意味を意図的に隠すとき","読み手を考慮しないとき","文脈に関係なく常に使うとき"],answer:0}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,ms:Object.freeze({...current.ms,...ms})});
})();


/* Content tranche 08: Japanese translations for nine further Malay permanent lessons. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const ms={
    "ms-b-transport-directions":{
      topic:"交通手段と道案内",title:"交通手段と方向を説明する",summary:"交通手段や方向を表す語句を使い、簡単な移動経路を説明します。",
      explanation:["交通手段にはバス、電車、タクシー、オートバイ、フェリーなどがあります。移動方法に合わせて「menaiki（乗る）」「memandu（運転する）」「berjalan kaki（歩く）」などを使い分けます。","道案内では「belok kiri（左に曲がる）」「terus（まっすぐ進む）」「di sebelah（〜の隣）」などの表現を使います。出発点と目的地を明確にしましょう。"],
      points:["移動方法に合った動詞を選びましょう。","道順は順序立てて説明し、目印を示しましょう。"],
      examples:["私は駅までバスに乗り、そこから図書館まで歩きます。"],mistakes:["交通手段と移動動作を混同せず、経路の順序を明確にしてください。"],
      practices:[
        {q:"「berjalan kaki」は何を意味しますか？",options:["徒歩で行く","電車に乗る","車を運転する","船で渡る"],answer:0},
        {q:"「belok kiri」はどの方向ですか？",options:["左に曲がる","右に曲がる","まっすぐ進む","戻る"],answer:0},
        {q:"道順を分かりやすく説明する方法はどれですか？",options:["順序と目印を示す","目的地を隠す","方向を無作為に並べる","出発点を省く"],answer:0}
      ]
    },
    "ms-b-shopping-quantities-prices":{
      topic:"買い物・数量・価格",title:"数量と価格を尋ねる",summary:"買い物の場面で数量、値段、支払いに関する表現を使います。",
      explanation:["数量を尋ねるときは「berapa（いくつ・いくら）」を使います。値段は「Berapa harganya?（いくらですか）」と尋ねられます。","品物に合う量詞を使い、価格や数量を確認してから購入しましょう。値引きを頼む場合も丁寧な表現を選びます。"],
      points:["数量と価格を表す語を区別しましょう。","品物に適した量詞を使い、金額を確認しましょう。"],
      examples:["このノートは一冊いくらですか？"],mistakes:["数量を尋ねているのか価格を尋ねているのか、文脈に合わせて「berapa」を解釈しましょう。"],
      practices:[
        {q:"値段を尋ねる表現はどれですか？",options:["Berapa harganya?（いくらですか）","Di mana rumah?（家はどこですか）","Siapa namanya?（名前は何ですか）","Bila bermula?（いつ始まりますか）"],answer:0},
        {q:"紙一枚を数える量詞として適切なのはどれですか？",options:["sekeping（一枚）","seekor（一匹）","seorang（一人）","sebatang（一本）"],answer:0},
        {q:"購入前に確認するとよいことは何ですか？",options:["数量と合計金額","店員の趣味","商品の色だけ","店の住所だけ"],answer:0}
      ]
    },
    "ms-b-time-and-routines":{
      topic:"時間と日課",title:"時刻と日課を説明する",summary:"時刻を尋ね、日常の活動を時間の順序に沿って説明します。",
      explanation:["時刻を尋ねるときは「Pukul berapa?」を使います。「pada pukul tujuh」は七時に、「setiap pagi」は毎朝を表します。","「sebelum（〜の前）」「selepas（〜の後）」「kemudian（その後）」などで活動の順序を示せます。"],
      points:["時刻と頻度を表す表現を正しく使いましょう。","日課を時間順に並べ、順序を示す語を活用しましょう。"],
      examples:["毎朝、私は六時に起き、その後朝食を取ります。"],mistakes:["時刻を示す表現と、活動の頻度を示す表現を混同しないでください。"],
      practices:[
        {q:"「setiap pagi」は何を意味しますか？",options:["毎朝","昨夜","来週","時々"],answer:0},
        {q:"「Pukul berapa?」は何を尋ねていますか？",options:["時刻","場所","値段","人数"],answer:0},
        {q:"出来事の順序を示す語はどれですか？",options:["kemudian（その後）","kerana（なぜなら）","tetapi（しかし）","walaupun（〜だけれども）"],answer:0}
      ]
    },
    "ms-i-active-passive-voice":{
      topic:"能動態と受動態",title:"能動態と受動態を使い分ける",summary:"文の焦点に応じて、能動態と受動態の構造を選びます。",
      explanation:["能動態では主語が動作を行います。受動態では動作を受ける対象に焦点を置き、行為者は必要に応じて示します。","マレー語の受動表現には「di-」を使う形などがあります。文脈に応じて行為者と動作の対象を明確にしましょう。"],
      points:["主語が動作主か、動作を受ける対象かを確認しましょう。","受動態を使うときも、行為者や対象の関係を明確にしましょう。"],
      examples:["報告書は委員会によって確認されました。"],mistakes:["受動態を使うとき、動作の対象と行為者の関係を逆にしないでください。"],
      practices:[
        {q:"能動態の主語は通常どの役割を担いますか？",options:["動作を行う","動作を受ける","場所を示すだけ","時刻を示すだけ"],answer:0},
        {q:"受動態で焦点が置かれるものは何ですか？",options:["動作を受ける対象","話し手の年齢","文の長さ","句読点の数"],answer:0},
        {q:"受動文で行為者を示す必要はありますか？",options:["文脈に応じて示す","必ず削除する","常に二回繰り返す","動詞の代わりに使う"],answer:0}
      ]
    },
    "ms-i-compound-complex-sentences":{
      topic:"重文と複文",title:"複数の節を正確につなぐ",summary:"接続表現を使い、複数の節の関係を明確にした文を作ります。",
      explanation:["重文では、同等の関係にある節を接続詞で結びます。複文では、主節と従属節があり、時間・理由・条件などの関係を表します。","節をつなぐ前に、それぞれの節が表す意味と論理関係を確認しましょう。長い文でも、主語と述語の対応を明確に保ちます。"],
      points:["各節の主語と述語を確認しましょう。","節同士の意味関係に合う接続詞を選びましょう。"],
      examples:["雨が降り始めたので、私たちは屋内で活動を続けました。"],mistakes:["節を増やしすぎて、文の中心となる関係が分かりにくくならないようにしましょう。"],
      practices:[
        {q:"複文に含まれる基本的な節の関係はどれですか？",options:["主節と従属節","二つの無関係な単語","名詞と句読点だけ","二つの見出し"],answer:0},
        {q:"接続詞を選ぶ前に確認すべきことは何ですか？",options:["節同士の意味関係","文の背景色","文字の大きさ","段落のページ番号"],answer:0},
        {q:"長い文を明確にする方法はどれですか？",options:["主語と述語の対応を保つ","すべての接続詞を削除する","節を無作為に並べる","句読点をすべてなくす"],answer:0}
      ]
    },
    "ms-i-formal-correspondence":{
      topic:"正式な文書・書簡",title:"正式な連絡文を書く",summary:"目的、読み手、場面に合った丁寧で構成の整った連絡文を作成します。",
      explanation:["正式な連絡では、適切な呼びかけ、明確な目的、必要な詳細、丁寧な結びを含めます。読み手との関係や文書の目的に合う敬語表現を選びましょう。","件名や冒頭で用件を示し、本文では必要な情報を順序立てて説明します。送信前に宛先、日付、添付ファイル、表記を確認します。"],
      points:["読み手と目的に合う丁寧な語調を保ちましょう。","用件を明確にし、必要事項を整理してから送信しましょう。"],
      examples:["研修への参加を希望しており、申込方法をご案内いただけますと幸いです。"],mistakes:["正式な連絡で略語やくだけすぎた表現を多用しないでください。"],
      practices:[
        {q:"正式な連絡文の冒頭で重要なことは何ですか？",options:["用件と目的を明確にする","関係のない話題を長く書く","宛先を省略する","結論を隠す"],answer:0},
        {q:"送信前に確認すべき項目はどれですか？",options:["宛先と添付ファイル","送信者の好きな色","画面の明るさ","キーボードの種類"],answer:0},
        {q:"正式な文書に適した語調はどれですか？",options:["丁寧で明確な語調","攻撃的な命令口調","友人同士だけの略語","意味のない繰り返し"],answer:0}
      ]
    },
    "ms-a-source-credibility":{
      topic:"情報源の信頼性",title:"情報源の信頼性を評価する",summary:"著者、根拠、公開時期、目的を調べ、情報源の信頼性を判断します。",
      explanation:["情報源を評価するときは、著者の専門性、根拠の質、公開日、引用元、発行機関を確認します。主張が一次資料や検証可能なデータに基づいているかも重要です。","情報源の目的や利害関係にも注意しましょう。複数の独立した情報源を比較し、一つの資料だけで結論を決めないようにします。"],
      points:["著者、発行元、公開時期、根拠を確認しましょう。","複数の独立した資料を比較し、利害関係を考慮しましょう。"],
      examples:["報告書の結論を採用する前に、調査方法、データの出所、公開機関を確認しました。"],mistakes:["見た目が専門的であることだけを理由に、情報源を信頼しないでください。"],
      practices:[
        {q:"情報源の信頼性を判断する要素はどれですか？",options:["著者の専門性と根拠の質","ページの色だけ","文章の長さだけ","広告の数だけ"],answer:0},
        {q:"複数の独立した情報源を比べる理由は何ですか？",options:["情報を照合し偏りを見つけるため","すべての情報を同じにするため","出典を省くため","調査方法を無視するため"],answer:0},
        {q:"情報源の目的を確認するのはなぜですか？",options:["利害関係や偏りを把握するため","著者の年齢を推測するため","文章を長くするため","公開日を隠すため"],answer:0}
      ]
    },
    "ms-a-register-and-genre":{
      topic:"文体とジャンル",title:"目的に合う文体とジャンルを選ぶ",summary:"読み手、目的、状況に応じて、語彙や文体、文章構成を調整します。",
      explanation:["文体は、場面や読み手との関係に応じた言葉遣いを指します。正式な報告書、案内文、会話では、語彙や文の構成が異なります。","ジャンルごとに一般的な構成や期待される情報があります。目的と読み手を考え、必要な形式を選びましょう。"],
      points:["読み手と伝達目的を最初に確認しましょう。","ジャンルに合う構成、語彙、丁寧さを選びましょう。"],
      examples:["行政機関への申請書では、口語的な表現を避け、必要事項を明確かつ丁寧に記載します。"],mistakes:["すべての場面で同じ文体を使わず、読み手と目的に合わせて調整してください。"],
      practices:[
        {q:"文体を選ぶときに最も重要な要素は何ですか？",options:["読み手と目的","文字の色","文書の保存場所","入力機器"],answer:0},
        {q:"正式な報告書に適した特徴はどれですか？",options:["明確で一貫した表現","くだけた略語の多用","根拠のない感情表現","無関係な話題の追加"],answer:0},
        {q:"ジャンルの慣習を確認する理由は何ですか？",options:["読み手が期待する構成に合わせるため","すべての文書を同じにするため","内容を削除するため","出典を隠すため"],answer:0}
      ]
    },
    "ms-a-argument-structure":{
      topic:"論証の構成",title:"一貫した論証を組み立てる",summary:"中心的な主張、理由、証拠、説明を論理的な順序で配置します。",
      explanation:["論証では、中心となる主張を明確にし、それを支える理由と証拠を提示します。証拠を示すだけでなく、なぜそれが主張を支えるのか説明しましょう。","段落ごとに一つの主要な役割を持たせ、論点同士を論理的につなぎます。結論では議論をまとめ、新しい根拠のない主張を追加しないようにします。"],
      points:["中心的な主張と、それを支える理由・証拠を明確にしましょう。","各段落の役割と論理的なつながりを確認しましょう。"],
      examples:["中心的な主張を示した後、関連する統計と事例を提示し、それらが結論をどう支えるか説明します。"],mistakes:["証拠を並べるだけで、その証拠と主張の関係を説明しないままにしないでください。"],
      practices:[
        {q:"論証の中心となる要素は何ですか？",options:["明確な主張","装飾的な見出し","無関係な逸話","長い引用だけ"],answer:0},
        {q:"証拠を提示した後に必要なことは何ですか？",options:["証拠が主張をどう支えるか説明する","証拠を削除する","別の話題に移る","出典を隠す"],answer:0},
        {q:"効果的な結論の特徴はどれですか？",options:["議論をまとめて主張を補強する","無関係な新しい主張を多数加える","中心的な主張を無視する","本文をそのまま繰り返すだけ"],answer:0}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,ms:Object.freeze({...current.ms,...ms})});
})();


/* Malaysian Standard Malay expansion batch 08 — final nine permanent Lessons. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const ms={...(current.ms||{})};
  Object.assign(ms,{
    "ms-b-transport-directions":{
      topic:"交通と方向",
      title:"移動手段と道順を説明する",
      summary:"交通手段の語彙と方向表現を使って、簡単な移動経路を説明します。",
      explanation:["交通手段にはバス、列車、タクシー、オートバイ、フェリーなどがあります。移動方法に応じて「menaiki」「memandu」「berjalan kaki」などの動詞を使いましょう。","「belok kiri」（左折）、「belok kanan」（右折）、「terus」（直進）、「di sebelah」（隣に）などの方向表現は、聞き手が道順をたどるのに役立ちます。必要に応じて目印も伝えましょう。"],
      points:["交通手段に合った動詞を選びましょう。","移動順序に沿って方向指示を並べましょう。"],
      examples:["私は市内中心部までバスに乗り、その後図書館まで歩きます。（Saya menaiki bas ke pusat bandar, kemudian berjalan kaki ke perpustakaan.）"],
      mistakes:["乗客としてバスを利用する意味なら「memandu bas」を使わず、「menaiki bas」を使いましょう。"],
      practices:[
        {q:"「belok kiri」はどのような意味ですか？",options:["左に曲がる","右に曲がる","まっすぐ進む","ここで止まる"],answer:0},
        {q:"バスの乗客として移動する場合に適した動詞はどれですか？",options:["menaiki（乗る）","memandu（運転する）","membaiki（修理する）","membina（建てる）"],answer:0},
        {q:"交差点に着いた後の、最も明確な指示はどれですか？",options:["その交差点で右に曲がってください。","その交差点はとても面白いです。","私はバスに乗るのが好きです。","「Jalan itu semalam」という不自然な時間表現"],answer:0}
      ]
    },
    "ms-b-shopping-quantities-prices":{
      topic:"買い物と価格",
      title:"価格と数量を尋ねる",
      summary:"丁寧な表現を使って価格を尋ね、数量を示し、簡単な選択を伝えます。",
      explanation:["「Berapakah harga …?」は価格を尋ねる表現です。「Saya mahu …」や「Saya ingin …」は希望を伝えます。","量詞は「sekilo beras」（米一キログラム）、「dua botol air」（水二本）、「tiga helai baju」（服三着）のように数量を表します。必要な場合は通貨単位も明確にしましょう。"],
      points:["価格情報を得るために適切な質問を使いましょう。","数える物に合った量詞を選びましょう。"],
      examples:["このミネラルウォーター二本はいくらですか？（Berapakah harga dua botol air mineral ini?）"],
      mistakes:["量詞を無作為に選ばず、物の種類や形に合ったものを使いましょう。"],
      practices:[
        {q:"価格を尋ねる質問はどれですか？",options:["Berapakah harga barang ini?（この商品はいくらですか？）","Di manakah kamu tidur?（どこで寝ますか？）","Bilakah kamu pulang?（いつ帰りますか？）","Mengapakah pintu terbuka?（なぜドアが開いていますか？）"],answer:0},
        {q:"瓶入りのミネラルウォーターに適した量詞はどれですか？",options:["botol（瓶）","ekor（匹）","orang（人）","batang（本）"],answer:0},
        {q:"丁寧な依頼文はどれですか？",options:["一キログラムの米を買いたいです。","今すぐそれをよこせ！","安く売らなければならない。","私は話したくありません。"],answer:0}
      ]
    },
    "ms-b-time-and-routines":{
      topic:"時間と日課",
      title:"時間に沿って日課を説明する",
      summary:"時間表現と日課を表す動詞を使い、活動を順序立てて説明します。",
      explanation:["「pada waktu pagi」（朝）、「pada tengah hari」（正午）、「pada waktu petang」（午後・夕方）、「pada waktu malam」（夜）などの表現は活動の時間を示します。","「mula-mula」（最初に）、「kemudian」（次に）、「selepas itu」（その後）、「akhirnya」（最後に）などの順序標識を使うと、日課を明確に整理できます。"],
      points:["正確な時間表現で時刻や時間帯を示しましょう。","活動を合理的な順序に並べましょう。"],
      examples:["最初に朝食を取ります。その後、朝七時に学校へ行きます。（Mula-mula, saya bersarapan. Selepas itu, saya pergi ke sekolah pada pukul tujuh pagi.）"],
      mistakes:["時間の流れが分かりにくくなるような、矛盾する順序標識を使わないでください。"],
      practices:[
        {q:"「akhirnya」はどのような意味ですか？",options:["最後に","昨日","通常","近くに"],answer:0},
        {q:"正午の後から夜になる前の時間帯を表す語句はどれですか？",options:["pada waktu petang（午後・夕方）","pada waktu pagi（朝）","pada tengah malam（真夜中）","pada awal pagi sahaja（早朝だけ）"],answer:0},
        {q:"二番目の活動を示すのに適した語はどれですか？",options:["kemudian（次に）","semalam（昨日）","mungkin（おそらく）","walaupun（〜だけれども）"],answer:0}
      ]
    },
    "ms-i-active-passive-voice":{
      topic:"能動文と受動文",
      title:"能動文と受動文を区別して作る",
      summary:"動作主と動作の対象を特定し、適切な能動・受動構文を選びます。",
      explanation:["能動文は「Pekerja itu membaiki mesin」のように、主語として動作主を前面に出します。受動文は「Mesin itu dibaiki oleh pekerja」のように、動作を受ける対象を前面に出します。","マレー語の受動形は代名詞の種類や文構造によって異なります。動作主と動作の関係を正確に表しましょう。"],
      points:["文を変換する前に、動作主・動詞・目的語を特定しましょう。","構造と代名詞に合った受動形を選びましょう。"],
      examples:["会議が始まる前に、その報告書は研究チームによって作成されました。（Laporan itu disediakan oleh pasukan penyelidik sebelum mesyuarat bermula.）"],
      mistakes:["元の語順を機械的に保ったまま能動文を受動文に変えないでください。構造と文の焦点を見直しましょう。"],
      practices:[
        {q:"能動文では通常、どの要素が主語になりますか？",options:["動作主","句読点","接続詞だけ","時間表現だけ"],answer:0},
        {q:"受動文の主な焦点は何ですか？",options:["動作の対象・受け手","物の色","話し手の場所","段落の数"],answer:0},
        {q:"文法的に正しい受動文はどれですか？",options:["その書類は担当官によって確認されました。","「Pegawai itu oleh menyemak dokumen」という不自然な語順","「Dokumen itu menyemak pegawai」という意味が逆転した文","「Disemak dokumen pegawai itu oleh」という不自然な語順"],answer:0}
      ]
    },
    "ms-i-compound-complex-sentences":{
      topic:"複文と分句の関係",
      title:"分句を正確につなぐ",
      summary:"並列・原因・条件・時間の関係を表す接続詞を使って複文を作ります。",
      explanation:["複文は二つ以上の分句を結びます。「dan」「tetapi」「kerana」「jika」「apabila」などの接続詞は、それぞれ異なる関係を表します。","各分句の意味関係が論理的であることを確認しましょう。読者に役立つ句読点や順序を使わずに、多くの考えを一文へ詰め込みすぎないでください。"],
      points:["分句間の関係に基づいて接続詞を選びましょう。","分句の完全性と句読点を確認しましょう。"],
      examples:["決定が承認されれば、学校は来週新しい日程を発表します。（Jika keputusan diterima, pihak sekolah akan mengumumkan jadual baharu pada minggu hadapan.）"],
      mistakes:["分句間の実際の関係が条件である場合に、原因を示す接続詞を使わないでください。"],
      practices:[
        {q:"条件を導くことが多い接続詞はどれですか？",options:["jika（もし〜なら）","kerana（なぜなら）","tetapi（しかし）","dan（そして）"],answer:0},
        {q:"複文で「tetapi」はどのような働きをしますか？",options:["対比を示す","原因を示す","目的だけを示す","数量を示す"],answer:0},
        {q:"接続詞を正しく使っている文はどれですか？",options:["手続きが終われば、私は出席します。","「Saya hadir kerana jika hujan」という不自然な語順","「Dia membaca tetapi kerana buku」という不自然な語順","「Mereka dan apabila ke sekolah」という不自然な語順"],answer:0}
      ]
    },
    "ms-i-formal-correspondence":{
      topic:"正式な手紙と電子メール",
      title:"正式な手紙やメールを構成する",
      summary:"礼儀正しい言葉を使い、正式な連絡の目的・補足情報・結びを整理します。",
      explanation:["正式な連絡には通常、件名、挨拶、目的、関連する詳細、結びが含まれます。この構成は受信者が依頼内容を理解するのに役立ちます。","受信者に合った代名詞や呼びかけを使いましょう。非公式な略語、口語、強すぎる命令表現は避けてください。"],
      points:["冒頭で目的を明確に述べましょう。","用件に合った丁寧な結びを使いましょう。"],
      examples:["提出した書類が受領されたことを確認していただきたく存じます。（Saya ingin memohon pengesahan bahawa dokumen yang dihantar telah diterima oleh pihak tuan/puan.）"],
      mistakes:["公的な相手に送るメールで、チャット用の略語や過度にくだけた呼びかけを使わないでください。"],
      practices:[
        {q:"メールの目的を受信者が把握するのに役立つ要素はどれですか？",options:["明確な件名","色の装飾","無作為なファイル名","絵文字だけ"],answer:0},
        {q:"正式な連絡に適した表現はどれですか？",options:["追加情報をご提供いただきたく存じます。","Weh, cepat balas。（おい、早く返事して）","Kau kena buat sekarang。（今すぐやれ）","Apa hal dengan kamu?（どうしたんだ）"],answer:0},
        {q:"丁寧な結びの目的は何ですか？",options:["礼儀正しく連絡を終える","元の目的を変える","重要な情報を削除する","理由なくメールを長くする"],answer:0}
      ]
    },
    "ms-a-source-credibility":{
      topic:"情報源の信頼性評価",
      title:"情報源と証拠を批判的に評価する",
      summary:"著者、証拠、日付、目的、相互確認に基づいて情報源の信頼性を評価します。",
      explanation:["信頼できる情報源は通常、著者または組織、公開日、情報収集の方法、検証可能な参考資料を明示します。","主張・意見・証拠を区別しましょう。特に重要または異例の主張については、独立した権威ある情報源と比較します。"],
      points:["著者または組織の身元と専門性を確認しましょう。","証拠と独立した情報源を使って主張を検証しましょう。"],
      examples:["その統計を引用する前に、研究者は報告書の方法を確認し、数値を別機関のデータと比較しました。"],
      mistakes:["多くのウェブサイトが同じ主張を繰り返しているというだけで、正しいと判断しないでください。すべてが同じ元情報に依存しているか確認しましょう。"],
      practices:[
        {q:"情報源の信頼性を評価するのに役立つ要素はどれですか？",options:["検証可能な方法と証拠","ページ上の色の数","タイトルの長さだけ","文脈のない共有回数"],answer:0},
        {q:"相互確認が重要なのはなぜですか？",options:["主張を独立した情報源と比較するため","すべての情報源が同じ文章をコピーしていると確認するため","証拠を読まないため","研究方法を置き換えるため"],answer:0},
        {q:"複数のウェブサイトが同じ主張を繰り返すとき、何をすべきですか？",options:["元の情報源を追跡し、その証拠を評価する","その主張は必ず正しいとみなす","公開日を無視する","最もカラフルなサイトを選ぶ"],answer:0}
      ]
    },
    "ms-a-register-and-genre":{
      topic:"語域と文体の調整",
      title:"目的と受け手に合わせて語域を調整する",
      summary:"コミュニケーションの目的・受け手・文体に応じて、語域・構成・正式さを選びます。",
      explanation:["報告書、正式な手紙、記事、個人的なメッセージは、それぞれ異なる目的と慣習を持ちます。書き手は語彙、情報の順序、語調を調整する必要があります。","正式な語域では正確さと礼儀が求められます。関係や状況が許せば、非公式な連絡はよりくだけたものにできます。正式さは、文章を曖昧または回りくどくすることではありません。"],
      points:["書く前に受け手と目的を特定しましょう。","一つの文書内で語域を一貫させましょう。"],
      examples:["管理者向けの報告書では、筆者は中立的で整理された言葉を使って、調査結果・証拠・提案を示します。"],
      mistakes:["適切な理由なく、正式な報告書にくだけた挨拶やチャット用の略語を混ぜないでください。"],
      practices:[
        {q:"語域を選ぶ際の重要な要素は何ですか？",options:["目的と受け手","紙の色","名前の文字数","キーボードの種類"],answer:0},
        {q:"正式な報告書の言葉遣いの特徴はどれですか？",options:["中立的で正確、かつ整理されている","チャット用略語が多い","目的がない","無作為な挨拶を使う"],answer:0},
        {q:"文書内で語域を一貫させるのはなぜですか？",options:["語調と読者の期待を保つため","すべての文を同じ長さにするため","証拠を削除できるようにするため","タイトルを変えるため"],answer:0}
      ]
    },
    "ms-a-argument-structure":{
      topic:"一貫した論証構成",
      title:"論点・理由・証拠を一貫して整理する",
      summary:"明確な立場、順序立てた理由、関連する証拠、適切な結論で論証を構成します。",
      explanation:["論旨の中心となる主張は、主要な立場を説明します。本文の各段落は一つの焦点を持ち、それを支える理由と関連する証拠や例を含めるとよいでしょう。","文章の目的に応じて、理由を適切さや強さの順に並べます。結論は論証をまとめ、議論されていない新しい主張を持ち込まないようにします。"],
      points:["すべての段落が中心的な主張に貢献していることを確認しましょう。","関連性があり評価可能な証拠で主張を支えましょう。"],
      examples:["その提案は廃棄物を減らせるため検討に値します。監査結果と費用見積もりは、その利点を測定できることを示しています。"],
      mistakes:["中心的な主張を支えない興味深い例を入れないでください。論証の一貫性が弱まります。"],
      practices:[
        {q:"論旨の中心となる主張の役割は何ですか？",options:["主要な立場を示す","すべての証拠を置き換える","句読点を列挙する","タイトルだけを繰り返す"],answer:0},
        {q:"本文の段落における主張を支えるべきものは何ですか？",options:["関連する理由と証拠","無関係な例","説明のない意見","タイトルの繰り返し"],answer:0},
        {q:"効果的な結論の特徴は何ですか？",options:["すでに論じた内容をまとめる","新しい主張を多数導入する","中心的な主張を無視する","最初の段落を完全にコピーする"],answer:0}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,ms:Object.freeze(ms)});
})();


/* Simplified Chinese permanent Lesson tranche 04 — nine Japanese translations. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const zh={...(current.zh||{})};
  Object.assign(zh,{
    "zh-b-weather-seasons":{
      topic:"天気・気温・季節",
      title:"天気、気温、季節について説明する",
      summary:"天気や季節に関する基本語彙と表現を学び、実際の状況で使う練習をします。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「晴天」「下雨」「刮风」など、天気を表す表現を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「晴天」は晴れた天気を表します。","「下雨」は雨が降ることを表します。","「刮风」は風が吹いていることを表します。","「凉快」は涼しくて快適な状態を表します。"],
      examples:["今日は暑く、午後には雨が降るかもしれません。（今天很热，下午可能下雨。）","「晴天」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「晴天」の意味はどれですか？",options:["雨","晴れた天気","風が強い","涼しくて快適"],answer:1},
        {q:"「下雨」の意味はどれですか？",options:["風が強い","涼しくて快適","雨が降る","晴れた天気"],answer:2},
        {q:"「刮风」の意味はどれですか？",options:["涼しくて快適","晴れた天気","雨が降る","風が強い"],answer:3},
        {q:"「凉快」の意味はどれですか？",options:["涼しくて快適","晴れた天気","雨が降る","風が強い"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","今日は暑く、午後には雨が降るかもしれません。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-directions-location":{
      topic:"方向と位置",
      title:"場所や左右・前後などの位置を説明する",
      summary:"方向や位置を表す基本語彙と表現を学び、実際の状況で使う練習をします。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「左边」「右边」「前面」など、位置や方向を表す語を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「左边」は左側を表します。","「右边」は右側を表します。","「前面」は前方を表します。","「对面」は向かい側を表します。"],
      examples:["銀行は学校の向かい側にあります。（银行在学校的对面。）","「左边」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「左边」の意味はどれですか？",options:["右側","左側","前方","向かい側"],answer:1},
        {q:"「右边」の意味はどれですか？",options:["前方","向かい側","右側","左側"],answer:2},
        {q:"「前面」の意味はどれですか？",options:["向かい側","左側","右側","前方"],answer:3},
        {q:"「对面」の意味はどれですか？",options:["向かい側","左側","右側","前方"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","銀行は学校の向かい側にあります。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-asking-help":{
      topic:"依頼と助けを求める表現",
      title:"丁寧に依頼し、助けに応じる",
      summary:"依頼や助けを求めるときに使う基本語彙と表現を学び、実際の状況で練習します。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「请」「帮忙」「可以」など、依頼や許可に関する表現を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「请」は「お願いします」や「どうぞ」を表します。","「帮忙」は手助けすることを表します。","「可以」は「できる」「してもよい」を表します。","「没关系」は「大丈夫です」「問題ありません」を表します。"],
      examples:["少し手伝ってもらえますか？（请你帮我一下，好吗？）","「请」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「请」の意味はどれですか？",options:["手伝う","お願いします・どうぞ","できる・してもよい","大丈夫です"],answer:1},
        {q:"「帮忙」の意味はどれですか？",options:["できる・してもよい","大丈夫です","手助けする","お願いします・どうぞ"],answer:2},
        {q:"「可以」の意味はどれですか？",options:["大丈夫です","お願いします・どうぞ","手助けする","できる・してもよい"],answer:3},
        {q:"「没关系」の意味はどれですか？",options:["大丈夫です","お願いします・どうぞ","手助けする","できる・してもよい"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","少し手伝ってもらえますか？","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-describing-people":{
      topic:"人物の描写",
      title:"外見や性格を表す形容詞を使う",
      summary:"人物の外見や性格を説明する基本語彙と表現を学び、実際の状況で使います。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「高」「矮」「友好」など、人物を説明する表現を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「高」は背が高いことを表します。","「矮」は背が低いことを表します。","「友好」は友好的であることを表します。","「认真」は真面目で、物事に熱心に取り組むことを表します。"],
      examples:["彼女は友好的で、とても真面目です。（她很友好，也很认真。）","「高」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「高」の意味はどれですか？",options:["背が低い","背が高い","友好的","真面目"],answer:1},
        {q:"「矮」の意味はどれですか？",options:["友好的","真面目","背が低い","背が高い"],answer:2},
        {q:"「友好」の意味はどれですか？",options:["真面目","背が高い","背が低い","友好的"],answer:3},
        {q:"「认真」の意味はどれですか？",options:["真面目","背が高い","背が低い","友好的"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","彼女は友好的で、とても真面目です。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-town-places":{
      topic:"町の中の場所",
      title:"町の施設や公共の場所を見分ける",
      summary:"町の中にある施設や公共の場所を表す基本語彙と表現を学びます。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「银行」「药店」「超市」「邮局」など、町の施設を表す語を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「银行」は銀行を表します。","「药店」は薬局を表します。","「超市」はスーパーマーケットを表します。","「邮局」は郵便局を表します。"],
      examples:["私は薬を買うために薬局へ行きます。（我去药店买药。）","「银行」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「银行」の意味はどれですか？",options:["薬局","銀行","スーパーマーケット","郵便局"],answer:1},
        {q:"「药店」の意味はどれですか？",options:["スーパーマーケット","郵便局","薬局","銀行"],answer:2},
        {q:"「超市」の意味はどれですか？",options:["郵便局","銀行","薬局","スーパーマーケット"],answer:3},
        {q:"「邮局」の意味はどれですか？",options:["郵便局","銀行","薬局","スーパーマーケット"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","私は薬を買うために薬局へ行きます。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-b-phone-messages":{
      topic:"電話とデジタルコミュニケーション",
      title:"電話やデジタル上の簡単な会話に対応する",
      summary:"電話やデジタルコミュニケーションで使う基本語彙と表現を学びます。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「电话」「消息」「号码」「回复」など、電話やメッセージに関する語を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「电话」は電話や電話をかけることを表します。","「消息」は知らせやメッセージを表します。","「号码」は番号を表します。","「回复」は返信することを表します。"],
      examples:["メッセージを送ってもよろしいですか？（可以给你发消息吗？）","「电话」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「电话」の意味はどれですか？",options:["メッセージ・知らせ","電話・電話をかける","番号","返信"],answer:1},
        {q:"「消息」の意味はどれですか？",options:["番号","返信","メッセージ・知らせ","電話・電話をかける"],answer:2},
        {q:"「号码」の意味はどれですか？",options:["返信","電話・電話をかける","メッセージ・知らせ","番号"],answer:3},
        {q:"「回复」の意味はどれですか？",options:["返信","電話・電話をかける","メッセージ・知らせ","番号"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","メッセージを送ってもよろしいですか？","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-i-measure-words":{
      topic:"量詞と数量表現",
      title:"よく使う量詞と数量表現を学ぶ",
      summary:"一般的な量詞と数字の組み合わせを学び、適切な量詞を選ぶ練習をします。",
      explanation:["中国語では名詞の前に量詞を使うことが多く、通常は数字や指示詞の後に置きます。","「个」は一般的な量詞です。「本」は本、「张」は紙や机など平らな物に使います。","量詞の前で「二」を表す場合は、通常「两」を使います。単独で数えるときは「二」がよく使われます。"],
      points:["「一个人」は一人、「两本书」は本二冊を表します。","「杯」はカップに入った飲み物、「条」は道・魚・ズボンなど細長い物に使えます。","「位」は人を丁寧に数える量詞です。"],
      examples:["机の上に本が二冊あります。（桌上有两本书。）","水を一杯ください。（请给我一杯水。）","あの道は長いです。（那条路很长。）"],
      mistakes:["すべての名詞の前に数字を直接置かず、適切な量詞を選びましょう。","日常的に「本二冊」を表すときは「两本书」が自然です。"],
      practices:[
        {q:"本を数えるときによく使う量詞はどれですか？",options:["本を数える量詞","平らな物を数える量詞","カップを数える量詞","細長い物を数える量詞"],answer:0},
        {q:"「本二冊」を意味する表現はどれですか？",options:["本二冊","ここでは不適切な量詞","本二杯","本二枚"],answer:0},
        {q:"水一杯に適した量詞はどれですか？",options:["杯","本","人を丁寧に数える位","細長い物を数える条"],answer:0},
        {q:"紙一枚によく使う量詞はどれですか？",options:["平らな物を数える张","本を数える本","動物などを数える只","カップを数える杯"],answer:0},
        {q:"人を丁寧に数える量詞はどれですか？",options:["人を丁寧に数える位","細長い物を数える条","本を数える本","カップを数える杯"],answer:0},
        {q:"「一人」を意味する表現はどれですか？",options:["一人","不適切な量詞を使った表現","不適切な量詞を使った表現","不適切な量詞を使った表現"],answer:0},
        {q:"量詞の前で「二」を表すときによく使う数字はどれですか？",options:["量詞の前に置く两","数えるときに使う二","十","いくつ・少し"],answer:0}
      ]
    },
    "zh-i-grammar-particles":{
      topic:"よく使う助詞：的・了・过・着",
      title:"的・了・过・着などの助詞を理解する",
      summary:"所有、完了、経験、継続状態、語気を表す助詞の働きを学びます。",
      explanation:["「的」は修飾語と名詞をつなぎ、所有を表すこともあります。","「了」は動作の完了や状況の変化を示すことがあります。具体的な意味は文脈によって決まります。","「过」は経験を表すことが多く、「着」は継続している状態を表すことが多いです。"],
      points:["「我的书」の「的」は所有を表します。","「我去过北京」は、北京へ行った経験があることを意味します。","「门开着」は、ドアが開いた状態のままであることを表します。"],
      examples:["これは私の携帯電話です。（这是我的手机。）","私は昨日映画を見ました。（我昨天看了电影。）","彼は中国へ行ったことがあります。（他去过中国。）"],
      mistakes:["「了」を英語の過去形と単純に同一視しないでください。状況の変化を示すこともあります。","「过」は経験を強調し、「了」は完了や変化を強調することが多く、機能が異なります。"],
      practices:[
        {q:"「我的书」で所有を表す助詞はどれですか？",options:["所有・連体修飾を表す助詞","完了・変化を表す助詞","経験を表す助詞","継続状態を表す助詞"],answer:0},
        {q:"「私は昨日映画を見ました」を表す文はどれですか？",options:["私は昨日映画を見ました。","昨日映画を見たことがありますか？","語順が誤っている文","語順が誤っている文"],answer:0},
        {q:"「我去过北京」で経験を表す助詞はどれですか？",options:["経験を表す过","所有を表す的","継続状態を表す着","疑問を表す吗"],answer:0},
        {q:"ドアが開いたままの状態を表す文はどれですか？",options:["ドアは開いています。","ドアが本を開けました。","不自然な表現","助詞の組み合わせが誤っている文"],answer:0},
        {q:"「我们走吧」で提案を表すことができる助詞はどれですか？",options:["提案を表す吧","所有を表す的","経験を表す过","継続状態を表す着"],answer:0},
        {q:"「あなたはどうですか？」を意味する文はどれですか？",options:["你呢？（あなたはどうですか？）","はい・いいえで答える疑問形","あなたのものですか？","文脈なしでは不自然な表現"],answer:0},
        {q:"走る様子を説明するために「得」を使っている文はどれですか？",options:["彼はとても速く走ります。","彼は速く走らなければなりません。","標準的な補語標識ではない表記","構造が誤っている文"],answer:0}
      ]
    },
    "zh-i-time-expressions":{
      topic:"時間表現の位置と頻度",
      title:"時間表現の位置と頻度を表す語を学ぶ",
      summary:"中国語の時間表現の位置、頻度副詞、「已经」と「还没」の使い方を学びます。",
      explanation:["時間表現は通常、主語の後、主要な動詞の前に置かれます。文頭に置くこともできます。","「每天」は毎日、「常常」はよく・しばしばを表します。","「已经」はすでに、「还没」はまだ〜していないことを表します。"],
      points:["「我明天去学校」では、「明天」は動詞「去」の前に置かれます。","「早上」「下午」「晚上」は具体的な時刻と一緒に使えます。","「还没」は動詞と一緒に使われ、現時点ではまだ起きていないことを表します。"],
      examples:["私は毎朝七時に起きます。（我每天早上七点起床。）","彼女はすでに家に帰りました。（她已经回家了。）","私はまだ夕食を食べていません。（我还没吃晚饭。）"],
      mistakes:["時間表現を常に動詞の後に置かないでください。中国語では動詞の前に置くことが多いです。","「已经」と「还没」は異なる時間の状態を表すため、自由に置き換えられません。"],
      practices:[
        {q:"「我明天去学校」で「明天」は通常どこに置かれますか？",options:["主要な動詞の前","学校の後","動詞と場所の間","文末だけ"],answer:0},
        {q:"「毎日」を意味する表現はどれですか？",options:["毎日","昨日","来年","たった今"],answer:0},
        {q:"「すでに」を意味する表現はどれですか？",options:["すでに","まだ〜していない","その後","以前"],answer:0},
        {q:"「まだ〜していない」を意味する表現はどれですか？",options:["まだ〜していない","すでに","毎日","すぐに"],answer:0},
        {q:"「私は毎朝七時に起きます」を意味する文はどれですか？",options:["私は毎朝七時に起きます。","語順が誤っている文","語順が誤っている文","疑問文であり、平叙文ではない"],answer:0},
        {q:"「午後」を意味する語はどれですか？",options:["午後","朝","夜","正午"],answer:0},
        {q:"「私はまだ夕食を食べていません」を意味する文はどれですか？",options:["私はまだ夕食を食べていません。","私はすでに夕食を食べました。","私は毎日夕食を食べます。","私は明日夕食を食べます。"],answer:0}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,zh:Object.freeze(zh)});
})();


/* Simplified Chinese permanent Lesson tranche 05 — nine Japanese translations. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const zh={...(current.zh||{})};
  Object.assign(zh,{
    "zh-i-comparisons":{
      topic:"比較表現",
      title:"比・更・最・一样を使って比較する",
      summary:"差・程度・最上級・同等を表す中国語の比較構文を学びます。",
      explanation:["「A 比 B + 形容詞」は、AがBより〜であることを表します。","「更」は比較の程度を強め、「最」は集団の中で最も高い程度を表します。","「跟…一样」は同じ程度を表し、「没有…那么」はそれほど〜ではないことを表します。"],
      points:["「我比他高」は、私は彼より背が高いという意味です。","「最」は「最も良い」「最も速い」のように形容詞の前に置きます。","「比较」は「比較的」「どちらかといえば」という意味にもなります。"],
      examples:["今日は昨日より寒いです。","これはクラスで最も面白い本です。","私の部屋はあなたの部屋と同じくらい広いです。"],
      mistakes:["「比」を使う文では、比較対象を形容詞の前に置きます。","AがBほど〜ではないと言うときは「A 没有 B 那么…」を使います。"],
      practices:[
        {q:"「AはBより〜である」を表す構文はどれですか？",options:["AはBより〜である","AはBと同じくらい〜である","AはBを持っていない","AはBにいる"],answer:0},
        {q:"「私は彼より背が高い」を意味する文はどれですか？",options:["私は彼より背が高い。","私は彼と同じくらい背が高い。","私は彼ほど背が高くない。","彼は私より背が高い。"],answer:0},
        {q:"最上級を表すことが多い語はどれですか？",options:["最も・いちばん","〜より・比較して","〜と・同じくらい","持っていない"],answer:0},
        {q:"「同じくらい大きい」を意味する表現はどれですか？",options:["同じ大きさ","もっと大きい","最も大きい","大きくない"],answer:0},
        {q:"「今日は昨日より寒い」を意味する文はどれですか？",options:["今日は昨日より寒い。","昨日は今日より寒い。","今日は昨日と同じくらい寒い。","今日は昨日ほど寒くない。"],answer:0},
        {q:"「AはBほど〜ではない」を表す構文はどれですか？",options:["AはBほど〜ではない","AはBより〜である","AはBと同じくらい〜である","Aは最も〜である"],answer:0},
        {q:"比較の程度を強め、「さらに〜」を表す語はどれですか？",options:["さらに・もっと","最も","〜と・同じくらい","同じ"],answer:0}
      ]
    },
    "zh-i-sentence-expansion":{
      topic:"対になった構文による文の展開",
      title:"対になった接続表現で文を広げる",
      summary:"理由・対比・条件・同時進行・順序を表す接続表現を使います。",
      explanation:["「因为…所以…」は理由と結果をつなぎます。","「虽然…但是…」は譲歩や対比を表します。","「如果…就…」は条件と結果を示し、「一边…一边…」は二つの動作が同時に行われることを表します。"],
      points:["「先…然后…」は順序を示します。","「不但…而且…」は情報をさらに付け加えます。","対になった構文の各部分は、互いに関連する情報を導きます。"],
      examples:["雨が降っているので、私たちは家にいます。","彼女は疲れていますが、それでも勉強を続けています。","彼は宿題をしながら音楽を聴いています。"],
      mistakes:["「虽然」は「但是」と組み合わせます。「所以」と組み合わせないでください。","「一边…一边…」は同時進行を表し、順番に起きる動作には使いません。"],
      practices:[
        {q:"理由と結果をつなぐ組み合わせはどれですか？",options:["なぜなら…だから…","〜だけれども…しかし…","〜しながら…同時に…","最初に…次に…"],answer:0},
        {q:"対比や譲歩を表す組み合わせはどれですか？",options:["〜だけれども…しかし…","なぜなら…だから…","もし…なら…","〜だけでなく…さらに…"],answer:0},
        {q:"条件と結果を表す組み合わせはどれですか？",options:["もし…なら…","〜だけれども…しかし…","最初に…次に…","同時に行う動作"],answer:0},
        {q:"二つの動作が同時に起こることを表す組み合わせはどれですか？",options:["〜しながら…同時に…","最初に…次に…","なぜなら…だから…","もし…なら…"],answer:0},
        {q:"「彼女は疲れていますが、それでも勉強を続けています」を表す文はどれですか？",options:["彼女は疲れていますが、それでも勉強を続けています。","彼女は疲れているので、勉強を続けています。","疲れていれば、勉強を続けます。","彼女は最初に疲れて、その後勉強します。"],answer:0},
        {q:"第二の、より強い点を追加する組み合わせはどれですか？",options:["〜だけでなく…さらに…","〜だけれども…しかし…","もし…なら…","なぜなら…だから…"],answer:0}
      ]
    },
    "zh-i-measure-objects":{
      topic:"物の種類に応じた量詞",
      title:"さまざまな物に合う量詞を選ぶ",
      summary:"本・平らな物・取っ手のある物などに使う量詞を学び、正しい組み合わせを練習します。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは、本を数える量詞、平らな物を数える量詞、取っ手のある物を数える量詞を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「本」は本を数える量詞です。","「张」は平らな物を数える量詞です。","「把」は取っ手のある物を数える量詞です。","「条」は細長く柔軟な物を数える量詞です。"],
      examples:["机の上に本が二冊と紙が三枚あります。","「本」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「本」の意味はどれですか？",options:["平らな物を数える量詞","本を数える量詞","取っ手のある物を数える量詞","細長く柔軟な物を数える量詞"],answer:1},
        {q:"「张」の意味はどれですか？",options:["取っ手のある物を数える量詞","細長く柔軟な物を数える量詞","平らな物を数える量詞","本を数える量詞"],answer:2},
        {q:"「把」の意味はどれですか？",options:["細長く柔軟な物を数える量詞","本を数える量詞","平らな物を数える量詞","取っ手のある物を数える量詞"],answer:3},
        {q:"「条」の意味はどれですか？",options:["細長く柔軟な物を数える量詞","本を数える量詞","平らな物を数える量詞","取っ手のある物を数える量詞"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","机の上に本が二冊と紙が三枚あります。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-i-direction-complements":{
      topic:"方向補語",
      title:"来・去・上・下・进・出を使って方向を表す",
      summary:"方向補語を使って、動作の方向や話し手との位置関係を表します。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「进来」「出去」「上来」など、方向を表す表現を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「进来」は中へ入ってくることを表します。","「出去」は外へ出ていくことを表します。","「上来」は上がってくることを表します。","「回去」は戻っていくことを表します。"],
      examples:["その本を中へ持ってきてください。（请把书拿进来。）","「进来」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「进来」の意味はどれですか？",options:["外へ出ていく","中へ入ってくる","上がってくる","戻っていく"],answer:1},
        {q:"「出去」の意味はどれですか？",options:["上がってくる","戻っていく","外へ出ていく","中へ入ってくる"],answer:2},
        {q:"「上来」の意味はどれですか？",options:["戻っていく","中へ入ってくる","外へ出ていく","上がってくる"],answer:3},
        {q:"「回去」の意味はどれですか？",options:["戻っていく","中へ入ってくる","外へ出ていく","上がってくる"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","その本を中へ持ってきてください。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-i-result-complements":{
      topic:"結果補語",
      title:"結果補語を使って完了や結果を表す",
      summary:"結果補語を使い、動作によって得られた結果や達成された状態を説明します。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「听懂」「看见」「做好」など、動作の結果を表す表現を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「听懂」は聞いて理解することを表します。","「看见」は見える、目にすることを表します。","「做好」はきちんと仕上げることを表します。","「找到」は見つけることを表します。"],
      examples:["私はようやく先生の話を理解しました。（我终于听懂了老师的话。）","「听懂」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「听懂」の意味はどれですか？",options:["見える・目にする","聞いて理解する","きちんと仕上げる","見つける"],answer:1},
        {q:"「看见」の意味はどれですか？",options:["きちんと仕上げる","見つける","見える・目にする","聞いて理解する"],answer:2},
        {q:"「做好」の意味はどれですか？",options:["見つける","聞いて理解する","見える・目にする","きちんと仕上げる"],answer:3},
        {q:"「找到」の意味はどれですか？",options:["見つける","聞いて理解する","見える・目にする","きちんと仕上げる"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","私はようやく先生の話を理解しました。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-i-experiences-guo":{
      topic:"过を使った経験表現",
      title:"过を使って経験を表す",
      summary:"「过」を使って、これまでに経験したことや行ったことを表します。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「去过」「吃过」「见过」など、経験を表す表現を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「去过」は行ったことがあることを表します。","「吃过」は食べたことがあることを表します。","「见过」は会ったことがある、見たことがあることを表します。","「学过」は学んだことがあることを表します。"],
      examples:["私は北京へ行ったことがありますが、上海へは行ったことがありません。（我去过北京，但是没去过上海。）","「去过」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「去过」の意味はどれですか？",options:["食べたことがある","行ったことがある","会ったことがある・見たことがある","学んだことがある"],answer:1},
        {q:"「吃过」の意味はどれですか？",options:["会ったことがある・見たことがある","学んだことがある","食べたことがある","行ったことがある"],answer:2},
        {q:"「见过」の意味はどれですか？",options:["学んだことがある","行ったことがある","食べたことがある","会ったことがある・見たことがある"],answer:3},
        {q:"「学过」の意味はどれですか？",options:["学んだことがある","行ったことがある","食べたことがある","会ったことがある・見たことがある"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","私は北京へ行ったことがありますが、上海へは行ったことがありません。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-i-sequencing-events":{
      topic:"出来事の順序と叙述",
      title:"先・然后・最后を使って出来事を順序立てる",
      summary:"出来事の順序を説明する表現を学び、筋道立てて話す練習をします。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「首先」「然后」「接着」「最后」など、順序を表す語を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「首先」は最初に・まずを表します。","「然后」はその後を表します。","「接着」は続いて・次にを表します。","「最后」は最後にを表します。"],
      examples:["私はまず宿題をして、その後運動をしに出かけます。（我先做作业，然后出去运动。）","「首先」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「首先」の意味はどれですか？",options:["その後","最初に・まず","続いて","最後に"],answer:1},
        {q:"「然后」の意味はどれですか？",options:["続いて","最後に","その後","最初に・まず"],answer:2},
        {q:"「接着」の意味はどれですか？",options:["最後に","最初に・まず","その後","続いて"],answer:3},
        {q:"「最后」の意味はどれですか？",options:["最後に","最初に・まず","その後","続いて"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","私はまず宿題をして、その後運動をしに出かけます。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-i-cause-effect":{
      topic:"原因と結果の表現",
      title:"因为・所以・因此を使って原因と結果を表す",
      summary:"原因と結果を表す中国語の接続表現を学び、文の関係を明確にします。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「因为」「所以」「因此」など、理由と結果を表す語を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「因为」は「なぜなら」「〜なので」を表します。","「所以」は「だから」「そのため」を表します。","「因此」は「したがって」を表します。","「原因」は理由や原因を表します。"],
      examples:["雨が降っているので、私たちは家にいます。（因为下雨，所以我们待在家里。）","「因为」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「因为」の意味はどれですか？",options:["だから・そのため","なぜなら・〜なので","したがって","理由・原因"],answer:1},
        {q:"「所以」の意味はどれですか？",options:["したがって","理由・原因","だから・そのため","なぜなら・〜なので"],answer:2},
        {q:"「因此」の意味はどれですか？",options:["理由・原因","なぜなら・〜なので","だから・そのため","したがって"],answer:3},
        {q:"「原因」の意味はどれですか？",options:["理由・原因","なぜなら・〜なので","だから・そのため","したがって"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","雨が降っているので、私たちは家にいます。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },
    "zh-i-degree-complements":{
      topic:"程度補語",
      title:"得を使って動作の程度や様子を説明する",
      summary:"動詞の後に「得」を使い、動作がどのように行われるかを説明します。",
      explanation:["中国語の語彙は、具体的な文脈の中で理解すると使い方が分かりやすくなります。","このレッスンでは「清楚」「认真」「很快」など、動作の様子を説明する表現を学びます。","例文を読むときは、自然な語の組み合わせと語順に注意しましょう。"],
      points:["「清楚」ははっきりと・明確にを表します。","「认真」は真剣に・注意深くを表します。","「很快」はとても速くを表します。","「很好」はとても上手に・とてもよくを表します。"],
      examples:["彼女はとても美しく歌います。（她唱得很漂亮。）","「清楚」はどのような状況で使いますか？","これらの語を使って、日常生活について話すことができます。"],
      mistakes:["単語だけを暗記せず、例文と一緒に覚えましょう。","文脈を無視しないでください。同じ語でも文によって使い方が異なる場合があります。"],
      practices:[
        {q:"「清楚」の意味はどれですか？",options:["真剣に","はっきりと・明確に","速く","とても上手に"],answer:1},
        {q:"「认真」の意味はどれですか？",options:["速く","とても上手に","真剣に・注意深く","はっきりと・明確に"],answer:2},
        {q:"「很快」の意味はどれですか？",options:["とても上手に","はっきりと・明確に","真剣に・注意深く","とても速く"],answer:3},
        {q:"「很好」の意味はどれですか？",options:["とても上手に・とてもよく","はっきりと・明確に","真剣に・注意深く","とても速く"],answer:0},
        {q:"このレッスンで学ぶ自然な表現はどれですか？",options:["この単語を知りません。","彼女はとても美しく歌います。","もう一度言ってください。","今日は何曜日ですか？"],answer:1},
        {q:"新しい語を学ぶとき、より効果的な方法はどれですか？",options:["文字の形だけを覚えて意味を見ない。","すべての語を同義語として扱う。","文や前後の文脈と合わせて練習する。","発音を練習する必要はない。"],answer:2}
      ]
    },

    "zh-i-ba-construction":{
      topic:"「把」構文",
      title:"「把」構文の語順と使用条件を理解する",
      summary:"「把」構文の基本的な語順と、目的語に働きかけて結果を生じさせる表現を学びます。",
      explanation:["「把」構文では、動作の対象を動詞の前に置き、その対象にどのような処置や変化を加えるかを示します。","基本的な語順は「主語＋把＋目的語＋動詞＋補足成分」です。動詞の後には、結果・方向・場所などの情報が続くことがよくあります。","「把」は単に動作を表す語ではありません。目的語をどう扱うか、またその動作がどのような結果をもたらすかに注目しましょう。"],
      points:["「把」は目的語を動作の対象として前に提示する構文標識です。","「关上」はドアや窓などを閉めることを表します。","「整理」は物や情報を整頓・整理することを表します。","「放好」は物を適切な場所にきちんと置くことを表します。"],
      examples:["ドアを閉めてください。","資料を机の上に置いてください。","まず文全体の意味を理解し、その後で「把」と動詞の働きを確認しましょう。"],
      mistakes:["「把」の後には、通常、処置の対象となる明確な目的語が必要です。","単に動作を述べるだけの文すべてに「把」を付けられるわけではありません。結果や対象への働きかけが自然かどうかを確認しましょう。"],
      practices:[
        {q:"「把」はこの構文でどのような働きをしますか？",options:["閉めるという動作を表す","目的語を動作の対象として提示する","整理するという動作を表す","物を適切に置くことを表す"],answer:1},
        {q:"「关上」の意味として最も適切なのはどれですか？",options:["整理する","適切な場所にしまう","閉める","対象を前に提示する"],answer:2},
        {q:"「整理」の意味として最も適切なのはどれですか？",options:["適切な場所にしまう","閉める","対象を前に提示する","整頓する"],answer:3},
        {q:"「放好」の意味として最も適切なのはどれですか？",options:["きちんと置く・しまう","対象を前に提示する","閉める","整頓する"],answer:0},
        {q:"この課で学ぶ「把」構文の例文はどれですか？",options:["この問題はさらに研究する必要があります。","ドアを閉めてください。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何に注意すべきですか？",options:["個々の漢字だけを見る","話し相手を無視する","文脈・語調・文の関係を確認する","すべての接続語を削除する"],answer:2}
      ]
    },
    "zh-i-passive-bei":{
      topic:"「被」を使う受身表現",
      title:"「被」構文で動作を受ける側を前面に出す",
      summary:"「被」構文の基本を学び、動作を受ける人や物に焦点を当てる表現を練習します。",
      explanation:["「被」構文では、動作を受ける人や物を主語の位置に置き、その後に「被」と動作主、動詞などを続けます。","この構文は、動作を受けた側やその結果を強調したいときに使われます。動作主は文脈から明らかな場合、省略されることもあります。","「受到」は影響や扱いを受けることを、「影响」は人や物に変化を及ぼすことを表します。文脈に応じて自然な形を選びましょう。"],
      points:["「被」は受身を表す構文標識です。","「受到」は影響・扱い・被害などを受けることを表します。","「影响」は人や物に影響を与える、または影響を受けることを表します。","「保护」は危険や損害から守ることを表します。"],
      examples:["私の自転車は雨に濡れてしまいました。","その決定は多くの人に影響を与えました。","受身文では、動作を受ける側と動作の結果に注目しましょう。"],
      mistakes:["「被」構文は、動作を受ける側を話題の中心にしたい場合に使います。すべての他動詞文を機械的に受身にする必要はありません。","「被」の後に続く動作や結果が文脈に合っているか確認し、能動文との意味の違いを意識しましょう。"],
      practices:[
        {q:"「被」はどのような働きをしますか？",options:["影響を受けることを表す動詞","受身を表す構文標識","影響を与えることを表す語","守ることを表す動詞"],answer:1},
        {q:"「受到」の意味として最も適切なのはどれですか？",options:["影響を与える","守る","受ける・被る","受身の構文標識"],answer:2},
        {q:"「影响」の意味として最も適切なのはどれですか？",options:["守る","受身の構文標識","受ける・被る","影響を与える・影響する"],answer:3},
        {q:"「保护」の意味として最も適切なのはどれですか？",options:["守る・保護する","受身の構文標識","受ける・被る","影響を与える"],answer:0},
        {q:"この課で学ぶ受身表現の例文はどれですか？",options:["この問題はさらに研究する必要があります。","私の自転車は雨に濡れてしまいました。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何に注意すべきですか？",options:["個々の漢字だけを見る","話し相手を無視する","文脈・語調・文の関係を確認する","すべての接続語を削除する"],answer:2}
      ]
    },
    "zh-i-conditionals":{
      topic:"条件と仮定",
      title:"「如果」「只要」「除非」で異なる条件を表す",
      summary:"条件や仮定を表す接続表現を学び、条件と結果の関係を明確に伝える練習をします。",
      explanation:["「如果」は仮定した条件を示し、その条件が成立した場合の結果を述べるときに使います。","「只要」は必要な条件が満たされれば結果が成り立つことを示し、「除非」は例外となる条件を示します。","条件を表す語の意味だけでなく、後半の結果との論理的な関係にも注意しましょう。"],
      points:["「如果」は「もし〜なら」という仮定条件を表します。","「只要」は「〜しさえすれば」「〜である限り」という必要十分に近い条件を表します。","「除非」は「〜でない限り」「〜の場合を除いて」という例外条件を表します。","「条件」はある結果が成り立つための条件を意味します。"],
      examples:["真剣に練習しさえすれば、少しずつ上達します。","時間があれば、明日一緒に復習しましょう。","条件を表す節と結果を表す節のつながりを確認しましょう。"],
      mistakes:["「只要」は条件が満たされれば結果につながることを示し、「除非」は例外条件を示します。両者を同じ意味として扱わないでください。","条件節と結果節の論理関係を確認し、文脈に合わない接続表現を選ばないようにしましょう。"],
      practices:[
        {q:"「如果」の意味として最も適切なのはどれですか？",options:["〜しさえすれば","もし〜なら","〜でない限り","条件"],answer:1},
        {q:"「只要」の意味として最も適切なのはどれですか？",options:["〜でない限り","条件","〜しさえすれば","もし〜なら"],answer:2},
        {q:"「除非」の意味として最も適切なのはどれですか？",options:["条件","もし〜なら","〜しさえすれば","〜でない限り"],answer:3},
        {q:"「条件」の意味として最も適切なのはどれですか？",options:["条件","もし〜なら","〜しさえすれば","〜でない限り"],answer:0},
        {q:"この課で学ぶ条件表現の例文はどれですか？",options:["この問題はさらに研究する必要があります。","真剣に練習しさえすれば、少しずつ上達します。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何に注意すべきですか？",options:["個々の漢字だけを見る","話し相手を無視する","文脈・語調・文の関係を確認する","すべての接続語を削除する"],answer:2}
      ]
    },
    "zh-i-concession-contrast":{
      topic:"譲歩と対比",
      title:"「虽然」「尽管」「不过」で譲歩と逆接を表す",
      summary:"譲歩や対比を示す表現を学び、予想と異なる結果や反対の内容を自然につなぐ練習をします。",
      explanation:["「虽然」と「尽管」は、ある事実を認めたうえで、それと異なる結果や主張を続けるときに使います。","「不过」は前の内容に制限や反対の情報を加える表現で、「仍然」は状況が変わらず続くことを示します。","譲歩を示す前半と、主な主張を示す後半の関係を読み取り、接続表現を使い分けましょう。"],
      points:["「虽然」は「〜だけれども」「〜とはいえ」という譲歩を表します。","「尽管」は「〜にもかかわらず」という譲歩を強調します。","「不过」は「しかし」「とはいえ」と、前の内容に対する制限や対比を示します。","「仍然」は「依然として」「それでもなお」という継続を表します。"],
      examples:["道のりは長かったけれども、私たちは最後まで歩いてたどり着きました。","雨が降っていた。それでも、試合は予定どおり行われました。","譲歩を示す部分と、話し手が最も伝えたい部分を区別しましょう。"],
      mistakes:["「虽然」と「尽管」は譲歩を導きますが、「不过」は後続する対比や制限を導きます。文中での位置と働きを確認しましょう。","「仍然」は継続を表す語であり、逆接の接続詞と常に置き換えられるわけではありません。"],
      practices:[
        {q:"「虽然」の意味として最も適切なのはどれですか？",options:["〜にもかかわらず","〜だけれども","しかし・とはいえ","依然として"],answer:1},
        {q:"「尽管」の意味として最も適切なのはどれですか？",options:["しかし・とはいえ","依然として","〜にもかかわらず","〜だけれども"],answer:2},
        {q:"「不过」の意味として最も適切なのはどれですか？",options:["依然として","〜だけれども","〜にもかかわらず","しかし・とはいえ"],answer:3},
        {q:"「仍然」の意味として最も適切なのはどれですか？",options:["依然として","〜だけれども","〜にもかかわらず","しかし・とはいえ"],answer:0},
        {q:"この課で学ぶ譲歩と対比の例文はどれですか？",options:["この問題はさらに研究する必要があります。","道のりは長かったけれども、私たちは最後まで歩いてたどり着きました。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何に注意すべきですか？",options:["個々の漢字だけを見る","話し相手を無視する","文脈・語調・文の関係を確認する","すべての接続語を削除する"],answer:2}
      ]
    },
    "zh-i-simultaneous-actions":{
      topic:"同時に行う動作",
      title:"「一边……一边……」で同時進行の活動を表す",
      summary:"二つの動作が同時に進むことを表す表現を学び、自然な文を作る練習をします。",
      explanation:["「一边……一边……」は、二つの動作を同時に行うことを表す基本的な構文です。","「同时」は同じ時点で起こることを示し、「一面」は同時進行のほか、複数の側面を示す文脈でも使われます。","同時に行われる動作の主体や、二つの動作の関係が自然かどうかを確認しましょう。"],
      points:["「一边」は「〜しながら」「〜する一方で」という同時進行を表します。","「同时」は「同時に」という時間的な一致を表します。","「一面」は「〜しながら」のほか、「一方では」という意味でも使われます。","「配合」は協力して調整する、または互いに合わせることを表します。"],
      examples:["彼女は音楽を聴きながら料理をします。","二つの作業を同時に進めるときは、順序と役割を確認しましょう。","二つの動作が本当に同時に行われているか、文脈から判断しましょう。"],
      mistakes:["「一边……一边……」は、通常、同じ主体が二つの動作を同時に行うことを表します。","「同时」は時間の一致を示す語なので、必ずしも「一边……一边……」と同じ文型になるわけではありません。"],
      practices:[
        {q:"「一边」の意味として最も適切なのはどれですか？",options:["同時に","〜しながら","一方では","協力して調整する"],answer:1},
        {q:"「同时」の意味として最も適切なのはどれですか？",options:["一方では","協力して調整する","同時に","〜しながら"],answer:2},
        {q:"「一面」の意味として最も適切なのはどれですか？",options:["協力して調整する","〜しながら","同時に","一方では・〜しながら"],answer:3},
        {q:"「配合」の意味として最も適切なのはどれですか？",options:["協力して調整する","〜しながら","同時に","一方では"],answer:0},
        {q:"この課で学ぶ同時進行の例文はどれですか？",options:["この問題はさらに研究する必要があります。","彼女は音楽を聴きながら料理をします。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何に注意すべきですか？",options:["個々の漢字だけを見る","話し相手を無視する","文脈・語調・文の関係を確認する","すべての接続語を削除する"],answer:2}
      ]
    },
    "zh-i-comparison-degree":{
      topic:"比較の程度と差",
      title:"「比」「更」「最」「没有那么」で程度を比較する",
      summary:"比較表現を使って、二つの物事の程度や差、同じ点を説明する練習をします。",
      explanation:["「比」は二つの対象を比較するときに使い、比較の基準と差を示します。","「更」は程度がさらに高いことを、「最」は比較の範囲で最も高い程度を示します。「一样」は二つの対象が同じであることを表します。","比較文では、何と何を比べているのか、また程度の差をどのように表しているのかを確認しましょう。"],
      points:["「比较」は比較すること、また文脈によって「比較的」を意味します。","「更」は「さらに」「いっそう」という程度の増加を表します。","「最」は比較対象の中で最も高い程度を表します。","「一样」は「同じ」「同様である」という意味です。"],
      examples:["今日は昨日より少し暖かいです。","この道はあの道よりも短いです。","比較するときは、基準となる対象と比較される対象を明確にしましょう。"],
      mistakes:["「更」は程度の上昇を示し、「最」は比較範囲の中で最高であることを示します。両者を混同しないでください。","比較の基準を省略すると意味が曖昧になることがあります。何と比べているかを文脈で確認しましょう。"],
      practices:[
        {q:"「比较」の意味として最も適切なのはどれですか？",options:["さらに","比較する・比較的","最も","同じ"],answer:1},
        {q:"「更」の意味として最も適切なのはどれですか？",options:["最も","同じ","さらに・いっそう","比較する・比較的"],answer:2},
        {q:"「最」の意味として最も適切なのはどれですか？",options:["同じ","比較する・比較的","さらに・いっそう","最も"],answer:3},
        {q:"「一样」の意味として最も適切なのはどれですか？",options:["同じ","比較する・比較的","さらに・いっそう","最も"],answer:0},
        {q:"この課で学ぶ比較表現の例文はどれですか？",options:["この問題はさらに研究する必要があります。","今日は昨日より少し暖かいです。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何に注意すべきですか？",options:["個々の漢字だけを見る","話し相手を無視する","文脈・語調・文の関係を確認する","すべての接続語を削除する"],answer:2}
      ]
    },
    "zh-i-duration-frequency":{
      topic:"継続時間と頻度",
      title:"動作の継続時間と発生頻度を表す",
      summary:"動作がどのくらい続くか、どのくらいの頻度で起こるかを説明する表現を学びます。",
      explanation:["「经常」は頻繁に行うこと、「偶尔」は時々行うことを表し、動作の頻度を示します。","「一直」はある状態や動作が途切れず続くことを表します。「半小时」は三十分という時間の長さです。","頻度を表す語と継続時間を表す語を区別し、文の中で自然な位置に置きましょう。"],
      points:["「经常」は「よく」「頻繁に」という意味です。","「偶尔」は「時々」「たまに」という意味です。","「一直」は「ずっと」「途切れずに」という継続を表します。","「半小时」は「三十分」「半時間」を意味します。"],
      examples:["私は毎日三十分練習します。","彼は時々図書館で勉強します。","頻度と継続時間のどちらを説明しているのかを意識しましょう。"],
      mistakes:["「经常」と「偶尔」は頻度を示しますが、「一直」は動作や状態の継続を示します。","「半小时」は時間の長さであり、頻度ではありません。毎日・週に一度などの表現と区別しましょう。"],
      practices:[
        {q:"「经常」の意味として最も適切なのはどれですか？",options:["時々・たまに","よく・頻繁に","ずっと・途切れずに","三十分"],answer:1},
        {q:"「偶尔」の意味として最も適切なのはどれですか？",options:["ずっと・途切れずに","三十分","時々・たまに","よく・頻繁に"],answer:2},
        {q:"「一直」の意味として最も適切なのはどれですか？",options:["三十分","よく・頻繁に","時々・たまに","ずっと・途切れずに"],answer:3},
        {q:"「半小时」の意味として最も適切なのはどれですか？",options:["三十分・半時間","よく・頻繁に","時々・たまに","ずっと・途切れずに"],answer:0},
        {q:"この課で学ぶ継続時間の例文はどれですか？",options:["この問題はさらに研究する必要があります。","私は毎日三十分練習します。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何に注意すべきですか？",options:["個々の漢字だけを見る","話し相手を無視する","文脈・語調・文の関係を確認する","すべての接続語を削除する"],answer:2}
      ]
    },
    "zh-i-modal-particles":{
      topic:"語気助詞と語調",
      title:"「吧」「呢」「啊」などの語気助詞を使い分ける",
      summary:"文末などに置かれる語気助詞の働きを学び、話し手の意図や語調を読み取る練習をします。",
      explanation:["中国語の語気助詞は、文の種類や話し手の態度を示し、提案・確認・感嘆などのニュアンスを加えます。","「吧」は提案や語調の和らげに、「呢」は質問や話題の継続に、「啊」は感嘆や語調の強調・緩和に使われます。","語気助詞の意味は文脈やイントネーションによって変わることがあります。単語だけでなく、文全体の意図を考えましょう。"],
      points:["「吧」は提案や、断定を和らげる語気を表します。","「呢」は質問や、継続中の話題を示す語気を表します。","「啊」は感嘆や、語調を和らげる・強める働きをします。","「语气」は話し手の態度や文の調子・ニュアンスを意味します。"],
      examples:["それでは、今出発しましょう。","あなたはどう思いますか。","語気助詞は、文脈やイントネーションと合わせて理解しましょう。"],
      mistakes:["「吧」「呢」「啊」は同じ意味ではありません。文の種類や話し手の意図に応じて使い分けましょう。","語気助詞を取り除くと、提案・質問・感嘆などのニュアンスが変わる場合があります。"],
      practices:[
        {q:"「吧」はどのような働きをすることが多いですか？",options:["質問や話題の継続を示す","提案や語調の和らげを示す","感嘆を表す","話し手の態度全般を表す"],answer:1},
        {q:"「呢」はどのような働きをすることが多いですか？",options:["感嘆を表す","話し手の態度全般を表す","質問や話題の継続を示す","提案や語調の和らげを示す"],answer:2},
        {q:"「啊」はどのような働きをすることが多いですか？",options:["話し手の態度全般を表す","提案や語調の和らげを示す","質問や話題の継続を示す","感嘆や語調の強調・緩和を示す"],answer:3},
        {q:"「语气」の意味として最も適切なのはどれですか？",options:["話し手の態度・語調","提案や語調の和らげ","質問や話題の継続","感嘆"],answer:0},
        {q:"この課で学ぶ語気助詞の例文はどれですか？",options:["この問題はさらに研究する必要があります。","それでは、今出発しましょう。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何に注意すべきですか？",options:["個々の漢字だけを見る","話し相手を無視する","文脈・語調・文の関係を確認する","すべての接続語を削除する"],answer:2}
      ]
    },
    "zh-i-topic-comment":{
      topic:"話題と説明の構造",
      title:"話題を先に提示し、その内容を説明する文の構成を理解する",
      summary:"話題を先に示してから説明を加える中国語の文構造を学び、自然な情報の並べ方を練習します。",
      explanation:["中国語では、文の初めに話題を提示し、その後で話題について説明する構成がよく使われます。","「至于」は別の話題へ移るときに、「关于」はあるテーマについて述べるときに使われます。「方面」は物事の側面や分野を示します。","話題として提示された名詞句と、その後の説明がどのようにつながっているかを確認しましょう。"],
      points:["「至于」は「〜について言えば」「さて〜は」という話題転換を表します。","「关于」は「〜に関して」「〜について」というテーマを示します。","「方面」は「側面」「分野」「点」を意味します。","「至于说」は「〜という点について言えば」という話題提示に使われます。"],
      examples:["この本は、私はもう読み終えました。","その計画については、後ほど詳しく説明します。","話題として先に示された内容と、その後の説明の関係を確認しましょう。"],
      mistakes:["話題として先に提示された語句が、必ずしも文の主語と同じ役割を持つとは限りません。","「关于」はテーマを示す表現であり、「至于」は話題を切り替える働きもあります。文脈に応じて使い分けましょう。"],
      practices:[
        {q:"「至于」の意味として最も適切なのはどれですか？",options:["〜に関して","〜について言えば","側面・分野","〜という点について言えば"],answer:1},
        {q:"「关于」の意味として最も適切なのはどれですか？",options:["側面・分野","〜という点について言えば","〜に関して","〜について言えば"],answer:2},
        {q:"「方面」の意味として最も適切なのはどれですか？",options:["〜という点について言えば","〜について言えば","〜に関して","側面・分野"],answer:3},
        {q:"「至于说」の意味として最も適切なのはどれですか？",options:["〜という点について言えば","〜について言えば","〜に関して","側面・分野"],answer:0},
        {q:"この課で学ぶ話題・説明構造の例文はどれですか？",options:["この問題はさらに研究する必要があります。","この本は、私はもう読み終えました。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何に注意すべきですか？",options:["個々の漢字だけを見る","話し相手を無視する","文脈・語調・文の関係を確認する","すべての接続語を削除する"],answer:2}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,zh:Object.freeze(zh)});
})();


/* Simplified Chinese permanent Lesson tranche 06 — nine Japanese translations. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const zh={...(current.zh||{})};
  Object.assign(zh,{
    "zh-i-ba-construction":{
      topic:"把構文",title:"把構文の語順と使用条件を理解する",summary:"把構文の基本表現を学び、実際の文脈で正確に使う練習をします。",
      explanation:["把構文を使うときは、意味・文の構造・伝えたい目的を合わせて考えましょう。","主な表現には、処置を表す標識「把」、「关上」（閉める）、「整理」（整理する）などがあります。","例文を比較し、それぞれの表現が文脈に合っていて自然かどうかを判断しましょう。"],
      points:["「把」は処置構文を作る標識です。","「关上」は閉めることを表します。","「整理」は整理する、整頓することを表します。","「放好」は適切な場所にきちんと置くことを表します。"],
      examples:["ドアを閉めてください。","正式または複雑な場面では、正確な表現を選ぶことが重要です。","重要な語の役割を分析する前に、文全体の意味を理解しましょう。"],
      mistakes:["文脈を離れて表現を解釈したり、似た意味の語を自由に置き換えたりしないでください。","正式な文章と日常会話では語体が異なる場合があります。受け手と目的を考えましょう。"],
      practices:[
        {q:"「把」の意味はどれですか？",options:["閉める","処置構文を作る標識","整理する","きちんと置く"],answer:1},
        {q:"「关上」の意味はどれですか？",options:["整理する","きちんと置く","閉める","処置構文を作る標識"],answer:2},
        {q:"「整理」の意味はどれですか？",options:["きちんと置く","処置構文を作る標識","閉める","整理する"],answer:3},
        {q:"「放好」の意味はどれですか？",options:["きちんと置く","処置構文を作る標識","閉める","整理する"],answer:0},
        {q:"このレッスンの焦点を最もよく表す文はどれですか？",options:["この問題はさらに検討する必要があります。","ドアを閉めてください。","明日話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何を考慮すべきですか？",options:["個々の漢字だけを見る。","受け手を無視する。","文脈・語体・文の関係を考える。","すべての接続表現を削除する。"],answer:2}
      ]
    },
    "zh-i-passive-bei":{
      topic:"被構文",title:"動作を受ける対象を前面に出す被構文を使う",summary:"被を使う受動構文の基本表現を学び、実際の文脈で正確に使う練習をします。",
      explanation:["被構文を使うときは、意味・文の構造・伝えたい目的を合わせて考えましょう。","主な表現には、受動を示す標識「被」、「受到」（受ける・被る）、「影响」（影響する）などがあります。","例文を比較し、それぞれの表現が文脈に合っていて自然かどうかを判断しましょう。"],
      points:["「被」は受動を示す標識です。","「受到」は受ける、被ることを表します。","「影响」は影響することを表します。","「保护」は守る、保護することを表します。"],
      examples:["私の自転車は雨で濡れました。","正式または複雑な場面では、正確な表現を選ぶことが重要です。","重要な語の役割を分析する前に、文全体の意味を理解しましょう。"],
      mistakes:["文脈を離れて表現を解釈したり、似た意味の語を自由に置き換えたりしないでください。","正式な文章と日常会話では語体が異なる場合があります。受け手と目的を考えましょう。"],
      practices:[
        {q:"「被」の意味はどれですか？",options:["受ける・被る","受動を示す標識","影響する","保護する"],answer:1},
        {q:"「受到」の意味はどれですか？",options:["影響する","保護する","受ける・被る","受動を示す標識"],answer:2},
        {q:"「影响」の意味はどれですか？",options:["保護する","受動を示す標識","受ける・被る","影響する"],answer:3},
        {q:"「保护」の意味はどれですか？",options:["保護する","受動を示す標識","受ける・被る","影響する"],answer:0},
        {q:"このレッスンの焦点を最もよく表す文はどれですか？",options:["この問題はさらに検討する必要があります。","私の自転車は雨で濡れました。","明日話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何を考慮すべきですか？",options:["個々の漢字だけを見る。","受け手を無視する。","文脈・語体・文の関係を考える。","すべての接続表現を削除する。"],answer:2}
      ]
    },
    "zh-i-conditionals":{
      topic:"条件と仮定",title:"如果・只要・除非で条件を表す",summary:"条件や仮定を表す表現を学び、文脈に合った使い分けを練習します。",
      explanation:["条件や仮定を表すときは、意味・文の構造・伝えたい目的を合わせて考えましょう。","主な表現には「如果」（もし〜なら）、「只要」（〜でさえあれば）、「除非」（〜でない限り）があります。","例文を比較し、それぞれの表現が文脈に合っていて自然かどうかを判断しましょう。"],
      points:["「如果」は「もし〜なら」を表します。","「只要」は「〜でさえあれば」を表します。","「除非」は「〜でない限り」を表します。","「条件」は条件を表します。"],
      examples:["注意深く練習しさえすれば、少しずつ上達します。","正式または複雑な場面では、正確な表現を選ぶことが重要です。","重要な語の役割を分析する前に、文全体の意味を理解しましょう。"],
      mistakes:["文脈を離れて表現を解釈したり、似た意味の語を自由に置き換えたりしないでください。","正式な文章と日常会話では語体が異なる場合があります。受け手と目的を考えましょう。"],
      practices:[
        {q:"「如果」の意味はどれですか？",options:["〜でさえあれば","もし〜なら","〜でない限り","条件"],answer:1},
        {q:"「只要」の意味はどれですか？",options:["〜でない限り","条件","〜でさえあれば","もし〜なら"],answer:2},
        {q:"「除非」の意味はどれですか？",options:["条件","もし〜なら","〜でさえあれば","〜でない限り"],answer:3},
        {q:"「条件」の意味はどれですか？",options:["条件","もし〜なら","〜でさえあれば","〜でない限り"],answer:0},
        {q:"このレッスンの焦点を最もよく表す文はどれですか？",options:["この問題はさらに検討する必要があります。","注意深く練習しさえすれば、少しずつ上達します。","明日話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何を考慮すべきですか？",options:["個々の漢字だけを見る。","受け手を無視する。","文脈・語体・文の関係を考える。","すべての接続表現を削除する。"],answer:2}
      ]
    },
    "zh-i-concession-contrast":{
      topic:"譲歩と対比",title:"譲歩や対比を表現する",summary:"譲歩と対比を表す表現を学び、意味に合った使い分けを練習します。",
      explanation:["譲歩や対比を表すときは、意味・文の構造・伝えたい目的を合わせて考えましょう。","主な表現には「虽然」（〜だけれども）、「尽管」（たとえ〜でも）、「不过」「仍然」などがあります。","例文を比較し、それぞれの表現が文脈に合っていて自然かどうかを判断しましょう。"],
      points:["「虽然」は「〜だけれども」を表します。","「尽管」は「たとえ〜でも」を表します。","「不过」は「しかし」「それでも」を表します。","「仍然」は「依然として」「それでもなお」を表します。"],
      examples:["道のりは長かったけれども、私たちはそれでも目的地に着きました。","正式または複雑な場面では、正確な表現を選ぶことが重要です。","重要な語の役割を分析する前に、文全体の意味を理解しましょう。"],
      mistakes:["文脈を離れて表現を解釈したり、似た意味の語を自由に置き換えたりしないでください。","正式な文章と日常会話では語体が異なる場合があります。受け手と目的を考えましょう。"],
      practices:[
        {q:"「虽然」の意味はどれですか？",options:["たとえ〜でも","〜だけれども","しかし・それでも","依然として・それでもなお"],answer:1},
        {q:"「尽管」の意味はどれですか？",options:["しかし・それでも","依然として・それでもなお","たとえ〜でも","〜だけれども"],answer:2},
        {q:"「不过」の意味はどれですか？",options:["依然として・それでもなお","〜だけれども","たとえ〜でも","しかし・それでも"],answer:3},
        {q:"「仍然」の意味はどれですか？",options:["依然として・それでもなお","〜だけれども","たとえ〜でも","しかし・それでも"],answer:0},
        {q:"このレッスンの焦点を最もよく表す文はどれですか？",options:["この問題はさらに検討する必要があります。","道のりは長かったけれども、私たちはそれでも目的地に着きました。","明日話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何を考慮すべきですか？",options:["個々の漢字だけを見る。","受け手を無視する。","文脈・語体・文の関係を考える。","すべての接続表現を削除する。"],answer:2}
      ]
    },
    "zh-i-simultaneous-actions":{
      topic:"同時に行う動作",title:"二つの動作が同時に起こることを説明する",summary:"同時進行を表す表現を学び、文脈に合った使い方を練習します。",
      explanation:["同時に行う動作を表すときは、意味・文の構造・伝えたい目的を合わせて考えましょう。","主な表現には「一边」（〜しながら）、「同时」（同時に）、「一面」（一方で）、「配合」（協力する）があります。","例文を比較し、それぞれの表現が文脈に合っていて自然かどうかを判断しましょう。"],
      points:["「一边」は「〜しながら」「同時に」を表します。","「同时」は「同時に」を表します。","「一面」は「〜しながら」「一方では」を表します。","「配合」は協調する、協力することを表します。"],
      examples:["彼女は料理をしながら音楽を聴きます。","正式または複雑な場面では、正確な表現を選ぶことが重要です。","重要な語の役割を分析する前に、文全体の意味を理解しましょう。"],
      mistakes:["文脈を離れて表現を解釈したり、似た意味の語を自由に置き換えたりしないでください。","正式な文章と日常会話では語体が異なる場合があります。受け手と目的を考えましょう。"],
      practices:[
        {q:"「一边」の意味はどれですか？",options:["同時に","〜しながら・同時に","〜しながら・一方では","協調する・協力する"],answer:1},
        {q:"「同时」の意味はどれですか？",options:["〜しながら・一方では","協調する・協力する","同時に","〜しながら・同時に"],answer:2},
        {q:"「一面」の意味はどれですか？",options:["協調する・協力する","〜しながら・同時に","同時に","〜しながら・一方では"],answer:3},
        {q:"「配合」の意味はどれですか？",options:["協調する・協力する","〜しながら・同時に","同時に","〜しながら・一方では"],answer:0},
        {q:"このレッスンの焦点を最もよく表す文はどれですか？",options:["この問題はさらに検討する必要があります。","彼女は料理をしながら音楽を聴きます。","明日話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何を考慮すべきですか？",options:["個々の漢字だけを見る。","受け手を無視する。","文脈・語体・文の関係を考える。","すべての接続表現を削除する。"],answer:2}
      ]
    },
    "zh-i-comparison-degree":{
      topic:"程度と差の比較",title:"程度や違いを比較する",summary:"程度や差を比較する表現を学び、文脈に合った使い方を練習します。",
      explanation:["程度や差を比較するときは、意味・文の構造・伝えたい目的を合わせて考えましょう。","主な表現には「比较」（比較的・比べる）、「更」（さらに）、「最」（最も）、「一样」（同じ）があります。","例文を比較し、それぞれの表現が文脈に合っていて自然かどうかを判断しましょう。"],
      points:["「比较」は比較する、または比較的を表します。","「更」はさらに・もっとを表します。","「最」は最もを表します。","「一样」は同じであることを表します。"],
      examples:["今日は昨日より少し暖かいです。","正式または複雑な場面では、正確な表現を選ぶことが重要です。","重要な語の役割を分析する前に、文全体の意味を理解しましょう。"],
      mistakes:["文脈を離れて表現を解釈したり、似た意味の語を自由に置き換えたりしないでください。","正式な文章と日常会話では語体が異なる場合があります。受け手と目的を考えましょう。"],
      practices:[
        {q:"「比较」の意味はどれですか？",options:["さらに","比較する・比較的","最も","同じ"],answer:1},
        {q:"「更」の意味はどれですか？",options:["最も","同じ","さらに・もっと","比較する・比較的"],answer:2},
        {q:"「最」の意味はどれですか？",options:["同じ","比較する・比較的","さらに・もっと","最も"],answer:3},
        {q:"「一样」の意味はどれですか？",options:["同じ","比較する・比較的","さらに・もっと","最も"],answer:0},
        {q:"このレッスンの焦点を最もよく表す文はどれですか？",options:["この問題はさらに検討する必要があります。","今日は昨日より少し暖かいです。","明日話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何を考慮すべきですか？",options:["個々の漢字だけを見る。","受け手を無視する。","文脈・語体・文の関係を考える。","すべての接続表現を削除する。"],answer:2}
      ]
    },
    "zh-i-duration-frequency":{
      topic:"継続時間と頻度",title:"動作の継続時間と頻度を表す",summary:"継続時間や頻度を表す表現を学び、正確な使い分けを練習します。",
      explanation:["継続時間や頻度を表すときは、意味・文の構造・伝えたい目的を合わせて考えましょう。","主な表現には「经常」（よく）、「偶尔」（時々）、「一直」（ずっと）、「半小时」（30分）があります。","例文を比較し、それぞれの表現が文脈に合っていて自然かどうかを判断しましょう。"],
      points:["「经常」はよく・しばしばを表します。","「偶尔」は時々を表します。","「一直」はずっと・継続してを表します。","「半小时」は30分を表します。"],
      examples:["私は毎日30分練習します。","正式または複雑な場面では、正確な表現を選ぶことが重要です。","重要な語の役割を分析する前に、文全体の意味を理解しましょう。"],
      mistakes:["文脈を離れて表現を解釈したり、似た意味の語を自由に置き換えたりしないでください。","正式な文章と日常会話では語体が異なる場合があります。受け手と目的を考えましょう。"],
      practices:[
        {q:"「经常」の意味はどれですか？",options:["時々","よく・しばしば","ずっと・継続して","30分"],answer:1},
        {q:"「偶尔」の意味はどれですか？",options:["ずっと・継続して","30分","時々","よく・しばしば"],answer:2},
        {q:"「一直」の意味はどれですか？",options:["30分","よく・しばしば","時々","ずっと・継続して"],answer:3},
        {q:"「半小时」の意味はどれですか？",options:["30分","よく・しばしば","時々","ずっと・継続して"],answer:0},
        {q:"このレッスンの焦点を最もよく表す文はどれですか？",options:["この問題はさらに検討する必要があります。","私は毎日30分練習します。","明日話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何を考慮すべきですか？",options:["個々の漢字だけを見る。","受け手を無視する。","文脈・語体・文の関係を考える。","すべての接続表現を削除する。"],answer:2}
      ]
    },
    "zh-i-modal-particles":{
      topic:"語気助詞：吧・呢・啊",title:"吧・呢・啊の一般的な使い方を理解する",summary:"提案・質問・話題の継続・感嘆などを表す語気助詞を学びます。",
      explanation:["語気助詞を使うときは、意味・文の構造・伝えたい目的を合わせて考えましょう。","主な表現には、提案や柔らかい語調を表す「吧」、質問や話題の継続を表す「呢」、感嘆や柔らかい語調を表す「啊」があります。","例文を比較し、それぞれの表現が文脈に合っていて自然かどうかを判断しましょう。"],
      points:["「吧」は提案や柔らかい語調を表します。","「呢」は質問や話題の継続を表します。","「啊」は感嘆や柔らかい語調を表します。","「语气」は語調や話し手の気持ちを表します。"],
      examples:["さあ、出発しましょう。","正式または複雑な場面では、正確な表現を選ぶことが重要です。","重要な語の役割を分析する前に、文全体の意味を理解しましょう。"],
      mistakes:["文脈を離れて表現を解釈したり、似た意味の語を自由に置き換えたりしないでください。","正式な文章と日常会話では語体が異なる場合があります。受け手と目的を考えましょう。"],
      practices:[
        {q:"「吧」の意味はどれですか？",options:["質問や話題の継続を表す助詞","提案や柔らかい語調を表す助詞","感嘆や柔らかい語調を表す助詞","語調・気分"],answer:1},
        {q:"「呢」の意味はどれですか？",options:["感嘆や柔らかい語調を表す助詞","語調・気分","質問や話題の継続を表す助詞","提案や柔らかい語調を表す助詞"],answer:2},
        {q:"「啊」の意味はどれですか？",options:["語調・気分","提案や柔らかい語調を表す助詞","質問や話題の継続を表す助詞","感嘆や柔らかい語調を表す助詞"],answer:3},
        {q:"「语气」の意味はどれですか？",options:["語調・気分","提案や柔らかい語調を表す助詞","質問や話題の継続を表す助詞","感嘆や柔らかい語調を表す助詞"],answer:0},
        {q:"このレッスンの焦点を最もよく表す文はどれですか？",options:["この問題はさらに検討する必要があります。","さあ、出発しましょう。","明日話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何を考慮すべきですか？",options:["個々の漢字だけを見る。","受け手を無視する。","文脈・語体・文の関係を考える。","すべての接続表現を削除する。"],answer:2}
      ]
    },
    "zh-i-topic-comment":{
      topic:"話題と説明の構造",title:"話題を先に示し、その後に説明する文を組み立てる",summary:"話題・コメント構造の表現を学び、文の情報を整理する練習をします。",
      explanation:["話題・コメント構造を使うときは、意味・文の構造・伝えたい目的を合わせて考えましょう。","主な表現には「至于」（〜について言えば）、「关于」（〜に関して）、「方面」（側面・分野）などがあります。","例文を比較し、それぞれの表現が文脈に合っていて自然かどうかを判断しましょう。"],
      points:["「至于」は「〜について言えば」を表します。","「关于」は「〜に関して」を表します。","「方面」は側面や分野を表します。","「至于说」は「〜に関する限りでは」を表します。"],
      examples:["この本については、私はもう読み終えました。","正式または複雑な場面では、正確な表現を選ぶことが重要です。","重要な語の役割を分析する前に、文全体の意味を理解しましょう。"],
      mistakes:["文脈を離れて表現を解釈したり、似た意味の語を自由に置き換えたりしないでください。","正式な文章と日常会話では語体が異なる場合があります。受け手と目的を考えましょう。"],
      practices:[
        {q:"「至于」の意味はどれですか？",options:["〜に関して","〜について言えば","側面・分野","〜に関する限りでは"],answer:1},
        {q:"「关于」の意味はどれですか？",options:["側面・分野","〜に関する限りでは","〜に関して","〜について言えば"],answer:2},
        {q:"「方面」の意味はどれですか？",options:["〜に関する限りでは","〜について言えば","〜に関して","側面・分野"],answer:3},
        {q:"「至于说」の意味はどれですか？",options:["〜に関する限りでは","〜について言えば","〜に関して","側面・分野"],answer:0},
        {q:"このレッスンの焦点を最もよく表す文はどれですか？",options:["この問題はさらに検討する必要があります。","この本については、私はもう読み終えました。","明日話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"複雑な表現を分析するとき、何を考慮すべきですか？",options:["個々の漢字だけを見る。","受け手を無視する。","文脈・語体・文の関係を考える。","すべての接続表現を削除する。"],answer:2}
      ]
    },

    "zh-i-aspect-contrast":{
      topic:"アスペクトの使い分け",
      title:"「了」「着」「过」で動作や状態のアスペクトを表す",
      summary:"中国語のアスペクト標識を学び、動作の完了・継続・経験を区別する練習をします。",
      explanation:["中国語では、動詞に付く標識や文脈によって、動作の完了・進行中の状態・過去の経験などを表します。","「了」は文脈に応じて完了や状況の変化を示し、「着」は状態の継続を表します。「过」は過去に経験したことを示します。","これらの標識は単純な時制の語尾ではありません。文全体の意味と話し手の視点を合わせて理解しましょう。"],
      points:["「了」は動作の完了や状況の変化を示すことがあります。","「着」はある状態が続いていることを表します。","「过」は過去に経験したことがあるという意味を表します。","アスペクトは動作をどのような段階・視点から捉えるかを示します。"],
      examples:["彼はドアを開けたままにしています。","私はその映画を見たことがあります。","文脈に応じて、完了・継続・経験のどれを表すかを判断しましょう。"],
      mistakes:["「了」を英語の過去形と常に同じものとして扱わないでください。文末の「了」は状況の変化を示す場合もあります。","「着」と「过」は意味が異なります。継続している状態と、過去に経験したことを区別しましょう。"],
      practices:[
        {q:"「了」はどのような意味を表すことがありますか？",options:["状態の継続だけ","動作の完了や状況の変化","過去の経験だけ","頻度"],answer:1},
        {q:"「着」の主な働きはどれですか？",options:["過去の経験を示す","動作の回数を示す","状態の継続を示す","状況の変化だけを示す"],answer:2},
        {q:"「过」の主な働きはどれですか？",options:["状態の継続","現在進行だけ","動作の命令","過去の経験"],answer:3},
        {q:"アスペクトとは何を示しますか？",options:["動作をどの段階・視点から捉えるか","動作の主語だけ","単語の発音だけ","文の長さ"],answer:0},
        {q:"この課で学ぶ経験表現の例はどれですか？",options:["私は今家にいます。","私はその映画を見たことがあります。","彼は毎日走ります。","明日出発します。"],answer:1},
        {q:"アスペクト標識を判断するとき、何を確認すべきですか？",options:["漢字の画数だけ","文の長さ","文脈と話し手の視点","句読点だけ"],answer:2}
      ]
    },
    "zh-i-complement-potential":{
      topic:"可能補語",
      title:"可能補語で動作を実行できるかどうかを表す",
      summary:"可能補語の形を学び、動作の結果や実現可能性を表す練習をします。",
      explanation:["可能補語は、ある動作を行って結果に到達できるか、または実現できるかを示します。","一般に、動詞と結果補語・方向補語の間に「得」または「不」を置き、可能か不可能かを表します。","可能補語は単なる能力だけでなく、状況や条件によって実行できるかどうかを表すこともあります。"],
      points:["「看得懂」は見て理解できることを表します。","「听不清」 は聞いてもはっきり分からないことを表します。","「做得到」は実行できる・達成できることを表します。","可能補語は、動作の結果や方向が実現可能かどうかを示します。"],
      examples:["この説明は読めば理解できます。","周囲が騒がしくて、先生の声がよく聞こえません。","「得」と「不」の位置によって、可能と不可能の意味が変わります。"],
      mistakes:["可能補語の「得／不」は、動詞と補語の間に置きます。語順を確認しましょう。","可能補語と「会」「能」「可以」などの助動詞は、使い方や強調する意味が異なる場合があります。"],
      practices:[
        {q:"「看得懂」の意味として最も適切なのはどれですか？",options:["聞いても分からない","見て理解できる","実行できない","聞こえる"],answer:1},
        {q:"「听不清」の意味として最も適切なのはどれですか？",options:["見て理解できる","実行できる","聞いてもはっきり分からない","読むことができる"],answer:2},
        {q:"「做得到」の意味として最も適切なのはどれですか？",options:["聞いても分からない","読むことができない","聞こえる","実行できる・達成できる"],answer:3},
        {q:"可能補語は主に何を示しますか？",options:["動作の結果や方向が実現可能かどうか","動作の過去時制だけ","話し手の名前","名詞の複数形"],answer:0},
        {q:"この課で学ぶ可能補語の例はどれですか？",options:["彼は昨日来ました。","この説明は読めば理解できます。","私は毎日勉強します。","明日は雨でしょう。"],answer:1},
        {q:"可能補語の語順で注意すべき点はどれですか？",options:["補語を必ず文頭に置く","「得／不」を主語の前に置く","「得／不」を動詞と補語の間に置く","動詞を省略する"],answer:2}
      ]
    },
    "zh-i-verbs-object-patterns":{
      topic:"動詞と目的語の組み合わせ",
      title:"動詞と目的語の自然な組み合わせを理解する",
      summary:"中国語の動詞と目的語の結びつきを学び、語の組み合わせと文型を自然に使う練習をします。",
      explanation:["中国語では、動詞によって一緒に使われやすい目的語や補語の形が異なります。","例えば、ある動詞は特定の名詞と自然に結びつき、別の動詞に置き換えると不自然になることがあります。","動詞だけを暗記するのではなく、よく使われる目的語や文全体の形と合わせて覚えましょう。"],
      points:["「做作业」は宿題をするという自然な動詞・目的語の組み合わせです。","「提出建议」は提案を提出する・提案するという表現です。","「取得进步」は進歩を遂げるという表現です。","動詞と目的語の組み合わせは、語彙の意味だけでなく慣用的な使い方にも左右されます。"],
      examples:["彼女は毎晩宿題をします。","チームは大きな進歩を遂げました。","新しい動詞を覚えるときは、自然な目的語や例文も一緒に確認しましょう。"],
      mistakes:["母語の語順や直訳に引きずられて、不自然な動詞と目的語の組み合わせを作らないようにしましょう。","似た意味の動詞でも、結びつく目的語や使える文型が同じとは限りません。"],
      practices:[
        {q:"「做作业」の意味として最も適切なのはどれですか？",options:["進歩を遂げる","宿題をする","提案を提出する","会議を開く"],answer:1},
        {q:"「取得进步」の意味として最も適切なのはどれですか？",options:["宿題をする","提案を提出する","進歩を遂げる","会議を開く"],answer:2},
        {q:"「提出建议」の意味として最も適切なのはどれですか？",options:["進歩を遂げる","宿題をする","会議を開く","提案を出す"],answer:3},
        {q:"動詞と目的語を学ぶとき、何が重要ですか？",options:["自然な語の組み合わせと文型を一緒に覚える","動詞だけを覚える","すべての動詞を同じ目的語と使う","文脈を無視する"],answer:0},
        {q:"この課で学ぶ自然な組み合わせの例はどれですか？",options:["彼女は毎晩宿題をします。","彼女は毎晩宿題を開きます。","彼女は毎晩宿題を歩きます。","彼女は毎晩宿題を泳ぎます。"],answer:1},
        {q:"似た意味の動詞を使うとき、何を確認すべきですか？",options:["文字数だけ","発音の長さだけ","目的語や文型との自然な結びつき","句読点だけ"],answer:2}
      ]
    },
    "zh-a-complex-sentences":{
      topic:"複文の構造",
      title:"複文の節と論理関係を読み解く",
      summary:"複数の節から成る文の構造を学び、節どうしの論理関係を正確に理解する練習をします。",
      explanation:["複文は二つ以上の節を組み合わせ、原因・条件・譲歩・目的などの関係を表します。","接続表現は節どうしの関係を明確にしますが、接続語が省略されても文脈から関係を読み取れる場合があります。","長い文を読むときは、まず節の境界を見つけ、各節の主語・述語と論理的なつながりを確認しましょう。"],
      points:["複文は複数の節を組み合わせて、より複雑な情報を伝えます。","接続語は節どうしの論理関係を示します。","各節の主語・述語と文全体の論理関係を確認しましょう。"],
      examples:["雨が降っていたので、私たちは予定を変更しました。","時間があれば、資料を読んでから意見をまとめてください。","長い文は節ごとに分けて、関係を確認しましょう。"],
      mistakes:["文中の接続語だけを見て判断せず、各節の意味と文脈も確認しましょう。","一つの文に複数の節がある場合、主語が同じとは限りません。節ごとに主語と述語を確認しましょう。"],
      practices:[
        {q:"「把」を使って物の扱い方を示している文はどれですか？",options:["ドアを閉めてください。","ドアはここにあります。","私はドアを見ました。","ドアは大きいです。"],answer:0},
        {q:"「被」構文の「被」は主にどのような働きをしますか？",options:["受身を表す","所有を表す","はい・いいえで答える疑問文を作る","比較を表す"],answer:0},
        {q:"「〜して初めて…できる」という必要条件を表す文型はどれですか？",options:["只有……才……","无论……都……","既然……就……","虽然……但是……"],answer:0},
        {q:"条件がどうであっても結果が変わらないことを表す文型はどれですか？",options:["无论……都……","只有……才……","因为……所以……","不但……而且……"],answer:0},
        {q:"「私の携帯電話は弟に持っていかれた」という意味の文はどれですか？",options:["私の携帯電話は弟に持っていかれました。","私は弟を連れ去りました。","弟は携帯電話を見ました。","携帯電話は弟のそばにあります。"],answer:0},
        {q:"既に分かっている事実を理由として結論を導く文型はどれですか？",options:["既然……就……","一边……一边……","先……然后……","越……越……"],answer:0},
        {q:"自然で正しい「把」構文はどれですか？",options:["私は宿題を書き終えました。","私はとても嬉しいです。","私は学生です。","私は昨日です。"],answer:0}
      ]
    },
    "zh-a-connectors":{
      topic:"接続表現と談話のつながり",
      title:"接続表現で文と段落の論理を明確にする",
      summary:"接続表現の種類と働きを学び、文や段落を論理的につなぐ練習をします。",
      explanation:["接続表現は、文・節・段落の間にある論理関係を読者に示します。","追加・対比・原因・結果・例示・まとめなど、伝えたい関係に応じて適切な表現を選びます。","接続語を多用すればよいわけではありません。関係が明確な場合は省略し、必要な場所で正確に使いましょう。"],
      points:["「此外」は情報の追加を示し、「然而」は対比を示します。","「因此」は結果を示し、「例如」は具体例を導きます。","接続表現は単語だけでなく、文や段落の論理関係を明確にします。"],
      examples:["この方法は時間を節約します。さらに、作業の正確さも高めます。","資料が不足していました。そのため、結論は保留されました。","接続表現は、前後の文の関係に合わせて選びましょう。"],
      mistakes:["「因此」は結果を示し、「然而」は対比を示します。論理関係の異なる接続語を置き換えないでください。","一つの段落に接続語を詰め込みすぎると、文章が不自然になります。必要な関係だけを明確に示しましょう。"],
      practices:[
        {q:"結果や結論を導く接続表現はどれですか？",options:["因此（したがって）","然而（しかし）","此外（さらに）","反而（かえって）"],answer:0},
        {q:"「しかしながら」を意味する接続表現はどれですか？",options:["然而","因此","总之","于是"],answer:0},
        {q:"情報を追加し、「そのほか」を意味する表現はどれですか？",options:["此外","反而","因此","尽管"],answer:0},
        {q:"議論をまとめ、「要するに」を意味する語はどれですか？",options:["总之","于是","然而","尤其"],answer:0},
        {q:"予想と反対の結果を示す接続表現はどれですか？",options:["反而","此外","因此","总之"],answer:0},
        {q:"「然而」を自然に使っている文はどれですか？",options:["天気はとても寒かった。しかし、彼はそれでも出かけました。","天気はとても寒かった。したがって、彼はそれでも出かけました。","天気はとても寒かった。要するに、彼はそれでも出かけました。","天気はとても寒かった。そのほか、彼はそれでも出かけました。"],answer:0},
        {q:"ある状況の後に続いて起こる行動を導き、「そこで・それで」に近い語はどれですか？",options:["于是","尽管","然而","尤其"],answer:0}
      ]
    },
    "zh-a-idioms-proverbs":{
      topic:"慣用句とことわざ",
      title:"慣用句とことわざの意味を文脈から理解する",
      summary:"慣用句やことわざの比喩的な意味を学び、適切な場面で使う練習をします。",
      explanation:["慣用句やことわざは、個々の文字の意味を足し合わせただけでは全体の意味を理解できないことがあります。","表現の由来や文化的背景が意味に影響する場合もあるため、実際の用例と一緒に学ぶことが大切です。","使用する場面や相手に合っているかを確認し、意味を理解したうえで自然に使いましょう。"],
      points:["慣用句は、定着した比喩的・慣習的な意味を持つ表現です。","ことわざは、経験や教訓を短い言葉で伝える定型表現です。","表現の意味だけでなく、由来・使用場面・語調も確認しましょう。"],
      examples:["失敗から学ぶことは、将来の成功につながることがあります。","このことわざは、努力を続ける大切さを伝えています。","慣用句を使うときは、話題や相手に合うかを考えましょう。"],
      mistakes:["慣用句を文字どおりに解釈すると、本来の比喩的な意味を誤解することがあります。","すべてのことわざが日常会話や正式な文章のどちらにも適するわけではありません。語調と場面を確認しましょう。"],
      practices:[
        {q:"余計なことを加えて、かえって台無しにすることを表す成語はどれですか？",options:["画蛇添足","亡羊补牢","一举两得","入乡随俗"],answer:0},
        {q:"問題が起きた後、すぐに補って修正することを表す成語はどれですか？",options:["亡羊补牢","画蛇添足","一举两得","守株待兔"],answer:0},
        {q:"一つの行動で二つの成果を得ることを表す成語はどれですか？",options:["一举两得","入乡随俗","画蛇添足","亡羊补牢"],answer:0},
        {q:"努力と成果の関係を強調することわざはどれですか？",options:["一分耕耘，一分收获","画蛇添足","一举两得","入乡随俗"],answer:0},
        {q:"成語とことわざの主な違いとして最も適切なのはどれですか？",options:["成語は定着した慣用表現で、ことわざは民間の知恵や教訓を伝える表現です。","両者は完全に同じです。","成語はすべて現代の俗語です。","ことわざは必ず四文字です。"],answer:0},
        {q:"その土地の習慣に従うことを勧める表現はどれですか？",options:["入乡随俗","亡羊补牢","画蛇添足","一举两得"],answer:0},
        {q:"良い設計に不要な機能を加える状況に最も合う表現はどれですか？",options:["画蛇添足","一分耕耘，一分收获","入乡随俗","亡羊补牢"],answer:0}
      ]
    },
    "zh-a-nuanced-vocabulary":{
      topic:"類義語と意味の細かな違い",
      title:"類義語の語調と使い方の違いを理解する",
      summary:"「才」「就」「终于」「总算」などを比較し、文脈・語調・語の組み合わせによる違いを学びます。",
      explanation:["「才」は時間が遅いこと、数量が少ないこと、または条件がようやく満たされたことを表す場合があります。「就」は早さや素早い展開を表すことがよくあります。","「终于」は過程や待ち時間の後に結果へ到達したことを強調し、「总算」は安堵の気持ちを伴うことがあります。","「了解」は事実や状況を把握していること、「理解」は意味・理由・考えを分かっていることに重点があります。"],
      points:["「发现」は既に存在していたものを見つけること、「发明」は新しいものや方法を作り出すことを意味します。","「适合」は人や状況に合うことを表す動詞として使われ、「合适」は適切であることを表す形容詞としてよく使われます。","「甚至」は程度や意外な例を強調し、「尤其」は特定の対象を際立たせます。"],
      examples:["長い間待って、ようやく知らせを受け取りました。","この本は初心者に適しています。","私は状況を把握しており、あなたの心配も理解しています。"],
      mistakes:["「发现」と「发明」を混同しないでください。前者は発見、後者は新しいものを創造することです。","「总算」には、単なる中立的な「ついに」だけでなく、ほっとした気持ちが含まれることがあります。"],
      practices:[
        {q:"予想より遅れて起きたことを表す場合によく使う語はどれですか？",options:["才","就","最","更"],answer:0},
        {q:"長い過程を経て、ようやく結果に到達したことを強調する語はどれですか？",options:["终于","马上","尤其","可能"],answer:0},
        {q:"事実を把握している、状況に詳しいという意味に近い語はどれですか？",options:["了解","理解","发明","发现"],answer:0},
        {q:"設備など、新しいものを作り出すことを表す動詞はどれですか？",options:["发明","发现","了解","适合"],answer:0},
        {q:"「この本は初心者に適しています」を表す文はどれですか？",options:["这本书适合初学者","这本书发现初学者","这本书发明初学者","这本书终于初学者"],answer:0},
        {q:"特定の人や物が特に際立っていることを強調する語はどれですか？",options:["尤其","甚至","才","总算"],answer:0},
        {q:"極端な例や意外な事柄を導き、「〜さえ」を意味する語はどれですか？",options:["甚至","尤其","了解","合适"],answer:0}
      ]
    },
    "zh-a-natural-expression-literature":{
      topic:"日常表現と古典文学",
      title:"日常の定型表現と古典詩・古典語句を理解する",
      summary:"丁寧な応答表現や唐詩、古典の名句を学び、文脈に応じた自然な使い方を理解します。",
      explanation:["日常の定型表現は、謝罪への返答や相手の努力をねぎらう場面など、人間関係や状況に応じて使い分けます。","古典詩や名句を理解するには、作品の作者・時代背景・表現の比喩的な意味を合わせて確認することが大切です。","文学的な表現を読むときは、文字どおりの意味だけでなく、文脈や文化的背景も考えましょう。"],
      points:["「没关系」は謝罪に対して「大丈夫です」と返す自然な表現です。","「辛苦了」は相手の努力や苦労をねぎらう表現です。","古典詩や名句は、作者・作品名・語句の意味と背景を合わせて学びましょう。"],
      examples:["謝罪を受けたときは、「没关系（大丈夫です）」と返すことができます。","「辛苦了」は仕事や努力を終えた人へのねぎらいに使われます。","「静夜思」の冒頭では、月明かりが霜にたとえられています。"],
      mistakes:["文学的な表現を常に文字どおりに解釈しないでください。比喩や象徴の可能性を考えましょう。","文学作品の表現が、そのまま日常会話で自然に使えるとは限りません。"],
      practices:[
        {q:"謝罪に対して自然に返答する表現はどれですか？",options:["没关系（大丈夫です・気にしないでください）","不客气（どういたしまして）","辛苦了（お疲れさまです）","再见（さようなら）"],answer:0},
        {q:"相手の努力や苦労をねぎらう表現はどれですか？",options:["辛苦了（お疲れさまです）","没关系（大丈夫です）","请问（お尋ねします）","晚安（おやすみなさい）"],answer:0},
        {q:"「床前明月光，疑是地上霜」という一節を含む詩はどれですか？",options:["静夜思（静夜思）","春晓（春暁）","登鹳雀楼（鹳雀楼に登る）","悯农（農民を思う）"],answer:0},
        {q:"唐代の詩「静夜思」の作者は誰ですか？",options:["李白（李白）","杜甫（杜甫）","白居易（白居易）","王维（王維）"],answer:0},
        {q:"「静夜思」の冒頭二句では、何と何が比較されていますか？",options:["月の光と霜","雨と雪","川と山","花と鳥"],answer:0},
        {q:"『荀子・勧学』に由来し、小さな積み重ねの大切さを説く言葉はどれですか？",options:["不积跬步，无以至千里（小さな一歩を積み重ねなければ、千里の道には至れない）","画蛇添足（蛇に足を描き加える）","入乡随俗（郷に入っては郷に従う）","一举两得（一つの行動で二つの成果を得る）"],answer:0}
      ]
    },
    "zh-a-register-formal-informal":{
      topic:"フォーマル・インフォーマルな文体",
      title:"相手と場面に応じて文体を使い分ける",
      summary:"正式な表現とくだけた表現の違いを学び、相手や目的に合った言葉を選ぶ練習をします。",
      explanation:["中国語の表現は、相手との関係・場面・目的によって、正式さや親しみやすさが変わります。","正式な文章では、より明確で整った語彙や文型が使われる一方、日常会話では短く自然な表現が好まれることがあります。","文体を選ぶときは、単語だけでなく文全体の語調や相手への配慮も考えましょう。"],
      points:["正式な文体は、報告書・申請書・公式な連絡などでよく使われます。","くだけた文体は、友人や家族との日常会話などで使われます。","同じ意味でも、文体によって自然な語彙や表現が異なることがあります。","相手・目的・媒体に合わせて文体を一貫させましょう。"],
      examples:["正式な連絡では、用件を明確で丁寧な表現で伝えます。","友人との会話では、短く親しみやすい言い方を使うことがあります。","文章を書く前に、誰に何を伝えるのかを確認しましょう。"],
      mistakes:["くだけた表現を正式な申請書や業務文書にそのまま使わないようにしましょう。","一つの文章の中で、理由なく正式な文体とくだけた文体を混在させないようにしましょう。"],
      practices:[
        {q:"正式な文体がよく使われる場面はどれですか？",options:["親しい友人との雑談","報告書や公式な連絡","家族との気軽な会話","友人への短いメッセージ"],answer:1},
        {q:"くだけた文体が自然な場面はどれですか？",options:["公式な申請書","契約に関する通知","友人との日常会話","正式な研究報告"],answer:2},
        {q:"文体を選ぶとき、最も重要なのはどれですか？",options:["最も長い語を選ぶ","すべての文を同じ長さにする","難しい語を必ず使う","相手・目的・媒体に合わせる"],answer:3},
        {q:"一つの文章で避けるべきことはどれですか？",options:["理由のない文体の混在","一貫した語調","相手への配慮","明確な用件"],answer:0},
        {q:"正式な連絡で大切なことはどれですか？",options:["曖昧な表現を増やす","用件を明確で丁寧に伝える","略語だけを使う","文体を頻繁に変える"],answer:1},
        {q:"文章を書く前に確認するとよいことはどれですか？",options:["文字の画数だけ","文章の行数だけ","誰に何を伝えるのか","使う句読点の数だけ"],answer:2}
      ]
    },

    "zh-a-polite-requests":{
      topic:"丁寧な依頼と配慮ある表現",
      title:"「能否」「是否方便」「麻烦您」で依頼を丁寧に伝える",
      summary:"相手への配慮を示す依頼表現を学び、場面に応じて丁寧さを調整する練習をします。",
      explanation:["依頼をするときは、相手との関係や場面に合わせて、直接的な言い方を和らげることができます。","「能否」は可能かどうかを尋ね、「是否方便」は相手に都合がよいかを確認します。「麻烦您」は相手に手間をかけることへの配慮を示します。","丁寧さは単語だけで決まりません。語順、語調、依頼の内容、相手との関係を合わせて考えましょう。"],
      points:["「能否」は「〜していただけますか」「〜できるかどうか」を表します。","「是否方便」は「ご都合はいかがでしょうか」「差し支えないでしょうか」という配慮を示します。","「麻烦您」は「お手数ですが」「恐れ入りますが」に近い依頼表現です。","「敬请」は書き言葉で使われる、改まった依頼・お願いの表現です。"],
      examples:["明日ご返信いただくことは可能でしょうか。","お手数ですが、資料をご確認ください。","依頼の内容と相手との関係に合わせて、適切な丁寧さを選びましょう。"],
      mistakes:["丁寧な表現を重ねすぎると、文章が不自然に長くなることがあります。必要な配慮を簡潔に示しましょう。","「敬请」は改まった書き言葉で使われるため、親しい友人との会話には通常適しません。"],
      practices:[
        {q:"「能否」の意味として最も適切なのはどれですか？",options:["ご都合はいかがでしょうか","〜していただけますか・可能でしょうか","お手数ですが","謹んでお願い申し上げます"],answer:1},
        {q:"「是否方便」の意味として最も適切なのはどれですか？",options:["お手数ですが","謹んでお願い申し上げます","ご都合はいかがでしょうか","〜していただけますか"],answer:2},
        {q:"「麻烦您」の意味として最も適切なのはどれですか？",options:["謹んでお願い申し上げます","ご都合はいかがでしょうか","〜していただけますか","お手数ですが"],answer:3},
        {q:"「敬请」の特徴として最も適切なのはどれですか？",options:["改まった依頼を示す書き言葉","親しい友人だけに使う俗語","過去の経験を表す語","条件を示す接続詞"],answer:0},
        {q:"この課で学ぶ丁寧な依頼の例文はどれですか？",options:["この問題はさらに研究する必要があります。","明日ご返信いただくことは可能でしょうか。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"依頼表現を選ぶとき、何を考慮すべきですか？",options:["文字の画数だけ","文の長さだけ","場面・相手・依頼内容","発音だけ"],answer:2}
      ]
    },
    "zh-a-hedging-certainty":{
      topic:"推量と確実性の度合い",
      title:"「似乎」「可能」「必然」「未必」で確実性を表す",
      summary:"推測や確信の強さを表す語を学び、根拠に応じた慎重な言い方を練習します。",
      explanation:["話し手は、情報の確かさに応じて、断定・推測・可能性などを使い分けます。","「似乎」は見たところ・どうやらという印象を、「可能」は可能性を、「必然」は避けられない結果を示します。「未必」は必ずしもそうとは限らないことを表します。","主張の強さは、根拠の確かさと釣り合うようにしましょう。推測を事実のように断定しないことが重要です。"],
      points:["「似乎」は「〜のようだ」「どうやら」と推測や印象を示します。","「可能」は「おそらく」「〜の可能性がある」を表します。","「必然」は「必然的に」「避けられずに」を意味します。","「未必」は「必ずしも〜とは限らない」を意味します。"],
      examples:["現在の資料を見る限り、この結論は妥当なようです。","この方法が必ず成功するとは限りません。","確実性の度合いに応じて、断定を避ける表現を選びましょう。"],
      mistakes:["「可能」は可能性を示しますが、「必然」は避けられない結果を示します。確実性の強さを混同しないでください。","「未必」は単純な否定ではなく、必ずしもそうとは限らないという意味です。"],
      practices:[
        {q:"「似乎」の意味として最も適切なのはどれですか？",options:["必然的に","〜のようだ・どうやら","避けられない","必ずしも〜とは限らない"],answer:1},
        {q:"「可能」の意味として最も適切なのはどれですか？",options:["避けられない","必ずしも〜とは限らない","可能性がある","〜のようだ"],answer:2},
        {q:"「必然」の意味として最も適切なのはどれですか？",options:["必ずしも〜とは限らない","〜のようだ","可能性がある","必然的に・避けられずに"],answer:3},
        {q:"「未必」の意味として最も適切なのはどれですか？",options:["必ずしも〜とは限らない","〜のようだ","可能性がある","必然的に"],answer:0},
        {q:"この課で学ぶ慎重な推測の例文はどれですか？",options:["この問題はさらに研究する必要があります。","現在の資料を見る限り、この結論は妥当なようです。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"主張の確実性を表すとき、何が重要ですか？",options:["常に断定する","最も強い表現を選ぶ","根拠の確かさと主張の強さを釣り合わせる","文脈を無視する"],answer:2}
      ]
    },
    "zh-a-argument-structure":{
      topic:"論点と論証の構成",
      title:"主張・理由・証拠・結論を整理する",
      summary:"論証を構成する要素を学び、根拠を示しながら筋道立てて主張を伝える練習をします。",
      explanation:["説得力のある文章では、何を主張するのかを明確にし、その主張を支える理由や証拠を示します。","理由は主張を支持する考え方であり、証拠はその理由や主張を裏付ける資料・事実です。","結論では、示した理由と証拠を踏まえて、主張をまとめます。論理の飛躍がないかを確認しましょう。"],
      points:["「论点」は議論の中心となる主張・論点を意味します。","「理由」は主張を支える根拠や説明を意味します。","「证据」は主張を裏付ける証拠・資料を意味します。","「结论」は論証を踏まえて導かれる結論を意味します。"],
      examples:["説得力のある論証には、明確な理由が必要です。","主張を述べた後に、関連する証拠を示しましょう。","結論が示した証拠から自然に導かれるか確認しましょう。"],
      mistakes:["意見を述べただけでは、十分な論証にならない場合があります。理由や証拠を示しましょう。","結論で、本文で扱っていない新しい主張を突然加えないようにしましょう。"],
      practices:[
        {q:"「论点」の意味として最も適切なのはどれですか？",options:["理由","主張・論点","証拠","結論"],answer:1},
        {q:"「理由」の意味として最も適切なのはどれですか？",options:["証拠","結論","理由","主張・論点"],answer:2},
        {q:"「证据」の意味として最も適切なのはどれですか？",options:["結論","主張・論点","理由","証拠"],answer:3},
        {q:"「结论」の意味として最も適切なのはどれですか？",options:["結論","主張・論点","理由","証拠"],answer:0},
        {q:"この課で学ぶ論証の例文はどれですか？",options:["この問題はさらに研究する必要があります。","説得力のある論証には、明確な理由が必要です。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"結論をまとめるときに確認すべきことはどれですか？",options:["新しい主張を突然加える","証拠を無視する","示した理由と証拠から自然に導かれるか","主張を曖昧にする"],answer:2}
      ]
    },
    "zh-a-evidence-sources":{
      topic:"証拠と情報源",
      title:"証拠の関連性・信頼性・十分性を評価する",
      summary:"情報源や証拠を評価する語彙を学び、主張を支える資料を慎重に扱う練習をします。",
      explanation:["情報を使うときは、その情報がどこから来たのか、信頼できるのか、主張と関係があるのかを確認します。","情報源の種類や公開時期、作成者、根拠の示し方などは、信頼性を判断する手掛かりになります。","引用するときは、元の情報の意味を変えず、出典を明確に示しましょう。"],
      points:["「来源」は情報や資料の出所・情報源を意味します。","「可靠」は信頼できる、確かなという意味です。","「相关」は関連がある、関係しているという意味です。","「引用」は他の資料や発言を引用することを意味します。"],
      examples:["資料を引用するときは、出典と公開日を示しましょう。","情報源が信頼できるか、主張に関連しているかを確認しましょう。","証拠の強さが主張を十分に支えているかを検討しましょう。"],
      mistakes:["有名な情報源であっても、すべての情報が自動的に正確とは限りません。個々の主張と根拠を確認しましょう。","引用した文章を元の文脈から切り離すと、意味が変わることがあります。"],
      practices:[
        {q:"「来源」の意味として最も適切なのはどれですか？",options:["信頼できる","情報源・出所","関連がある","引用する"],answer:1},
        {q:"「可靠」の意味として最も適切なのはどれですか？",options:["関連がある","引用する","信頼できる","情報源"],answer:2},
        {q:"「相关」の意味として最も適切なのはどれですか？",options:["引用する","情報源","信頼できる","関連がある"],answer:3},
        {q:"「引用」の意味として最も適切なのはどれですか？",options:["引用する","情報源","信頼できる","関連がある"],answer:0},
        {q:"この課で学ぶ出典の示し方として適切なのはどれですか？",options:["出典を記載しない","出典と公開日を示す","情報を確認せず転載する","元の意味を変えて引用する"],answer:1},
        {q:"情報源を評価するときに確認すべきことはどれですか？",options:["文字の画数だけ","タイトルの長さだけ","信頼性と主張との関連性","ページの色だけ"],answer:2}
      ]
    },
    "zh-a-media-literacy":{
      topic:"メディア情報の読み解き",
      title:"見出し・事実・意見・未確認情報を見分ける",
      summary:"メディア情報を批判的に読む語彙を学び、見出しだけで判断せず情報を確かめる練習をします。",
      explanation:["メディアを読むときは、見出しが伝える印象と記事本文の内容を区別することが重要です。","事実は確認可能な情報であり、意見は人の判断や評価を含みます。未確認の情報は、確かめられるまで事実として扱わないようにしましょう。","情報を共有する前に、元の情報源や複数の信頼できる資料を確認しましょう。"],
      points:["「标题」は記事や文章の見出し・タイトルを意味します。","「事实」は確認できる事実を意味します。","「意见」は人の意見や見解を意味します。","「核实」は情報や内容が正しいかを確かめることを意味します。"],
      examples:["ニュースを読むときは、見出しだけで内容を判断しないでください。","事実と意見を区別し、情報の出所を確認しましょう。","共有する前に、元の情報を確認する習慣をつけましょう。"],
      mistakes:["見出しは内容を短く伝えるため、本文の重要な条件や背景が省略されていることがあります。","意見や推測を、確認済みの事実として紹介しないようにしましょう。"],
      practices:[
        {q:"「标题」の意味として最も適切なのはどれですか？",options:["事実","見出し・タイトル","意見","確認する"],answer:1},
        {q:"「事实」の意味として最も適切なのはどれですか？",options:["意見","確認する","事実","見出し"],answer:2},
        {q:"「意见」の意味として最も適切なのはどれですか？",options:["確認する","見出し","事実","意見・見解"],answer:3},
        {q:"「核实」の意味として最も適切なのはどれですか？",options:["確かめる・検証する","見出し","事実","意見"],answer:0},
        {q:"ニュースを読むときに適切な行動はどれですか？",options:["見出しだけで判断する","本文と情報源を確認する","意見を事実として扱う","出所を確認せず共有する"],answer:1},
        {q:"情報を共有する前に何をすべきですか？",options:["見出しだけを読む","意見を事実に変える","元の情報や信頼できる資料を確認する","確認を省略する"],answer:2}
      ]
    },
    "zh-a-idioms-context":{
      topic:"成語と文脈",
      title:"成語の全体的な意味を理解し、字面だけの解釈を避ける",
      summary:"成語の比喩的な意味や由来を学び、文脈に合った使い方を練習します。",
      explanation:["成語は定着した表現であり、四つの漢字など個々の文字の意味を足し合わせるだけでは全体の意味を理解できないことがあります。","「熟能生巧」は練習を重ねることで上達すること、「守株待兔」は努力せず幸運を待つことを表します。","成語の由来や物語を知ると、現在の用法や含意を理解しやすくなります。"],
      points:["「成语」は慣用的に定着した成語・熟語を意味します。","「熟能生巧」は練習を重ねれば熟達するという意味です。","「守株待兔」は偶然の幸運を待ち、努力をしないことをたとえます。","「画蛇添足」は余計なことを加えて、かえって台無しにすることを意味します。"],
      examples:["「熟能生巧」は練習を重ねることの大切さを表します。","「画蛇添足」は必要のないものを加えて、かえって悪くする場面で使われます。","成語を使うときは、その意味と場面が合っているかを確認しましょう。"],
      mistakes:["成語を文字どおりに解釈すると、本来の教訓や比喩的な意味を誤解することがあります。","成語には文体や含意があります。意味が近いからといって、どの場面でも置き換えられるわけではありません。"],
      practices:[
        {q:"「成语」の意味として最も適切なのはどれですか？",options:["練習を重ねれば熟達する","成語・定着した慣用表現","偶然の幸運を待つ","余計なことを加える"],answer:1},
        {q:"「熟能生巧」の意味として最も適切なのはどれですか？",options:["偶然の幸運を待つ","余計なことを加える","練習を重ねれば熟達する","成語"],answer:2},
        {q:"「守株待兔」の意味として最も適切なのはどれですか？",options:["余計なことを加える","練習を重ねれば熟達する","成語","努力せず幸運を待つ"],answer:3},
        {q:"「画蛇添足」の意味として最も適切なのはどれですか？",options:["余計なことを加えて台無しにする","成語","努力せず幸運を待つ","練習を重ねれば熟達する"],answer:0},
        {q:"「熟能生巧」が伝える教訓はどれですか？",options:["幸運を待つこと","練習を重ねることの大切さ","余計なことを加えること","努力を避けること"],answer:1},
        {q:"成語を使う前に確認すべきことはどれですか？",options:["漢字の画数だけ","文字どおりの意味だけ","本来の意味と文脈が合っているか","必ず四字であるか"],answer:2},

      ]
    },
    "zh-a-four-character-expressions":{
      topic:"四字表現と修辞",
      title:"四字表現のリズム・修辞・使用場面を見分ける",
      summary:"四字表現の意味や修辞的な働きを学び、文脈に合った自然な使い方を練習します。",
      explanation:["四字表現は、短い形で複雑な評価や状況を伝えることができます。すべてが成語とは限らず、一般的な四字の組み合わせもあります。","「认真负责」は責任感を持って真剣に取り組むこと、「井井有条」は物事が整然としていることを表します。","表現の意味だけでなく、語調や文章の種類に合っているかも確認しましょう。"],
      points:["「认真负责」は真面目で責任感があることを意味します。","「井井有条」は秩序立っていて、きちんと整理されていることを表します。","「各有千秋」はそれぞれに長所や独自の良さがあることを意味します。","「因地制宜」はその土地や状況に合わせて方法を調整することを意味します。"],
      examples:["彼はいつも真面目で責任感があります。","この部屋はきちんと整理されています。","それぞれの方法には独自の長所があります。"],
      mistakes:["四字表現をすべて同じ種類の成語として扱わないでください。一般的な四字句と典故を持つ成語は異なる場合があります。","表現の意味が合っていても、文体や場面に合わないと不自然になることがあります。"],
      practices:[
        {q:"「认真负责」の意味として最も適切なのはどれですか？",options:["整然としている","真面目で責任感がある","それぞれに長所がある","状況に合わせて調整する"],answer:1},
        {q:"「井井有条」の意味として最も適切なのはどれですか？",options:["それぞれに長所がある","状況に合わせて調整する","整然としている","真面目で責任感がある"],answer:2},
        {q:"「各有千秋」の意味として最も適切なのはどれですか？",options:["状況に合わせて調整する","真面目で責任感がある","整然としている","それぞれに長所がある"],answer:3},
        {q:"「因地制宜」の意味として最も適切なのはどれですか？",options:["状況に合わせて調整する","真面目で責任感がある","整然としている","それぞれに長所がある"],answer:0},
        {q:"「认真负责」を使う自然な文はどれですか？",options:["この問題はさらに研究する必要があります。","彼はいつも真面目で責任感があります。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"四字表現を選ぶとき、何を確認すべきですか？",options:["必ず四文字であることだけ","文字の画数だけ","意味・語調・文体・場面","発音の長さだけ"],answer:2}
      ]
    },
    "zh-a-nuanced-synonyms":{
      topic:"類義語と意味の細かな違い",
      title:"類義語の組み合わせ・語調・使用範囲を比較する",
      summary:"意味の近い語の細かな違いを学び、文脈に合う正確な語彙を選ぶ練習をします。",
      explanation:["類義語は意味が近くても、使える場面や語調、他の語との組み合わせが異なることがあります。","「相近」は似ていること、「差异」は違い、「语气」は話し手の調子や文体、「搭配」は自然に結びつく語の組み合わせを示します。","辞書の訳語だけで判断せず、例文や一緒に使われる語を比べて選びましょう。"],
      points:["「相近」は似ている、近いという意味です。","「差异」は二つ以上のものの違いを意味します。","「语气」は話し手の態度や表現の調子を示します。","「搭配」は自然に一緒に使われる語の組み合わせを意味します。"],
      examples:["この二つの語は意味が近いですが、語調は完全には同じではありません。","正式な文章では、意味が正確に伝わる語を選ぶことが大切です。","類義語は例文の中で比較すると違いが分かりやすくなります。"],
      mistakes:["同じ日本語訳が付いていても、中国語の語が完全に置き換え可能とは限りません。","類義語を機械的に置き換えると、不自然な語の組み合わせになることがあります。"],
      practices:[
        {q:"「相近」の意味として最も適切なのはどれですか？",options:["違い","似ている・近い","語調","語の組み合わせ"],answer:1},
        {q:"「差异」の意味として最も適切なのはどれですか？",options:["語調","語の組み合わせ","違い","似ている・近い"],answer:2},
        {q:"「语气」の意味として最も適切なのはどれですか？",options:["語の組み合わせ","似ている・近い","違い","語調・話し手の態度"],answer:3},
        {q:"「搭配」の意味として最も適切なのはどれですか？",options:["自然な語の組み合わせ","似ている・近い","違い","語調"],answer:0},
        {q:"この課で学ぶ類義語の違いを示す文はどれですか？",options:["この問題はさらに研究する必要があります。","この二つの語は意味が近いですが、語調は完全には同じではありません。","明日また話し合いましょう。","資料を机の上に置いてください。"],answer:1},
        {q:"類義語を比較するときに役立つ方法はどれですか？",options:["訳語だけを見る","語の長さを比べる","例文や自然な語の組み合わせを比べる","文脈を無視する"],answer:2},

      ]
    },
    "zh-a-cohesion-reference":{
      topic:"文章の結束性と指示表現",
      title:"指示語・接続表現・キーワードの反復で文章をつなぐ",
      summary:"文や段落を一貫してつなぐ方法を学び、指示対象や論理関係を明確にする練習をします。",
      explanation:["文章の結束性は、文や段落の内容が互いにどのようにつながっているかを示します。","指示語は前後の情報を受け、接続表現は追加・対比・結果などの関係を示します。重要な語を適度に繰り返すことも、話題を保つ助けになります。","指示語が何を指すのか曖昧にならないようにし、接続表現が実際の論理関係と一致しているか確認しましょう。"],
      points:["「此外」は情報を追加するときに使います。","「然而」は前の内容と対比するときに使います。","「因此」は前の内容から導かれる結果を示します。","「换言之」は同じ内容を別の言い方で説明するときに使います。"],
      examples:["したがって、この計画についてはさらに検討する必要があります。","別の言い方をすれば、問題は情報の不足にあります。","指示語が何を指しているのか、前後の文を確認しましょう。"],
      mistakes:["「因此」は結果を示し、「然而」は対比を示します。論理関係に合わない接続語を使わないようにしましょう。","指示語の対象が曖昧な場合は、名詞を繰り返すなどして参照先を明確にしましょう。"],
      practices:[
        {q:"「此外」の意味として最も適切なのはどれですか？",options:["しかしながら","さらに・そのほか","したがって","言い換えれば"],answer:1},
        {q:"「然而」の意味として最も適切なのはどれですか？",options:["したがって","言い換えれば","しかしながら","さらに・そのほか"],answer:2},
        {q:"「因此」の意味として最も適切なのはどれですか？",options:["言い換えれば","さらに・そのほか","しかしながら","したがって"],answer:3},
        {q:"「换言之」の意味として最も適切なのはどれですか？",options:["言い換えれば","さらに・そのほか","しかしながら","したがって"],answer:0},
        {q:"指示語を使うときに重要なのはどれですか？",options:["必ず文頭に置く","何を指しているか明確にする","名詞をすべて削除する","前後の文を無視する"],answer:1},
        {q:"文章の結束性を高める方法はどれですか？",options:["接続語を無作為に増やす","指示対象を曖昧にする","指示・接続・キーワードの反復を適切に使う","すべての名詞を省略する"],answer:2}
      ]
    },

    "zh-a-reporting-views":{
      topic:"他者の見解の伝達と引用",
      title:"他者の見解を正確に伝え、直接引用と間接引用を区別する",
      summary:"他者の発言や意見を正確に伝える表現を学び、引用の仕方と情報源への配慮を練習します。",
      explanation:["他者の意見を紹介するときは、元の発言の意味や立場を正確に保つことが重要です。","「指出」は重要な点を指摘すること、「表示」は態度や考えを示すこと、「认为」はある見解を持つことを表します。","直接引用では元の発言をそのまま示し、間接引用では内容を自分の言葉で言い換えます。どちらの場合も、出典と文脈を明確にしましょう。"],
      points:["「指出」は「指摘する」「明らかにする」という意味です。","「表示」は考えや態度を「示す」「表明する」という意味です。","「认为」は「〜と考える」「〜と思う」という意味です。","「据称」は「〜と言われている」「報道によれば」という伝聞・未確認の情報を示します。"],
      examples:["報告書は、参加者の多くがこの提案を支持していると指摘しています。","研究者は、この方法が有効であると考えています。","他者の見解を紹介するときは、発言者と元の文脈を明確にしましょう。"],
      mistakes:["他者の意見を言い換えるときに、元の発言より強い主張に変えないようにしましょう。","「据称」は伝聞を示すため、確認済みの事実と同じように扱わないでください。"],
      practices:[
        {q:"「指出」の意味として最も適切なのはどれですか？",options:["表明する","指摘する・明らかにする","考える","〜と言われている"],answer:1},
        {q:"「表示」の意味として最も適切なのはどれですか？",options:["考える","〜と言われている","示す・表明する","指摘する"],answer:2},
        {q:"「认为」の意味として最も適切なのはどれですか？",options:["〜と言われている","指摘する","示す","〜と考える"],answer:3},
        {q:"「据称」の意味として最も適切なのはどれですか？",options:["〜と言われている・伝えられている","指摘する","示す","考える"],answer:0},
        {q:"他者の見解を紹介するときに重要なことはどれですか？",options:["発言者を省略する","元の意味と文脈を正確に保つ","主張を強く言い換える","出典を示さない"],answer:1},
        {q:"直接引用と間接引用の違いとして正しいのはどれですか？",options:["どちらも出典は不要","間接引用は元の文を必ずそのまま写す","直接引用は元の発言を示し、間接引用は内容を言い換える","直接引用は発言者を変える"],answer:2}
      ]
    },
    "zh-a-formal-email":{
      topic:"正式なメールと書面での連絡",
      title:"件名・宛名・本文・結びの丁寧な表現を整える",
      summary:"正式なメールの構成と定型表現を学び、目的が明確で礼儀正しい文章を書く練習をします。",
      explanation:["正式なメールでは、件名・宛名・用件・必要な詳細・結びの順に情報を整理すると、読み手に伝わりやすくなります。","「主题」は件名やテーマ、「附件」は添付ファイルを意味します。「此致」「敬上」は書簡の結びに使われる改まった表現です。","相手との関係やメールの目的に合わせて、丁寧さと簡潔さのバランスを取りましょう。"],
      points:["「主题」はメールの件名・テーマを意味します。","「附件」はメールに添付するファイルを意味します。","「此致」は書簡の結びに用いられる改まった表現です。","「敬上」は敬意を示す書簡の結びの表現です。"],
      examples:["お忙しいところ、このメールをお読みいただきありがとうございます。","資料を添付いたしましたので、ご確認ください。","用件を明確にし、適切な宛名と結びを使いましょう。"],
      mistakes:["件名が曖昧だと、読み手がメールの目的を把握しにくくなります。内容を簡潔に示しましょう。","「此致」「敬上」は改まった書簡の表現です。日常的な短いメッセージにそのまま使わないようにしましょう。"],
      practices:[
        {q:"「主题」の意味として最も適切なのはどれですか？",options:["添付ファイル","件名・テーマ","書簡の結び","敬意を示す結び"],answer:1},
        {q:"「附件」の意味として最も適切なのはどれですか？",options:["書簡の結び","敬意を示す結び","添付ファイル","件名"],answer:2},
        {q:"「此致」の働きとして最も適切なのはどれですか？",options:["件名を示す","添付ファイルを示す","宛名を示す","書簡の結びに使う"],answer:3},
        {q:"「敬上」の働きとして最も適切なのはどれですか？",options:["敬意を示す書簡の結び","件名","添付ファイル","本文の冒頭"],answer:0},
        {q:"正式なメールで大切なことはどれですか？",options:["用件を最後まで隠す","用件を明確にし、丁寧に伝える","件名を空欄にする","結びを毎回省く"],answer:1},
        {q:"正式な書簡の表現を選ぶとき、何を考慮すべきですか？",options:["文字数だけ","添付ファイルの数だけ","相手との関係と文書の目的","画面の色だけ"],answer:2}
      ]
    },
    "zh-a-workplace-communication":{
      topic:"職場でのコミュニケーションと協働",
      title:"進捗・役割分担・フィードバック・協力の必要性を伝える",
      summary:"職場で使う実務的な語彙を学び、進捗や役割、意見を明確に共有する練習をします。",
      explanation:["職場では、作業の状況や担当、期限、必要な支援を明確に伝えることが重要です。","「进度」は作業の進み具合、「分工」は仕事の分担、「反馈」はフィードバック、「协作」は協力して取り組むことを表します。","相手が次に何をすべきか分かるように、具体的で簡潔な表現を使いましょう。"],
      points:["「进度」は作業や計画の進捗を意味します。","「分工」は仕事や役割の分担を意味します。","「反馈」は意見や結果についてのフィードバックを意味します。","「协作」は複数の人が協力して作業することを意味します。"],
      examples:["まず役割分担を確認し、その後でスケジュールを決めましょう。","現在の進捗について、金曜日までにフィードバックをお願いします。","協力が必要な点を具体的に伝えましょう。"],
      mistakes:["進捗を伝えるときは、完了した作業と未完了の作業を区別しましょう。","「反馈」は必ずしも批判を意味しません。改善に役立つ情報や意見も含みます。"],
      practices:[
        {q:"「进度」の意味として最も適切なのはどれですか？",options:["役割分担","進捗","フィードバック","協力"],answer:1},
        {q:"「分工」の意味として最も適切なのはどれですか？",options:["フィードバック","協力","仕事の分担","進捗"],answer:2},
        {q:"「反馈」の意味として最も適切なのはどれですか？",options:["協力","進捗","仕事の分担","フィードバック"],answer:3},
        {q:"「协作」の意味として最も適切なのはどれですか？",options:["協力・協働","進捗","仕事の分担","フィードバック"],answer:0},
        {q:"職場で役割を決めるときに適切な表現はどれですか？",options:["担当を曖昧にする","役割分担を確認して予定を決める","期限を伝えない","進捗を共有しない"],answer:1},
        {q:"職場で情報を共有するときに重要なことはどれですか？",options:["必要な情報を省く","曖昧な指示を増やす","次に必要な行動が分かるよう具体的に伝える","相手の役割を無視する"],answer:2}
      ]
    },
    "zh-a-academic-explanation":{
      topic:"学術的な説明と定義",
      title:"定義・分類・具体例を使って概念を明確に説明する",
      summary:"学術的な説明に必要な語彙を学び、概念を正確かつ体系的に伝える練習をします。",
      explanation:["学術的な説明では、扱う概念を明確に定義し、必要に応じて分類や具体例を示します。","「定义」は定義、「概念」は概念、「因素」は要因、「例证」は説明を裏付ける具体例を意味します。","説明の順序を整理し、用語の意味が文章全体で一貫しているかを確認しましょう。"],
      points:["「定义」は用語や概念の意味を明確に定める定義を意味します。","「概念」は物事についての抽象的な考えや理解を意味します。","「因素」は結果や状況に影響する要因を意味します。","「例证」は説明や主張を具体的に裏付ける例を意味します。"],
      examples:["本稿では、言語変化に関わる三つの主な要因を検討します。","まず用語を定義し、その後で具体例を示します。","概念を説明するときは、定義と例が一致しているか確認しましょう。"],
      mistakes:["定義が曖昧なまま議論を進めると、読み手が中心となる概念を誤解することがあります。","例は概念を説明するために使い、例だけで一般的な結論を断定しないようにしましょう。"],
      practices:[
        {q:"「定义」の意味として最も適切なのはどれですか？",options:["概念","定義","要因","具体例"],answer:1},
        {q:"「概念」の意味として最も適切なのはどれですか？",options:["要因","具体例","概念","定義"],answer:2},
        {q:"「因素」の意味として最も適切なのはどれですか？",options:["具体例","定義","概念","要因"],answer:3},
        {q:"「例证」の意味として最も適切なのはどれですか？",options:["具体例・例証","定義","概念","要因"],answer:0},
        {q:"学術的な説明で役立つ構成はどれですか？",options:["定義を避ける","定義・分類・具体例を整理する","用語の意味を変える","例だけで結論を出す"],answer:1},
        {q:"概念を説明するときに確認すべきことはどれですか？",options:["文字数だけ","見出しの長さだけ","定義と具体例が一致しているか","段落数だけ"],answer:2}
      ]
    },
    "zh-a-editing-precision":{
      topic:"文章の校正と表現の正確さ",
      title:"曖昧さ・冗長表現・句読点・論理関係を確認する",
      summary:"文章を見直すための語彙を学び、意味が明確で簡潔な文章に整える練習をします。",
      explanation:["文章の校正では、誤字だけでなく、意味の曖昧さや不要な繰り返し、論理のつながりも確認します。","「歧义」は複数の解釈が可能な曖昧さ、「冗余」は不要な重複、「标点」は句読点、「校对」は文章を照合して誤りを確認することです。","読み手が一度で正確に理解できるかを考え、必要な情報を残しながら簡潔に修正しましょう。"],
      points:["「歧义」は一つの表現に複数の解釈が生じる曖昧さを意味します。","「冗余」は必要のない重複や余分な情報を意味します。","「标点」は句読点や文章の区切りを示す記号を意味します。","「校对」は文章を確認し、誤りを修正する校正を意味します。"],
      examples:["修正後、文の意味がより明確になりました。","句読点を整えると、文の区切りや論理関係が読み取りやすくなります。","文章を公開する前に、曖昧な表現や不要な重複を確認しましょう。"],
      mistakes:["短くすることだけを優先して、必要な条件や説明まで削除しないようにしましょう。","句読点の変更によって文の意味や読み方が変わる場合があります。文全体を確認しましょう。"],
      practices:[
        {q:"「歧义」の意味として最も適切なのはどれですか？",options:["不要な重複","曖昧さ・複数の解釈","句読点","校正"],answer:1},
        {q:"「冗余」の意味として最も適切なのはどれですか？",options:["句読点","校正","冗長・不要な重複","曖昧さ"],answer:2},
        {q:"「标点」の意味として最も適切なのはどれですか？",options:["校正","曖昧さ","冗長表現","句読点"],answer:3},
        {q:"「校对」の意味として最も適切なのはどれですか？",options:["校正する","曖昧にする","重複させる","句読点を付ける"],answer:0},
        {q:"文章を修正した後に目指す状態はどれですか？",options:["必要な情報を削除する","意味が明確で簡潔になる","曖昧さを増やす","論理関係を隠す"],answer:1},
        {q:"文章を校正するときに確認すべきことはどれですか？",options:["文字数だけ","見出しの色だけ","意味の曖昧さ・冗長さ・論理関係","段落の高さだけ"],answer:2}
      ]
    },
    "zh-a-practical-problem-solving":{
      topic:"問題分析と解決策の提案",
      title:"問題を定義し、解決策を比較して選択を説明する",
      summary:"問題解決に必要な語彙を学び、条件や効果を比較しながら実行可能な案を示す練習をします。",
      explanation:["問題を解決するには、まず何が問題なのかを明確にし、原因や制約を整理する必要があります。","「界定」は範囲や内容を定めること、「方案」は計画や提案、「取舍」は選択とトレードオフ、「效果」は結果や効果を表します。","複数の案を比較するときは、費用・時間・実現可能性・期待される効果など、同じ基準で評価しましょう。"],
      points:["「界定」は問題や範囲を定義・限定することを意味します。","「方案」は実行のための計画や提案を意味します。","「取舍」は何を選び、何を諦めるかという選択やトレードオフを意味します。","「效果」は行動や計画によって生じる効果・結果を意味します。"],
      examples:["費用と実際の効果を比較する必要があります。","複数の案を検討し、最も実行可能な方法を選びましょう。","選択の理由と、諦める必要がある点も説明しましょう。"],
      mistakes:["問題を十分に定義しないまま解決策を選ぶと、原因に対応できないことがあります。","一つの基準だけで案を選ばず、費用や実現可能性など複数の条件を比較しましょう。"],
      practices:[
        {q:"「界定」の意味として最も適切なのはどれですか？",options:["計画・提案","定義する・範囲を定める","選択・トレードオフ","効果・結果"],answer:1},
        {q:"「方案」の意味として最も適切なのはどれですか？",options:["選択・トレードオフ","効果・結果","計画・提案","範囲を定める"],answer:2},
        {q:"「取舍」の意味として最も適切なのはどれですか？",options:["効果・結果","範囲を定める","計画・提案","選択・トレードオフ"],answer:3},
        {q:"「效果」の意味として最も適切なのはどれですか？",options:["効果・結果","範囲を定める","計画・提案","選択・トレードオフ"],answer:0},
        {q:"解決策を比較するときに適切な方法はどれですか？",options:["一つの基準だけで決める","費用や効果など複数の基準で比較する","原因を確認しない","実現可能性を無視する"],answer:1},
        {q:"選択を説明するときに含めるとよい情報はどれですか？",options:["結論だけ","比較した案を隠す","選んだ理由とトレードオフ","問題の定義を省く"],answer:2}
      ]
    },
    "zh-a-cultural-context":{
      topic:"文化的背景と表現の違い",
      title:"文化的背景が呼称・礼儀・表現に与える影響を理解する",
      summary:"文化的な背景や慣習が言葉の選び方に与える影響を学び、相手と場面に配慮した表現を練習します。",
      explanation:["言葉の使い方は、文化・地域・世代・人間関係などの影響を受けます。","呼び方や敬意の示し方は、相手との距離や場面によって異なることがあります。","一つの文化の慣習をすべての人に当てはめず、相手や状況を観察し、必要に応じて丁寧に確認しましょう。"],
      points:["「称呼」は人の呼び方や敬称を意味します。","「礼貌」は礼儀正しさや相手への配慮を意味します。","「背景」は物事の背後にある事情や文化的背景を意味します。","「习俗」は地域や社会に受け継がれてきた慣習を意味します。"],
      examples:["呼び方は、相手との関係や場面によって変わります。","文化的な背景を理解すると、表現の意図をより正確に読み取れます。","相手の希望が分からない場合は、丁寧な呼び方を確認しましょう。"],
      mistakes:["ある地域や集団の慣習を、すべての人に当てはまる規則として扱わないでください。","言葉の直訳だけでは、礼儀や距離感のニュアンスが伝わらない場合があります。"],
      practices:[
        {q:"「称呼」の意味として最も適切なのはどれですか？",options:["礼儀正しさ","呼び方・敬称","背景","慣習"],answer:1},
        {q:"「礼貌」の意味として最も適切なのはどれですか？",options:["背景","慣習","礼儀正しさ・配慮","呼び方"],answer:2},
        {q:"「背景」の意味として最も適切なのはどれですか？",options:["慣習","呼び方","礼儀正しさ","背景・事情"],answer:3},
        {q:"「习俗」の意味として最も適切なのはどれですか？",options:["慣習","呼び方","礼儀正しさ","背景"],answer:0},
        {q:"呼び方を選ぶときに重要なのはどれですか？",options:["すべての人に同じ呼び方をする","相手との関係や場面を考慮する","文化的背景を無視する","必ず直訳する"],answer:1},
        {q:"文化的な慣習について適切な考え方はどれですか？",options:["一つの慣習を全員に当てはめる","相手の希望を確認しない","状況や個人差に配慮する","直訳だけで判断する"],answer:2}
      ]
    },
    "zh-a-integrated-reading":{
      topic:"総合読解と情報の統合",
      title:"文脈から推論し、情報を比較して主旨をまとめる",
      summary:"複数の情報を関連付けて読む方法を学び、文章全体の主旨や根拠を整理する練習をします。",
      explanation:["総合読解では、単語や一文の意味だけでなく、段落どうしの関係や文章全体の目的を把握することが重要です。","「推断」は情報から結論を推し量ること、「概括」は要点をまとめること、「主旨」は文章の中心的な考え、「线索」は理解の手掛かりを意味します。","複数の箇所にある情報を照らし合わせ、本文に書かれていることと自分の推論を区別しましょう。"],
      points:["「推断」は手掛かりや根拠から推論することを意味します。","「概括」は重要な点を選び、簡潔にまとめることを意味します。","「主旨」は文章や話の中心となる考えを意味します。","「线索」は理解や推論に役立つ手掛かりを意味します。"],
      examples:["複数の段落の情報を統合することで、文章の主旨を把握できます。","文脈から推論するときは、本文中の手掛かりを確認しましょう。","要約では、重要な情報を残し、細かな例を整理します。"],
      mistakes:["本文に書かれていない内容を、明示された事実として要約しないようにしましょう。","細部をすべて並べると、主旨が見えにくくなります。重要な情報を選びましょう。"],
      practices:[
        {q:"「推断」の意味として最も適切なのはどれですか？",options:["要約する","推論する","主旨","手掛かり"],answer:1},
        {q:"「概括」の意味として最も適切なのはどれですか？",options:["主旨","手掛かり","要点をまとめる","推論する"],answer:2},
        {q:"「主旨」の意味として最も適切なのはどれですか？",options:["手掛かり","推論","要約","中心となる考え"],answer:3},
        {q:"「线索」の意味として最も適切なのはどれですか？",options:["手掛かり","推論","要約","主旨"],answer:0},
        {q:"複数の段落を読むときに重要なのはどれですか？",options:["一文だけで判断する","情報を照らし合わせて主旨を把握する","細部だけを暗記する","文脈を無視する"],answer:1},
        {q:"要約するときに適切な方法はどれですか？",options:["すべての例をそのまま並べる","本文にない情報を加える","重要な情報を選び、簡潔にまとめる","主旨を省く"],answer:2}
      ]
    },
    "zh-a-independent-expression":{
      topic:"自分の考えをまとめて表現する",
      title:"明確な立場を示し、例や根拠で自分の意見を支える",
      summary:"自分の立場を整理し、理由や具体例を使って一貫した意見を伝える練習をします。",
      explanation:["独立した意見を書くときは、まず自分の立場を明確にし、その理由や根拠を順序立てて示します。","「立场」は立場や見解、「赞成」は賛成・支持すること、「依据」は判断の根拠、「反驳」は相手の主張に反論することを意味します。","相手の異なる意見を正確に理解したうえで、根拠に基づいて応答しましょう。"],
      points:["「立场」は議論における立場や見解を意味します。","「赞成」は意見や提案に賛成し、支持することを意味します。","「依据」は判断や主張を支える根拠を意味します。","「反驳」は相手の主張に理由や証拠を示して反論することを意味します。"],
      examples:["私はこの意見に賛成です。十分な根拠があるからです。","自分の立場を示した後、具体例や資料を使って説明しましょう。","異なる意見に反論するときは、相手の主張を正確に理解しましょう。"],
      mistakes:["自分の立場だけを述べ、理由や根拠を示さないと、説得力が弱くなることがあります。","反論するときは、相手の意見を歪めず、主張と根拠に焦点を当てましょう。"],
      practices:[
        {q:"「立场」の意味として最も適切なのはどれですか？",options:["賛成する","立場・見解","根拠","反論する"],answer:1},
        {q:"「赞成」の意味として最も適切なのはどれですか？",options:["根拠","反論する","賛成する・支持する","立場"],answer:2},
        {q:"「依据」の意味として最も適切なのはどれですか？",options:["反論する","立場","賛成する","根拠"],answer:3},
        {q:"「反驳」の意味として最も適切なのはどれですか？",options:["反論する","立場","賛成する","根拠"],answer:0},
        {q:"説得力のある意見を書くために重要なのはどれですか？",options:["立場だけを述べる","立場と理由・根拠を示す","具体例をすべて省く","異なる意見を無視する"],answer:1},
        {q:"異なる意見に反論するとき、適切な方法はどれですか？",options:["相手の主張を歪める","相手を攻撃する","主張と根拠に基づいて応答する","理由を示さない"],answer:2}
      ]
    }
  });
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({...current,zh:Object.freeze(zh)});
})();


/* U3.10 English permanent Lessons — Japanese translation batch 07. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const en={
    "b-demonstratives":{
      topic:"限定詞",
      title:"this・that・these・thoseを使い分ける",
      summary:"距離と数に応じて指示詞を選びます。",
      explanation:"this と that は単数名詞を、these と those は複数名詞を指します。this / these は通常、近いものを示し、that / those は離れたものを示します。指示詞は名詞の前に置くことも、名詞句の代わりに単独で使うこともできます。距離は物理的な距離だけでなく、会話の中での心理的・文脈的な距離を表すこともあります。",
      points:["名詞が単数か複数かを確認します。","近くのものには this / these、離れたものには that / those を使います。","指示詞は名詞の前に置くことも、既知の名詞句を置き換えることもできます。","会話の中で前に述べた考えを指すときにも使えます。","指示詞と名詞の数を一致させます。"],
      examples:["This cup is mine.","That road leads to the coast.","These keys are new.","Those buildings are historic.","I prefer this one."],
      mistakes:["誤：These book. 正：This book / These books.","複数名詞に単数の指示詞を使わないでください。","指示詞だけで名詞を指せる場合、同じ名詞を不必要に繰り返さないようにしましょう。"],
      practices:[
        {q:"___ のりんごは新鮮です。",options:["These","This","That"],answer:0},
        {q:"あなたのそばにあるノートを渡してください。Pass me ___ notebook beside you.",options:["those","that","these"],answer:1},
        {q:"どの靴？ — ___ は私のものです。",options:["This","That","Those"],answer:2},
        {q:"正しい英文を選びましょう。",options:["These chairs are comfortable.","This chairs are comfortable.","Those chair are comfortable."],answer:0},
        {q:"博物館は遠くにあります。___ building is old.",options:["These","This","That"],answer:2}
      ]
    },
    "b-possessive-determiners-pronouns":{
      topic:"代名詞と限定詞",
      title:"所有限定詞と所有代名詞を区別する",
      summary:"my・your・their は名詞の前に置き、mine・yours・theirs は名詞を繰り返さずに使います。",
      explanation:"所有限定詞（my, your, his, her, its, our, their）は名詞の前に置きます。所有代名詞（mine, yours, his, hers, ours, theirs）は「所有限定詞＋名詞」の代わりに使います。所有限定詞の前に冠詞を置いてはいけません。its は所有を表し、it's は it is または it has の短縮形です。",
      points:["所有限定詞は名詞の前に置きます。","所有代名詞は所有限定詞と名詞をまとめて置き換えます。","所有限定詞の前に冠詞を付けません。","his は所有限定詞にも所有代名詞にもなります。","its は所有を表し、it's は it is または it has を表します。"],
      examples:["Our train leaves at six.","Is this your umbrella? Mine is here.","The company changed its policy.","Their apartment is larger than ours.","That seat is hers, not his."],
      mistakes:["誤：the my bag. 正：my bag.","誤：The bag is her. 正：The bag is hers.","「その犬のしっぽ」と言う場合、it's tail ではなく its tail と書きます。"],
      practices:[
        {q:"This is ___ classroom.（これは私たちの教室です。）",options:["ours","our","we"],answer:1},
        {q:"Where are my keys? — ___ are here.（鍵はどこにありますか？）",options:["your","yours","you"],answer:1},
        {q:"その犬は ___ tail を振りました。",options:["it's","its","it"],answer:1},
        {q:"正しい英文を選びましょう。",options:["That phone is mine.","That phone is my.","That phone is the mine."],answer:0},
        {q:"They brought ___ own food.（彼らは自分たちの食べ物を持参しました。）",options:["theirs","their","them"],answer:1}
      ]
    },
    "i-indirect-questions":{
      topic:"疑問文の構造",
      title:"丁寧な間接疑問文を作る",
      summary:"間接疑問の表現の後では、平叙文と同じ語順を使います。",
      explanation:"間接疑問文は、質問や依頼をより丁寧で柔らかい表現にします。Could you tell me、Do you know、I wonder などの後では、where the station is のように平叙文の語順を使います。主語と動詞をもう一度倒置してはいけません。間接的な yes/no 疑問文には if または whether を使い、情報を尋ねる疑問文では疑問詞を残します。",
      points:["埋め込まれた疑問文の中では平叙文の語順を使います。","主語と動詞を二度倒置しないでください。","間接的な yes/no 疑問文には if または whether を使います。","情報を尋ねる場合は適切な疑問詞を残します。","間接疑問文は依頼や質問を柔らかくすることがよくあります。"],
      examples:["Could you tell me where the bank is?","Do you know whether the shop is open?","I wonder why the meeting was cancelled.","Tell me how this machine works.","Can you explain what the figure includes?"],
      mistakes:["誤：where is the hotel. 正：where the hotel is.","疑問詞の前に if を置かないでください。","間接疑問文の中に do を追加しないでください。"],
      practices:[
        {q:"正しい間接疑問文を選びましょう。",options:["where is the library","where the library is","where does the library"],answer:1},
        {q:"Do you know ___ the train has arrived?（電車が到着したかどうか知っていますか？）",options:["that","whether","what"],answer:1},
        {q:"I wonder why ___ so quiet.（なぜ彼がこんなに静かなのか不思議です。）",options:["is he","he is","does he"],answer:1},
        {q:"正しい表現を選びましょう。",options:["Can you explain how this works?","Can you explain how does this work?","Can you explain how works this?"],answer:0},
        {q:"She asked me what time ___.（彼女は何時に始まるのか私に尋ねました。）",options:["did the film start","the film started","started the film"],answer:1}
      ]
    },
    "i-narrative-past-perfect":{
      topic:"動詞の時制",
      title:"過去完了形で過去の出来事の順序を示す",
      summary:"別の過去の時点より前に起きた出来事には過去完了形を使います。",
      explanation:"過去完了形は had ＋ 過去分詞で作ります。別の過去の出来事や過去の基準時点より前に起きたことを示します。出来事の順序が明らかな場合、物語の主な流れには過去形を使います。すべての過去の出来事に自動的に過去完了形を使う必要はありません。",
      points:["過去完了形は had ＋ 過去分詞で作ります。","過去の基準時点より前に起きた出来事に使います。","順序が明らかな主な出来事には過去形を使います。","過去完了形は、過去の結果や原因を説明することもできます。","already、before、by the time は出来事の順序を示す手がかりになります。"],
      examples:["The train had left before we arrived.","He recognised the street because he had been there.","I had never tried sushi before that trip.","After they had checked the figures, they sent the report.","The ground was wet because it had rained."],
      mistakes:["had went ではなく had gone を使います。","物語のすべての出来事に過去完了形を使わないでください。","出来事の順序が明確な場合は過去形を使いましょう。"],
      practices:[
        {q:"By the time guests arrived, we ___ dinner.（客が到着するまでに、私たちは夕食を用意していました。）",options:["had prepared","have prepared","prepare"],answer:0},
        {q:"正しい形を選びましょう。",options:["had went","had gone","had go"],answer:1},
        {q:"She knew the answer because she ___ the chapter.（彼女はその章を読んでいたので答えが分かりました。）",options:["had read","has read tomorrow","read tomorrow"],answer:0},
        {q:"先に起きた出来事を示す文を選びましょう。",options:["The film started after we had sat down.","The film had start after we sat down.","The film starts after we had sat down."],answer:0},
        {q:"When I got home, he ___ already ___.（私が帰宅したとき、彼はすでに出発していました。）",options:["has / left","had / left","did / left"],answer:1}
      ]
    },
    "i-adjective-preposition-patterns":{
      topic:"コロケーション",
      title:"形容詞と前置詞のよく使われる組み合わせ",
      summary:"形容詞の後に続く、一般的な前置詞と補語のパターンを学びます。",
      explanation:"多くの形容詞には、慣用的に結び付く前置詞があります。たとえば interested in、responsible for、aware of、similar to です。前置詞は自由に入れ替えられるものではなく、語彙ごとに決まることが多いため、組み合わせ全体を覚えましょう。補語が名詞、代名詞、または -ing 形のどれになるかも確認してください。",
      points:["形容詞と、それに続く一般的な前置詞をセットで覚えます。","interested in や responsible for などのパターンがあります。","形容詞によっては複数の補語パターンを取ります。","類義語でも同じ前置詞を使うとは限りません。","新しいパターンは自然な例文と一緒に記録しましょう。"],
      examples:["She is interested in marine biology.","He is responsible for the final report.","Are you aware of the new deadline?","This design is similar to the earlier version.","They are proud of their team's progress."],
      mistakes:["interested on ではなく interested in と言います。","responsible of ではなく responsible for と言います。","直訳せず、形容詞に続く補語のパターンを確認しましょう。"],
      practices:[
        {q:"She is interested ___ science.（彼女は科学に興味があります。）",options:["on","in","at"],answer:1},
        {q:"He is responsible ___ the schedule.（彼はスケジュールを担当しています。）",options:["of","for","to"],answer:1},
        {q:"Are you aware ___ the change?（その変更を知っていますか？）",options:["of","for","with"],answer:0},
        {q:"正しい表現を選びましょう。",options:["proud of their work","proud for their work","proud at their work"],answer:0},
        {q:"This model is similar ___ ours.（このモデルは私たちのものと似ています。）",options:["with","to","for"],answer:1}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en})
  });
})();


/* U3.10 English permanent Lessons — Japanese translation batch 08. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const en={
    "a-ellipsis-substitution":{
      topic:"文章の結束性と簡潔さ",
      title:"省略と代用で繰り返しを避ける",
      summary:"do・so・one / ones や省略を使い、指す内容を明確に保ちながら表現を置き換えます。",
      explanation:"do / does / did は動詞句の代わりに使えます。so は think や hope などの後で肯定的な節を表すことがあります。one / ones は可算名詞を置き換えます。省略は、意味が明確に伝わる場合に繰り返しの部分を省く方法です。何を指しているのか曖昧になる場合は使わないでください。",
      points:["do / does / did を使って動詞句を置き換えます。","適切な動詞の後では so を使って肯定的な節を表せます。","one / ones は可算名詞を置き換えます。","意味が明確な場合、繰り返される語句を省略できます。","省略された内容が一つに特定できるか確認します。"],
      examples:["Mina speaks French better than I do.","Will it work? I hope so.","I need a larger folder; this one is small.","Some chose tea, and others coffee.","He said he would call, and he did."],
      mistakes:["one を不可算名詞の代わりに使わないでください。","否定的な予想には I don't think so を使います。","指す内容が曖昧になる場合は語句を省略しないでください。"],
      practices:[
        {q:"She can swim, and I can ___.（彼女は泳げます。私も泳げます。）",options:["too","so","one"],answer:0},
        {q:"Will they agree? I think ___.（彼らは賛成するでしょうか？そう思います。）",options:["one","so","do"],answer:1},
        {q:"one の正しい使い方を選びましょう。",options:["I prefer the blue one.","I prefer the blue ones water.","I prefer one information."],answer:0},
        {q:"省略が明確に使われている文を選びましょう。",options:["Some chose tea; others coffee.","Some chose tea; others chose coffee it.","Some chose tea; others choosing coffee."],answer:0},
        {q:"He studies more consistently than I ___.（彼は私よりも継続して勉強しています。）",options:["am","do","so"],answer:1}
      ]
    },
    "a-stance-reporting-verbs":{
      topic:"学術的・専門的な文章",
      title:"報告動詞で立場を正確に示す",
      summary:"情報源の主張と証拠の強さに合った報告動詞を選びます。",
      explanation:"報告動詞は、書き手が情報源の内容をどのように捉えているかを示します。claim / argue は立場や主張を提示し、suggest / indicate はより慎重な示唆を表します。demonstrate / establish は強い裏付けを示し、challenge / dispute は異議を示します。情報源の証拠の強さと文法パターンに合う動詞を選びましょう。",
      points:["情報源の証拠の強さを反映する報告動詞を選びます。","claim と argue は立場や主張を提示します。","suggest と indicate はより慎重な表現です。","demonstrate と establish は、より強い裏付けを示します。","各動詞の後に続く文法パターンを確認します。"],
      examples:["The survey indicates a rise in travel time.","Lee argues that the policy overlooks rural areas.","The test demonstrates a link under these conditions.","Researchers challenge the assumption.","The report warns that the sample is small."],
      mistakes:["研究が関連性を示唆するだけなら proves と書かないでください。","argue that とし、argue to that とはしません。","情報源が実際には述べていない主張を、その情報源に帰属させないでください。"],
      practices:[
        {q:"証拠は予備的なものです。慎重な動詞を選びましょう。",options:["proves","suggests","establishes"],answer:1},
        {q:"正しい文型を選びましょう。",options:["The author argues that access matters.","The author argues access matters to be.","The author argues to access matters."],answer:0},
        {q:"ある情報源が以前の解釈に異議を唱えています。適切な動詞は？",options:["repeats","challenges","demonstrates"],answer:1},
        {q:"強い証拠を示す動詞はどれですか？",options:["speculates","demonstrates","wonders"],answer:1},
        {q:"報告書は中立的な説明をしています。適切な動詞は？",options:["reports","condemns","exaggerates"],answer:0}
      ]
    },
    "a-metadiscourse-signposting":{
      topic:"談話と文章構成",
      title:"正確な道しるべ表現で読み手を導く",
      summary:"定型的な接続表現を多用せず、談話標識で論理関係を明確に示します。",
      explanation:"道しるべとなる表現は、文章の構成や論理を読み手が追いやすくします。first、by contrast、for example、in summary などは、順序、対比、例示、要約を示します。実際の関係を正確に表す表現を選びましょう。接続表現だけで論理的な説明の代わりにはなりません。必要な箇所に絞って使います。",
      points:["実際の論理関係を表す接続表現を選びます。","本当に対比がある場合にのみ対比表現を使います。","例は説明を補強するために使い、論証の代わりにしません。","複雑な議論では、予告や要約が読み手の助けになります。","論理的な役割を加えない接続表現は削除します。"],
      examples:["The first account concerns cost; the second concerns access.","By contrast, the rural sample changed little.","For example, two districts introduced the service.","However, the evidence does not settle the question.","In summary, further testing is needed."],
      mistakes:["例を導入するときに however を使わないでください。","すべての段落を moreover で始めないでください。","議論を締めくくる場合にのみ in conclusion を使います。"],
      practices:[
        {q:"反対の結果を導入する表現を選びましょう。",options:["For example","By contrast","In summary"],answer:1},
        {q:"具体例を導入する表現を選びましょう。",options:["For instance","Nevertheless","Consequently"],answer:0},
        {q:"調査結果を要約する表現を選びましょう。",options:["In summary","Meanwhile","Specifically"],answer:0},
        {q:"however が論理的に使われている文を選びましょう。",options:["The sample was small; however, the pattern was consistent.","The sample was small; however, for example, two replied.","The sample was small; however, firstly."],answer:0},
        {q:"最も適切な編集方法を選びましょう。",options:["Keep every transition.","Remove a transition with no logical link.","Add moreover to every paragraph."],answer:1}
      ]
    },
    "a-evidence-qualification":{
      topic:"批判的な論証",
      title:"証拠の強さに合わせて主張の範囲を限定する",
      summary:"条件、不確実性、証拠の限界を正確に示し、主張の範囲を調整します。",
      explanation:"説得力のある議論では、証拠が支えられる範囲を超えて主張しません。in this sample、under these conditions、is consistent with などの表現は、適用範囲や限界を明確にします。相関関係と因果関係を区別し、特定の状況で得られた結果を普遍的な傾向と混同しないでください。限定表現は主張を曖昧にするのではなく、正確にします。",
      points:["表現の強さを証拠の質と範囲に合わせます。","対象、状況、期間などの限界を明示します。","相関関係だけから因果関係を推論しないでください。","観察された結果と、その解釈を区別します。","すべての文を弱めるのではなく、正確な限定表現を使います。"],
      examples:["In this sample, confidence increased after training.","The results are consistent with the explanation.","Under the tested conditions, the material remained stable.","The association may reflect age differences.","These findings suggest a local trend."],
      mistakes:["一つの集団だけを調査した場合に all users と書かないでください。","may、possibly、perhaps を重ねて使わないようにしましょう。","証拠がないのに関連性を原因として説明しないでください。"],
      practices:[
        {q:"ある学校だけを対象に調査しました。最も適切な主張を選びましょう。",options:["All students prefer it.","In this school, many surveyed students preferred it.","It is universally best."],answer:1},
        {q:"因果関係を検証せず、二つの変数が同時に変化しています。適切な表現は？",options:["causes","is guaranteed to cause","is associated with"],answer:2},
        {q:"調査した状況に結果を限定する表現を選びましょう。",options:["Under the conditions tested","In every possible case","Without exception"],answer:0},
        {q:"予備データから導く、妥当な結論を選びましょう。",options:["The results prove the theory.","The results are consistent with the theory.","The theory is unquestionably true."],answer:1},
        {q:"証拠の範囲が狭い場合、書き手は何をすべきですか？",options:["Broaden the claim.","State the evidence boundary.","Hide the sample details."],answer:1}
      ]
    },
    "a-lexical-precision-colligation":{
      topic:"語彙文法",
      title:"コロケーションと文法パターンで語を正確に選ぶ",
      summary:"辞書的な意味だけでなく、よく共起する語や補語のパターンに基づいて語彙を選びます。",
      explanation:"語には意味だけでなく、文法的な好みもあります。depend on、insist on doing、prevent someone from doing のようなパターンや、strong evidence、heavy rain のようなコロケーションを一緒に覚えましょう。類義語でも同じ文型を取るとは限りません。自然な例文とともに語彙を学ぶことが大切です。",
      points:["語彙を学ぶときは、よく一緒に使われる語も記録します。","動詞の後に目的語、前置詞、動名詞、不定詞のどれが続くか確認します。","類義語でも補語のパターンが異なることがあります。","不慣れな組み合わせは信頼できる辞書やコーパスで確認します。","直訳より自然なコロケーションを優先します。"],
      examples:["The outcome depends on several factors.","They insisted on seeing the document.","The delay prevented us from arriving on time.","There is strong evidence for the proposal.","She is deeply concerned about the changes."],
      mistakes:["depend of ではなく depend on と言います。","insist to see ではなく insist on seeing と言います。","powerful rain より heavy rain のほうが自然です。"],
      practices:[
        {q:"The result depends ___ the sample.（結果は標本に左右されます。）",options:["of","on","at"],answer:1},
        {q:"They insisted ___ the original receipt.（彼らは原本の領収書を求めました。）",options:["to see","on seeing","for see"],answer:1},
        {q:"自然なコロケーションを選びましょう。",options:["strong evidence","powerful evidence","hard evidence of a feeling"],answer:0},
        {q:"The roadworks prevented us ___ the station.（道路工事のため、私たちは駅にたどり着けませんでした。）",options:["to reach","from reaching","for reach"],answer:1},
        {q:"自然な表現を選びましょう。",options:["deeply concerned","strongly worriedly","highly concern"],answer:0}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en})
  });
})();


/* U3.10 English permanent Lessons — Japanese translation batch 09. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const en={
    "b-adjectives-adverbs":{
      topic:"人や物の特徴を表す",
      title:"形容詞と副詞を正しく使い分ける",
      summary:"形容詞と副詞の違いを理解し、文中で自然な位置に置きます。",
      explanation:"形容詞は名詞や代名詞を説明します：a careful driver、the soup is hot。名詞の前や、be・seem・become などの連結動詞の後によく置かれます。副詞は動詞、形容詞、別の副詞を修飾します：drive carefully、extremely hot、quite slowly。多くの副詞は -ly で終わりますが、fast、hard、well、late のようにそうでない語もあります。friendly や lovely のように -ly で終わる形容詞もあります。good は通常形容詞で、動作の様子を表す副詞には通常 well を使います。語尾だけでなく、その語が文中で果たす役割に合わせて形を選びましょう。",
      points:["形容詞は名詞や代名詞を説明します：a quiet room、the room is quiet。","副詞は動作の様子を説明できます：speak clearly、work carefully。","seem や feel などの連結動詞の後には形容詞がよく続きます。","多くの副詞は -ly で終わりますが、fast や hard は副詞にもなります。","good は形容詞、well は動作の様子を表す一般的な副詞です。"],
      examples:["The careful student checked every answer.","Please speak clearly during the presentation.","This fabric feels soft.","The train travels fast.","She plays the piano well.","It was an unusually difficult question."],
      mistakes:["誤：She sings beautiful. 正：She sings beautifully。副詞は sings を修飾します。","誤：The soup tastes deliciously. 正：The soup tastes delicious。ここで taste は連結動詞です。","friendly は形容詞であり副詞ではありません。副詞的に表す場合は in a friendly way とします。"],
      practices:[
        {q:"正しい英文を選びましょう。",options:["He drives carefully.","He drives careful.","He careful drives."],answer:0},
        {q:"The flowers smell ___.（その花はよい香りがします。）",options:["sweetly","sweet","sweetness"],answer:1},
        {q:"「They worked quietly」の副詞はどれですか？",options:["They","worked","quietly"],answer:2},
        {q:"She speaks English ___.（彼女は英語を上手に話します。）",options:["good","well","goodly"],answer:1},
        {q:"-ly で終わらなくても副詞になれる語はどれですか？",options:["friendly","fast","lovely"],answer:1}
      ]
    },
    "b-comparatives-superlatives":{
      topic:"特徴を説明し比較する",
      title:"比較級と最上級で人や物を比べる",
      summary:"-er、more、-est、most を使った比較表現と不規則変化を学びます。",
      explanation:"二つの人や物を比べるときは比較級を使い、通常 than を続けます：This route is shorter than the other one。集団の中で最も高い、または低い程度を示すときは最上級を使い、通常 the を付けます：It is the shortest route。多くの短い形容詞には -er / -est を付けます。子音字＋y で終わる形容詞は通常 y を i に変えます。長い形容詞には more / most を使うことが多いです。more と -er、most と -est を通常は重ねません。good / bad は better / best、worse / worst という不規則変化をします。同じ程度は as + 形容詞 + as、程度が低いことは not as / so ... as で表します。",
      points:["多くの短い形容詞は -er + than を使います。","長い形容詞の比較級には more + 形容詞 + than を使います。","集団内の最上級には the + -est または the most + 形容詞を使います。","子音字＋y は -ier / -iest に変化します：happy、happier、happiest。","good / better / best、bad / worse / worst などの不規則変化を覚えます。","同じ程度を比べるときは as ... as を使います。"],
      examples:["This bag is lighter than mine.","The blue building is more modern than the old library.","June was the hottest month of the year.","That was the most useful explanation in the lesson.","Her second result was better than her first.","The two rooms are as bright as each other."],
      mistakes:["誤：more easier. 正：easier。比較を表す語を二重に使わないでください。","誤：the most fastest. 正：the fastest。","二つ目の対象を示す場合は比較級の後に than を使います：taller than me。"],
      practices:[
        {q:"This road is ___ than the highway.（この道は高速道路より狭いです。）",options:["narrow","narrower","narrowest"],answer:1},
        {q:"正しい表現を選びましょう。",options:["more useful","usefuller","most useful than"],answer:0},
        {q:"It is ___ building in the town.（それは町で最も高い建物です。）",options:["the taller","the most tall","the tallest"],answer:2},
        {q:"The weather is ___ today than yesterday.（今日は昨日より天気がよいです。）",options:["good","better","best"],answer:1},
        {q:"My desk is as ___ as yours.（私の机はあなたの机と同じ幅です。）",options:["wide","wider","widest"],answer:0}
      ]
    },
    "b-prepositions-time-place":{
      topic:"日常で使う文法",
      title:"時間と場所を表す前置詞を正確に使う",
      summary:"時間や場所を表す in、on、at などの前置詞を適切に選びます。",
      explanation:"前置詞は名詞句と文のほかの部分を結び付け、時間、場所、方向などの関係を示します。時間には、時計の時刻や特定の時点に at（at 7.30、at noon）、曜日や日付に on（on Friday、on 12 May）、月・年・季節・より長い期間に in（in July、in 2026、in the morning）を使います。場所には、地点や活動場所に at（at the entrance、at work）、囲まれた空間や広い地域に in（in the room、in Malaysia）、表面に on（on the table、on the wall）を使います。これらは便利な基本パターンですが、すべての用法を網羅する規則ではありません。at home、in bed、on the bus などの定型表現はまとまりで覚えましょう。",
      points:["時計の時刻には at を使います：at 8.15、at midnight。","曜日や日付には on を使います：on Monday、on 3 August。","月、年、季節、長い期間には in を使います：in October、in 2025。","囲まれた空間や地域には in、表面には on、地点や活動場所には at を使います。","at home、in bed、on the bus などの定型表現を覚えましょう。"],
      examples:["The meeting starts at 9.00.","Our exam is on Thursday.","My sister was born in November.","The keys are on the kitchen table.","They live in Penang, in Malaysia.","I usually read on the train."],
      mistakes:["誤：in Monday. 正：on Monday。曜日には on を使います。","誤：at 2026. 正：in 2026。年には in を使います。","通常は at home と言います。機械的に at を in に置き換えないでください。"],
      practices:[
        {q:"The class begins ___ 10.30.（授業は10時30分に始まります。）",options:["in","on","at"],answer:2},
        {q:"We are travelling ___ December.（私たちは12月に旅行します。）",options:["in","on","at"],answer:0},
        {q:"Her appointment is ___ Tuesday.（彼女の予約は火曜日です。）",options:["in","on","at"],answer:1},
        {q:"The photograph is ___ the wall.（写真は壁に掛かっています。）",options:["at","on","in"],answer:1},
        {q:"一般的に自然な表現を選びましょう。",options:["in home","at home","on home"],answer:1}
      ]
    },
    "b-future-forms":{
      topic:"動詞の時制",
      title:"will・going to・現在進行形で未来を表す",
      summary:"予測、意図、その場での決定、予定に応じて未来表現を選びます。",
      explanation:"英語では未来のことを表す形式が複数あり、意味によって使い分けます。will は話している時点での決定、申し出、意見に基づく予測に使います：I’ll answer the phone；I think it will rain。be going to は以前からの意図や、現在の証拠に基づく予測に使います：We’re going to move；Look at those clouds。現在進行形は、日時や場所が決まっている個人的な予定によく使います：I’m meeting Ana at six。現在形は時刻表や固定された予定に使われます：The train leaves at eight。これらの形式は意味が重なる場合もあります。話し手が今決めたのか、前からの意図なのか、手配済みの予定なのか、時刻表なのかを考えて選びましょう。",
      points:["will はその場での決定、申し出、意見に基づく予測に使います。","be going to は以前からの意図や現在の証拠に基づく予測に使います。","現在進行形は手配済みの未来の予定に使います。","現在形は時刻表や固定された予定に使います。","時間を表す語だけでなく、話し手の意図に応じて形式を選びます。"],
      examples:["I’ll carry that box for you.","I think our team will win.","Look at the sky; it’s going to storm.","We’re having dinner with the neighbours on Saturday.","The bus leaves at 6.20 tomorrow morning.","She’s going to apply for the design course."],
      mistakes:["すでに決めている意図を表す場合、その場での決定を示す will より going to のほうが明確なことがあります。","手配済みの予定すべてに will を使わず、現在進行形も使いましょう。","when、before、as soon as などの未来を表す時間節では、通常現在形を使います：Call me when you arrive。"],
      practices:[
        {q:"電話が鳴っています。I ___ answer it.",options:["will","am going","am"],answer:0},
        {q:"Look at that dark sky! It ___.（あの暗い空を見てください。雨が降りそうです。）",options:["will raining","is going to rain","rains yesterday"],answer:1},
        {q:"We ___ the dentist at 3 p.m.; the appointment is booked.（午後3時に歯医者の予約があります。）",options:["see","are seeing","will seeing"],answer:1},
        {q:"The flight ___ at 7.45 tomorrow.（その便は明日7時45分に出発します。）",options:["leaves","is leave","will leaving"],answer:0},
        {q:"I have already decided. I ___ learn to drive.（もう決めました。運転を習うつもりです。）",options:["am going to","will to","going"],answer:0}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en})
  });
})();


/* U3.10 English permanent Lessons — Japanese translation batch 10. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const en={
    "b-adverbs-frequency":{
      topic:"日常の習慣",
      title:"頻度を表す副詞を自然な位置に置く",
      summary:"always、usually、often、sometimes、rarely、never を適切な位置で使います。",
      explanation:"頻度を表す副詞は、動作がどのくらいの頻度で起こるかを示します。always、usually、often、sometimes、rarely、never は通常、主要動詞の前に置きます：She usually walks to work。be 動詞の後には通常その後に置きます：He is often late。助動詞や情態動詞がある場合は、最初の助動詞の後に置きます：You can always ask for help；I have never visited that island。every day、once a week、twice a month などの表現は通常、節の最後に置きます。強調のために位置を変えることもありますが、基本パターンを使うと自然な文になります。never はそれ自体が否定の意味を持つため、don't や doesn't を重ねないでください。",
      points:["頻度を表す副詞は通常、主要動詞の前に置きます。","be 動詞の後に置きます：She is often busy。","助動詞や情態動詞がある場合、最初の助動詞の後に置きます。","once a week などの頻度表現は通常、文末に置きます。","never はすでに否定を表すため、別の否定語を加えません。"],
      examples:["I usually check my messages after breakfast.","They sometimes study together at the library.","Our teacher is always patient.","You can often find fresh fruit at this market.","We visit our grandparents twice a month."],
      mistakes:["誤：I go usually by bus. 正：I usually go by bus。","誤：She doesn't never eat meat. 正：She never eats meat。","be 動詞を使う通常の文では She is often tired とし、She often is tired とはしません。"],
      practices:[
        {q:"I ___ drink tea in the morning.（私は朝、たいていお茶を飲みます。）",options:["usually","am usually","usually am"],answer:0},
        {q:"He is ___ late for class.（彼は授業によく遅れます。）",options:["often","often is","does often"],answer:0},
        {q:"We have ___ seen snow.（私たちは雪を見たことがありません。）",options:["never","don't never","never don't"],answer:0},
        {q:"文末によく置かれる表現はどれですか？",options:["usually","twice a week","always"],answer:1},
        {q:"自然な英文を選びましょう。",options:["She always is kind.","She is always kind.","She is kind alwaysly."],answer:1}
      ]
    },
    "b-modal-can-could":{
      topic:"日常のコミュニケーション",
      title:"能力・許可・丁寧な依頼に can と could を使う",
      summary:"能力、可能性、許可、丁寧さに応じて can と could を選びます。",
      explanation:"can は現在の能力、可能性、くだけた許可を表します：I can swim；Can I sit here? could は過去の一般的な能力を表すことがあります：When I was six, I could read。また、依頼や許可をより丁寧に尋ねる表現にも使います：Could you help me? Could I borrow this? could は可能性や控えめな提案を表すこともあります。過去の特定の場面で実際に成功した行動を述べる場合、多くの肯定文では could より was/were able to または managed to が自然です：We managed to catch the last bus。助動詞の後には to を付けず、動詞の原形を置きます。he や she の後でも -s は付けません。",
      points:["現在の能力や可能性には can + 動詞の原形を使います。","過去の一般的な能力には could を使います。","could は依頼や許可の質問をより丁寧にします。","過去の特定の成功には was able to や managed to がよく使われます。","can / could の後に to や -s を付けません：She can drive。"],
      examples:["My brother can speak three languages.","Could you open the window, please?","When she was younger, she could run very quickly.","We managed to find the address before dark.","Can I use your charger for a moment?"],
      mistakes:["誤：She can to swim. 正：She can swim。","誤：He cans drive. 正：He can drive。","過去の一度の成功には We managed to catch the train のほうが We could catch the train より自然なことが多いです。"],
      practices:[
        {q:"My sister ___ play the violin.（私の姉はバイオリンを弾けます。）",options:["can","cans","can to"],answer:0},
        {q:"最も丁寧な依頼を選びましょう。",options:["Open the door.","Could you open the door, please?","You open door."],answer:1},
        {q:"When I was five, I ___ read simple stories.（5歳のとき、私は簡単な物語を読むことができました。）",options:["can","could","am able"],answer:1},
        {q:"We ___ reach the station just before the doors closed.（ドアが閉まる直前に駅へ着くことができました。）",options:["managed to","could to","can"],answer:0},
        {q:"___ I leave a little earlier today?（今日は少し早く帰ってもよいですか？）",options:["Could","Could to","Do could"],answer:0}
      ]
    },
    "b-imperatives-instructions":{
      topic:"日常のコミュニケーション",
      title:"命令文で分かりやすい指示を出す",
      summary:"動詞の原形、否定命令、順序を示す語を使い、指示を分かりやすくします。",
      explanation:"命令文は指示、道案内、警告、招待などに使います。肯定の命令文は動詞の原形から始めます：Turn left；Read the label。主語の you は通常、文中に書かずに省略します。否定命令文は do not または don't + 動詞の原形で作ります：Don't touch the wet paint。please を付けると依頼が柔らかくなります。話し手も含めた提案には let's + 動詞の原形を使います：Let's begin。複数の手順を説明する場合、first、next、then、finally などの語で順序を示します。命令文は直接的に響くことがあるため、特に職場や接客では丁寧さと状況に注意しましょう。",
      points:["肯定の命令文は動詞の原形から始めます。","否定命令文は don't + 動詞の原形で作ります。","主語の you は通常、省略します。","please を使うと指示や依頼が丁寧になります。","first、next、then、finally で手順の順番を示します。","話し手も含む提案には let's + 動詞の原形を使います。"],
      examples:["Please wait here for a moment.","Turn right at the traffic lights.","Don't enter the room while the floor is wet.","First, wash the vegetables; then cut them into small pieces.","Let's check the instructions before we start."],
      mistakes:["誤：To turn left at the junction. 正：Turn left at the junction。","誤：Don't to touch the switch. 正：Don't touch the switch。","命令文を丁寧な依頼として使う場合は please と適切な口調を選びましょう。"],
      practices:[
        {q:"正しい指示文を選びましょう。",options:["Turn off the lights.","To turn off the lights.","Turning off the lights."],answer:0},
        {q:"___ touch the hot surface.（熱い表面に触らないでください。）",options:["Not","Don't","Doesn't"],answer:1},
        {q:"依頼をより丁寧にする語はどれですか？",options:["Please","Never you","Must to"],answer:0},
        {q:"最後の手順を導入する語はどれですか？",options:["Finally","Because","Although"],answer:0},
        {q:"話し手も含む提案を選びましょう。",options:["Let's begin.","Begins now.","To begin."],answer:0}
      ]
    },
    "b-basic-connectors":{
      topic:"明確な文を作る",
      title:"and・but・because・so で考えをつなぐ",
      summary:"追加、対比、理由、結果を明確に示しながら関連する考えをつなぎます。",
      explanation:"接続詞は考え同士の関係を示します。and は情報の追加、but は対比、because は理由、so は結果を示します。because の後の節は理由を説明します：We stayed inside because it was raining。so の後の節は結果を示します：It was raining, so we stayed inside。二つの完全な文をカンマだけでつなぐことは避け、適切な接続詞や句読点を使いましょう。同じ二つの節を単純につなぐとき、because と so を通常は同時に使いません。毎回同じ接続詞を使うのではなく、意図した関係を表す語を選びましょう。",
      points:["関連する情報を追加するときは and を使います。","対比を示すときは but を使います。","理由や原因の前には because を使います。","結果や帰結の前には so を使います。","完全な二文をカンマだけでつなぐ comma splice を避けます。","同じ関係を示すために because と so を通常は重ねません。"],
      examples:["Lina bought bread and milk.","The room is small, but it is comfortable.","We took an umbrella because the forecast predicted rain.","The road was closed, so we took another route.","He was tired, but he finished the assignment."],
      mistakes:["誤：I was hungry, I made a sandwich. 正：I was hungry, so I made a sandwich。","誤：Because it was late, so we went home. 正：Because it was late, we went home。","because は理由、so は結果を示します。役割を逆にしないでください。"],
      practices:[
        {q:"I stayed home ___ I was unwell.（体調が悪かったので家にいました。）",options:["because","so","but"],answer:0},
        {q:"The shop was closed, ___ we returned later.（店が閉まっていたので、後でもう一度来ました。）",options:["because","so","and"],answer:1},
        {q:"The phone is old, ___ it still works well.（その電話は古いですが、まだよく動きます。）",options:["because","but","so"],answer:1},
        {q:"情報を追加する接続詞はどれですか？",options:["and","but","because"],answer:0},
        {q:"正しく接続された文を選びましょう。",options:["It was raining, we stayed inside.","It was raining, so we stayed inside.","Because it was raining, so we stayed inside."],answer:1}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en})
  });
})();


/* U3.10 English permanent Lessons — Japanese translation batch 11. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const en={
    "b-question-forms-negatives":{
      topic:"文の基礎",
      title:"疑問文と否定文を作る",
      summary:"be、do、did を使って質問し、否定を表します。",
      explanation:"英語の疑問文では、主語と助動詞の順序が変わることがよくあります。be 動詞を使う場合は、am、is、are を主語の前に置きます：Are you ready? be 以外の一般現在動詞では、I、you、we、they に do、he、she、it に does を使います。do / does の後の主要動詞は原形にします。否定文は do not / don't または does not / doesn't の後に動詞の原形を置きます。一般過去の疑問文と否定文では did / didn't を使い、主要動詞を原形に戻します。what、where、when、why、how などの疑問詞は通常、助動詞の前に置きます。疑問詞が主語そのものの場合は do-support を使いません：Who called you?",
      points:["be 動詞の yes/no 疑問文では am、is、are を主語の前に置きます。","一般現在の疑問文では I/you/we/they に do、he/she/it に does を使います。","一般現在の否定文は don't または doesn't + 動詞の原形で作ります。","一般過去の疑問文と否定文は did/didn't + 動詞の原形を使います。","do、does、did の後の主要動詞は必ず原形にします。","Who called? のような主語疑問文には do-support は不要です。"],
      examples:["Are you ready for the lesson?","Does Maya work near the station?","Where do your friends study?","He doesn't drink coffee.","Did you see the message yesterday?","We didn't visit the museum last weekend.","Who opened the window?"],
      mistakes:["誤：Does she likes tea? 正：Does she like tea。","誤：Did you went home? 正：Did you go home。","who が主語の場合は Who called you? とし、不要な did を加えないでください。"],
      practices:[
        {q:"正しい疑問文を選びましょう。",options:["Does Mia work here?","Does Mia works here?","Do Mia work here?"],answer:0},
        {q:"He ___ like coffee.（彼はコーヒーが好きではありません。）",options:["don't","doesn't","isn't"],answer:1},
        {q:"___ you call me yesterday?（昨日、私に電話しましたか？）",options:["Did","Do","Does"],answer:0},
        {q:"正しい WH 疑問文を選びましょう。",options:["Where do they live?","Where they do live?","Where does they live?"],answer:0},
        {q:"正しい主語疑問文を選びましょう。",options:["Who opened the door?","Who did opened the door?","Who does opened the door?"],answer:0}
      ]
    },
    "i-passive-voice":{
      topic:"動詞の時制",
      title:"動作を強調するときに受動態を使う",
      summary:"be + 過去分詞で受動文を作り、動作主を示す必要があるか判断します。",
      explanation:"受動態は、動作を行う人や物よりも、動作そのものや動作を受ける人・物に注意を向けます。適切な形の be 動詞 + 過去分詞で作ります。一般現在は is/are + 過去分詞、一般過去は was/were + 過去分詞、現在完了は has/have been + 過去分詞です。責任を負う人や集団が重要な場合は by + 動作主を加えます。動作主が不明、明らか、または重要でない場合は省略できます。受動態は工程説明、報告書、通知などでよく使われます。受動態だからという理由だけで時制を選ぶのではなく、出来事が起きた時点に応じて選びましょう。",
      points:["基本的な受動態の形は be + 過去分詞です。","一般現在の受動態：is/are + 過去分詞。","一般過去の受動態：was/were + 過去分詞。","現在完了の受動態：has/have been + 過去分詞。","動作を行った人や集団が重要な場合は by + 動作主を使います。","動作主が不明、明らか、または焦点でない場合は省略します。"],
      examples:["The classroom is cleaned every evening.","The bridge was built in 1998.","The invitations have been sent.","The report was prepared by the research team.","English is spoken in many countries.","The package was delivered this morning."],
      mistakes:["誤：The emails sent yesterday. 正：The emails were sent yesterday。","誤：The report was wrote. 正：The report was written。"],
      practices:[
        {q:"The bridge ___ in 1998.（この橋は1998年に建設されました。）",options:["built","was built","is building"],answer:1},
        {q:"The emails ___ every morning.（メールは毎朝確認されます。）",options:["are checked","check","is checked"],answer:0},
        {q:"正しい一般過去の受動文を選びましょう。",options:["The room cleaned yesterday.","The room was cleaned yesterday.","The room was clean yesterday."],answer:1},
        {q:"動作主を示している文を選びましょう。",options:["The portrait was painted by Lina.","The portrait was painted yesterday.","The portrait is displayed upstairs."],answer:0},
        {q:"現在完了の受動態を選びましょう。",options:["The results have published.","The results have been published.","The results are publish."],answer:1}
      ]
    },
    "a-reported-speech":{
      topic:"上級文法",
      title:"発言・質問・依頼を正確に間接話法で伝える",
      summary:"伝達動詞、適切な語順、時制や指示表現の変化を使います。",
      explanation:"間接話法は、誰かの発言をそのまま引用せずに伝える方法です。発言には said (that)、聞き手を示す場合は told + 目的語 + (that) を使います：She said that she was busy；She told us that she was busy。伝達動詞が過去形の場合、時制を一段階過去にずらすことがよくあります：現在形から過去形、現在完了から過去完了、will から would へ。代名詞や時間表現は、話し手の視点や時間の基準が変わる場合にのみ変更します。現在も真実である事実や、伝達動詞が現在形の場合は、時制の後退が不要なこともあります。yes/no 疑問文は asked + if/whether、WH 疑問文は疑問詞の後に平叙文の語順を使います。間接疑問文では do/does/did の倒置を使いません。依頼や指示は asked/told + 目的語 + to 不定詞で伝え、否定の依頼には not to を使います。伝達動詞ごとに文型が異なるため、文法パターンを確認しましょう。",
      points:["発言には said (that)、聞き手を示す場合は told + 目的語 + (that) を使います。","過去の伝達動詞では時制が後退することがよくあります：is → was、have finished → had finished、will → would。","話し手の視点が変わる場合は代名詞や時間表現を調整します。","間接的な yes/no 疑問文には asked + if/whether を使います。","間接疑問文では平叙文の語順を使います：where + 主語 + 動詞。","指示や依頼には told/asked + 目的語 + to 不定詞を使います。","否定の指示は not to + 動詞で表します。"],
      examples:["Direct: “I am tired.” → She said that she was tired.","Direct: “Where do you work?” → He asked where I worked.","Direct: “Don't touch the wire.” → She warned us not to touch the wire.","Direct: “We will arrive tomorrow.” → They said they would arrive the next day.","Direct: “Have you finished?” → He asked whether I had finished.","Direct: “Please wait here.” → The guide asked us to wait there."],
      mistakes:["誤：He asked where did I live. 正：He asked where I lived。","told の後には目的語を置きます：She told me that she was ready。","伝達する時点や視点が変わっていない場合、tomorrow を必ず the next day に変える必要はありません。"],
      practices:[
        {q:"「I am busy」と彼女は言いました。正しい間接話法を選びましょう。",options:["She said she was busy.","She said she is busy yesterday.","She told that she busy."],answer:0},
        {q:"「Where do you work?」彼は ___ と尋ねました。",options:["where did I work","where I worked","where do I work"],answer:1},
        {q:"「Don't open the door」彼女は私たちに ___ と言いました。",options:["to not opened the door","not to open the door","don't open the door"],answer:1},
        {q:"「We will arrive tomorrow」彼らは翌日に ___ と言いました。",options:["will arrive","would arrive","had arrive"],answer:1},
        {q:"「Have you finished?」彼は私が ___ かどうか尋ねました。",options:["had finished","have finished","did finished"],answer:0}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en})
  });
})();


/* U3.10 English permanent Lessons — Japanese translation batch 12. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const en={
    "i-relative-clauses":{
      topic:"複文",
      title:"限定用法と非限定用法の関係詞節で情報をつなぐ",
      summary:"who、which、that、whose を使い、人や物について正確な情報を加えます。",
      explanation:"関係詞節は名詞について情報を加えます。限定用法の関係詞節は、どの人や物を指すのかを特定し、通常コンマを使いません：The student who won the prize is my cousin。限定用法では、人に who、物に which をよく使い、that は人にも物にも使えます。whose は所有関係を示します。関係代名詞は目的語の場合には省略できますが、主語の場合には省略できません：The book (that) I borrowed was useful と The book that explains the topic is useful。非限定用法は追加情報を示し、コンマで区切ります。who、which、whose を使い、that は使いません。関係代名詞の役割と情報の種類に応じて選びましょう。",
      points:["限定用法は名詞を特定し、コンマを使いません。","非限定用法は追加情報を示し、コンマで区切ります。","人には who、物には which、所有には whose を使います。","that は多くの限定用法で使えますが、非限定用法では使いません。","目的語の関係代名詞は省略できますが、主語の関係代名詞は省略できません。"],
      examples:["The neighbour who helped us is a teacher.","The laptop that I bought last year still works well.","Mira, whose brother studies medicine, speaks three languages.","The museum, which opened in 1920, attracts many visitors.","The recipe (that) you shared was easy to follow."],
      mistakes:["誤：My aunt, that lives in Ipoh, is visiting. 正：My aunt, who lives in Ipoh, is visiting。非限定用法では that を使いません。","主語である関係代名詞を省略しないでください：The person who called left a message。","所有には whose を使います。who's は who is または who has の短縮形です。"],
      practices:[
        {q:"The artist ___ painted this picture is from Sabah.（この絵を描いた芸術家はサバ州出身です。）",options:["who","which","whose"],answer:0},
        {q:"The phone ___ I ordered arrived today.（私が注文した電話が今日届きました。）",options:["who","that","whose"],answer:1},
        {q:"正しい非限定用法の関係詞節を選びましょう。",options:["My car, that is ten years old, still runs.","My car, which is ten years old, still runs.","My car which, is ten years old, still runs."],answer:1},
        {q:"The student ___ project won is absent today.（プロジェクトが受賞した学生は今日欠席しています。）",options:["who","whose","which"],answer:1},
        {q:"関係代名詞を省略できる文はどれですか？",options:["The woman who called is waiting.","The film that we watched was funny.","The dog that lives next door is friendly."],answer:1}
      ]
    },
    "i-gerunds-infinitives":{
      topic:"動詞のパターン",
      title:"一般的な動詞の後に動名詞と不定詞を使い分ける",
      summary:"-ing 形と to 不定詞を取る動詞のパターンを理解し、意味の違いにも注意します。",
      explanation:"動名詞は名詞のように使われる -ing 形で、不定詞は to + 動詞の原形です。enjoy reading、avoid making、suggest leaving のように、動名詞が続く動詞があります。decide to go、hope to improve、plan to study のように to 不定詞が続く動詞もあります。start や begin のように、意味をほとんど変えずに両方を使える動詞もあります。一方、remember to lock the door は「鍵をかけることを忘れない」、remember locking the door は「鍵をかけたことを覚えている」という違いがあります。前置詞の後には動名詞を使います：interested in learning。構造を一語ずつ直訳するのではなく、動詞と後続パターンを一緒に覚えましょう。",
      points:["enjoy、avoid、suggest の後には動名詞がよく続きます。","decide、hope、plan の後には to 不定詞がよく続きます。","前置詞の後には -ing 形を使います：interested in learning。","start to rain / start raining のように、意味をほとんど変えず両方を使える動詞もあります。","remember doing は過去の記憶、remember to do は忘れてはいけない作業を表します。"],
      examples:["I enjoy learning new languages.","They decided to take the earlier train.","She is interested in studying architecture.","He avoided answering the difficult question.","Remember to bring your student card.","I remember meeting your teacher last year."],
      mistakes:["誤：I enjoy to swim. 正：I enjoy swimming。","誤：We discussed to change the plan. 正：We discussed changing the plan。","remember to do（作業を忘れない）と remember doing（過去の記憶）を混同しないでください。"],
      practices:[
        {q:"I enjoy ___ before breakfast.（私は朝食前に歩くのが好きです。）",options:["to walk","walking","walk"],answer:1},
        {q:"They hope ___ the project next week.（彼らは来週そのプロジェクトを終えることを望んでいます。）",options:["finishing","finish","to finish"],answer:2},
        {q:"She is interested in ___ Japanese.（彼女は日本語を学ぶことに興味があります。）",options:["learn","learning","to learning"],answer:1},
        {q:"Please remember ___ the lights before leaving.（出かける前に電気を消すのを忘れないでください。）",options:["turning off","to turn off","turn off"],answer:1},
        {q:"I remember ___ him at the conference last year.（昨年の会議で彼に会ったことを覚えています。）",options:["meeting","to meet","meet"],answer:0}
      ]
    },
    "a-paraphrase-synthesis":{
      topic:"学術的なコミュニケーション",
      title:"意味を変えずに情報を言い換え、統合する",
      summary:"考えを正確に言い換え、関連する情報源を組み合わせ、統合と複写を区別します。",
      explanation:"パラフレーズは、情報源の考えを意味を保ったまま、新しい語句と文構造で表現することです。単語をいくつか類義語に置き換えるだけでは不十分です。まず中心的な主張とその条件を理解し、元の文章を見ずに自分の構造で書き直し、最後に意味が正確か原文と比較します。統合（シンセシス）は、複数の情報源の考えを結び付け、一致、対比、発展、または研究上の空白を示します。情報源を一つずつ要約するのではなく、考えごとに整理しましょう。必要な限定、数値、出典表示を残し、自分の表現に変えても原典を引用します。情報源が実際には支持していない内容を支持しているかのように結び付けないでください。",
      points:["書き直す前に中心的な考えとその限定条件を特定します。","語句だけでなく文構造も変えます。類義語への置き換えだけでは不十分です。","情報源の確実性、条件、事実の詳細を保ちます。","統合では複数の情報源を共通点や相違点に沿って結び付けます。","完全に言い換えた場合も、情報源の考えには出典を示します。"],
      examples:["Source idea: The survey had a small sample. Paraphrase: Because relatively few people took part, the findings may not represent the wider population.","Two reports identify cost as a barrier, while a third emphasises access to reliable transport.","Although the studies use different methods, both suggest that feedback improves revision.","The evidence supports a cautious conclusion rather than a universal rule.","Taken together, the sources point to a need for longer-term research."],
      mistakes:["名詞を数語置き換えただけで文構造を残すのは、適切な言い換えではなく patchwriting です。","may、some、under these conditions など、元の主張を限定する語を削除しないでください。","表現を変えても他者の考えには出典表示が必要です。"],
      practices:[
        {q:"効果的なパラフレーズとは何ですか？",options:["Replacing every second word with a synonym.","Restating the idea in new wording and structure while preserving meaning.","Removing the source\'s qualifications."],answer:1},
        {q:"統合（シンセシス）とは何ですか？",options:["Copying several quotations in sequence.","Combining ideas from sources to show relationships.","Listing sources alphabetically."],answer:1},
        {q:"情報源が結果は「may indicate」すると述べています。確実性を保つ言い換えはどれですか？",options:["The results prove the trend.","The results might suggest a trend.","The results always cause the trend."],answer:1},
        {q:"言い換えた考えにも出典表示は必要ですか？",options:["Yes, the original idea must be credited.","No, because the wording changed.","Only if the source is a book."],answer:0},
        {q:"統合では、情報源をどのように整理すべきですか？",options:["One paragraph per source regardless of topic.","By shared ideas, contrasts or relationships.","By the length of each source."],answer:1}
      ]
    },
    "a-argument-evidence":{
      topic:"批判的読解と論理的思考",
      title:"関連する証拠で筋道の通った議論を組み立てる",
      summary:"明確な主張を立て、証拠と理由付けを結び付け、限界や反論にも対応します。",
      explanation:"強い議論は、検討や反証が可能な焦点の定まった主張から始まります。信頼できるデータ、例、専門家の分析など、関連性のある証拠で主張を支え、その証拠がなぜ主張を裏付けるのか説明します。証拠を示すだけでは理由付けは明確になりません。観察と解釈、相関関係と因果関係を区別します。情報源の信頼性、方法、日付、標本、潜在的な偏りを検討しましょう。重要な反論を公平に取り上げたうえで、自分の立場がなぜ説得力を保つのか、またはどこに限定が必要なのかを説明します。結論は証拠から導き、証拠が支えられる範囲を超えないようにします。",
      points:["質問に直接答える、焦点の定まった主張を述べます。","根拠のない断言ではなく、関連性と信頼性のある証拠を使います。","各証拠と主張のつながりを説明します。","相関関係と因果関係、事実と解釈を区別します。","重要な限界や反論を認めます。","結論を証拠の範囲内に保ちます。"],
      examples:["Claim: Flexible start times may reduce commuting pressure. Evidence: The trial recorded fewer peak-hour arrivals. Reasoning: Staggered schedules shifted some journeys outside the busiest period.","The study supports an association, but its design does not establish that one factor caused the other.","A small sample limits how confidently the findings can be applied to other groups.","Critics argue that the policy costs too much; however, the evaluation also measures long-term savings.","The available evidence supports a local improvement, not a universal guarantee."],
      mistakes:["統計は文脈がなければ誤解を招くことがあります。必要に応じて出典、標本、調査期間を示します。","相関関係を因果関係の証明として扱わないでください。","反論を誇張して退けず、相手の立場を正確に示します。"],
      practices:[
        {q:"最も明確で議論可能な主張を選びましょう。",options:["This topic is interesting.","The city should extend bus services because current routes leave several districts underserved.","Buses are vehicles."],answer:1},
        {q:"調査で二つの変数が同時に増えました。何が結論できますか？",options:["One definitely causes the other.","They are associated; causation needs further evidence.","The result is meaningless."],answer:1},
        {q:"論理的な段落では、証拠の後に何を加えるべきですか？",options:["An explanation of how it supports the claim.","An unrelated personal story.","A new claim with no link."],answer:0},
        {q:"限界を認める理由は何ですか？",options:["To make the argument unclear.","To show the scope and strength of the evidence accurately.","To avoid using evidence."],answer:1},
        {q:"慎重で適切な結論を選びましょう。",options:["This small trial proves the policy works everywhere.","The trial suggests benefits in this setting, but broader testing is needed.","The policy has no possible drawbacks."],answer:1}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en})
  });
})();


/* U3.10 English permanent Lessons — Japanese translation batch 13. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const en={
    "b-countable-uncountable":{
      topic:"名詞",
      title:"可算名詞と不可算名詞を正しく使う",
      summary:"名詞を数えられるかどうかに応じて、冠詞や数量を表す語を選びます。",
      explanation:"可算名詞には単数形と複数形があります：one apple、two apples。単数可算名詞には a/an、複数可算名詞には many/few を使います。不可算名詞には通常複数形がなく、a/an も付けません：water、advice、information。不可算名詞には much/little を使い、some/any は可算・不可算の両方に使えます。不可算名詞を数える場合は a piece of advice、two bottles of water のような単位表現を使います。",
      points:["単数可算名詞には a/an を使います。","複数可算名詞には many/few を使います。","不可算名詞には much/little を使います。"],
      examples:["Use a unit phrase to count uncountable items.","Apples are countable; rice is uncountable.","She gave me a useful piece of advice."],
      mistakes:["水を2本ください：two bottles of water。","誤：an information. 正：some information。"],
      practices:[
        {q:"このレッスンのポイントに合う表現を選びましょう。",options:["many books","much books","a books"],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "b-articles-a-an-the":{
      topic:"限定詞",
      title:"a・an・the を正確に選ぶ",
      summary:"名詞が一般的なものか、特定のものか、初めて話題にするものかを冠詞で示します。",
      explanation:"子音の音で始まる単数可算名詞の前には a、母音の音で始まる場合は an を使います：a university、an hour。聞き手が特定の人や物を識別できる場合や、文脈上唯一のものを指す場合は the を使います。複数名詞や不可算名詞を一般的に述べる場合は冠詞を付けません：Books are useful；water is essential。冠詞の選択はつづりだけでなく、音と意味に基づきます。",
      points:["a/an は最初の文字ではなく最初の音で選びます。","特定できる名詞には the を使います。","複数名詞や不可算名詞を一般的に述べる場合は冠詞を使いません。"],
      examples:["Remember fixed sound examples such as a university and an hour.","I saw a bird. The bird was blue.","She studies at a university."],
      mistakes:["hour は母音の音で始まるため an hour と言います。","誤：an university. 正：a university。"],
      practices:[
        {q:"このレッスンのポイントに合う表現を選びましょう。",options:["an university","a university","the university (general)"],answer:1},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "b-past-continuous":{
      topic:"動詞の時制",
      title:"過去進行形で過去に進行中だった動作を表す",
      summary:"過去のある時点で続いていた動作には was/were + -ing を使い、途中で起きた出来事には過去形を組み合わせます。",
      explanation:"過去進行形は was/were + -ing で作ります。過去の特定の時点で進行中だった動作を表します：At nine, I was studying。進行中の動作を中断した完了済みの出来事には過去形を使います：I was studying when the lights went out。while は長く続く背景の動作を導入し、when は短い出来事を導入することがよくあります。二つの過去進行形を使い、同時に進んでいた動作を表すこともできます。",
      points:["was/were + 動詞-ing で時制を作ります。","背景として続いていた動作には過去進行形を使います。","完了した中断の出来事には過去形を使います。"],
      examples:["Use while and when according to the relationship between actions.","I was cooking when the phone rang.","They were walking at eight last night."],
      mistakes:["読書をしている間、弟は絵を描いていました：While I was reading, my brother was drawing。","誤：I were sleeping. 正：I was sleeping。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["They was waiting.","They were waiting.","They waiting."],answer:1},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "b-possessives-pronouns":{
      topic:"代名詞",
      title:"所有形容詞と所有代名詞を使い分ける",
      summary:"my、your、his、her、its、our、their と mine、yours、his、hers、ours、theirs の違いを理解します。",
      explanation:"所有形容詞は名詞の前に置きます：my bag、their house。所有代名詞は名詞句を置き換え、単独で使います：The bag is mine；the house is theirs。所有代名詞の直後に名詞を置きません。its は所有を表し、it's は it is または it has の短縮形です。名詞の所有を示す場合は、the teacher's desk のようにアポストロフィ + s を使うことがよくあります。",
      points:["所有形容詞は名詞の前に置きます。","所有代名詞は後ろに名詞を置かずに使います。","its は所有を表し、it's は短縮形です。"],
      examples:["Use apostrophe-s for many singular noun possessors.","This is her notebook; that one is hers.","Their seats are near ours."],
      mistakes:["その猫は自分の足を傷つけました：The cat hurt its paw。","誤：This book is my. 正：This book is mine。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["This pencil is my.","This pencil is mine.","This pencil is me."],answer:1},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "i-present-perfect-experience":{
      topic:"動詞の時制",
      title:"現在完了形でこれまでの経験を表す",
      summary:"具体的な終了時点を示さず、現在につながる経験には have/has + 過去分詞を使います。",
      explanation:"現在完了形は過去の経験を現在と結び付けます：I have visited Japan。人生経験について質問したり述べたりするとき、ever や never とよく使います。終了した時点を示す場合は過去形を使います：I visited Japan in 2022。been to は訪問を終えた経験を表すことが多く、gone to はその人がまだ出先にいることを意味する場合があります。時点が特定されているか、期間が現在につながっているかに応じて時制を選びましょう。",
      points:["have/has + 過去分詞で現在完了形を作ります。","人生経験を尋ねる場合は ever、経験がないことを表す場合は never を使います。","終了した時点を示す場合は過去形を使います。"],
      examples:["Distinguish been to from gone to in context.","Have you ever tried scuba diving?","She has never flown alone."],
      mistakes:["私たちは昨年ランカウイを訪れました：We visited Langkawi last year。","誤：I have seen him yesterday. 正：I saw him yesterday。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["Have you ever eaten sushi?","Did you ever ate sushi?","Have you ever eat sushi?"],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "i-past-perfect":{
      topic:"動詞の時制",
      title:"過去完了形で二つの過去の出来事の先後を示す",
      summary:"過去の二つの出来事のうち、先に起きた出来事には had + 過去分詞を使います。",
      explanation:"過去完了形は had + 過去分詞で作ります。過去の基準時点より前に起きた出来事を示します：The train had left before we reached the station。後に起きた出来事には通常、過去形を使います。順序が重要な場合や、それだけでは明らかでない場合に過去完了形を使い、過去の物語のすべての出来事に自動的に使う必要はありません。already、by the time、before などの時間表現が関係を示す手がかりになります。",
      points:["had + 過去分詞で形を作ります。","先に起きた過去の出来事に過去完了形を使います。","後の基準となる出来事には過去形を使います。"],
      examples:["Use it when the sequence needs clarification.","By noon, they had finished the report.","I had locked the door before I left."],
      mistakes:["彼女はその旅行まで雪を見たことがありませんでした：She had never seen snow until that trip。","誤：The bus had leave. 正：The bus had left。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["They had finished before we arrived.","They have finish before we arrived.","They had finish before we arrived."],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "i-conditionals-zero-first":{
      topic:"条件文",
      title:"ゼロ条件文と第一条件文を使い分ける",
      summary:"一般的な真実にはゼロ条件文、現実的な未来の可能性には第一条件文を使います。",
      explanation:"ゼロ条件文は、事実や規則的な結果を表すため、if + 現在形を両方の節で使います：If water reaches 100°C, it boils。第一条件文は、現実的な未来の可能性を表すため、if 節に現在形、主節に will + 動詞の原形を使います：If it rains, we will stay inside。通常、if 節の中に will を直接置きません。if 節は文頭にも文末にも置けます。文頭に置く場合はコンマを使います。",
      points:["一般的な真実には両方の節で現在形を使います。","現実的な未来の結果には主節で will + 動詞の原形を使います。","標準的な第一条件文では if 節に will を通常使いません。"],
      examples:["Use a comma when the if-clause comes first.","If you heat ice, it melts.","If we leave now, we will arrive on time."],
      mistakes:["十分な光があれば植物は育ちます：Plants grow if they receive enough light。","誤：If it will rain, we will cancel. 正：If it rains, we will cancel。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["If she studies, she will improve.","If she will study, she improves.","If she studied, she will improve."],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en})
  });
})();


/* U3.10 English permanent Lessons — Japanese translation batch 14. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const en={
    "i-passive-present-past":{
      topic:"態",
      title:"現在形と過去形の受動文を作る",
      summary:"動作主よりも動作や結果が重要な場合は be + 過去分詞を使います。",
      explanation:"受動態は適切な形の be 動詞 + 過去分詞で作ります。規則的または現在の工程には現在形の受動態を使います：Coffee is grown in many countries。過去に完了した動作には過去形の受動態を使います：The bridge was built in 1998。動作を行った人や物が重要な場合に限り、by + 動作主を加えます。受動態は、工程や影響を受ける対象に焦点を置く報告書、指示、正式な文章で役立ちます。",
      points:["be + 過去分詞で受動態を作ります。","be 動詞を時制と主語に一致させます。","有用な場合にのみ by + 動作主を使います。"],
      examples:["Passive voice highlights the action or affected subject.","The forms are checked every morning.","The road was repaired last week."],
      mistakes:["そのメールはマネージャーによって送信されました：The email was sent by the manager。","誤：The room cleaned yesterday. 正：The room was cleaned yesterday。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["The report was completed yesterday.","The report completed yesterday.","The report is complete yesterday."],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "i-reported-speech-statements":{
      topic:"間接話法",
      title:"適切な時制変化を使って発言を伝える",
      summary:"伝達動詞を使い、伝える状況が後の時点になる場合は代名詞、時間表現、時制を調整します。",
      explanation:"直接話法は話し手の言葉をそのまま示します。間接話法は引用符を使わずに意味を伝えます：「I am tired」は She said (that) she was tired になります。伝達動詞が過去形の場合、現在形が過去形に、will が would に、can が could に一段階後退することがよくあります。新しい視点に合わせて代名詞や時間表現を調整します。発言が今も真実である場合や、伝達動詞が現在形の場合は、時制を後退させないこともあります。",
      points:["said または正しい目的語の形を伴う told を使います。","過去の伝達動詞の後では、一般的な現在形を一段階過去にします。","新しい視点に合わせて代名詞と時間表現を調整します。"],
      examples:["Do not backshift automatically when the statement remains true.","“I am busy.” → He said he was busy.","“We will return.” → They said they would return."],
      mistakes:["「I can swim」は She said she could swim になります。","誤：She said me she was tired. 正：She told me she was tired。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["She said she was ready.","She said she is ready yesterday.","She told that she ready."],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "i-gerund-after-prepositions":{
      topic:"動詞のパターン",
      title:"前置詞の後に動名詞を使う",
      summary:"前置詞の後には動詞の原形や不定詞ではなく、名詞または -ing 形を置きます。",
      explanation:"動詞が前置詞の後に続く場合は -ing 形を使います：interested in learning、good at drawing、before leaving。look forward to meeting you のように前置詞で終わる複合表現も含まれます。この場合の to は不定詞の印ではなく前置詞です。前置詞の後には名詞や代名詞を置くこともできます。形容詞＋前置詞、動詞＋前置詞のよく使われる組み合わせをまとまりで覚えましょう。",
      points:["前置詞の後には動詞-ing を使います。","look forward to の to は前置詞です。","前置詞の後には名詞や代名詞も置けます。"],
      examples:["Learn common preposition patterns as chunks.","She is interested in learning Japanese.","Thank you for helping us."],
      mistakes:["ご連絡をお待ちしています：I look forward to hearing from you。","誤：interested in learn. 正：interested in learning。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["She is good at drawing.","She is good at draw.","She is good at to draw."],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "a-inversion-emphasis":{
      topic:"上級構文",
      title:"正式な英語で倒置を使って強調する",
      summary:"否定や制限を表す表現の後では、助動詞を主語の前に置きます。",
      explanation:"正式で強調的な英語では、節の冒頭に否定または制限表現を置くと、主語と助動詞を倒置することがあります：Rarely have I seen such care。Never did the team give up。助動詞がない場合は do/does/did を補います。Not only、Under no circumstances、Only after などの後にも同様の形を使います。倒置は強調された構文なので、通常の中立的な文ではなく、正式な文章や意図的な修辞表現で選択的に使います。",
      points:["否定表現を文頭に置いた後は助動詞と主語を倒置します。","節に助動詞がない場合は do-support を使います。","did の後には動詞の原形を使います。"],
      examples:["Use inversion selectively for emphasis and formality.","Rarely have we encountered such a problem.","Under no circumstances should the files be shared."],
      mistakes:["審査の後で初めて、チームは報告書を公開しました：Only after the review did the team publish the report。","誤：Never I have seen this. 正：Never have I seen this。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["Rarely have I seen such skill.","Rarely I have seen such skill.","Rarely did I saw such skill."],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "a-subjunctive-formal":{
      topic:"正式な文法",
      title:"正式な提案で要求・提案を表す仮定法現在を使う",
      summary:"正式な that 節で、提案、要求、必要性を表す語の後には動詞の原形を使います。",
      explanation:"仮定法現在は recommend、insist、essential、important などの動詞や表現の後に続く正式な that 節で使われます：They recommended that he attend。三人称単数の主語の後でも動詞は原形のままです。イギリス英語では should + 動詞の原形もよく使われます：They recommended that he should attend。このパターンでは動詞に -s を付けません。正式な方針、提案書、専門的な文章でよく使われます。",
      points:["仮定法のパターンでは recommend/insist that の後に動詞の原形を使います。","he/she/it の場合も動詞に -s を付けません。","イギリス英語では should + 動詞の原形もよく使われます。"],
      examples:["Recognise this structure in formal documents.","The committee recommended that she apply.","It is essential that every member be informed."],
      mistakes:["彼らは規則を変更せずに維持するよう強く求めました：They insisted that the rule remain unchanged。","誤：They suggested that he attends. 正：They suggested that he attend。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["They requested that he be present.","They requested that he is present.","They requested that he was present."],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "a-cleft-sentences":{
      topic:"情報構造",
      title:"分裂文で重要な情報に焦点を当てる",
      summary:"it 分裂文と wh 分裂文を使って、メッセージの特定の部分を強調します。",
      explanation:"分裂文は一つのメッセージを二つの節に分け、強調したい部分を目立たせます。it 分裂文は It is/was + 焦点となる要素 + that/who の形です：It was Maya who found the error。wh 分裂文は What で始まる節を使います：What we need is a clearer plan。強調する要素を慎重に選び、主語と動詞の一致、時制を保ちましょう。分裂文は対比、訂正、意図的な強調に役立ちます。",
      points:["it 分裂文で人、時間、場所、物に焦点を当てます。","wh 分裂文で重要なことや必要なことを示します。","関係詞節の文法構造を完全に保ちます。"],
      examples:["Use clefts for purposeful emphasis, not every sentence.","It was the final paragraph that confused readers.","What the team needs is more time."],
      mistakes:["違いを生むのはタイミングです：It is the timing that makes the difference。","誤：It was Maya which found it. 正：It was Maya who found it。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["It was the editor who noticed the error.","It was the editor which noticed the error.","It the editor was who noticed the error."],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "a-hedging-academic":{
      topic:"学術的な文章",
      title:"適切な確実性を表すために主張を控えめにする",
      summary:"助動詞、報告動詞、副詞を使って、証拠を誇張せずに示します。",
      explanation:"学術的・専門的な文章では、証拠と解釈を区別することがよくあります。may、might、appears to、suggests、possibly などの表現は、確実性が限られていることを示します。The results prove the theory と The results suggest that the theory may be valid を比べてみましょう。主張の強さを証拠に合わせて選びます。直接確認されている事柄まで弱める必要はありません。曖昧な表現ではなく、慎重な言葉遣いを正確な出典と明確な理由付けに組み合わせます。",
      points:["確実性ではなく可能性を示すために may/might を使います。","証拠が主張を支持するものの証明には至らない場合、suggest/indicate を使います。","必要に応じて調査結果の適用範囲を限定します。"],
      examples:["Match the strength of wording to the quality of evidence.","The findings may indicate a link between the variables.","This pattern appears to be more common in larger samples."],
      mistakes:["証拠は改善の可能性を示唆しています：The evidence suggests a possible improvement。","誇張：This proves all users behave alike。より適切：This may suggest a broader pattern。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["The findings may suggest a relationship.","The findings prove every possible cause.","The findings definitely explain all cases."],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    },
    "a-parallel-structure":{
      topic:"文体と構文",
      title:"複雑な列挙で並列構造を保つ",
      summary:"接続される語、句、節の文法形式をそろえます。",
      explanation:"並列構造は複雑な文を読みやすくします。and、or、または対になる接続表現で結ばれた要素は、同じ文法形式にします：She enjoys reading, writing and editing。both...and、either...or、neither...nor、not only...but also の後でも構造をそろえます。文章を見直すときは、意味だけでなく各要素の文法的な形を比べましょう。並列構造は報告書、発表、説得的な文章の明確さを高めます。",
      points:["接続する要素の文法形式をそろえます。","列挙する動詞の形を並列に保ちます。","対になる接続詞の後でもバランスを保ちます。"],
      examples:["Check each item’s grammatical shape when editing.","The role requires planning, organising and reporting.","She is not only skilled but also patient."],
      mistakes:["その提案は明確で、実用的で、費用も手頃です：The proposal is clear, practical and affordable。","誤：He likes reading, to swim and cycling。すべての形式をそろえましょう。"],
      practices:[
        {q:"このレッスンのポイントに合う文を選びましょう。",options:["The role involves planning, writing and presenting.","The role involves planning, to write and presenting.","The role involves to plan, writing and present."],answer:0},
        {q:"レッスンの規則に最もよく従っている説明を選びましょう。",options:["このレッスンで説明した形とパターンを使う。","文法的な文脈を無視する。","つづりだけで形を選ぶ。"],answer:0},
        {q:"最初に何を確認すべきですか？",options:["意味と文法上の役割。","文の長さだけ。","最初の文字だけ。"],answer:0},
        {q:"最も信頼できる方法を選びましょう。",options:["パターンを適用し、節全体を確認する。","文脈を確認せず形を写す。","補足語を削除する。"],answer:0},
        {q:"このレッスンのパターンが重要なのはなぜですか？",options:["意味と文法がより明確になるから。","すべての文が長くなるから。","文脈が不要になるから。"],answer:0}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en})
  });
})();


/* U3.10 English permanent Lessons — Japanese translation batch 15; practice prompts localised with source-language target forms retained. */
(() => {
  const current=window.SWIFT_LESSON_TRANSLATIONS_JA||{};
  const en={
    "b-subject-object-pronouns":{
      topic:"代名詞",
      title:"主格代名詞と目的格代名詞を使い分ける",
      summary:"主語には主格代名詞を、動詞や前置詞の後には目的格代名詞を使います。",
      explanation:"主格（I、he、she、we、they）は通常、動作を行う主語になります。目的格（me、him、her、us、them）は動作を受ける目的語になったり、前置詞の後に置かれたりします。丁寧さだけでなく、文法上の役割に基づいて選びましょう。複数の人を並べた表現では、ほかの名詞を一度取り除いて代名詞だけで文を確認すると判断しやすくなります。",
      points:["形を選ぶ前に文法上の役割を特定します。","文全体で同じパターンを一貫して使います。","代名詞が意味や強調に与える影響を確認します。","文脈と伝えたい内容に合う形を選びます。","文全体を見直し、明確で正確か確認します。"],
      examples:["She called me after class.","Between you and me, the plan is risky.","My brother and I are ready.","The teacher spoke to them.","They invited him and us."],
      mistakes:["音だけで形を選ばず、文法上の役割を確認しましょう。","似た構造のパターンを確認せずに当てはめないでください。","意図した意味が不明確な文は修正しましょう。"],
      practices:[
        {q:"___ called me after class.（彼女は授業の後、私に電話しました。）",options:["She","Her","Hers"],answer:0},
        {q:"The teacher spoke to ___.（先生は彼らに話しかけました。）",options:["they","them","their"],answer:1},
        {q:"Between you and ___, the plan is risky.（あなたと私の間だけの話ですが、この計画は危険です。）",options:["I","me","mine"],answer:1},
        {q:"My brother and ___ are ready.（兄と私は準備ができています。）",options:["I","me","mine"],answer:0},
        {q:"They invited ___ and us.（彼らは彼と私たちを招待しました。）",options:["he","him","his"],answer:1}
      ]
    },
    "b-there-is-are":{
      topic:"文型",
      title:"there is と there are を使う",
      summary:"存在を表すとき、後に続く名詞に there is / there are を一致させます。",
      explanation:"単数名詞または不可算名詞には there is、複数名詞には there are を使います。疑問文では is/are を前に出します：Are there any seats? 否定文には isn't/aren't を使います。近くにある別の語句ではなく、後に続く名詞に動詞を一致させましょう。",
      points:["文法上の機能を特定してから形を選びます。","文全体でパターンを一貫して使います。","構造が意味や強調に与える影響を確認します。","文脈と伝えたい内容に合う形を選びます。","文全体を見直し、明確で正確か確認します。"],
      examples:["There is a book on the desk.","There is some milk in the fridge.","There are three windows in the room.","Are there any seats left?","There aren't enough chairs."],
      mistakes:["be 動詞の形を近くの語ではなく、後に続く名詞に一致させます。","疑問文では Are there...? の語順を使います。","不可算名詞には there is を使います。"],
      practices:[
        {q:"___ a book on the desk.（机の上に本が一冊あります。）",options:["There is","There are","There be"],answer:0},
        {q:"___ three windows in the room.（部屋には窓が三つあります。）",options:["There is","There are","It is"],answer:1},
        {q:"___ any seats left?（まだ席は残っていますか？）",options:["Is there","Are there","There are"],answer:1},
        {q:"There ___ enough chairs.（椅子が十分にありません。）",options:["isn't","aren't","doesn't"],answer:1},
        {q:"There ___ some milk in the fridge.（冷蔵庫に牛乳が少しあります。）",options:["are","is","be"],answer:1}
      ]
    },
    "i-future-perfect-continuous":{
      topic:"動詞の時制",
      title:"未来完了形と未来完了進行形を使い分ける",
      summary:"未来のある時点までに完了する結果と、その時点まで続く活動を区別します。",
      explanation:"未来の時点より前に完了することには will have + 過去分詞を使います。未来の時点までの継続時間を強調するには will have been + -ing を使います。by は基準となる未来の時点を導入することがよくあります。完了を示すのか、継続時間を示すのかに応じて選びましょう。",
      points:["未来の基準時点より前の完了には will have + 過去分詞を使います。","継続時間を強調するには will have been + -ing を使います。","by は未来の基準時点を示すことがよくあります。","完了と継続時間のどちらを強調するかで形式を選びます。","未来の基準時点と動作の関係を確認します。"],
      examples:["By Friday, I will have finished the draft.","They will have moved by next month.","By noon, she will have been driving for six hours.","Will you have completed the course by then?","In May, we will have been living here for a decade."],
      mistakes:["完了には will have finished、継続時間には will have been working を使います。","will have been の後には動詞-ing を置きます。","by が示す未来の時点を確認しましょう。"],
      practices:[
        {q:"By Friday, I ___ the draft.（金曜日までに草稿を書き終えています。）",options:["will have finished","will have been finishing","will finish"],answer:0},
        {q:"By noon, she ___ for six hours.（正午までに彼女は6時間運転し続けていることになります。）",options:["will have driven","will have been driving","will be driving"],answer:1},
        {q:"By next month, they ___ to a new house.（来月までに、彼らは新しい家へ引っ越しているでしょう。）",options:["will have moved","will have been moving","will move"],answer:0},
        {q:"Will you ___ the course by then?（その時までにコースを修了していますか？）",options:["have completed","have been completing","completed"],answer:0},
        {q:"In May, we ___ here for ten years.（5月で、ここに住み始めて10年になります。）",options:["will have lived","will have been living","will be living"],answer:1}
      ]
    },
    "i-modal-deduction":{
      topic:"助動詞",
      title:"must・might・can't で推量を表す",
      summary:"現在または過去の状況について、確信の度合いを助動詞で示します。",
      explanation:"must は強い肯定的推量、might/may/could は可能性、can't は強い否定的推量を表します。現在の推量は modal + 動詞の原形、過去の推量は modal + have + 過去分詞で作ります。これらは義務ではなく、話し手の判断を表します。",
      points:["確信度の高い肯定的推量には must を使います。","可能性には might/may/could を使います。","強い否定的推量には can't を使います。","過去の推量には modal + have + 過去分詞を使います。","推量と義務を表す用法を区別します。"],
      examples:["The lights are on; they must be home.","She might know the answer.","That can't be the correct address.","He must have forgotten the meeting.","They may have taken the earlier train."],
      mistakes:["must は常に義務を表すわけではなく、強い推量にも使います。","過去の推量では must have forgotten の形を使います。","可能性を示す might と確信を示す must を混同しないでください。"],
      practices:[
        {q:"電気がついています。They ___ be home.",options:["must","might","can't"],answer:0},
        {q:"答えを知っている可能性を表す語を選びましょう。",options:["must","might","can't"],answer:1},
        {q:"住所が違います。その住所は正しいはずがありません。That ___ be the correct address.",options:["must","might","can't"],answer:2},
        {q:"彼は会議を忘れたに違いありません。He ___ have forgotten the meeting.",options:["must","might","can't"],answer:0},
        {q:"以前の電車に乗った可能性を表す表現を選びましょう。",options:["must have taken","may have taken","can't have taken"],answer:1}
      ]
    },
    "i-question-tags":{
      topic:"疑問文",
      title:"付加疑問文を正確に作る",
      summary:"短い付加疑問文を加えて、情報を確認したり同意を求めたりします。",
      explanation:"肯定文には通常、否定の付加疑問文を付け、否定文には肯定の付加疑問文を付けます。助動詞または情態動詞を繰り返し、代名詞を使います。助動詞がない場合は do/does/did を使います。I'm late, aren't I? や Let's begin, shall we? のような特別な形も覚えましょう。",
      points:["肯定文には通常、否定の付加疑問文を付けます。","否定文には肯定の付加疑問文を付けます。","元の文の助動詞や情態動詞を繰り返します。","助動詞がない場合は do/does/did を使います。","I'm... や Let's... の特別な形を覚えます。"],
      examples:["You are coming, aren't you?","She doesn't drive, does she?","They finished early, didn't they?","I'm next, aren't I?","Let's take a break, shall we?"],
      mistakes:["肯定文と否定文の極性を逆にします。","一般動詞の過去形には did を使います。","Let's の付加疑問文には shall we? を使います。"],
      practices:[
        {q:"You are coming, ___?（来ますよね？）",options:["aren't you","are you","don't you"],answer:0},
        {q:"She doesn't drive, ___?（彼女は運転しませんよね？）",options:["does she","doesn't she","is she"],answer:0},
        {q:"They finished early, ___?（彼らは早く終えましたよね？）",options:["didn't they","did they","don't they"],answer:0},
        {q:"I'm next, ___?（次は私ですよね？）",options:["amn't I","aren't I","am I"],answer:1},
        {q:"Let's take a break, ___?（休憩しましょうか？）",options:["will we","shall we","do we"],answer:1}
      ]
    },
    "i-relative-pronoun-omission":{
      topic:"関係詞節",
      title:"文法上可能な場合に関係代名詞を省略する",
      summary:"限定用法の関係詞節で who、which、that を省略できる場合を理解します。",
      explanation:"関係代名詞が目的語の場合は省略できることがよくあります：The film (that) we watched。主語の場合は通常、省略しません：The person who called。コンマで区切られた非限定用法では関係代名詞を省略しないでください。まず関係代名詞の文法上の役割を特定しましょう。",
      points:["目的語の関係代名詞は省略できることがよくあります。","主語の関係代名詞は通常、省略できません。","コンマを使う非限定用法では省略しません。","省略する前に関係代名詞の役割を確認します。","文全体の意味が明確か確認します。"],
      examples:["The book I borrowed is overdue.","The student who won is my cousin.","The laptop that she bought is lightweight.","Mr Tan, who teaches chemistry, is retiring.","The song we heard was unfamiliar."],
      mistakes:["主語である関係代名詞は省略しないでください。","コンマで区切られた非限定用法では関係代名詞を残します。","目的語の関係代名詞を省略しても意味が明確か確認します。"],
      practices:[
        {q:"The film ___ we watched was funny.（私たちが見た映画は面白かったです。）",options:["that","who","whose"],answer:0},
        {q:"The woman ___ called is waiting.（電話をくれた女性が待っています。）",options:["who","which","whose"],answer:0},
        {q:"コンマを使う非限定用法の正しい形を選びましょう。",options:["My car, that is ten years old, still runs.","My car, which is ten years old, still runs.","My car, what is ten years old, still runs."],answer:1},
        {q:"The person ___ I met yesterday was friendly.（昨日会った人は親切でした。）",options:["who","which","whose"],answer:0},
        {q:"The dog ___ lives next door is friendly.（隣に住む犬は人懐こいです。）",options:["that","who","whom"],answer:0}
      ]
    },
    "i-participle-adjectives":{
      topic:"形容詞",
      title:"-ed 形容詞と -ing 形容詞を区別する",
      summary:"感情を感じる人には -ed 形容詞、その感情を引き起こす物事には -ing 形容詞を使います。",
      explanation:"多くの -ed 形容詞は、bored、interested、confused のように人が感じる状態を表します。-ing 形容詞は boring、interesting、confusing のように、その感情を引き起こす原因を表すことがよくあります。誰が感情を経験し、何がそれを引き起こすのかを確認しましょう。この違いは語形だけでなく意味に基づきます。",
      points:["感情を感じている人には -ed 形容詞を使います。","感情を引き起こす物事には -ing 形容詞を使います。","主語が感情を経験しているのか、原因なのかを確認します。","語形だけでなく文脈で選びます。","文全体の意味が自然か確認します。"],
      examples:["I was bored during the lecture.","The lecture was boring.","She is interested in astronomy.","The documentary is fascinating.","We felt confused by the instructions."],
      mistakes:["人の感情には bored、退屈さを引き起こす物事には boring を使います。","interested と interesting を混同しないでください。","文脈の中で感情を感じる人と原因を区別します。"],
      practices:[
        {q:"I was ___ during the lecture.（講義中、私は退屈していました。）",options:["bored","boring","bore"],answer:0},
        {q:"The lecture was ___.（その講義は退屈でした。）",options:["bored","boring","bore"],answer:1},
        {q:"She is ___ in astronomy.（彼女は天文学に興味があります。）",options:["interested","interesting","interest"],answer:0},
        {q:"The documentary is ___.（そのドキュメンタリーはとても魅力的です。）",options:["fascinated","fascinating","fascinate"],answer:1},
        {q:"We felt ___ by the instructions.（私たちは説明に混乱しました。）",options:["confusing","confused","confuse"],answer:1}
      ]
    },
    "i-used-to-would":{
      topic:"過去の習慣",
      title:"used to と would で過去の習慣を表す",
      summary:"過去の状態や習慣には used to、繰り返された過去の動作には would を使います。",
      explanation:"used to + 動詞の原形は、現在は続いていない過去の習慣や状態を表します。would + 動詞の原形は、特に物語の中で繰り返された過去の動作を表しますが、know や own などの状態には通常使いません。be used to + 名詞/-ing は「慣れている」という別の構造です。",
      points:["過去の習慣や状態には used to を使います。","would は繰り返された過去の動作を表します。","状態動詞には通常 would を使いません。","be used to + 名詞/-ing は「慣れている」を表します。","文脈と意味に応じて構造を選びます。"],
      examples:["I used to be shy.","We would play outside after school.","She used to own a small shop.","He is used to working nights.","Every winter, they would travel north."],
      mistakes:["過去の状態には used to を使い、would を通常使いません。","be used to working は「夜勤に慣れている」という意味です。","used to と be used to を混同しないでください。"],
      practices:[
        {q:"I ___ be shy.（私は以前、内気でした。）",options:["used to","would","am used to"],answer:0},
        {q:"We ___ play outside after school.（私たちは放課後によく外で遊んだものです。）",options:["are used to","would","will"],answer:1},
        {q:"She ___ own a small shop.（彼女は以前、小さな店を所有していました。）",options:["would","used to","is used to"],answer:1},
        {q:"He is ___ working nights.（彼は夜勤に慣れています。）",options:["use to","would","used to"],answer:2},
        {q:"Every winter, they ___ travel north.（毎冬、彼らは北へ旅行したものです。）",options:["used","are used to","would"],answer:2}
      ]
    },
    "i-causative-have-get":{
      topic:"使役構文",
      title:"have と get で人に何かをしてもらうことを表す",
      summary:"自分以外の人に手配して作業やサービスを行ってもらうことを説明します。",
      explanation:"have + 目的語 + 過去分詞は、サービスを手配することを表します：I had my phone repaired。get + 目的語 + 過去分詞も同様で、やや口語的です。have + 人 + 動詞の原形は、人に指示して何かをしてもらうことを表します。主語自身が必ずしも動作を行うわけではありません。",
      points:["have + 目的語 + 過去分詞でサービスを手配します。","get + 目的語 + 過去分詞も同様の意味で使います。","have + 人 + 動詞の原形で人に作業を依頼します。","主語自身が動作を行うとは限りません。","過去分詞と動詞の原形の違いを確認します。"],
      examples:["We had the air conditioner serviced.","He got his passport renewed.","I had the mechanic inspect the brakes.","She got the assistant to print the forms.","They are having the roof repaired."],
      mistakes:["have my suit tailored はスーツを仕立ててもらうという意味です。","have + 人 + 動詞の原形と have + 物 + 過去分詞を区別します。","get + 人 + to 不定詞の形も覚えましょう。"],
      practices:[
        {q:"We ___ the air conditioner serviced.（私たちはエアコンの整備を依頼しました。）",options:["did","had","made"],answer:1},
        {q:"He got his passport ___.（彼はパスポートを更新してもらいました。）",options:["renew","to renew","renewed"],answer:2},
        {q:"I had the mechanic ___ the brakes.（整備士にブレーキを点検してもらいました。）",options:["inspected","to inspect","inspect"],answer:2},
        {q:"She got the assistant ___ the forms.（彼女は助手に書類を印刷してもらいました。）",options:["print","printed","to print"],answer:2},
        {q:"They are having the roof ___.（彼らは屋根を修理してもらっています。）",options:["repair","to repair","repaired"],answer:2}
      ]
    },
    "a-nominalisation":{
      topic:"学術的な文体",
      title:"名詞化を効果的に使う",
      summary:"動詞や形容詞を名詞に変え、意味を曖昧にせずに正式な文章で使います。",
      explanation:"名詞化は動詞や形容詞を名詞に変えることです：decide → decision、accurate → accuracy。概念を前面に出すのに役立ちますが、使いすぎると文章が抽象的で重くなります。明確さが増す場合は直接的な動詞を使いましょう。動作主や責任の所在を見えにくくしないことも大切です。",
      points:["動詞や形容詞から名詞への変化を理解します。","概念を強調する場合に名詞化を使います。","名詞化を使いすぎて文章を重くしないようにします。","明確さが増す場合は直接的な動詞を使います。","動作主と責任の所在を明確に保ちます。"],
      examples:["The team made a quick decision.","Our analysis of the data revealed a pattern.","The policy was revised after consultation.","Accuracy improved after the review.","The company expanded rapidly."],
      mistakes:["名詞化を重ねすぎず、明確な動詞を選びましょう。","名詞化によって動作主や責任が不明確にならないようにします。","analysis、accuracy などの名詞形を正しく使います。"],
      practices:[
        {q:"Our ___ of the data revealed a pattern.（データの分析から傾向が明らかになりました。）",options:["analyse","analytical","analysis"],answer:2},
        {q:"The team made a quick ___.（チームはすぐに決定を下しました。）",options:["decide","decision","deciding"],answer:1},
        {q:"The policy was revised after ___.（協議の後、その方針は改訂されました。）",options:["consult","consulting","consultation"],answer:2},
        {q:"___ improved after the review.（見直しの後、正確さが向上しました。）",options:["Accuracy","Accurately","Accurate"],answer:0},
        {q:"The company expanded ___.（その会社は急速に事業を拡大しました。）",options:["rapid","rapidly","rapidness"],answer:1}
      ]
    },
    "a-advanced-conditionals":{
      topic:"条件文",
      title:"混合条件文と倒置条件文を使う",
      summary:"過去の非現実的な条件と現在の結果、または正式な条件文の倒置を表します。",
      explanation:"混合条件文は異なる時間を結び付けます：If I had studied, I would be qualified now。正式な倒置では if を省略できます：Had I known；Were she here；Should you need help。倒置の後に if を加えないでください。各節が示す時間関係を明確に保ちましょう。",
      points:["過去の条件と現在の結果を結び付ける混合条件文を理解します。","Had、Were、Should で始まる正式な倒置条件文を使います。","倒置の後に if を重ねません。","各節の時間関係を明確にします。","条件と結果の意味が一致するか確認します。"],
      examples:["If I had saved more, I would own a car now.","Had we known, we would have acted sooner.","Were he available, he would join us.","Should any issue arise, call the office.","If she were more confident, she would have applied last year."],
      mistakes:["倒置では Had we known のように if を省略します。","過去の条件と現在の結果を混同しないでください。","主節の時制を条件の時間関係に合わせます。"],
      practices:[
        {q:"If I had saved more, I ___ a car now.（もっと貯金していたら、今ごろ車を持っていたでしょう。）",options:["would have owned","will own","would own"],answer:2},
        {q:"___ we known, we would have acted sooner.（知っていれば、もっと早く行動したでしょう。）",options:["Have","Had","If"],answer:1},
        {q:"___ he available, he would join us.（彼に都合がつけば、参加するでしょう。）",options:["Were","Was","Had"],answer:0},
        {q:"___ any issue arise, call the office.（何か問題が起きた場合は、事務所に電話してください。）",options:["Would","Should","Did"],answer:1},
        {q:"If she were more confident, she ___ last year.（もっと自信があれば、彼女は昨年応募していたでしょう。）",options:["would have applied","will apply","would apply"],answer:0}
      ]
    },
    "a-concession-although-despite":{
      topic:"譲歩表現",
      title:"although・despite・whereas で譲歩や対比を表す",
      summary:"節と句の構造を正しく使い、予想と事実の対比を示します。",
      explanation:"although/even though の後には有限節を置きます。despite/in spite of の後には名詞句または -ing 形を置きます。whereas/while は二つの事実を対比します。一つの節で although...but を重ねないでください。有限節の前には despite the fact that を使えます。",
      points:["although/even though の後には節を置きます。","despite/in spite of の後には名詞句または -ing 形を置きます。","whereas/while で二つの事実を対比します。","although...but を同じ構造で重ねません。","despite the fact that の後には節を置けます。"],
      examples:["Although the route was longer, it was safer.","Despite feeling tired, she continued.","Whereas my brother prefers tea, I prefer coffee.","In spite of the delay, the event began.","Despite the fact that it was late, they stayed."],
      mistakes:["despite の後には名詞句または -ing 形を使います。","although の後には主語と動詞を含む節を使います。","although と but を同じ節で重ねないでください。"],
      practices:[
        {q:"___ the route was longer, it was safer.（道のりは長かったものの、より安全でした。）",options:["Despite","Whereas","Although"],answer:2},
        {q:"___ feeling tired, she continued.（疲れていたにもかかわらず、彼女は続けました。）",options:["Although","Despite","Whereas"],answer:1},
        {q:"___ my brother prefers tea, I prefer coffee.（兄は紅茶が好きですが、私はコーヒーが好きです。）",options:["Whereas","Despite","Although"],answer:0},
        {q:"___ the delay, the event began.（遅れがあったにもかかわらず、イベントは始まりました。）",options:["Although","In spite of","Whereas"],answer:1},
        {q:"___ it was late, they stayed.（遅い時間だったにもかかわらず、彼らは残りました。）",options:["Despite the fact that","Despite","Whereas"],answer:0}
      ]
    },
    "a-participle-clauses":{
      topic:"非定形節",
      title:"分詞構文で情報を簡潔にまとめる",
      summary:"論理的な主語を明確に保ちながら、関係詞節や副詞節を短くします。",
      explanation:"現在分詞の節は、能動的な動作や同時進行の動作を表すことがよくあります。過去分詞の節は受動的な意味を持つことがよくあります。Having + 過去分詞は、先に完了した動作を示します。省略された主語は主節の主語と一致させ、懸垂分詞を避けましょう。",
      points:["現在分詞の節で能動的または同時進行の動作を示します。","過去分詞の節で受動的な意味を表すことがよくあります。","Having + 過去分詞で先に完了した動作を示します。","省略された主語を主節の主語と一致させます。","懸垂分詞によって意味が曖昧にならないようにします。"],
      examples:["Walking along the beach, we found shells.","Designed by a local architect, the centre won an award.","Having checked the figures, the analyst submitted the report.","The students waiting outside are in my class.","Surprised by the result, he remained silent."],
      mistakes:["分詞構文の省略主語は主節の主語と一致させます。","Having checked は主節の動作より前に完了したことを示します。","受動的な意味には過去分詞を使います。"],
      practices:[
        {q:"___ along the beach, we found shells.（浜辺を歩いていると、貝殻を見つけました。）",options:["Walked","Having walk","Walking"],answer:2},
        {q:"___ by a local architect, the centre won an award.（地元の建築家が設計したその施設は賞を受けました。）",options:["Designing","Designed","Having design"],answer:1},
        {q:"___ the figures, the analyst submitted the report.（数値を確認した後、分析担当者は報告書を提出しました。）",options:["Having checked","Checking","Checked"],answer:0},
        {q:"The students ___ outside are in my class.（外で待っている学生たちは私のクラスの生徒です。）",options:["waited","waiting","to wait"],answer:1},
        {q:"___ by the result, he remained silent.（その結果に驚いて、彼は黙っていました。）",options:["Surprised","Surprising","Surprise"],answer:0}
      ]
    },
    "a-argument-counterargument":{
      topic:"論証",
      title:"反論と反駁を議論に組み込む",
      summary:"反対意見を公平に示し、関連する理由と証拠で応答します。",
      explanation:"強い議論では、もっともらしい反対意見を認めたうえで、その限界を説明します。Admittedly/granted は譲歩を導入し、however/nevertheless は反駁を導入できます。反対意見をわざと弱く表現する straw man を避けましょう。証拠と仮定を区別し、証拠が結論をどのように支えるかを説明します。",
      points:["もっともらしい反対意見を正確に示します。","譲歩には admittedly/granted を使います。","反駁には however/nevertheless を使えます。","相手の立場を誇張したり歪めたりしません。","証拠と仮定を区別し、結論との関係を説明します。"],
      examples:["Admittedly, the proposal is expensive; however, it reduces long-term costs.","While remote work offers flexibility, it can weaken informal mentoring.","Granted, the sample is small; nevertheless, the pattern deserves study.","This argument overlooks implementation costs.","The evidence supports a limited conclusion."],
      mistakes:["反対意見を誇張せず、公平に説明します。","Admittedly は譲歩、nevertheless は反駁を導入します。","証拠が支えられる範囲を超えて結論を広げないでください。"],
      practices:[
        {q:"___, the proposal is expensive; however, it reduces long-term costs.（確かに提案には費用がかかりますが、長期的なコストを削減します。）",options:["Moreover","Consequently","Admittedly"],answer:2},
        {q:"反対意見に応答する表現を選びましょう。",options:["For example","Nevertheless","Similarly"],answer:1},
        {q:"A counterargument should be ___ accurately.（反対意見は正確に示すべきです。）",options:["represented","representing","represent"],answer:0},
        {q:"反対意見を公平に示す文を選びましょう。",options:["No one could disagree with the policy.","Critics argue that the policy may increase costs.","Critics are foolish and always wrong."],answer:1},
        {q:"根拠を示して反論する文を選びましょう。",options:["However, the evaluation also identifies long-term savings.","The opposing view is stupid.","There is no need to examine the evidence."],answer:0}
      ]
    },
    "a-register-genre":{
      topic:"文体とジャンル",
      title:"読み手とジャンルに合わせて文体を調整する",
      summary:"専門的、学術的、会話的な場面に適した語彙、構文、口調を選びます。",
      explanation:"レジスターは読み手、目的、状況を反映します。正式な文章では正確な語彙や控えめな短縮形がよく使われ、会話では短縮形や句動詞が使われることがあります。ジャンルによって慣習も異なり、報告書、メール、応募書類では形式が違います。形式ばっていることは複雑であることではありません。明確さを常に優先しましょう。",
      points:["読み手と目的を特定してから表現を選びます。","正式な文章では正確で落ち着いた語彙を使います。","会話では短縮形や句動詞が自然な場合があります。","報告書、メール、応募書類などのジャンルの慣習を確認します。","複雑さより明確さを優先します。"],
      examples:["The findings indicate a moderate increase.","Could you please confirm receipt?","I'll check and get back to you.","I am writing to express my interest.","What do others think about this approach?"],
      mistakes:["複雑な語彙を使うこと自体が正式さを意味するわけではありません。","読み手と目的に合わない口語表現を避けます。","メール、報告書、会話で同じ口調を機械的に使わないでください。"],
      practices:[
        {q:"マネージャーへの正式なメールに適した表現を選びましょう。",options:["Yo, send it now.","What's up?","Could you please confirm receipt?"],answer:2},
        {q:"より正式な表現を選びましょう。",options:["I'll check it out.","I am writing to express my interest.","What do you think?"],answer:1},
        {q:"文体を決める際に最も重要な要素はどれですか？",options:["Audience and purpose","Word length only","Use of complex words"],answer:0},
        {q:"明確で専門的な表現を選びましょう。",options:["The findings are super big.","The findings indicate a moderate increase.","Stuff went up."],answer:1},
        {q:"会話的な表現を選びましょう。",options:["I'll check and get back to you.","I hereby request confirmation.","The findings indicate"],answer:0}
      ]
    }
  };
  window.SWIFT_LESSON_TRANSLATIONS_JA=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en})
  });
})();
