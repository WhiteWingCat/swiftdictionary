#!/usr/bin/env node
/* Generate runtime-sized language slices from the canonical Malay translation sources.
 * Run after editing either source file; generated slices are committed with the source.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const root = path.resolve(__dirname, "..");
const languagesDir = path.join(root, "data", "languages");

function readAssignedJson(fileName, variableName) {
  const source = fs.readFileSync(path.join(languagesDir, fileName), "utf8");
  const marker = `window.${variableName} = `;
  const markerIndex = source.indexOf(marker);
  if (markerIndex < 0) throw new Error(`Could not find ${variableName} in ${fileName}`);
  const start = markerIndex + marker.length;
  const end = source.lastIndexOf(";");
  if (end < start) throw new Error(`Could not find the end of ${variableName} in ${fileName}`);
  return JSON.parse(source.slice(start, end).trim());
}

function write(fileName, contents) {
  fs.writeFileSync(path.join(languagesDir, fileName), contents + "\n", "utf8");
}

const dictionary = readAssignedJson("malay-dictionary-translations.js", "SWIFT_DICTIONARY_MS_TRANSLATIONS");
for (const code of ["en", "zh"]) {
  const metadata = Object.fromEntries(Object.entries(dictionary).filter(([key]) => key !== "languages"));
  const contents = `/* Generated runtime slice from malay-dictionary-translations.js; edit the source and run scripts/generate-content-chunks.mjs. */
(() => {
  const current = window.SWIFT_DICTIONARY_MS_TRANSLATIONS || {};
  const languages = current.languages || {};
  Object.assign(current, ${JSON.stringify(metadata)});
  current.languages = { ...languages, ${code}: ${JSON.stringify(dictionary.languages?.[code] || {})} };
  window.SWIFT_DICTIONARY_MS_TRANSLATIONS = current;
})();`;
  write(`malay-dictionary-translations-${code}.js`, contents);
}

const support = readAssignedJson("malay-learning-support-translations.js", "SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS");
const supportMetadata = Object.fromEntries(Object.entries(support).filter(([key]) => !["lessons", "quiz", "flashcards"].includes(key)));
for (const feature of ["lessons", "quiz", "flashcards"]) {
  const contents = `/* Generated runtime slice from malay-learning-support-translations.js; edit the source and run scripts/generate-content-chunks.mjs. */
(() => {
  const current = window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS || {};
  Object.assign(current, ${JSON.stringify(supportMetadata)});
  current.${feature} = ${JSON.stringify(support[feature] || {})};
  window.SWIFT_MALAY_LEARNING_SUPPORT_TRANSLATIONS = current;
})();`;
  write(`malay-learning-support-${feature}.js`, contents);
}

process.stdout.write("Generated five language-specific Malay runtime slices.\n");
