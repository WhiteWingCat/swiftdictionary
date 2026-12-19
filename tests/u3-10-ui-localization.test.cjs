const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

function loadLocalization() {
  const listeners = {};
  const nodes = [];
  let observerCallback = null;
  class Element {
    constructor(selector,text,attrs={}) {
      this.selector=selector;this.textContent=text;this.attrs={...attrs};this.dataset={};this.nodeType=1;
    }
    matches(selector) { return this.selector===selector; }
    querySelectorAll(selector) { return nodes.filter(node=>node.selector===selector); }
    getAttribute(name) { return this.attrs[name] ?? null; }
    setAttribute(name,value) { this.attrs[name]=String(value); }
  }
  const document = {
    readyState:"complete",
    title:"SwiftDictionary — Everyday English",
    documentElement:{lang:"en"},
    body:{},
    querySelectorAll(selector){return nodes.filter(node=>node.selector===selector);},
    createTreeWalker(){return {nextNode(){return null;}}},
    addEventListener(){}
  };
  class MutationObserver {
    constructor(callback){observerCallback=callback;}
    observe(){}
  }
  const window = {
    SWIFT_ACTIVE_TRANSLATION:"ja",
    addEventListener(name,callback){listeners[name]=callback;}
  };
  const context={window,document,MutationObserver,console};
  const source=fs.readFileSync(path.resolve(__dirname,"../js/core/ui-localization.js"),"utf8");
  vm.runInNewContext(source,context,{filename:"ui-localization.js"});
  return {window,document,nodes,listeners,Element,mutate(records){observerCallback?.(records);}};
}

test("Japanese UI catalogue is lazy-loaded only when Japanese is selected",()=>{
  const listeners={};
  const scripts=[];
  const document={
    createElement(tag){return {tag};},
    head:{appendChild(script){scripts.push(script);}},
    body:{},documentElement:{}
  };
  const window={SWIFT_ACTIVE_TRANSLATION:"en",SwiftUILocalization:null,addEventListener(name,callback){listeners[name]=callback;}};
  const localStorage={getItem(){return JSON.stringify({translation_language:"en"});}};
  const source=fs.readFileSync(path.resolve(__dirname,"../js/core/ui-localization-loader.js"),"utf8");
  vm.runInNewContext(source,{window,document,localStorage},{filename:"ui-localization-loader.js"});
  assert.equal(scripts.length,0,"English UI sessions must not download the Japanese catalogue");

  window.SWIFT_ACTIVE_TRANSLATION="ja";
  listeners["swiftdictionary:translation-changed"]();
  assert.equal(scripts.length,1);
  assert.equal(scripts[0].src,"js/core/ui-localization.js?v=3.10.0-ja55");
  assert.equal(scripts[0].async,false);
  let applied=0;
  window.SwiftUILocalization={apply(){applied+=1;}};
  scripts[0].onload();
  assert.equal(applied,1,"the loaded catalogue applies the current Japanese preference");
  listeners["swiftdictionary:translation-changed"]();
  assert.equal(scripts.length,1,"the Japanese catalogue must only load once");
});

test("Japanese UI loader honors a saved Japanese preference before app initialization",()=>{
  const scripts=[];
  const document={createElement(tag){return {tag};},head:{appendChild(script){scripts.push(script);}},body:{},documentElement:{}};
  const window={addEventListener(){},SwiftUILocalization:null};
  const localStorage={getItem(){return JSON.stringify({translation_language:"ja"});}};
  const source=fs.readFileSync(path.resolve(__dirname,"../js/core/ui-localization-loader.js"),"utf8");
  vm.runInNewContext(source,{window,document,localStorage},{filename:"ui-localization-loader.js"});
  assert.equal(scripts.length,1,"saved Japanese UI preference should load the catalogue on initial page setup");
  assert.equal(scripts[0].src,"js/core/ui-localization.js?v=3.10.0-ja55");
});

