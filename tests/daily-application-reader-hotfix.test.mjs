import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source=fs.readFileSync("daily-learning.js","utf8");

test("Daily Application session recovery never silently discards valid active-course content",()=>{
  assert.match(source,/if\(fallback && fallback\.id===session\.content_id\) return fallback/);
  assert.match(source,/activityType==="daily_application"[\s\S]{0,500}sameTopic=pool\.find\(candidate=>candidate\.topicId===session\.topic_id/);
  assert.match(source,/Array\.isArray\(candidate\.questions\) && candidate\.questions\.length>0/);
});

test("Daily Application start validates resolved questions before opening the reader",()=>{
  assert.match(source,/if\(!content \|\| \(activityType==="daily_application" && \(!Array\.isArray\(content\.questions\) \|\| content\.questions\.length===0\)\)\)/);
  assert.match(source,/temporarily unavailable\. Please refresh Daily Learning and try again/);
});

test("reader rejects null or questionless quiz content before applying the page scroll lock",()=>{
  const guard=source.indexOf("if(!content || !session || !activityMeta[activityType])");
  const scrollLock=source.indexOf('document.body.style.overflow = "hidden";',guard);
  assert.ok(guard>=0 && scrollLock>guard);
  assert.match(source,/activityType==="daily_application" \|\| activityType==="daily_revision"[\s\S]{0,160}Array\.isArray\(content\.questions\)/);
});

test("failed activity opening restores page scrolling and removes stale reader state",()=>{
  const catchStart=source.indexOf("} catch (error) {",source.indexOf("async function startDailyActivity"));
  const finallyStart=source.indexOf("} finally {",catchStart);
  const catchBody=source.slice(catchStart,finallyStart);
  assert.match(catchBody,/document\.body\.style\.overflow=""/);
  assert.match(catchBody,/reader\.hidden=true/);
  assert.match(catchBody,/readerState=null/);
});

test("starting an activity after a course switch abandons only the stale-language unfinished session and retries",()=>{
  assert.match(source,/session\.status === "in_progress"[\s\S]{0,220}session\.language_code !== snapshot\.learningLanguage/);
  const mismatch=source.indexOf("session.language_code !== snapshot.learningLanguage");
  const abandon=source.indexOf('rpc("abandon_daily_activity_session"',mismatch);
  const retry=source.indexOf('rpc("start_daily_activity_session",sessionArgs)',abandon);
  assert.ok(mismatch>=0 && abandon>mismatch && retry>abandon);
  assert.match(source,/p_session_id:session\.id/);
  assert.match(source,/session\.language_code !== snapshot\.learningLanguage[\s\S]{0,180}does not match your selected learning course/);
});


test("Daily Topic and Application assignments rotate by local day and exclude only today's completions",()=>{
  const chooser=source.slice(source.indexOf("function chooseContent"),source.indexOf("function resolveSessionContent"));
  assert.match(chooser,/snapshot\.completedToday/);
  assert.match(chooser,/row\.activity_type === activityType && row\.status === "completed"/);
  assert.match(chooser,/const selectionPool = available\.length \? available : pool/);
  assert.match(chooser,/selectionPool\[\(baseIndex \+ slot \+ accountOffset\) % selectionPool\.length\]/);
  assert.doesNotMatch(chooser,/snapshot\.dailyResults[\s\S]{0,160}completedIds/);
  assert.match(source,/snapshot\.content\[type\] = chooseContent\(type,0\)/);
});

test("Unfinished Topic, Application and Revision sessions survive local midnight while Discovery remains date-bound",()=>{
  const block=source.slice(source.indexOf("const activeSessions = []"),source.indexOf("const timezoneChangePending"));
  assert.match(block,/const expiresAtReset = session\.activity_type === "daily_discovery"/);
  assert.match(block,/if \(!Number\.isFinite\(startedAt\) \|\| \(expiresAtReset &&/);
  assert.match(block,/activeSessions\.push\(session\)/);
});

test("Daily Revision IDs satisfy the approved catalogue contract and use only approved topic/source pairs",()=>{
  const candidates=source.slice(source.indexOf("function revisionCandidates"),source.indexOf("function accountContentOffset"));
  const chooser=source.slice(source.indexOf("function chooseContent"),source.indexOf("function resolveSessionContent"));
  assert.match(candidates,/const topics = \[\.\.\.new Set\(applicationPool\.map\(item => item\.topicId\)\.filter\(Boolean\)\)\]/);
  assert.match(chooser,/if \(!topicPool\.length\) return null/);
  assert.match(chooser,/\["revision",candidate\.topicId,source\.id,day,String\(slot \+ 1\)\]\.join\(":"\)/);
  const validator=fs.readFileSync("supabase/migrations/20261114082311_swiftdictionary_update_2_3_0_learning_content_catalog.sql","utf8");
  assert.ok(validator.includes("^revision:([a-z0-9-]+):([a-z0-9-]+):([0-9]{4}-[0-9]{2}-[0-9]{2}):([1-9][0-9]*)$"),
    "revision content IDs must match the server-approved date-and-slot format");
});


test("Premium daily Topic, Application and Revision activities unlock sequentially instead of replacing unfinished slots",()=>{
  assert.ok(source.includes("const newSlots = remaining > 0 && activeRows.length === 0 ? 1 : 0"));
  assert.match(source,/for\(let slot=0;added<newSlots && slot<1;slot\+\+\)/);
  assert.match(source,/one outstanding assignment is shown at a time/);
});


test("Daily session start only reuses a completed content ID within the same local date",()=>{
  const migration=fs.readFileSync("supabase/migrations/20270101090000_u40_daily_activity_reset_and_revision_start_fix.sql","utf8");
  assert.match(migration,/v_local_date := \(pg_catalog\.now\(\) at time zone v_timezone\)::date/);
  assert.match(migration,/and local_date = v_local_date/);
  const dateAssignment=migration.indexOf("v_local_date := (pg_catalog.now() at time zone v_timezone)::date");
  const completedLookup=migration.indexOf("status = 'completed'",dateAssignment);
  assert.ok(dateAssignment>=0 && completedLookup>dateAssignment);
});
