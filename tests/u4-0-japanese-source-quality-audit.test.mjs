import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const source = JSON.parse(fs.readFileSync(path.join(root, "content/languages/ja/dictionary/source-content.json"), "utf8"));
const genericExample = /(?:という言葉を覚えました|^きょうは.+をかんさつしました。$|^けんこうのために.+にきをつけます。$|^じゅぎょうのあとで.+をふくしゅうします。$|^あとで.+をおくります。$|^しごとで.+をかくにんします。$|^しゅうまつに.+をたのしみます。$|^りょこうのまえに.+をかくにんしました。$|^しはらいのまえに.+をかくにんします。$|^しゅうまつに.+をします。$|^まいにちすこしずつ.+ことがたいせつです。$|^あめが.+ふっています。$|^ぶんしょうをかくときに.+をつかいます。$|^このへやは.+です。$|^へやに.+があります。$|^.+にえきでまちあわせます。$|^.+でしゃしんをとりました。$|^あとで.+にあいます。$|^かいわのなかで「.+」といいました。$|^みせで.+をちゅうもんしました。$)/;
const genericDefinition = /(?:に関係する語|専門的な議論、公共的な課題、分析や運営に関係する語|日常の行動、移動、操作、思考や人とのやり取りを表す動詞|音、動き、感触、様子や気持ちを生き生きと表す擬音語・擬態語|文のつながり、話し手の態度や程度を表す表現|性質、感情、評価や状態を表す語|住まいや室内で使う家具、設備、道具、生活用品|時刻、期間、頻度、順序や予定を表す語|人が利用する施設、移動経路または地理的な場所を表す語|家族、友人、職場や地域で関わる人・立場を表す語|会話の始まり、返事、驚き、感謝や謝罪に使う短い表現|食事や調理に関係する食品・料理・調味料の一つ)\\。?$/;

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
  assert.equal(definitions, 954);
  assert.equal(examples, 1009);
});

test("Japanese dictionary audit detects batch-04 category definitions", () => {\n  for (const value of [\n    "食事や調理に関係する食品・料理・調味料の一つ。",\n    "住まいや室内で使う家具、設備、道具、生活用品。",\n    "日常の行動、移動、操作、思考や人とのやり取りを表す動詞。",\n    "音、動き、感触、様子や気持ちを生き生きと表す擬音語・擬態語。",\n  ]) assert.equal(genericDefinition.test(value), true);\n});\n\ntest("Japanese dictionary audit never treats a category label as a lexical definition", () => {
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

test("Japanese dictionary audit detects batch-04 generic example templates", () => {\n  for (const value of [\n    "まいにちすこしずつあるくことがたいせつです。",\n    "あめがどきどきふっています。",\n    "ぶんしょうをかくときにしかしをつかいます。",\n    "このへやはあたたかいです。",\n    "へやにたんすがあります。",\n    "あさがたにえきでまちあわせます。",\n    "こうみんかんでしゃしんをとりました。",\n    "あとでいとこにあいます。",\n    "かいわのなかで「おはよう」といいました。",\n    "みせでこーひーをちゅうもんしました。",\n  ]) assert.equal(genericExample.test(value), true);\n});\n\ntest("Japanese dictionary audit recognises meaningful example sentences", () => {
  assert.equal(genericExample.test("「あご」という言葉を覚えました。"), true);
  assert.equal(genericExample.test("転んであごを打ち、少し痛くなった。"), false);
});
