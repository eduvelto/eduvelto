#!/usr/bin/env node
// Eduvelto — Verified Answers slim generator (6 Dec 2026, performance split).
//
// Source of truth: src/lib/verifiedAnswers.ts (+ batch01). This script
// derives src/lib/verifiedAnswersSlim.ts — the same answers with
// ONLY the fields seo.ts needs on first paint (slug, categories,
// questions, the FIRST answer paragraph in each language, source
// name/URL, verification date, related slugs). The full answer
// bodies, warnings, uncertainties and detail lists stay in the full
// files, which are loaded only by the lazy Verified Answers
// hub/detail routes.
//
// Why a generated file: seo.ts must resolve a VA slug synchronously
// for title/meta, so the lookup data has to be in the first-paint
// bundle — but the full bodies (~0.5 MB) must not be. The slim file
// is the lookup copy; verifiedAnswersSlim.test.ts fails the build
// if it ever drifts from the full data.
//
// Usage: node scripts/generate-va-slim.mjs [--check]
//   --check: report what WOULD change, without writing (exit 1 on drift).
// Re-running the generator must be byte-identical (the file is only
// rewritten when its content actually changes).
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const checkOnly = process.argv.includes('--check');

function sq(value) {
  return `'${String(value)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')}'`;
}

function strArray(values) {
  return `[${values.map(sq).join(', ')}]`;
}

function slimEntry(a) {
  // Field order mirrors the VerifiedAnswer interface.
  const lines = [
    `    slug: ${sq(a.slug)},`,
    `    categoryBn: ${sq(a.categoryBn)},`,
    `    categoryEn: ${sq(a.categoryEn)},`,
    `    questionBn: ${sq(a.questionBn)},`,
    `    questionEn: ${sq(a.questionEn)},`,
    // FIRST paragraph only — it is the direct answer and the only
    // paragraph seo.ts uses (meta description). The rest of the
    // body lives in the full files.
    `    answerBn: ${strArray(a.answerBn.slice(0, 1))},`,
    `    answerEn: ${strArray(a.answerEn.slice(0, 1))},`,
    `    sourceNameBn: ${sq(a.sourceNameBn)},`,
    `    sourceNameEn: ${sq(a.sourceNameEn)},`,
    `    sourceUrl: ${sq(a.sourceUrl)},`,
    `    verifiedDate: ${sq(a.verifiedDate)},`,
    `    relatedSlugs: ${strArray(a.relatedSlugs)},`,
  ];
  return `  {\n${lines.join('\n')}\n  },`;
}

const tmp = mkdtempSync(join(tmpdir(), 'va-slim-'));
try {
  const entry = join(tmp, 'entry.ts');
  writeFileSync(entry, `export { VERIFIED_ANSWERS } from ${JSON.stringify(join(repoRoot, 'src/lib/verifiedAnswers.ts'))};\n`);
  const bundle = join(tmp, 'bundle.mjs');
  execFileSync(
    join(repoRoot, 'node_modules/.bin/esbuild'),
    [entry, '--bundle', '--format=esm', `--outfile=${bundle}`, '--log-level=error'],
    { stdio: 'inherit' },
  );
  const { VERIFIED_ANSWERS } = await import(bundle);
  if (!Array.isArray(VERIFIED_ANSWERS) || VERIFIED_ANSWERS.length === 0) {
    throw new Error('VERIFIED_ANSWERS is empty — refusing to emit an empty slim file');
  }
  for (const a of VERIFIED_ANSWERS) {
    if (!a.answerBn?.[0] || !a.answerEn?.[0]) {
      throw new Error(`answer ${a.slug} has no first paragraph — refusing to emit`);
    }
  }
  const content = `// Eduvelto — Verified Answers SLIM lookup (GENERATED — DO NOT EDIT).
//
// Derived from src/lib/verifiedAnswers.ts (+ batch01) by
// scripts/generate-va-slim.mjs — re-run it after any answer is added
// or edited. Same answers, slim fields only: seo.ts resolves a
// VA slug synchronously for title/meta, so this lookup has to be in
// the first-paint bundle; the full bodies (~0.5 MB), warnings,
// uncertainties and detail lists stay in the full files, loaded only
// by the lazy Verified Answers hub/detail routes.
// verifiedAnswersSlim.test.ts fails if this file ever drifts.
import type { VerifiedAnswer } from './verifiedAnswers';

/** Slim Verified Answers: first-paragraph answers only. */
export const VERIFIED_ANSWERS_SLIM: VerifiedAnswer[] = [
${VERIFIED_ANSWERS.map(slimEntry).join('\n')}
];

/** Slim lookup for one VA slug (seo.ts). */
export function verifiedAnswerSlimBySlug(slug: string): VerifiedAnswer | undefined {
  return VERIFIED_ANSWERS_SLIM.find((a) => a.slug === slug);
}
`;
  const outPath = join(repoRoot, 'src/lib/verifiedAnswersSlim.ts');
  const existing = existsSync(outPath) ? readFileSync(outPath, 'utf8') : null;
  if (existing === content) {
    console.log('  unchanged: src/lib/verifiedAnswersSlim.ts');
  } else if (checkOnly) {
    console.log('  WOULD CHANGE: src/lib/verifiedAnswersSlim.ts');
    process.exitCode = 1;
  } else {
    writeFileSync(outPath, content, 'utf8');
    console.log(`  wrote: src/lib/verifiedAnswersSlim.ts (${VERIFIED_ANSWERS.length} answers)`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
