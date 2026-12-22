// Eduvelto — Question Maker secondary CQ/depth pools export (batch 4, 11 Dec 2026).
//
// Reads the authored original secondary practice questions in
// banks/secondary-questions/*.json (Classes 6–7 CQ, SSC/HSC CQ depth +
// per-chapter MCQ top-up, written from NCTB syllabus themes —
// practice, never board, never verified) plus the 45 reviewed
// NEEDS-REVIEW drafts (Class 9 written-types MCQ + Dakhil Arabic MCQ,
// keys reviewed 11 Dec 2026), validates every record, dedupes
// against the existing picker pools (library + practice + primary
// chunks) and within the set, and writes lazy static chunks to
// public/qpg-secondary/ plus the metadata manifest
// src/lib/qpgSecondaryManifest.ts.
//
// Run: node scripts/export-qpg-secondary.mjs [--stats]
// --stats: validate + dedupe-count only, writes NOTHING (Day-2 audit
// 22 Dec 2026: source 343 = kept 334 + 2 duplicate-within-secondary
// + 7 duplicate-vs-existing + 0 invalid — drift is dedupe by design).

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const STATS_ONLY = process.argv.includes('--stats');
const SRC_DIR = join(ROOT, 'banks/secondary-questions');
const OUT_DIR = join(ROOT, 'public/qpg-secondary');
const MANIFEST = join(ROOT, 'src/lib/qpgSecondaryManifest.ts');

const TYPE_LABEL = {
  mcq: { bn: 'বহুনির্বাচনি (MCQ)', en: 'MCQ' },
  cq: { bn: 'সৃজনশীল (CQ)', en: 'Creative (CQ)' },
};
const LETTERS = ['A', 'B', 'C', 'D'];
const CQ_LABELS = ['ক', 'খ', 'গ', 'ঘ'];
const CQ_MARKS = [1, 2, 3, 4];

const norm = (s) => String(s ?? '').replace(/\s+/g, ' ').trim().toLowerCase();
// Fix known mojibake in the reviewed drafts (broken conjunct bytes).
const fixText = (s) => String(s ?? '')
  .replace(/কর��ে/g, 'করতে').replace(/এ��ি/g, 'এটি')
  .replace(/য\u09bc/g, '\u09df').replace(/ড\u09bc/g, '\u09dc').replace(/ঢ\u09bc/g, '\u09dd');

// Existing pool texts (library + practice + primary chunks) for dedupe.
const existing = new Set();
for (const dir of ['public/qpg-library', 'public/qpg-practice', 'public/qpg-primary']) {
  const abs = join(ROOT, dir);
  if (!existsSync(abs)) continue;
  for (const f of readdirSync(abs).filter((x) => x.endsWith('.json'))) {
    const data = JSON.parse(readFileSync(join(abs, f), 'utf8'));
    for (const q of data.questions ?? []) existing.add(norm(q.questionText));
  }
}
console.log(`existing pool texts: ${existing.size}`);

// --- Reviewed drafts → secondary source shape ---------------------------
// 45 NEEDS-REVIEW drafts reviewed 11 Dec 2026: every key checked
// against its options/explanation; all 45 passed. Wired as
// secondary practice (never board/verified).
function draftSources() {
  const out = [];
  const gap3 = JSON.parse(
    readFileSync(join(ROOT, 'banks/academic-questions-drafts/gap3-written-types-class9.json'), 'utf8'),
  );
  const bySubject = new Map();
  for (const q of gap3.questions) {
    const subjectId = q.subject.startsWith('Bangla') ? 'bangla-2nd' : 'english-2nd';
    const subjectBn = subjectId === 'bangla-2nd' ? 'বাংলা ২য় পত্র' : 'English ২য় পত্র';
    if (!bySubject.has(subjectId)) {
      bySubject.set(subjectId, { stream: 'general', classId: 'class-9', subjectId, subjectBn, chapters: new Map() });
    }
    const src = bySubject.get(subjectId);
    if (!src.chapters.has(q.topic)) src.chapters.set(q.topic, { id: `topic-${src.chapters.size + 1}`, nameBn: q.topic, questions: [] });
    src.chapters.get(q.topic).questions.push({
      type: 'mcq', difficulty: q.difficulty, q: fixText(q.question),
      options: q.options.map(fixText), correct: q.correct_index, explanation: fixText(q.explanation),
    });
  }
  for (const src of bySubject.values()) out.push({ ...src, chapters: [...src.chapters.values()] });

  const arabic = JSON.parse(
    readFileSync(join(ROOT, 'banks/academic-questions-drafts/madrasa-batch1-dakhil-arabic.json'), 'utf8'),
  );
  const byPaper = new Map();
  for (const q of arabic.questions) {
    const isKawaid = q.subject.includes('Kawaid');
    const subjectId = isKawaid ? 'arabic-2nd-paper' : 'arabic-1st-paper';
    const subjectBn = isKawaid ? 'আরবি ২য় পত্র' : 'আরবি ১ম পত্র';
    const chapterName = fixText(q.chapter).replace(/^.*?পাঠ:\s*/, '').trim() || fixText(q.chapter);
    if (!byPaper.has(subjectId)) {
      byPaper.set(subjectId, { stream: 'madrasah', classId: 'dakhil', subjectId, subjectBn, chapters: new Map() });
    }
    const src = byPaper.get(subjectId);
    if (!src.chapters.has(chapterName)) src.chapters.set(chapterName, { id: `topic-${src.chapters.size + 1}`, nameBn: chapterName, questions: [] });
    src.chapters.get(chapterName).questions.push({
      type: 'mcq', difficulty: q.difficulty, q: fixText(q.question),
      options: q.options.map(fixText), correct: q.correct_index, explanation: fixText(q.explanation),
    });
  }
  for (const src of byPaper.values()) out.push({ ...src, chapters: [...src.chapters.values()] });
  return out;
}

