import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
function readAssigned(file,variable){
 const source=fs.readFileSync(path.join(root,file),"utf8");
 const marker="window."+variable+" = ";
 const start=source.indexOf(marker);
 const from=start+marker.length;
 return JSON.parse(source.slice(from,source.lastIndexOf(";")).trim());
}
const lessons=readAssigned("tmp/chinese-lessons-phase3.js","SWIFT_CHINESE_LESSONS");
const support=readAssigned("data/languages/malay-learning-support-translations.js","SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS");
const runtimeSource=fs.readFileSync(path.join(root,"data/languages/malay-learning-support-lessons.js"),"utf8");
const marker="current.lessons = ";
const from=runtimeSource.indexOf(marker)+marker.length;
const end=runtimeSource.indexOf(";\n  window.SWIFT_MALAY",from);
const runtime=JSON.parse(runtimeSource.slice(from,end));

test("all 72 Chinese lessons have Malay practice support",()=>{
  const ids=Object.values(lessons).flat().map(x=>x.id);
  assert.equal(ids.length,72);
  assert.equal(Object.keys(support.lessons.zh).length,72);
  assert.equal(Object.keys(runtime.zh).length,72);
  for(const id of ids)assert.ok(support.lessons.zh[id]);
});

test("every Chinese lesson practice prompt and option has Malay text in the source and runtime slice",()=>{
  for(const lesson of Object.values(lessons).flat()){
    const source=lesson.practices||[];
    const items=support.lessons.zh[lesson.id];
    const runtimeItems=runtime.zh[lesson.id];
    assert.equal(items.length,source.length,lesson.id);
    assert.equal(runtimeItems.length,source.length,lesson.id);
    for(let i=0;i<source.length;i++){
      assert.ok(items[i].q.trim());
      assert.equal(items[i].options.length,source[i].options.length);
      assert.ok(items[i].options.every(x=>typeof x==="string"&&x.trim()));
      assert.deepEqual(runtimeItems[i],items[i]);
    }
  }
});
