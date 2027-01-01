/* Applies generated, versioned Malay target-language Dictionary drafts to legacy entries. */
(() => {
  "use strict";
  const translationData = () => window.SWIFT_DICTIONARY_MS_TRANSLATIONS || {};
  function apply(entries, languageCode) {
    const code = String(languageCode || "");
    const records = translationData().languages?.[code] || {};
    let translatedEntries = 0, translatedSenses = 0, totalSenses = 0;
    for (const entry of Array.isArray(entries) ? entries : []) {
      const sourceWordKey = code === "en"
        ? String(entry.word || "").trim().toLowerCase()
        : String(entry.word || "").trim();
      const record = records[sourceWordKey];
      const sourceSenses = Array.isArray(entry.senses) && entry.senses.length ? entry.senses : [entry];
      totalSenses += sourceSenses.length;
      if (!record) continue;
      if (record.headwordMs) entry.headwordMs = record.headwordMs;
      let entryTranslated = false;
      for (let index = 0; index < sourceSenses.length; index++) {
        const sourceSense = sourceSenses[index];
        const translatedSense = record.senses?.[index];
        if (!translatedSense?.definitionMs) continue;
        sourceSense.definitionMs = translatedSense.definitionMs;
        if (Array.isArray(translatedSense.examplesMs)) sourceSense.examplesMs = [...translatedSense.examplesMs];
        if (translatedSense.provenance) sourceSense.translationProvenance = translatedSense.provenance;
        sourceSense.translationStatus = {
          ...(sourceSense.translationStatus || {}),
          ms: "machine_assisted_draft"
        };
        translatedSenses++;
        entryTranslated = true;
      }
      if (entryTranslated) {
        entry.definitionMs = sourceSenses[0]?.definitionMs || entry.definitionMs || "";
        entry.translationStatus = {
          ...(entry.translationStatus || {}),
          ms: "machine_assisted_draft"
        };
        entry.translationProvenance = sourceSenses[0]?.translationProvenance || translationData().provenance || translationData().engine || "Machine-assisted draft; human review pending.";
        translatedEntries++;
      }
    }
    return Object.freeze({
      languageCode: code, targetLanguageCode: "ms",
      totalEntries: Array.isArray(entries) ? entries.length : 0,
      translatedEntries, totalSenses, translatedSenses,
      missingEntries: (Array.isArray(entries) ? entries.length : 0) - translatedEntries,
      missingSenses: totalSenses - translatedSenses,
      complete: Array.isArray(entries) && entries.length > 0 && translatedEntries === entries.length && totalSenses === translatedSenses
    });
  }
  const japaneseTranslationData=()=>window.SWIFT_DICTIONARY_JA_TRANSLATIONS||{};
  function japaneseTargetProvenance(){
    const source=japaneseTranslationData();
    return {
      sourceType:"machine-assisted",
      sourceName:"SwiftDictionary U3.10 Japanese Dictionary support overlay",
      license:"Original SwiftDictionary translation content",
      licenseStatus:"verified",
      authoringNote:source.provenance||"Machine-assisted Japanese translation draft; human linguistic review follows release."
    };
  }
  function withJapaneseProvenance(existing){
    const provenance=existing&&typeof existing==="object"&&!Array.isArray(existing)?{...existing}:{};
    if(!provenance.ja)provenance.ja=japaneseTargetProvenance();
    return provenance;
  }
  function japanesePartLabel(part,languageCode){
    const raw=String(part||"").trim();
    if(!raw)return "";
    const common={noun:"名詞",verb:"動詞",adjective:"形容詞",adverb:"副詞"};
    if(languageCode==="en"){
      const qualifiers={"doing things":"活動・行動を表す","operating":"稼働中"};
      return raw.split(/\s*\/\s*/).map(token=>{
        const [base,...description]=token.split(/\s+—\s+/);
        const label=common[base.trim().toLowerCase()]||base.trim();
        const qualifier=description.join("—").trim().toLowerCase();
        return qualifier?label+"（"+(qualifiers[qualifier]||qualifier)+"）":label;
      }).join("／");
    }
    if(languageCode==="zh"){
      if(raw.startsWith("读音"))return "発音：" + raw.replace(/^读音\s*/,"");
      if(raw==="汉字")return "漢字";
      if(raw==="汉语词汇")return "中国語の語彙";
    }
    if(languageCode==="ms"){
      const map={"kata nama":"名詞","kata kerja":"動詞","kata adjektif":"形容詞","kata bantu":"助動詞","kata sendi nama":"前置詞","kata fungsi":"機能語"};
      return map[raw.toLowerCase()]||raw;
    }
    return raw;
  }
  function applyJapanese(entries,languageCode){
    const code=String(languageCode||"");
    const records=japaneseTranslationData().languages?.[code]||{};
    let translatedEntries=0,translatedSenses=0,totalSenses=0;
    for(const entry of Array.isArray(entries)?entries:[]){
      const key=String(entry.word||"").trim();
      const record=records[key]||(code==="en"?records[key.toLowerCase()]:null);
      const sourceSenses=Array.isArray(entry.senses)&&entry.senses.length?entry.senses:[entry];
      totalSenses+=sourceSenses.length;
      if(!record)continue;
      if(entry.part)entry.partJa=record.part||japanesePartLabel(entry.part,code);
      if(record.breakdown)entry.breakdownJa=record.breakdown;
      if(record.related)entry.relatedJa=record.related;
      if(record.headword){
        entry.headwordJa=record.headword;
        entry.headwordTranslations={...(entry.headwordTranslations||{}),ja:record.headword};
        entry.headwordTranslationStatus={...(entry.headwordTranslationStatus||{}),ja:"machine_assisted_draft"};
        entry.translationProvenance=withJapaneseProvenance(entry.translationProvenance);
      }
      let entryTranslated=false;
      for(let index=0;index<sourceSenses.length;index++){
        const sourceSense=sourceSenses[index],translatedSense=record.senses?.[index];
        if(sourceSense.part)sourceSense.partJa=translatedSense?.part||record.part||japanesePartLabel(sourceSense.part,code);
        if(!translatedSense?.definition)continue;
        sourceSense.definitionJa=translatedSense.definition;
        sourceSense.translations={...(sourceSense.translations||{}),ja:translatedSense.definition};
        if(Array.isArray(translatedSense.examples))sourceSense.examplesJa=[...translatedSense.examples];
        sourceSense.translationStatus={...(sourceSense.translationStatus||{}),ja:"machine_assisted_draft"};
        sourceSense.translationProvenance=withJapaneseProvenance(sourceSense.translationProvenance);
        sourceSense.translationProvenanceJa=translatedSense.provenance||japaneseTranslationData().provenance;
        translatedSenses++;entryTranslated=true;
      }
      if(entryTranslated){
        entry.definitionJa=sourceSenses[0]?.definitionJa||entry.definitionJa||"";
        if(Array.isArray(record.examples))entry.examplesJa=[...record.examples];
        else if(Array.isArray(sourceSenses[0]?.examplesJa))entry.examplesJa=[...sourceSenses[0].examplesJa];
        entry.translationStatus={...(entry.translationStatus||{}),ja:"machine_assisted_draft"};
        entry.translationProvenanceJa=japaneseTranslationData().provenance||"Machine-assisted Japanese translation draft.";
        translatedEntries++;
      }
    }
    return Object.freeze({
      languageCode:code,targetLanguageCode:"ja",
      totalEntries:Array.isArray(entries)?entries.length:0,
      translatedEntries,totalSenses,translatedSenses,
      missingEntries:(Array.isArray(entries)?entries.length:0)-translatedEntries,
      missingSenses:totalSenses-translatedSenses,
      complete:Array.isArray(entries)&&entries.length>0&&translatedEntries===entries.length&&totalSenses===translatedSenses
    });
  }
  window.SWIFT_DICTIONARY_TRANSLATION_OVERLAY = Object.freeze({ apply, applyJapanese });
})();