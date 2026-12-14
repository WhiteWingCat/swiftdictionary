const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");

const html=fs.readFileSync("index.html","utf8");
const start=html.indexOf("let dictionarySearchComposing = false;");
const end=html.indexOf("categoryButtons.forEach",start);
const handler=html.slice(start,end);

test("Dictionary search ignores intermediate Japanese IME composition input",()=>{
 assert.ok(start>=0,"composition-aware Dictionary input handler must exist");
 assert.ok(end>start,"composition handler must end before category filter handlers");
 const compositionStart=handler.indexOf('search.addEventListener("compositionstart"');
 const compositionEnd=handler.indexOf('search.addEventListener("compositionend"');
 const input=handler.indexOf('search.addEventListener("input"');
 assert.ok(compositionStart>=0&&compositionEnd>compositionStart&&input>compositionEnd,
  "composition lifecycle listeners must be installed before normal input filtering");
 assert.match(handler,/dictionarySearchComposing\s*\|\|\s*event\.isComposing/);
 assert.match(handler,/currentPage\s*=\s*1/);
 assert.match(handler,/updateDictionaryFilterSummary\(\)/);
});
