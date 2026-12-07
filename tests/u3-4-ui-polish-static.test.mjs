import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = p => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const shell = read("index.html"), skin = read("ui-polish.css");
test("shell loads consolidated Dictionary theme with cache-busted stylesheet", () => {
  assert.match(shell, /ui-polish\\.css\\?v=3\\.4\\.0-p9/);
  assert.match(shell, /u3\\.4-ui-polish-09/);
});
test("shared stylesheet uses the actual Dictionary page palette", () => {
  for (const q of [
    "--sd-dict-panel", "--sd-dict-raised", "--sd-dict-control", "--sd-dict-tile",
    "#1d3558 0%,#29365f 55%,#342d50 100%",
    "#355b8a 0%,#3d5285 58%,#514274 100%",
    "linear-gradient(135deg,#426da3,#51457d)"
  ]) assert.ok(skin.includes(q), q);
});
test("all requested shared and standalone surfaces are themed", () => {
  for (const q of [
    "#globalCourseControls", ".sd-language-listbox", ".account-menu", ".premium-plan-trigger", "#accountDialog .modal",
    "#preferencesPage .profile-card", "#preferencesPage .daily-preferences",
    ".sd-premium-page .premium-hero", ".premium-comparison",
    ".swift-auth-loading-card", ".swift-about-dialog", ".swift-release-dialog",
    ".swift-release-section", "#swiftDictionaryToast", "#preferenceRefreshToast",
    ".sd-feedback-page .feedback-select-options", ".sd-legal-page .notice",
    ".sd-standalone-page .panel"
  ]) assert.ok(skin.includes(q), q);
  assert.match(skin, /prefers-reduced-motion/);
  assert.ok(skin.includes("background:var(--sd-dict-panel)"));
  assert.ok(skin.includes("background-attachment:fixed"));
  assert.ok(skin.includes("body .swift-release-dialog .swift-release-intro"));
  assert.ok(skin.includes("body .swift-release-dialog .swift-release-close"));
  assert.ok(skin.includes("border-radius:12px"));
});
test("all standalone pages use the p9 shared stylesheet revision", () => {
  for (const p of ["premium-plan.html", "feedback.html", "terms.html", "data-sources.html"])
    assert.match(read(p), /ui-polish\\.css\\?v=3\\.4\\.0-p9/);
});
test("feedback dropdown and original form controls remain", () => {
  const s = read("feedback.html");
  for (const q of ['id="feedbackForm"', 'id="kindTrigger"', 'id="kindOptions"', 'id="copyBtn"', 'type="submit"'])
    assert.ok(s.includes(q), q);
});
