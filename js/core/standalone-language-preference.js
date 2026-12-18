/* U3.10 — standalone information-page translation preference bridge.
 * This reads only the existing display-language preference. It does not register
 * Japanese as a learning course or enable Japanese content packages.
 */
(() => {
  "use strict";
  try {
    const preferences = JSON.parse(localStorage.getItem("swiftdictionary-course-preferences") || "{}");
    window.SWIFT_ACTIVE_TRANSLATION = preferences.translation_language === "ja" ? "ja" : "en";
  } catch {
    window.SWIFT_ACTIVE_TRANSLATION = "en";
  }
})();
