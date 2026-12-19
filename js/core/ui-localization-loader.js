/* U3.10 — load the Japanese UI catalogue only when Japanese is selected.
 * The small loader remains available on every page; the 73 KB catalogue is fetched
 * only for Japanese UI sessions. Existing language-change events activate it later.
 */
(() => {
  "use strict";
  const localizationSource = "js/core/ui-localization.js?v=3.10.0-ja55";
  let loading = false;

  function isJapaneseSelected() {
    if (window.SWIFT_ACTIVE_TRANSLATION === "ja") return true;
    try {
      const preferences = JSON.parse(localStorage.getItem("swiftdictionary-course-preferences") || "{}");
      return preferences.translation_language === "ja";
    } catch {
      return false;
    }
  }

  function ensureJapaneseLocalization() {
    if (!isJapaneseSelected() || window.SwiftUILocalization || loading) return;
    loading = true;
    const script = document.createElement("script");
    script.src = localizationSource;
    script.async = false;
    script.onload = () => {
      loading = false;
      window.SwiftUILocalization?.apply?.();
    };
    script.onerror = () => { loading = false; };
    (document.head || document.body || document.documentElement).appendChild(script);
  }

  window.addEventListener("swiftdictionary:translation-changed", ensureJapaneseLocalization);
  ensureJapaneseLocalization();
})();
