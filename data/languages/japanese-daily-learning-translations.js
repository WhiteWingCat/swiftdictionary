/* U3.10 Japanese translations for Daily Learning in existing courses.
 * Source prompts and answer identity are preserved; Japanese appears as support text.
 */
window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS = Object.freeze({
  en:Object.freeze({
    "topic-present-perfect-01":{
      title:"過去形と現在完了形の使い分け",
      body:"過去形は、過去の特定の時点に完了した動作に使います。現在完了形は、時点が明示されていない場合や、過去の出来事が現在と関係している場合に使います。",
      example:"私は昨年ペナンを訪れました。／私はこれまでに何度かペナンを訪れたことがあります。"
    },
    "topic-articles-01":{
      title:"発音に基づいて a と an を選ぶ",
      body:"子音の音で始まる語の前には a、母音の音で始まる語の前には an を使います。つづりの最初の文字だけで決まるとは限りません。",
      example:"a university ／ an umbrella ／ an honest answer"
    },
    "topic-quantity-01":{
      title:"可算名詞と不可算名詞",
      body:"可算名詞は複数形にでき、数字で数えられます。不可算名詞は量として扱い、個数を示す必要がある場合は数量を表す語句を使います。",
      example:"three suggestions ／ some advice ／ two pieces of advice"
    },
    "application-verb-patterns-01":{
      title:"日常の予定で使う動詞の語法",
      questions:[
        {q:"空欄に入る適切な形を選びましょう：I look forward to _____ from you.",explanation:"look forward to の to は前置詞です。その後に動詞を置く場合は -ing 形を使います。",options:["聞く","聞くこと","聞いた"]},
        {q:"空欄に入る適切な形を選びましょう：They decided _____ the earlier train.",explanation:"decide の後には通常、to 不定詞（to + 動詞の原形）が続きます。",options:["乗る","乗ること","乗るために"]}
      ]
    },
    "discovery-word-meticulous-01":{
      title:"meticulous：細部まで注意を払う",
      body:"meticulous は、急がずに細かな点まで注意深く確認しながら作業する様子を表します。",
      definition:"非常に注意深く、細部まで正確であること。",
      examples:["彼女は実験中、細部まで注意深く記録を取った。","デザイナーはすべてのページを念入りに確認した。","彼は報告書を送る前に数値を細かく確認する。"],
      tip:"よく使う表現：meticulous attention to detail（細部への細心の注意）、meticulous planning（綿密な計画）、meticulous work（細心の仕事）。"
    }
  }),
  zh:Object.freeze({
    "zh-topic-tones-01":{
      title:"標準中国語の四つの声調を知る",
      body:"標準中国語には四つの主要な声調があります。声調によって音節の意味が変わるため、新しい語を学ぶときは声母・韻母・声調を一緒に覚えましょう。",
      example:"妈・麻・马・骂は、それぞれ声調も意味も異なります。"
    },
    "zh-topic-pinyin-01":{
      title:"ピンインは声母と韻母から成る",
      body:"標準中国語の音節は通常、声母と韻母から成りますが、声母がない場合もあります。ピンインは漢字の発音を正確に読む助けになりますが、漢字そのものの代わりにはなりません。",
      example:"你 nǐ ／ 好 hǎo ／ 爱 ài。爱 ài には声母がありません。"
    },
    "zh-app-tones-01":{
      title:"標準中国語の声調を聞き分ける",
      questions:[
        {q:"「mǎ」と発音する漢字はどれですか？",explanation:"马 は第三声の mǎ と発音します。",options:["馬（mǎ）","母（mā）","麻（má）","叱る（mà）"]},
        {q:"「妈妈」の最初の音節に当たるピンインはどれですか？",explanation:"妈 の発音は第一声の mā です。",options:["第一声 mā","第二声 má","第三声 mǎ","第四声 mà"]}
      ]
    }
  }),
  ms:Object.freeze({
    "ms-topic-greetings-01":{
      title:"時間帯に合ったあいさつを選ぶ",
      body:"Selamat pagi、Selamat petang、Selamat malam などのあいさつは、使う時間帯が異なります。状況に合った表現を選びましょう。",
      example:"皆さん、おはようございます。（Selamat pagi, semua.）"
    },
    "ms-topic-imbuhan-01":{
      title:"meN- 接頭辞の形の変化に注目する",
      body:"meN- 接頭辞は、多くの能動態動詞を作ります。派生形は語根によって変化します。たとえば membaca、menulis、mengangkat があります。",
      example:"その生徒は答えを書きます。（Murid itu menulis jawapan.）"
    },
    "ms-application-introduce-01":{
      title:"短く自己紹介をする",
      questions:[
        {q:"居住地を表すフレーズはどれですか？",explanation:"Saya tinggal di は、現在住んでいる場所を表します。Saya berasal dari は出身地を表すため、意味が異なります。",options:["私は〜に住んでいます","私は〜出身です","私は〜が好きです","私は〜歳です"]}
      ]
    },
    "ms-discovery-01":{
      title:"「Sama-sama」は返答として使う",
      body:"Sama-sama は、terima kasih（ありがとう）に返答するときによく使われます。会話の中での役割に応じて表現を選びましょう。",
      definition:"ありがとうに対する「どういたしまして」という返答。",
      example:"Terima kasih. — Sama-sama.（ありがとう。— どういたしまして。）"
    }
  })
});


