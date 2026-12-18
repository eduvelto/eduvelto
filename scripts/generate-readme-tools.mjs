// Regenerate the README "Free tools" list from src/lib/toolsMeta.ts
// (source of truth). Run: node scripts/generate-readme-tools.mjs
// No counts in headings (public count-claim ban); every live tool
// slug appears exactly once, dead slugs cannot survive a regen.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const meta = readFileSync(join(root, 'src/lib/toolsMeta.ts'), 'utf8');

const cats = [...meta.matchAll(
  /\{ key: '([a-z]+)', titleBn: '([^']+)', titleEn: '([^']+)',/g,
)].map((m) => ({ key: m[1], bn: m[2], en: m[3] }));
if (cats.length === 0) throw new Error('no TOOL_CATEGORY_META parsed');

const gap = String.raw`(?:\s*\n\s*(?://[^\n]*)?)*`;
const tools = [...meta.matchAll(new RegExp(
  String.raw`slug: '([a-z0-9-]+)',${gap}category: '([a-z]+)',${gap}` +
  String.raw`titleBn: '((?:[^'\\]|\\.)*)',${gap}titleEn: '((?:[^'\\]|\\.)*)',`,
  'g',
))].map((m) => ({
  slug: m[1],
  category: m[2],
  bn: m[3].replace(/\\'/g, "'"),
  en: m[4].replace(/\\'/g, "'"),
}));
const slugs = tools.map((t) => t.slug);
if (new Set(slugs).size !== slugs.length) throw new Error('duplicate slugs');
for (const t of tools) {
  if (!cats.some((c) => c.key === t.category)) {
    throw new Error(`unknown category ${t.category} (${t.slug})`);
  }
}

let section = '## Free tools\n';
for (const c of cats) {
  const list = tools.filter((t) => t.category === c.key);
  if (list.length === 0) continue;
  section += `\n### ${c.bn} — ${c.en}\n\n`;
  for (const t of list) {
    section += `- [${t.bn} (${t.en})](https://eduvelto.com/bn/tools/${t.slug})\n`;
  }
}

const readmePath = join(root, 'README.md');
const readme = readFileSync(readmePath, 'utf8');
const start = readme.indexOf('## Free tools');
const end = readme.indexOf('## Tech');
if (start < 0 || end < 0 || end <= start) throw new Error('README markers missing');
writeFileSync(readmePath, readme.slice(0, start) + section + '\n' + readme.slice(end));
console.log(`README tools regenerated: ${tools.length} tools, ${cats.length} categories`);
