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
      aberration:{
        headword:"異常・逸脱",
        senses:[{
          definition:"正常、予想される状態、または典型的な状態から外れていること。",
          examples:["その異例の結果は、再び現れるまで一時的な異常として扱われた。","例年より非常に暖かい冬が一度だけ起きたことは、長期的な気候記録の中では異常な出来事だった。"]
        }]
      }
    }),
    zh:Object.freeze({
      "一":{
        headword:"一（いち・ひとつ）",
        senses:[{
          definition:"数の1を表す字。数量を数えるほか、量詞とともに名詞を表す際にも使われる。",
          examples:["私には質問が一つあります。"]
        }]
      }
    }),
    ms:Object.freeze({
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