import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";

const dir="content/educationtile/phase5";
const langs=["en","ms","zh"];
const packs=Object.fromEntries(langs.map(lang=>[lang,JSON.parse(fs.readFileSync(dir+"/zh-"+lang+".draft.json","utf8"))]));
test("Phase 5 adds 60 draft questions to each Chinese EducationTile pair",()=>{
 for(const lang of langs){assert.equal(packs[lang].questions.length,60);assert.equal(packs[lang].status,"draft");}
});
test("Cross-language supplements preserve the 80/20 source mix and balanced progression",()=>{
 for(const lang of ["en","ms"]){
  const q=packs[lang].questions;
  assert.equal(q.filter(x=>x.source_kind==="educationtile_original").length,48);
  assert.equal(q.filter(x=>x.source_kind==="quiz_reuse").length,12);
  for(const type of ["Q","T","L","B"])assert.equal(q.filter(x=>x.question_type===type).length,{Q:24,T:12,L:12,B:12}[type]);
  for(const difficulty of ["beginner","intermediate","advanced"])assert.equal(q.filter(x=>x.difficulty===difficulty).length,20);
 }
});
test("Chinese same-language pack is native and has no fabricated translation fields",()=>{
 const q=packs.zh.questions;
 assert.equal(q.length,60);
 assert.equal(q.filter(x=>x.source_kind==="educationtile_original").length,60);
 assert.equal(q.every(x=>x.adapted_from?.pair==="zh→en"),true);
 assert.equal(q.every(x=>x.prompt_translation==null&&x.explanation_translation==null),true);
 assert.equal(q.every(x=>(x.options||[]).every(o=>o.translation_text==null)),true);
 for(const type of ["Q","T","L","B"])assert.equal(q.filter(x=>x.question_type===type).length,15);
 for(const difficulty of ["beginner","intermediate","advanced"])assert.equal(q.filter(x=>x.difficulty===difficulty).length,20);
});
test("Quiz reuse identities are distinct between zh-en and zh-ms",()=>{
 const ids=lang=>new Set(packs[lang].questions.filter(q=>q.source_kind==="quiz_reuse").map(q=>q.source_question_id));
 for(const id of ids("en"))assert.equal(ids("ms").has(id),false,id+" is reused in both pairs");
});
test("all three Phase 5 packs pass their focused validator",()=>{
 for(const lang of langs)execFileSync(process.execPath,["scripts/educationtile/validate-phase5-expansion.mjs",dir+"/zh-"+lang+".draft.json"],{stdio:"pipe"});
});
test("Phase 5 inventory report links same-language adaptations and computes 300-question target",()=>{
 const output=JSON.parse(execFileSync(process.execPath,["scripts/educationtile/report-phase5-expansion.mjs"],{encoding:"utf8"}));
 assert.equal(output.planned_questions_per_pair_after_additive_import,300);
 assert.equal(output.same_language_adaptations_linked_to_originals,60);
 assert.deepEqual(output.shared_reused_source_ids,[]);
 assert.deepEqual(output.base_pack_reused_source_overlap,{"zh-en":[],"zh-ms":[]});
 assert.deepEqual(output.base_pack_prompt_overlap,{"zh-en":[],"zh-ms":[],"zh-zh":[]});
 assert.deepEqual(output.base_pack_question_id_overlap,{"zh-en":[],"zh-ms":[],"zh-zh":[]});
});
