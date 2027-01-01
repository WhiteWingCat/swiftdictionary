/* SwiftDictionary U3.2 — language- and feature-scoped content loader.
 * U3.6 English content packages remain lazy-loaded; Lessons and Daily Learning tranches are additive.
 * Only the active course package and requested feature catalogues are fetched.
 */
(() => {
  "use strict";

  const registry = () => window.SWIFT_LANGUAGE_REGISTRY;
  const packages = () => window.SWIFT_CONTENT_PACKAGES;
  const loadedAssets = new Set();
  const loadingAssets = new Map();
  const loadingPackages = new Map();
  const loadedPackages = new Set();

  const versions = Object.freeze({
    en: "u3.6.0-phase6-dictionary-17",
    zh: "u3.5.0-p7",
    ms: "u3-ms-dict-0.9.0",
    ja: "u4.0-ja-lessons-n5-n4-n3-n2-n1-batch-12-daily-n5-n1-batch-01"
  });

  const assets = Object.freeze({
    dictionary: Object.freeze({
      en: Object.freeze([
        "data/languages/english-dictionary.js?v=3.0.1",
        "data/english-expansion.js?v=2.9.0-u2",
        "data/english-expansion-u3-6-batch-01.js?v=3.6.0-p2",
        "data/english-expansion-u3-6-batch-02.js?v=3.6.0-p2",
        "data/english-expansion-u3-6-batch-03.js?v=3.6.0-p2",
        "data/english-expansion-u3-6-batch-04.js?v=3.6.0-p2",
        "data/english-expansion-u3-6-batch-05.js?v=3.6.0-p2",
        "data/english-expansion-u3-6-batch-06.js?v=3.6.0-p2",
        "data/english-expansion-u3-6-batch-07.js?v=3.6.0-p2",
        "data/english-expansion-u3-6-batch-08.js?v=3.6.0-p3",
        "data/english-expansion-u3-6-batch-09.js?v=3.6.0-p4",
        "data/english-expansion-u3-6-batch-10.js?v=3.6.0-p5",
        "data/english-expansion-u3-6-batch-11.js?v=3.6.0-p7",
        "data/english-expansion-u3-6-batch-12.js?v=3.6.0-p9",
        "data/english-expansion-u3-6-batch-13.js?v=3.6.0-p10",
        "data/english-expansion-u3-6-batch-14.js?v=3.6.0-p11",
        "data/english-expansion-u3-6-batch-15.js?v=3.6.0-p12",
        "data/english-expansion-u3-6-batch-16.js?v=3.6.0-p13",
        "data/english-expansion-u3-6-batch-17.js?v=3.6.0-p14",
        "data/english-baseline-categories.js?v=2.9.0-p3",
        "js/languages/english-dictionary-detail.js?v=3.6.0-wf28"
      ]),
      zh: Object.freeze([
        "data/languages/chinese-dictionary.js?v=3.0.0",
        "data/chinese-characters.js?v=3.2.0-p2",
        "data/chinese-dictionary-u3-5.js?v=3.5.0-p3",
        "data/chinese-dictionary-u3-5-tranche6.js?v=3.5.0-p1",
        "data/chinese-dictionary-u3-5-tranche7.js?v=3.5.0-p1",
        "data/chinese-dictionary-u3-5-tranche8.js?v=3.5.0-p1",
        "data/chinese-dictionary-u3-5-tranche9.js?v=3.5.0-p2",
        "data/chinese-dictionary-u3-5-tranche10.js?v=3.5.0-p1",
        "data/chinese-dictionary-u3-5-tranche11.js?v=3.5.0-p1",
        "data/chinese-dictionary-u3-5-tranche12.js?v=3.5.0-p1",
        "data/chinese-dictionary-u3-5-tranche13.js?v=3.5.0-p1",
        "data/chinese-dictionary-u3-5-reading-overrides.js?v=3.5.0-p1",
        "js/languages/chinese-dictionary-detail.js?v=3.5.0-p7"
      ]),
      ms: Object.freeze([
        "data/languages/malay-dictionary.js?v=3.0.0",
        "data/malay-word-families-u3-7.js?v=3.7.0-wf4",
        "js/languages/malay-dictionary-detail.js?v=3.7.0-wf2"
      ])
    }),
    lessons: Object.freeze({
      en: Object.freeze([
        "data/languages/english-lessons.js?v=3.0.0-ms2",
        "data/english-lessons-expansion.js?v=3.0.0",
        "data/english-lessons-u3-6-tranche-01.js?v=3.6.0-l1",
        "data/english-lessons-u3-6-tranche-02.js?v=3.6.0-l2",
        "data/english-lessons-u3-6-tranche-03.js?v=3.6.0-l3",
        "data/english-lessons-u3-6-tranche-04.js?v=3.6.0-l4",
      "data/english-lessons-u3-6-tranche-05.js?v=3.6.0-l5",
        "data/english-lessons-u3-6-tranche-06.js?v=3.6.0-l6"
      ]),
      zh: Object.freeze([
        "data/chinese-lessons.js?v=3.5.0-p2"
      ]),
      ms: Object.freeze([
        "data/malay-lessons.js?v=3.0.0-p2",
        "data/malay-lessons-expansion-02.js?v=3.0.0-p2",
        "data/malay-lessons-expansion-03.js?v=3.0.0-p3",
        "data/malay-lessons-expansion-04.js?v=3.0.0-p4",
        "data/malay-lessons-expansion-05.js?v=3.0.0-p5",
        "data/malay-lessons-expansion-06.js?v=3.0.0-p6",
        "data/malay-lessons-expansion-07.js?v=3.0.0-p7",
        "data/malay-lessons-expansion-08.js?v=3.0.0-p8"
      ]),
      ja: Object.freeze([
        "data/japanese-lessons-u4.0.js?v=4.0.0-ja1",
        "data/languages/japanese-lessons-outbound-translations.js?v=4.0.0-ja-outbound0",
        "data/japanese-lessons-u4.0-translations.js?v=4.0.0-ja-outbound1"
      ])
    }),
    dailyLearning: Object.freeze({
      en: Object.freeze(["data/english-daily-learning-u3-6-tranche-01.js?v=3.6.0-dl5",
        "data/english-daily-learning-u3-6-tranche-02.js?v=3.6.0-dl2",
        "data/english-daily-learning-u3-6-tranche-03.js?v=3.6.0-dl3",
        "data/english-daily-learning-u3-6-tranche-04.js?v=3.6.0-dl4"]),
      zh: Object.freeze(["data/chinese-daily-learning.js?v=3.2.0-p1"]),
      ms: Object.freeze(["data/malay-daily-learning.js?v=3.0.0-p1","data/malay-daily-learning-u3-7-tranche-01.js?v=3.7.0-dl1","data/malay-daily-learning-u3-7-tranche-02.js?v=3.7.0-dl2"]),
      ja: Object.freeze(["data/japanese-daily-learning.js?v=4.0.0-ja-dl1"])
    }),
    flashcards: Object.freeze({
      en: Object.freeze([]),
      zh: Object.freeze(["data/chinese-flashcards.js?v=2.8.0-draft3"]),
      ms: Object.freeze([])
    })
  });

  const typingAssets = Object.freeze([
    "data/typing/lesson-typed-practices.js?v=3.1.0-p6",
    "data/typing/lesson-typed-translations.js?v=3.1.0-p5"
  ]);

  function loadScript(src) {
    if (loadedAssets.has(src)) return Promise.resolve();
    if (loadingAssets.has(src)) return loadingAssets.get(src);
    const promise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      script.dataset.swiftContentAsset = "true";
      script.onload = () => {
        loadedAssets.add(src);
        loadingAssets.delete(src);
        resolve();
      };
      script.onerror = () => {
        loadingAssets.delete(src);
        script.remove();
        reject(new Error("Could not load content asset: " + src.split("?")[0]));
      };
      document.head.appendChild(script);
    });
    loadingAssets.set(src, promise);
    return promise;
  }

  async function loadSequential(sources) {
    for (const src of sources || []) await loadScript(src);
  }

  const MAX_CONCURRENT_ASSET_LOADS = 4;

  async function loadConcurrent(sources) {
    // Fetch independent assets in bounded batches. Every batch is appended in
    // source order with async=false, and the next batch waits for the previous
    // one to finish so global data scripts retain deterministic execution order.
    const list = (sources || []).filter(Boolean);
    for (let offset = 0; offset < list.length; offset += MAX_CONCURRENT_ASSET_LOADS) {
      const batch = list.slice(offset, offset + MAX_CONCURRENT_ASSET_LOADS);
      await Promise.all(batch.map(src => loadScript(src)));
    }
  }

  // Only directed pairs with shipped supplemental assets belong here; never derive a filename from an arbitrary language code.
  const translationAssetsByPair = Object.freeze({
    "en|ms": Object.freeze({
      dictionary: Object.freeze([
        "data/languages/malay-dictionary-translations-en.js?v=3.2.0-p2",
        "data/languages/malay-dictionary-manual-overrides.js?v=3.0.0-ms2",
        "data/languages/english-u3-6-malay-translations.js?v=3.6.0-p2",
        "data/languages/english-u3-6-malay-translations-08.js?v=3.6.0-p3",
        "data/languages/english-u3-6-malay-translations-09.js?v=3.6.0-p4",
        "data/languages/english-u3-6-malay-translations-10.js?v=3.6.0-p5",
        "data/languages/english-u3-6-malay-translations-11.js?v=3.6.0-p7",
        "data/languages/english-u3-6-malay-translations-12.js?v=3.6.0-p9",
        "data/languages/english-u3-6-malay-translations-13.js?v=3.6.0-p10",
        "data/languages/english-u3-6-malay-translations-14.js?v=3.6.0-p11",
        "data/languages/english-u3-6-malay-translations-15.js?v=3.6.0-p12",
        "data/languages/english-u3-6-malay-translations-16.js?v=3.6.0-p13",
        "data/languages/english-u3-6-malay-translations-17.js?v=3.6.0-p14"
      ]),
      dailyLearning: Object.freeze([
        "data/languages/english-daily-learning-ms-topics-applications.js?v=3.6.0-dlms1",
        "data/languages/english-daily-learning-ms-discovery.js?v=3.6.0-dlms5"
      ]),
      lessons: Object.freeze([
        "data/languages/malay-lesson-translations.js?v=3.5.0-p2",
        "data/languages/english-lessons-ms-legacy-detail.js?v=3.6.0-ms-legacy1",
        "data/languages/english-lessons-ms-expansion.js?v=3.6.0-ms-expansion1",
        "data/languages/english-u3-6-lessons-ms-tranche-01.js?v=3.6.0-l1",
        "data/languages/english-u3-6-lessons-ms-tranche-02.js?v=3.6.0-l2",
        "data/languages/english-u3-6-lessons-ms-tranche-03.js?v=3.6.0-l3",
        "data/languages/english-u3-6-lessons-ms-tranche-04.js?v=3.6.0-l4",
        "data/languages/english-u3-6-lessons-ms-tranche-05.js?v=3.6.0-l5",
        "data/languages/english-u3-6-lessons-ms-tranche-06.js?v=3.6.0-l6",
        "data/languages/malay-learning-support-lessons.js?v=3.2.0-p2",
        "data/languages/malay-learning-support-overrides.js?v=3.0.0-ms6"
      ]),
      quiz: Object.freeze([
        "data/languages/malay-learning-support-quiz.js?v=3.2.0-p2",
        "data/languages/malay-learning-support-overrides.js?v=3.0.0-ms6"
      ]),
      flashcards: Object.freeze([
        "data/languages/malay-learning-support-flashcards.js?v=3.2.0-p2",
        "data/languages/malay-flashcard-translations.js?v=3.0.0-ms3",
        "data/languages/malay-learning-support-overrides.js?v=3.0.0-ms6"
      ])
    }),
    "en|ja": Object.freeze({
      dictionary: Object.freeze(["data/languages/japanese-dictionary-translations.js?v=3.10.0-ja41"]),
      lessons: Object.freeze(["data/languages/japanese-lesson-translations.js?v=3.10.0-ja2"]),
      dailyLearning: Object.freeze(["data/languages/japanese-daily-learning-translations.js?v=3.10.0-ja1"])
    }),
    "zh|ja": Object.freeze({
      dictionary: Object.freeze(["data/languages/japanese-dictionary-translations.js?v=3.10.0-ja41", "data/languages/japanese-chinese-dictionary-tranche-01.js?v=3.10.0-ja42", "data/languages/japanese-chinese-dictionary-tranche-02.js?v=3.10.0-ja43", "data/languages/japanese-chinese-dictionary-tranche-03.js?v=3.10.0-ja44", "data/languages/japanese-chinese-dictionary-tranche-04.js?v=3.10.0-ja45", "data/languages/japanese-chinese-dictionary-tranche-05.js?v=3.10.0-ja46", "data/languages/japanese-chinese-dictionary-tranche-06.js?v=3.10.0-ja47", "data/languages/japanese-chinese-dictionary-tranche-07.js?v=3.10.0-ja48", "data/languages/japanese-chinese-dictionary-tranche-08.js?v=3.10.0-ja49",
        "data/languages/japanese-chinese-dictionary-tranche-09.js?v=3.10.0-ja50",
        "data/languages/japanese-chinese-dictionary-tranche-09.js?v=3.10.0-ja50", "data/languages/japanese-chinese-dictionary-tranche-10.js?v=3.10.0-ja51",
        "data/languages/japanese-chinese-dictionary-tranche-11.js?v=3.10.0-ja52"]),
      lessons: Object.freeze(["data/languages/japanese-lesson-translations.js?v=3.10.0-ja2"]),
      dailyLearning: Object.freeze(["data/languages/japanese-daily-learning-translations.js?v=3.10.0-ja1"])
    }),
    "ms|ja": Object.freeze({
      dictionary: Object.freeze(["data/languages/japanese-dictionary-translations.js?v=3.10.0-ja41", "data/languages/japanese-malay-dictionary-tranche-01.js?v=3.10.0-ja-ms1", "data/languages/japanese-malay-dictionary-tranche-02.js?v=3.10.0-ja-ms2", "data/languages/japanese-malay-dictionary-tranche-03.js?v=3.10.0-ja-ms3", "data/languages/japanese-malay-dictionary-tranche-04.js?v=3.10.0-ja-ms4", "data/languages/japanese-malay-dictionary-tranche-05.js?v=3.10.0-ja-ms5", "data/languages/japanese-malay-dictionary-tranche-06.js?v=3.10.0-ja-ms6", "data/languages/japanese-malay-dictionary-tranche-07.js?v=3.10.0-ja-ms7", "data/languages/japanese-malay-dictionary-tranche-08.js?v=3.10.0-ja-ms8", "data/languages/japanese-malay-dictionary-tranche-09.js?v=3.10.0-ja-ms9", "data/languages/japanese-malay-dictionary-tranche-10.js?v=3.10.0-ja-ms10", "data/languages/japanese-malay-dictionary-tranche-11.js?v=3.10.0-ja-ms11", "data/languages/japanese-malay-dictionary-tranche-12.js?v=3.10.0-ja-ms12", "data/languages/japanese-malay-dictionary-tranche-13.js?v=3.10.0-ja-ms13", "data/languages/japanese-malay-dictionary-tranche-14.js?v=3.10.0-ja-ms14", "data/languages/japanese-malay-dictionary-tranche-15.js?v=3.10.0-ja-ms15", "data/languages/japanese-malay-dictionary-tranche-16.js?v=3.10.0-ja-ms16", "data/languages/japanese-malay-dictionary-tranche-17.js?v=3.10.0-ja-ms17", "data/languages/japanese-malay-dictionary-tranche-18.js?v=3.10.0-ja-ms18", "data/languages/japanese-malay-dictionary-tranche-19.js?v=3.10.0-ja-ms19", "data/languages/japanese-malay-dictionary-tranche-20.js?v=3.10.0-ja-ms20", "data/languages/japanese-malay-dictionary-tranche-21.js?v=3.10.0-ja-ms21", "data/languages/japanese-malay-dictionary-tranche-22.js?v=3.10.0-ja-ms22", "data/languages/japanese-malay-dictionary-tranche-23.js?v=3.10.0-ja-ms23", "data/languages/japanese-malay-dictionary-tranche-24.js?v=3.10.0-ja-ms24", "data/languages/japanese-malay-dictionary-tranche-25.js?v=3.10.0-ja-ms25", "data/languages/japanese-malay-dictionary-tranche-26.js?v=3.10.0-ja-ms26", "data/languages/japanese-malay-dictionary-tranche-27.js?v=3.10.0-ja-ms27", "data/languages/japanese-malay-dictionary-tranche-28.js?v=3.10.0-ja-ms28", "data/languages/japanese-malay-dictionary-tranche-29.js?v=3.10.0-ja-ms29", "data/languages/japanese-malay-dictionary-tranche-30.js?v=3.10.0-ja-ms30", "data/languages/japanese-malay-dictionary-tranche-31.js?v=3.10.0-ja-ms31", "data/languages/japanese-malay-dictionary-tranche-32.js?v=3.10.0-ja-ms32", "data/languages/japanese-malay-dictionary-tranche-33.js?v=3.10.0-ja-ms33", "data/languages/japanese-malay-dictionary-tranche-34.js?v=3.10.0-ja-ms34", "data/languages/japanese-malay-dictionary-tranche-35.js?v=3.10.0-ja-ms35", "data/languages/japanese-malay-dictionary-tranche-36.js?v=3.10.0-ja-ms36", "data/languages/japanese-malay-dictionary-tranche-37.js?v=3.10.0-ja-ms37", "data/languages/japanese-malay-dictionary-tranche-38.js?v=3.10.0-ja-ms38", "data/languages/japanese-malay-dictionary-tranche-39.js?v=3.10.0-ja-ms39", "data/languages/japanese-malay-dictionary-tranche-40.js?v=3.10.0-ja-ms40", "data/languages/japanese-malay-dictionary-tranche-41.js?v=3.10.0-ja-ms41", "data/languages/japanese-malay-dictionary-tranche-42.js?v=3.10.0-ja-ms42", "data/languages/japanese-malay-dictionary-tranche-43.js?v=3.10.0-ja-ms43", "data/languages/japanese-malay-dictionary-tranche-44.js?v=3.10.0-ja-ms44", "data/languages/japanese-malay-dictionary-tranche-45.js?v=3.10.0-ja-ms45", "data/languages/japanese-malay-dictionary-tranche-46.js?v=3.10.0-ja-ms46", "data/languages/japanese-malay-dictionary-tranche-47.js?v=3.10.0-ja-ms47", "data/languages/japanese-malay-dictionary-tranche-48.js?v=3.10.0-ja-ms48", "data/languages/japanese-malay-dictionary-tranche-49.js?v=3.10.0-ja-ms49", "data/languages/japanese-malay-dictionary-tranche-50.js?v=3.10.0-ja-ms50", "data/languages/japanese-malay-dictionary-tranche-51.js?v=3.10.0-ja-ms51", "data/languages/japanese-malay-dictionary-tranche-52.js?v=3.10.0-ja-ms52", "data/languages/japanese-malay-dictionary-tranche-53.js?v=3.10.0-ja-ms53", "data/languages/japanese-malay-dictionary-tranche-54.js?v=3.10.0-ja-ms54"]),
      lessons: Object.freeze(["data/languages/japanese-lesson-translations.js?v=3.10.0-ja2"]),
      dailyLearning: Object.freeze(["data/languages/japanese-daily-learning-translations.js?v=3.10.0-ja1"])
    }),
    "ja|en": Object.freeze({ lessons: Object.freeze(["data/languages/japanese-lessons-outbound-translations.js?v=4.0.0-ja-out1"]) }),
    "ja|zh": Object.freeze({ lessons: Object.freeze(["data/languages/japanese-lessons-outbound-translations.js?v=4.0.0-ja-out1"]) }),
    "ja|ms": Object.freeze({ lessons: Object.freeze(["data/languages/japanese-lessons-outbound-translations.js?v=4.0.0-ja-out1"]) }),
    "zh|ms": Object.freeze({
      dictionary: Object.freeze([
        "data/languages/malay-dictionary-translations-zh.js?v=3.2.0-p2",
        "data/languages/malay-dictionary-manual-overrides.js?v=3.0.0-ms2"
      ]),
      lessons: Object.freeze([
        "data/languages/malay-lesson-translations.js?v=3.5.0-p2",
        "data/languages/english-lessons-ms-legacy-detail.js?v=3.6.0-ms-legacy1",
        "data/languages/english-lessons-ms-expansion.js?v=3.6.0-ms-expansion1",
        "data/languages/english-u3-6-lessons-ms-tranche-01.js?v=3.6.0-l1",
        "data/languages/english-u3-6-lessons-ms-tranche-02.js?v=3.6.0-l2",
        "data/languages/english-u3-6-lessons-ms-tranche-03.js?v=3.6.0-l3",
        "data/languages/english-u3-6-lessons-ms-tranche-04.js?v=3.6.0-l4",
        "data/languages/english-u3-6-lessons-ms-tranche-05.js?v=3.6.0-l5",
        "data/languages/english-u3-6-lessons-ms-tranche-06.js?v=3.6.0-l6",
        "data/languages/malay-learning-support-lessons.js?v=3.2.0-p2",
        "data/languages/malay-learning-support-overrides.js?v=3.0.0-ms6"
      ]),
      quiz: Object.freeze([
        "data/languages/malay-learning-support-quiz.js?v=3.2.0-p2",
        "data/languages/malay-learning-support-overrides.js?v=3.0.0-ms6"
      ]),
      flashcards: Object.freeze([
        "data/languages/malay-learning-support-flashcards.js?v=3.2.0-p2",
        "data/languages/malay-flashcard-translations.js?v=3.0.0-ms3",
        "data/languages/malay-learning-support-overrides.js?v=3.0.0-ms6"
      ])
    })
  });

  function translationAssets(code, feature, translationCode) {
    const pair = translationAssetsByPair[code + "|" + translationCode];
    return pair?.[feature] ? [...pair[feature]] : [];
  }
  function dictionaryEntries(code) {
    if (code === "en") {
      return [
        ...(window.SWIFT_ENGLISH_BASE_DICTIONARY || []),
        ...(window.SWIFT_ENGLISH_EXPANSION || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_01 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_02 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_03 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_04 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_05 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_06 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_07 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_08 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_09 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_10 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_11 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_12 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_13 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_14 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_15 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_16 || []),
        ...(window.SWIFT_ENGLISH_U36_BATCH_17 || [])
      ];
    }
    if (code === "zh") {
      const source = [
        ...(window.SWIFT_CHINESE_BASE_DICTIONARY || []),
        ...(window.SWIFT_CHINESE_WORDS || [])
      ];
      const unique = [...new Map(source.filter(item => item?.word).map(item => [String(item.word), item])).values()];
      const metadata = window.SWIFT_CHINESE_METADATA || {};
      for (const item of unique) {
        const record = metadata[item.word];
        if (!record) continue;
        if (Array.isArray(record.categories)) item.categories = record.categories;
        if (record.phonetic) item.phonetic = record.phonetic;
      }
      return unique;
    }
    return Array.isArray(window.SWIFT_MALAY_DICTIONARY) ? window.SWIFT_MALAY_DICTIONARY : [];
  }

  const lessonTranslationSourcesByPair = Object.freeze({
    "en|zh": () => window.SWIFT_ENGLISH_LESSON_TRANSLATIONS,
    "en|ms": () => window.SWIFT_LESSON_TRANSLATIONS_MS?.en,
    "zh|ms": () => window.SWIFT_LESSON_TRANSLATIONS_MS?.zh,
    "en|ja": () => window.SWIFT_LESSON_TRANSLATIONS_JA?.en,
    "zh|ja": () => window.SWIFT_LESSON_TRANSLATIONS_JA?.zh,
    "ms|ja": () => window.SWIFT_LESSON_TRANSLATIONS_JA?.ms,
    "ja|en": () => window.SWIFT_JAPANESE_LESSON_TRANSLATIONS?.en,
    "ja|zh": () => window.SWIFT_JAPANESE_LESSON_TRANSLATIONS?.zh,
    "ja|ms": () => window.SWIFT_JAPANESE_LESSON_TRANSLATIONS?.ms
  });

  function lessonTranslations(code, translationCode) {
    const source = lessonTranslationSourcesByPair[code + "|" + translationCode];
    return source ? source() || {} : {};
  }

  function mergePackage(code, feature, translationCode) {
    const api = packages();
    if (!api?.mergePackage) throw new Error("The language content-package registry is unavailable.");
    const contentVersion = code === "ms"
      ? feature === "lessons" ? "u3-ms-lessons-0.5.0"
        : feature === "dailyLearning" ? "u3-ms-daily-0.6.0"
        : versions.ms
      : versions[code] || "legacy-u2.9.1";
    const content = {};

    if (feature === "dictionary") {
      const entries = dictionaryEntries(code);
      if (code !== "ms" && translationCode === "ms") {
        window.SWIFT_DICTIONARY_MALAY_TARGET_COVERAGE ||= {};
        window.SWIFT_DICTIONARY_MALAY_TARGET_COVERAGE[code] =
          window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY?.apply(entries, code) || { complete:false };
      }
      if (translationCode === "ja") {
        window.SWIFT_DICTIONARY_JAPANESE_TARGET_COVERAGE ||= {};
        window.SWIFT_DICTIONARY_JAPANESE_TARGET_COVERAGE[code] =
          window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY?.applyJapanese(entries, code) || { complete:false };
      }
      content.dictionary = { entries };
    } else if (feature === "lessons") {
      const source = code === "en" ? window.SWIFT_ENGLISH_LESSONS
        : code === "zh" ? window.SWIFT_CHINESE_LESSONS
        : code === "ms" ? window.SWIFT_MALAY_LESSONS
        : code === "ja" ? window.SWIFT_JAPANESE_LESSONS
        : null;
      // Preserve the source difficulty when converting the legacy grouped
      // catalogues into the flat package schema. Lessons filters the package
      // records by this field when rendering each difficulty tab.
      const permanent = ["beginner","intermediate","advanced"].flatMap(difficulty =>
        (Array.isArray(source?.[difficulty]) ? source[difficulty] : []).map(item => ({
          ...item,
          difficulty: item?.difficulty || difficulty
      }))
      );
      content.lessons = {
        permanent,
        translations: lessonTranslations(code, translationCode)
      };
    } else if (feature === "dailyLearning" && code !== "en") {
      const source = code === "zh" ? window.SWIFT_CHINESE_DAILY_LEARNING
        : code === "ja" ? window.SWIFT_JAPANESE_DAILY_LEARNING
        : window.SWIFT_MALAY_DAILY_LEARNING;
      content.dailyLearning = {
        topics: source?.topics || [],
        applications: source?.applications || [],
        discovery: source?.discovery || [],
        revision: source?.revision || "adaptive"
      };
    } else if (feature === "flashcards") {
      if (code === "zh") {
        const source = window.SWIFT_CHINESE_FLASHCARDS;
        content.flashcards = {
          source: { type:"curated-bank", source:"data/chinese-flashcards.js" },
          cards: Array.isArray(source) ? source : Array.isArray(source?.cards) ? source.cards : [
            ...(Array.isArray(source?.characters) ? source.characters : []),
            ...(Array.isArray(source?.vocabulary) ? source.vocabulary : []),
            ...(Array.isArray(source?.phrases) ? source.phrases : [])
          ]
        };
      } else if (code === "ms") {
        content.flashcards = {
          source: { type:"dictionary-derived", source:"data/languages/malay-dictionary.js" },
          cards: []
        };
      }
    }

    if (!Object.keys(content).length) return api.get(code);
    return api.mergePackage({ languageCode:code, translationLanguageCode:translationCode, contentVersion, content });
  }

  function assetsFor(code, feature, translationCode) {
    const base = [...(assets[feature]?.[code] || [])];
    if (feature === "lessons") {
      if (code === "en") base.push(...typingAssets);
      else if (code === "zh" || code === "ms") base.push(...typingAssets);
    }
    // Category-filter scripts depend on the shell's legacy dictionary handles.
    // They are loaded after the package-ready event has populated those handles.
    base.push(...translationAssets(code, feature, translationCode));
    return base;
  }

  async function ensure(languageCode, feature, translationLanguageCode) {
    const code = registry()?.normaliseCode(languageCode);
    const translationCode = registry()?.normaliseCode(translationLanguageCode || "en") || "en";
    if (!code || !registry()?.get(code)) throw new RangeError("Unsupported content language: " + languageCode);
    if (!["dictionary","lessons","dailyLearning","quiz","flashcards"].includes(feature)) {
      throw new RangeError("Unsupported content feature: " + feature);
    }
    registry().assertSupported(code, feature);
    const key = [code, feature, translationCode].join(":");
    if (loadingPackages.has(key)) return loadingPackages.get(key);

    const promise = (async () => {
      // English and Malay Games derive their card pool from the selected
      // dictionary. Ensure that package first even when Games is the entry route.
      if ((feature === "flashcards" && code !== "zh") ||
          (feature === "dailyLearning" && code === "ms")) {
        // Malay Daily Discovery and English/Malay Games derive their pools from
        // the dictionary. Load it before those feature packages are built.
        await ensure(code, "dictionary", translationCode);
      }

      if (feature === "lessons" && ["en","zh","ms"].includes(code)) {
        // Lesson catalogues also contain many ordered tranches. Fetch them in
        // bounded parallel batches while async=false preserves source order;
        // this lets the target-language package become ready without a long
        // serial download on Chinese and Malay courses.
        const sources = [...(assets.lessons[code] || []), ...typingAssets, ...translationAssets(code, feature, translationCode)];
        await loadSequential(sources.slice(0,1));
        await loadConcurrent(sources.slice(1));
      } else if (feature === "dictionary" && ["en","zh","ms"].includes(code)) {
        // Every existing Dictionary course can have large supplemental translation
        // bundles. Load the first source asset before bounded concurrent batches,
        // preserving deterministic script execution order without serially fetching
        // dozens of Japanese support-language tranches (especially for Malay).
        const sources = assetsFor(code, feature, translationCode);
        await loadSequential(sources.slice(0,1));
        await loadConcurrent(sources.slice(1));
      } else {
        await loadSequential(assetsFor(code, feature, translationCode));
      }

      // The shared Malay override file is cached after its first feature load.
      // Re-apply it whenever another feature's Malay support slice arrives so
      // later-loaded Lessons / Quiz / Flashcards data receives its own fixes.
      if (translationCode === "ms" && code !== "ms") {
        window.applySwiftMalayLearningSupportOverrides?.();
      }

      const packageRecord = mergePackage(code, feature, translationCode);
      if (feature === "lessons") {
        const lessonSources = (packageRecord.lessons?.permanent || []).map(record => record.legacySource || record);
        const applyPublishedLessons = window.SWIFT_TRANSLATION_CATALOGUE_CLIENT?.applyLessons;
        if (typeof applyPublishedLessons === "function") {
          void Promise.resolve()
            .then(() => window.SWIFT_TRANSLATION_CATALOGUE_CLIENT.applyLessons(lessonSources, code, translationCode))
            .then(() => window.SwiftDictionaryLessons?.refreshTranslation?.())
            .catch(translationError => {
              console.warn("[SwiftDictionary] Published Lesson translations could not be refreshed; existing lesson overlays remain available.", translationError);
            });
        }
      }
      if (feature === "dailyLearning" && code !== translationCode) {
        const dailySources = code === "en"
          ? window.SWIFT_DAILY_LEARNING_CONTENT?.en
          : packageRecord.dailyLearning || window.SWIFT_DAILY_LEARNING_CONTENT?.[code];
        const applyPublishedDailyLearning = window.SWIFT_TRANSLATION_CATALOGUE_CLIENT?.applyDailyLearning;
        if (typeof applyPublishedDailyLearning === "function") {
          void Promise.resolve()
            .then(() => window.SWIFT_TRANSLATION_CATALOGUE_CLIENT.applyDailyLearning(dailySources, code, translationCode))
            .then(() => window.refreshDailyLearningTranslation?.())
            .catch(translationError => {
              console.warn("[SwiftDictionary] Published Daily Learning translations could not be refreshed; existing content remains available.", translationError);
            });
        }
      }
      if (feature === "flashcards" && code !== translationCode && (code === "en" || code === "zh")) {
        const flashcardSources = code === "en"
          ? window.SWIFT_CURATED_ENGLISH_FLASHCARD_PHRASES || []
          : packageRecord.flashcards?.cards || [];
        const applyPublishedFlashcards = window.SWIFT_TRANSLATION_CATALOGUE_CLIENT?.applyFlashcards;
        if (typeof applyPublishedFlashcards === "function") {
          void Promise.resolve()
            .then(() => window.SWIFT_TRANSLATION_CATALOGUE_CLIENT.applyFlashcards(flashcardSources, code, translationCode))
            .then(() => window.SwiftDictionaryFlashcards?.refreshTranslation?.())
            .catch(translationError => {
              console.warn("[SwiftDictionary] Published Flashcard translations could not be refreshed; existing content remains available.", translationError);
            });
        }
      }
      window.dispatchEvent(new CustomEvent("swiftdictionary:content-package-ready", {
        detail:{ languageCode:code, feature, translationLanguageCode:translationCode }
      }));

      // These legacy filters close over the shell's englishWords, course,
      // filteredWords and render bindings. Loading them before the package
      // event made them initialise against an empty dictionary.
      if (feature === "dictionary" && code === "en") {
        await loadScript("english-category-filters.js?v=2.9.0-p3");
      } else if (feature === "dictionary" && code === "ms") {
        await loadScript("malay-category-filters.js?v=3.0.0");
      }
      loadedPackages.add(key);
      return packageRecord;
    })().catch(error => {
      loadingPackages.delete(key);
      throw error;
    });
    loadingPackages.set(key, promise);
    return promise;
  }

  function isAssetLoaded(src) { return loadedAssets.has(src); }
  function isLoaded(languageCode, feature, translationLanguageCode) {
    const code = registry()?.normaliseCode(languageCode);
    const translationCode = registry()?.normaliseCode(translationLanguageCode || "en") || "en";
    return loadedPackages.has([code,feature,translationCode].join(":"));
  }

  window.SwiftDictionaryContentLoader = Object.freeze({ ensure, isAssetLoaded, isLoaded });
})();