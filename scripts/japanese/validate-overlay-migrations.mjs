import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const JAPANESE = /[\u3040-\u30ff\u3400-\u9fff]/u;
const PLACEHOLDER = /^(?:todo|tbd|n\/a|pending|placeholder)$/i;
const BATCH_FILE = /_japanese_(?:quiz|educationtile)_translation_batch_\d+\.sql$/i;

function skipWhitespace(line, cursor) {
  while (cursor < line.length && /\s/.test(line[cursor])) cursor += 1;
  return cursor;
}

function readSqlValue(line, cursor) {
  cursor = skipWhitespace(line, cursor);
  if (line.startsWith("null", cursor)) return { value: null, next: cursor + 4 };
  if (line[cursor] !== "'") throw new Error("Expected a quoted SQL value at column " + (cursor + 1) + ".");
  let value = "";
  for (let index = cursor + 1; index < line.length; index += 1) {
    if (line[index] === "'") {
      if (line[index + 1] === "'") {
        value += "'";
        index += 1;
        continue;
      }
      return { value, next: index + 1 };
    }
    value += line[index];
  }
  throw new Error("Unterminated SQL string.");
}

function consumeComma(line, cursor) {
  cursor = skipWhitespace(line, cursor);
  if (line[cursor] !== ",") throw new Error("Expected a comma at column " + (cursor + 1) + ".");
  return cursor + 1;
}

export function parseOverlayRow(line, kind) {
  const prefix = line.match(/^\('([^']+)',(\d+),'([^']+)',(\d+),/);
  if (!prefix) throw new Error("Unsupported translation-overlay row prefix.");
  let cursor = prefix[0].length;
  const read = () => {
    const result = readSqlValue(line, cursor);
    cursor = result.next;
    return result.value;
  };
  const promptText = read();
  cursor = consumeComma(line, cursor);
  let hintText = null;
  if (kind === "educationtile") {
    hintText = read();
    cursor = consumeComma(line, cursor);
  }
  const explanationText = read();
  cursor = consumeComma(line, cursor);
  const optionValue = read();
  if (optionValue !== null) {
    cursor = skipWhitespace(line, cursor);
    if (!line.startsWith("::jsonb", cursor)) throw new Error("Option translations must be cast to jsonb.");
    cursor += 7;
  }
  cursor = consumeComma(line, cursor);
  const status = read();
  cursor = consumeComma(line, cursor);
  const automatedQaStatus = read();
  cursor = consumeComma(line, cursor);
  const translationMethod = read();
  cursor = consumeComma(line, cursor);
  const automatedQaVersion = read();
  let options = null;
  if (optionValue !== null) {
    try {
      options = JSON.parse(optionValue);
    } catch (error) {
      throw new Error("option_translations is not valid JSON: " + error.message);
    }
  }
  return {
    questionId: prefix[1],
    questionRevision: Number(prefix[2]),
    targetLanguageCode: prefix[3],
    translationRevision: Number(prefix[4]),
    promptText,
    hintText,
    explanationText,
    options,
    status,
    automatedQaStatus,
    translationMethod,
    automatedQaVersion
  };
}

function validateText(value, field, errors, { requireJapanese = false } = {}) {
  if (typeof value !== "string" || !value.trim() || PLACEHOLDER.test(value.trim())) {
    errors.push(field + " must contain non-placeholder text.");
    return;
  }
  if (value.normalize("NFC") !== value) errors.push(field + " must be stored in Unicode NFC form.");
  if (requireJapanese && !JAPANESE.test(value)) errors.push(field + " must contain Japanese script.");
}

export function discoverOverlayMigrationFiles(directory = path.resolve(process.cwd(), "supabase/migrations")) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory)
    .filter(name => BATCH_FILE.test(name))
    .sort()
    .map(name => path.join(directory, name));
}

export function discoverU310MigrationFiles(directory = path.resolve(process.cwd(), "supabase/migrations")) {
  if (!fs.existsSync(directory)) return [];
  return fs.readdirSync(directory)
    .filter(name => /^\\d{14}_u310_.*\\.sql$/i.test(name))
    .sort()
    .map(name => path.join(directory, name));
}

