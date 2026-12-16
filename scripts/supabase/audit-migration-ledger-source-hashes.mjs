import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const snapshotPath = path.join(root, "tests/fixtures/supabase-migration-ledger-snapshot-2026-12-16.json");
const snapshot = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));
const allowed = new Map(snapshot.allowedMismatches.map(item => [`${item.environment}:${item.version}:${item.name}`, item.reason]));
const errors = [];
const observedAllowed = new Set();
const report = {};

for (const [environment, rows] of Object.entries(snapshot.environments)) {
  const checked = [];
  const mismatches = [];
  const missingSources = [];
  const unavailableHashes = [];
  for (const row of rows) {
    if (!row.local_path) continue;
    const filePath = path.join(root, row.local_path);
    if (!fs.existsSync(filePath)) {
      missingSources.push({ version: row.version, name: row.name, path: row.local_path });
      continue;
    }
    if (!row.statement_md5) {
      unavailableHashes.push({ version: row.version, name: row.name });
      continue;
    }
    const localSql = fs.readFileSync(filePath, "utf8");
    const localHash = createHash("md5").update(localSql).digest("hex");
    const item = { version: row.version, name: row.name, localVersion: row.local_version, expected: row.statement_md5, actual: localHash };
    checked.push(item);
    if (localHash !== row.statement_md5) mismatches.push(item);
  }
  for (const item of mismatches) {
    const key = `${environment}:${item.version}:${item.name}`;
    if (!allowed.has(key)) errors.push(`${environment} ${item.version} ${item.name}: source hash mismatch not yet classified`);
    else observedAllowed.add(key);
  }
  report[environment] = {
    ledgerRows: rows.length,
    localSourceRows: rows.filter(row => row.local_path).length,
    hashChecked: checked.length,
    exactMatches: checked.length - mismatches.length,
    sourceMismatches: mismatches,
    missingLocalFiles: missingSources,
    hashesUnavailable: unavailableHashes
  };
}

for (const key of allowed.keys()) {
  if (!observedAllowed.has(key)) errors.push("Stale source-mismatch allowlist entry: " + key);
}

console.log(JSON.stringify({ snapshotDate: snapshot.snapshotDate, report, errors }, null, 2));
if (errors.length) process.exitCode = 1;
