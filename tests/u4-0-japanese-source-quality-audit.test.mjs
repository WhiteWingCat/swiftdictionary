import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const source = JSON.parse(fs.readFileSync(path.join(root, "content/languages/ja/dictionary/source-content.json"), "utf8"));
const genericExample = /(?:という言葉を覚えました|^きょうは.+をかんさつしました。$|^けんこうのために.+にきをつけます。$|^じゅぎょうのあとで.+をふくしゅうします。$|^あとで.+をおくります。$|^しごとで.+をかくにんします。$|^しゅうまつに.+をたのしみます。$|^りょこうのまえに.+をかくにんしました。$|^しはらいのまえに.+をかくにんします。$|^しゅうまつに.+をします。$|^まいにちすこしずつ.+ことがたいせつです。$|^あめが.+ふっています。$|^ぶんしょうをかくときに.+をつかいます。$|^このへやは.+です。$|^へやに.+があります。$|^.+にえきでまちあわせます。$|^.+でしゃしんをとりました。$|^あとで.+にあいます。$|^かいわのなかで「.+」といいました。$|^みせで.+をちゅうもんしました。$)/;
const genericDefinition = /(?:考え、判断、状態、変化、程度などを表す抽象語|人を表す語や、家族・友人・社会的な関係を表す語|に関係する語|専門的な議論、公共的な課題、分析や運営に関係する語|日常の行動、移動、操作、思考や人とのやり取りを表す動詞|音、動き、感触、様子や気持ちを生き生きと表す擬音語・擬態語|文のつながり、話し手の態度や程度を表す表現|性質、感情、評価や状態を表す語|住まいや室内で使う家具、設備、道具、生活用品|時刻、期間、頻度、順序や予定を表す語|人が利用する施設、移動経路または地理的な場所を表す語|家族、友人、職場や地域で関わる人・立場を表す語|会話の始まり、返事、驚き、感謝や謝罪に使う短い表現|食事や調理に関係する食品・料理・調味料の一つ)。?$/;

test("Japanese dictionary quality audit detects generic definitions and placeholder examples", () => {
  let definitions = 0;
  let examples = 0;
  for (const word of source.words) {
    for (const sense of word.senses ?? []) {
      if (genericDefinition.test(sense.definitionJa ?? "")) definitions++;
      for (const example of sense.examples ?? []) if (genericExample.test(example.sentence ?? "")) examples++;
    }
  }
  assert.equal(source.words.length, 1794);
  assert.equal(definitions, 0);
  assert.equal(examples, 0);
});

test("Japanese dictionary audit detects batch-04 category definitions", () => {
  for (const value of [
    "人を表す語や、家族・友人・社会的な関係を表す語。",
    "考え、判断、状態、変化、程度などを表す抽象語。",
    "食事や調理に関係する食品・料理・調味料の一つ。",
    "住まいや室内で使う家具、設備、道具、生活用品。",
    "日常の行動、移動、操作、思考や人とのやり取りを表す動詞。",
    "音、動き、感触、様子や気持ちを生き生きと表す擬音語・擬態語。",
  ]) assert.equal(genericDefinition.test(value), true);
});

test("Japanese dictionary audit never treats a category label as a lexical definition", () => {
  assert.equal(genericDefinition.test("食事や飲み物として口にするもの、または食事に関係する語。"), true);
  assert.equal(genericDefinition.test("口を開け閉めするときに使う、顔の下側にある部分。"), false);
  assert.equal(genericDefinition.test("自分の夫を指すときに使われることがある語。"), false);
});

test("Japanese dictionary audit detects repeated category-based example templates", () => {
  const templates = [
    "きょうはひなたをかんさつしました。",
    "けんこうのためにすいみんにきをつけます。",
    "じゅぎょうのあとでろんぶんをふくしゅうします。",
    "あとであいづちをおくります。",
    "しごとできんむをかくにんします。",
    "しゅうまつにびじゅつをたのしみます。",
    "りょこうのまえににもつをかくにんしました。",
    "しはらいのまえにげんきんをかくにんします。",
    "しゅうまつにすぽーつをします。",
  ];
  for (const sentence of templates) assert.equal(genericExample.test(sentence), true);
});

test("Japanese dictionary audit detects batch-04 generic example templates", () => {
  for (const value of [
    "まいにちすこしずつあるくことがたいせつです。",
    "あめがどきどきふっています。",
    "ぶんしょうをかくときにしかしをつかいます。",
    "このへやはあたたかいです。",
    "へやにたんすがあります。",
    "あさがたにえきでまちあわせます。",
    "こうみんかんでしゃしんをとりました。",
    "あとでいとこにあいます。",
    "かいわのなかで「おはよう」といいました。",
    "みせでこーひーをちゅうもんしました。",
  ]) assert.equal(genericExample.test(value), true);
});

test("Japanese dictionary audit recognises meaningful example sentences", () => {
  assert.equal(genericExample.test("「あご」という言葉を覚えました。"), true);
  assert.equal(genericExample.test("転んであごを打ち、少し痛くなった。"), false);
});

test("Japanese batch 29 study and tool vocabulary has specific definitions and contextual examples",()=>{
  const ids=["ja.word.shujin","ja.word.okusan","ja.word.yotei","ja.word.mokuhyou","ja.word.keikaku","ja.word.kekka","ja.word.seikou","ja.word.shippai","ja.word.keiken","ja.word.chishiki","ja.word.gijutsu","ja.word.nouryoku","ja.word.shuukan","ja.word.doryoku","ja.word.jisho","ja.word.hon","ja.word.zasshi","ja.word.shinbun","ja.word.pen","ja.word.enpitsu","ja.word.keshigomu","ja.word.nooto","ja.word.hasami","ja.word.nori","ja.word.pasokon","ja.word.kiiboodo","ja.word.mausu","ja.word.sumaatofon"];
  for(const id of ids){
    const word=source.words.find(item=>item.id===id);
    assert.ok(word,id);
    assert.ok(word.senses[0].definitionJa.length>12,id+" definition");
    assert.ok(word.senses[0].examples[0].sentence.length>12,id+" example");
    assert.equal(genericDefinition.test(word.senses[0].definitionJa),false,id+" generic definition");
    assert.equal(genericExample.test(word.senses[0].examples[0].sentence),false,id+" placeholder example");
  }
});

test("Japanese Dictionary source definitions and examples are not copied verbatim across headwords",()=>{
  const definitions=[];
  const examples=[];
  for(const word of source.words){
    for(const sense of word.senses??[]){
      definitions.push(sense.definitionJa);
      for(const example of sense.examples??[])examples.push(example.sentence);
    }
  }
  assert.equal(new Set(definitions).size,definitions.length,"duplicate Japanese definitions need a word-specific review");
  assert.equal(new Set(examples).size,examples.length,"duplicate Japanese examples need a contextual review");
});