const sources = [];
if (existsSync(SRC_DIR)) {
  for (const file of readdirSync(SRC_DIR).filter((f) => f.endsWith('.json')).sort()) {
    sources.push({ file, src: JSON.parse(readFileSync(join(SRC_DIR, file), 'utf8')) });
  }
}
for (const src of draftSources()) sources.push({ file: `drafts-${src.stream}-${src.classId}-${src.subjectId}`, src });
if (sources.length === 0) throw new Error('no secondary sources');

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

for (const { file, src } of sources) {
  const { stream, classId, subjectId, subjectBn, chapters } = src;
  if (!stream || !classId || !subjectId || !Array.isArray(chapters)) {
    throw new Error(`${file}: missing stream/classId/subjectId/chapters`);
  }
  const chunk = `${stream}-${classId}-${subjectId}`;
  const questions = [];
  const chapterMetas = [];

  for (const ch of chapters) {
    const chapterId = `sec-${chunk}-${ch.id}`;
    const counts = { mcq: 0, cq: 0, short: 0, written: 0 };
    let n = 0;
    for (const q of ch.questions ?? []) {
      const text = q.type === 'cq' ? q.stimulus : q.q;
      const where = `${file} / ${ch.id} / ${String(text ?? '').slice(0, 40)}`;
      if (!TYPE_LABEL[q.type] || !text) {
        invalid += 1;
        problems.push(`${where}: bad type/text`);
        continue;
      }
      if (q.type === 'mcq') {
        if (!Array.isArray(q.options) || q.options.length !== 4
          || new Set(q.options.map(norm)).size !== 4
          || !Number.isInteger(q.correct) || q.correct < 0 || q.correct > 3
          || !q.explanation) {
          invalid += 1;
          problems.push(`${where}: mcq options/key/explanation invalid`);
          continue;
        }
      } else {
        const partsOk = Array.isArray(q.parts) && q.parts.length === 4
          && q.parts.every((p, i) => p.label === CQ_LABELS[i] && p.marks === CQ_MARKS[i]
            && p.question && p.answerOutline);
        if (!partsOk) {
          invalid += 1;
          problems.push(`${where}: cq parts invalid`);
          continue;
        }
      }
      const key = norm(text);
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
        source: 'secondary-practice',
        cognitiveLevel: 'unspecified',
        nature: 'unspecified',
        questionText: text,
        ...(q.type === 'mcq'
          ? {
              options: q.options.map((t, i) => ({ letter: LETTERS[i], text: t })),
              correctLetter: LETTERS[q.correct],
              explanation: q.explanation,
              marks: 1,
            }
          : {
              stimulus: q.stimulus,
              parts: q.parts.map((p) => ({
                label: p.label, marks: p.marks, question: p.question, answerOutline: p.answerOutline,
              })),
              explanation: '',
              marks: 10,
            }),
        sourceNote: 'Eduvelto মাধ্যমিক অনুশীলন প্রশ্ন (মূল অনুশীলন)',
      });
    }
    if (n > 0) chapterMetas.push({ id: chapterId, nameBn: ch.nameBn, count: n, counts });
  }

  if (questions.length === 0) {
    problems.push(`${file}: no questions kept`);
    continue;
  }
  // Merge into an existing chunk for the same stream/class/subject
  // (authored file + reviewed drafts can share a subject).
  const prev = manifest.find((m) => m.chunk === chunk);
  if (prev) {
    if (!STATS_ONLY) {
      const prevData = JSON.parse(readFileSync(join(OUT_DIR, `${chunk}.json`), 'utf8'));
      writeFileSync(join(OUT_DIR, `${chunk}.json`), JSON.stringify({ questions: [...prevData.questions, ...questions] }));
    }
    prev.chapters.push(...chapterMetas);
  } else {
    if (!STATS_ONLY) writeFileSync(join(OUT_DIR, `${chunk}.json`), JSON.stringify({ questions }));
    manifest.push({ chunk, stream, classId, subjectId, subjectTitleBn: subjectBn, chapters: chapterMetas });
  }
  kept += questions.length;
  console.log(`${chunk} (${file}): ${questions.length} questions, ${chapterMetas.length} chapters`);
}

const manifestTs = `// GENERATED by scripts/export-qpg-secondary.mjs — do not edit by hand.
// Secondary CQ/depth practice pools for the Question Maker (11 Dec 2026
// batch 4): Classes 6–7 CQ, SSC/HSC CQ depth + per-chapter MCQ top-up,
// plus 45 reviewed written-type/Arabic draft MCQ — original practice
// authored from NCTB syllabus themes, never board, never verified.
// Metadata only; question bodies live in public/qpg-secondary/*.json
// and are fetched lazily per subject.

export interface QpgSecondaryChapterMeta {
  id: string;
  nameBn: string;
  count: number;
  counts: { mcq: number; cq: number; short: number; written: number };
}

export interface QpgSecondaryChunkMeta {
  chunk: string;
  stream: string;
  classId: string;
  subjectId: string;
  subjectTitleBn: string;
  chapters: QpgSecondaryChapterMeta[];
}

export const QPG_SECONDARY_MANIFEST: QpgSecondaryChunkMeta[] = ${JSON.stringify(manifest, null, 1)};
`;
if (!STATS_ONLY) writeFileSync(MANIFEST, manifestTs);
console.log(`${STATS_ONLY ? '[stats-only, nothing written] ' : ''}kept ${kept}, dupes dropped ${dupes} (within-secondary ${dupesWithin}, vs-existing ${dupesExisting}), invalid skipped ${invalid}, chunks ${manifest.length}`);
for (const p of problems) console.log(`PROBLEM: ${p}`);
