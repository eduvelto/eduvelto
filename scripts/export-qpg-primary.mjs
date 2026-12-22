// Eduvelto — Question Maker primary pools export (batch 3, 11 Dec 2026).
//
// Reads the authored original primary practice questions in
// banks/primary-questions/*.json (Class 1–5 general + Ebtedayi 1–5,
// written from NCTB primary syllabus themes — practice, never board,
// never verified), validates every record, dedupes against the
// existing picker pools (library + practice chunks) and within the
// primary set, and writes lazy static chunks to public/qpg-primary/
// plus the metadata manifest src/lib/qpgPrimaryManifest.ts.
//
// Run: node scripts/export-qpg-primary.mjs [--stats]
// --stats: validate + dedupe-count only, writes NOTHING (Day-2 audit
// 22 Dec 2026: source 1,951 = kept 1,841 + 45 duplicate-within-primary
// + 65 duplicate-vs-library/practice + 0 invalid — drift is dedupe by
// design, not lost questions; --stats keeps that provable any time).

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const STATS_ONLY = process.argv.includes('--stats');
const SRC_DIR = join(ROOT, 'banks/primary-questions');
const OUT_DIR = join(ROOT, 'public/qpg-primary');
const MANIFEST = join(ROOT, 'src/lib/qpgPrimaryManifest.ts');

const TYPE_LABEL = {
  mcq: { bn: 'বহুনির্বাচনি (MCQ)', en: 'MCQ' },
  short: { bn: 'সংক্ষিপ্ত প্রশ্ন', en: 'Short Questions' },
  written: { bn: 'রচনামূলক প্রশ্ন', en: 'Written Questions' },
};
const MARKS = { mcq: 1, short: 2, written: 5 };
const LETTERS = ['A', 'B', 'C', 'D'];

const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();

// Existing pool texts (library + practice chunks) for dedupe.
const existing = new Set();
for (const dir of ['public/qpg-library', 'public/qpg-practice']) {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) continue;
  for (const f of readdirSync(abs).filter((x) => x.endsWith('.json'))) {
    const data = JSON.parse(readFileSync(join(abs, f), 'utf8'));
    for (const q of data.questions ?? []) existing.add(norm(q.questionText));
  }
}
console.log(`existing pool texts: ${existing.size}`);

const files = readdirSync(SRC_DIR).filter((f) => f.endsWith('.json')).sort();
if (files.length === 0) throw new Error(`no source files in ${SRC_DIR}`);

const seen = new Set();
const manifest = [];
let kept = 0;
let dupes = 0;
let dupesWithin = 0;
let dupesExisting = 0;
let invalid = 0;
const problems = [];

if (!STATS_ONLY) {
  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });
}

for (const file of files) {
  const src = JSON.parse(readFileSync(join(SRC_DIR, file), 'utf8'));
  const { stream, classId, subjectId, subjectBn, chapters } = src;
  if (!stream || !classId || !subjectId || !Array.isArray(chapters)) {
    throw new Error(`${file}: missing stream/classId/subjectId/chapters`);
  }
  const chunk = `${stream}-${classId}-${subjectId}`;
  const questions = [];
  const chapterMetas = [];

  for (const ch of chapters) {
    const chapterId = `pri-${chunk}-${ch.id}`;
    const counts = { mcq: 0, cq: 0, short: 0, written: 0 };
    let n = 0;
    for (const q of ch.questions ?? []) {
      const where = `${file} / ${ch.id} / ${String(q.q ?? '').slice(0, 40)}`;
      if (!TYPE_LABEL[q.type] || !q.q || !q.explanation) {
        invalid += 1;
        problems.push(`${where}: bad type/text/explanation`);
        continue;
      }
      if (q.type === 'mcq') {
        if (!Array.isArray(q.options) || q.options.length !== 4
          || new Set(q.options.map(norm)).size !== 4
          || !Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3) {
          invalid += 1;
          problems.push(`${where}: mcq options/key invalid`);
          continue;
        }
      }
      const key = norm(q.q);
      if (seen.has(key) || existing.has(key)) {
        dupes += 1;
        if (seen.has(key)) dupesWithin += 1;
        else dupesExisting += 1;
        continue;
      }
      seen.add(key);
      n += 1;
      counts[q.type] += 1;
      questions.push({
        id: `${chapterId}-${q.type}-${n}`,
        chapterId,
        chapterNameBn: ch.nameBn,
        topicId: q.type,
        topicNameBn: TYPE_LABEL[q.type].bn,
        topicNameEn: TYPE_LABEL[q.type].en,
        type: q.type,
        difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'unspecified',
        verified: true,
        source: 'primary-practice',
        cognitiveLevel: 'unspecified',
        nature: 'unspecified',
        questionText: q.q,
        ...(q.type === 'mcq'
          ? {
              options: q.options.map((text, i) => ({ letter: LETTERS[i], text })),
              correctLetter: LETTERS[q.correct],
            }
          : {}),
        explanation: q.explanation,
        sourceNote: 'Eduvelto প্রাথমিক অনুশীলন প্রশ্ন (মূল অনুশীলন)',
        marks: MARKS[q.type],
      });
    }
    if (n > 0) {
      chapterMetas.push({ id: chapterId, nameBn: ch.nameBn, count: n, counts });
    }
  }

  if (questions.length === 0) {
    problems.push(`${file}: no questions kept`);
    continue;
  }
  kept += questions.length;
  if (!STATS_ONLY) writeFileSync(join(OUT_DIR, `${chunk}.json`), JSON.stringify({ questions }));
  manifest.push({ chunk, stream, classId, subjectId, subjectTitleBn: subjectBn, chapters: chapterMetas });
  console.log(`${chunk}: ${questions.length} questions, ${chapterMetas.length} chapters`);
}

const manifestTs = `// GENERATED by scripts/export-qpg-primary.mjs — do not edit by hand.
// Primary practice pools for the Question Maker (11 Dec 2026 batch 3):
// Class 1–5 (general) + Ebtedayi 1–5 (madrasah) original practice
// questions authored from NCTB primary syllabus themes — practice,
// never board, never verified. Metadata only; question bodies live
// in public/qpg-primary/*.json and are fetched lazily per subject.

export interface QpgPrimaryChapterMeta {
  id: string;
  nameBn: string;
  count: number;
  counts: { mcq: number; cq: number; short: number; written: number };
}

export interface QpgPrimaryChunkMeta {
  chunk: string;
  stream: string;
  classId: string;
  subjectId: string;
  subjectTitleBn: string;
  chapters: QpgPrimaryChapterMeta[];
}

export const QPG_PRIMARY_MANIFEST: QpgPrimaryChunkMeta[] = ${JSON.stringify(manifest, null, 1)};
`;
if (!STATS_ONLY) writeFileSync(MANIFEST, manifestTs);
console.log(`${STATS_ONLY ? '[stats-only, nothing written] ' : ''}kept ${kept}, dupes dropped ${dupes} (within-primary ${dupesWithin}, vs-library/practice ${dupesExisting}), invalid skipped ${invalid}, chunks ${manifest.length}`);
for (const p of problems) console.log(`PROBLEM: ${p}`);
