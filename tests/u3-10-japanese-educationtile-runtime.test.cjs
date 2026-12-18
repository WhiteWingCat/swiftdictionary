const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const read=name=>fs.readFileSync(path.resolve(__dirname,"../supabase/migrations",name),"utf8");
const runtime=read("20261215120000_u310_japanese_educationtile_runtime.sql");
const selection=read("20261215130000_u310_japanese_educationtile_question_selection.sql");

test("EducationTile can store ja as a translation target while the learning course stays inactive",()=>{
  assert.match(runtime,/educationtile_sessions_translation_language_code_check[\s\S]*?'ja'::text/i);
  assert.match(runtime,/v_translation not in \('en','zh','ms','ja'\)/i);
  assert.match(runtime,/l\.code=v_translation and \(l\.is_active or l\.code='ja'\)/i);
  assert.match(runtime,/v_bank_translation:=case when v_translation='ja' then v_learning else v_translation end/i);
});

test("EducationTile start counts eligible source questions with approved Japanese overlays",()=>{
  assert.match(runtime,/educationtile_question_translation_overlays ja[\s\S]*?ja\.question_id=educationtile_question_bank\.question_id/i);
  assert.match(runtime,/ja\.question_revision=educationtile_question_bank\.revision/i);
  assert.match(runtime,/private\.is_educationtile_source_eligible\(educationtile_question_bank\.status,educationtile_question_bank\.review_status\)/i);
  assert.match(runtime,/private\.is_educationtile_source_eligible\(q\.status,q\.review_status\)/i);
  assert.match(runtime,/ja\.status='approved'/i);
  assert.match(runtime,/insert into private\.educationtile_sessions[\s\S]*?translation_language_code,content_version/i);
});

test("EducationTile presentation uses the existing learning-language bank and requires Japanese overlay coverage",()=>{
  assert.match(selection,/v_bank_translation:=case when v_session\.translation_language_code='ja'/i);
  assert.equal((selection.match(/q\.translation_language_code=v_bank_translation/g)||[]).length,2);
  assert.equal((selection.match(/educationtile_question_translation_overlays ja/g)||[]).length,2);
});

test("EducationTile active and presented payloads are translated server-side",()=>{
  assert.match(runtime,/create or replace function public\.get_my_active_educationtile_game\(\)[\s\S]*?apply_japanese_educationtile_translation/i);
  assert.match(runtime,/create or replace function public\.present_my_educationtile_question[\s\S]*?apply_japanese_educationtile_translation/i);
  assert.match(selection,/coalesce\(p_payload->>'translation_language_code',v_session_translation\)<>'ja'/i);
  for(const field of ["translation_prompt","translation_hint","translation_explanation","translation_text"])
    assert.ok(selection.includes(field),field);
});

test("EducationTile translated options retain original option IDs and answer text without exposing answer keys",()=>{
  assert.match(selection,/private\.is_educationtile_source_eligible\(q\.status,q\.review_status\)/i);
  assert.match(selection,/source_option\.value->>'id'/i);
  assert.match(selection,/source_option\.value->>'text'/i);
  assert.match(selection,/translated_option\.value->>'text'/i);
  for(const forbidden of ["correct_option_id","expected_boolean","accepted_answers"])
    assert.doesNotMatch(selection,new RegExp("\\b"+forbidden+"\\b","i"));
});

test("EducationTile source question bank and answer language are not modified",()=>{
  assert.doesNotMatch(runtime,/alter table private\.educationtile_question_bank/i);
  assert.doesNotMatch(selection,/alter table private\.educationtile_question_bank/i);
  assert.doesNotMatch(selection,/answer_language_code\s*:=\s*'ja'/i);
});
