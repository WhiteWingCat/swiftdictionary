import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const sql=fs.readFileSync("supabase/migrations/20261203045251_u33_educationtile_exposure_first_rotation.sql","utf8");

test("EducationTile never presents the same question revision twice in one session",()=>{
 assert.match(sql,/not exists\(select 1 from private\.educationtile_question_uses u[\s\S]*?where u\.session_id=p_session_id and u\.question_id=q\.question_id and u\.question_revision=q\.revision\)/);
 assert.match(sql,/insert into private\.educationtile_question_uses\(session_id,user_id,question_id,question_revision,tile_position\)/);
});

test("EducationTile rotates toward the least-served approved question across sessions",()=>{
 assert.match(sql,/left join private\.educationtile_question_exposure e/);
 assert.match(sql,/order by coalesce\(e\.served_count,0\)/);
 assert.match(sql,/e\.last_served_at nulls first/);
 assert.match(sql,/on conflict\(user_id,question_id,question_revision\) do update[\s\S]*?served_count=private\.educationtile_question_exposure\.served_count\+1/);
});

test("The existing original/reuse preference is only a tie-breaker after exposure count",()=>{
 const exposureOrder=sql.indexOf("order by coalesce(e.served_count,0)");
 const sourcePreference=sql.indexOf("case when v_preferred_source='educationtile_original'");
 assert.ok(exposureOrder>=0&&sourcePreference>exposureOrder);
 assert.match(sql,/v_preferred_source:=case when pg_catalog\.random\(\)<0\.8 then 'educationtile_original' else 'reused' end/);
});


test("The U3.3 production foundation allowance trigger declares each PL/pgSQL variable once",()=>{
 const sql=fs.readFileSync("supabase/migrations/20261204050443_u33_educationtile_games_production_foundation.sql","utf8");
 const start=sql.indexOf("CREATE OR REPLACE FUNCTION public.enforce_learning_daily_limit()");
 const end=sql.indexOf("$function$;",start);
 assert.ok(start>=0&&end>start);
 const fn=sql.slice(start,end);
 assert.equal((fn.match(/^\s*v_bucket text;\s*$/gm)||[]).length,1);
});
