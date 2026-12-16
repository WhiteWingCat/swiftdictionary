const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const migration=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215150000_u310_japanese_educationtile_readiness.sql"),"utf8");

test("EducationTile overview recognises the registered Japanese translation target while the learning course remains inactive",()=>{
  assert.match(migration,/v_translation='ja' and exists\([\s\S]*?l\.code='ja'/i);
  assert.doesNotMatch(migration,/l\.code='ja' and l\.is_active/i);
  assert.match(migration,/when v_translation='ja' and exists\([\s\S]*?then v_learning when v_translation='ja' then null else v_translation end/i);
});

test("EducationTile readiness counts approved or guarded Staging-preview source questions only when approved Japanese overlays exist",()=>{
  assert.match(migration,/v_bank_translation:=case when v_translation='ja'[\s\S]*?then v_learning/i);
  assert.equal((migration.match(/educationtile_question_translation_overlays ja/g)||[]).length,5);
  assert.match(migration,/ja\.question_id=educationtile_question_bank\.question_id/i);
  assert.match(migration,/ja\.question_revision=educationtile_question_bank\.revision/i);
  assert.match(migration,/private\.is_educationtile_source_eligible\(educationtile_question_bank\.status,educationtile_question_bank\.review_status\)/i);
  assert.match(migration,/private\.is_educationtile_source_eligible\(q\.status,q\.review_status\)/i);
  assert.match(migration,/ja\.status='approved'/i);
});

test("beginner, intermediate and advanced readiness all use the same Japanese overlay filter",()=>{
  assert.equal((migration.match(/q\.translation_language_code=v_bank_translation/g)||[]).length,4);
  assert.equal((migration.match(/ja\.question_id=q\.question_id/g)||[]).length,4);
});

test("EducationTile readiness does not alter source questions or game allowance",()=>{
  assert.doesNotMatch(migration,/alter table private\.educationtile_question_bank/i);
  assert.doesNotMatch(migration,/update private\.educationtile_sessions/i);
  assert.doesNotMatch(migration,/current_learning_allowance_usage/i);
});
