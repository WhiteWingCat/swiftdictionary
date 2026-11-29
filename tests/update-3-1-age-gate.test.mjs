import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const index = readFileSync("index.html", "utf8");
const gate = readFileSync("age-gate.js", "utf8");
const migration = readFileSync("supabase/migrations/20261129102028_swiftdictionary_update_3_1_age_16_plus_attestation.sql", "utf8");
const typingQa = readFileSync("typing-qa-mode.js", "utf8");

test("age gate loads before the main app can hydrate an account", () => {
  assert.ok(index.indexOf('age-gate.js?v=3.1.0-age3') < index.indexOf("async function refreshAccount"));
  assert.match(index, /SwiftAgeGate\.ensure\(nextUser, supabaseClient\)/);
  assert.match(index, /if \(!ageEligible\) return/);
  assert.match(index, /latestSession\?\.session\?\.user\?\.id !== nextUser\.id/);
});

test("age confirmation is a first-sign-in self-attestation, not DOB collection", () => {
  assert.match(gate, /I confirm that I am 16 or older/);
  assert.match(gate, /I am under 16/);
  assert.match(gate, /no date of birth or identity document is collected/i);
  assert.doesNotMatch(gate, /dateOfBirth|birth_date|dobInput/i);
});

test("under-16 users are signed out and cannot continue account hydration", () => {
  assert.match(gate, /client\.auth\.signOut\(\{ scope: "local" \}\)/);
  assert.match(index, /if \(!ageEligible\) return/);
  assert.match(index, /latestSession\?\.session\?\.user\?\.id !== nextUser\.id/);
});

test("age dialog is accessible, modal, keyboard-contained and reduced-motion aware", () => {
  assert.match(gate, /role="dialog" aria-modal="true"/);
  assert.match(gate, /aria-labelledby="swiftAgeTitle"/);
  assert.match(gate, /event\.key !== "Tab"/);
  assert.match(gate, /prefers-reduced-motion:reduce/);
  assert.match(gate, /z-index:60000/);
});

test("confirmation is account-scoped and persisted through a restricted RPC", () => {
  assert.match(gate, /from\("user_age_verifications"\)/);
  assert.match(gate, /rpc\("confirm_my_age_eligibility"\)/);
  assert.match(migration, /references auth\.users\(id\) on delete cascade/i);
  assert.match(migration, /enable row level security/i);
  assert.match(migration, /revoke all on table public\.user_age_verifications from anon, authenticated/i);
  assert.match(migration, /grant select on table public\.user_age_verifications to authenticated/i);
  assert.match(migration, /revoke all on function public\.confirm_my_age_eligibility\(\) from public, anon/i);
  assert.match(migration, /grant execute on function public\.confirm_my_age_eligibility\(\) to authenticated/i);
});

test("age gate does not trust browser-supplied user IDs for confirmation", () => {
  assert.match(migration, /v_user_id uuid := auth\.uid\(\)/);
  assert.doesNotMatch(gate, /user_id:\s*user\.id/);
});

test("account-aware modules cannot see a signed-in user before age confirmation resolves", () => {
  const start = index.indexOf("async function refreshAccount");
  const end = index.indexOf("function enqueueAccountRefresh", start);
  const refresh = index.slice(start, end);
  assert.ok(refresh.indexOf("await window.SwiftAgeGate.ensure(nextUser, supabaseClient)") < refresh.indexOf("currentUser = nextUser"));
  assert.match(refresh, /if \(nextUser\) currentUser = null/);
  assert.match(gate, /pendingChecks.get\(user.id\)/);
});

test("Chinese IME composition keystrokes are not intercepted by typed-answer controls", () => {
  const lessonStart = index.indexOf('document.querySelectorAll(".lesson-typed-answer")');
  const lessonEnd = index.indexOf('document.querySelectorAll(".check-lesson-typed-answer")', lessonStart);
  const lessonHandlers = index.slice(lessonStart, lessonEnd);
  assert.ok(lessonHandlers.includes('input.addEventListener("input"'));
  assert.doesNotMatch(lessonHandlers, /addEventListener\("(?:keydown|keypress|keyup)"/);
  assert.doesNotMatch(index, /quizEl\("quizTypedAnswer"\)\.addEventListener\("(?:keydown|keypress|keyup)"/);
  assert.ok(index.includes('quizEl("quizQuestionArea").addEventListener("click"'));
});

test("age-gate and inline application scripts parse as valid JavaScript", () => {
  assert.doesNotThrow(() => new vm.Script(gate), "age-gate.js must parse");
  assert.doesNotThrow(() => new vm.Script(typingQa), "typing-qa-mode.js must parse");
  assert.doesNotMatch(typingQa, /\\\\n/, "QA helper source must not contain escaped newline tokens");
  const inlineScripts = [];
  for (const part of index.split("</script>")) {
    const tagStart = part.lastIndexOf("<script");
    if (tagStart < 0) continue;
    const tag = part.slice(tagStart);
    const tagEnd = tag.indexOf(">");
    if (tagEnd < 0) continue;
    const attributes = tag.slice("<script".length, tagEnd);
    const body = tag.slice(tagEnd + 1);
    if (/\bsrc\s*=/.test(attributes)) continue;
    if (/\btype\s*=/.test(attributes) && !/text\/javascript/i.test(attributes)) continue;
    if (body.trim()) inlineScripts.push(body);
  }
  assert.ok(inlineScripts.length > 0, "expected inline application scripts");
  for (const [i, source] of inlineScripts.entries()) {
    assert.doesNotThrow(() => new vm.Script(source), `inline application script ${i + 1} must parse`);
  }
});
