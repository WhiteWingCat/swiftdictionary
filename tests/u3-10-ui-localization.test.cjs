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
  env.window.SWIFT_ACTIVE_TRANSLATION="en";
  env.listeners["swiftdictionary:translation-changed"]();
  assert.equal(nav.textContent,"Dictionary");
  assert.equal(search.getAttribute("placeholder"),"Search a word...");
  assert.equal(label.getAttribute("aria-label"),"Learning course");
  assert.equal(env.document.documentElement.lang,"en");
});

test("Japanese UI localization handles newly rendered keyed elements",()=>{
  const env=loadLocalization();
  const button=new env.Element("[data-i18n]","Sign in");button.dataset.i18n="shell.signIn";
  env.mutate([{addedNodes:[button]}]);
  assert.equal(button.textContent,"サインイン");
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
