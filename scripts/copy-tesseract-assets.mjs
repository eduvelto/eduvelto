// Copy Tesseract worker + LSTM core variants from node_modules into
// public/tesseract/ so OCR does not depend on cdn.jsdelivr.net.
// Run before `vite build` (wire into build:pages / prebuild).
// Only the three LSTM variants tesseract.js v7 can select are copied
// (~3.9 MB each, wasm embedded in the .wasm.js) — well under the
// Cloudflare Pages 25 MiB single-asset limit. public/tesseract/ is
// generated output: gitignore it, regenerate on every build.
import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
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
