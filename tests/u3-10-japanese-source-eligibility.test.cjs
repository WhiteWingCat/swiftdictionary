const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

const migrationDir=path.resolve(__dirname,"../supabase/migrations");
const read=name=>fs.readFileSync(path.join(migrationDir,name),"utf8");

test("EducationTile preview/pending eligibility is gated by the Staging-only schema constraint",()=>{
  const overlay=read("20261215100000_u310_japanese_private_translation_overlays.sql");
  assert.match(overlay,/p_status='approved' and p_review_status='approved'/);
  assert.match(overlay,/p_status='preview' and p_review_status='pending'/);
  assert.match(overlay,/pg_get_constraintdef\(c\.oid\) ilike '%status%'/);
  assert.match(overlay,/pg_get_constraintdef\(c\.oid\) ilike '%preview%'/);
  assert.match(overlay,/revoke all on function private\.is_educationtile_source_eligible\(text,text\) from public, anon, authenticated/i);
  for(const name of [
    "20261215120000_u310_japanese_educationtile_runtime.sql",
    "20261215130000_u310_japanese_educationtile_question_selection.sql",
    "20261215150000_u310_japanese_educationtile_readiness.sql",
    "20261215180000_u310_japanese_translation_revision_snapshots.sql"
  ]) assert.match(read(name),/private\.is_educationtile_source_eligible\(/,name);
});

test("Quiz overlay batches skip exact source revisions that are not approved in the target environment",()=>{
  const files=fs.readdirSync(migrationDir).filter(name=>/^\d{14}_u310_japanese_quiz_translation_batch_\d+\.sql$/.test(name)).sort();
  assert.equal(files.length,9);
  for(const name of files){
    const source=read(name);
    assert.match(source,/from \(values/i,name);
    assert.match(source,/where exists \([\s\S]*?from private\.quiz_question_bank q[\s\S]*?q\.question_id=batch\.question_id[\s\S]*?q\.revision=batch\.question_revision[\s\S]*?q\.status='approved'/i,name);
  }
});
