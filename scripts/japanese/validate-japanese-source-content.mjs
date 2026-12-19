import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const JLPT_BANDS = new Set(["N5","N4","N3","N2","N1"]);
const POS_WITH_CONJUGATION = new Set(["verb","i-adjective","na-adjective"]);
const POS_TAGS = new Set(["noun","verb","i-adjective","na-adjective","adverb","interjection","conjunction"]);
const CATEGORY_IDS = new Set(["daily-life","food","home","people","time","places","nature","health","education","communication","work","culture","technology","travel","finance","sports","grammar","qualities","verbs","onomatopoeia","interjections","objects"]);
const VERB_CONJUGATION_CLASSES = new Set(["godan","ichidan","irregular","suru","kuru"]);
const JAPANESE_SCRIPT = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u;
const HAN_CHARACTER = /^\p{Script=Han}$/u;
const KANA_READING = /^[\p{Script=Hiragana}\p{Script=Katakana}ーゝゞヽヾ・]+$/u;
const ROMAJI = /^[\p{Script=Latin}\p{M}\s,'’.-]+$/u;
const PLACEHOLDER = /^(?:todo|tbd|n\/a|pending|placeholder)$/i;
const TRANSLATION_KEYS = new Set([
  "translation","translations","translationprovenance","translationstatus",
  "headwordtranslations","definitionen","definitionzh","definitionms",
  "examplesen","exampleszh","examplesms","exampletranslations"
]);

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0 && !PLACEHOLDER.test(value.trim());
}

function checkNfc(value, field, errors) {
  if (typeof value === "string" && value.normalize("NFC") !== value) {
    errors.push(field + " must be stored in NFC form.");
  }
}

function checkJapaneseText(value, field, errors) {
  if (!nonEmpty(value)) {
    errors.push(field + " must contain non-placeholder Japanese text.");
    return;
  }
  checkNfc(value, field, errors);
  if (!JAPANESE_SCRIPT.test(value)) errors.push(field + " must contain Japanese script.");
}

function checkKana(value, field, errors) {
  if (!nonEmpty(value) || !KANA_READING.test(value)) {
    errors.push(field + " must contain a kana reading only.");
    return;
  }
  checkNfc(value, field, errors);
}

function checkRomaji(value, field, errors) {
  if (!nonEmpty(value) || !ROMAJI.test(value) || !/\p{Script=Latin}/u.test(value)) {
    errors.push(field + " must contain a Latin-script romaji reading.");
  }
}

function validateProvenance(provenance, field, errors) {
  if (!provenance || typeof provenance !== "object" || Array.isArray(provenance)) {
    errors.push(field + " is required.");
    return;
  }
  if (!["owner-authored","third-party","model-assisted"].includes(provenance.sourceType)) {
    errors.push(field + ".sourceType must be owner-authored, third-party or model-assisted.");
  }
  if (!nonEmpty(provenance.sourceName)) errors.push(field + ".sourceName is required.");
  if (!nonEmpty(provenance.license)) errors.push(field + ".license is required.");
  if (provenance.sourceType === "owner-authored") {
    if (provenance.licenseStatus !== "owner-original") errors.push(field + ".licenseStatus must be owner-original for owner-authored content.");
  } else if (provenance.licenseStatus !== "verified") {
    errors.push(field + ".licenseStatus must be verified before third-party or model-assisted material is included.");
  }
  if (provenance.sourceType === "third-party") {
    if (!nonEmpty(provenance.sourceUrl)) errors.push(field + ".sourceUrl is required for third-party material.");
    if (!nonEmpty(provenance.attribution)) errors.push(field + ".attribution is required for third-party material.");
  }
  if (provenance.sourceType === "model-assisted") {
    if (!nonEmpty(provenance.modelName)) errors.push(field + ".modelName is required for model-assisted material.");
    if (!nonEmpty(provenance.modelVersion)) errors.push(field + ".modelVersion is required for model-assisted material.");
    if (!nonEmpty(provenance.generatedAt) || Number.isNaN(Date.parse(provenance.generatedAt))) {
      errors.push(field + ".generatedAt must be a valid date for model-assisted material.");
    }
  }
}

