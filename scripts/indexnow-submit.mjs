#!/usr/bin/env node
// Eduvelto — IndexNow submission (16 Dec 2026, owner SEO/index order).
//
// IndexNow notifies Bing/Yandex/Seznam/Naver/Yep that URLs changed.
// Google does NOT use IndexNow — Google indexing stays sitemap +
// GSC manual requests (10/day). One POST to api.indexnow.org is
// shared to all participants; never ping each engine separately.
//
// Usage (post-deploy only, changed URLs only — never the whole
// sitemap; bulk unchanged submissions risk 429/key distrust):
//   node scripts/indexnow-submit.mjs https://eduvelto.com/bn/tools/x ...
//   node scripts/indexnow-submit.mjs --file urls.txt
//   node scripts/indexnow-submit.mjs --dry-run <urls...>
//
// The key file public/<key>.txt is public by design (ownership
// proof). Verify https://eduvelto.com/<key>.txt serves plain text
// before the first submission. 200/202 = received (not indexed);
// 403 = key invalid; 422 = URL/host mismatch; 429 = back off,
// hard stop that day.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const keyFile = readdirSync(join(root, 'public')).find((f) =>
  /^[a-f0-9]{32}\.txt$/.test(f),
);
if (!keyFile) {
  console.error('No IndexNow key file public/<32-hex>.txt found.');
  process.exit(1);
}
const key = keyFile.replace(/\.txt$/, '');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
let urls = args.filter((a) => a.startsWith('https://eduvelto.com/'));
const fileIdx = args.indexOf('--file');
if (fileIdx >= 0 && args[fileIdx + 1]) {
  urls = urls.concat(
    readFileSync(args[fileIdx + 1], 'utf8')
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('https://eduvelto.com/')),
  );
}
urls = [...new Set(urls)];
if (urls.length === 0) {
  console.error('No eduvelto.com URLs given. See header for usage.');
  process.exit(1);
}
if (urls.length > 10000) {
  console.error(`Too many URLs (${urls.length}); IndexNow max is 10,000/request.`);
  process.exit(1);
}

const payload = {
  host: 'eduvelto.com',
  key,
  keyLocation: `https://eduvelto.com/${key}.txt`,
  urlList: urls,
};
if (dryRun) {
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});
console.log(`IndexNow: HTTP ${res.status} for ${urls.length} URL(s)`);
if (res.status === 429) {
  console.error('Rate limited — hard stop for today, do not retry.');
  process.exit(2);
}
if (!res.ok && res.status !== 202) {
  console.error(await res.text());
  process.exit(1);
}
