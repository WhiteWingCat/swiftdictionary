import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  discoverOverlayMigrationFiles,
  parseOverlayRow,
  validateOverlayMigrationFiles
} from "../scripts/japanese/validate-overlay-migrations.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("Quiz overlay parser handles null option arrays",()=>{
  const line = "('u31-en-adv-001',1,'ja',1,'証拠を慎重に検討します。','説明文です。',null,'approved','passed','ai_generated','u3.10-ja-1'),";
  const row = parseOverlayRow(line,"quiz");
  assert.equal(row.questionId,"u31-en-adv-001");
  assert.equal(row.promptText,"証拠を慎重に検討します。");
  assert.equal(row.options,null);
  assert.equal(row.automatedQaStatus,"passed");
});

test("EducationTile overlay parser handles a nullable hint and JSON options",()=>{
  const line = "('et-en-en-native-ms-q-a-001',1,'ja',1,'この質問を読んでください。',null,'説明文です。','[{\\"id\\":\\"a\\",\\"text\\":\\"選択肢A\\"},{\\"id\\":\\"b\\",\\"text\\":\\"選択肢B\\"},{\\"id\\":\\"c\\",\\"text\\":\\"選択肢C\\"},{\\"id\\":\\"d\\",\\"text\\":\\"選択肢D\\"}]'::jsonb,'approved','passed','ai_generated','u3.10-ja-1'),";
  const row = parseOverlayRow(line,"educationtile");
  assert.equal(row.hintText,null);
  assert.equal(row.options.length,4);
  assert.deepEqual(row.options.map(option=>option.id),["a","b","c","d"]);
});

test("All Japanese Quiz and EducationTile SQL overlays pass content and provenance validation",()=>{
  const files = discoverOverlayMigrationFiles(path.join(root,"supabase","migrations"));
  const result = validateOverlayMigrationFiles(files);
  assert.equal(result.valid,true,JSON.stringify(result.errors.slice(0,20),null,2));
  assert.equal(result.quizRows,345);
  assert.equal(result.educationTileRows,360);
  assert.equal(result.rowsChecked,705);
  assert.equal(result.optionArrays,399);
  assert.equal(result.nullOptionRows,306);
});
