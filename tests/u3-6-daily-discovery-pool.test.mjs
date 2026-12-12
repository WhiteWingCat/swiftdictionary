import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
const base = read("daily-learning.js");
const tranches = ["01","02","03","04"].map((n) => read(`data/english-daily-learning-u3-6-tranche-${n}.js`));
const sql = read("supabase/migrations/20261212034002_u36_stage_english_catalog.sql");
const malayDiscovery = read("data/languages/english-daily-learning-ms-discovery.js");

function extract(pattern, source) {
  return [...source.matchAll(pattern)].map((match) => match[1]);
}

test("English Daily Discovery rotation contains 186 unique stable IDs", () => {
  const coreStart = base.indexOf("const dailyDiscoveryCoreVocabulary");
  const extraStart = base.indexOf("const dailyDiscoveryAdditionalWords");
  const vocabStart = base.indexOf("const dailyDiscoveryVocabulary");
  const original = [
    ...extract(/id:"(discovery-[^"]+)"/g, base.slice(coreStart, extraStart)),
    ...extract(/\["(discovery-[^"]+)"/g, base.slice(extraStart, vocabStart))
  ];
  const additions = tranches.flatMap((source) => extract(/"id"\s*:\s*"(discovery-[^"]+)"/g, source));
  const all = [...original, ...additions];
  assert.equal(original.length, 93);
  assert.equal(additions.length, 93);
  assert.equal(new Set(all).size, 186);
  assert.match(base, /DAILY_DISCOVERY_SCHEDULE_POOL_SIZE\s*=\s*186/);
});

test("Staging migration and private approval RPC enforce the same 186-item pool", () => {
  assert.match(sql, /rotation_order between 1 and 186/);
  assert.match(sql, /v_discovery_pool_size<>186/);
  assert.match(sql, /v_discovery_pool_size<>186 or pg_catalog\.mod\(v_discovery_pool_size,3\)<>0/);
  assert.match(sql, /'daily_discovery'.*186/s);
});

test("All original English Daily Discovery words retain Malay translation keys", () => {
  const coreStart = base.indexOf("const dailyDiscoveryCoreVocabulary");
  const extraStart = base.indexOf("const dailyDiscoveryAdditionalWords");
  const vocabStart = base.indexOf("const dailyDiscoveryVocabulary");
  const original = [
    ...extract(/id:"(discovery-[^"]+)"/g, base.slice(coreStart, extraStart)),
    ...extract(/\["(discovery-[^"]+)"/g, base.slice(extraStart, vocabStart))
  ];
  const translated = new Set(extract(/"(discovery-[^"]+)"\s*:/g, malayDiscovery));
  assert.equal(original.length, 93);
  assert.deepEqual(original.filter((id) => !translated.has(id)), []);
});

test("New English Daily Discovery tranche records carry inline Malay translations", () => {
  for (const source of tranches) {
    const ids = extract(/"id"\s*:\s*"(discovery-[^"]+)"/g, source);
    for (const id of ids) {
      const start = source.indexOf(`"id":"${id}"`);
      const next = source.indexOf('},{"id":"discovery-', start + 1);
      const record = source.slice(start, next < 0 ? source.length : next);
      for (const field of ['"definitionMs":', '"bodyMs":', '"exampleMs":', '"tipMs":', '"partMs":']) {
        assert.ok(record.includes(field), `${id} is missing ${field}`);
      }
    }
  }
});
