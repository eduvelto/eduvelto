// Eduvelto — generate the World Dictionary compact search index.
//
// Reads src/lib/dictionary/words-batch-01.json (1,000 entries) and writes
// src/lib/dictionary/search-index.json: ONE small record per word
// ({ w, slug, pos, bn }) — the compact index the search engine matches
// against WITHOUT loading the full entry data into the browser. Full
// entries are fetched per word (dynamic import of src/lib/dictionary)
// only when the user opens a result.
//
// The `bn` field is kept in the index on purpose: it is one short string
// per word and it is what makes Bangla (native-script) search work
// without loading the full DB. Nothing else from the entry is copied.
//
// Run:  node scripts/generate-dictionary-search-index.mjs
// Re-run whenever words-batch-01.json changes. The script asserts the
// count (1,000) and unique slugs, and fails loudly otherwise.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src', 'lib', 'dictionary', 'words-batch-01.json');
const dest = join(root, 'src', 'lib', 'dictionary', 'search-index.json');

function slug(word) {
  return word
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

const words = JSON.parse(readFileSync(src, 'utf8'));
if (!Array.isArray(words) || words.length !== 1000) {
  throw new Error(`expected 1,000 seed entries, got ${Array.isArray(words) ? words.length : typeof words}`);
}

const index = words.map((entry) => {
  if (!entry.w || !entry.pos || !entry.bn) {
    throw new Error(`seed entry missing w/pos/bn: ${JSON.stringify(entry)}`);
  }
  return { w: entry.w, slug: slug(entry.w), pos: entry.pos, bn: entry.bn };
});

const slugs = new Set(index.map((e) => e.slug));
if (slugs.size !== index.length) {
  throw new Error(`duplicate slugs in search index: ${index.length - slugs.size} collisions`);
}

writeFileSync(dest, `${JSON.stringify(index, null, 0)}\n`, 'utf8');
console.log(`dictionary search index: ${index.length} entries -> ${dest}`);
