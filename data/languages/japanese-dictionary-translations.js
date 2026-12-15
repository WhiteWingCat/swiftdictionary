/* U3.10 Japanese Dictionary support-language tranche 01.
 * The source headwords and sense order are retained; all translations are independent drafts.
 * Coverage is intentionally reported by the loader rather than treating missing records as complete.
 */
window.SWIFT_DICTIONARY_JA_TRANSLATIONS = Object.freeze({
  schemaVersion:1,
  targetLanguageCode:"ja",
  provenance:"Machine-assisted Japanese translation draft; contextual and linguistic review follows release.",
  languages:Object.freeze({
    en:Object.freeze({
      ability:{
        headword:"能力",
        senses:[{definition:"何かを行う、理解する、または達成するための技能や力。",examples:["彼女には難しい考えを分かりやすく説明する能力がある。","練習によって、自信を持って話す能力を高められる。"]}]
      },
      abiotic:{
        headword:"非生物的な",
        senses:[{definition:"環境を構成する、生物ではない物理的・化学的要素に関する。",examples:["その研究では、非生物的要因が植物の成長に与える影響を測定した。","温度と土壌のpHは、生態系に影響を与える非生物的条件である。"]}]
      },
      ablation:{
        headword:"除去・融解・切除",
        senses:[{definition:"融解、侵食、または外科的処置などによって、表面から物質が取り除かれたり失われたりすること。",examples:["科学者たちは暖かい季節の氷河の消耗量を測定した。","異常に暑い夏には、融解による氷の損失が増加した。"]}]
      },
      abrogate:{
        headword:"正式に廃止する",
        senses:[{definition:"法律、協定、または既存の取り決めを正式に撤廃する。",examples:["新しい法令によって、以前の条約が自動的に廃止されたわけではない。","一方が契約を気に入らないという理由だけで、裁判所がその契約を廃止することはできない。"]}]
      },
      abscission:{
        headword:"離層・器官の脱落",
        senses:[{definition:"葉、果実、花など、植物の一部が自然に切り離されて落ちること。",examples:["離層の形成によって、葉が枝から離れた。","葉の脱落が始まる直前に、植物ホルモンの濃度が変化した。"]}]
      },
      aberration:{
        headword:"異常・逸脱",
        senses:[{
          definition:"正常、予想される状態、または典型的な状態から外れていること。",
          examples:["その異例の結果は、再び現れるまで一時的な異常として扱われた。","例年より非常に暖かい冬が一度だけ起きたことは、長期的な気候記録の中では異常な出来事だった。"]
        }]
      }
    }),
    zh:Object.freeze({
      "三":{breakdown:"三本の横線から成る、数字を表す漢字です。",related:"第三；三月；三人",headword:"三（さん・みっつ）",senses:[{definition:"数の3を表す漢字。",examples:["三時に会いましょう。"]}]},
      "上":{breakdown:"下と対になる漢字で、上方や前の段階を表します。",related:"上の方；午前；上司；上達",headword:"上（うえ・じょう）",senses:[{definition:"位置が高いこと、または基準となる場所より高い側を表す。",examples:["本は机の上にあります。"]}]},
      "不":{breakdown:"否定を表す、単独で使われる基本的な漢字です。",related:"〜ではない；不要；不可能；不安",headword:"不（ふ）・否定を表す接頭辞",senses:[{definition:"語の前に付いて、否定や反対の意味を表す。",examples:["不可能という言葉は、可能ではないことを表します。"]}]},
      "两":{breakdown:"数量の二を表し、中国語では量詞の前によく使われます。",related:"二人；二冊；二時；両方",headword:"二（に・ふたつ）",senses:[{definition:"数量の2を表す。中国語では量詞の前などで使われるが、日本語では通常「二」を使う。",examples:["私は本を二冊買いました。"]}]},
      "中":{breakdown:"中央を縦線が通る形です。読み方と意味は語の中での使い方によって変わります。",related:"中国；中国語；中心；真ん中",headword:"中（なか・ちゅう）／命中する",senses:[
        {definition:"内部、中央、またはある範囲の中にあること。中国という国名の一部にも使われる。",examples:["彼は教室の真ん中に座っています。"]},
        {definition:"目標に当たること、または予想や条件に合うこと。",examples:["彼は答えを言い当てました。"]}
      ]},
      "一":{
        breakdown:"一本の横線で表される、基本的な数の漢字です。",related:"一つ；第一；一日；一人",headword:"一（いち・ひとつ）",
        senses:[{
          definition:"数の1を表す字。数量を数えるほか、量詞とともに名詞を表す際にも使われる。",
          examples:["私には質問が一つあります。"]
        }]
      }
    }),
    ms:Object.freeze({
      air:{headword:"水",senses:[
        {definition:"飲用や日常生活に使われる水という液体。",examples:["このボトルに水を入れてください。"]},
        {definition:"物質や場所の中に含まれている、または流れている液体。",examples:["雨の後、川の水は濁って見えました。"]}
      ]},
      ajar:{headword:"教える・指導する",senses:[{definition:"知識や技能を他の人に伝える。",examples:["彼は中学校でマレー語を教えています。"]}]},
      anak:{headword:"子ども・子・子孫",senses:[
        {definition:"まだ幼い人、または成人していない人。",examples:["隣人の子どもは学校に入学したばかりです。"]},
        {definition:"年齢にかかわらず、ある人の直接の子孫である息子または娘。",examples:["彼らの長子はクアラルンプールで働いています。"]}
      ]},
      ada:{
        headword:"ある・存在する・持っている",
        senses:[
          {definition:"ある場所に存在する、またはそこにある。",examples:["前方にはまだ空いている席があります。"]},
          {definition:"何かを所有している、または持っている。",examples:["彼女は新しい自転車を持っています。"]}
        ]
      }
    })
  })
});

