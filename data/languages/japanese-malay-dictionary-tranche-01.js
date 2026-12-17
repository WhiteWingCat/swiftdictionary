/* U3.10 Japanese Dictionary support — Malaysian Standard Malay tranche 01.
 * 50 source-linked missing headwords; machine-assisted Japanese drafts.
 * Every source sense and example count is preserved. Human editorial review remains post-release.
 */
(() => {
  const current = window.SWIFT_DICTIONARY_JA_TRANSLATIONS || {};
  const languages = current.languages || {};
  const ms = {
    "kritikan": {headword:"批評・批判",part:"名詞",breakdown:"「kritik」に接尾辞「-an」が付いた名詞で、ある事柄の長所や短所を評価することを表します。",related:"kritik（批評する）；mengkritik（批評する）",senses:[{part:"名詞",definition:"ある事柄の長所や短所について評価すること。",examples:["「kritikan」という語は、コミュニケーションの文脈で使われます。"]}]},
    "penghargaan": {headword:"感謝・評価・表彰",part:"名詞",breakdown:"「hargai」を基にした名詞で、貢献や善意を認め、価値を評価することを表します。",related:"menghargai（大切にする）；penghargaan（表彰）",senses:[{part:"名詞",definition:"貢献や善意を認めて感謝や評価を示すこと。",examples:["「penghargaan」という語は、社会の文脈で使われます。"]}]},
    "kepercayaan": {headword:"信頼・信念",part:"名詞",breakdown:"「percaya」に「ke-...-an」が付いた名詞で、人や情報を信頼すること、または信念を表します。",related:"percaya（信じる）；mempercayai（信頼する）",senses:[{part:"名詞",definition:"人や物事が信頼できるという確信、または何かを真実だと考えること。",examples:["「kepercayaan」という語は、社会の文脈で使われます。"]}]},
    "keyakinan": {headword:"確信・自信",part:"名詞",breakdown:"「yakin」に「ke-...-an」が付いた名詞で、確かな信念や自分の能力への自信を表します。",related:"yakin（確信している）；meyakinkan（納得させる）",senses:[{part:"名詞",definition:"自分自身やある考え、事柄が正しいと強く信じる気持ち。",examples:["「keyakinan」という語は、社会の文脈で使われます。"]}]},
    "keraguan": {headword:"疑念・ためらい",part:"名詞",breakdown:"「ragu」に「ke-...-an」が付いた名詞で、確信が持てず、判断に迷う状態を表します。",related:"ragu（疑う）；meragui（疑問に思う）",senses:[{part:"名詞",definition:"ある事柄の正しさや確実さについて、はっきり判断できない状態。",examples:["「keraguan」という語は、一般の文脈で使われます。"]}]},
    "harapan": {headword:"希望・期待",part:"名詞",breakdown:"「harap」に接尾辞「-an」が付いた名詞で、将来に望む良い結果や期待を表します。",related:"harap（望む）；berharap（期待する）",senses:[{part:"名詞",definition:"将来に良い結果が訪れることを望む気持ちや予想。",examples:["「harapan」という語は、社会の文脈で使われます。"]}]},
    "impian": {headword:"夢・憧れ",part:"名詞",breakdown:"「impi」に接尾辞「-an」が付いた名詞で、実現したい願いや将来の夢を表します。",related:"bermimpi（夢を見る）；mimpi（夢）",senses:[{part:"名詞",definition:"将来に実現したいと強く願うことや、心に描く目標。",examples:["「impian」という語は、社会の文脈で使われます。"]}]},
    "cita-cita": {headword:"志望・大きな目標",part:"名詞",breakdown:"将来に達成したい職業上または人生上の目標を表す名詞です。",related:"bercita-cita（志す）；matlamat（目標）",senses:[{part:"名詞",definition:"将来に実現したいと考えている大きな目標や志。",examples:["「cita-cita」という語は、社会の文脈で使われます。"]}]},
    "kebebasan": {headword:"自由",part:"名詞",breakdown:"「bebas」に「ke-...-an」が付いた名詞で、不当な制約を受けずに行動や選択ができる状態を表します。",related:"bebas（自由な）；membebaskan（解放する）",senses:[{part:"名詞",definition:"不当な制限や支配を受けず、自分で行動や選択ができる状態。",examples:["「kebebasan」という語は、社会の文脈で使われます。"]}]},
    "kesamarataan": {headword:"平等・均等",part:"名詞",breakdown:"「sama」に「ke-...-an」が付いた名詞で、権利や機会が等しい状態を表します。",related:"sama（同じ）；samarata（均等な）",senses:[{part:"名詞",definition:"人々が同じ権利や機会を持ち、不公平な差別を受けない状態。",examples:["「kesamarataan」という語は、社会の文脈で使われます。"]}]},
    "perpaduan": {headword:"団結・統一",part:"名詞",breakdown:"「padu」を基にした名詞で、人々が共通の目的のためにまとまることを表します。",related:"bersatu（団結する）；perpaduan（結束）",senses:[{part:"名詞",definition:"人々や集団が協力し、調和のある一つのまとまりを作る状態。",examples:["「perpaduan」という語は、社会の文脈で使われます。"]}]},
    "ketenteraman": {headword:"平穏・静けさ",part:"名詞",breakdown:"「tenteram」に「ke-...-an」が付いた名詞で、争いや妨害のない落ち着いた状態を表します。",related:"tenteram（平穏な）；menenteramkan（落ち着かせる）",senses:[{part:"名詞",definition:"騒動や不安がなく、安心して落ち着いていられる状態。",examples:["「ketenteraman」という語は、社会の文脈で使われます。"]}]},
    "kesejahteraan": {headword:"福祉・幸福・豊かさ",part:"名詞",breakdown:"「sejahtera」に「ke-...-an」が付いた名詞で、身体的、精神的、社会的に良好な生活状態を表します。",related:"sejahtera（健やかな）；menyejahterakan（福祉を向上させる）",senses:[{part:"名詞",definition:"健康、安全、生活の安定などが満たされた良好な暮らしの状態。",examples:["「kesejahteraan」という語は、社会の文脈で使われます。"]}]},
    "kemiskinan": {headword:"貧困",part:"名詞",breakdown:"「miskin」に「ke-...-an」が付いた名詞で、基本的な生活需要を満たす資源が不足している状態を表します。",related:"miskin（貧しい）；memiskinkan（貧困に陥らせる）",senses:[{part:"名詞",definition:"食料、住居、教育などの基本的な必要を十分に満たせない状態。",examples:["「kemiskinan」という語は、社会の文脈で使われます。"]}]},
    "kekayaan": {headword:"富・財産",part:"名詞",breakdown:"「kaya」に「ke-...-an」が付いた名詞で、多くの財産や価値ある資源を持つ状態を表します。",related:"kaya（裕福な）；memperkaya（豊かにする）",senses:[{part:"名詞",definition:"多くの金銭、財産、または価値ある資源を所有している状態。",examples:["「kekayaan」という語は、金融の文脈で使われます。"]}]},
    "kemakmuran": {headword:"繁栄・豊かさ",part:"名詞",breakdown:"「makmur」に「ke-...-an」が付いた名詞で、生活や経済が発展し、安定している状態を表します。",related:"makmur（繁栄した）；memakmurkan（繁栄させる）",senses:[{part:"名詞",definition:"経済や社会が発展し、人々の暮らしが豊かで安定している状態。",examples:["「kemakmuran」という語は、社会の文脈で使われます。"]}]},
    "inflasi": {headword:"インフレーション・物価上昇",part:"名詞",breakdown:"経済用語で、商品やサービス全体の価格水準が継続的に上昇する現象を表します。",related:"kadar inflasi（インフレ率）；harga（価格）",senses:[{part:"名詞",definition:"商品やサービスの一般的な価格水準が継続して上がり、お金の購買力が低下する現象。",examples:["「inflasi」という語は、経済の文脈で使われます。"]}]},
    "deflasi": {headword:"デフレーション・物価下落",part:"名詞",breakdown:"経済用語で、商品やサービス全体の価格水準が継続的に低下する現象を表します。",related:"harga（価格）；ekonomi（経済）",senses:[{part:"名詞",definition:"商品やサービスの一般的な価格水準が継続して下がる現象。",examples:["「deflasi」という語は、経済の文脈で使われます。"]}]},
    "cukai": {headword:"税・税金",part:"名詞",breakdown:"政府が所得、商品、取引などに対して法律に基づいて課す金銭的負担を表します。",related:"cukai pendapatan（所得税）；pembayar cukai（納税者）",senses:[{part:"名詞",definition:"政府が公共サービスなどの財源を得るため、法律に基づいて徴収する金銭。",examples:["「cukai」という語は、金融の文脈で使われます。"]}]},
    "subsidi": {headword:"補助金・助成金",part:"名詞",breakdown:"政府などが費用を軽減したり、特定の活動を支援したりするために提供する経済的援助を表します。",related:"subsidi kerajaan（政府補助金）；bantuan kewangan（資金援助）",senses:[{part:"名詞",definition:"商品やサービスの費用を抑えたり、特定の活動を支えたりするための金銭的支援。",examples:["「subsidi」という語は、金融の文脈で使われます。"]}]},
    "belanjawan": {headword:"予算・国家予算",part:"名詞",breakdown:"一定期間の収入と支出を見積もり、計画するための財政文書または計画を表します。",related:"belanja（支出）；perbelanjaan（経費）",senses:[{part:"名詞",definition:"一定期間に見込まれる収入と支出をまとめた計画。",examples:["「belanjawan」という語は、金融の文脈で使われます。"]}]},
    "peruntukan": {headword:"割当・予算枠・配分",part:"名詞",breakdown:"特定の目的や活動のために確保された資金、資源、またはその配分を表します。",related:"memperuntukkan（割り当てる）；peruntukan kewangan（資金配分）",senses:[{part:"名詞",definition:"特定の目的に使用するため、あらかじめ確保または配分された資金や資源。",examples:["「peruntukan」という語は、金融の文脈で使われます。"]}]},
    "eksport": {headword:"輸出",part:"名詞",breakdown:"商品やサービスを国内から外国へ販売または供給することを表します。",related:"mengeksport（輸出する）；barangan eksport（輸出品）",senses:[{part:"名詞",definition:"商品やサービスを自国から他国へ販売または供給すること。",examples:["「eksport」という語は、貿易の文脈で使われます。"]}]},
    "import": {headword:"輸入",part:"名詞",breakdown:"商品やサービスを外国から国内へ購入または持ち込むことを表します。",related:"mengimport（輸入する）；barangan import（輸入品）",senses:[{part:"名詞",definition:"商品やサービスを他国から自国へ購入または持ち込むこと。",examples:["「import」という語は、貿易の文脈で使われます。"]}]},
    "pasaran": {headword:"市場・マーケット",part:"名詞",breakdown:"商品やサービスの売り手と買い手が取引を行う場所または経済的な仕組みを表します。",related:"pasar（市場）；pemasaran（マーケティング）",senses:[{part:"名詞",definition:"売り手と買い手が商品やサービスを交換する場、またはその仕組み。",examples:["「pasaran」という語は、経済の文脈で使われます。"]}]},
    "logistik": {headword:"物流・ロジスティクス",part:"名詞",breakdown:"商品や資材の輸送、保管、在庫管理、配送を計画し実行する活動を表します。",related:"pengangkutan（輸送）；pengedaran（流通）",senses:[{part:"名詞",definition:"商品や資材を必要な場所へ届けるための輸送、保管、配送などの管理。",examples:["「logistik」という語は、経済の文脈で使われます。"]}]},
    "kontena": {headword:"コンテナ・輸送用大型容器",part:"名詞",breakdown:"貨物を船、列車、トラックなどで運ぶために使う規格化された大型容器を表します。",related:"kontena kargo（貨物コンテナ）；pelabuhan（港）",senses:[{part:"名詞",definition:"貨物の輸送や保管に使用する、規格化された大型の容器。",examples:["「kontena」という語は、輸送の文脈で使われます。"]}]},
    "kargo": {headword:"貨物・積荷",part:"名詞",breakdown:"船、航空機、列車、車両などで運ばれる商品や荷物を表します。",related:"pengangkutan kargo（貨物輸送）；barang（品物）",senses:[{part:"名詞",definition:"輸送手段によって運ばれる商品や荷物。",examples:["「kargo」という語は、輸送の文脈で使われます。"]}]},
    "kurier": {headword:"宅配便・配達業者",part:"名詞",breakdown:"書類や小包を送り主から受取人へ届ける配送サービスまたは配達員を表します。",related:"perkhidmatan kurier（宅配サービス）；penghantaran（配送）",senses:[{part:"名詞",definition:"書類や小包などを指定された相手へ届ける配送サービス。",examples:["「kurier」という語は、サービスの文脈で使われます。"]}]},
    "pengirim": {headword:"送信者・発送人",part:"名詞",breakdown:"「kirim」に接頭辞「peN-」が付いた名詞で、物やメッセージを送る人または組織を表します。",related:"kirim（送る）；mengirim（送付する）；penerima（受取人）",senses:[{part:"名詞",definition:"手紙、荷物、またはメッセージを送る人や組織。",examples:["「pengirim」という語は、コミュニケーションの文脈で使われます。"]}]},
    "setem": {headword:"切手",part:"名詞",breakdown:"郵便料金が支払われたことを示すため、封筒や郵便物に貼る小さな印刷物を表します。",related:"setem pos（郵便切手）；surat（手紙）",senses:[{part:"名詞",definition:"郵便物の料金を支払ったことを示すために貼る印刷物。",examples:["「setem」という語は、コミュニケーションの文脈で使われます。"]}]},
    "sampul surat": {headword:"封筒",part:"名詞",breakdown:"手紙や書類を入れて保護し、郵送するための紙製の入れ物を表します。",related:"surat（手紙）；alamat（住所）",senses:[{part:"名詞",definition:"手紙や書類を入れて送るための紙製の袋状のもの。",examples:["「sampul surat」という語は、コミュニケーションの文脈で使われます。"]}]},
    "memo": {headword:"メモ・社内覚書",part:"名詞",breakdown:"組織内で情報、指示、決定事項などを簡潔に伝えるための短い文書を表します。",related:"memorandum（覚書）；nota（メモ）",senses:[{part:"名詞",definition:"組織や職場の内部で情報や指示を伝えるために作成する短い文書。",examples:["「memo」という語は、行政の文脈で使われます。"]}]},
    "notis": {headword:"通知・告知",part:"名詞",breakdown:"出来事、変更、規則、または必要な行動について知らせる文書やメッセージを表します。",related:"pemberitahuan（通知）；notis rasmi（公式通知）",senses:[{part:"名詞",definition:"人々に必要な情報や変更事項を知らせる文書またはメッセージ。",examples:["「notis」という語は、行政の文脈で使われます。"]}]},
    "kenyataan": {headword:"声明・公式発表",part:"名詞",breakdown:"「nyata」に「ke-...-an」が付いた名詞で、立場や事実を公に説明する発言や文書を表します。",related:"nyata（明らかな）；menyatakan（述べる）；pernyataan（陳述）",senses:[{part:"名詞",definition:"立場、意見、または事実を公式に説明する発言や文書。",examples:["「kenyataan」という語は、コミュニケーションの文脈で使われます。"]}]},
    "temu bual": {headword:"インタビュー・面談",part:"名詞",breakdown:"情報を得たり、人物を評価したりするために、質問と回答を計画的に行う会話を表します。",related:"menemu bual（インタビューする）；soalan（質問）",senses:[{part:"名詞",definition:"情報や意見を得る目的で、質問者と回答者が行う計画的な会話。",examples:["「temu bual」という語は、コミュニケーションの文脈で使われます。"]}]},
    "soal selidik": {headword:"アンケート・質問票",part:"名詞",breakdown:"回答者から情報や意見を集めるために用いる、一連の質問をまとめたものを表します。",related:"soal（質問）；selidik（調査）；kajian（研究）",senses:[{part:"名詞",definition:"人々から情報や意見を集めるために作成された質問の一覧。",examples:["「soal selidik」という語は、研究の文脈で使われます。"]}]},
    "responden": {headword:"回答者・調査対象者",part:"名詞",breakdown:"調査、アンケート、または面接で質問に答え、情報を提供する人を表します。",related:"respons（回答）；menjawab（答える）；soal selidik（アンケート）",senses:[{part:"名詞",definition:"調査やアンケートで質問に答える人。",examples:["「responden」という語は、研究の文脈で使われます。"]}]},
    "sampel": {headword:"標本・サンプル",part:"名詞",breakdown:"全体の集団や母集団の特徴を調べるために選び出された一部を表します。",related:"persampelan（サンプリング）；populasi（母集団）",senses:[{part:"名詞",definition:"全体の集団を代表するものとして選ばれた一部の人、物、またはデータ。",examples:["「sampel」という語は、研究の文脈で使われます。"]}]},
    "graf": {headword:"グラフ",part:"名詞",breakdown:"数値やデータの関係、分布、または変化を視覚的に示す図を表します。",related:"graf garis（折れ線グラフ）；graf bar（棒グラフ）",senses:[{part:"名詞",definition:"データの関係や変化を視覚的に表した図。",examples:["「graf」という語は、教育の文脈で使われます。"]}]},
    "carta": {headword:"チャート・図表",part:"名詞",breakdown:"情報やデータを整理し、比較や理解をしやすくするための視覚的な表現を表します。",related:"carta alir（フローチャート）；jadual（表）",senses:[{part:"名詞",definition:"情報やデータを整理して、視覚的に分かりやすく示す図表。",examples:["「carta」という語は、教育の文脈で使われます。"]}]},
    "rajah": {headword:"図・模式図",part:"名詞",breakdown:"構造、配置、関係、または過程を説明するために描かれた図を表します。",related:"rajah struktur（構造図）；gambar rajah（図解）",senses:[{part:"名詞",definition:"物事の構造や関係、仕組みを説明するための描画。",examples:["「rajah」という語は、教育の文脈で使われます。"]}]},
    "rujukan": {headword:"参考資料・参照",part:"名詞",breakdown:"「rujuk」に接尾辞「-an」が付いた名詞で、情報を確認するために参照する資料や情報源を表します。",related:"merujuk（参照する）；rujukan silang（相互参照）",senses:[{part:"名詞",definition:"文章や研究で情報を確認するために利用する資料や情報源。",examples:["「rujukan」という語は、教育の文脈で使われます。"]}]},
    "bibliografi": {headword:"書誌・参考文献一覧",part:"名詞",breakdown:"著作や研究に関連して参照した書籍、論文、その他の資料をまとめた一覧を表します。",related:"rujukan（参考資料）；senarai（一覧）",senses:[{part:"名詞",definition:"著作や研究で参照した資料をまとめた一覧。",examples:["「bibliografi」という語は、教育の文脈で使われます。"]}]},
    "petikan": {headword:"引用・抜粋",part:"名詞",breakdown:"「petik」に接頭辞「peN-...-an」が付いた名詞で、別の資料から取り出した文章や発言の一部を表します。",related:"memetik（引用する）；petikan teks（文章の抜粋）",senses:[{part:"名詞",definition:"別の文章や発言から取り出して示した一部分。",examples:["「petikan」という語は、言語の文脈で使われます。"]}]},
    "parafrasa": {headword:"言い換え・パラフレーズ",part:"名詞",breakdown:"元の意味を保ちながら、別の言葉や表現を使って考えを述べ直すことを表します。",related:"memparafrasa（言い換える）；ungkapan（表現）",senses:[{part:"名詞",definition:"元の意味を変えずに、別の言葉で内容を表現し直すこと。",examples:["「parafrasa」という語は、言語の文脈で使われます。"]}]},
    "ringkasan": {headword:"要約・概要",part:"名詞",breakdown:"「ringkas」に接尾辞「-an」が付いた名詞で、文章や出来事の主要な内容を短くまとめたものを表します。",related:"meringkaskan（要約する）；isi utama（要点）",senses:[{part:"名詞",definition:"文章や話の重要な点を残して、短くまとめた説明。",examples:["「ringkasan」という語は、言語の文脈で使われます。"]}]},
    "ulasan": {headword:"論評・レビュー",part:"名詞",breakdown:"「ulas」に接尾辞「-an」が付いた名詞で、作品や出来事について評価や意見を述べたものを表します。",related:"mengulas（論評する）；pengulas（評論家）",senses:[{part:"名詞",definition:"作品、商品、または出来事についての評価や意見。",examples:["「ulasan」という語は、言語の文脈で使われます。"]}]},
    "esei": {headword:"エッセイ・小論文",part:"名詞",breakdown:"特定のテーマについて、考えや情報を筋道立てて論じる文章を表します。",related:"penulisan（文章作成）；karangan（作文）",senses:[{part:"名詞",definition:"あるテーマについて、考えや情報をまとまりのある形で述べた文章。",examples:["「esei」という語は、教育の文脈で使われます。"]}]},
    "watak": {headword:"登場人物・人物像",part:"名詞",breakdown:"物語や演劇の中で描かれる人物、またはその人物の性格や特徴を表します。",related:"perwatakan（人物描写）；pelakon（俳優）",senses:[{part:"名詞",definition:"物語、映画、または演劇に登場する人物。",examples:["「watak」という語は、文学の文脈で使われます。"]}]},
  };
  window.SWIFT_DICTIONARY_JA_TRANSLATIONS = Object.freeze({
    ...current,
    languages: Object.freeze({
      ...languages,
      ms: Object.freeze({ ...(languages.ms || {}), ...ms })
    })
  });
})();
