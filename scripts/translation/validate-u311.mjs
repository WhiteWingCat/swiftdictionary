#!/usr/bin/env node
import fs from "node:fs";
import assert from "node:assert/strict";

const migration = fs.readFileSync("supabase/migrations/20261218100000_u311_multilingual_translation_bus.sql","utf8");
const worker = fs.readFileSync("supabase/functions/translation-worker/index.ts","utf8");
const docs = fs.readFileSync("docs/U3.11-MULTILINGUAL-TRANSLATION-BUS.md","utf8");
const adapter = fs.readFileSync("scripts/translation/enqueue-content.mjs","utf8");
const openBodies = (migration.match(/as \\$function\\$/g) || []).length;
const closeBodies = (migration.match(/\\$function\\$;/g) || []).length;
assert.equal(openBodies,closeBodies,"SQL function bodies must be dollar-quote balanced");
assert.match(migration,/returns setof jsonb language sql/,"claim wrapper must return PostgREST-safe JSON");
assert.match(adapter,/SUPABASE_SERVICE_ROLE_KEY/,"source adapter must use server-side service credentials");
assert.match(adapter,/u311_enqueue_translation_jobs/,"source adapter must call the restricted enqueue RPC");

for (const [name, pattern] of [
 ["language config starts disabled",/enabled boolean not null default false/],
 ["source and target cannot match",/check \(source_language<>target_language\)/],
 ["job idempotency key",/unique\(content_type,source_id,source_revision,source_hash,target_language,schema_version,prompt_version\)/],
 ["bounded attempts",/max_attempts integer not null default 5/],
 ["private queue RLS",/alter table private\.translation_jobs enable row level security/],
 ["private catalogue RLS",/alter table private\.translation_catalogue enable row level security/],
 ["approved Quiz source trigger",/u311_enqueue_quiz_translation_source/],
 ["EducationTile source trigger",/u311_enqueue_educationtile_translation_source/],
 ["service-role-only enqueue wrapper",/grant execute on function public\\.u311_enqueue_translation_jobs\\(text,text,text,text,jsonb,text,text\\) to service_role/],\n ["service-role-only claim wrapper",/grant execute on function public\.u311_claim_translation_jobs\(text,integer\) to service_role/],
 ["service-role-only publication wrapper",/grant execute on function public\.u311_publish_translation_job\(bigint,text,jsonb,text,text\) to service_role/]
]) assert.match(migration,pattern,name);

assert.match(worker,/TRANSLATION_WORKER_ENABLED/,"worker must be disabled unless explicitly enabled");
assert.match(worker,/TRANSLATION_PROVIDER_API_KEY/,"provider key must be server-side");
assert.match(worker,/TRANSLATION_PROVIDER_BASE_URL/,"provider endpoint must be configurable");
assert.match(worker,/TRANSLATION_PROVIDER_MODEL/,"provider model must be configurable");
assert.match(worker,/AbortSignal\.timeout/,"provider calls must time out");
assert.match(worker,/structuralErrors/,"worker must validate translation structure");
assert.match(worker,/correct_option_id/,"answer metadata must be immutable");
assert.match(worker,/u311_claim_translation_jobs/,"worker must use restricted claim wrapper");
assert.match(worker,/u311_publish_translation_job/,"worker must use restricted publication wrapper");
assert.match(worker,/u311_fail_translation_job/,"worker must retry failed jobs");
assert.match(docs,/silent developer update/,"update must remain silent");
assert.match(docs,/No remote migration/,"remote deployment must remain gated");
assert.match(docs,/Dictionary asset export/,"unfinished dictionary integration must remain disclosed");
console.log("U3.11 translation infrastructure static checks passed.");
