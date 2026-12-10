/* U3.5 Chinese Dictionary detail renderer and canonical pinyin-family index. */
(() => {
  "use strict";
  const NEUTRAL_READINGS = Object.freeze({
    "吗":["ma"], "的":["de"], "了":["le"], "呢":["ne"], "们":["men"],
    "么":["me"], "子":["zi"], "着":["zhe"], "地":["de"]
  });
  const TONE_MARKS = Object.freeze({"\u0304":1,"\u0301":2,"\u030c":3,"\u0300":4});
  const TONE_LABELS = Object.freeze({
    en:Object.freeze({1:"1st tone",2:"2nd tone",3:"3rd tone",4:"4th tone",neutral:"Neutral tone"}),
    zh:Object.freeze({1:"第一声",2:"第二声",3:"第三声",4:"第四声",neutral:"轻声"}),
    ms:Object.freeze({1:"Nada pertama",2:"Nada kedua",3:"Nada ketiga",4:"Nada keempat",neutral:"Nada neutral"})
  });
  const SECTION_LABELS = Object.freeze({
    en:Object.freeze({contexts:"Common Contexts",related:"Related Words",family:"Pinyin Family",familyPrefix:"Pinyin family: "}),
    zh:Object.freeze({contexts:"常见搭配",related:"相关词语",family:"拼音家族",familyPrefix:"拼音家族："}),
    ms:Object.freeze({contexts:"Konteks Lazim",related:"Perkataan Berkaitan",family:"Keluarga Pinyin",familyPrefix:"Keluarga pinyin: "})
  });
  let stylePromise = null;
  let detailDataPromise = null;
  const familyIndexCache = new WeakMap();

  function parseReading(value, explicitTone) {
    let source = String(value || "").trim().toLowerCase();
    if (!source) return null;
    source = source
      .replace(/u:/g,"ü")
      .replace(/v/g,"ü")
      .replace(/ǖ/g,"ü\u0304")
      .replace(/ǘ/g,"ü\u0301")
      .replace(/ǚ/g,"ü\u030c")
      .replace(/ǜ/g,"ü\u0300");
    let numericTone = null;
    const numeric = source.match(/([1-5])$/);
    if (numeric) {
      numericTone = numeric[1] === "5" ? "neutral" : Number(numeric[1]);
      source = source.slice(0,-1);
    }
    const protectedUmlaut = source.replace(/ü/g,"\uE000");
    const decomposed = protectedUmlaut.normalize("NFD");
    let markedTone = null;
    for (const char of decomposed) if (TONE_MARKS[char]) markedTone = TONE_MARKS[char];
    let syllable = decomposed
      .replace(/[\u0304\u0301\u030c\u0300]/g,"")
      .replace(/\p{M}/gu,"")
      .replace(/\uE000/g,"ü")
      .normalize("NFC")
      .replace(/[^a-zü]/g,"");
    if (!syllable || syllable === "r" || !/^[a-zü]+$/.test(syllable)) return null;
    const tone = markedTone || numericTone || explicitTone || null;
    if (![1,2,3,4,"neutral"].includes(tone)) return null;
    return Object.freeze({syllableKey:syllable,tone,display:String(value).trim()});
  }

  function readingsFor(entry) {
    const output = [];
    if (Array.isArray(entry?.pinyinReadings) && entry.pinyinReadings.length) {
      for (const reading of entry.pinyinReadings) {
        const parsed = parseReading(reading?.pinyin,reading?.tone);
        if (parsed) output.push(parsed);
      }
    } else {
      for (const part of String(entry?.phonetic || "").split(/[\/／]/)) {
        const parsed = parseReading(part);
        if (parsed) output.push(parsed);
      }
    }
    for (const neutral of NEUTRAL_READINGS[entry?.word] || []) {
      const parsed = parseReading(neutral,"neutral");
      if (parsed) output.push(parsed);
    }
    const unique = new Map();
    for (const reading of output) unique.set(reading.syllableKey+":"+reading.tone,reading);
    return [...unique.values()].map(reading => {
      const sense = (entry?.senses || []).find(candidate => {
        const label = String(candidate?.part || "");
        return label.includes(reading.display) || label.includes(reading.syllableKey);
      });
      return {...reading,sense};
    });
  }

  function buildPinyinFamilyIndex(entries) {
    const families = new Map();
    for (const entry of Array.isArray(entries) ? entries : []) {
      const word = String(entry?.word || "");
      if ([...word].length !== 1 || !/\p{Script=Han}/u.test(word)) continue;
      for (const reading of readingsFor(entry)) {
        if (!families.has(reading.syllableKey)) families.set(reading.syllableKey,new Map());
        const toneGroups = families.get(reading.syllableKey);
        if (!toneGroups.has(reading.tone)) toneGroups.set(reading.tone,new Map());
        toneGroups.get(reading.tone).set(word,{entry,reading,sense:reading.sense});
      }
    }
    return families;
  }

  function cachedPinyinFamilyIndex(entries) {
    if (!Array.isArray(entries)) return new Map();
    let index = familyIndexCache.get(entries);
    if (!index) {
      index = buildPinyinFamilyIndex(entries);
      familyIndexCache.set(entries,index);
    }
    return index;
  }

  function ensureStyles() {
    if (stylePromise) return stylePromise;
    stylePromise = new Promise(resolve => {
      if (document.querySelector('link[data-swift-chinese-detail="u35"]')) return resolve();
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "data/chinese-dictionary-u3-5.css?v=3.5.0-p1";
      link.dataset.swiftChineseDetail = "u35";
      link.onload = () => resolve();
      link.onerror = () => resolve();
      document.head.appendChild(link);
    });
    return stylePromise;
  }

  function ensureData() {
    if (window.SWIFT_CHINESE_DETAIL_U35 && Object.keys(window.SWIFT_CHINESE_DETAIL_U35).length) return Promise.resolve();
    if (detailDataPromise) return detailDataPromise;
    detailDataPromise = new Promise(resolve => {
      const script = document.createElement("script");
      script.src = "data/chinese-dictionary-u3-5-details.js?v=3.5.0-p8";
      script.onload = () => resolve();
      script.onerror = () => resolve();
      document.head.appendChild(script);
    });
    return detailDataPromise;
  }

  let relatedLexiconPromise = null;
  function ensureRelatedLexicon() {
    if (window.SWIFT_CHINESE_RELATED_LEXICON_U35?.records) return Promise.resolve();
    if (relatedLexiconPromise) return relatedLexiconPromise;
    relatedLexiconPromise = new Promise(resolve => {
      const script = document.createElement("script");
      script.src = "data/chinese-dictionary-u3-5-related-lexicon.js?v=3.5.0-r1";
      script.onload = () => resolve();
      script.onerror = () => resolve();
      document.head.appendChild(script);
    });
    return relatedLexiconPromise;
  }

  function translatedMeaning(entry, language, sense) {
    const source = sense || entry;
    if (language === "zh") return source.definitionZh || entry.definitionZh || "中文释义尚未提供。";
    if (language === "ms") return source.definitionMs || entry.definitionMs || "Maksud bahasa Melayu belum tersedia.";
    return source.definition || entry.definition || "";
  }

  function appendEnrichedRows(host, records, language, wordField) {
    host.replaceChildren();
    for (const record of records || []) {
      const row = document.createElement("article");
      row.className = "chinese-enrichment-row";
      const heading = document.createElement("div");
      heading.className = "chinese-enrichment-word";
      heading.textContent = record[wordField] || "";
      row.appendChild(heading);
      if (record.pinyin) {
        const pinyin = document.createElement("div");
        pinyin.className = "chinese-enrichment-pinyin";
        pinyin.textContent = record.pinyin;
        row.appendChild(pinyin);
      }
      const translation = document.createElement("p");
      translation.className = "chinese-enrichment-translation";
      translation.textContent = record.translations?.[language] || (language === "en" ? "Translation not available." : language === "zh" ? "暂未提供此语言的解释。" : "Terjemahan belum tersedia.");
      row.appendChild(translation);
      host.appendChild(row);
    }
  }

  function buildRelatedWordIndex(detailData, entries) {
    const index = new Map();
    for (const detail of Object.values(detailData || {})) {
      for (const key of ["relatedWords", "commonContexts"]) {
        for (const record of detail?.[key] || []) {
          const word = String(record.word || record.chinese || "").trim();
          if (!word || !record.pinyin || !record.translations) continue;
          if (record.contentStatus && record.contentStatus !== "approved") continue;
          if (["en", "zh", "ms"].some(language => !String(record.translations[language] || "").trim())) continue;
          if (!index.has(word)) index.set(word, record);
        }
      }
    }
    for (const record of Object.values(window.SWIFT_CHINESE_RELATED_LEXICON_U35?.records || {})) {
      const word = String(record.word || "").trim();
      if (word && record.pinyin && ["en","zh","ms"].every(language => String(record.translations?.[language] || "").trim()) && !index.has(word)) {
        index.set(word, record);
      }
    }
    for (const entry of Array.isArray(entries) ? entries : []) {
      const word = String(entry?.word || "").trim();
      if (!word || index.has(word)) continue;
      const translations = {en:entry.definition || "",zh:entry.definitionZh || "",ms:entry.definitionMs || ""};
      if (entry.phonetic && Object.values(translations).every(value => String(value).trim())) {
        index.set(word, {word,pinyin:entry.phonetic,translations});
      }
    }
    return index;
  }

  function parseLegacyRelated(value, index) {
    return String(value || "").split(/[；;]/).map(part => {
      const source = part.trim();
      if (!source) return null;
      const match = source.match(/^([\p{Script=Han}]+)\s*(.*)$/u);
      const word = match?.[1] || source;
      const tail = (match?.[2] || "").trim();
      const lexical = index.get(word);
      const pinyinMatch = tail.match(/^([A-Za-zÀ-žüÜ:]+(?:[ -’'][A-Za-zÀ-žüÜ:]+)*)/u);
      return {word,pinyin:lexical?.pinyin || pinyinMatch?.[0] || "",translations:lexical?.translations || {}};
    }).filter(record => record && record.pinyin && ["en","zh","ms"].every(language => String(record.translations?.[language] || "").trim()));
  }

  function renderFamily(host, section, item, entries, language, onSelect) {
    host.replaceChildren();
    const index = cachedPinyinFamilyIndex(entries);
    const ownKeys = readingsFor(item).map(reading => reading.syllableKey);
    const uniqueKeys = [...new Set(ownKeys)];
    const groupsToShow = uniqueKeys.map(key => ({key,groups:index.get(key)})).filter(group => group.groups);
    if (!groupsToShow.length) { section.hidden = true; return; }
    section.hidden = false;
    for (const family of groupsToShow) {
      const heading = document.createElement("h4");
      heading.className = "pinyin-family-heading";
      heading.textContent = (SECTION_LABELS[language] || SECTION_LABELS.en).familyPrefix + family.key;
      host.appendChild(heading);
      const toneOrder = [1,2,3,4,"neutral"];
      for (const tone of toneOrder) {
        const members = family.groups.get(tone);
        if (!members?.size) continue;
        const group = document.createElement("div");
        group.className = "pinyin-family-tone";
        const label = document.createElement("div");
        label.className = "pinyin-family-tone-label";
        label.textContent = (TONE_LABELS[language] || TONE_LABELS.en)[tone];
        group.appendChild(label);
        const list = document.createElement("div");
        list.className = "pinyin-family-members";
        const sorted = [...members.values()].sort((a,b)=>String(a.entry.word).localeCompare(String(b.entry.word),"zh-CN"));
        for (const member of sorted) {
          const button = document.createElement("button");
          button.type = "button";
          button.className = "pinyin-family-member";
          button.setAttribute("aria-label",member.entry.word+" "+member.reading.display+" — "+translatedMeaning(member.entry,language,member.sense));
          const glyph = document.createElement("strong");
          glyph.textContent = member.entry.word;
          const reading = document.createElement("span");
          reading.className = "pinyin-family-reading";
          reading.textContent = member.reading.display;
          const meaning = document.createElement("small");
          meaning.textContent = translatedMeaning(member.entry,language,member.sense);
          button.append(glyph,reading,meaning);
          button.addEventListener("click",()=>onSelect?.(member.entry.word));
          list.appendChild(button);
        }
        group.appendChild(list);
        host.appendChild(group);
      }
    }
  }

  async function render(options) {
    const {item,entries,translationLanguage="en",onSelectCharacter} = options || {};
    if (!item || !Array.isArray(entries)) return;
    await Promise.all([ensureStyles(),ensureData(),ensureRelatedLexicon()]);
    const data = window.SWIFT_CHINESE_DETAIL_U35?.[item.word] || {};
    const contextsSection = document.getElementById("chineseContextsSection");
    const contextsHost = document.getElementById("modalChineseContexts");
    if (contextsSection && contextsHost) {
      const contexts = data.commonContexts || [];
      contextsSection.querySelector("h3").textContent = (SECTION_LABELS[translationLanguage] || SECTION_LABELS.en).contexts;
      contextsSection.hidden = contexts.length === 0;
      appendEnrichedRows(contextsHost,contexts,translationLanguage,"chinese");
    }
    const relatedSection = document.getElementById("relatedSection");
    const relatedHost = document.getElementById("modalRelated");
    if (relatedHost) {
      const structured = data.relatedWords || [];
      const relatedIndex = buildRelatedWordIndex(window.SWIFT_CHINESE_DETAIL_U35, entries);
      const legacyRecords = parseLegacyRelated(item.related, relatedIndex);
      const complete = new Map();
      for (const record of [...legacyRecords, ...structured]) {
        const word = String(record.word || "").trim();
        if (word && record.pinyin && ["en","zh","ms"].every(language => String(record.translations?.[language] || "").trim())) {
          complete.set(word, record);
        }
      }
      const related = [...complete.values()];
      appendEnrichedRows(relatedHost, related, translationLanguage, "word");
      const listed = [...new Set([...String(item.related || "").split(/[；;]/).map(part => (part.match(/^\s*([\p{Script=Han}]+)/u) || [])[1]).filter(Boolean)])];
      if (listed.length > related.length) {
        const note = document.createElement("p");
        note.className = "chinese-related-coverage-note";
        note.textContent = "Some related words are hidden until verified pinyin and translations are available.";
        relatedHost.appendChild(note);
      }
      if (!related.length) relatedHost.textContent="Verified related-word entries are not available for this character yet.";
    }
    if (relatedSection) { relatedSection.hidden = false; relatedSection.querySelector("h3").textContent = (SECTION_LABELS[translationLanguage] || SECTION_LABELS.en).related; }
    const familySection=document.getElementById("pinyinFamilySection");
    const familyHost=document.getElementById("modalPinyinFamily");
    if(familySection&&familyHost) {
      familySection.querySelector("h3").textContent = (SECTION_LABELS[translationLanguage] || SECTION_LABELS.en).family;
      renderFamily(familyHost,familySection,item,entries,translationLanguage,onSelectCharacter);
    }
  }

  window.SwiftChineseDictionaryDetail = Object.freeze({
    parseReading,
    readingsFor,
    buildPinyinFamilyIndex,
    buildRelatedWordIndex,
    parseLegacyRelated,
    render
  });
})();