/* Second content tranche: additional topic/application coverage and vocabulary discovery. */
(() => {
  const current=window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS||{};
  const en={
    "topic-subject-verb-agreement-02":{
      title:"主語と動詞の一致",
      body:"現在形では、三人称単数の主語に対して、通常は動詞に -s または -es を付けます。複数主語と I / you には動詞の原形を使います。長い文では、近くの名詞ではなく本当の主語を見つけましょう。",
      example:"名前の一覧は机の上にあります。／名前は一覧に載っています。"
    },
    "topic-preposition-depend-on-02":{
      title:"depend on の語法を覚える",
      body:"動詞 depend の後には通常、前置詞 on が続きます。前置詞の後には名詞または -ing 形を置きます。他の言語の前置詞をそのまま当てはめないようにしましょう。",
      example:"成功は準備次第です。／それは私たちがどれほど慎重に計画するかによります。"
    },
    "topic-email-request-tone-01":{
      title:"明確で丁寧なメール依頼を書く",
      body:"依頼メールでは、必要な行動と関係する期限を明確にし、丁寧な表現を使います。Please や could you は依頼を柔らかくできますが、内容は具体的にしましょう。",
      example:"木曜日までに修正版のファイルを送っていただけますか？／その期限が難しい場合はお知らせください。"
    },
    "topic-although-despite-contrast-01":{
      title:"although と despite の違い",
      body:"although は主語と動詞を含む節を導きます。despite は前置詞なので、後ろには名詞句または -ing 形が続きます。どちらも対比を表しますが、文法上の形は異なります。",
      example:"雨が降っていましたが、私たちは続けました。／雨にもかかわらず、私たちは続けました。"
    },
    "topic-hedging-evidence-01":{
      title:"証拠に合った慎重な表現を使う",
      body:"証拠が限られている場合や解釈が暫定的な場合は、may、appears to、suggests などを使います。方法と証拠が十分な場合に限り、より断定的な表現を選びましょう。",
      example:"初期の結果は、改善の可能性を示唆しています。"
    }
  };
  const zh={
    "zh-topic-word-order-01":{
      title:"中国語の基本語順を身につける",
      body:"中国語の平叙文では、主語の後に述語が続き、目的語は通常、動詞の後に置かれます。時間や場所を表す情報は、一般に動詞の前に置かれます。",
      example:"私は今日、家で中国語を勉強します。"
    },
    "zh-topic-measure-01":{
      title:"名詞の前に適切な量詞を使う",
      body:"中国語では、数詞と名詞の間に通常、量詞が必要です。个 はよく使われる一般的な量詞ですが、本やコップなどには、より自然な組み合わせがあります。",
      example:"一本の本、一杯の水、一人の人。"
    },
    "zh-topic-negation-01":{
      title:"「不」と「没（有）」を区別する",
      body:"不 は習慣、意志、一般的な状況の否定によく使われます。没（有）は、すでに起きた動作の否定や、何かが存在しないことを表す場合によく使われます。",
      example:"私はコーヒーを飲みません。／私は昨日コーヒーを飲みませんでした。"
    },
    "zh-topic-question-01":{
      title:"「吗」と「呢」で疑問文を作る",
      body:"吗 は平叙文の最後に置いて、はい・いいえで答える疑問文を作ります。呢 は話題を受けて質問したり、相手の現在の状況を尋ねたりするときに使えます。",
      example:"あなたは学生ですか？ あなたは？"
    },
    "zh-app-measure-01":{
      title:"適切な量詞を選ぶ",
      questions:[
        {q:"一___书 に入る量詞はどれですか？",explanation:"本 は書籍に使われる一般的な量詞です。",options:["本（書籍の量詞）","杯（コップ）","条（細長い物）","匹（馬など）"]},
        {q:"一___水 に入る量詞はどれですか？",explanation:"杯 は飲み物一杯を表し、一杯の水のように使います。",options:["张（平たい物）","杯（コップ）","本（書籍）","位（人への丁寧な量詞）"]}
      ]
    },
    "zh-app-word-order-01":{
      title:"中国語の文を正しい順序に並べる",
      questions:[
        {q:"最も自然な語順の文はどれですか？",explanation:"時間や場所を表す語句は、通常、中心となる動詞の前に置かれます。",options:["私は今日、家で勉強します。","今日 勉強 私 家 で。","で 私 勉強 今日 家。","勉強 今日 私の家で。"]},
        {q:"「彼女／明日／学校へ行く」を自然な順序にした文はどれですか？",explanation:"主語、時間、動詞、場所の順序を確認しましょう。",options:["彼女は明日学校へ行きます。","明日 学校 彼女 行く。","行く 彼女 学校 明日。","学校へ 彼女 明日 行く。"]}
      ]
    }
  };
  const ms={
    "ms-topic-wacana-01":{
      title:"適切な談話標識を使う",
      body:"Oleh itu は結果を示し、namun は対比を示し、selain itu は情報を付け加えます。考え同士の関係に合う談話標識を選びましょう。",
      example:"水の供給が中断しました。そのため、学校は一時的に閉鎖されました。"
    },
    "ms-application-classifier-01":{
      title:"文脈に合った類別詞を使う",
      questions:[
        {q:"正しい表現はどれですか？",explanation:"猫は動物なので、動物を数える類別詞 seekor を使います。",options:["seekor kucing（猫一匹）","seorang kucing（人を数える語）","sebatang kucing（細長い物を数える語）","sehelai kucing（薄い物を数える語）"]}
      ]
    },
    "ms-application-register-01":{
      title:"公的な用件についてメッセージを書く",
      questions:[
        {q:"正式なメールに最も適した書き出しはどれですか？",explanation:"Tuan/Puan は、相手の名前や性別が分からない場合にも使える丁寧な呼びかけです。",options:["Tuan/Puan,（拝啓）","Oi!（おい）","Weh,（非常にくだけた呼びかけ）","Apa cerita?（最近どう？）"]}
      ]
    },
    "ms-discovery-02":{
      title:"「tinggal di」と「berasal dari」を区別する",
      body:"tinggal di は現在住んでいる場所を表し、berasal dari は出身地を表します。",
      definition:"現在の居住地と出身地を区別する表現。",
      example:"私はSerembanに住んでいますが、Muarの出身です。"
    },
    "ms-discovery-03":{
      title:"語根と派生語",
      body:"語根に接辞を付けると、新しい語を作ることができます。意味や文法上の役割が変わる場合があります。",
      definition:"接辞が付く前の基本となる語と、そこから作られた語。",
      example:"baca（読む）→ membaca（読む・読んでいる）→ pembacaan（読書・読む行為）"
    }
  };
  window.SWIFT_DAILY_LEARNING_JA_TRANSLATIONS=Object.freeze({
    ...current,
    en:Object.freeze({...current.en,...en}),
    zh:Object.freeze({...current.zh,...zh}),
    ms:Object.freeze({...current.ms,...ms})
  });
})();
