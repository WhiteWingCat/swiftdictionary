import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

const directory = 'supabase/migrations';
const entries = (await readdir(directory, { withFileTypes: true }))
  .filter((entry) => entry.isFile() && entry.name.endsWith('.sql'))
  .map((entry) => entry.name)
  .sort();

const versions = new Map();
const invalid = [];

for (const filename of entries) {
  const match = filename.match(/^(\\d{14})_(.+)\\.sql$/);
  if (!match) {
    invalid.push(`${filename}: expected a 14-digit timestamp prefix and descriptive suffix`);
    continue;
  }
  const [, version] = match;
  const files = versions.get(version) ?? [];
  files.push(filename);
  versions.set(version, files);
}

for (const [version, files] of versions) {
  if (files.length > 1) invalid.push(`${version}: duplicate version prefix: ${files.join(', ')}`);
}

if (invalid.length) {
  console.error('Supabase migration filename validation failed:');
  for (const issue of invalid) console.error(`- ${issue}`);
  process.exitCode = 1;
} else {
  console.log(`Supabase migration filename validation passed (${entries.length} files; unique 14-digit versions).`);
}
