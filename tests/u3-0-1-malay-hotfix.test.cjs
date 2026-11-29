const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");

test("Malay dictionary remains selected after signed-in preference hydration", () => {
  const html = read("index.html");
  assert.match(html, /if \(code === "ms" && Array\.isArray\(window\.SWIFT_MALAY_DICTIONARY\)\) return window\.SWIFT_MALAY_DICTIONARY;/);
  assert.match(html, /words = dictionaryEntriesFor\(course\);/);
  assert.match(html, /course=learning;[\s\S]{0,250}words=dictionaryEntriesFor\(course\);/);
});

test("Malay saved words retain their course identity and Dashboard catalogue", () => {
  const html = read("index.html");
  assert.match(html, /if \(storedCourse === "ms"\) return "ms";/);
  assert.match(html, /renderGroup\("ms","favoriteMalayGrid"\)/);
  assert.match(html, /const catalogue = dictionaryEntriesFor\(code\);/);
  assert.match(html, /saved\.clear\(\);[\s\S]{0,400}correctlyClassifiedSavedWords\.forEach\(row =>/);
  assert.match(html, /persistSaved\(\);[\s\S]{0,100}if \(activeWord\) updateSaveButton\(\);/);
});

test("Malay permanent lesson runtime accepts the full lesson lifecycle", () => {
  const migration = read("supabase/migrations/20261129100000_swiftdictionary_update_3_0_1_malay_course_runtime.sql");
  for (const fragment of [
    "saved_words_course_check",
    "lesson_practice_attempts_learning_language_check",
    "private.guard_lesson_progress_insert",
    "public.complete_permanent_lesson_for_language",
    "private.record_completed_lesson_practice_result_for_language_impl",
    "private.record_my_lesson_practice_attempt_impl"
  ]) assert.ok(migration.includes(fragment), "Missing migration support: " + fragment);
  assert.equal((migration.match(/not in \('en','zh','ms'\)/g) || []).length, 4);
  assert.doesNotMatch(migration, /delete\s+from\s+(public\.)?saved_words/i);
});

test("Malay lesson package bootstrap includes all authored lesson difficulty groups", () => {
  const bootstrap = read("js/core/legacy-content-bootstrap.js");
  const lessons = read("data/malay-lessons.js");
  assert.match(bootstrap, /source\.ms\s*=\s*\{/);
  assert.match(bootstrap, /lessons:\s*collectLessons\(window\.SWIFT_MALAY_LESSONS\)/);
  for (const difficulty of ["beginner", "intermediate", "advanced"]) {
    assert.match(lessons, new RegExp(difficulty + ":"));
  }
});

test("README preserves the 3.0.1 Malay release history after the 3.1.1 What's New rollover", () => {
  const readme = read("README.md").toLowerCase();
  const release = JSON.parse(read("data/release-notes.json"));
  assert.equal(release.currentVersion, "3.1.1");
  assert.match(readme, /update 3\.0\.1 — malay course reliability/);
  assert.match(readme, /favorite words/);
  assert.match(readme, /permanent lessons/);
  const latest = JSON.stringify(release.sections).toLowerCase();
  assert.match(latest, /simplified chinese/);
  assert.match(latest, /submitted typed answer/);
});
