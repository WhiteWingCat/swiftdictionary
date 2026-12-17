/* U3.10 Japanese Dictionary support — Simplified Chinese tranche 11.
 * Completes the second sense for 11 previously partial multi-reading entries.
 * Machine-assisted Japanese draft; automated parity checks are not human linguistic certification.
 */
(() => {
  const current = window.SWIFT_DICTIONARY_JA_TRANSLATIONS || {};
  const languages = current.languages || {};
  const zh = {
    "当": {headword:"〜である・担当する・〜すべき／適切な",part:"漢字",breakdown:"複数の読みと意味を持つ漢字です。常用語で読み方を覚え、部品だけから発音を推測しないようにしましょう。",related:"当然；当面；恰当",examples:["あなたは彼に直接尋ねるべきです。"],senses:[{"part":"動詞・助動詞","definition":"役割を務めること、何かに相当すること、または〜すべきであることを表します。","examples":["あなたは彼に直接尋ねるべきです。"]},{"part":"形容詞・動詞","definition":"状況や目的に合っていること。また、物を担保として預けることを表します。","examples":[]}]},
    "没": {headword:"ない・まだ〜していない／沈む",part:"漢字",breakdown:"氵は水に関係する部首ですが、否定の意味は語全体の用法として覚えます。méi と mò の二つの読みがあります。",related:"没有（ない）；没关系（大丈夫）；沉没（沈没する）",examples:["私はまだ朝ご飯を食べていません。"],senses:[{"part":"副詞・動詞","definition":"存在・所有・動作の未完了などを否定する表現です。","examples":["私はまだ朝ご飯を食べていません。"]},{"part":"動詞","definition":"水中に沈むことや、姿が見えなくなることを表します。","examples":[]}]},
    "答": {headword:"答える・回答する・承諾する",part:"漢字",breakdown:"上部の竹冠と下部の「合」が現代の字形を作ります。部品は字形を識別する手掛かりとして覚えましょう。",related:"回答（答える）；答案（答え）；答应（承諾する）",examples:["この質問に答えてください。"],senses:[{"part":"動詞","definition":"質問に答えたり、相手の言葉に返答したりすることを表します。","examples":["この質問に答えてください。"]},{"part":"動詞","definition":"「答应」のような決まった表現で使われ、同意や承諾を表します。","examples":[]}]},
    "场": {headword:"場所・会場・回（行事の量詞）",part:"名詞・量詞",breakdown:"「場」の簡体字です。場所を表すほか、試合や天候などの出来事を数える量詞としても使います。",related:"広場；会場；試合；一回",examples:["この試合はとても見応えがあります。"],senses:[{"part":"名詞","definition":"活動や行事を行う場所、会場、または競技場を表します。","examples":["学校には運動場があります。"]},{"part":"量詞","definition":"雨や試合など、特定の出来事が起きた回数を数える量詞です。","examples":["昨夜、ひと雨降りました。"]}]},
    "打": {headword:"打つ・電話をかける・ダース",part:"動詞・量詞",breakdown:"手を使う動作や電話をかけることを表すほか、12個を一組として数える量詞にもなります。",related:"打電話（電話をかける）；打球（ボールを打つ）；一打（1ダース）",examples:["彼は毎日バスケットボールをします。"],senses:[{"part":"動詞","definition":"手や道具でたたくこと、球技をすること、電話をかけることなどを表します。","examples":["私は毎日母に電話をかけます。"]},{"part":"量詞","definition":"12個を一組として数える単位で、「ダース」に当たります。","examples":["私は卵を一ダース買いました。"]}]},
    "大": {headword:"大きい・偉大な／医師（伝統的な呼称）",part:"形容詞・名詞",breakdown:"大きさや程度を表す基本的な漢字です。別の読みは「大夫」という語で医師を指すときに使われます。",related:"大人；大学；大小；大夫（医師）",examples:["この部屋はとても広いです。"],senses:[{"part":"形容詞","definition":"大きさ、規模、程度が大きいことや、年上であることを表します。","examples":["この家はとても大きいです。"]},{"part":"名詞","definition":"「大夫」という語で使われ、医師を指す伝統的な呼び方です。","examples":["私は医師に診察してもらいました。"]}]},
    "地": {headword:"地面・土地／副詞を作る助詞",part:"名詞・助詞",breakdown:"「地面・土地」を表す読みと、動詞などを修飾する副詞句を作る読みがあります。",related:"地方；土地；地上；认真地（熱心に）",examples:["地面に本が一冊あります。"],senses:[{"part":"名詞","definition":"地面、土地、場所、または地球の表面を表します。","examples":["子どもは地面に座っています。"]},{"part":"助詞","definition":"形容詞などの後に付いて、副詞的に動作の様子を説明する表現を作ります。","examples":["彼女は熱心に勉強しています。"]}]},
    "都": {headword:"みんな・すべて／首都・大都市",part:"副詞・名詞",breakdown:"「すべて」を表す読みと、首都や大都市を表す読みがあります。",related:"都合；都市；首都；全部",examples:["私たちはみんなこの本が好きです。"],senses:[{"part":"副詞","definition":"複数の人や物のすべてに当てはまること、または両方であることを表します。","examples":["私たちはみんな中国語が好きです。"]},{"part":"名詞","definition":"国や地域の中心となる都市、または大きな都市を表します。","examples":["北京は中国の首都です。"]}]},
    "儿": {headword:"子ども・息子／儿化の語尾",part:"名詞・接尾要素",breakdown:"子どもや息子を指すほか、中国語では語の末尾に付いて儿化音を示すことがあります。",related:"儿子（息子）；儿童（子ども）；儿化（儿化音）",examples:["彼は家族の中で一番年下の息子です。"],senses:[{"part":"名詞","definition":"子どもや息子を表します。","examples":["息子は学校で勉強しています。"]},{"part":"接尾要素","definition":"中国語の語尾に付いて、儿化音を作る中立声調の接尾要素です。","examples":["花が咲きました。"]}]},
    "分": {headword:"分ける・配る・分／部分・持ち分",part:"動詞・名詞・量詞",breakdown:"物を分けたり配ったりする動作と、部分や持ち分を表す用法があります。時間の単位「分」にも使われます。",related:"部分；分数；分かれる；一分（1分）",examples:["ケーキを四つに分けてください。"],senses:[{"part":"動詞・名詞","definition":"物を分けたり配ったりすること、また時間の単位である分を表します。","examples":["リンゴを二つに分けてください。"]},{"part":"名詞","definition":"全体の中の一部分や、個人が受け持つ持ち分を表します。","examples":["これは私が担当すべき部分です。"]}]},
    "干": {headword:"乾いた・乾く／する・働く",part:"形容詞・動詞",breakdown:"乾燥した状態を表す読みと、行動や仕事をすることを表す読みがあります。",related:"乾燥；干す；働く；仕事をする",examples:["彼は毎日会社で働いています。"],senses:[{"part":"形容詞","definition":"水分がなく、濡れていない状態を表します。","examples":["服はもう乾きました。"]},{"part":"動詞","definition":"何かを行うことや、仕事をすることを表します。","examples":["彼はオフィスで働いています。"]}]},
  };
  window.SWIFT_DICTIONARY_JA_TRANSLATIONS = Object.freeze({
    ...current,
    languages: Object.freeze({
      ...languages,
      zh: Object.freeze({ ...(languages.zh || {}), ...zh })
    })
  });
})();
