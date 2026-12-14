import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const JAPANESE_TRANSLATION_TARGETS = Object.freeze(["en","zh","ms"]);
const JLPT_BANDS = new Set(["N5","N4","N3","N2","N1"]);
const POS_WITH_CONJUGATION = new Set(["verb","i-adjective","na-adjective"]);
const VERB_CONJUGATION_CLASSES = new Set(["godan","ichidan","irregular","suru","kuru"]);
const KANA = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;
const PLACEHOLDER = /^(?:todo|tbd|n\/a|pending|placeholder)$/i;

function nonEmpty(value) {
  return typeof value === "string" && value.trim().length > 0 && !PLACEHOLDER.test(value.trim());
}

function checkNfc(value, field, errors) {
  if (typeof value !== "string" || !value.length) return;
  if (value.normalize("NFC") !== value) errors.push(field + " must be stored in NFC form.");
}

function checkTranslations(value, field, errors) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.push(field + " must be an object with en, zh and ms translations.");
    return;
  }
  for (const target of JAPANESE_TRANSLATION_TARGETS) {
    if (!nonEmpty(value[target])) errors.push(field + "." + target + " must contain a non-placeholder translation.");
    else checkNfc(value[target], field + "." + target, errors);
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
  } else {
    if (provenance.licenseStatus !== "verified") errors.push(field + ".licenseStatus must be verified before third-party or model-assisted material is included.");
  }
  if (provenance.sourceType === "third-party") {
    if (!nonEmpty(provenance.sourceUrl)) errors.push(field + ".sourceUrl is required for third-party material.");
    if (!nonEmpty(provenance.attribution)) errors.push(field + ".attribution is required for third-party material.");
  }
  if (provenance.sourceType === "model-assisted") {
    if (!nonEmpty(provenance.modelName)) errors.push(field + ".modelName is required for model-assisted material.");
    if (!nonEmpty(provenance.modelVersion)) errors.push(field + ".modelVersion is required for model-assisted material.");
    if (!nonEmpty(provenance.generatedAt)) errors.push(field + ".generatedAt is required for model-assisted material.");
  }
}

function validateTranslationProvenance(value, field, errors) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    errors.push(field + " must declare provenance separately for en, zh and ms translations.");
    return;
  }
  for (const target of JAPANESE_TRANSLATION_TARGETS) {
    validateProvenance(value[target], field + "." + target, errors);
  }
}

