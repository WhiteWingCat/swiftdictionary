import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { validateJapaneseEntries } from "../scripts/japanese/validate-japanese-content.mjs";

const fixture=JSON.parse(fs.readFileSync("tests/fixtures/japanese-content-valid.json","utf8"));
const clone=()=>structuredClone(fixture.entries);

test("Japanese content fixture satisfies the preparation contract",()=>{
 const result=validateJapaneseEntries(fixture.entries);
 assert.deepEqual(result,{valid:true,entriesChecked:2,errors:[]});
});

test("Japanese senses and examples require English, Chinese and Malay translations",()=>{
 const entries=clone();
 delete entries[0].senses[0].translations.ms;
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("senses[0].translations.ms")));
});

test("Japanese headwords require English, Chinese and Malay translations plus separate provenance",()=>{
 const entries=clone();
 delete entries[0].headwordTranslations.zh;
 delete entries[0].translationProvenance.ms;
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("headwordTranslations.zh")));
 assert.ok(result.errors.some(error=>error.includes("translationProvenance.ms")));
});

test("unverified third-party translation provenance is rejected independently of source provenance",()=>{
 const entries=clone();
 entries[0].translationProvenance.ms={
  sourceType:"third-party",
  sourceName:"Unverified Malay translation",
  sourceUrl:"https://example.invalid/translation",
  license:"CC BY-SA 4.0",
  licenseStatus:"pending_verification",
  attribution:"Required translation attribution"
 };
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("translationProvenance.ms.licenseStatus must be verified")));
});

test("support-language translations are also normalized to NFC",()=>{
 const entries=clone();
 entries[0].headwordTranslations.en="cafe"+String.fromCharCode(0x301);
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("headwordTranslations.en must be stored in NFC")));
});

test("Japanese source text must be NFC while kana readings remain searchable",()=>{
 const entries=clone();
 entries[0].word="か"+String.fromCharCode(0x3099);
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("word must be stored in NFC")));
});

test("furigana segments must align exactly with the headword and full reading",()=>{
 const entries=clone();
 entries[0].furigana[0].reading="し";
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("furigana readings must concatenate")));
});

test("JLPT bands are estimated N5-N1 classifications with rationale",()=>{
 const entries=clone();
 entries[0].jlpt.band="N6";
 entries[0].jlpt.classification="official";
 entries[0].jlpt.rationale="TODO";
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("jlpt.band")));
 assert.ok(result.errors.some(error=>error.includes("classification must be estimated")));
 assert.ok(result.errors.some(error=>error.includes("jlpt.rationale")));
});

test("verbs and adjectives require an explicit conjugation class",()=>{
 const entries=clone();
 delete entries[0].conjugationClass;
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("conjugationClass is required")));
});

test("adjective conjugation class must match its part of speech",()=>{
 const entries=clone();
 entries[1].conjugationClass="godan";
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("na-adjective for na-adjectives")));
});

test("unverified third-party or model-assisted material cannot enter a content package",()=>{
 const entries=clone();
 entries[0].provenance={
  sourceType:"third-party",
  sourceName:"Unverified corpus",
  sourceUrl:"https://example.invalid/source",
  license:"CC BY-SA",
  licenseStatus:"pending_verification",
  attribution:"Required source attribution"
 };
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("licenseStatus must be verified")));
});

test("human review is recorded only as post-release follow-up and never required",()=>{
 const entries=clone();
 delete entries[0].humanReviewStatus;
 assert.equal(validateJapaneseEntries(entries).valid,true);
 entries[0].humanReviewStatus="pre-release-required";
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("not a pre-release gate")));
});

test("Japanese sense identifiers must be unique across the whole package",()=>{
 const entries=clone();
 entries[1].senses[0].id=entries[0].senses[0].id;
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("senses[0].id is duplicated")));
});

test("Japanese entry identifiers must be unique",()=>{
 const entries=clone();
 entries[1].id=entries[0].id;
 const result=validateJapaneseEntries(entries);
 assert.ok(result.errors.some(error=>error.includes("duplicates")));
});