/* Additional headword tranche: common English, Chinese and Malaysian Standard Malay vocabulary. */
(() => {
  const current=window.SWIFT_DICTIONARY_JA_TRANSLATIONS||{};
  const languages=current.languages||{};
  const en={
    abundant:{headword:"豊富な",senses:[{definition:"大量に存在する、または十分以上にあること。",examples:["夏の市場には新鮮な果物が豊富にあります。","その地域には豊富な天然資源があります。"]}]},
    accept:{headword:"受け入れる・承諾する",senses:[
      {definition:"申し出られたものを受け取る、引き受ける、または検討することに同意する。",examples:["彼女は夕食への招待を受けました。","その会社は私たちの提案を受け入れました。"]},
      {definition:"ある事柄が真実、有効、または避けられないと認める。",examples:["彼が真実を受け入れるまでには時間がかかりました。","彼女はその間違いの責任を認めました。"]}
    ]},
    access:{headword:"アクセス・利用権／アクセスする",senses:[
      {definition:"場所や情報に入る、使用する、または取得する能力・権利・機会。",examples:["学生は授業の後に図書館を利用できます。","新しいスロープによって、車いす利用者は建物に入りやすくなりました。"]},
      {definition:"特にコンピューターやアカウントを使って、情報や場所に入る、開く、または取得すること。",examples:["パスワードを忘れたため、自分のアカウントにアクセスできません。","プロフィールからレッスン教材にアクセスできます。"]}
    ]},
    accretion:{headword:"付着・堆積による増加",senses:[{definition:"物質が加わることによって、物体や構造が徐々に成長すること。",examples:["惑星は塵や岩石が集積することで形成されました。","堆積物がゆっくりと蓄積し、新しい砂州が形成されました。"]}]},
    accurate:{headword:"正確な",senses:[{definition:"間違いがなく、事実や基準に合っていること。",examples:["情報が正確であることを確認してください。","その地図は目的地を見つけるのに十分正確です。"]}]},
    achievable:{headword:"達成可能な",senses:[{definition:"努力すれば実現したり到達したりできること。",examples:["今週は達成可能な目標を設定しましょう。","その目標は難しいですが、達成可能です。"]}]},
    achieve:{headword:"達成する・成し遂げる",senses:[{definition:"努力によって何かを成功させたり、完了させたりすること。",examples:["彼女は目標を達成するために一生懸命努力しました。","継続的な練習によって多くのことを成し遂げられます。"]}]},
    acoustics:{headword:"音響学・音響特性",senses:[{definition:"音がどのように発生し、伝わり、知覚されるかを扱う科学。または部屋などの音の響き方。",examples:["スタジオの音響特性のおかげで、小さな声の会話も録音しやすくなりました。","録音機材を選ぶ前に、部屋の音響をテストしました。"]}]},
    active:{headword:"活動的な・稼働中の",senses:[
      {definition:"活動に参加したり、何かを行ったりしていて、活動していない状態ではないこと。",examples:["彼女は毎日歩き、活動的な生活を送っています。"]},
      {definition:"作動している、機能している、または現在使用されていること。",examples:["建物が閉まっている間、警報装置は作動しています。"]}
    ]},
    actually:{headword:"実際には・本当は",senses:[{definition:"事実を強調したり、思い込みを訂正したりするときに使う副詞。",examples:["店は閉まっていると思いましたが、実際には開いています。","実は、報告書はもう完成しています。"]}]}
  };
  const zh={
    "也":{breakdown:"副詞として、動詞や形容詞の前に置かれ、同じ内容を付け加えます。",related:"私も；彼も；同じく；また",headword:"〜も・また",senses:[{definition:"前に述べたことに、同じような事柄を付け加える助詞。",examples:["私も行きたいです。"]}]},
    "买":{breakdown:"お金を払って何かを手に入れることを表す動詞です。",related:"買い物；切符を買う；商品を買う",headword:"買う",senses:[{definition:"お金を払って商品やサービスを手に入れること。",examples:["コーヒーを一杯買いたいです。"]}]},
    "了":{breakdown:"完了や変化を表す助詞と、「終える・理解する」を表す動詞の用法があります。",related:"完了；終了する；了解する；解決する",headword:"完了・変化を示す助詞／終える・理解する",senses:[
      {definition:"動作の完了や状況の変化を示す助詞。",examples:["私は食事をしました。"]},
      {definition:"終える、決着をつける、または理解するという意味を表す。",examples:["この問題はついに決着がつきました。"]}
    ]},
    "二":{breakdown:"数字の二、または順序の二番目を表す漢字です。",related:"第二；二階；二月；二人",headword:"二・第二",senses:[{definition:"数の2、または順序を表す漢字。",examples:["私は二階に住んでいます。"]}]},
    "人":{breakdown:"人間や人々を表す基本的な漢字です。",related:"人々；人間；個人；人口",headword:"人・人々",senses:[{definition:"人間、または複数の人々を表す。",examples:["ここにはたくさんの人がいます。"]}]},
    "从":{breakdown:"起点や出発点を示し、文脈によっては従うことも表します。",related:"〜から；従う；従事する",headword:"〜から・従う",senses:[{definition:"出発点や起点を示す。また、誰かに従うという意味にもなる。",examples:["私はマレーシアから来ました。"]}]},
    "他":{breakdown:"男性、または文脈上の人物を指す三人称代名詞です。",related:"彼；彼ら；彼の；她（彼女）",headword:"彼",senses:[{definition:"男性または文脈上の人物を指す三人称代名詞。",examples:["彼は近くに住んでいます。"]}]},
    "会":{breakdown:"能力、会合、集まりなどを表し、会計の語では別の読み方をします。",related:"会話；会議；会計；できる",headword:"できる・知っている／会合・会計",senses:[
      {definition:"能力や習得した技能を表す。また、会議や集まりを意味する。",examples:["私は中国語を少し話せます。"]},
      {definition:"「会計」という語では、会計業務や簿記を表す。",examples:["彼女は大学で会計を学んでいます。"]}
    ]},
    "住":{breakdown:"人がある場所に住む、または一時的に滞在することを表します。",related:"住所；住む；滞在する；居住",headword:"住む・滞在する",senses:[{definition:"ある場所を生活の拠点にする、または一時的にその場所にいること。",examples:["あなたはどこに住んでいますか？"]}]},
    "你":{breakdown:"会話の相手を指す二人称代名詞です。",related:"あなた；あなたたち；あなたの；私とあなた",headword:"あなた",senses:[{definition:"話し相手を指す二人称代名詞。",examples:["今日はお元気ですか？"]}]}
  };
  const ms={
    baik:{headword:"良い・親切な",senses:[
      {definition:"品質や状態が良く、適切または満足できること。",examples:["その道路の状態はかなり良くなりました。"]},
      {definition:"親しみやすく、思いやりがあり、人を助ける性質があること。",examples:["私たちの隣人はとても親切です。"]}
    ]},
    baca:{headword:"読む",senses:[{definition:"書かれた言葉や文章を見て、その意味を理解すること。",examples:["弟は絵本を読んでいます。"]}]},
    bahasa:{headword:"言語・言葉遣い",senses:[
      {definition:"人々が意思疎通に使う音声、単語、文法の体系。",examples:["子どもは人とのやり取りを通して言語を学びます。"]},
      {definition:"人が言葉を選び、使う際の文体や表現方法。",examples:["正式なメールを書くときは丁寧な言葉遣いをしてください。"]}
    ]},
    bantu:{headword:"助ける・手伝う",senses:[{definition:"誰かに援助や支援を提供すること。",examples:["クラスメートは私の課題の完成を手伝ってくれました。"]}]},
    besar:{headword:"大きい・重要な",senses:[
      {definition:"通常よりもサイズ、面積、または数量が大きいこと。",examples:["その大きな建物は遠くからでもよく見えます。"]},
      {definition:"重要で、主要な、または強い影響力を持つこと。",examples:["その決定はチームに大きな変化をもたらしました。"]}
    ]},
    boleh:{headword:"できる・してよい",senses:[
      {definition:"何かを行う能力や可能性があること。",examples:["彼女は上手に泳ぐことができます。"]},
      {definition:"何かを行う許可が与えられていること。",examples:["訪問者は登録した後に入ることができます。"]}
    ]},
    buku:{headword:"本・記録帳",senses:[
      {definition:"読書や参照のために、印刷または筆記されたページをまとめて綴じたもの。",examples:["その本にはたくさんの写真が載っています。"]},
      {definition:"情報を記録するために使う帳簿や記録簿。",examples:["来訪者名簿にあなたの名前を記入してください。"]}
    ]},
    datang:{headword:"来る・到着する",senses:[
      {definition:"別の場所から目的の場所へ移動し、到着すること。",examples:["そのバスは時間どおりに到着しました。"]},
      {definition:"特に時間や機会などが現れたり、訪れたりすること。",examples:["このような機会は二度と訪れないかもしれません。"]}
    ]},
    dengan:{headword:"〜と一緒に・〜で",senses:[
      {definition:"人や物が他の人や物と一緒にいることを示す。",examples:["彼らは同僚と昼食を食べました。"]},
      {definition:"何かを行うための道具や方法を示す。",examples:["はさみでその包みを開けてください。"]}
    ]},
    kawan:{headword:"友達・仲間",senses:[
      {definition:"親しい友人関係にある人。",examples:["彼は小学校の頃からの友達です。"]},
      {definition:"活動に参加したり、誰かに同行したりする人。",examples:["私たちはバドミントンをする仲間を探しています。"]}
    ]}
  };
  window.SWIFT_DICTIONARY_JA_TRANSLATIONS=Object.freeze({
    ...current,
    languages:Object.freeze({
      ...languages,
      en:Object.freeze({...languages.en,...en}),
      zh:Object.freeze({...languages.zh,...zh}),
      ms:Object.freeze({...languages.ms,...ms})
    })
  });
})();