export function validateUniqueMigrationVersions(files) {
  const errors = [];
  const seen = new Map();
  for (const file of files) {
    const name = path.basename(file);
    const match = name.match(/^(\\d{14})_/);
    if (!match) {
      errors.push(name + " must begin with a 14-digit Supabase migration version.");
      continue;
    }
    const version = match[1];
    if (seen.has(version)) errors.push("Duplicate Supabase migration version " + version + " is used by " + seen.get(version) + " and " + name + ".");
    else seen.set(version, name);
  }
  return { valid: errors.length === 0, filesChecked: files.length, errors };
}

export function validateOverlayMigrationFiles(files) {
  const errors = [];
  const seen = new Set();
  const summary = {
    valid: false,
    filesChecked: files.length,
    migrationFilesChecked: 0,
    rowsChecked: 0,
    quizRows: 0,
    educationTileRows: 0,
    optionArrays: 0,
    nullOptionRows: 0,
    errors
  };
  if (!files.length) {
    errors.push("No Japanese Quiz or EducationTile translation batch migrations were found.");
    return summary;
  }
  for (const directory of new Set(files.map(file => path.dirname(file)))) {
    const migrationFiles = discoverU310MigrationFiles(directory);
    summary.migrationFilesChecked += migrationFiles.length;
    errors.push(...validateUniqueMigrationVersions(migrationFiles).errors);
  }
  for (const file of files) {
    const kind = path.basename(file).toLowerCase().includes("educationtile") ? "educationtile" : "quiz";
    const content = fs.readFileSync(file, "utf8");
    const lines = content.split(/\r?\n/);
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      if (!line.startsWith("('")) continue;
      const location = path.basename(file) + ":" + (index + 1);
      let row;
      try {
        row = parseOverlayRow(line, kind);
      } catch (error) {
        errors.push(location + " could not be parsed: " + error.message);
        continue;
      }
      summary.rowsChecked += 1;
      if (kind === "educationtile") summary.educationTileRows += 1;
      else summary.quizRows += 1;
      const key = kind + ":" + row.questionId + ":" + row.questionRevision + ":" + row.targetLanguageCode + ":" + row.translationRevision;
      if (seen.has(key)) errors.push(location + " duplicates overlay key " + key + ".");
      seen.add(key);
      if (!Number.isInteger(row.questionRevision) || row.questionRevision < 1) errors.push(location + " has an invalid question revision.");
      if (row.targetLanguageCode !== "ja") errors.push(location + " must target Japanese (ja).");
      if (!Number.isInteger(row.translationRevision) || row.translationRevision < 1) errors.push(location + " has an invalid translation revision.");
      validateText(row.promptText, location + " prompt_text", errors, { requireJapanese: true });
      validateText(row.explanationText, location + " explanation_text", errors, { requireJapanese: true });
      if (row.hintText !== null) validateText(row.hintText, location + " hint_text", errors, { requireJapanese: true });
      if (row.status !== "approved") errors.push(location + " must use approved translation status.");
      if (row.automatedQaStatus !== "passed") errors.push(location + " must record passed automated QA.");
      if (!["ai_generated","human_reviewed"].includes(row.translationMethod)) errors.push(location + " has an unsupported translation method.");
      if (row.automatedQaVersion !== "u3.10-ja-1") errors.push(location + " must use QA version u3.10-ja-1.");
      if (row.options === null) {
        summary.nullOptionRows += 1;
      } else if (!Array.isArray(row.options) || row.options.length !== 4) {
        errors.push(location + " option_translations must be null or contain exactly four options.");
      } else {
        summary.optionArrays += 1;
        const optionIds = new Set();
        for (const [optionIndex, option] of row.options.entries()) {
          const optionField = location + " option_translations[" + optionIndex + "]";
          if (!option || typeof option !== "object" || Array.isArray(option)) {
            errors.push(optionField + " must be an object.");
            continue;
          }
          if (typeof option.id !== "string" || !option.id.trim()) errors.push(optionField + ".id is required.");
          if (optionIds.has(option.id)) errors.push(optionField + ".id is duplicated.");
          optionIds.add(option.id);
          validateText(option.text, optionField + ".text", errors);
        }
      }
    }
  }
  summary.valid = errors.length === 0;
  return summary;
}

function runCli() {
  const suppliedFiles = process.argv.slice(2);
  const files = suppliedFiles.length ? suppliedFiles.map(file => path.resolve(file)) : discoverOverlayMigrationFiles();
  const result = validateOverlayMigrationFiles(files);
  console.log(JSON.stringify(result, null, 2));
  if (!result.valid) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) runCli();
