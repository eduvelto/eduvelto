#!/usr/bin/env node
// Generate the lazy-loaded verified-question chunks:
// public/verified-questions/bcs-<subject>.json — one file per BCS
// subject (10 files, 208 verified questions total). The canonical
// pool stays src/lib/publicBcsEnglish.ts + src/lib/publicBcsPyq.ts;
// this script bundles scripts/verified-chunks-entry.ts with esbuild,
// executes it once, and writes the JSON. Run via
// `npm run generate:verified-chunks` (wired into build:pages).
// Deterministic: same input TS → byte-identical JSON.
import { build } from 'esbuild';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'verified-questions');
const bundlePath = join(root, 'node_modules', '.cache', 'verified-chunks-entry.mjs');

mkdirSync(dirname(bundlePath), { recursive: true });
await build({
  entryPoints: [join(root, 'scripts', 'verified-chunks-entry.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile: bundlePath,
  logLevel: 'silent',
});

const { CHUNKS } = await import(pathToFileURL(bundlePath).href);
mkdirSync(outDir, { recursive: true });
let total = 0;
for (const chunk of CHUNKS) {
  const file = join(outDir, `bcs-${chunk.subject}.json`);
  writeFileSync(file, `${JSON.stringify(chunk, null, 2)}\n`, 'utf8');
  console.log(`wrote ${file} (${chunk.questions.length} questions)`);
  total += chunk.questions.length;
}
console.log(`verified chunks: ${CHUNKS.length} files, ${total} questions`);
if (total !== 208) {
  console.error(`ERROR: expected 208 verified questions, got ${total}`);
  process.exit(1);
}
