import fs from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";

const root = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(root, "tests/fixtures/supabase-migration-ledger-snapshot-2026-12-16.json"), "utf8"));
const snapshotDir = path.join(root, "mdr/docs/engineering/migration-history-snapshots");
const operators = ["#>>", "!~*", "->>", "#>", "!~", "~*", "::", ":=", "<=", ">=", "<>", "!=", "||", "->", "=>", "@>", "<@", "?|", "?&", "&&", "<<", ">>", ".."];

function tokenizeSql(sql) {
  const tokens = [];
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];
    if (/\s/.test(ch)) { i += 1; continue; }
    if (ch === "-" && next === "-") {
      i += 2;
      while (i < sql.length && sql[i] !== "\n") i += 1;
      continue;
    }
    if (ch === "/" && next === "*") {
      i += 2;
      let depth = 1;
      while (i < sql.length && depth > 0) {
        if (sql[i] === "/" && sql[i + 1] === "*") { depth += 1; i += 2; }
        else if (sql[i] === "*" && sql[i + 1] === "/") { depth -= 1; i += 2; }
        else i += 1;
      }
      if (depth !== 0) throw new Error("Unterminated SQL block comment");
      continue;
    }
    if (ch === "'" || ch === '"') {
      const quote = ch;
      const start = i++;
      let closed = false;
      while (i < sql.length) {
        if (sql[i] === quote && sql[i + 1] === quote) { i += 2; continue; }
        if (sql[i] === quote) { i += 1; closed = true; break; }
        if (sql[i] === "\\" && quote === "'" && i + 1 < sql.length) { i += 2; continue; }
        i += 1;
      }
      if (!closed) throw new Error("Unterminated SQL quoted token");
      tokens.push((quote === "'" ? "S:" : "Q:") + sql.slice(start, i));
      continue;
    }
    if (ch === "$") {
      const tag = sql.slice(i).match(/^\$[A-Za-z_][A-Za-z0-9_]*\$|^\$\$/)?.[0];
      if (tag) {
        const end = sql.indexOf(tag, i + tag.length);
        if (end < 0) throw new Error("Unterminated SQL dollar-quoted body");
        const bodyTokens = tokenizeSql(sql.slice(i + tag.length, end));
        tokens.push("D:" + tag + ":" + bodyTokens.join("\u001f"));
        i = end + tag.length;
        continue;
      }
    }
    if (/[A-Za-z_\u0080-\uFFFF]/.test(ch)) {
      const start = i++;
      while (i < sql.length && /[A-Za-z0-9_$\u0080-\uFFFF]/.test(sql[i])) i += 1;
      tokens.push("I:" + sql.slice(start, i).toLowerCase());
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(next || ""))) {
      const match = sql.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/);
      tokens.push("N:" + match[0]);
      i += match[0].length;
      continue;
    }
    const op = operators.find(candidate => sql.startsWith(candidate, i));
    if (op) { tokens.push("O:" + op); i += op.length; continue; }
    tokens.push("P:" + ch);
    i += 1;
  }
  return tokens;
}

function getHistoricalSql(environment, row) {
  const filename = `${environment}_${row.version}_${row.name}.sql.snapshot`;
  const individual = path.join(snapshotDir, filename);
  if (fs.existsSync(individual)) return fs.readFileSync(individual, "utf8");
  const combinedPath = path.join(snapshotDir, `${environment}-additional-source-drift.md`);
  if (!fs.existsSync(combinedPath)) throw new Error("Missing snapshot archive: " + combinedPath);
  const combined = fs.readFileSync(combinedPath, "utf8");
  const heading = `## ${row.version} — ${row.name}`;
  const headingAt = combined.indexOf(heading);
  if (headingAt < 0) throw new Error("Missing archived SQL heading: " + heading);
  const codeAt = combined.indexOf("```sql", headingAt);
  const bodyStart = codeAt < 0 ? -1 : codeAt + "```sql".length;
  const bodyEnd = bodyStart < 0 ? -1 : combined.indexOf("```", bodyStart);
  if (bodyStart < 0 || bodyEnd < 0) throw new Error("Missing archived SQL block: " + heading);
  return combined.slice(bodyStart, bodyEnd).replace(/^\n/, "").replace(/\n$/, "");
}

const results = [];
const missing = [];
for (const exception of manifest.allowedMismatches) {
  const row = manifest.environments[exception.environment].find(item => item.version === exception.version && item.name === exception.name);
  if (!row?.local_path) { missing.push(`${exception.environment} ${exception.version} ${exception.name}: no current local source path`); continue; }
  const localPath = path.join(root, row.local_path);
  const historicalSql = getHistoricalSql(exception.environment, row);
  const snapshotHash = createHash("md5").update(historicalSql).digest("hex");
  if (snapshotHash !== row.statement_md5) throw new Error(`Archived SQL hash mismatch for ${exception.environment} ${row.version} ${row.name}: expected ${row.statement_md5}, got ${snapshotHash}`);
  const currentSql = fs.readFileSync(localPath, "utf8");
  const historicalTokens = tokenizeSql(historicalSql);
  const currentTokens = tokenizeSql(currentSql);
  const same = historicalTokens.length === currentTokens.length && historicalTokens.every((token, index) => token === currentTokens[index]);
  let firstDifference = 0;
  while (firstDifference < historicalTokens.length && firstDifference < currentTokens.length && historicalTokens[firstDifference] === currentTokens[firstDifference]) firstDifference += 1;
  results.push({
    environment: exception.environment,
    version: exception.version,
    name: exception.name,
    classification: same ? "token-identical (comments/whitespace only)" : "token-different (SQL token sequence changed)",
    historicalTokenCount: historicalTokens.length,
    currentTokenCount: currentTokens.length,
    firstDifferenceToken: same ? null : firstDifference,
    historicalContext: same ? [] : historicalTokens.slice(Math.max(0, firstDifference - 6), firstDifference + 12),
    currentContext: same ? [] : currentTokens.slice(Math.max(0, firstDifference - 6), firstDifference + 12)
  });
}

const tokenIdentical = results.filter(item => item.classification.startsWith("token-identical")).length;
const tokenDifferent = results.length - tokenIdentical;
console.log(JSON.stringify({ snapshotDate: manifest.snapshotDate, snapshotsCompared: results.length, tokenIdentical, tokenDifferent, missing, results }, null, 2));
if (missing.length || results.length !== manifest.allowedMismatches.length) process.exitCode = 1;
