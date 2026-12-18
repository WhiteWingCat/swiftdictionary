import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const read = (path) => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('PWA manifest declares a stable standalone app identity and required icons', async () => {
  const manifest = JSON.parse(await read('manifest.webmanifest'));
  assert.equal(manifest.id, '/');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.scope, '/');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.name, 'SwiftDictionary');
  assert.equal(manifest.prefer_related_applications, false);
  assert.ok(manifest.icons.some((icon) => icon.purpose === 'any' && icon.sizes === 'any'));
  assert.ok(manifest.icons.some((icon) => icon.purpose === 'maskable'));
  const worker = await read('service-worker.js');
  const offline = await read('offline.html');
  for (const dependency of ['js/core/standalone-language-preference.js?v=3.10.0-ja1', 'js/core/ui-localization-loader.js?v=3.10.0-ja1']) {
    assert.ok(offline.includes(dependency), 'offline fallback must load its saved-language/localization dependency');
    assert.ok(worker.includes("'/" + dependency + "'"), 'service worker must precache the exact offline localization dependency');
  }
  assert.ok(worker.includes("'/js/core/ui-localization.js?v=3.10.0-ja4'"), 'the Japanese catalogue must be available to the offline lazy loader');
  for (const icon of manifest.icons) {
    const path = icon.src.split('?')[0].replace(/^\//, '');
    assert.match(await read(path), /<svg\b/);
    assert.ok(worker.includes(icon.src), 'service worker must precache each exact versioned manifest icon URL');
  }
});

