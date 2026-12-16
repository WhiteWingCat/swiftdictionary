const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");

const migrations=[
  "20261215100000_u310_japanese_private_translation_overlays.sql",
  "20261215110000_u310_japanese_translation_target_flashcards.sql",
  "20261215120000_u310_japanese_educationtile_runtime.sql",
  "20261215130000_u310_japanese_educationtile_question_selection.sql",
  "20261215140000_u310_japanese_quiz_runtime.sql",
  "20261215150000_u310_japanese_educationtile_readiness.sql",
  "20261215180000_u310_japanese_translation_revision_snapshots.sql"
];

test("all U3.10 structural migration functions terminate their CREATE FUNCTION statements",()=>{
  for(const filename of migrations){
    const source=fs.readFileSync(path.resolve(__dirname,"../supabase/migrations",filename),"utf8");
    assert.doesNotMatch(source,/^\$function\$$/m,filename+" has an unterminated CREATE FUNCTION statement");
    const open=(source.match(/\$function\$/g)||[]).length;
    const closed=(source.match(/\$function\$;/g)||[]).length;
    assert.equal(open,closed*2,filename+" function dollar quotes must be paired and terminated");
  }
});