test("Japanese UI localization translates keyed shell copy and restores original copy",()=>{
  const env=loadLocalization();
  const nav=new env.Element("[data-i18n]","Dictionary");nav.dataset.i18n="nav.dictionary";
  const search=new env.Element("[data-i18n-placeholder]","",{"placeholder":"Search a word..."});search.dataset.i18nPlaceholder="dictionary.searchPlaceholder";
  const label=new env.Element("[data-i18n-aria-label]","",{"aria-label":"Learning course"});label.dataset.i18nAriaLabel="shell.learningCourse";
  env.nodes.push(nav,search,label);
  env.window.SwiftUILocalization.apply();
  assert.equal(nav.textContent,"辞書");
  assert.equal(search.getAttribute("placeholder"),"単語を検索…");
  assert.equal(label.getAttribute("aria-label"),"学習コース");
  assert.equal(env.document.documentElement.lang,"ja");
  assert.equal(env.document.title,"SwiftDictionary — 毎日の英語");
  env.window.SWIFT_ACTIVE_TRANSLATION="en";
  env.listeners["swiftdictionary:translation-changed"]();
  assert.equal(nav.textContent,"Dictionary");
  assert.equal(search.getAttribute("placeholder"),"Search a word...");
  assert.equal(label.getAttribute("aria-label"),"Learning course");
  assert.equal(env.document.documentElement.lang,"en");
  assert.equal(env.document.title,"SwiftDictionary — Everyday English");
});

test("Japanese UI localization handles newly rendered keyed elements",()=>{
  const env=loadLocalization();
  const button=new env.Element("[data-i18n]","Sign in");button.dataset.i18n="shell.signIn";
  env.mutate([{addedNodes:[button]}]);
  assert.equal(button.textContent,"サインイン");
});

test("Japanese localization preserves app-owned dynamic headings and translates their current values",()=>{
  const env=loadLocalization();
  const title=new env.Element("[data-i18n]","Welcome");
  title.dataset.i18n="intro.welcome";
  env.nodes.push(title);
  env.window.SwiftUILocalization.apply();
  assert.equal(title.textContent,"ようこそ");

  title.textContent="Welcome to Lessons";
  env.mutate([{addedNodes:[title]}]);
  assert.equal(title.textContent,"レッスンへようこそ");
  env.window.SWIFT_ACTIVE_TRANSLATION="en";
  env.listeners["swiftdictionary:translation-changed"]();
  assert.equal(title.textContent,"Welcome to Lessons");

  title.textContent="Welcome to Quiz";
  env.mutate([{addedNodes:[title]}]);
  assert.equal(title.textContent,"Welcome to Quiz");
  env.window.SWIFT_ACTIVE_TRANSLATION="ja";
  env.listeners["swiftdictionary:translation-changed"]();
  assert.equal(title.textContent,"クイズへようこそ");
});

test("Japanese localization safely ignores detached mutation nodes",()=>{
  const env=loadLocalization();
  const detachedText={nodeType:3,nodeValue:"removed text",parentElement:null};
  assert.doesNotThrow(()=>env.mutate([{addedNodes:[detachedText]}]));
  assert.doesNotThrow(()=>env.window.SwiftUILocalization.apply(null));
});

test("Japanese UI localization preserves fallback copy for unknown keys",()=>{
  const env=loadLocalization();
  assert.equal(env.window.SwiftUILocalization.t("not.in.catalogue","Fallback copy"),"Fallback copy");
});


test("Japanese UI copy covers Dashboard, account settings, and learning prompts",()=>{
  const env=loadLocalization();
  const copy=env.window.SwiftUILocalization.translateCopy;
  const cases=[
    ["WORD EXPLORER","単語を探す"],
    ["Sign in to use Lessons","レッスンを利用するにはサインインしてください"],
    ["Test your understanding with mixed-topic questions. There is no timer and no pass or fail.","複数のトピックから出題される問題で理解度を確認しましょう。制限時間や合否判定はありません。"],
    ["Your learning progress and account overview.","学習の進捗とアカウントの概要を確認できます。"],
    ["Manage your account details, learning preferences, privacy and data.","アカウント情報、学習設定、プライバシー、データを管理します。"],
    ["Save preferences","設定を保存"],
    ["Delete learning history","学習履歴を削除"],
    ["Loading EducationTile performance…","EducationTileの成績を読み込んでいます…"]
  ];
  for(const [english,japanese] of cases)assert.equal(copy(english),japanese,english);
});


