const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const read = relative => fs.readFileSync(path.join(root, relative), "utf8");
const html = read("index.html");
const featureLoader = read("js/core/feature-loader.js");
const contentLoader = read("js/core/content-loader.js");
const contentAssets = contentLoader.slice(contentLoader.indexOf("const assets"), contentLoader.indexOf("function loadScript"));
const build = read("build.sh");
const headers = read("_headers");

test("Cloudflare Pages revalidates HTML and never caches the generated Supabase config", () => {
  assert.match(headers, /^\/\n  Cache-Control: no-cache, must-revalidate/m);
  assert.match(headers, /^\/\*\.html\n  Cache-Control: no-cache, must-revalidate/m);
  assert.match(headers, /\/supabase-config\.js\n  ! Cache-Control\n  Cache-Control: no-store/m);
  assert.ok(headers.indexOf("/supabase-config.js") > headers.indexOf("/*.js"),
    "the Supabase config exception must follow the general JavaScript rule");
  assert.doesNotMatch(headers, /^\/\*\n\s+Cache-Control:/m,
    "do not apply public immutable caching to every route");
});

test("all browser-cached JavaScript, CSS and public content URLs are explicitly versioned", () => {
  const refs = [
    ...[...html.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g)].map(match => match[1]),
    ...[...featureLoader.matchAll(/["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g)].map(match => match[1]),
    ...[...contentAssets.matchAll(/["']([^"']+\.(?:js|css)(?:\?[^"']*)?)["']/g)].map(match => match[1])
  ].filter(ref => !ref.startsWith("https://") && !ref.startsWith("//"));
  const unversioned = [...new Set(refs)].filter(ref =>
    !ref.endsWith("supabase-config.js") && !/[?&]v=[^&"']+/.test(ref)
  );
  assert.deepEqual(unversioned, [],
    "every immutable-cache asset must have a version query token; update it whenever the asset changes");
  assert.match(headers, /^\/\*\.js\n  Cache-Control: public, max-age=31536000, immutable/m);
  assert.match(headers, /^\/\*\.css\n  Cache-Control: public, max-age=31536000, immutable/m);
  assert.match(headers, /^\/\*\.svg\n  Cache-Control: public, max-age=31536000, immutable/m);
  assert.match(html, /href="favicon\.svg\?v=[^"]+"/);
  assert.match(html, /url\("banner\.svg\?v=[^"]+"\)/);
  assert.doesNotMatch(headers, /^\/(?:js|data)\/\*\n\s+Cache-Control:/m,
    "the /*.js splat already covers nested JS assets; avoid overlapping Cache-Control rules");
});

test("the production Pages build preserves the _headers policy file", () => {
  assert.doesNotMatch(build, /rm\s+-f[^\n]*_headers/);
  assert.doesNotMatch(build, /rm\s+-rf[^\n]*_headers/);
});
