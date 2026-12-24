import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sourcePath = path.join(root, "content/languages/ja/dictionary/source-content.json");
const source = JSON.parse(fs.readFileSync(sourcePath, "utf8"));
const GENERIC_EXAMPLES = [
  /という言葉を覚えました/,
  /^きょうは.+をかんさつしました。$/,
  /^けんこうのために.+にきをつけます。$/,
  /^じゅぎょうのあとで.+をふくしゅうします。$/,
  /^あとで.+をおくります。$/,
  /^しごとで.+をかくにんします。$/,
  /^しゅうまつに.+をたのしみます。$/,
  /^りょこうのまえに.+をかくにんしました。$/,
  /^しはらいのまえに.+をかくにんします。$/,
  /^しゅうまつに.+をします。$/,
  /^まいにちすこしずつ.+ことがたいせつです。$/,
  /^あめが.+ふっています。$/,
  /^ぶんしょうをかくときに.+をつかいます。$/,
  /^このへやは.+です。$/,
  /^へやに.+があります。$/,
  /^.+にえきでまちあわせます。$/,
  /^.+でしゃしんをとりました。$/,
  /^あとで.+にあいます。$/,
  /^かいわのなかで「.+」といいました。$/,
  /^みせで.+をちゅうもんしました。$/,
];
const GENERIC_DEFINITION = /(?:考え、判断、状態、変化、程度などを表す抽象語|人を表す語や、家族・友人・社会的な関係を表す語|に関係する語|専門的な議論、公共的な課題、分析や運営に関係する語|日常の行動、移動、操作、思考や人とのやり取りを表す動詞|音、動き、感触、様子や気持ちを生き生きと表す擬音語・擬態語|文のつながり、話し手の態度や程度を表す表現|性質、感情、評価や状態を表す語|住まいや室内で使う家具、設備、道具、生活用品|時刻、期間、頻度、順序や予定を表す語|人が利用する施設、移動経路または地理的な場所を表す語|家族、友人、職場や地域で関わる人・立場を表す語|会話の始まり、返事、驚き、感謝や謝罪に使う短い表現|食事や調理に関係する食品・料理・調味料の一つ)\。?$/;

const findings = [];
for (const word of source.words ?? []) {
  for (const [index, sense] of (word.senses ?? []).entries()) {
    const base = { wordId: word.id, writtenForm: word.writtenForm, reading: word.reading, senseId: sense.id, batch: word.provenance?.sourceName };
    if (GENERIC_DEFINITION.test(sense.definitionJa ?? "")) {
      findings.push({ ...base, field: `senses[${index}].definitionJa`, severity: "blocker", reason: "Generic category/advanced-template definition; does not explain the lexical meaning." });
    }
    for (const [exampleIndex, example] of (sense.examples ?? []).entries()) {
      if (GENERIC_EXAMPLES.some(pattern => pattern.test(example.sentence ?? ""))) {
        findings.push({ ...base, field: `senses[${index}].examples[${exampleIndex}].sentence`, severity: "blocker", reason: "Template sentence does not demonstrate natural, word-specific usage in context." });
      }
    }
    if ((sense.examples ?? []).length === 0) {
      findings.push({ ...base, field: `senses[${index}].examples`, severity: "blocker", reason: "No contextual example sentence." });
    }
  }
}
const summary = {
  sourceRecords: source.words?.length ?? 0,
  uniqueHeadwords: new Set((source.words ?? []).map(word => word.writtenForm)).size,
  findings: findings.length,
  genericDefinitions: findings.filter(item => item.field.endsWith(".definitionJa")).length,
  placeholderExamples: findings.filter(item => item.field.includes(".examples[")).length,
  byBatch: Object.fromEntries([...new Set(findings.map(item => item.batch ?? "unknown"))].map(batch => [batch, findings.filter(item => item.batch === batch).length])),
};
const report = { schemaVersion: 1, generatedAt: new Date().toISOString(), summary, findings };
const output = process.argv.find(value => value.startsWith("--out="))?.slice(6);
if (output) fs.writeFileSync(path.resolve(output), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(summary, null, 2));
if (process.argv.includes("--strict") && findings.length) process.exitCode = 1;