test("Japanese localization is wired to standalone Terms, Sources, Feedback, Premium and Offline pages",()=>{
  const env=loadLocalization();
  const copy=env.window.SwiftUILocalization.translateCopy;
  const pages=["terms.html","data-sources.html","feedback.html","premium-plan.html","offline.html"];
  for(const page of pages){
    const html=fs.readFileSync(path.resolve(__dirname,"..",page),"utf8");
    assert.match(html,/<body[^>]*data-ui-surface="standalone"/i,page+" is in the UI localization surface");
    assert.match(html,/standalone-language-preference\.js\?v=3\.10\.0-ja1/,page+" loads the shared saved-preference bridge");
    assert.match(html,/js\/core\/ui-localization-loader\.js\?v=3\.10\.0-ja55/,page+" loads the lazy Japanese localization loader");
  }
  const loader=fs.readFileSync(path.resolve(__dirname,"../js/core/ui-localization-loader.js"),"utf8");
  assert.match(loader,/ui-localization\.js\?v=3\.10\.0-ja55/,"lazy loader references the versioned Japanese catalogue");
  const appHtml=fs.readFileSync(path.resolve(__dirname,"../index.html"),"utf8");
  assert.match(appHtml,/ui-localization-loader\.js\?v=3\.10\.0-ja55/,"application shell uses the lazy localization loader");
  const cases=[
    ["Terms & Conditions","利用規約"],
    ["This page is a publication placeholder, not a contract or a binding set of Terms. No acceptance of Terms is being requested or recorded. A complete version is deferred while the service operator, contact details and data-handling disclosures are confirmed. This page does not claim that legal or privacy review has been completed or that SwiftDictionary is legally approved.","このページは公開準備中であることを示す案内であり、契約または拘束力のある利用規約ではありません。利用規約への同意を求めたり、同意を記録したりすることはありません。サービス運営者、連絡先、データの取扱いに関する開示内容を確認するまで、完全版の公開を延期しています。このページは、法務・プライバシー審査が完了したことや、SwiftDictionaryが法的な承認を受けたことを示すものではありません。"],
    ["Dictionary Data Sources","辞書データの出典"],
    ["Help us improve","改善にご協力ください"],
    ["Found a typo, a pronunciation issue, a confusing definition, or an idea for a new feature? Tell us about it.","誤字、発音の問題、分かりにくい定義、新機能のアイデアなどがあればお知らせください。"],
    ["Premium is not currently available to purchase.","プレミアムプランは現在購入できません。"],
    ["You're currently offline","現在オフラインです"],
    ["Reconnect to the internet, then try again.","インターネットに再接続してから、もう一度お試しください。"]
    ,["Try again","再試行"]
    ,["Terms & Conditions — SwiftDictionary","利用規約 — SwiftDictionary"]
    ,["Dictionary Data Sources — SwiftDictionary","辞書データの出典 — SwiftDictionary"]
    ,["Feedback · SwiftDictionary","フィードバック · SwiftDictionary"]
    ,["Premium Plan | SwiftDictionary","プレミアムプラン | SwiftDictionary"]
    ,["You're offline — SwiftDictionary","オフラインです — SwiftDictionary"]
  ];
  for(const [english,japanese] of cases)assert.equal(copy(english),japanese,english);
});


test("Japanese localization catalog resolves every registered message and English UI copy entry",()=>{
  const env=loadLocalization();
  const source=fs.readFileSync(path.resolve(__dirname,"../js/core/ui-localization.js"),"utf8");
  const messagesStart=source.indexOf("ja:Object.freeze({");
  const copyStart=source.indexOf("const englishCopy",messagesStart);
  const copyEnd=source.indexOf("function translateCopy",copyStart);
  assert.ok(messagesStart>=0&&copyStart>messagesStart&&copyEnd>copyStart);
  const messageBlock=source.slice(messagesStart,copyStart);
  const copyBlock=source.slice(copyStart,copyEnd);
  const messageKeys=[...messageBlock.matchAll(/^\s*"([^"]+)"\s*:/gm)].map(match=>match[1]);
  const copyKeys=[...copyBlock.matchAll(/^\s*,?\s*"([^"]+)"\s*:/gm)].map(match=>match[1]);
  assert.ok(new Set(messageKeys).size>=148,"Japanese keyed message catalogue has broad screen coverage");
  assert.ok(new Set(copyKeys).size>=343,"Japanese English-copy catalogue has broad dynamic-copy coverage");
  for(const key of new Set(messageKeys)){
    const translated=env.window.SwiftUILocalization.t(key,"__MISSING_JA_MESSAGE__");
    assert.notEqual(translated,"__MISSING_JA_MESSAGE__",key+" has a Japanese message");
    assert.match(translated,/[ぁ-ゖァ-ヺ一-龯]/u,key+" resolves to Japanese copy");
  }
  for(const key of new Set(copyKeys)){
    const translated=env.window.SwiftUILocalization.translateCopy(key);
    assert.notEqual(translated,key,key+" has an English-copy translation");
    assert.match(translated,/[ぁ-ゖァ-ヺ一-龯]/u,key+" resolves to Japanese copy");
  }
});

