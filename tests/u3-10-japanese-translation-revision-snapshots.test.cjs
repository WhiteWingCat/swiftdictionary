const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const migration=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215180000_u310_japanese_translation_revision_snapshots.sql"),"utf8");

test("Quiz session questions pin the approved Japanese translation revision at insertion",()=>{
  assert.match(migration,/add column if not exists translation_revision_snapshot integer/i);
  assert.match(migration,/before insert on private\.quiz_session_questions/i);
  assert.match(migration,/select max\(t\.translation_revision\) into new\.translation_revision_snapshot/i);
  assert.match(migration,/t\.question_id=new\.question_id and t\.question_revision=new\.question_revision/i);
  assert.match(migration,/t\.status='approved'/i);
});

test("Quiz session payload resolves the exact pinned revision, including retired history",()=>{
  assert.match(migration,/ja\.translation_revision=sq\.translation_revision_snapshot/i);
  assert.match(migration,/ja\.translation_revision=q\.translation_revision_snapshot/i);
  assert.match(migration,/private\.is_educationtile_source_eligible\(q\.status,q\.review_status\)/i);
  assert.match(migration,/ja\.status in \('approved','retired'\)/i);
});

test("EducationTile pins the selected translation revision on each presented tile",()=>{
  assert.match(migration,/add column if not exists current_translation_revision integer/i);
  assert.ok(migration.includes('educationtile_tiles_check'));
  assert.ok(migration.includes('current_translation_revision is null'));
  assert.match(migration,/current_translation_revision=case when v_session\.translation_language_code='ja'/i);
  assert.match(migration,/current_question_id,t\.current_question_revision,t\.current_translation_revision/i);
  assert.match(migration,/current_question_id=null,current_question_revision=null,current_translation_revision=null/i);
});

test("EducationTile revision lookup supports retired versions for existing sessions",()=>{
  assert.match(migration,/get_japanese_educationtile_translation_revision/i);
  assert.match(migration,/translation_revision=p_translation_revision/i);
  assert.match(migration,/status in \('approved','retired'\)/i);
});

test("Revision snapshots do not add or mutate canonical answer-key fields",()=>{
  assert.doesNotMatch(migration,/add column[^;]*(correct_option_id|expected_boolean|accepted_answers)/i);
  assert.doesNotMatch(migration,/set (correct_option_id|expected_boolean|accepted_answers)/i);
  assert.doesNotMatch(migration,/learning_language_code\s*=\s*'ja'/i);
});
