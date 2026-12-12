import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const tranches=[1,2];

for(const tranche of tranches){
  test("U3.7 Daily Learning tranche "+tranche+" migration is additive, atomic and rollback-safe",()=>{
    const suffix=String(tranche).padStart(2,"0");
    const migrationPath="supabase/migrations/202612121"+(tranche===1?"00000":"10000")+"_u37_malay_daily_learning_tranche_"+suffix+".sql";
    const rollbackPath="supabase/rollback/20261212_u37_malay_daily_learning_tranche_"+suffix+".sql";
    const contentPath="data/malay-daily-learning-u3-7-tranche-"+suffix+".js";
    const sql=fs.readFileSync(migrationPath,"utf8");
    const rollback=fs.readFileSync(rollbackPath,"utf8");
    const content=fs.readFileSync(contentPath,"utf8");
    assert.match(sql,/^begin;/);
    assert.match(sql,/commit;\s*$/);
    assert.match(sql,/on conflict do nothing/i);
    assert.match(sql,/raise exception/i);
    assert.doesNotMatch(sql,/\b(delete from|truncate|update)\b/i);
    const insert=sql.split(/on conflict do nothing/i)[0];
    const rows=[...insert.matchAll(/\('(daily_topic|daily_application)',\s*'([^']+)',\s*'([^']+)',\s*'(beginner|intermediate|advanced)',\s*'ms',\s*true\)/g)].map(m=>({type:m[1],id:m[2]}));
    assert.equal(rows.length,60);
    assert.equal(rows.filter(x=>x.type==="daily_topic").length,30);
    assert.equal(rows.filter(x=>x.type==="daily_application").length,30);
    assert.equal(new Set(rows.map(x=>x.id)).size,60);
    for(const row of rows)assert.ok(content.includes(row.id),"content missing "+row.id);

    assert.match(rollback,/begin;/);
    assert.match(rollback,/commit;\s*$/);
    assert.match(rollback,/set is_active = false/i);
    assert.match(rollback,/v_total <> 60 or v_active <> 0/i);
    assert.doesNotMatch(rollback,/\b(delete from|truncate)\b/i);
    const update=rollback.slice(0,rollback.indexOf("do $rollback_check$"));
    const rollbackRows=[...update.matchAll(/\('(daily_topic|daily_application)',\s*'([^']+)'\)/g)].map(m=>({type:m[1],id:m[2]}));
    assert.deepEqual(rollbackRows,rows);
  });
}
