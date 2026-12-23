import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const source = JSON.parse(fs.readFileSync(path.join(root, "content/languages/ja/dictionary/source-content.json"), "utf8"));
const genericExample = /(?:という言葉を覚えました|^きょうは.+をかんさつしました。$|^けんこうのために.+にきをつけます。$|^じゅぎょうのあとで.+をふくしゅうします。$|^あとで.+をおくります。$|^しごとで.+をかくにんします。$|^しゅうまつに.+をたのしみます。$|^りょこうのまえに.+をかくにんしました。$|^しはらいのまえに.+をかくにんします。$|^しゅうまつに.+をします。$)/;
const genericDefinition = /(?:に関係する語|専門的な議論、公共的な課題、分析や運営に関係する語)\。?$/;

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
  assert.equal(definitions, 478);
  assert.equal(examples, 533);
});

test("Japanese dictionary audit never treats a category label as a lexical definition", () => {
  assert.equal(genericDefinition.test("食事や飲み物として口にするもの、または食事に関係する語。"), true);
  assert.equal(genericDefinition.test("口を開け閉めするときに使う、顔の下側にある部分。"), false);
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

test("Japanese dictionary audit recognises meaningful example sentences", () => {
  assert.equal(genericExample.test("「あご」という言葉を覚えました。"), true);
  assert.equal(genericExample.test("転んであごを打ち、少し痛くなった。"), false);
});
