/* U3.6 English Lessons tranche 05 — Malaysian Standard Malay translations; machine-assisted draft. */
(() => {
  const root=window.SWIFT_LESSON_TRANSLATIONS_MS||{};
  const additions=window.SWIFT_ENGLISH_LESSON_MS_TRANCHE_05||{};
  for(const id of Object.keys(additions)) if(root.en?.[id]) throw new Error("Duplicate Malay lesson translation: "+id);
  window.SWIFT_LESSON_TRANSLATIONS_MS=Object.freeze({...root,en:Object.freeze({...root.en,...additions})});
})();
