// Copy Tesseract worker + LSTM core variants from node_modules into
// public/tesseract/ so OCR does not depend on cdn.jsdelivr.net.
// Run before `vite build` (wire into build:pages / prebuild).
// Only the three LSTM variants tesseract.js v7 can select are copied
// (~3.9 MB each, wasm embedded in the .wasm.js) — well under the
// Cloudflare Pages 25 MiB single-asset limit. public/tesseract/ is
// generated output: gitignore it, regenerate on every build.
import { copyFileSync, mkdirSync, existsSync, writeFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'public', 'tesseract');
mkdirSync(out, { recursive: true });

const files = [
  ['node_modules/tesseract.js/dist/worker.min.js', 'worker.min.js'],
  ['node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js', 'tesseract-core-lstm.wasm.js'],
  ['node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js'],
  ['node_modules/tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js', 'tesseract-core-relaxedsimd-lstm.wasm.js'],
];

for (const [src, name] of files) {
  const from = join(root, src);
  if (!existsSync(from)) {
    console.error(`copy-tesseract-assets: MISSING ${src} — run npm ci first`);
    process.exit(1);
  }
  copyFileSync(from, join(out, name));
  console.log(`copied ${name}`);
}

// Language traineddata (Lane4 22 Dec 2026): download the five OCR
// languages (~9.5 MB total, each < 25 MiB Pages limit) so first OCR
// use needs no CDN. Non-fatal: on failure the worker factory falls
// back to tesseract.js CDN defaults at runtime.
const langDir = join(out, 'lang');
mkdirSync(langDir, { recursive: true });
for (const lang of ['eng', 'ben', 'hin', 'ara', 'spa']) {
  const dest = join(langDir, `${lang}.traineddata.gz`);
  if (existsSync(dest) && statSync(dest).size > 500_000) {
    console.log(`traineddata ${lang} cached`);
    continue;
  }
  try {
    const url = `https://cdn.jsdelivr.net/npm/@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 500_000 || buf[0] !== 0x1f || buf[1] !== 0x8b) {
      throw new Error(`bad payload ${buf.length} B`);
    }
    writeFileSync(dest, buf);
    console.log(`traineddata ${lang} ${buf.length} B`);
  } catch (e) {
    console.warn(`traineddata ${lang} FAILED (${e.message}) — CDN fallback at runtime`);
  }
}
