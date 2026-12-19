#!/usr/bin/env node
// Build guard (27 Nov 2026, landing/wasm): Cloudflare Pages rejects any
// single site asset over 25 MiB on ALL plans
// (developers.cloudflare.com/pages/platform/limits/ — "The maximum file
// size for a single Cloudflare Pages site asset is 25 MiB"). A local
// build passes while the deploy fails, and Pages keeps serving the
// previous deployment — so an oversized asset silently leaves the live
// site stale. That is exactly what happened twice on 27 Nov 2026: the
// 29.5 MB onnxruntime-web jsep wasm (ort-wasm-simd-threaded.jsep.wasm)
// was emitted into dist/ and both Pages builds failed.
//
// This script FAILS THE BUILD LOUDLY when any file in dist/ exceeds
// the limit. It runs as `postbuild` (see package.json) so `npm run
// build` can never produce an undeployable dist/, and again at the end
// of `build:pages`, after prerender writes its HTML into dist/.
//
// Usage: node scripts/check-dist-size.mjs [dir] [--limit-mib N]
//   dir defaults to 'dist' (relative to the current working directory).
//   --limit-mib overrides the 25 MiB limit (tests only — never use a
//   higher limit for a real build; Pages will still reject the file).
import { readdir, readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Cloudflare Pages maximum size for a single site asset, in bytes. */
export const PAGES_MAX_ASSET_BYTES = 25 * 1024 * 1024;

/** Cloudflare Pages maximum files in one deployment (free plan).
 *  Crossed silently on 14 Dec 2026 (dictionary complete words
 *  pushed dist past 20,000): every build failed validation and
 *  production stayed stale for ~16 batches. Fail loudly here. */
export const PAGES_MAX_FILES = 20000;

/** Near-limit warning thresholds (19 Dec 2026): warn BEFORE the hard
 *  fail so a growing asset (modnet.onnx at 24.69 MiB = 98.8% of the
 *  cap) or file count is caught in the build log while there is still
 *  room to act. Warnings never fail the build. */
export const PAGES_ASSET_WARN_RATIO = 0.9;
export const PAGES_FILES_WARN_RATIO = 0.8;

/**
 * Pure near-limit check for a checkDistSize() result. Returns warning
 * strings (possibly empty): largest asset at/over 90% of the asset
 * limit, and/or file count at/over 80% of the deployment file limit.
 */
export function distBudgetWarnings(result, limitBytes = PAGES_MAX_ASSET_BYTES) {
  const warnings = [];
  if (result.largest && result.largest.size >= limitBytes * PAGES_ASSET_WARN_RATIO) {
    warnings.push(
      `largest asset ${result.largest.path} is ${formatMiB(result.largest.size)} ` +
        `(${((result.largest.size / limitBytes) * 100).toFixed(1)}% of the ${formatMiB(limitBytes)} ` +
        'Cloudflare Pages single-asset limit) — it must not grow',
    );
  }
  if (result.total >= PAGES_MAX_FILES * PAGES_FILES_WARN_RATIO) {
    warnings.push(
      `${result.total} files is ${((result.total / PAGES_MAX_FILES) * 100).toFixed(1)}% of the ` +
        `${PAGES_MAX_FILES}-file Cloudflare Pages deployment limit`,
    );
  }
  return warnings;
}

/**
 * Walk `dir` recursively and return every file over `limitBytes`,
 * largest first: [{ path, size }]. `path` is relative to `dir`.
 */
export async function findOversizedAssets(dir, limitBytes = PAGES_MAX_ASSET_BYTES) {
  const oversized = [];
  const walk = async (current) => {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile()) {
        const { size } = await stat(full);
        if (size > limitBytes) {
          oversized.push({ path: relative(dir, full), size });
        }
      }
    }
  };
  await walk(resolve(dir));
  oversized.sort((a, b) => b.size - a.size);
  return oversized;
}

/**
 * Scan `dir` and return { oversized, largest, total } where `largest`
 * is the biggest file found ({ path, size } | null) and `total` is the
 * file count. A file exactly at the limit is allowed — only files
 * OVER 25 MiB fail, matching the Pages rule.
 */
export async function checkDistSize(dir, limitBytes = PAGES_MAX_ASSET_BYTES) {
  let largest = null;
  let total = 0;
  const walk = async (current) => {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(full);
      } else if (entry.isFile()) {
        const { size } = await stat(full);
        total += 1;
        if (!largest || size > largest.size) {
          largest = { path: relative(dir, full), size };
        }
      }
    }
  };
  await walk(resolve(dir));
  const oversized = await findOversizedAssets(dir, limitBytes);
  return { oversized, largest, total };
}

