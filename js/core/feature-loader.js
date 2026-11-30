/* SwiftDictionary U3.2 — idempotent on-demand feature asset loader.
 * Classic scripts are intentional during the first extraction so legacy
 * top-level lexical bindings remain visible to feature runtimes.
 */
(() => {
  "use strict";

  const definitions = Object.freeze({
    dailyLearning: Object.freeze({
      styles: Object.freeze(["lessons-ui.css?v=3.1.0-p3"]),
      scripts: Object.freeze(["daily-learning.js?v=3.2.0-p1"]),
      requiresContentPackages: true
    }),
    lessons: Object.freeze({
      styles: Object.freeze(["lessons-ui.css?v=3.1.0-p3"]),
      scripts: Object.freeze([
        "lesson-typing-practice.js?v=3.1.0-p3",
        "permanent-lesson-confirmation.js?v=2.8.0-r1",
        "lessons.js?v=3.2.0-p1",
        "lesson-topic-highlights.js?v=2.7.0-r7"
      ]),
      requiresContentPackages: true
    }),
    quiz: Object.freeze({
      scripts: Object.freeze(["quiz-typing-practice.js?v=3.1.0-p6", "quiz.js?v=3.2.0-p2"]),
      requiresContentPackages: false
    }),
    flashcards: Object.freeze({
      scripts: Object.freeze(["flashcards.js?v=3.2.0-p1"]),
      requiresContentPackages: true
    }),
    collections: Object.freeze({
      scripts: Object.freeze(["favorite-collections.js?v=3.2.0-p1"]),
      requiresContentPackages: false
    }),
    strokeOrder: Object.freeze({
      scripts: Object.freeze(["https://cdn.jsdelivr.net/npm/hanzi-writer@3.7.3/dist/hanzi-writer.min.js"]),
      requiresContentPackages: false
    })
  });

  const loadedStyles = new Set();
  const loadingStyles = new Map();
  const loadedScripts = new Set();
  const loadingScripts = new Map();
  const loadedFeatures = new Set();
  const loadingFeatures = new Map();

  let contentPackagesReadyPromise = null;

  function waitForContentPackages() {
    if (window.SWIFT_CONTENT_PACKAGES?.get?.("en")) return Promise.resolve();
    if (contentPackagesReadyPromise) return contentPackagesReadyPromise;

    contentPackagesReadyPromise = new Promise((resolve, reject) => {
      let timeoutId = null;
      const onReady = () => {
        if (!window.SWIFT_CONTENT_PACKAGES?.get?.("en")) return;
        cleanup();
        resolve();
      };
      const cleanup = () => {
        if (timeoutId !== null) window.clearTimeout(timeoutId);
        window.removeEventListener("swiftdictionary:content-packages-ready", onReady);
      };

      timeoutId = window.setTimeout(() => {
        cleanup();
        reject(new Error("Learning content packages are taking too long to load."));
      }, 15000);
      window.addEventListener("swiftdictionary:content-packages-ready", onReady);
      onReady();
    }).catch(error => {
      contentPackagesReadyPromise = null;
      throw error;
    });

    return contentPackagesReadyPromise;
  }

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
    if (loadedFeatures.has(featureName)) return Promise.resolve();
    if (loadingFeatures.has(featureName)) return loadingFeatures.get(featureName);

    const promise = (async () => {
      const styleLoads = Promise.all((definition.styles || []).map(loadStyle));
      if (definition.requiresContentPackages) {
        await Promise.all([waitForContentPackages(), styleLoads]);
      } else if ((definition.styles || []).length) {
        await styleLoads;
      }
      for (const src of definition.scripts) await loadScript(src);
      loadedFeatures.add(featureName);
    })();

    const tracked = promise.catch(error => {
      loadingFeatures.delete(featureName);
      throw error;
    }).finally(() => {
      if (loadedFeatures.has(featureName)) loadingFeatures.delete(featureName);
    });

    loadingFeatures.set(featureName, tracked);
    return tracked;
  }

  window.SwiftDictionaryFeatureLoader = Object.freeze({
    load,
    loadScript,
    isLoaded: featureName => loadedFeatures.has(featureName)
  });
})();
