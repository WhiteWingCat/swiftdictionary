const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

const migration=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations/20261215100000_u310_japanese_private_translation_overlays.sql"),"utf8");

test("Japanese Quiz and EducationTile overlays are separate from canonical question rows",()=>{
  assert.match(migration,/create table if not exists private\.quiz_question_translation_overlays/i);
  assert.match(migration,/create table if not exists private\.educationtile_question_translation_overlays/i);
  assert.match(migration,/references private\.quiz_question_bank\(question_id,revision\) on delete restrict/i);
  assert.match(migration,/references private\.educationtile_question_bank\(question_id,revision\) on delete restrict/i);
  assert.doesNotMatch(migration,/alter table private\.(quiz_question_bank|educationtile_question_bank)\s+(add|drop|alter)/i);
});

test("Japanese is the only target in these overlays and is not a learning or answer language",()=>{
  assert.equal((migration.match(/target_language_code text not null default 'ja' check \(target_language_code = 'ja'\)/g)||[]).length,2);
  for(const forbidden of ["learning_language_code","answer_language_code","correct_option_id","expected_boolean","accepted_answers","correct_answer"])
    assert.doesNotMatch(migration,new RegExp("\\b"+forbidden+"\\b","i"));
});

test("multiple-choice overlays preserve the exact canonical option IDs",()=>{
  assert.match(migration,/v_overlay_ids is distinct from v_source_ids/i);
  assert.match(migration,/jsonb_array_length\(new\.option_translations\)<>4/i);
  assert.match(migration,/Only multiple-choice EducationTile translations may contain option translations/i);
  assert.match(migration,/Typed Quiz translations must not add option choices/i);
});

test("Japanese translations carry automated QA provenance without claiming human review",()=>{
  assert.equal((migration.match(/translation_method text not null default 'ai_generated'/g)||[]).length,2);
  assert.equal((migration.match(/automated_qa_status text not null default 'pending'/g)||[]).length,2);
  assert.equal((migration.match(/status<>'approved' or automated_qa_status='passed'/g)||[]).length,2);
  assert.equal((migration.match(/new\.automated_qa_status is distinct from old\.automated_qa_status/g)||[]).length,2);
});

test("only approved sources or schema-guarded Staging preview sources can receive Japanese translations",()=>{
  assert.match(migration,/private\.is_educationtile_source_eligible\(v_source\.status,v_source\.review_status\)/i);
  assert.match(migration,/p_status='preview' and p_review_status='pending'/i);
  assert.match(migration,/pg_get_constraintdef\(c\.oid\) ilike '%preview%'/i);
  assert.match(migration,/where status='approved'/i);
  assert.match(migration,/where status='approved'/i);
});

test("approved translation revisions are immutable and approved rows cannot be deleted",()=>{
  assert.match(migration,/Approved Japanese Quiz translations are immutable/i);
  assert.match(migration,/Approved Japanese EducationTile translations are immutable/i);
  assert.match(migration,/reject_japanese_translation_overlay_delete/i);
  assert.match(migration,/if old\.status='approved' then/i);
});

test("overlay tables have RLS enabled and no direct table privileges",()=>{
  assert.match(migration,/alter table private\.quiz_question_translation_overlays enable row level security/i);
  assert.match(migration,/alter table private\.educationtile_question_translation_overlays enable row level security/i);
  assert.match(migration,/revoke all on table private\.quiz_question_translation_overlays from public,anon,authenticated/i);
  assert.match(migration,/revoke all on table private\.educationtile_question_translation_overlays from public,anon,authenticated/i);
});

test("private lookup helpers return translated copy only and require authentication",()=>{
  assert.match(migration,/get_japanese_quiz_translation\(\s*p_question_id text,p_question_revision integer\s*\)/i);
  assert.match(migration,/get_japanese_educationtile_translation\(\s*p_question_id text,p_question_revision integer\s*\)/i);
  assert.equal((migration.match(/if auth\.uid\(\) is null then/g)||[]).length,2);
  assert.match(migration,/'option_translations',v_row\.option_translations/i);
  assert.doesNotMatch(migration,/grant execute on function private\.get_japanese_(quiz|educationtile)_translation/i);
});
