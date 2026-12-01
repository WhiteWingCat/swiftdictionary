const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");

test("application loads registry, contracts, translation registry and adapters before content packages",()=>{
 const html=read("index.html");
 const ordered=[
  'js/core/language-registry.js',
  'js/core/content-contracts.js',
  'js/core/translation-registry.js',
  'js/languages/adapters.js',
  'js/core/dictionary-search-index.js',
  'js/core/content-packages.js'
 ];
 let previous=-1;
 for(const script of ordered){const position=html.indexOf(script);assert.ok(position>previous,script+" must load in dependency order");previous=position;}
});

test("selected-language content is loaded on demand instead of through eager data script tags",()=>{
 const html=read("index.html");
 const featureLoader=read("js/core/feature-loader.js");
 const contentLoader=read("js/core/content-loader.js");
 const ordered=[
  'js/core/content-packages.js',
  'js/core/content-loader.js',
  'js/core/feature-loader.js'
 ];
 let previous=-1;
 for(const script of ordered){const position=html.indexOf(script);assert.ok(position>previous,script+" must load in dependency order");previous=position;}
 assert.doesNotMatch(html,/<script[^>]+src=["']data\/[^"']+["']/i);
 assert.doesNotMatch(html,/<script[^>]+src=["'](?:english-category-filters|malay-category-filters)\.js/i);
 assert.doesNotMatch(html,/legacy-content-bootstrap|SWIFT_LEGACY_CONTENT_DATA|content-packages-ready/);
 assert.match(contentLoader,/dictionary:\s*Object\.freeze\(\{/);
 assert.match(contentLoader,/lessons:\s*Object\.freeze\(\{/);
 assert.match(contentLoader,/dailyLearning:\s*Object\.freeze\(\{/);
 assert.match(contentLoader,/function assetsFor\(/);
 assert.match(contentLoader,/feature === "flashcards"/);
 assert.match(contentLoader,/malay-dictionary-translations-/);
 assert.match(contentLoader,/malay-learning-support-flashcards\.js/);
 assert.match(featureLoader,/dailyLearning:[\s\S]{0,220}contentFeature:\s*"dailyLearning"/);
 assert.match(featureLoader,/lessons:[\s\S]{0,700}contentFeature:\s*"lessons"/);
 assert.match(featureLoader,/quiz:[\s\S]{0,180}contentFeature:\s*"quiz"/);
 assert.match(featureLoader,/flashcards:[\s\S]{0,180}contentFeature:\s*"flashcards"/);
 assert.match(featureLoader,/contentLoader\.ensure\(languageCode, definition\.contentFeature, translationCode\)/);
 assert.match(featureLoader,/requestKey = \[featureName, languageCode, translationCode\]/);
 assert.doesNotMatch(html,/<script[^>]+src=["']quiz-typing-practice\.js/);
 assert.doesNotMatch(html,/<script[^>]+src=["']lesson-typing-practice\.js/);
 assert.doesNotMatch(html,/<script[^>]+src=["']permanent-lesson-confirmation\.js/);
 assert.doesNotMatch(html,/<script[^>]+src=["']lessons\.js/);
 assert.doesNotMatch(html,/<script[^>]+src=["']lesson-topic-highlights\.js/);
 assert.match(html,/requestFeatureForPage\("lessons"/);
});
test("English, Chinese and Phase 3 Malay manifests expose only implemented capabilities",()=>{
 const en=JSON.parse(read("content/languages/en/manifest.json"));
 const zh=JSON.parse(read("content/languages/zh/manifest.json"));
 const ms=JSON.parse(read("content/languages/ms/manifest.json"));
 assert.equal(en.status,"active");assert.equal(zh.status,"active");assert.equal(ms.status,"active");
 assert.equal(ms.standard,"Malaysian Standard Malay (Bahasa Melayu Malaysia)");
 assert.equal(ms.capabilities.lessons,true);assert.equal(ms.capabilities.dailyLearning,true);assert.equal(ms.capabilities.quiz,true);assert.equal(ms.capabilities.flashcards,true);
});

test("architecture migration design retains safe migration gates",()=>{
 const design=read("docs/U3.0-PHASE-1-DATABASE-MIGRATION-DESIGN.md");
 assert.ok(design.includes("Expand"));
 assert.ok(design.includes("Migrate"));
 assert.ok(design.includes("Verify"));
 assert.ok(design.includes("Contract"));
 assert.match(design,/no staging preview/i);
 assert.match(design,/Phase 3 is complete/i);
});

test("obsolete staging-only typing QA panel is not part of the application",()=>{
 const html=read("index.html");
 assert.doesNotMatch(html,/typing-qa-mode\.js/);
 assert.doesNotMatch(html,/SWIFT_DICTIONARY_QA_CONTEXT/);
 assert.equal(fs.existsSync(path.join(root,"typing-qa-mode.js")),false);
});
