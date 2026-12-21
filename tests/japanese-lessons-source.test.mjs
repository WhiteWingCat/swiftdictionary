import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {validateJapaneseLessons} from "../scripts/japanese/validate-japanese-lessons.mjs";

const pkg=JSON.parse(fs.readFileSync("content/languages/ja/lessons/source-content.json","utf8"));
const manifest=JSON.parse(fs.readFileSync("content/languages/ja/manifest.json","utf8"));
test("Japanese lesson package has valid source-only records",()=>{
 const result=validateJapaneseLessons(pkg,{minLessons:10});
 assert.equal(result.valid,true,JSON.stringify(result.errors,null,2));
 assert.equal(result.lessonsChecked,66);
 assert.equal(result.bandCounts.N5,10);
 assert.equal(result.bandCounts.N4,10);
 assert.equal(result.bandCounts.N3,16);
 assert.equal(result.bandCounts.N2,20);
 assert.equal(result.bandCounts.N1,10);
});
test("validator rejects an invalid practice answer index",()=>{
 const copy=structuredClone(pkg);
 copy.lessons[0].practices[0].answerIndex=99;
 assert.ok(validateJapaneseLessons(copy).errors.some(x=>x.includes("answerIndex")));
});
test("validator rejects embedded reviewer translations",()=>{
 const copy=structuredClone(pkg);
 copy.lessons[0].translation={en:"translation"};
 assert.ok(validateJapaneseLessons(copy).errors.some(x=>x.includes("must remain outside")));
});
test("validator rejects a non-kana reading",()=>{
 const copy=structuredClone(pkg);
 copy.lessons[0].examples[0].reading="ohayou";
 assert.ok(validateJapaneseLessons(copy).errors.some(x=>x.includes("must be kana")));
});

test("Japanese lesson manifest counts and activation state match source package",()=>{
 const bands=["N5","N4","N3","N2","N1"];
 const counts=Object.fromEntries(bands.map(b=>[b,pkg.lessons.filter(l=>l.jlpt.level===b).length]));
 assert.deepEqual(manifest.packages.lessons.lessonCounts,counts);
 assert.equal(manifest.packages.lessons.totalLessons,pkg.lessons.length);
 assert.equal(manifest.packages.lessons.contentVersion,pkg.contentVersion);
 assert.equal(manifest.packages.lessons.runtimeEnabled,false);
});
