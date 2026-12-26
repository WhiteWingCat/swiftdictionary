/* Shared language content-package registry. Legacy content is wrapped without rewriting source records. */
(() => {
  "use strict";
  const packages = new Map();
  const registry = () => window.SWIFT_LANGUAGE_REGISTRY;
  function stableLegacySlug(value, code) {
    const text = String(value || "").trim();
    if (code === "zh" || code === "ja") return [...text].map(character => character.codePointAt(0).toString(16)).join("-");
    return text.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "entry";
  }
  function adaptLegacyDictionaryEntry(entry, code, contentVersion) {
    const headword = String(entry?.word || "").trim();
    if (!headword) return null;
    const pos = String(entry.part || "entry").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"") || "entry";
    const id = entry.id || ("legacy." + code + ".dictionary." + stableLegacySlug(headword,code) + "." + pos);
    const sourceSenses = Array.isArray(entry.senses) && entry.senses.length ? entry.senses : [{
      definition:entry.definition || "", definitionZh:entry.definitionZh || "",
      examples:Array.isArray(entry.examples) ? entry.examples : [], tip:entry.tip || ""
    }];
    const senses = sourceSenses.map((sense,index) => ({
      ...sense,
      id:sense.id || id + ".sense." + (index+1),
      definition:String(sense.definition || sense.meaning || entry.definition || ""),
      translations:{
        ...(sense.translations || {}),
        ...(sense.definitionZh || entry.definitionZh ? { zh:sense.definitionZh || entry.definitionZh } : {}),
        ...(sense.definitionMs || entry.definitionMs ? { ms:sense.definitionMs || entry.definitionMs } : {}),
        ...(sense.definitionEn || entry.definitionEn ? { en:sense.definitionEn || entry.definitionEn } : {})
      },
      examples:Array.isArray(sense.examples) ? sense.examples : (Array.isArray(entry.examples) ? entry.examples : [])
    }));
    return {
      id, schemaVersion:1, languageCode:code, contentVersion:String(contentVersion),
      headword, ...(code === "ja" ? { word:headword } : {}),
      partOfSpeech:code === "ja"
        ? (Array.isArray(entry.partOfSpeech) ? entry.partOfSpeech.slice() : [])
        : entry.part || null,
      pronunciation:{
        system:entry.pronunciationSystem || (code === "zh" ? "pinyin" : code === "en" ? "ipa" : code === "ja" ? "kana-reading" : "unspecified"),
        value:code === "ja" ? entry.reading || entry.pronunciation || entry.phonetic || "" : entry.pronunciation || entry.phonetic || ""
      },
      examples:Array.isArray(entry.examples) ? entry.examples.map(example => example && typeof example === "object" ? {...example} : example) : [],
      ...(code === "ja" ? {
        reading:entry.reading || "",
        furigana:Array.isArray(entry.furigana) ? entry.furigana.map(segment => ({...segment})) : [],
        conjugationClass:entry.conjugationClass || null,
        jlpt:entry.jlpt ? {...entry.jlpt} : null,
        forms:Array.isArray(entry.forms) ? entry.forms.map(form => ({...form})) : [],
        humanReviewStatus:entry.humanReviewStatus || null
      } : {}),
      senses, categories:Array.isArray(entry.categories) ? entry.categories : [],
      searchForms:Array.isArray(entry.searchForms) ? entry.searchForms.slice() : [],
      headwordTranslations:{...(entry.headwordTranslations || {}), ...(entry.headwordMs ? {ms:entry.headwordMs} : {})},
      headwordTranslationStatus:entry.headwordTranslationStatus || entry.translationStatus || null,
      translationProvenance:entry.translationProvenance && typeof entry.translationProvenance === "object" && !Array.isArray(entry.translationProvenance)
        ? Object.fromEntries(Object.entries(entry.translationProvenance).map(([target, provenance]) => [
            target, provenance && typeof provenance === "object" ? {...provenance} : provenance
          ]))
        : entry.translationProvenance || null,
      morphology:entry.morphology || null,
      provenance:entry.provenance && typeof entry.provenance === "object" ? {...entry.provenance} : entry.provenance || null,
      editorialStatus:entry.provenance?.editorialStatus || "legacy-unverified",
      legacySource:entry
    };
  }
  function translationTargetCodes(selectedTargetLanguageCode = null) {
    const registered = registry()?.list?.({ includeInactive:true });
    const codes = Array.isArray(registered) && registered.length
      ? registered.map(language => language.code)
      : ["en","zh","ms"];
    const selected = registry()?.normaliseCode(selectedTargetLanguageCode);
    return selected ? codes.filter(code => code === selected) : codes;
  }
  function targetTranslationProvenance(value, targetLanguageCode, allowSingleRecord = true) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      if (allowSingleRecord && (value.sourceType || value.sourceName || value.license)) return value;
      return value[targetLanguageCode] || null;
    }
    return value || null;
  }
  function registerDictionaryTranslations(entries, sourceLanguageCode, selectedTargetLanguageCode = null) {
    const registry = window.SWIFT_TRANSLATION_REGISTRY;
    if (!registry) return [];
    const plans = [];
    for (const entry of entries) {
      for (const targetLanguageCode of translationTargetCodes(selectedTargetLanguageCode)) {
        if (targetLanguageCode === sourceLanguageCode) continue;
        const translatedHeadword = entry.headwordTranslations?.[targetLanguageCode];
        if (translatedHeadword) {
          const japanesePair = sourceLanguageCode === "ja" || targetLanguageCode === "ja";
          const provenance = targetTranslationProvenance(entry.translationProvenance,targetLanguageCode,!japanesePair);
          if ((sourceLanguageCode === "ja" || targetLanguageCode === "ja") && (!provenance || typeof provenance !== "object" || Array.isArray(provenance))) {
            throw new TypeError("Japanese-connected headword translations require target-specific provenance for " + sourceLanguageCode + "→" + targetLanguageCode + ".");
          }
          plans.push({
            contentId:entry.id, targetLanguageCode,
            status:entry.headwordTranslationStatus?.[targetLanguageCode] || (typeof entry.headwordTranslationStatus === "string" ? entry.headwordTranslationStatus : null) || (targetLanguageCode==="ms" ? "machine_assisted_draft" : "draft"),
            provenance:provenance || entry.provenance?.authoringNote || "Dictionary headword translation source record",
            content:{headword:translatedHeadword}
          });
        }
        const examples = [
          ...(entry.examples || []),
          ...(entry.senses || []).flatMap(sense => Array.isArray(sense.examples) ? sense.examples : [])
        ];
        for (const example of examples) {
          if (!example || typeof example !== "object" || Array.isArray(example)) continue;
          const translatedSentence = example?.translations?.[targetLanguageCode];
          if (!translatedSentence) continue;
          const japanesePair = sourceLanguageCode === "ja" || targetLanguageCode === "ja";
          const exampleProvenance = targetTranslationProvenance(example?.translationProvenance,targetLanguageCode,!japanesePair);
          const entryProvenance = targetTranslationProvenance(entry.translationProvenance,targetLanguageCode,!japanesePair);
          const provenance = exampleProvenance || entryProvenance;
          if (japanesePair && (!provenance || typeof provenance !== "object" || Array.isArray(provenance))) {
            throw new TypeError("Japanese-connected example translations require target-specific provenance for " + sourceLanguageCode + "→" + targetLanguageCode + ".");
          }
        }
        for (const sense of entry.senses || []) {
          const translatedText = sense.translations?.[targetLanguageCode];
          if (!translatedText) continue;
          const japanesePair = sourceLanguageCode === "ja" || targetLanguageCode === "ja";
          const senseProvenance = targetTranslationProvenance(sense.translationProvenance,targetLanguageCode,!japanesePair);
          const entryProvenance = targetTranslationProvenance(entry.translationProvenance,targetLanguageCode,!japanesePair);
          const provenance = sourceLanguageCode === "ja"
            ? (senseProvenance || entryProvenance)
            : targetLanguageCode === "ja"
              ? senseProvenance
              : (senseProvenance || entryProvenance);
          if ((sourceLanguageCode === "ja" || targetLanguageCode === "ja") && (!provenance || typeof provenance !== "object" || Array.isArray(provenance))) {
            throw new TypeError("Japanese-connected sense translations require target-specific provenance for " + sourceLanguageCode + "→" + targetLanguageCode + ".");
          }
          plans.push({
            contentId:sense.id, targetLanguageCode,
            status:sense.translationStatus?.[targetLanguageCode] || entry.translationStatus?.[targetLanguageCode] || (targetLanguageCode==="ms" ? "machine_assisted_draft" : "draft"),
            provenance:provenance || entry.provenance?.authoringNote || "Dictionary translation source record",
            content:{definition:translatedText}
          });
        }
      }
    }
    const output = [];
    for (const plan of plans) {
      const existing = registry.get(plan.contentId,sourceLanguageCode,plan.targetLanguageCode);
      if (existing) { output.push(existing); continue; }
      output.push(registry.register({
        contentId:plan.contentId, sourceLanguageCode, targetLanguageCode:plan.targetLanguageCode,
        sourceRevision:1, translationRevision:1, status:plan.status,
        provenance:plan.provenance, reviewerId:null, content:plan.content
      }));
    }
    return output;
  }
  function adaptLegacyRecords(records, code, contentVersion) {
    return (Array.isArray(records) ? records : []).filter(item => item && typeof item === "object").map(item => ({
      ...item, schemaVersion:1, languageCode:code, contentVersion:String(contentVersion), legacySource:item.legacySource || item
    }));
  }
  function createPackage(input, previous = null) {
    if (!input || typeof input !== "object") throw new TypeError("A language content package is required.");
    const code = registry()?.normaliseCode(input.languageCode);
    const language = registry()?.get(code);
    if (!language) throw new RangeError("Unknown language package: " + input.languageCode);
    const content = input.content || {};
    const contentVersion = input.contentVersion || previous?.contentVersion;
    if (!contentVersion) throw new TypeError("Content package version is required.");
    const has = key => Object.prototype.hasOwnProperty.call(content, key);

    const dictionary = has("dictionary") || !previous
      ? (() => {
          const entries = (Array.isArray(content.dictionary?.entries) ? content.dictionary.entries : [])
            .map(entry => adaptLegacyDictionaryEntry(entry,code,contentVersion)).filter(Boolean);
          return Object.freeze({ entries, translations:registerDictionaryTranslations(entries,code,input.translationLanguageCode || null) });
        })()
      : previous.dictionary;

    const lessons = has("lessons") || !previous
      ? (() => {
          const translations = content.lessons?.translations || {};
          return Object.freeze({
            permanent:adaptLegacyRecords(content.lessons?.permanent,code,contentVersion),
            translations:window.SWIFT_TRANSLATION_REGISTRY && (input.translationLanguageCode || (code === "en" ? "zh" : "en")) !== code
              ? window.SWIFT_TRANSLATION_REGISTRY.registerLegacyMap({
                  translations,
                  sourceLanguageCode:code,
                  targetLanguageCode:input.translationLanguageCode || (code === "en" ? "zh" : "en"),
                  contentVersion
                })
              : [],
            legacyTranslations:translations
          });
        })()
      : previous.lessons;

    const dailyLearning = has("dailyLearning") || !previous
      ? Object.freeze({
          topics:adaptLegacyRecords(content.dailyLearning?.topics,code,contentVersion),
          applications:adaptLegacyRecords(content.dailyLearning?.applications,code,contentVersion),
          discovery:adaptLegacyRecords(content.dailyLearning?.discovery,code,contentVersion),
          revision:content.dailyLearning?.revision || "adaptive"
        })
      : previous.dailyLearning;

    const quiz = has("quiz") || !previous
      ? Object.freeze({ source:content.quiz?.source || null, questionBank:content.quiz?.questionBank || null })
      : previous.quiz;

    const flashcards = has("flashcards") || !previous
      ? Object.freeze({
          source:content.flashcards?.source || null,
          cards:Array.isArray(content.flashcards?.cards) ? content.flashcards.cards : []
        })
      : previous.flashcards;

    const metadata = input.metadata
      ? Object.freeze({ ...(previous?.metadata || {}), adapter:language.adapter, locale:language.locale, capabilities:language.capabilities, ...input.metadata })
      : previous?.metadata || Object.freeze({ adapter:language.adapter, locale:language.locale, capabilities:language.capabilities });

    const packageRecord = Object.freeze({
      schemaVersion:1,
      languageCode:code,
      contentVersion:String(contentVersion),
      status:input.status || previous?.status || language.status,
      dictionary,
      lessons,
      dailyLearning,
      quiz,
      flashcards,
      metadata
    });
    packages.set(code,packageRecord);
    return packageRecord;
  }
  function mergePackage(input) {
    if (!input || typeof input !== "object") throw new TypeError("A language content package is required.");
    const code = registry()?.normaliseCode(input.languageCode);
    return createPackage({ ...input, languageCode:code }, packages.get(code) || null);
  }
  function remove(code) {
    return packages.delete(registry()?.normaliseCode(code));
  }
  function get(code) { return packages.get(registry()?.normaliseCode(code)) || null; }
  function list() { return [...packages.values()]; }
  function requireFeature(code, feature) {
    const language = registry()?.assertSupported(code, feature);
    const content = get(code);
    if (!content) throw new Error("No content package has been loaded for " + code + ".");
    return { language, content };
  }
  const api = Object.freeze({ createPackage, mergePackage, remove, get, list, requireFeature });
  window.SWIFT_CONTENT_PACKAGES = api;
})();