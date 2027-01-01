/* SwiftDictionary U3.2 — idempotent on-demand feature asset loader.
 * Classic scripts are intentional during the first extraction so legacy
 * top-level lexical bindings remain visible to feature runtimes.
 */
(() => {
  "use strict";

  const definitions = Object.freeze({
    dailyLearning: Object.freeze({
      styles: Object.freeze(["lessons-ui.css?v=4.0.0-ja1"]),
      scripts: Object.freeze(["daily-learning.js?v=3.10.0-ja55"]),
      contentFeature: "dailyLearning"
    }),
    lessons: Object.freeze({
      styles: Object.freeze(["lessons-ui.css?v=4.0.0-ja1"]),
      scripts: Object.freeze([
        "lesson-typing-practice.js?v=3.1.0-p4",
        "permanent-lesson-confirmation.js?v=2.8.0-r5",
        "lessons.js?v=4.0.0-ja-preview1",
        "lesson-topic-highlights.js?v=2.7.0-r7"
      ]),
      contentFeature: "lessons"
    }),
    quiz: Object.freeze({
      styles: Object.freeze(["quiz-ui.css?v=3.4.0-p5"]),
      scripts: Object.freeze(["permanent-lesson-confirmation.js?v=2.8.0-r5", "quiz-typing-practice.js?v=3.1.0-p6", "quiz.js?v=3.10.0-ja55"]),
      contentFeature: "quiz"
    }),
    flashcards: Object.freeze({
      scripts: Object.freeze(["flashcards.js?v=3.10.0-ja55", "games.js?v=3.10.0-ja55"]),
      contentFeature: "flashcards"
    }),
    collections: Object.freeze({
      scripts: Object.freeze(["favorite-collections.js?v=3.2.1-p3"])
    }),
    dashboard: Object.freeze({
      styles: Object.freeze(["dashboard-ui.css?v=3.4.0-p9"]),
      scripts: Object.freeze(["dashboard.js?v=3.10.0-ja55"])
    }),
    strokeOrder: Object.freeze({
      scripts: Object.freeze(["https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.3/dist/hanzi-writer.min.js"])
    })
  });

  const loadedStyles = new Set();
  const loadingStyles = new Map();
  const loadedScripts = new Set();
  const loadingScripts = new Map();
  const loadedFeatures = new Set();
  const loadingFeatures = new Map();

  function loadStyle(href) {
    if (loadedStyles.has(href)) return Promise.resolve();
    if (loadingStyles.has(href)) return loadingStyles.get(href);

    const promise = new Promise((resolve, reject) => {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.dataset.swiftFeatureStyle = href;
      link.onload = () => {
        loadedStyles.add(href);
        loadingStyles.delete(href);
        resolve();
      };
      link.onerror = () => {
        link.remove();
        loadingStyles.delete(href);
        reject(new Error("The feature stylesheet could not be downloaded."));
      };
      document.head.appendChild(link);
    });

    loadingStyles.set(href, promise);
    return promise;
  }

  function loadScript(src) {
    if (loadedScripts.has(src)) return Promise.resolve();
    if (loadingScripts.has(src)) return loadingScripts.get(src);

    const promise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = false;
      script.dataset.swiftFeatureScript = src;
      script.onload = () => {
        loadedScripts.add(src);
        loadingScripts.delete(src);
        resolve();
      };
      script.onerror = () => {
        script.remove();
        loadingScripts.delete(src);
        reject(new Error("The feature script could not be downloaded."));
      };
      document.head.appendChild(script);
    });

    loadingScripts.set(src, promise);
    return promise;
  }

  function load(featureName) {
    const definition = definitions[featureName];
    if (!definition) return Promise.reject(new Error("Unknown SwiftDictionary feature."));
    const languageCode = window.SWIFT_ACTIVE_COURSE || "en";
    const translationCode = window.SWIFT_ACTIVE_TRANSLATION || "en";
    const requestKey = [featureName, languageCode, translationCode].join(":");
    if (loadingFeatures.has(requestKey)) return loadingFeatures.get(requestKey);

    const promise = (async () => {
      const styleLoads = Promise.all((definition.styles || []).map(loadStyle));
      const runtimeMustPrecedeContent = featureName === "dailyLearning";
      if (runtimeMustPrecedeContent) {
        for (const src of definition.scripts) await loadScript(src);
      }
      if (definition.contentFeature) {
        const contentLoader = window.SwiftDictionaryContentLoader;
        if (!contentLoader?.ensure) throw new Error("The language content loader is unavailable.");
        await Promise.all([
          contentLoader.ensure(languageCode, definition.contentFeature, translationCode),
          styleLoads
        ]);
      } else if ((definition.styles || []).length) {
        await styleLoads;
      }
      if (loadedFeatures.has(featureName)) return;
      if (!runtimeMustPrecedeContent) {
        for (const src of definition.scripts) await loadScript(src);
      }
      loadedFeatures.add(featureName);
    })();

    const tracked = promise.catch(error => {
      loadingFeatures.delete(requestKey);
      throw error;
    }).finally(() => {
      if (loadedFeatures.has(featureName)) loadingFeatures.delete(requestKey);
    });

    loadingFeatures.set(requestKey, tracked);
    return tracked;
  }

  window.SwiftDictionaryFeatureLoader = Object.freeze({
    load,
    loadScript,
    isLoaded: featureName => loadedFeatures.has(featureName)
  });
})();
