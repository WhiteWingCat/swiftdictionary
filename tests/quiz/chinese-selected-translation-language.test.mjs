import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
const sql=fs.readFileSync(path.join(root,"supabase/migrations/20261209150000_swiftdictionary_u3_5_chinese_quiz_selected_translation_language.sql"),"utf8");

test("Chinese Quiz runtime filters by the learner's selected translation language",()=>{
  assert.match(sql,/q\.translation_language_code=v_translation/);
  assert.doesNotMatch(sql,/q\.translation_language_code\s*=\s*'en'/);
  assert.match(sql,/v_translation in \('en','ms'\)/);
  assert.doesNotMatch(sql,/v_translation is distinct from 'en'/);
});

test("Chinese Quiz accepts Malay as a selected translation without broadening other language inputs",()=>{
  assert.match(sql,/p_translation_language not in \('en','ms','zh'\)/);
  assert.match(sql,/coalesce\(p_translation_language,p\.translation_language\)/);
  assert.match(sql,/q\.translation_language_code=v_translation/);
});

test("English and Malay sessions both require a fresh Chinese-translation item",()=>{
  assert.match(sql,/v_translation not in \('en','ms'\) or v_xb>=1/);
  assert.match(sql,/v_translation not in \('en','ms'\) or v_xi>=1/);
  assert.match(sql,/v_translation not in \('en','ms'\) or v_xa>=1/);
  assert.match(sql,/v_translation_needed:=case when v_translation in \('en','ms'\) then 1 else 0 end/);
});

test("the additive runtime migration preserves authenticated-only execution",()=>{
  assert.match(sql,/revoke all on function private\.get_my_chinese_quiz_availability_impl\(\) from public,anon,authenticated/);
  assert.match(sql,/grant execute on function private\.get_my_chinese_quiz_availability_impl\(\) to authenticated/);
  assert.match(sql,/revoke all on function private\.start_my_chinese_quiz_impl\(text,text,text\) from public,anon,authenticated/);
  assert.match(sql,/grant execute on function private\.start_my_chinese_quiz_impl\(text,text,text\) to authenticated/);
});

test("the draft migration changes no bank rows, schema, or database state outside function replacement",()=>{
  assert.doesNotMatch(sql,/^(?:insert into|update private\.|delete from|alter table|drop table)\b/im);
  assert.match(sql,/\nbegin;/);
  assert.match(sql,/commit;\s*$/);
});

test("Chinese Quiz UI reads Malay prompts and option glosses from zh-ms bank rows",()=>{
  const runtime=fs.readFileSync(path.join(root,"quiz.js"),"utf8");
  assert.match(runtime,/id\?\.startsWith\("zh-ms-"\)/);
  assert.ok(runtime.includes('promptLearning:q.question_type==="chinese_translation"?"":(q.prompt_translation||"")'));
  assert.match(runtime,/translation:option\.learning_text/);
  assert.match(runtime,/learning:option\.translation_text/);
  assert.match(runtime,/if\(learningCode==="zh"&&id\?\.startsWith\("zh-ms-"\)\)/);
});

test("Malay question lookup falls back to the translated fields in zh-ms bank records",()=>{
  const runtime=fs.readFileSync(path.join(root,"quiz.js"),"utf8");
  const start=runtime.indexOf("function quizMalayQuestion(");
  const end=runtime.indexOf("function quizMalayOption(",start);
  assert.ok(start>=0&&end>start);
  const helper=runtime.slice(start,end).trim();
  const lookup=new Function("quizMalaySupport",helper+"; return quizMalayQuestion;")(()=>({zh:{}}));
  const knowledge=lookup({
    question_id:"zh-ms-b-example-knowledge",
    question_type:"knowledge",
    prompt_translation:"Pilih maksud yang betul.",
    explanation_translation:"Penjelasan dalam Bahasa Melayu.",
    options:[{id:"A",translation_text:"ibu"}]
  },"zh");
  assert.equal(knowledge.promptLearning,"Pilih maksud yang betul.");
  assert.equal(knowledge.explanationLearning,"Penjelasan dalam Bahasa Melayu.");
  assert.equal(knowledge.options.A.learning,"ibu");
  const translation=lookup({
    question_id:"zh-ms-b-example-translation",
    question_type:"chinese_translation",
    prompt_translation:"Pilih padanan bahasa Cina.",
    explanation_translation:"Pilih jawapan yang paling sesuai.",
    options:[{id:"A",learning_text:"kuda",translation_text:"马"}]
  },"zh");
  assert.equal(translation.promptLearning,"");
  assert.equal(translation.explanationLearning,"Pilih jawapan yang paling sesuai.");
  assert.equal(translation.options.A.translation,"kuda");
});