test("Every keyed UI attribute in HTML and application JavaScript has a Japanese message",()=>{
  const env=loadLocalization();
  const root=path.resolve(__dirname,"..");
  const files=["index.html","premium-plan.html","feedback.html","terms.html","data-sources.html","offline.html"];
  const walk=directory=>{
    for(const entry of fs.readdirSync(directory,{withFileTypes:true})){
      const full=path.join(directory,entry.name);
      if(entry.isDirectory())walk(full);
      else if(entry.isFile()&&entry.name.endsWith(".js"))files.push(path.relative(root,full));
    }
  };
  walk(path.join(root,"js"));
  const keys=new Set();
  for(const file of files){
    const source=fs.readFileSync(path.join(root,file),"utf8");
    for(const match of source.matchAll(/data-i18n(?:-placeholder|-aria-label)?\s*=\s*["']([^"']+)["']/g))keys.add(match[1]);
  }
  const missing=[...keys].filter(key=>env.window.SwiftUILocalization.t(key,"__MISSING_JA_MESSAGE__")==="__MISSING_JA_MESSAGE__");
  assert.deepEqual(missing,[],"all keyed UI attributes must resolve in Japanese");
  assert.ok(keys.size>=40,"the audit covers the shared application UI, not only a single sample");
});


test("standalone preference bridge reads only the saved translation language and never activates a learning course",()=>{
  const source=fs.readFileSync(path.resolve(__dirname,"../js/core/standalone-language-preference.js"),"utf8");
  const load=stored=>{
    const window={};
    const localStorage={getItem:()=>stored};
    vm.runInNewContext(source,{window,localStorage},{filename:"standalone-language-preference.js"});
    return window;
  };
  const japanese=load(JSON.stringify({learning_language:"en",translation_language:"ja"}));
  assert.equal(japanese.SWIFT_ACTIVE_TRANSLATION,"ja");
  assert.equal(japanese.SWIFT_ACTIVE_COURSE,undefined);
  const other=load(JSON.stringify({learning_language:"ja",translation_language:"zh"}));
  assert.equal(other.SWIFT_ACTIVE_TRANSLATION,"en");
  assert.equal(other.SWIFT_ACTIVE_COURSE,undefined);
  const malformed=load("{invalid");
  assert.equal(malformed.SWIFT_ACTIVE_TRANSLATION,"en");
  assert.equal(malformed.SWIFT_ACTIVE_COURSE,undefined);
});