/* Dictionary tranche 02: five additional entries for each existing source course. */
(() => {
  const current=window.SWIFT_DICTIONARY_JA_TRANSLATIONS||{};
  const en={
    abundant:{headword:"豊富な・十分にある",part:"形容詞",senses:[{definition:"大量に存在し、十分すぎるほどあること。",examples:["夏の市場には新鮮な果物が豊富に並びます。","その地域には豊富な天然資源があります。"]}]},
    accept:{headword:"受け入れる・承諾する",part:"動詞",senses:[
      {definition:"申し出られたものを受け取る、引き受ける、または検討することに同意する。",examples:["彼女は夕食への招待を受け入れました。","その会社は私たちの提案を受け入れました。"]},
      {definition:"何かが真実、有効、または避けられないと認める。",examples:["彼が真実を受け入れるまでには時間がかかりました。","彼女はその間違いについて責任を認めました。"]}
    ]},
    access:{headword:"利用・アクセス・接近する",part:"名詞・動詞",senses:[
      {definition:"ある場所に入る、何かを利用する、または入手する能力・権利・機会。",examples:["学生は授業の後に図書館を利用できます。","新しいスロープによって、車いす利用者は建物に入りやすくなりました。"]},
      {definition:"特にコンピューターやアカウントを使って、情報や場所に入る、開く、または取得すること。",examples:["パスワードを忘れたため、自分のアカウントにアクセスできません。","プロフィールからレッスン教材にアクセスできます。"]}
    ]},
    accurate:{headword:"正確な・的確な",part:"形容詞",senses:[{definition:"間違いがなく、事実や基準と一致していること。",examples:["情報が正確であることを必ず確認してください。","その地図は目的地を見つけるのに十分な精度があります。"]}]},
    achieve:{headword:"達成する・成し遂げる",part:"動詞",senses:[{definition:"努力によって、何かを成功させたり完了したりすること。",examples:["彼女は目標を達成するために一生懸命取り組みました。","継続して練習すれば、多くのことを達成できます。"]}]}
  };
  const zh={
    "也":{headword:"も・また",part:"副詞",senses:[{definition:"同じことが当てはまることや、情報を付け加えることを表す。",examples:["私も行きたいです。"]}]},
    "买":{headword:"買う",part:"動詞",senses:[{definition:"お金を支払って商品やサービスを手に入れる。",examples:["コーヒーを一杯買いたいです。"]}]},
    "了":{headword:"了（完了・変化を表す助詞／終える）",part:"中国語の語彙",senses:[
      {definition:"動作の完了や状況の変化を表す助詞。",examples:["私は食事をしました。"]},
      {definition:"物事を終える、決着をつける、または理解すること。liǎo と発音する。",examples:["その問題はついに解決しました。"]}
    ]},
    "二":{headword:"二（に）",part:"数詞",senses:[{definition:"数字の2、または順序を表す二番目。",examples:["私は二階に住んでいます。"]}]},
    "人":{headword:"人・人々",part:"名詞",senses:[{definition:"人間の個人、または人々全体を指す。",examples:["ここにはたくさんの人がいます。"]}]}
  };
  const ms={
    baik:{headword:"良い・親切な",part:"形容詞",senses:[
      {definition:"品質が良く、状態が満足できること。",examples:["その道路の状態は以前より良くなりました。"]},
      {definition:"親しみやすく、思いやりがあり、人を助けようとする性質。",examples:["私たちの隣人はとても親切です。"]}
    ]},
    baca:{headword:"読む",part:"動詞",senses:[{definition:"書かれた文字を見て、その意味を理解する。",examples:["弟／妹は絵本を読んでいます。"]}]},
    bahasa:{headword:"言語・話し方",part:"名詞",senses:[
      {definition:"語彙と文法規則を備えたコミュニケーションの体系。",examples:["子どもは人との交流を通して言語を学びます。"]},
      {definition:"人が言葉を使う際の様式や表現の仕方。",examples:["正式なメールを書くときは丁寧な言葉遣いをしてください。"]}
    ]},
    bantu:{headword:"助ける・支援する",part:"動詞",senses:[{definition:"作業や状況をより容易にするために、助力を提供する。",examples:["クラスメートは私が課題を終えるのを手伝ってくれました。"]}]},
    besar:{headword:"大きい・重要な",part:"形容詞",senses:[
      {definition:"物理的な寸法、広さ、または高さが大きい。",examples:["その大きな建物は遠くからでもよく見えます。"]},
      {definition:"重要で、主要な、または強い影響力を持つ。",examples:["その決定はチームに大きな変化をもたらしました。"]}
    ]}
  };
  window.SWIFT_DICTIONARY_JA_TRANSLATIONS=Object.freeze({
    ...current,
    languages:Object.freeze({
      ...current.languages,
      en:Object.freeze({...current.languages?.en,...en}),
      zh:Object.freeze({...current.languages?.zh,...zh}),
      ms:Object.freeze({...current.languages?.ms,...ms})
    })
  });
})();