export function validateJapaneseEntries(entries) {
  const errors = [];
  if (!Array.isArray(entries)) {
    return { valid:false, entriesChecked:0, errors:["Japanese content must be an array of entries."] };
  }
  const ids = new Set();
  const senseIds = new Set();
  for (const [index, entry] of entries.entries()) {
    const field = "entries[" + index + "]";
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      errors.push(field + " must be an object.");
      continue;
    }
    if (!/^ja\.[a-z0-9][a-z0-9._-]*$/i.test(entry.id || "")) errors.push(field + ".id must be a stable ja.-prefixed identifier.");
    if (entry.id && ids.has(entry.id)) errors.push(field + ".id duplicates " + entry.id + ".");
    if (entry.id) ids.add(entry.id);

    if (!nonEmpty(entry.word)) errors.push(field + ".word is required.");
    else {
      if (entry.word.trim() !== entry.word) errors.push(field + ".word must not have leading or trailing whitespace.");
      checkNfc(entry.word, field + ".word", errors);
    }

    if (!nonEmpty(entry.reading)) errors.push(field + ".reading is required.");
    else {
      checkNfc(entry.reading, field + ".reading", errors);
      if (!KANA.test(entry.reading)) errors.push(field + ".reading must include a kana reading.");
    }
    if (entry.romaji !== undefined && !nonEmpty(entry.romaji)) errors.push(field + ".romaji must not be an empty placeholder when supplied.");
    checkTranslations(entry.headwordTranslations, field + ".headwordTranslations", errors);

    if (entry.furigana !== undefined) {
      if (!Array.isArray(entry.furigana) || !entry.furigana.length) {
        errors.push(field + ".furigana must be a non-empty aligned segment array when supplied.");
      } else {
        let furiganaSurface = "";
        let furiganaReading = "";
        for (const [segmentIndex, segment] of entry.furigana.entries()) {
          const segmentField = field + ".furigana[" + segmentIndex + "]";
          if (!segment || typeof segment !== "object" || !nonEmpty(segment.surface)) {
            errors.push(segmentField + ".surface is required.");
            continue;
          }
          if (!nonEmpty(segment.reading) || !KANA.test(segment.reading)) {
            errors.push(segmentField + ".reading must contain kana.");
            continue;
          }
          checkNfc(segment.surface, segmentField + ".surface", errors);
          checkNfc(segment.reading, segmentField + ".reading", errors);
          furiganaSurface += segment.surface;
          furiganaReading += segment.reading;
        }
        if (furiganaSurface !== entry.word) errors.push(field + ".furigana surfaces must concatenate to the exact headword.");
        if (furiganaReading !== entry.reading) errors.push(field + ".furigana readings must concatenate to the full kana reading.");
      }
    }

    if (!Array.isArray(entry.partOfSpeech) || !entry.partOfSpeech.length || entry.partOfSpeech.some(item => !nonEmpty(item))) {
      errors.push(field + ".partOfSpeech must contain at least one non-empty tag.");
    } else if (entry.partOfSpeech.some(item => POS_WITH_CONJUGATION.has(item))) {
      if (!nonEmpty(entry.conjugationClass)) {
        errors.push(field + ".conjugationClass is required for verbs and adjectives.");
      } else {
        if (entry.partOfSpeech.includes("verb") && !VERB_CONJUGATION_CLASSES.has(entry.conjugationClass)) {
          errors.push(field + ".conjugationClass must be godan, ichidan, irregular, suru or kuru for verbs.");
        }
        if (entry.partOfSpeech.includes("i-adjective") && entry.conjugationClass !== "i-adjective") {
          errors.push(field + ".conjugationClass must be i-adjective for i-adjectives.");
        }
        if (entry.partOfSpeech.includes("na-adjective") && entry.conjugationClass !== "na-adjective") {
          errors.push(field + ".conjugationClass must be na-adjective for na-adjectives.");
        }
      }
    }

    const jlpt = entry.jlpt;
    if (!jlpt || typeof jlpt !== "object") {
      errors.push(field + ".jlpt is required.");
    } else {
      if (!JLPT_BANDS.has(jlpt.band)) errors.push(field + ".jlpt.band must be N5, N4, N3, N2 or N1.");
      if (jlpt.classification !== "estimated") errors.push(field + ".jlpt.classification must be estimated, not official.");
      if (!["low","medium","high"].includes(jlpt.confidence)) errors.push(field + ".jlpt.confidence must be low, medium or high.");
      if (!nonEmpty(jlpt.rationale) || jlpt.rationale.trim().length < 12) errors.push(field + ".jlpt.rationale must explain the estimated band.");
    }

    if (!Array.isArray(entry.senses) || !entry.senses.length) {
      errors.push(field + ".senses must contain at least one sense.");
    } else {
      for (const [senseIndex, sense] of entry.senses.entries()) {
        const senseField = field + ".senses[" + senseIndex + "]";
        if (!sense || typeof sense !== "object") {
          errors.push(senseField + " must be an object.");
          continue;
        }
        if (!nonEmpty(sense.id)) errors.push(senseField + ".id is required.");
        if (sense.id && senseIds.has(sense.id)) errors.push(senseField + ".id is duplicated.");
        if (sense.id) senseIds.add(sense.id);
        checkTranslations(sense.translations, senseField + ".translations", errors);
      }
    }

    if (entry.examples !== undefined) {
      if (!Array.isArray(entry.examples)) errors.push(field + ".examples must be an array when supplied.");
      else for (const [exampleIndex, example] of entry.examples.entries()) {
        const exampleField = field + ".examples[" + exampleIndex + "]";
        if (!example || typeof example !== "object" || !nonEmpty(example.sentence)) {
          errors.push(exampleField + ".sentence is required.");
          continue;
        }
        checkNfc(example.sentence, exampleField + ".sentence", errors);
        if (example.reading !== undefined) {
          if (!nonEmpty(example.reading) || !KANA.test(example.reading)) errors.push(exampleField + ".reading must contain a kana reading when supplied.");
          else checkNfc(example.reading, exampleField + ".reading", errors);
        }
        checkTranslations(example.translations, exampleField + ".translations", errors);
      }
    }

    if (entry.forms !== undefined) {
      if (!Array.isArray(entry.forms)) errors.push(field + ".forms must be an array when supplied.");
      else for (const [formIndex, form] of entry.forms.entries()) {
        const formField = field + ".forms[" + formIndex + "]";
        if (!form || typeof form !== "object" || !nonEmpty(form.surface)) {
          errors.push(formField + ".surface is required.");
          continue;
        }
        checkNfc(form.surface, formField + ".surface", errors);
        if (!nonEmpty(form.reading) || !KANA.test(form.reading)) errors.push(formField + ".reading must contain a kana reading.");
        else checkNfc(form.reading, formField + ".reading", errors);
        if (!nonEmpty(form.formType)) errors.push(formField + ".formType is required.");
      }
    }

    validateProvenance(entry.provenance, field + ".provenance", errors);
    validateTranslationProvenance(entry.translationProvenance, field + ".translationProvenance", errors);
    if (entry.humanReviewStatus !== undefined &&
        !["post-release-pending","post-release-complete"].includes(entry.humanReviewStatus)) {
      errors.push(field + ".humanReviewStatus may only describe post-release follow-up; it is not a pre-release gate.");
    }
  }
  return { valid:errors.length===0, entriesChecked:entries.length, errors };
}

const currentFile = fileURLToPath(import.meta.url);
if (process.argv[1] && path.resolve(process.argv[1]) === currentFile) {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.log(JSON.stringify({
      status:"ready",
      schemaVersion:1,
      entriesChecked:0,
      message:"No Japanese content corpus exists yet. Supply a JSON file path when content is authored."
    }, null, 2));
  } else {
    try {
      const parsed = JSON.parse(fs.readFileSync(path.resolve(inputPath), "utf8"));
      const entries = Array.isArray(parsed) ? parsed : parsed.entries;
      const result = validateJapaneseEntries(entries);
      console.log(JSON.stringify(result, null, 2));
      if (!result.valid) process.exitCode = 1;
    } catch (error) {
      console.error("Unable to validate Japanese content:", error.message);
      process.exitCode = 1;
    }
  }
}