function validateJlpt(jlpt, field, errors) {
  if (!jlpt || typeof jlpt !== "object" || Array.isArray(jlpt)) {
    errors.push(field + " is required.");
    return;
  }
  if (!JLPT_BANDS.has(jlpt.band)) errors.push(field + ".band must be N5, N4, N3, N2 or N1.");
  if (jlpt.classification !== "estimated") errors.push(field + ".classification must be estimated, not official.");
  if (!["low","medium","high"].includes(jlpt.confidence)) errors.push(field + ".confidence must be low, medium or high.");
  if (!nonEmpty(jlpt.rationale) || jlpt.rationale.trim().length < 12) errors.push(field + ".rationale must explain the estimated band.");
}

function validateNoEmbeddedTranslations(value, field, errors) {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    value.forEach((item,index)=>validateNoEmbeddedTranslations(item,field+"["+index+"]",errors));
    return;
  }
  for (const [key,child] of Object.entries(value)) {
    if (TRANSLATION_KEYS.has(key.toLowerCase())) {
      errors.push(field + "." + key + " must be stored separately from Japanese source content and produced by the Translation Bus reviewer.");
    }
    validateNoEmbeddedTranslations(child,field+"."+key,errors);
  }
}

function validateStringIdList(value, field, errors) {
  if (!Array.isArray(value)) {
    errors.push(field + " must be an array.");
    return [];
  }
  const seen = new Set();
  for (const [index,id] of value.entries()) {
    if (!nonEmpty(id)) errors.push(field + "[" + index + "] must be a non-empty identifier.");
    else if (seen.has(id)) errors.push(field + " contains duplicate identifier " + id + ".");
    seen.add(id);
  }
  return value;
}