/**
 * Scan dist HTML for broken local asset references and leaked
 * prerender error stacks (Phase 3.5 batch 2). A prerendered page
 * whose modulepreload/script/css href points at a chunk that is
 * not in dist renders blank live while the build stays green, and
 * a surviving `data-stck` attribute leaks build-machine stack
 * paths into public HTML. Both fail the build here.
 * Returns [{ path, problem }] — path relative to dir.
 */
export async function findBrokenHtmlRefs(dir) {
  const root = resolve(dir);
  const problems = [];
  const htmlFiles = [];
  const walk = async (current) => {
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const full = join(current, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile() && entry.name.endsWith('.html')) htmlFiles.push(full);
    }
  };
  await walk(root);
  const existsCache = new Map();
  const targetExists = (target) => {
    if (!existsCache.has(target)) existsCache.set(target, existsSync(target));
    return existsCache.get(target);
  };
  const checkFile = async (full) => {
    const html = await readFile(full, 'utf8');
    const rel = relative(root, full);
    if (html.includes('data-stck')) {
      problems.push({ path: rel, problem: 'contains data-stck (leaked prerender error stack)' });
    }
    const refs = [];
    for (const m of html.matchAll(/<script[^>]+src="([^"]+)"/g)) refs.push(m[1]);
    for (const m of html.matchAll(/<link[^>]+href="([^"]+)"[^>]*>/g)) {
      if (/rel="(?:modulepreload|stylesheet)"/.test(m[0])) refs.push(m[1]);
    }
    for (const ref of refs) {
      if (/^(?:https?:)?\/\//.test(ref) || ref.startsWith('data:')) continue;
      const clean = ref.split(/[?#]/)[0];
      if (!clean) continue;
      let decoded;
      try { decoded = decodeURIComponent(clean); } catch { decoded = clean; }
      const target = decoded.startsWith('/')
        ? join(root, decoded.slice(1))
        : join(dirname(full), decoded);
      if (!targetExists(target)) {
        problems.push({ path: rel, problem: `missing referenced asset: ${ref}` });
      }
    }
  };
  for (let i = 0; i < htmlFiles.length; i += 64) {
    await Promise.all(htmlFiles.slice(i, i + 64).map(checkFile));
  }
  problems.sort((a, b) => a.path.localeCompare(b.path));
  return problems;
}

function formatMiB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

// CLI entry point. Importing this module from a test must NOT run the
// check — only run when executed directly.
const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith('--')) ?? 'dist';
  const limitArg = args.find((a) => a.startsWith('--limit-mib='));
  const limitBytes = limitArg
    ? Number(limitArg.split('=')[1]) * 1024 * 1024
    : PAGES_MAX_ASSET_BYTES;
  if (!Number.isFinite(limitBytes) || limitBytes <= 0) {
    console.error('check-dist-size: --limit-mib must be a positive number');
    process.exitCode = 2;
  } else {
    let result;
    try {
      result = await checkDistSize(dir, limitBytes);
    } catch (err) {
      console.error(`check-dist-size: cannot scan ${dir}: ${err.message}`);
      process.exitCode = 2;
    }
    const htmlProblems = result ? await findBrokenHtmlRefs(dir).catch(() => []) : [];
    if (result) {
      if (htmlProblems.length > 0) {
        console.error(`check-dist-size: FAILED — ${htmlProblems.length} broken HTML reference(s) in ${dir}:`);
        for (const p of htmlProblems.slice(0, 50)) console.error(`  ${p.path} — ${p.problem}`);
        process.exitCode = 1;
      } else if (result.oversized.length > 0) {
        console.error(
          `check-dist-size: FAILED — ${result.oversized.length} file(s) in ${dir} exceed the Cloudflare Pages 25 MiB single-asset limit:`,
        );
        for (const file of result.oversized) {
          console.error(`  ${file.path} — ${formatMiB(file.size)}`);
        }
        console.error(
          'Move oversized assets to R2 (or exclude them from the build) — Pages will reject this deployment.',
        );
        process.exitCode = 1;
      } else if (result.total > PAGES_MAX_FILES) {
        console.error(
          `check-dist-size: FAILED — ${result.total} files in ${dir} exceeds the Cloudflare Pages ${PAGES_MAX_FILES}-file deployment limit. ` +
            'Pages will reject this deployment; reduce prerendered/generated files.',
        );
        process.exitCode = 1;
      } else {
        console.log(
          `check-dist-size: OK — ${result.total} files in ${dir}, none over ${formatMiB(limitBytes)}` +
            (result.largest
              ? ` (largest: ${result.largest.path} — ${formatMiB(result.largest.size)})`
              : ''),
        );
        for (const warning of distBudgetWarnings(result, limitBytes)) {
          console.warn(`check-dist-size: WARNING — ${warning}`);
        }
      }
    }
  }
}
