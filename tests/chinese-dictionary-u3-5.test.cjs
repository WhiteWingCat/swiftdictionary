const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

function loadChineseDetail() {
  const window = { SWIFT_CHINESE_WORDS: [] };
  const context = vm.createContext({ window });
  vm.runInContext(read("data/languages/chinese-dictionary.js"), context);
  vm.runInContext(read("data/chinese-characters.js"), context);
  window.SWIFT_CHINESE_LEGACY_WORDS = window.SWIFT_CHINESE_WORDS;
  window.SWIFT_CHINESE_WORDS = [];
  vm.runInContext(read("data/chinese-dictionary-u3-5.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche6.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche7.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche8.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche9.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche10.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche11.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche12.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche13.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-reading-overrides.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-details.js"), context);
  vm.runInContext(read("js/languages/chinese-dictionary-detail.js"), context);
  const lexiconPath = path.join(root, "data/chinese-dictionary-u3-5-related-lexicon.js");
  if (fs.existsSync(lexiconPath)) vm.runInContext(read("data/chinese-dictionary-u3-5-related-lexicon.js"), context);
  return window;
}

test("About dialog attributes CC-CEDICT and FMLD data sources", () => {
  const html = read("index.html");
  assert.match(html, /CC-CEDICT contributors/);
  assert.match(html, /Free Mandarin Learner's Dictionary \(FMLD\)/);
  assert.match(html, /Creative Commons Attribution-ShareAlike 4\.0/);
  assert.match(html, /https:\/\/creativecommons\.org\/licenses\/by-sa\/4\.0\//);
  assert.match(html, /Chinese and Malaysian Malay explanations are machine-assisted/);
});

test("U3.5 Phase 2 adds unique, sourced, owner-approved Chinese character records", () => {
  const window = loadChineseDetail();
  const additions = window.SWIFT_CHINESE_WORDS;
  assert.equal(additions.length, 985);
  assert.equal(new Set(additions.map(entry => entry.word)).size, additions.length);
  for (const entry of additions) {
    assert.match(entry.word, /^\p{Script=Han}$/u);
    if (entry.sourceIds.some(sourceId => sourceId.startsWith("swift-ai-draft-2026-12-09"))) {
      assert.equal(entry.provenance.editorialStatus, "approved");
      assert.match(entry.provenance.sourceNote, /independently line-verified/i);
    } else {
      assert.ok(entry.sourceIds.includes("cc-cedict-2026-11-20"));
      assert.ok(entry.sourceIds.includes("unihan-18.0.0"));
    }
    assert.equal(entry.provenance.editorialStatus, "approved");
    assert.equal(entry.provenance.reviewBasis, "ai_assisted_owner_approved_for_live_review");
    assert.ok(entry.definition && entry.definitionZh && entry.definitionMs);
    assert.ok(entry.examples.length > 0);
    assert.doesNotMatch(entry.definitionMs, /\p{Script=Han}/u, "Malay definition must not contain untranslated Han characters");
  }
});





test("eleventh tranche adds 110 catalogue-audited AI-assisted single-character entries", () => {
  const entries = loadChineseDetail().SWIFT_CHINESE_WORDS;
  const batch = entries.filter(entry => entry.sourceIds?.includes("swift-ai-draft-2026-12-09-batch7"));
  assert.equal(batch.length, 110);
  assert.equal(new Set(batch.map(entry => entry.word)).size, 110);
  for (const entry of batch) {
    assert.match(entry.word, /^\p{Script=Han}$/u);
    assert.ok(entry.phonetic && entry.definition && entry.definitionZh && entry.definitionMs);
    assert.ok(entry.examples?.length && entry.related);
    assert.equal(entry.contentStatus, "approved");
    assert.equal(entry.reviewBasis, "ai_assisted_owner_approved_for_live_review");
    assert.match(entry.provenance.sourceNote, /not independently human-reviewed/i);
    assert.doesNotMatch(entry.definitionMs, /\p{Script=Han}/u);
  }
});



test("final thirteenth tranche adds 110 full-catalogue-audited unique character records", () => {
  const entries = loadChineseDetail().SWIFT_CHINESE_WORDS;
  const batch = entries.filter(entry => entry.sourceIds?.includes("swift-ai-draft-2026-12-09-batch9"));
  assert.equal(batch.length, 110);
  assert.equal(new Set(batch.map(entry => entry.word)).size, 110);
  for (const entry of batch) {
    assert.match(entry.word, /^\p{Script=Han}$/u);
    assert.ok(entry.phonetic && entry.definition && entry.definitionZh && entry.definitionMs);
    assert.ok(entry.examples?.length && entry.related);
    assert.equal(entry.contentStatus, "approved");
    assert.equal(entry.reviewBasis, "ai_assisted_owner_approved_for_live_review");
    assert.match(entry.provenance.sourceNote, /not independently human-reviewed/i);
    assert.doesNotMatch(entry.definitionMs, /\p{Script=Han}/u);
  }
});

test("final-tranche selected characters have complete structured detail translations", () => {
  const records = loadChineseDetail().SWIFT_CHINESE_DETAIL_U35;
  for (const word of ["探","挑","偷","弯","稳","夕","仙","虾","讯","邀"]) {
    const record = records[word];
    assert.equal(record?.commonContexts?.length, 2, "Common Contexts missing for " + word);
    assert.equal(record?.relatedWords?.length, 3, "Related Words missing for " + word);
    for (const item of [...record.commonContexts, ...record.relatedWords]) {
      assert.ok(item.pinyin);
      for (const language of ["en","zh","ms"]) assert.ok(item.translations?.[language]);
      assert.doesNotMatch(item.translations.ms, /\p{Script=Han}/u);
    }
  }
});

test("twelfth tranche adds 110 catalogue-audited AI-assisted single-character entries", () => {
  const entries = loadChineseDetail().SWIFT_CHINESE_WORDS;
  const batch = entries.filter(entry => entry.sourceIds?.includes("swift-ai-draft-2026-12-09-batch8"));
  assert.equal(batch.length, 110);
  assert.equal(new Set(batch.map(entry => entry.word)).size, 110);
  for (const entry of batch) {
    assert.match(entry.word, /^\p{Script=Han}$/u);
    assert.ok(entry.phonetic && entry.definition && entry.definitionZh && entry.definitionMs);
    assert.ok(entry.examples?.length && entry.related);
    assert.equal(entry.contentStatus, "approved");
    assert.equal(entry.reviewBasis, "ai_assisted_owner_approved_for_live_review");
    assert.match(entry.provenance.sourceNote, /not independently human-reviewed/i);
    assert.doesNotMatch(entry.definitionMs, /\p{Script=Han}/u);
  }
});

test("twelfth-tranche selected characters have complete structured details", () => {
  const records = loadChineseDetail().SWIFT_CHINESE_DETAIL_U35;
  for (const word of ["宝","抱","倍","笨","崩","逼","毕","避","编","沉"]) {
    const record = records[word];
    assert.equal(record?.commonContexts?.length, 2, "Common Contexts missing for " + word);
    assert.equal(record?.relatedWords?.length, 3, "Related Words missing for " + word);
    for (const item of [...record.commonContexts, ...record.relatedWords]) {
      assert.ok(item.pinyin);
      for (const language of ["en","zh","ms"]) assert.ok(item.translations?.[language]);
      assert.doesNotMatch(item.translations.ms, /\p{Script=Han}/u);
    }
  }
});

test("eighth tranche adds 161 distinct AI-assisted single-character records", () => {
  const window = loadChineseDetail();
  const entries = window.SWIFT_CHINESE_WORDS;
  const batch = entries.filter(entry => entry.sourceIds?.includes("swift-ai-draft-2026-12-09-batch4"));
  assert.equal(batch.length, 161);
  assert.equal(new Set(batch.map(entry => entry.word)).size, 161);
  for (const entry of batch) {
    assert.match(entry.word, /^\p{Script=Han}$/u);
    assert.ok(entry.phonetic && entry.definition && entry.definitionZh && entry.definitionMs);
    assert.ok(entry.examples?.length);
    assert.equal(entry.contentStatus, "approved");
    assert.equal(entry.reviewBasis, "ai_assisted_owner_approved_for_live_review");
    assert.doesNotMatch(entry.definitionMs, /\p{Script=Han}/u);
  }
});

test("seventh-tranche polyphonic characters retain reading-specific senses", () => {
  const api = loadChineseDetail().SwiftChineseDictionaryDetail;
  const entries = loadChineseDetail().SWIFT_CHINESE_WORDS;
  for (const word of ["匙","钉","扇","抹","露","屏","绷","扫","盖"]) {
    const entry = entries.find(item => item.word === word);
    assert.ok(entry, "missing polyphonic entry " + word);
    assert.ok(entry.pinyinReadings.length >= 2, "missing explicit readings for " + word);
    const readings = api.readingsFor(entry);
    assert.ok(readings.every(reading => reading.sense), "reading-specific sense missing for " + word);
  }
  const spoon = api.readingsFor(entries.find(item => item.word === "匙"));
  assert.equal(spoon.find(reading => reading.syllableKey === "chi").sense.definition, "spoon (in 汤匙)");
  assert.equal(spoon.find(reading => reading.syllableKey === "shi").sense.definition, "key (in 钥匙)");
});



test("ninth tranche adds 109 distinct AI-assisted Chinese character records", () => {
  const entries = loadChineseDetail().SWIFT_CHINESE_WORDS;
  const batch = entries.filter(entry => entry.sourceIds?.includes("swift-ai-draft-2026-12-09-batch5"));
  assert.equal(batch.length, 109);
  assert.equal(new Set(batch.map(entry => entry.word)).size, 109);
  for (const entry of batch) {
    assert.match(entry.word, /^\p{Script=Han}$/u);
    assert.ok(entry.phonetic && entry.definition && entry.definitionZh && entry.definitionMs);
    assert.ok(entry.examples?.length && entry.related);
    assert.equal(entry.contentStatus, "approved");
    assert.equal(entry.reviewBasis, "ai_assisted_owner_approved_for_live_review");
    assert.match(entry.provenance.sourceNote, /independently line-verified/i);
    assert.doesNotMatch(entry.definitionMs, /\p{Script=Han}/u);
  }
});

test("eighth-tranche polyphonic characters keep reading-specific senses", () => {
  const window = loadChineseDetail();
  const entries = window.SWIFT_CHINESE_WORDS;
  const api = window.SwiftChineseDictionaryDetail;
  for (const word of ["炸","夹","择","降","供","屏","扇","露","绷","刹"]) {
    const entry = entries.find(item => item.word === word);
    assert.ok(entry, "missing polyphonic entry " + word);
    assert.ok(entry.pinyinReadings?.length >= 2, "missing explicit readings for " + word);
    assert.ok(api.readingsFor(entry).every(reading => reading.sense), "reading-specific sense missing for " + word);
  }
  assert.equal(api.readingsFor(entries.find(item => item.word === "炸")).find(x => x.syllableKey === "zha" && x.tone === 2).sense.definition, "to deep-fry");
  assert.equal(api.readingsFor(entries.find(item => item.word === "炸")).find(x => x.syllableKey === "zha" && x.tone === 4).sense.definition, "to explode; blast");
  assert.equal(api.readingsFor(entries.find(item => item.word === "降")).find(x => x.syllableKey === "xiang").sense.definition, "to surrender; subdue");
});

test("Common Contexts and Related Words have complete en/zh/ms translations", () => {
  const window = loadChineseDetail();
  const records = Object.values(window.SWIFT_CHINESE_DETAIL_U35);
  const contexts = records.flatMap(record => record.commonContexts);
  const related = records.flatMap(record => record.relatedWords);
  assert.equal(contexts.length, 644);
  assert.equal(related.length, 966);
  for (const record of [...contexts, ...related]) {
    assert.equal(record.contentStatus, "approved");
    assert.equal(record.reviewBasis, "ai_assisted_owner_approved_for_live_review");
    assert.equal(record.provenance.contentOrigin, "swift_dictionary_authored");
    assert.ok(record.chinese || record.word);
    assert.ok(record.pinyin);
    for (const language of ["en", "zh", "ms"]) assert.ok(record.translations[language], language + " translation missing for " + (record.chinese || record.word));
    assert.doesNotMatch(record.translations.ms, /\p{Script=Han}/u, "Malay translation must not contain untranslated Han characters");
  }
});


test("seventh-tranche household characters have structured Common Contexts and Related Words", () => {
  const records = loadChineseDetail().SWIFT_CHINESE_DETAIL_U35;
  const covered = ["厅","帘","枕","毯","镜","柜","箱","桶","盆","壶","叉","钥","锁","梯","瓦","顶","屋","厕","浴","巾","梳","妆","裙","袜","帽","围","袋","扣","线","棉","丝","革","墨","砚"];
  for (const word of covered) {
    assert.equal(records[word]?.commonContexts?.length, 2, "Common Contexts missing for " + word);
    assert.equal(records[word]?.relatedWords?.length, 3, "Related Words missing for " + word);
  }
});


test("seventh-tranche building, material and kitchen characters have structured details", () => {
  const records = loadChineseDetail().SWIFT_CHINESE_DETAIL_U35;
  const covered = ["竹","土","泥","砖","玻","璃","塑","胶","绳","钩","钉","锤","锯","斧","铲","扫","帚","抹","尘","垃","圾","罐","盒","盖","抽","屉","橱","灶","炉","煤","插","扇","烘","微","波"];
  for (const word of covered) {
    assert.equal(records[word]?.commonContexts?.length, 2, "Common Contexts missing for " + word);
    assert.equal(records[word]?.relatedWords?.length, 3, "Related Words missing for " + word);
  }
});


test("all seventh-tranche cleaning, bathroom and storage characters have structured details", () => {
  const records = loadChineseDetail().SWIFT_CHINESE_DETAIL_U35;
  const covered = ["匙","册","邮","轮","胎","屏","键","筒","频","紫","灰","粉","棕","铜","钢","池","槽","缸","淋","膏","皂","沐","露","洁","消","毒","贴","绷","罩","碟","笼"];
  for (const word of covered) {
    assert.equal(records[word]?.commonContexts?.length, 2, "Common Contexts missing for " + word);
    assert.equal(records[word]?.relatedWords?.length, 3, "Related Words missing for " + word);
  }
});

test("canonical pinyin parser handles tone marks, numeric tones, neutral tone and ü", () => {
  const { parseReading } = loadChineseDetail().SwiftChineseDictionaryDetail;
  const cases = [
    ["mā", "ma", 1], ["má", "ma", 2], ["mǎ", "ma", 3], ["mà", "ma", 4],
    ["ma5", "ma", "neutral"], ["nǚ", "nü", 3], ["lü4", "lü", 4],
    ["nv3", "nü", 3], ["lǜ", "lü", 4], ["xué", "xue", 2]
  ];
  for (const [input, syllable, tone] of cases) {
    const parsed = parseReading(input);
    assert.ok(parsed, "could not parse " + input);
    assert.equal(parsed.syllableKey, syllable);
    assert.equal(parsed.tone, tone);
  }
  assert.equal(parseReading("ma"), null, "unmarked pinyin must not silently become neutral");
  assert.equal(parseReading("r5"), null, "non-syllabic erhua notation is not a syllable family");
});

test("Pinyin Family groups catalogue members by tone and excludes absent characters", () => {
  const api = loadChineseDetail().SwiftChineseDictionaryDetail;
  const entries = [
    { word: "妈", phonetic: "mā" },
    { word: "麻", phonetic: "má" },
    { word: "马", phonetic: "mǎ" },
    { word: "吗", phonetic: "ma" },
    { word: "强", phonetic: "qiáng / qiǎng / jiàng" },
    { word: "呀", phonetic: "yā / ya", pinyinReadings: [{ pinyin: "yā", tone: 1 }, { pinyin: "ya", tone: "neutral" }] }
  ];
  const index = api.buildPinyinFamilyIndex(entries);
  const ma = index.get("ma");
  assert.deepEqual(Array.from(ma.get(1).keys()), ["妈"]);
  assert.deepEqual(Array.from(ma.get(2).keys()), ["麻"]);
  assert.deepEqual(Array.from(ma.get(3).keys()), ["马"]);
  assert.deepEqual(Array.from(ma.get("neutral").keys()), ["吗"]);
  assert.equal(ma.has(4), false);
  assert.deepEqual(Array.from(index.get("qiang").keys()).sort(), [2, 3]);
  assert.deepEqual(Array.from(index.get("jiang").keys()), [4]);
  assert.deepEqual(Array.from(index.get("ya").keys()).sort((a,b)=>String(a).localeCompare(String(b))), [1, "neutral"]);
  assert.equal(ma.get("neutral").has("骂"), false, "family must contain only supplied catalogue entries");
});

test("polyphonic additions retain distinct reading and tone groups", () => {
  const api = loadChineseDetail().SwiftChineseDictionaryDetail;
  const entries = [
    { word: "强", phonetic: "qiáng / qiǎng / jiàng" },
    { word: "切", phonetic: "qiē / qiè" }
  ];
  const index = api.buildPinyinFamilyIndex(entries);
  assert.deepEqual(Array.from(index.get("qiang").keys()).sort(), [2, 3]);
  assert.deepEqual(Array.from(index.get("qie").keys()).sort(), [1, 4]);
});


test("full catalogue Pinyin Family includes the expanded ma family without out-of-catalogue members", () => {
  const window = {};
  const context = vm.createContext({ window });
  vm.runInContext(read("data/languages/chinese-dictionary.js"), context);
  vm.runInContext(read("data/chinese-characters.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche6.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche7.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche8.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche9.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche10.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche11.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche12.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche13.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-reading-overrides.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-details.js"), context);
  vm.runInContext(read("js/languages/chinese-dictionary-detail.js"), context);
  const combined = [
    ...(window.SWIFT_CHINESE_BASE_DICTIONARY || []),
    ...(window.SWIFT_CHINESE_WORDS || [])
  ];
  const catalogue = [...new Map(combined.map(entry => [entry.word, entry])).values()];
  assert.equal(catalogue.length, 1710);
  const families = window.SwiftChineseDictionaryDetail.buildPinyinFamilyIndex(catalogue);
  const ma = families.get("ma");
  assert.ok(ma.get(1).has("妈"));
  assert.ok(ma.get(2).has("麻"));
  assert.ok(ma.get(3).has("马"));
  assert.ok(ma.get(4).has("骂"));
  assert.ok(ma.get("neutral").has("吗"));
  assert.equal(ma.get(1).has("骂"), false);
  const jiang = catalogue.find(entry => entry.word === "将");
  const jiangReadings = window.SwiftChineseDictionaryDetail.readingsFor(jiang);
  assert.equal(jiangReadings.find(reading => reading.tone === 1).sense.definition, "will; shall; to take or lead");
  assert.equal(jiangReadings.find(reading => reading.tone === 4).sense.definition, "general; commander");
});


test("polyphonic Chinese readings remain in their own pinyin families", () => {
  const api = loadChineseDetail().SwiftChineseDictionaryDetail;
  const entries = [
    { word: "将", phonetic: "jiāng / jiàng", senses: [
      { part: "读音 jiāng", definition: "will; shall" },
      { part: "读音 jiàng", definition: "general; commander" }
    ] },
    { word: "济", phonetic: "jì / jǐ", senses: [
      { part: "读音 jì", definition: "to aid; relieve" },
      { part: "读音 jǐ", definition: "proper-name reading" }
    ] }
  ];
  const index = api.buildPinyinFamilyIndex(entries);
  assert.deepEqual(Array.from(index.get("jiang").keys()).sort(), [1, 4]);
  assert.deepEqual(Array.from(index.get("ji").keys()).sort(), [3, 4]);
  assert.equal(index.get("jiang").get(1).get("将").sense.definition, "will; shall");
  assert.equal(index.get("jiang").get(4).get("将").sense.definition, "general; commander");
  assert.equal(index.get("ji").get(4).get("济").sense.definition, "to aid; relieve");
  assert.equal(index.get("ji").get(3).get("济").sense.definition, "proper-name reading");
});


test("fourth-tranche polyphonic characters keep distinct tone and reading records", () => {
  const api = loadChineseDetail().SwiftChineseDictionaryDetail;
  const entries = [
    { word: "奇", phonetic: "qí / jī", senses: [{part:"读音 qí"},{part:"读音 jī"}] },
    { word: "亲", phonetic: "qīn / qìng", senses: [{part:"读音 qīn"},{part:"读音 qìng"}] },
    { word: "区", phonetic: "qū / ōu", senses: [{part:"读音 qū"},{part:"读音 ōu"}] },
    { word: "任", phonetic: "rèn / rén", senses: [{part:"读音 rèn"},{part:"读音 rén"}] },
    { word: "散", phonetic: "sàn / sǎn", senses: [{part:"读音 sàn"},{part:"读音 sǎn"}] }
  ];
  const index = api.buildPinyinFamilyIndex(entries);
  assert.deepEqual(Array.from(index.get("qi").keys()), [2]);
  assert.deepEqual(Array.from(index.get("ji").keys()), [1]);
  assert.deepEqual(Array.from(index.get("qin").keys()), [1]);
  assert.deepEqual(Array.from(index.get("qing").keys()), [4]);
  assert.deepEqual(Array.from(index.get("qu").keys()), [1]);
  assert.deepEqual(Array.from(index.get("ou").keys()), [1]);
  assert.deepEqual(Array.from(index.get("ren").keys()).sort(), [2,4]);
  assert.deepEqual(Array.from(index.get("san").keys()).sort(), [3,4]);
});


test("属 keeps its common shǔ and literary zhǔ readings separate", () => {
  const api = loadChineseDetail().SwiftChineseDictionaryDetail;
  const index = api.buildPinyinFamilyIndex([{ word: "属", phonetic: "shǔ / zhǔ", senses: [
    { part: "读音 shǔ", definition: "to belong to" },
    { part: "读音 zhǔ", definition: "to entrust" }
  ] }]);
  assert.equal(index.get("shu").get(3).get("属").sense.definition, "to belong to");
  assert.equal(index.get("zhu").get(3).get("属").sense.definition, "to entrust");
});




test("ninth-tranche household and daily characters have translated structured details", () => {
  const records = loadChineseDetail().SWIFT_CHINESE_DETAIL_U35;
  for (const word of ["熬","傲","疤","掰","扳","拌","瓣","傍","梆","膀"]) {
    const record = records[word];
    assert.equal(record?.commonContexts?.length, 2, "Common Contexts missing for " + word);
    assert.equal(record?.relatedWords?.length, 3, "Related Words missing for " + word);
    for (const item of [...record.commonContexts, ...record.relatedWords]) {
      assert.ok(item.pinyin);
      for (const language of ["en","zh","ms"]) assert.ok(item.translations?.[language]);
      assert.doesNotMatch(item.translations.ms, /\p{Script=Han}/u);
    }
  }
});


test("ninth-tranche extended characters have translated contexts and related words", () => {
  const records = loadChineseDetail().SWIFT_CHINESE_DETAIL_U35;
  for (const word of ["暴","爆","辨","辩","滨","宾","饼","捕","猜","裁","踩","残","灿","藏","测","拆","潮","撤","储"]) {
    const record = records[word];
    assert.equal(record?.commonContexts?.length, 2, "Common Contexts missing for " + word);
    assert.equal(record?.relatedWords?.length, 3, "Related Words missing for " + word);
    for (const item of [...record.commonContexts, ...record.relatedWords]) {
      assert.ok(item.pinyin);
      for (const language of ["en","zh","ms"]) assert.ok(item.translations?.[language]);
      assert.doesNotMatch(item.translations.ms, /\p{Script=Han}/u);
    }
  }
});


test("tenth-tranche characters have translated Common Contexts and Related Words", () => {
  const records = loadChineseDetail().SWIFT_CHINESE_DETAIL_U35;
  for (const word of ["城","成","程","迟","重","春","打","带","单","但","地","调","都","朵","而","儿","发","法","反"]) {
    const record = records[word];
    assert.equal(record?.commonContexts?.length, 2, "Common Contexts missing for " + word);
    assert.equal(record?.relatedWords?.length, 3, "Related Words missing for " + word);
    for (const item of [...record.commonContexts, ...record.relatedWords]) {
      assert.ok(item.pinyin);
      for (const language of ["en","zh","ms"]) assert.ok(item.translations?.[language]);
      assert.doesNotMatch(item.translations.ms, /\p{Script=Han}/u);
    }
  }
});

test("ninth-tranche polyphonic characters keep reading-specific pinyin senses", () => {
  const window = loadChineseDetail();
  const api = window.SwiftChineseDictionaryDetail;
  for (const [word, readings] of Object.entries({
    "薄":["bao","bo"], "泊":["bo","po"], "藏":["cang","zang"]
  })) {
    const entry = window.SWIFT_CHINESE_WORDS.find(item => item.word === word);
    assert.ok(entry, "missing " + word);
    const actual = api.readingsFor(entry);
    for (const key of readings) assert.ok(actual.some(item => item.syllableKey === key && item.sense), word + " missing sense for " + key);
  }
});

test("legacy slash-reading entries have explicit sense mappings or documented exclusions", () => {
  const window = {};
  const context = vm.createContext({ window });
  vm.runInContext(read("data/languages/chinese-dictionary.js"), context);
  vm.runInContext(read("data/chinese-characters.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche6.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche7.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche8.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche9.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche10.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche11.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche12.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche13.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-reading-overrides.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-details.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-reading-overrides.js"), context);
  vm.runInContext(read("js/languages/chinese-dictionary-detail.js"), context);
  const entries = new Map([
    ...(window.SWIFT_CHINESE_BASE_DICTIONARY || []),
    ...(window.SWIFT_CHINESE_WORDS || [])
  ].map(entry => [entry.word, entry]));
  const expected = {
    "当":["dāng","dàng"], "没":["méi","mò"], "答":["dá","dā"],
    "六":["liù","lù"], "么":["me","ma","yāo"], "跑":["pǎo","páo"],
    "期":["qī"], "玩":["wán"], "远":["yuǎn"], "骑":["qí","jì"]
  };
  for (const [word, readings] of Object.entries(expected)) {
    const entry = entries.get(word);
    assert.ok(entry, "missing catalogue entry " + word);
    assert.deepEqual(Array.from(entry.pinyinReadings, reading => reading.pinyin), readings);
    assert.ok(entry.senses.length > 0);
    assert.ok(entry.readingReview?.status);
    assert.ok(entry.sourcePhonetic, "original source reading should be preserved for " + word);
  }
  assert.equal(entries.get("期").phonetic, "qī");
  assert.equal(entries.get("玩").phonetic, "wán");
  assert.equal(entries.get("远").phonetic, "yuǎn");
  const index = window.SwiftChineseDictionaryDetail.buildPinyinFamilyIndex([...entries.values()]);
  assert.equal(index.get("dang").get(1).get("当").sense.definition, "to be; to act as; to serve as; should");
  assert.equal(index.get("dang").get(4).get("当").sense.definition, "appropriate; suitable; to pawn or pledge");
  assert.equal(index.get("mei").get(2).get("没").sense.definition, "not; have not; there is no");
  assert.equal(index.get("mo").get(4).get("没").sense.definition, "to sink; to submerge; to disappear");
  assert.equal(index.get("qi").get(1).has("期"), true);
  assert.equal(Boolean(index.get("qi").get(2)?.has("期")), false, "unresolved qí alternative must be excluded");
  assert.equal(index.get("wan").get(2).has("玩"), true);
  assert.equal(Boolean(index.get("wan").get(4)?.has("玩")), false, "unresolved wàn alternative must be excluded");
  assert.equal(index.get("yuan").get(3).has("远"), true);
  assert.equal(Boolean(index.get("yuan").get(4)?.has("远")), false, "unresolved yuàn alternative must be excluded");
});


test("all Chinese Dictionary records are owner-approved and legacy base provenance is audited", () => {
  const window = {};
  const context = vm.createContext({ window });
  vm.runInContext(read("data/languages/chinese-dictionary.js"), context);
  vm.runInContext(read("data/chinese-characters.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche6.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche7.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche8.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche9.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche10.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche11.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche12.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-tranche13.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-reading-overrides.js"), context);
  vm.runInContext(read("data/chinese-dictionary-u3-5-details.js"), context);
  const base = window.SWIFT_CHINESE_BASE_DICTIONARY || [];
  const expansion = window.SWIFT_CHINESE_WORDS || [];
  const catalogue = [...base, ...expansion];
  assert.equal(base.length, 206);
  assert.equal(catalogue.length, 1710);
  assert.ok(catalogue.every(entry => entry.contentStatus === "approved" && entry.reviewBasis));
  assert.ok(base.every(entry => entry.sourceIds?.includes("cc-cedict-2026-11-20")));
  assert.ok(base.every(entry => entry.provenance?.auditStatus === "headword_pinyin_tone_match"));
  assert.ok(expansion.every(entry => entry.sourceIds?.length));
});


test("generated Related Words lexicon is provenance-backed and complete in all display languages", () => {
  const window = loadChineseDetail();
  const lexicon = window.SWIFT_CHINESE_RELATED_LEXICON_U35;
  assert.ok(lexicon, "generated related-word lexicon must be present");
  const rows = Object.values(lexicon.records || {});
  assert.ok(rows.length >= 2000, "at least 2,000 exact-match terms must be enriched");
  assert.equal(new Set(rows.map(row => row.word)).size, rows.length);
  for (const row of rows) {
    assert.ok(row.pinyin, "pinyin missing for " + row.word);
    for (const language of ["en", "zh", "ms"]) assert.ok(row.translations?.[language], language + " missing for " + row.word);
    assert.equal(row.contentStatus, "approved");
    assert.equal(row.reviewBasis, "ai_assisted_owner_approved_for_live_review");
    assert.ok(["cc-cedict-2026-11-20", "fmld-2026-05-17-de1a3c5"].includes(row.provenance?.sourceId), "unknown lexical source for " + row.word);
    assert.equal(row.provenance?.licence, "CC BY-SA 4.0");
    if (row.provenance?.sourceId === "fmld-2026-05-17-de1a3c5") {
      assert.ok(["w", "m"].includes(row.provenance.sourceTag), "FMLD source tag missing for " + row.word);
      assert.ok(row.provenance.sourceAttribution, "FMLD attribution missing for " + row.word);
    }
    const hasAdjacentDuplicate = (value) => {
      const tokens = String(value || "").split(/[\s;；,，、]+/u).filter(Boolean);
      return tokens.some((token, index) => index > 0 && token.toLocaleLowerCase() === tokens[index - 1].toLocaleLowerCase());
    };
    assert.equal(hasAdjacentDuplicate(row.translations.zh), false, "repeated Chinese phrase in " + row.word);
    assert.equal(hasAdjacentDuplicate(row.translations.ms), false, "repeated Malay word in " + row.word);
    assert.doesNotMatch(row.translations.zh + row.translations.ms, /\p{S}/u, "unexpected symbol artefact in " + row.word);
    assert.doesNotMatch(row.translations.zh + row.translations.ms, /[♪♫♬*]/u, "translation model artefact in " + row.word);
    assert.doesNotMatch(row.translations.zh + row.translations.ms, /\bFiji\b|DENGAN\s*=|additional\s*=|BAHASA[- ]atas|bergerake|mengangkatangan/i, "known translation artefact in " + row.word);
  }
  assert.ok(lexicon.sourceNotices?.some(notice => notice.sourceId === "fmld-2026-05-17-de1a3c5" && notice.license === "CC BY-SA 4.0"), "FMLD source notice missing");
  assert.ok(lexicon.audit.sourceCounts?.["fmld-2026-05-17-de1a3c5"] > 0, "FMLD fallback was not exercised");
  assert.equal(Object.values(lexicon.audit.sourceCounts || {}).reduce((sum, count) => sum + count, 0), rows.length, "source counts must account for every generated record");
  const contextualOverrides = {
    "一套": ["一组相互配套的物品或一系列相关事物。", "satu set; satu kumpulan barangan yang sepadan."],
    "上坡": ["沿着斜坡向上行走或行驶；也指向上的坡道。", "mendaki cerun; jalan yang menaik."],
    "一元": ["数学中指只含一个变量的。", "berpemboleh ubah tunggal; univariat."],
    "主人": ["拥有某物的人；也指接待客人的东道主。", "pemilik; tuan rumah."],
    "乌龟": ["一种有坚硬甲壳的爬行动物。", "kura-kura."],
    "博物馆": ["收藏、研究和展示文物或标本的机构。", "muzium."],
    "厨师": ["以烹饪为职业的人。", "tukang masak; cef."],
    "地图": ["显示地理位置、地形或路线的图。", "peta."],
    "一个": ["用于数量表达，表示一个人或一件事物。", "satu; seorang; sebuah."],
    "朋友": ["关系亲近、彼此友好的人。", "rakan; sahabat."],
    "堆积": ["把许多东西一层层地放在一起。", "menimbun; longgokan."],
    "书本": ["书籍；通常指书或读物。", "buku; bahan bacaan."],
    "乖巧": ["形容人聪明懂事，行为温顺得体。", "bijak, patuh dan berkelakuan baik."],
    "创新": ["提出新想法或采用新方法；创新。", "mencetuskan idea baharu; berinovasi."],
    "另外": ["除此之外；也表示与其他事物分开。", "selain itu; tambahan pula; berasingan."],
    "后面": ["物体或队伍的后方；也指时间上较后的部分。", "bahagian belakang; selepas itu; kemudian."],
    "嘴唇": ["口部周围的柔软组织，上下各一片。", "bibir."],
    "壮大": ["使力量、规模或队伍变得更强大。", "mengukuhkan; membesarkan; berkembang kuat."],
    "多少": ["询问数量或程度；也可表示不确定的数量。", "berapa banyak; jumlah; agak."],
    "嫌弃": ["因不喜欢或认为不好而表示厌恶或排斥。", "tidak menyukai; berasa jijik; memandang rendah."],
    "延期": ["把原定的时间向后推迟。", "menangguhkan; melanjutkan tempoh."],
    "着急": ["因担心或时间紧迫而感到焦虑。", "bimbang; cemas; tergesa-gesa."],
    "精彩": ["表现出色，令人赞赏或感到兴奋。", "hebat; menarik; mengagumkan."],
    "纠缠": ["互相缠绕；也指不断打扰或纠缠某人。", "berbelit; mengganggu berulang kali."],
    "老人": ["年纪较大的人；老年人。", "orang tua; warga emas."],
    "补充": ["增加所缺少的部分，使内容或数量更完整。", "menambah; melengkapkan; mengisi semula."],
    "衬托": ["通过对比或陪衬，使主体更加突出。", "menonjolkan; menjadi latar atau unsur perbandingan."],
    "解渴": ["消除口渴的感觉。", "menghilangkan dahaga."],
    "连续": ["一个接一个，中间没有间断。", "berterusan; berturut-turut."],
    "锋利": ["刀刃尖锐，容易切割；也形容言辞敏锐。", "tajam; runcing; bernas."],
    "鞭打": ["用鞭子抽打。", "mencambuk; merotan."]
  };
  assert.equal(lexicon.records["一套"].pinyin, "yī tào", "contextual pinyin missing for 一套");
  assert.equal(lexicon.records["一套"].provenance.sourceId, "fmld-2026-05-17-de1a3c5", "一套 should retain FMLD source provenance");
  assert.equal(lexicon.records["一套"].translations.en, "suit; a set", "一套 should retain the pinned FMLD English gloss");
  for (const [word, translations] of Object.entries(contextualOverrides)) {
    assert.ok(lexicon.records[word], "contextual record missing for " + word);
    assert.deepEqual([lexicon.records[word].translations.zh, lexicon.records[word].translations.ms], translations, "contextual translation override missing for " + word);
    assert.equal(lexicon.records[word].provenance.contextualOverride, true, "override provenance missing for " + word);
  }
  const englishOverrides = {
    "一个": "one; a/an; a single person or thing",
    "朋友": "friend; companion",
    "书本": "book; books; printed material",
    "堆积": "to pile up; to heap; accumulation",
    "乌龟": "tortoise; turtle",
    "乖巧": "clever; well-behaved; obedient; endearing",
    "创新": "to innovate; innovation; to introduce new ideas",
    "另外": "in addition; besides; separate; another",
    "后面": "behind; at the back; later; afterwards",
    "嘴唇": "lip; lips",
    "壮大": "to strengthen; to build up; to grow stronger",
    "多少": "how many; how much; amount; somewhat",
    "嫌弃": "to dislike; to despise; to find objectionable",
    "延期": "to delay; to extend; to postpone; to defer",
    "着急": "to worry; to feel anxious; to be in a hurry",
    "精彩": "wonderful; marvelous; brilliant; splendid",
    "纠缠": "to entangle; to pester; to bother repeatedly",
    "老人": "elderly person; older people; old man or woman",
    "补充": "to supplement; to replenish; to add",
    "衬托": "to highlight; to set off; to serve as a backdrop",
    "解渴": "to quench thirst; to relieve thirst",
    "连续": "continuous; in a row; serial; consecutive",
    "锋利": "sharp; keen; incisive; to the point",
    "鞭打": "to whip; to lash; to flog; to thrash"
  };
  for (const [word, meaning] of Object.entries(englishOverrides)) {
    assert.ok(lexicon.records[word], "English override record missing for " + word);
    assert.equal(lexicon.records[word].translations.en, meaning, "English sense override missing for " + word);
  }
});

test("legacy Related Words resolver never returns a row without pinyin and all selected-language translations", () => {
  const window = loadChineseDetail();
  const api = window.SwiftChineseDictionaryDetail;
  const allEntries = [...window.SWIFT_CHINESE_BASE_DICTIONARY, ...window.SWIFT_CHINESE_LEGACY_WORDS, ...window.SWIFT_CHINESE_WORDS];
  const index = api.buildRelatedWordIndex(window.SWIFT_CHINESE_DETAIL_U35, allEntries);
  let sourceRows = 0, resolvedRows = 0;
  assert.equal(allEntries.length, 1710, "coverage audit must include the full Chinese Dictionary catalogue");
  for (const entry of allEntries) {
    const parts = String(entry.related || "").split(/[；;]/).filter(Boolean);
    sourceRows += parts.length;
    const resolved = api.parseLegacyRelated(entry.related, index);
    resolvedRows += resolved.length;
    for (const row of resolved) {
      assert.ok(row.pinyin, "pinyin missing for displayed " + row.word);
      for (const language of ["en", "zh", "ms"]) assert.ok(row.translations?.[language], language + " missing for displayed " + row.word);
    }
  }
  assert.equal(sourceRows, 3506, "legacy Related Words source inventory changed; update the audit intentionally");
  const coveragePercent = Number((resolvedRows / sourceRows * 100).toFixed(1));
  console.log("Related Words full-catalogue coverage:", JSON.stringify({sourceRows,resolvedRows,unresolvedRows:sourceRows-resolvedRows,coveragePercent}));
  assert.ok(resolvedRows >= 3000, "resolved legacy Related Words coverage below 3,000-row acceptance floor");
  assert.ok(coveragePercent >= 85, "resolved legacy Related Words coverage below 85%");
  assert.ok(sourceRows >= resolvedRows);
});
