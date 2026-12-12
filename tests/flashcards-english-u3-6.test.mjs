import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("U3.6 English phrase pack is complete, distinct and remains draft-only",()=>{
 const pack=JSON.parse(fs.readFileSync("content/flashcards/english-phrases-u3-6.draft.json","utf8"));
 assert.equal(pack.status,"draft");
 assert.equal(pack.review_status,"pending");
 assert.equal(pack.phrases.length,36);
 assert.equal(pack.dictionary_cross_branch_audit.unique_headwords,954);
 assert.equal(pack.dictionary_cross_branch_audit.phrase_collisions,0);
 assert.equal(new Set(pack.phrases.map(x=>x.id)).size,36);
 assert.equal(new Set(pack.phrases.map(x=>x.word.normalize("NFKC").toLowerCase())).size,36);
 for(const phrase of pack.phrases){
  for(const field of ["definition_en","definition_zh","definition_ms","example_en","example_zh","example_ms"])assert.ok(phrase[field]?.trim(),phrase.word+" missing "+field);
  assert.doesNotMatch(phrase.definition_ms,/[\u3400-\u9fff\uf900-\ufaff]/u,phrase.word+" Malay definition must not contain Chinese characters");
  assert.doesNotMatch(phrase.example_ms,/[\u3400-\u9fff\uf900-\ufaff]/u,phrase.word+" Malay example must not contain Chinese characters");
  assert.match(phrase.definition_zh,/[\u3400-\u9fff]/u,phrase.word+" Chinese definition must contain Chinese text");
  assert.match(phrase.example_zh,/[\u3400-\u9fff]/u,phrase.word+" Chinese example must contain Chinese text");
  assert.equal(phrase.review.status,"pending");
  assert.equal(phrase.malay_sentence_recall.eligible,false);
  assert.equal(phrase.malay_sentence_recall.example_status,"pending_human_review");
 }
});

test("U3.6 phrase drafts do not duplicate the existing curated phrase bank",()=>{
 const runtime=fs.readFileSync("flashcards.js","utf8");
 const start=runtime.indexOf("const curatedEnglishPhrases = [");
 const end=runtime.indexOf("\\n  ];",start);
 const existing=new Set([...runtime.slice(start,end).matchAll(/word:\\s*"([^"]+)"/g)].map(match=>match[1].normalize("NFKC").trim().toLowerCase()));
 const pack=JSON.parse(fs.readFileSync("content/flashcards/english-phrases-u3-6.draft.json","utf8"));
 for(const phrase of pack.phrases)assert.equal(existing.has(phrase.word.normalize("NFKC").trim().toLowerCase()),false,phrase.word+" duplicates the curated bank");
});

test("U3.6 phrase drafts are not inserted into the live Flashcards runtime",()=>{
 const runtime=fs.readFileSync("flashcards.js","utf8");
 const pack=JSON.parse(fs.readFileSync("content/flashcards/english-phrases-u3-6.draft.json","utf8"));
 for(const phrase of pack.phrases)assert.equal(runtime.includes('word:"'+phrase.word+'"'),false,phrase.word+" must remain draft-only");
});
