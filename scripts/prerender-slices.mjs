// Prerender in two slices (memory workaround, 1 Dec 2026).
//
// A full single-process prerender OOM-kills: the SSR render loop's heap
// grows with every page, and the Cloudflare Pages build died at ~4.1 GB
// JS heap ("FATAL ERROR: Ineffective mark-compacts near heap limit",
// deployment 617cd42b, 1 Dec 2026) — the same failure the 6 GB sandbox
// cell hits (kernel OOM, exit 137). Each slice renders half the pages,
// so the heap stays well under the cap. The sitemap, robots.txt,
// index.html and book-search-index are written IN FULL by every run
// (they derive from the path lists, not from renders), so two slice
// runs produce exactly the dist/ a full run would.
//
// Slice 0 overwrites dist/index.html with the rendered /bn home, so
// the template is saved before slice 0 and restored before slice 1 —
// otherwise slice 1 fails with "dist/index.html template shape
// changed". The template copy lives in the repo root and is removed
// afterwards (it is gitignored as a safety net).
import { copyFileSync, rmSync } from 'node:fs';
import { execSync } from 'node:child_process';

const TEMPLATE = '.prerender-index-template.html';
const BOOKS_ARG = '--books-file scripts/fixtures/books.json';

function runSlice(slice) {
  execSync(`npm run prerender -- ${BOOKS_ARG}`, {
    stdio: 'inherit',
    env: { ...process.env, PRERENDER_SLICE: slice },
  });
}

copyFileSync('dist/index.html', TEMPLATE);
try {
  runSlice('0/2');
  copyFileSync(TEMPLATE, 'dist/index.html');
  runSlice('1/2');
} finally {
  rmSync(TEMPLATE, { force: true });
}