test('application shell links the manifest, install UI and versioned PWA assets', async () => {
  const html = await read('index.html');
  const css = await read('pwa.css');
  const headers = await read('_headers');
  const build = await read('build.sh');
  const client = await read('pwa.js');
  const worker = await read('service-worker.js');
  assert.match(html, /rel="manifest" href="\/manifest\.webmanifest"/);
  assert.match(html, /pwa\.css\?v=3\.9\.0-p1/);
  assert.ok(html.includes('pwa.js?v=3.9.0-p3'));
  assert.match(client, /navigator\.serviceWorker\.register\('\/service-worker\.js'/);
  assert.ok(client.includes('watchInstallingWorker(registration.installing)'));
  assert.ok(client.includes("worker.addEventListener('statechange', inspectState)"));
  assert.ok(client.includes('inspectState();'), 'inspect an already-installed worker after attaching the listener');
  assert.ok(worker.includes("self.addEventListener('message'"), 'worker activation is message-driven');
  const installHandler = worker.split("self.addEventListener('install'")[1].split("self.addEventListener('activate'")[0];
  assert.ok(!installHandler.includes('skipWaiting'), 'a new worker must wait for user-approved activation');
  assert.match(worker, /CACHE_NAME = 'swiftdictionary-pwa-shell-v9'/);
  assert.ok(worker.includes("'/pwa.js?v=3.9.0-p3'"));
  assert.ok(!client.includes('registration.update()'), 'avoid a duplicate forced service-worker update check on every page load');
  assert.match(worker, /'\/pwa\.css\?v=3\.9\.0-p1'/);
  assert.ok(worker.includes("'/pwa.js?v=3.9.0-p3'"));
  assert.match(html, /id="pwaInstallButton"/);
  assert.match(html, /aria-hidden="true">↓<\/span>/);
  assert.match(html, /role="region" aria-label="SwiftDictionary update available"/);
  assert.match(html, /id="pwaHelpDialog"/);
  assert.match(html, /id="pwaUpdateButton"/);
  assert.match(html, /More tools/);
  assert.match(html, /edge:\/\/apps/);
  assert.match(html, /Cast, save and share/);
  assert.match(html, /Uninstall SwiftDictionary/);
  assert.match(html, /Applying it reloads this page/);
  assert.match(css, /#pwaHelpDialog\[hidden\]\{display:none!important\}/);
  assert.match(headers, /X-Content-Type-Options: nosniff/);
  assert.match(headers, /Referrer-Policy: strict-origin-when-cross-origin/);
  assert.match(headers, /\/service-worker\.js[\s\S]*?Cache-Control: no-cache, no-store, must-revalidate/);
  assert.match(headers, /\/manifest\.webmanifest[\s\S]*?Content-Type: application\/manifest\+json/);
  assert.doesNotMatch(build, /rm -f[^\n]*pwa\.js|rm -rf[^\n]*icons/);
});

test('PWA client and service worker scripts parse as JavaScript', async () => {
  new vm.Script(await read('pwa.js'));
  new vm.Script(await read('service-worker.js'));
});

test('service worker caches only explicit public assets and uses a network-only navigation fallback', async () => {
  const source = await read('service-worker.js');
  const handlers = {};
  const cacheEntries = new Map([['/offline.html', 'offline fallback'], ['/pwa.js?v=3.9.0-p3', 'cached pwa js'], ['/js/core/standalone-language-preference.js?v=3.10.0-ja1', 'cached language preference'], ['/js/core/ui-localization-loader.js?v=3.10.0-ja1', 'cached localization loader'], ['/js/core/ui-localization.js?v=3.10.0-ja4', 'cached UI localization']]);
  let precached = [];
  let networkCalls = 0;
  let navigationFetchOptions = null;
  let skipWaitingCalls = 0;
  let claimed = false;
  const cache = {
    addAll: async (urls) => { precached = [...urls]; },
    match: async (key) => cacheEntries.get(typeof key === 'string' ? key : new URL(key.url).pathname + new URL(key.url).search),
    put: async (key, value) => cacheEntries.set(new URL(key.url).pathname + new URL(key.url).search, value)
  };
  const cacheNames = ['swiftdictionary-pwa-shell-v1', 'other-app-cache'];
  const cachesApi = {
    open: async () => cache,
    keys: async () => cacheNames,
    delete: async (name) => { cacheNames.splice(cacheNames.indexOf(name), 1); return true; }
  };
  const self = {
    location: { origin: 'https://swiftdictionary.pages.dev' },
    navigator: { onLine: true },
    clients: { claim: async () => { claimed = true; } },
    skipWaiting: () => { skipWaitingCalls += 1; },
    addEventListener: (name, callback) => { handlers[name] = callback; }
  };
  const context = vm.createContext({
    self,
    caches: cachesApi,
    URL,
    Set,
    Promise,
    fetch: async (_request, options) => { networkCalls += 1; navigationFetchOptions = options || null; throw new Error('offline'); },
    Response: { error: () => 'network error response' }
  });
  vm.runInContext(source, context);

  let installPromise;
  handlers.install({ waitUntil: (promise) => { installPromise = promise; } });
  await installPromise;
  assert.equal(new Set(precached).size, precached.length, 'service worker precache URLs must be unique');
  assert.ok(precached.includes('/offline.html'));
  assert.ok(precached.includes('/js/core/standalone-language-preference.js?v=3.10.0-ja1'));
  assert.ok(precached.includes('/js/core/ui-localization-loader.js?v=3.10.0-ja1'));
  assert.ok(precached.includes('/js/core/ui-localization.js?v=3.10.0-ja4'));
  assert.ok(precached.includes('/pwa.js?v=3.9.0-p3'));
  assert.ok(precached.includes('/manifest.webmanifest'));
  assert.ok(!precached.includes('/index.html'), 'the HTML application shell must remain network-only');
  assert.ok(!precached.some((path) => /supabase|auth|profile|saved|progress|session|entitlement|rest\/v1/i.test(path)));

  let activatePromise;
  handlers.activate({ waitUntil: (promise) => { activatePromise = promise; } });
  await activatePromise;
  assert.equal(claimed, true);
  assert.deepEqual(cacheNames, ['other-app-cache']);

  handlers.message({ data: { type: 'SKIP_WAITING' } });
  assert.equal(skipWaitingCalls, 1);

  const privateRequest = { request: { method: 'GET', mode: 'cors', url: 'https://swiftdictionary.pages.dev/supabase-config.js' } };
  handlers.fetch(privateRequest);
  assert.equal(privateRequest.responsePromise, undefined);

  const alteredVersionRequest = { request: { method: 'GET', mode: 'cors', url: 'https://swiftdictionary.pages.dev/pwa.js?v=untrusted' } };
  handlers.fetch(alteredVersionRequest);
  assert.equal(alteredVersionRequest.responsePromise, undefined);

  const postRequest = { request: { method: 'POST', mode: 'cors', url: 'https://swiftdictionary.pages.dev/api/write' } };
  handlers.fetch(postRequest);
  assert.equal(postRequest.responsePromise, undefined);

  const externalSupabaseRequest = { request: { method: 'GET', mode: 'cors', url: 'https://pzymiesazmpyvnfvsbsc.supabase.co/rest/v1/saved_words' } };
  handlers.fetch(externalSupabaseRequest);
  assert.equal(externalSupabaseRequest.responsePromise, undefined);

  const assetRequest = {
    request: { method: 'GET', mode: 'cors', url: 'https://swiftdictionary.pages.dev/pwa.js?v=3.9.0-p3' },
    respondWith(promise) { this.responsePromise = promise; }
  };
  handlers.fetch(assetRequest);
  assert.equal(await assetRequest.responsePromise, 'cached pwa js');
  const offlineLoaderRequest = {
    request: { method: 'GET', mode: 'cors', url: 'https://swiftdictionary.pages.dev/js/core/ui-localization-loader.js?v=3.10.0-ja1' },
    respondWith(promise) { this.responsePromise = promise; }
  };
  handlers.fetch(offlineLoaderRequest);
  assert.equal(await offlineLoaderRequest.responsePromise, 'cached localization loader');
  const offlineLocalizationRequest = {
    request: { method: 'GET', mode: 'cors', url: 'https://swiftdictionary.pages.dev/js/core/ui-localization.js?v=3.10.0-ja4' },
    respondWith(promise) { this.responsePromise = promise; }
  };
  handlers.fetch(offlineLocalizationRequest);
  assert.equal(await offlineLocalizationRequest.responsePromise, 'cached UI localization');
  assert.equal(networkCalls, 0);

  const navigationRequest = {
    request: { method: 'GET', mode: 'navigate', url: 'https://swiftdictionary.pages.dev/' },
    respondWith(promise) { this.responsePromise = promise; }
  };
  handlers.fetch(navigationRequest);
  assert.equal(await navigationRequest.responsePromise, 'offline fallback');
  assert.equal(networkCalls, 1);
  assert.equal(navigationFetchOptions?.cache, 'no-store', 'navigation must bypass the browser HTTP cache so stale HTML cannot mask the offline fallback');

  self.navigator.onLine = false;
  const explicitlyOfflineNavigation = {
    request: { method: 'GET', mode: 'navigate', url: 'https://swiftdictionary.pages.dev/' },
    respondWith(promise) { this.responsePromise = promise; }
  };
  handlers.fetch(explicitlyOfflineNavigation);
  assert.equal(await explicitlyOfflineNavigation.responsePromise, 'offline fallback');
  assert.equal(networkCalls, 1, 'known-offline navigation should use the precached fallback without attempting a network fetch');
});

test('README and in-app release notes describe the same U3.10 Japanese translation release candidate', async () => {
  const notes = JSON.parse(await read('data/release-notes.json'));
  const loader = await read('release-notes.js');
  const html = await read('index.html');
  const readme = await read('README.md');
  assert.equal(notes.currentVersion, '3.10.0');
  for (const section of ['added', 'changed', 'fixed', 'removed']) {
    assert.ok(Array.isArray(notes.sections?.[section]), 'release notes must include the ' + section + ' section');
  }
  assert.ok(loader.includes('data/release-notes.json?v=3.10.0'), 'release notes loader cache key must match current version');
  assert.ok(html.includes('release-notes.js?v=3.10.0-r1'), 'HTML must load the current release-notes script');
  assert.ok(readme.startsWith('# SwiftDictionary — Update 3.10.0 Release Candidate'), 'README must lead with the current release candidate');
  assert.match(notes.intro, /Japanese as an optional translation target/i);
  assert.match(notes.intro, /English and Simplified Chinese Dictionary translation coverage is complete/i);
  assert.match(notes.intro, /all three Dictionary courses have complete Japanese translation coverage/i);
  assert.match(readme, /2,414 fully translated entries \/ 2,414/);
  assert.match(readme, /1710 fully translated entries \/ 1,710/);
  assert.match(readme, /3,848 fully translated entries \/ 3,848/);
  assert.match(readme, /3,029\/3,029 senses/);
  assert.match(readme, /1849\/1,849 senses/);
  assert.match(readme, /3,870\/3,870 senses/);
  const dictionaryCoverage = notes.sections.fixed.find(item => item.includes("fully translated"));
  assert.ok(dictionaryCoverage, "in-app release notes must disclose entry- and sense-level Dictionary coverage");
  assert.ok(dictionaryCoverage.includes("1,710/1,710") || dictionaryCoverage.includes("1,710 fully translated"), "in-app notes must disclose complete Chinese entry coverage");
  assert.ok(dictionaryCoverage.includes("3,848/3,848") && dictionaryCoverage.includes("3,870/3,870"), "in-app notes must disclose complete Malay entry and sense coverage");
});
