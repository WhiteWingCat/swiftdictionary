const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const migration=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215140000_u310_japanese_quiz_runtime.sql"),"utf8");

test("all three existing Quiz courses accept the registered Japanese target without activating the learning course",()=>{
  for(const name of ["start_my_quiz_impl","start_my_chinese_quiz_impl","start_my_malay_quiz_impl"])
    assert.ok(migration.includes("FUNCTION private."+name),name);
  assert.ok((migration.match(/Japanese Quiz translations are not enabled/g)||[]).length>=3);
  assert.match(migration,/p_translation_language not in \('en','zh','ja'\)/i);
  assert.equal((migration.match(/where l\.code='ja'\)/g)||[]).length,5);
  assert.doesNotMatch(migration,/l\.code='ja' and l\.is_active/i);
  assert.match(migration,/p_translation_language not in \('en','ms','zh','ja'\)/i);
  assert.match(migration,/p_translation_language not in \('en','zh','ms','ja'\)/i);
});

test("English Quiz uses existing English-to-Chinese source rows but excludes non-English answer questions",()=>{
  assert.match(migration,/q\.translation_language_code = 'zh'[\s\S]*?q\.answer_language_code=q\.learning_language_code[\s\S]*?quiz_question_translation_overlays/i);
});

test("Chinese and Malay Quiz use existing source-bank pairs while Japanese copy comes from the private overlay",()=>{
  assert.match(migration,/v_bank_translation:=case when v_translation='ja' then 'en' else v_translation end/i);
  assert.match(migration,/q\.translation_language_code=v_bank_translation[\s\S]*?quiz_question_translation_overlays/i);
  assert.match(migration,/v_bank_translation := case when v_requested_translation in \('ms','ja'\)[\s\S]*?then 'en'/i);
  assert.match(migration,/case when v_requested_translation='ja' then 'ja' else v_bank_translation end/i);
});

test("Quiz availability counts only questions with approved Japanese overlays",()=>{
  for(const name of ["get_my_quiz_availability_impl","get_my_chinese_quiz_availability_impl","get_my_malay_quiz_availability_impl"])
    assert.ok(migration.includes("FUNCTION private."+name),name);
  assert.ok((migration.match(/quiz_question_translation_overlays ja/g)||[]).length>=15);
});

test("Quiz session payload fails closed and replaces only translation copy",()=>{
  assert.match(migration,/Japanese Quiz translation is incomplete for this saved session/i);
  assert.match(migration,/then ja\.prompt_text else q\.prompt_translation_snapshot/i);
  assert.match(migration,/then ja\.explanation_text else q\.explanation_translation_snapshot/i);
  assert.match(migration,/ja_option\.value->>'text'/i);
  assert.match(migration,/ja_option\.value->>'id'=o\.value->>'id'/i);
});

test("Quiz answer language, option identity and review-only answer keys remain canonical",()=>{
  assert.match(migration,/q\.answer_language_code=q\.learning_language_code/i);
  assert.match(migration,/q\.answer_language_code='zh'/i);
  assert.match(migration,/case when p_include_review then/i);
  assert.match(migration,/'correct_option_id',q\.correct_option_id_snapshot/i);
  assert.match(migration,/'typed_expected_answer',typed_key\.expected_answer/i);
  assert.doesNotMatch(migration,/alter table private\.quiz_question_bank/i);
  assert.doesNotMatch(migration,/alter table private\.quiz_session_questions/i);
});