export function validateJapaneseSourceContent(sourcePackage, options = {}) {
  const errors = [];
  if (!sourcePackage || typeof sourcePackage !== "object" || Array.isArray(sourcePackage)) {
    return { valid:false, charactersChecked:0, wordsChecked:0, lexicalHeadwordsChecked:0, errors:["Japanese source content must be a package object."] };
  }
  if (sourcePackage.schemaVersion !== 1) errors.push("schemaVersion must be 1.");
  if (sourcePackage.languageCode !== "ja") errors.push("languageCode must be ja.");
  if (!nonEmpty(sourcePackage.contentVersion)) errors.push("contentVersion is required.");
  if (!["pilot-not-for-runtime","in-progress","release-candidate"].includes(sourcePackage.releaseStatus)) {
    errors.push("releaseStatus must be pilot-not-for-runtime, in-progress or release-candidate.");
  }
  const characters = Array.isArray(sourcePackage.characters) ? sourcePackage.characters : [];
  const words = Array.isArray(sourcePackage.words) ? sourcePackage.words : [];
  if (!Array.isArray(sourcePackage.characters)) errors.push("characters must be an array.");
  if (!Array.isArray(sourcePackage.words)) errors.push("words must be an array.");
  validateNoEmbeddedTranslations(sourcePackage,"sourcePackage",errors);

  const characterIds = new Set();
  const characterById = new Map();
  const characterByGlyph = new Map();
  const readingIds = new Set();
  const wordIds = new Set();
  const wordById = new Map();
  const wordKeys = new Set();
  const senseIds = new Set();

  for (const [index,character] of characters.entries()) {
    const field = "characters[" + index + "]";
    if (!character || typeof character !== "object" || Array.isArray(character)) {
      errors.push(field + " must be an object.");
      continue;
    }
    if (!/^ja\.kanji\.[a-z0-9][a-z0-9._-]*$/i.test(character.id || "")) errors.push(field + ".id must be a stable ja.kanji.-prefixed identifier.");
    if (!Number.isInteger(character.revision) || character.revision < 1) errors.push(field + ".revision must be a positive integer for Translation Bus source tracking.");
    if (character.id && characterIds.has(character.id)) errors.push(field + ".id duplicates " + character.id + ".");
    if (character.id) {
      characterIds.add(character.id);
      characterById.set(character.id,character);
    }
    if (!nonEmpty(character.character) || Array.from(character.character).length !== 1 || !HAN_CHARACTER.test(character.character)) {
      errors.push(field + ".character must be exactly one Han character.");
    } else {
      checkNfc(character.character,field+".character",errors);
      if (characterByGlyph.has(character.character)) errors.push(field + ".character duplicates " + character.character + ".");
      characterByGlyph.set(character.character,character);
    }
    if (!Array.isArray(character.meaningsJa) || !character.meaningsJa.length) {
      errors.push(field + ".meaningsJa must contain at least one Japanese meaning.");
    } else character.meaningsJa.forEach((meaning,i)=>checkJapaneseText(meaning,field+".meaningsJa["+i+"]",errors));

    if (!Array.isArray(character.readings) || !character.readings.length) {
      errors.push(field + ".readings must contain at least one contextual reading.");
    } else {
      for (const [readingIndex,reading] of character.readings.entries()) {
        const readingField=field+".readings["+readingIndex+"]";
        if (!reading || typeof reading!=="object" || Array.isArray(reading)) {
          errors.push(readingField+" must be an object.");
          continue;
        }
        if (!/^ja\.reading\.[a-z0-9][a-z0-9._-]*$/i.test(reading.id||"")) errors.push(readingField+".id must be a stable ja.reading.-prefixed identifier.");
        if (reading.id && readingIds.has(reading.id)) errors.push(readingField+".id is duplicated.");
        if (reading.id) readingIds.add(reading.id);
        checkKana(reading.kana,readingField+".kana",errors);
        checkRomaji(reading.romaji,readingField+".romaji",errors);
        if (!["on","kun","nanori","other"].includes(reading.type)) errors.push(readingField+".type must be on, kun, nanori or other.");
        if (!nonEmpty(reading.contextWordId)) errors.push(readingField+".contextWordId is required to disambiguate the reading.");
        if (reading.noteJa !== undefined) checkJapaneseText(reading.noteJa,readingField+".noteJa",errors);
      }
    }
    if (!nonEmpty(character.gridReadingId)) errors.push(field+".gridReadingId must select a contextual reading for the compact grid.");
    else if (!character.readings?.some(reading=>reading?.id===character.gridReadingId)) errors.push(field+".gridReadingId must reference one of this character's readings.");
    if (character.standaloneWordId !== undefined && !nonEmpty(character.standaloneWordId)) errors.push(field+".standaloneWordId must be a valid word ID when supplied.");
    validateStringIdList(character.relatedWordIds,field+".relatedWordIds",errors);
    validateJlpt(character.jlpt,field+".jlpt",errors);
    validateProvenance(character.provenance,field+".provenance",errors);
  }

  const wordFamilyIdsByWord = new Map();

  for (const [index,word] of words.entries()) {
    const field="words["+index+"]";
    if (!word || typeof word!=="object" || Array.isArray(word)) {
      errors.push(field+" must be an object.");
      continue;
    }
    if (!/^ja\.word\.[a-z0-9][a-z0-9._-]*$/i.test(word.id||"")) errors.push(field+".id must be a stable ja.word.-prefixed identifier.");
    if (!Number.isInteger(word.revision) || word.revision < 1) errors.push(field+".revision must be a positive integer for Translation Bus source tracking.");
    if (word.id && wordIds.has(word.id)) errors.push(field+".id duplicates "+word.id+".");
    if (word.id) {
      wordIds.add(word.id);
      wordById.set(word.id,word);
    }
    if (!nonEmpty(word.writtenForm)) errors.push(field+".writtenForm is required.");
    else {
      if (word.writtenForm.trim()!==word.writtenForm) errors.push(field+".writtenForm must not have leading or trailing whitespace.");
      checkJapaneseText(word.writtenForm,field+".writtenForm",errors);
    }
    checkKana(word.reading,field+".reading",errors);
    checkRomaji(word.romaji,field+".romaji",errors);
    const wordKey=(word.writtenForm||"")+"\\u0000"+(word.reading||"");
    if (wordKeys.has(wordKey)) errors.push(field+".writtenForm and reading duplicate another lexical headword.");
    wordKeys.add(wordKey);

    if (!Array.isArray(word.partOfSpeech)||!word.partOfSpeech.length||word.partOfSpeech.some(tag=>!nonEmpty(tag))) {
      errors.push(field+".partOfSpeech must contain at least one tag.");
    } else if (word.partOfSpeech.some(tag=>!POS_TAGS.has(tag))) {
      errors.push(field+".partOfSpeech contains an unsupported Japanese word-class tag.");
    } else if (word.partOfSpeech.some(tag=>POS_WITH_CONJUGATION.has(tag))) {
      if (!nonEmpty(word.conjugationClass)) errors.push(field+".conjugationClass is required for verbs and adjectives.");
      else {
        if (word.partOfSpeech.includes("verb")&&!VERB_CONJUGATION_CLASSES.has(word.conjugationClass)) errors.push(field+".conjugationClass must be godan, ichidan, irregular, suru or kuru for verbs.");
        if (word.partOfSpeech.includes("i-adjective")&&word.conjugationClass!=="i-adjective") errors.push(field+".conjugationClass must be i-adjective for i-adjectives.");
        if (word.partOfSpeech.includes("na-adjective")&&word.conjugationClass!=="na-adjective") errors.push(field+".conjugationClass must be na-adjective for na-adjectives.");
      }
    }
    validateJlpt(word.jlpt,field+".jlpt",errors);
    const categories=validateStringIdList(word.categories,field+".categories",errors);
    if (!categories.length) errors.push(field+".categories must contain at least one Japanese Dictionary topic filter ID.");
    for (const category of categories) if (!CATEGORY_IDS.has(category)) errors.push(field+".categories contains unsupported topic filter ID "+category+".");
    const components=validateStringIdList(word.characterComponents,field+".characterComponents",errors);
    const related=validateStringIdList(word.relatedWordIds,field+".relatedWordIds",errors);
    const familyIds=word.wordFamilyIds===undefined?[]:validateStringIdList(word.wordFamilyIds,field+".wordFamilyIds",errors);
    wordFamilyIdsByWord.set(word.id,familyIds);

    if (!Array.isArray(word.senses)||!word.senses.length) errors.push(field+".senses must contain at least one sense.");
    else for (const [senseIndex,sense] of word.senses.entries()) {
      const senseField=field+".senses["+senseIndex+"]";
      if (!sense||typeof sense!=="object"||Array.isArray(sense)) {
        errors.push(senseField+" must be an object.");
        continue;
      }
      if (!/^ja\.sense\.[a-z0-9][a-z0-9._-]*$/i.test(sense.id||"")) errors.push(senseField+".id must be a stable ja.sense.-prefixed identifier.");
      if (sense.id&&senseIds.has(sense.id)) errors.push(senseField+".id is duplicated.");
      if (sense.id) senseIds.add(sense.id);
      checkJapaneseText(sense.definitionJa,senseField+".definitionJa",errors);
      if (sense.usageNotesJa!==undefined) checkJapaneseText(sense.usageNotesJa,senseField+".usageNotesJa",errors);
      if (!Array.isArray(sense.examples)||!sense.examples.length) errors.push(senseField+".examples must contain at least one Japanese example.");
      else for (const [exampleIndex,example] of sense.examples.entries()) {
        const exampleField=senseField+".examples["+exampleIndex+"]";
        if (!example||typeof example!=="object"||Array.isArray(example)) {
          errors.push(exampleField+" must be an object.");
          continue;
        }
        checkJapaneseText(example.sentence,exampleField+".sentence",errors);
        checkKana(example.reading,exampleField+".reading",errors);
        checkRomaji(example.romaji,exampleField+".romaji",errors);
        if (example.noteJa!==undefined) checkJapaneseText(example.noteJa,exampleField+".noteJa",errors);
      }
    }

    const containsKanji=Array.from(word.writtenForm||"").some(glyph=>HAN_CHARACTER.test(glyph));
    if (containsKanji&&word.furigana===undefined) errors.push(field+".furigana is required for kanji-bearing headwords.");
    if (word.furigana!==undefined) {
      if (!Array.isArray(word.furigana)||!word.furigana.length) errors.push(field+".furigana must be a non-empty aligned segment array when supplied.");
      else {
        let surface="",reading="";
        for (const [segmentIndex,segment] of word.furigana.entries()) {
          const segmentField=field+".furigana["+segmentIndex+"]";
          if (!segment||typeof segment!=="object"||!nonEmpty(segment.surface)) {
            errors.push(segmentField+".surface is required.");
            continue;
          }
          if (!nonEmpty(segment.reading)||!KANA_READING.test(segment.reading)) {
            errors.push(segmentField+".reading must contain kana.");
            continue;
          }
          checkNfc(segment.surface,segmentField+".surface",errors);
          checkNfc(segment.reading,segmentField+".reading",errors);
          surface+=segment.surface;
          reading+=segment.reading;
        }
        if (surface!==word.writtenForm) errors.push(field+".furigana surfaces must concatenate to the exact writtenForm.");
        if (reading!==word.reading) errors.push(field+".furigana readings must concatenate to the full kana reading.");
      }
    }

    if (word.forms!==undefined) {
      if (!Array.isArray(word.forms)) errors.push(field+".forms must be an array when supplied.");
      else for (const [formIndex,form] of word.forms.entries()) {
        const formField=field+".forms["+formIndex+"]";
        if (!form||typeof form!=="object"||Array.isArray(form)||!nonEmpty(form.surface)) {
          errors.push(formField+".surface is required.");
          continue;
        }
        checkJapaneseText(form.surface,formField+".surface",errors);
        checkKana(form.reading,formField+".reading",errors);
        checkRomaji(form.romaji,formField+".romaji",errors);
        if (!nonEmpty(form.formType)) errors.push(formField+".formType is required.");
        if (form.usageNoteJa!==undefined) checkJapaneseText(form.usageNoteJa,formField+".usageNoteJa",errors);
      }
    }
    validateProvenance(word.provenance,field+".provenance",errors);

    for (const componentId of components) {
      if (!characterById.has(componentId)) errors.push(field+".characterComponents references unknown character "+componentId+".");
      else if (!word.writtenForm.includes(characterById.get(componentId).character)) errors.push(field+".characterComponents includes "+componentId+" but its glyph is not present in writtenForm.");
    }
    for (const relatedId of related) if (!wordIds.has(relatedId) && !words.some(candidate=>candidate?.id===relatedId)) {
      errors.push(field+".relatedWordIds references unknown word "+relatedId+".");
    }
  }

  const wordFamilies = Array.isArray(sourcePackage.wordFamilies) ? sourcePackage.wordFamilies : [];
  if (!Array.isArray(sourcePackage.wordFamilies)) errors.push("wordFamilies must be an array.");
  const familyIds = new Set();
  const familyById = new Map();
  const familyRelationTypes = new Set(["shares-kanji","derived-from","compound-of","semantic-related","inflection-of"]);
  for (const [index,family] of wordFamilies.entries()) {
    const field="wordFamilies["+index+"]";
    if (!family||typeof family!=="object"||Array.isArray(family)) {
      errors.push(field+" must be an object.");
      continue;
    }
    if (!/^ja\\.family\\.[a-z0-9][a-z0-9._-]*$/i.test(family.id||"")) errors.push(field+".id must be a stable ja.family.-prefixed identifier.");
    if (family.id&&familyIds.has(family.id)) errors.push(field+".id duplicates "+family.id+".");
    if (family.id) { familyIds.add(family.id); familyById.set(family.id,family); }
    if (!["shared-kanji","derivational","semantic"].includes(family.relationType)) errors.push(field+".relationType must be shared-kanji, derivational or semantic.");
    checkJapaneseText(family.labelJa,field+".labelJa",errors);
    checkJapaneseText(family.noteJa,field+".noteJa",errors);
    const members=validateStringIdList(family.memberWordIds,field+".memberWordIds",errors);
    if (members.length<2) errors.push(field+".memberWordIds must contain at least two distinct lexical headwords.");
    if (!members.includes(family.representativeWordId)) errors.push(field+".representativeWordId must be one of the family members.");
    for (const wordId of members) {
      const member=wordById.get(wordId)||words.find(item=>item?.id===wordId);
      if (!member) errors.push(field+".memberWordIds references unknown word "+wordId+".");
      else if (!(wordFamilyIdsByWord.get(wordId)||[]).includes(family.id)) errors.push(field+".memberWordIds word "+wordId+" must declare this family in wordFamilyIds.");
      if (member&&family.relationType==="shared-kanji") {
        const character=characterById.get(family.characterId);
        if (!character) errors.push(field+".characterId must reference a known kanji character for shared-kanji families.");
        else if (!member.characterComponents?.includes(family.characterId)) errors.push(field+".memberWordIds word "+wordId+" does not contain the declared shared character.");
      }
    }
    if (family.relationType!=="shared-kanji"&&family.characterId!==undefined&&!characterById.has(family.characterId)) errors.push(field+".characterId references an unknown character.");
    const relationships=Array.isArray(family.relationships)?family.relationships:[];
    if (!Array.isArray(family.relationships)||!relationships.length) errors.push(field+".relationships must contain at least one explicit curated relationship.");
    for (const [relationshipIndex,relationship] of relationships.entries()) {
      const relationshipField=field+".relationships["+relationshipIndex+"]";
      if (!relationship||typeof relationship!=="object"||Array.isArray(relationship)) {
        errors.push(relationshipField+" must be an object.");
        continue;
      }
      if (!members.includes(relationship.fromWordId)||!members.includes(relationship.toWordId)||relationship.fromWordId===relationship.toWordId) errors.push(relationshipField+" must connect two different members of this family.");
      if (!familyRelationTypes.has(relationship.relationType)) errors.push(relationshipField+".relationType is unsupported.");
      checkJapaneseText(relationship.noteJa,relationshipField+".noteJa",errors);
    }
  }
  for (const [wordId,ids] of wordFamilyIdsByWord.entries()) {
    for (const familyId of ids) {
      const family=familyById.get(familyId);
      if (!family) errors.push("word "+wordId+".wordFamilyIds references unknown family "+familyId+".");
      else if (!family.memberWordIds?.includes(wordId)) errors.push("word "+wordId+".wordFamilyIds references a family that does not include this word.");
    }
  }

  for (const [index,character] of characters.entries()) {
    const field="characters["+index+"]";
    if (!character||typeof character!=="object") continue;
    for (const reading of Array.isArray(character.readings)?character.readings:[]) {
      if (!wordById.has(reading?.contextWordId) && !words.some(word=>word?.id===reading?.contextWordId)) {
        errors.push(field+".readings contextWordId references unknown word "+reading?.contextWordId+".");
      } else {
        const contextWord=wordById.get(reading.contextWordId)||words.find(word=>word?.id===reading.contextWordId);
        if (contextWord&&!contextWord.characterComponents?.includes(character.id)) errors.push(field+".readings context word must include this character in characterComponents.");
        if (contextWord&&!contextWord.furigana?.some(segment=>segment.surface===character.character&&segment.reading===reading.kana)) {
          errors.push(field+".readings contextual kana must match an aligned furigana segment in contextWordId "+reading.contextWordId+".");
        }
      }
    }
    for (const wordId of Array.isArray(character.relatedWordIds)?character.relatedWordIds:[]) {
      const word=wordById.get(wordId)||words.find(item=>item?.id===wordId);
      if (!word) errors.push(field+".relatedWordIds references unknown word "+wordId+".");
      else if (!word.characterComponents?.includes(character.id)) errors.push(field+".relatedWordIds word "+wordId+" does not declare this character as a component.");
    }
    if (character.standaloneWordId) {
      const word=wordById.get(character.standaloneWordId)||words.find(item=>item?.id===character.standaloneWordId);
      if (!word) errors.push(field+".standaloneWordId references unknown word "+character.standaloneWordId+".");
      else if (word.writtenForm!==character.character||!word.characterComponents?.includes(character.id)) {
        errors.push(field+".standaloneWordId must reference the standalone lexical entry for this exact character.");
      }
    }
  }

  for (const [index,word] of words.entries()) {
    const field="words["+index+"]";
    if (!word||typeof word!=="object") continue;
    for (const componentId of Array.isArray(word.characterComponents)?word.characterComponents:[]) {
      const character=characterById.get(componentId)||characters.find(item=>item?.id===componentId);
      if (character&&!character.relatedWordIds?.includes(word.id)) errors.push(field+".characterComponents must be mirrored by the character's relatedWordIds.");
    }
    for (const glyph of Array.from(word.writtenForm||"")) {
      if (HAN_CHARACTER.test(glyph)) {
        const character=characterByGlyph.get(glyph);
        if (!character) errors.push(field+".writtenForm contains kanji "+glyph+" without a character record.");
        else if (!word.characterComponents?.includes(character.id)) errors.push(field+".characterComponents is missing "+character.id+" for kanji "+glyph+".");
      }
    }
  }

  const minimumHeadwords=Number.isInteger(options.minimumHeadwords)&&options.minimumHeadwords>0?options.minimumHeadwords:0;
  if (minimumHeadwords&&words.length<minimumHeadwords) {
    errors.push("Japanese lexical headword count "+words.length+" is below the required minimum of "+minimumHeadwords+".");
  }
  return {
    valid:errors.length===0,
    charactersChecked:characters.length,
    wordsChecked:words.length,
    lexicalHeadwordsChecked:words.length,
    minimumHeadwords,
    errors
  };
}

const currentFile=fileURLToPath(import.meta.url);
if (process.argv[1]&&path.resolve(process.argv[1])===currentFile) {
  const args=process.argv.slice(2);
  const minimumArg=args.find(arg=>arg.startsWith("--min-headwords="));
  const minimumHeadwords=minimumArg?Number(minimumArg.split("=")[1]):0;
  const inputPath=args.find(arg=>!arg.startsWith("--"));
  if (!inputPath) {
    console.log(JSON.stringify({status:"ready",schemaVersion:1,charactersChecked:0,wordsChecked:0,message:"Supply a Japanese source-content JSON package path."},null,2));
  } else {
    try {
      const parsed=JSON.parse(fs.readFileSync(path.resolve(inputPath),"utf8"));
      const result=validateJapaneseSourceContent(parsed,{minimumHeadwords});
      console.log(JSON.stringify(result,null,2));
      if (!result.valid) process.exitCode=1;
    } catch(error) {
      console.error("Unable to validate Japanese source content:",error.message);
      process.exitCode=1;
    }
  }
}
