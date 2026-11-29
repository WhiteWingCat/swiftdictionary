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
