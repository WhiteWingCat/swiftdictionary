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


test("Daily Topic and Application assignment selection is completion-driven, not calendar-driven",()=>{
  const chooser=source.slice(source.indexOf("function chooseContent"),source.indexOf("function resolveSessionContent"));
  assert.match(chooser,/const available = pool\.filter\(item => !completedIds\.has\(item\.id\)\)/);
  assert.match(chooser,/available\[\(slot \+ accountOffset\) % available\.length\]/);
  assert.doesNotMatch(chooser,/baseIndex \+ slot/);
  assert.match(source,/snapshot\.content\[type\] = chooseContent\(type,0\)/);
});

test("Unfinished Topic, Application and Revision sessions survive local midnight while Discovery remains date-bound",()=>{
  const block=source.slice(source.indexOf("const activeSessions = []"),source.indexOf("const timezoneChangePending"));
  assert.match(block,/const expiresAtReset = session\.activity_type === "daily_discovery"/);
  assert.match(block,/if \(!Number\.isFinite\(startedAt\) \|\| \(expiresAtReset &&/);
  assert.match(block,/activeSessions\.push\(session\)/);
});

test("Daily Revision assignment IDs do not rotate merely because the calendar date changes",()=>{
  const chooser=source.slice(source.indexOf("function chooseContent"),source.indexOf("function resolveSessionContent"));
  assert.match(chooser,/const id = \["revision",candidate\.topicId,source\.id\]\.join\(":"\)/);
  assert.doesNotMatch(chooser,/\["revision",candidate\.topicId,source\.id,day/);
});


test("Premium daily Topic, Application and Revision activities unlock sequentially instead of replacing unfinished slots",()=>{
  assert.match(source,/const newSlots = Math\.max\(0,Math\.min\(1,remaining-activeRows\.length-completedTodayCount\)\)/);
  assert.match(source,/for\(let slot=0;added<newSlots && slot<1;slot\+\+\)/);
  assert.match(source,/one outstanding assignment is shown at a time/);
});
