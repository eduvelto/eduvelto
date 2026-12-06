#!/usr/bin/env node
// Eduvelto — Academic chapters slim generator (6 Dec 2026, performance split).
//
// Source of truth: src/lib/publicAcademic.ts (+ subject depth files).
// The chapter list (PUBLIC_ACADEMIC_CHAPTERS) is DERIVED
// from the full verified question pool at module load — but seo.ts
// needs only the chapters (id / name / questionCount) to resolve
// /learn/practice SEO, while the pool itself (~1.3 MB of questions,
// options and explanations) is needed only by the lazy practice
// pages. This script precomputes the derived chapter list and emits
// src/lib/publicAcademicChaptersSlim.ts — chapters + the same
// publicAcademicChaptersFor() lookup seo.ts used to get from the
// full pool. The full pool stays in publicAcademic.ts, loaded only
// by the lazy practice/question-paper routes.
//
// publicAcademicChaptersSlim.test.ts fails the build if this file
// ever drifts from the derived list.
//
// Usage: node scripts/generate-academic-chapters-slim.mjs [--check]
//   --check: report what WOULD change, without writing (exit 1 on drift).
// Re-running the generator must be byte-identical (the file is only
// rewritten when its content actually changes).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dirname, '..');
const checkOnly = process.argv.includes('--check');

function sq(value) {
  return `'${String(value)
    .replace(/\\/g, '\\\\')
    .replace(/'/g, "\\'")
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\t/g, '\\t')}'`;
}

function chapterEntry(c) {
  const topics = c.topics.map((t) => `{ id: ${sq(t.id)}, count: ${t.count} }`).join(', ');
  return `  {
    id: ${sq(c.id)},
    classId: ${sq(c.classId)},
    subjectId: ${sq(c.subjectId)},
    name: ${sq(c.name)},
    unitNumber: ${c.unitNumber},
    questionCount: ${c.questionCount},
    topics: [${topics}],
  },`;
}

const tmp = mkdtempSync(join(tmpdir(), 'acad-chapters-slim-'));
try {
  const entry = join(tmp, 'entry.ts');
  writeFileSync(entry, `export { PUBLIC_ACADEMIC_CHAPTERS } from ${JSON.stringify(join(repoRoot, 'src/lib/publicAcademic.ts'))};\n`);
  const bundle = join(tmp, 'bundle.mjs');
  execFileSync(
    join(repoRoot, 'node_modules/.bin/esbuild'),
    [entry, '--bundle', '--format=esm', `--outfile=${bundle}`, '--log-level=error'],
    { stdio: 'inherit' },
  );
  const { PUBLIC_ACADEMIC_CHAPTERS } = await import(bundle);
  if (!Array.isArray(PUBLIC_ACADEMIC_CHAPTERS) || PUBLIC_ACADEMIC_CHAPTERS.length === 0) {
    throw new Error('PUBLIC_ACADEMIC_CHAPTERS is empty — refusing to emit an empty slim file');
  }
  const content = `// Eduvelto — Academic chapters SLIM lookup (GENERATED — DO NOT EDIT).
//
// Derived from src/lib/publicAcademic.ts by
// scripts/generate-academic-chapters-slim.mjs — re-run it after any
// verified Academic batch lands (new chapters derive from the pool
// automatically). Same chapters seo.ts resolves /learn/practice
// SEO from, without the ~1.3 MB question pool: the pool (questions,
// options, explanations) is needed only by the lazy practice and
// question-paper routes. publicAcademicChaptersSlim.test.ts fails if
// this file ever drifts from the derived list.
import type { PublicAcademicChapter, PublicAcademicClassId } from './publicAcademic';

/** Precomputed Academic chapter list (derived from the question pool). */
export const PUBLIC_ACADEMIC_CHAPTERS_SLIM: PublicAcademicChapter[] = [
${PUBLIC_ACADEMIC_CHAPTERS.map(chapterEntry).join('\n')}
];

/** Chapters (units / lessons) with verified questions for one class +
 *  subject. Same contract as publicAcademicChaptersFor in
 *  publicAcademic.ts (class-10 resolves to the class-9 pool, class-12
 *  to the class-11 pool; returned chapters carry the requested
 *  classId) — operating on the precomputed slim list. Any other
 *  class/subject returns []. */
export function publicAcademicChaptersFor(
  classId: string,
  subjectId: string,
): PublicAcademicChapter[] {
  const effectiveClassId =
    classId === 'class-10' ? 'class-9' : classId === 'class-12' ? 'class-11' : classId;
  const chapters = PUBLIC_ACADEMIC_CHAPTERS_SLIM.filter(
    (c) => c.classId === effectiveClassId && c.subjectId === subjectId,
  );
  if (classId === 'class-10') {
    return chapters.map((c) => ({ ...c, classId: 'class-10' as PublicAcademicClassId }));
  }
  if (classId === 'class-12') {
    return chapters.map((c) => ({ ...c, classId: 'class-12' as PublicAcademicClassId }));
  }
  return chapters;
}
`;
  const outPath = join(repoRoot, 'src/lib/publicAcademicChaptersSlim.ts');
  const existing = existsSync(outPath) ? readFileSync(outPath, 'utf8') : null;
  if (existing === content) {
    console.log('  unchanged: src/lib/publicAcademicChaptersSlim.ts');
  } else if (checkOnly) {
    console.log('  WOULD CHANGE: src/lib/publicAcademicChaptersSlim.ts');
    process.exitCode = 1;
  } else {
    writeFileSync(outPath, content, 'utf8');
    console.log(`  wrote: src/lib/publicAcademicChaptersSlim.ts (${PUBLIC_ACADEMIC_CHAPTERS.length} chapters)`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
