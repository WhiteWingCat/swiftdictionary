/* U3.5 explicit reading/sense overrides for the ten legacy slash-reading records
 * that lacked structured sense arrays at the Phase 0 audit.
 */
(() => {
  "use strict";
  const overrides = {
    "当": {
      readings:[{pinyin:"dāng",tone:1},{pinyin:"dàng",tone:4}],
      senses:[
        {part:"读音 dāng",definition:"to be; to act as; to serve as; should",definitionZh:"表示担任、充当或应当。",definitionMs:"menjadi; bertindak sebagai; patut"},
        {part:"读音 dàng",definition:"appropriate; suitable; to pawn or pledge",definitionZh:"表示合适、恰当；也可表示典当。",definitionMs:"sesuai; wajar; menggadaikan"}
      ],
      review:{status:"resolved",note:"Both common readings have separate sense records."}
    },
    "没": {
      readings:[{pinyin:"méi",tone:2},{pinyin:"mò",tone:4}],
      senses:[
        {part:"读音 méi",definition:"not; have not; there is no",definitionZh:"用于否定存在、拥有或动作完成。",definitionMs:"tidak; belum; tiada"},
        {part:"读音 mò",definition:"to sink; to submerge; to disappear",definitionZh:"表示沉入水中或逐渐消失。",definitionMs:"tenggelam; menenggelamkan; lenyap"}
      ],
      review:{status:"resolved",note:"The negative méi reading is separated from the literary/verb mò reading."}
    },
    "答": {
      readings:[{pinyin:"dá",tone:2},{pinyin:"dā",tone:1}],
      senses:[
        {part:"读音 dá",definition:"to answer; to reply",definitionZh:"回答问题或回应别人。",definitionMs:"menjawab; membalas"},
        {part:"读音 dā",definition:"to agree; to respond in fixed expressions such as 答应",definitionZh:"用于答应等固定词语，表示同意或应允。",definitionMs:"bersetuju; mengiyakan"}
      ],
      review:{status:"resolved",note:"The dā reading is limited to its attested fixed-expression usage."}
    },
    "六": {
      readings:[{pinyin:"liù",tone:4},{pinyin:"lù",tone:4}],
      senses:[
        {part:"读音 liù",definition:"six; the number 6",definitionZh:"数字六。",definitionMs:"enam; nombor 6"},
        {part:"读音 lù",definition:"reading used in certain place names, such as 六安",definitionZh:"用于六安等少数专名中的读音。",definitionMs:"bacaan yang digunakan dalam nama khas tertentu seperti Lu'an"}
      ],
      review:{status:"resolved",note:"The lù reading is identified as a proper-name reading, not a general numeral reading."}
    },
    "么": {
      readings:[{pinyin:"me",tone:"neutral"},{pinyin:"ma",tone:"neutral"},{pinyin:"yāo",tone:1}],
      senses:[
        {part:"读音 me",definition:"neutral-tone suffix in words such as 什么 and 怎么",definitionZh:"用于什么、怎么、多么等词中的轻声音节。",definitionMs:"suku kata nada neutral dalam perkataan seperti 什么 dan 怎么"},
        {part:"读音 ma",definition:"variant particle reading recorded in dictionaries; limited usage",definitionZh:"词典记录的轻声助词读音，使用范围较有限。",definitionMs:"bacaan partikel bernada neutral yang direkodkan dalam kamus; penggunaannya terhad"},
        {part:"读音 yāo",definition:"variant reading associated with 幺 in digit or name usage",definitionZh:"与幺相关的少见读音，可见于数字或专名用法。",definitionMs:"bacaan jarang yang berkaitan dengan 幺, digunakan dalam nombor atau nama khas"}
      ],
      review:{status:"resolved_with_usage_note",note:"The three source-listed readings are kept distinct; the ma reading is marked as limited usage."}
    },
    "跑": {
      readings:[{pinyin:"pǎo",tone:3},{pinyin:"páo",tone:2}],
      senses:[
        {part:"读音 pǎo",definition:"to run; to run away; to run errands",definitionZh:"快速用脚移动、逃跑或为某事奔走。",definitionMs:"berlari; melarikan diri; menjalankan urusan"},
        {part:"读音 páo",definition:"to paw or scrape the ground, of an animal",definitionZh:"指马等动物用蹄刨地。",definitionMs:"mengais atau menggaru tanah dengan kuku, bagi haiwan"}
      ],
      review:{status:"resolved",note:"The common running sense is separated from the animal-action reading."}
    },
    "期": {
      displayPhonetic:"qī",
      readings:[{pinyin:"qī",tone:1}],
      senses:[{part:"读音 qī",definition:"period; phase; term; date; to hope",definitionZh:"表示一段时间、阶段、期限或期望。",definitionMs:"tempoh; fasa; jangka masa; berharap"}],
      review:{status:"partially_resolved",excludedReadings:["qí"],note:"Only qī is retained in Pinyin Family. The legacy qí alternative has no sufficiently clear sense association in this record and is intentionally excluded pending community/reference review."}
    },
    "玩": {
      displayPhonetic:"wán",
      readings:[{pinyin:"wán",tone:2}],
      senses:[{part:"读音 wán",definition:"to play; to have fun; toy; to trifle with",definitionZh:"表示玩耍、娱乐、玩具或戏弄。",definitionMs:"bermain; berseronok; mainan; mempermainkan"}],
      review:{status:"partially_resolved",excludedReadings:["wàn"],note:"Only the common wán reading is retained in Pinyin Family. The legacy wàn alternative is excluded pending reliable sense-specific confirmation."}
    },
    "远": {
      displayPhonetic:"yuǎn",
      readings:[{pinyin:"yuǎn",tone:3}],
      senses:[{part:"读音 yuǎn",definition:"far; distant; remote; to distance oneself",definitionZh:"表示距离遥远或关系疏远。",definitionMs:"jauh; terpencil; menjauhkan diri"}],
      review:{status:"partially_resolved",excludedReadings:["yuàn"],note:"Only yuǎn is retained in Pinyin Family. The legacy yuàn alternative is excluded pending reliable sense-specific confirmation."}
    },
    "骑": {
      readings:[{pinyin:"qí",tone:2},{pinyin:"jì",tone:4}],
      senses:[
        {part:"读音 qí",definition:"to ride; to sit astride; to mount",definitionZh:"骑在马、自行车等上面。",definitionMs:"menunggang; duduk mengangkang"},
        {part:"读音 jì",definition:"mounted soldier; cavalry; a horseman",definitionZh:"指骑马作战的士兵或骑兵。",definitionMs:"askar berkuda; pasukan berkuda"}
      ],
      review:{status:"resolved",note:"The verb qí and the literary noun jì are kept in separate families."}
    }
  };

  const entries = [
    ...(window.SWIFT_CHINESE_BASE_DICTIONARY || []),
    ...(window.SWIFT_CHINESE_WORDS || [])
  ];
  const byWord = new Map(entries.map(entry => [entry.word, entry]));

  // The 206-entry original base catalogue was audited against the pinned
  // CC-CEDICT snapshot by simplified single-character headword and pinyin/tone.
  // The audit normalizes ü/u: and explicitly neutral-tone syllables; it does
  // not claim that an automated gloss comparison is a human linguistic review.
  for (const entry of window.SWIFT_CHINESE_BASE_DICTIONARY || []) {
    entry.sourceIds = Array.from(new Set([...(entry.sourceIds || []), "cc-cedict-2026-11-20"]));
    entry.contentStatus = "approved";
    entry.reviewBasis = "legacy_cc_cedict_headword_pinyin_tone_match_owner_approved_for_live_review";
    entry.provenance = Object.assign(entry.provenance || {}, {
      sourceSnapshot: "CC-CEDICT 2026-11-20",
      auditStatus: "headword_pinyin_tone_match",
      matchBasis: "Simplified single-character headword and pinyin/tone matched against the pinned CC-CEDICT snapshot after ü/u: and neutral-tone normalization.",
      glossAudit: "Automated token-overlap comparison only; not a human source-text review.",
      reviewBasis: entry.reviewBasis
    });
  }

  // All existing Chinese expansion entries retain their source IDs and are
  // owner-approved for live community review without claiming native review.
  for (const entry of window.SWIFT_CHINESE_WORDS || []) {
    entry.contentStatus = "approved";
    if (!entry.reviewBasis) {
      entry.reviewBasis = entry.provenance?.reviewBasis || "legacy_source_mapped_owner_approved_for_live_review";
    }
    if (!entry.provenance) entry.provenance = {};
    if (!entry.provenance.reviewBasis) entry.provenance.reviewBasis = entry.reviewBasis;
    if (!entry.provenance.editorialStatus) entry.provenance.editorialStatus = "approved";
  }

  for (const [word, override] of Object.entries(overrides)) {
    const entry = byWord.get(word);
    if (!entry) continue;
    entry.sourcePhonetic = entry.phonetic;
    if (override.displayPhonetic) entry.phonetic = override.displayPhonetic;
    entry.pinyinReadings = override.readings;
    entry.senses = override.senses;
    entry.readingReview = override.review;
  }
})();