test("every keyed static interface element in index.html has a Japanese translation",()=>{
  const html=fs.readFileSync(path.resolve(__dirname,"../index.html"),"utf8");
  const source=fs.readFileSync(path.resolve(__dirname,"../js/core/ui-localization.js"),"utf8");
  const start=source.indexOf("const messages");
  const end=source.indexOf("const englishCopy",start);
  assert.ok(start>=0&&end>start,"Japanese keyed message catalogue exists");
  const catalogue=new Set([...source.slice(start,end).matchAll(/"([^"]+)"\s*:/g)].map(match=>match[1]));
  const used=new Set([...html.matchAll(/data-i18n(?:-placeholder|-aria-label)?="([^"]+)"/g)].map(match=>match[1]));
  const missing=[...used].filter(key=>!catalogue.has(key));
  assert.deepEqual(missing,[],"all "+used.size+" unique keyed UI references have Japanese translations");
});


test("all standalone-page placeholders and accessibility labels have Japanese copy",()=>{
  const env=loadLocalization();
  const copy=env.window.SwiftUILocalization.translateCopy;
  const pages=["terms.html","data-sources.html","feedback.html","premium-plan.html","offline.html"];
  for(const page of pages){
    const html=fs.readFileSync(path.resolve(__dirname,"..",page),"utf8");
    const attributes=[...html.matchAll(/\\b(?:aria-label|title|placeholder)="([^"]+)"/g)].map(match=>match[1]).filter(value=>/[A-Za-z]/.test(value));
    for(const value of attributes)assert.notEqual(copy(value),"",page+" accessibility/placeholder copy: "+value);
  }
});


test("Japanese Games help, EducationTile result and dynamic status copy are translated",()=>{
  const env=loadLocalization();
  const copy=env.window.SwiftUILocalization.translateCopy;
  const cases=[
    ["Pinyin:","ピンイン："],
    ["Course:","コース："],
    ["Translation:","翻訳："],
    ["Round breakdown","ラウンドの内訳"],
    ["Success rate","成功率"],
    ["Mistakes","ミス"],
    ["Time played","プレイ時間"],
    ["Victory","勝利"],
    ["Defeat","敗北"],
    ["Return to Games","ゲームに戻る"],
    ["Choose an answer first.","先に回答を選択してください。"],
    ["Choose True or False first.","先に「正しい」または「誤り」を選択してください。"],
    ["Enter the entire word, including the letters already shown in the question.","問題にすでに表示されている文字も含めて、単語全体を入力してください。"],
    ["The approved question pool ran out. This session ended without a win/loss or allowance charge.","承認済みの問題がなくなったため、セッションを終了しました。勝敗は記録されず、利用回数も消費されません。"]
  ];
  for(const [english,japanese] of cases)assert.equal(copy(english),japanese,english);
  assert.equal(copy("Round 4 · Correct"),"第4ラウンド · 正解");
  assert.equal(copy("Round 2 · Incorrect"),"第2ラウンド · 不正解");
  assert.equal(copy("12 rounds · 3 mistakes"),"12ラウンド · 3回のミス");
  assert.equal(copy("Course: English · Translation: Japanese · Dec 15, 2026, 3:00 PM · 10 rounds · completed"),"コース：English · 翻訳：Japanese · Dec 15, 2026, 3:00 PM · 10ラウンド · completed");
  assert.equal(copy("Tile 5, Q, correct"),"タイル 5、Q、正解");
});


test("Japanese Games help translates Flashcards and EducationTile instructions",()=>{
 const env=loadLocalization();
 const copy=env.window.SwiftUILocalization.translateCopy;
 const cases=[
  ["Choose one of the recall modes available for your learning course, select a card range and difficulty, then start a 60- or 120-second challenge.","学習コースで利用できる想起モードを選び、カードの範囲と難易度を設定して、60秒または120秒のチャレンジを開始します。"],
  ["Word Recall:","単語の想起："],
  ["Definition Recall:","意味の想起："],
  ["Translation Recall:","翻訳の想起："],
  ["Sentence Recall:","文の想起："],
  ["Mixed Recall:","ミックス復習："],
  ["Available modes:","利用できるモード："],
  ["Malay support:","マレー語のサポート："],
  ["Timers and difficulty:","タイマーと難易度："],
  ["Choose your cards:","カードを選択："],
  ["Weak Memory:","苦手な記憶項目："],
  ["Daily Games allowance:","1日のゲーム利用回数："],
  ["Courses and translations:","コースと言語："],
  ["Correct answers secure and replace a tile. Incorrect answers lock the tile. Five mistakes end the game. Beginner, Intermediate and Advanced require 10, 15 and 20 successful rounds; Endless continues up to 100. There is no timer.","正解するとタイルを確保し、新しいタイルに置き換えます。不正解の場合、そのタイルはロックされます。5回間違えるとゲーム終了です。初級・中級・上級では、それぞれ10・15・20ラウンドの成功が必要です。エンドレスでは最大100ラウンドまで続けられます。制限時間はありません。"],
  ["EducationTile supports English, Simplified Chinese and Malaysian Standard Malay. The learning course selects the question bank; the translation language controls available support text. Malay includes native Malay questions with English and Chinese support sets where available. The same-language pair is valid when that question set is available.","EducationTileは英語、簡体字中国語、マレーシア標準マレー語に対応しています。学習コースによって問題バンクが選ばれ、翻訳言語によって利用できる補助テキストが決まります。マレー語では、利用可能な場合、英語と中国語の補助情報を備えたマレー語の問題が出題されます。問題セットが用意されていれば、学習コースと言語を同じにすることもできます。"]
 ];
 for(const [english,japanese] of cases)assert.equal(copy(english),japanese,english);
 assert.equal(copy("12 rounds"),"12ラウンド");
 assert.equal(copy("3 mistakes"),"3回のミス");
});


test("Japanese EducationTile help and live round counters are localized",()=>{
 const env=loadLocalization();
 const copy=env.window.SwiftUILocalization.translateCopy;
 assert.equal(copy("Choose a difficulty, then reveal tiles on the 3 × 3 board. Each tile opens one vocabulary question."),"難易度を選び、3×3のボードでタイルをめくります。各タイルから語彙の問題が1問出題されます。");
 assert.equal(copy("10 / 10 rounds · 0 / 5 mistakes"),"ラウンド 10 / 10 · ミス 0 / 5");
});


test("English UI copy catalogue has unique keys",()=>{
 const source=require("node:fs").readFileSync(require("node:path").resolve(__dirname,"../js/core/ui-localization.js"),"utf8");
 const start=source.indexOf("const englishCopy");
 const end=source.indexOf("\n  });\n  function translateCopy",start);
 const keys=[...source.slice(start,end).matchAll(/^\s*,?\s*"([^"]+)"\s*:/gm)].map(match=>match[1]);
 assert.equal(keys.length,new Set(keys).size,"UI copy catalogue must not contain duplicate keys");
});
