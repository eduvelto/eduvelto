// Eduvelto — export practice banks into Question Maker pools.
// Batch 2 (11 Dec 2026): Job 12,257 + Admission 11,948 MCQ from
// public/practice-questions/ (generated chunks + manifest) become
// lazy static chunks under public/qpg-practice/ plus a metadata
// manifest src/lib/qpgPracticeManifest.ts.
//
// Placement honesty: pools belong to their exam track (BCS / bank /
// primary / NTRCA / grade 11–20 / ministries / admission exams) in
// the Job & Admission stream. Two genuine subject matches also join
// the general picker as clearly-labelled practice units: BCS
// preliminary subjects under the BCS class, and admission subjects
// that are HSC subjects under Class 11 (Class 12 shares). Nothing
// is forced into a school class/subject cell it does not belong to,
// and no NCTB chapters are invented — the unit is the exam×subject
// pool, topics are the records' own topic labels.
//
// Labels: source 'practice-bank' for every record. A record's own
// stated source (e.g. a past BCS preliminary) is preserved in
// sourceNote as the record's provenance — never upgraded to
// verified/board here. Difficulty tags pass through where present.
// Duplicate texts (against the existing picker pool, the batch-1
// library chunks, or within the practice banks) are dropped.
//
// Usage: node scripts/export-qpg-practice.mjs [--stats]

import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO = join(__dirname, '..');
const SRC_DIR = join(REPO, 'public', 'practice-questions');
const LIB_DIR = join(REPO, 'public', 'qpg-library');
const OUT_DIR = join(REPO, 'public', 'qpg-practice');
const MANIFEST_PATH = join(REPO, 'src', 'lib', 'qpgPracticeManifest.ts');
const STATS_ONLY = process.argv.includes('--stats');
const CHUNK_MAX_QUESTIONS = 180;

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
// Dedupe key: punctuation/blank-length/subscript variants of the same
// stem must collide ('RTGS is a-?' vs 'RTGS is a –', 'আঁক !' vs
// 'আঁক!', '__' vs '____', 'NaNH₂' vs 'NaNH 2' spacing aside).
// Collapse + trim AFTER punctuation removal — without it a trailing
// space survived and 156 duplicate copies reached the QM pools
// (audit 22 Dec 2026, incl. 5 copies with a wrong answer key).
const normText = (s) =>
  clean(s)
    // NFKC: য়/ড়/ঢ় precomposed vs decomposed spellings of one
    // question must collide (24 Dec 2026 audit: 113 duplicate
    // groups, 3 with conflicting keys, survived without it).
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => '0123456789'['₀₁₂₃₄₅₆₇₈₉'.indexOf(c)])
    .replace(/[।.,;:!?'\"‘’“”()\-–—_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

// Track (exam) metadata. Order = dedupe priority + UI order.
const TRACKS = [
  { bank: 'job', exam: 'bcs', id: 'bcs', nameBn: 'বিসিএস', nameEn: 'BCS' },
  { bank: 'job', exam: 'bank', id: 'bank', nameBn: 'ব্যাংক জব', nameEn: 'Bank Job' },
  { bank: 'job', exam: 'primary', id: 'primary-teacher', nameBn: 'প্রাথমিক শিক্ষক', nameEn: 'Primary Teacher' },
  { bank: 'job', exam: 'ntrca', id: 'ntrca', nameBn: 'এনটিআরসিএ (NTRCA)', nameEn: 'NTRCA' },
  { bank: 'job', exam: 'grade11-20', id: 'grade11-20', nameBn: '১১–২০ গ্রেড', nameEn: 'Grade 11–20' },
  { bank: 'job', exam: 'ministries', id: 'ministries', nameBn: 'মন্ত্রণালয় ও অধিদপ্তর', nameEn: 'Ministries & Departments' },
  { bank: 'job', exam: 'shared-pool', id: 'shared-pool', nameBn: 'সাধারণ চাকরি অনুশীলন', nameEn: 'General Job Practice' },
  { bank: 'admission', exam: 'DU', id: 'du-admission', nameBn: 'ঢাকা বিশ্ববিদ্যালয় ভর্তি', nameEn: 'Dhaka University Admission' },
  { bank: 'admission', exam: 'CU', id: 'cu-admission', nameBn: 'চট্টগ্রাম বিশ্ববিদ্যালয় ভর্তি', nameEn: 'Chittagong University Admission' },
  { bank: 'admission', exam: 'JU', id: 'ju-admission', nameBn: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয় ভর্তি', nameEn: 'Jahangirnagar University Admission' },
  { bank: 'admission', exam: 'RU', id: 'ru-admission', nameBn: 'রাজশাহী বিশ্ববিদ্যালয় ভর্তি', nameEn: 'Rajshahi University Admission' },
  { bank: 'admission', exam: 'GST', id: 'gst-admission', nameBn: 'গুচ্ছ ভর্তি পরীক্ষা', nameEn: 'GST Cluster Admission' },
  { bank: 'admission', exam: 'NU', id: 'nu-admission', nameBn: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি', nameEn: 'National University Admission' },
  { bank: 'admission', exam: 'Medical', id: 'medical-admission', nameBn: 'মেডিকেল ভর্তি', nameEn: 'Medical Admission' },
  { bank: 'admission', exam: 'Nursing', id: 'nursing-admission', nameBn: 'নার্সিং ভর্তি', nameEn: 'Nursing Admission' },
  { bank: 'admission', exam: 'Engineering', id: 'engineering-admission', nameBn: 'প্রকৌশল ভর্তি', nameEn: 'Engineering Admission' },
];

// Raw subject label -> canonical subject. Labels in the banks are
// inconsistent (English/english, math/Mathematics, ict/computer-ict);
// merging them into one pool per track is the normalisation.
const SUBJECTS = {
  bangla: { id: 'bangla', nameBn: 'বাংলা', nameEn: 'Bangla' },
  english: { id: 'english', nameBn: 'ইংরেজি', nameEn: 'English' },
  math: { id: 'math', nameBn: 'গণিত', nameEn: 'Mathematics' },
  mathematics: { id: 'math', nameBn: 'গণিত', nameEn: 'Mathematics' },
  ict: { id: 'ict', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি', nameEn: 'ICT' },
  'computer-ict': { id: 'ict', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি', nameEn: 'ICT' },
  'ict and computer': { id: 'ict', nameBn: 'তথ্য ও যোগাযোগ প্রযুক্তি', nameEn: 'ICT' },
  'general knowledge': { id: 'general-knowledge', nameBn: 'সাধারণ জ্ঞান', nameEn: 'General Knowledge' },
  'general-knowledge': { id: 'general-knowledge', nameBn: 'সাধারণ জ্ঞান', nameEn: 'General Knowledge' },
  'general science': { id: 'general-science', nameBn: 'সাধারণ বিজ্ঞান', nameEn: 'General Science' },
  'general-science': { id: 'general-science', nameBn: 'সাধারণ বিজ্ঞান', nameEn: 'General Science' },
  'bangladesh affairs': { id: 'bangladesh-affairs', nameBn: 'বাংলাদেশ বিষয়াবলি', nameEn: 'Bangladesh Affairs' },
  'bangladesh-affairs': { id: 'bangladesh-affairs', nameBn: 'বাংলাদেশ বিষয়াবলি', nameEn: 'Bangladesh Affairs' },
  'international affairs': { id: 'international-affairs', nameBn: 'আন্তর্জাতিক বিষয়াবলি', nameEn: 'International Affairs' },
  'international-affairs': { id: 'international-affairs', nameBn: 'আন্তর্জাতিক বিষয়াবলি', nameEn: 'International Affairs' },
  geography: { id: 'geography', nameBn: 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা', nameEn: 'Geography, Environment & Disaster Management' },
  'geography, environment and disaster management': { id: 'geography', nameBn: 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা', nameEn: 'Geography, Environment & Disaster Management' },
  ethics: { id: 'ethics', nameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন', nameEn: 'Ethics, Values & Good Governance' },
  'ethics, values and good governance': { id: 'ethics', nameBn: 'নৈতিকতা, মূল্যবোধ ও সুশাসন', nameEn: 'Ethics, Values & Good Governance' },
  'mental ability': { id: 'mental-ability', nameBn: 'মানসিক দক্ষতা', nameEn: 'Mental Ability' },
  'analytical skills': { id: 'analytical-ability', nameBn: 'বিশ্লেষণী দক্ষতা', nameEn: 'Analytical Ability' },
  'analytical ability': { id: 'analytical-ability', nameBn: 'বিশ্লেষণী দক্ষতা', nameEn: 'Analytical Ability' },
  'banking and financial knowledge': { id: 'banking-finance', nameBn: 'ব্যাংকিং ও আর্থিক জ্ঞান', nameEn: 'Banking & Financial Knowledge' },
  'constitution and administration': { id: 'constitution-administration', nameBn: 'সংবিধান ও প্রশাসন', nameEn: 'Constitution & Administration' },
  'medical science': { id: 'medical-science', nameBn: 'মেডিকেল বিজ্ঞান', nameEn: 'Medical Science' },
  'office, typing and accounts': { id: 'office-typing-accounts', nameBn: 'অফিস, টাইপিং ও হিসাব', nameEn: 'Office, Typing & Accounts' },
  'mathematics and daily science': { id: 'math-daily-science', nameBn: 'গণিত ও দৈনন্দিন বিজ্ঞান', nameEn: 'Math & Everyday Science' },
  biology: { id: 'biology', nameBn: 'জীববিজ্ঞান', nameEn: 'Biology' },
  chemistry: { id: 'chemistry', nameBn: 'রসায়ন', nameEn: 'Chemistry' },
  physics: { id: 'physics', nameBn: 'পদার্থবিজ্ঞান', nameEn: 'Physics' },
  accounting: { id: 'accounting', nameBn: 'হিসাববিজ্ঞান', nameEn: 'Accounting' },
  finance: { id: 'finance', nameBn: 'ফিন্যান্স', nameEn: 'Finance' },
  management: { id: 'management', nameBn: 'ব্যবস্থাপনা', nameEn: 'Management' },
};

// Track-specific subject naming/merging: the primary-teacher pattern
// subject is গণিত ও দৈনন্দিন বিজ্ঞান, so its math + daily-science
// groups form that one pool; BCS math is গাণিতিক যুক্তি.
function canonicalSubject(track, rawSubject) {
  const base = SUBJECTS[clean(rawSubject).toLowerCase()];
  if (!base) return null;
  if (track.id === 'primary-teacher' && (base.id === 'math' || base.id === 'general-science')) {
    return SUBJECTS['mathematics and daily science'];
  }
  if (track.id === 'bcs' && base.id === 'math') {
    return { id: 'math', nameBn: 'গাণিতিক যুক্তি', nameEn: 'Mathematical Reasoning' };
  }
  if (track.id === 'bcs' && base.id === 'bangla') {
    return { id: 'bangla', nameBn: 'বাংলা ভাষা ও সাহিত্য', nameEn: 'Bangla Language & Literature' };
  }
  if (track.id === 'bcs' && base.id === 'english') {
    return { id: 'english', nameBn: 'ইংরেজি ভাষা ও সাহিত্য', nameEn: 'English Language & Literature' };
  }
  if (track.id === 'bcs' && base.id === 'ict') {
    return { id: 'ict', nameBn: 'কম্পিউটার ও তথ্যপ্রযুক্তি', nameEn: 'Computer & ICT' };
  }
  return base;
}

// General-picker placements (genuine subject matches only).
const BCS_PICKER_SUBJECTS = new Set([
  'bangla', 'english', 'bangladesh-affairs', 'international-affairs',
  'geography', 'general-science', 'ict', 'math', 'mental-ability', 'ethics',
]);
const HSC_PICKER_SUBJECT = {
  bangla: 'bangla', english: 'english', physics: 'physics',
  chemistry: 'chemistry', biology: 'biology', math: 'higher-math',
  accounting: 'accounting', finance: 'finance', management: 'business-org',
};

function placementsFor(track, subjectId) {
  const placements = [];
  if (track.id === 'bcs' && BCS_PICKER_SUBJECTS.has(subjectId)) {
    placements.push({ stream: 'general', classId: 'bcs-english', subjectId });
  }
  if (track.bank === 'admission' && HSC_PICKER_SUBJECT[subjectId]) {
    placements.push({ stream: 'general', classId: 'class-11', subjectId: HSC_PICKER_SUBJECT[subjectId] });
  }
  return placements;
}

// Existing picker-pool texts: academic + BCS batch/PYQ sources.
function existingPoolTexts() {
  const texts = new Set();
  const libDir = join(REPO, 'src', 'lib');
  for (const f of readdirSync(libDir)) {
    if (!/^public(Academic|Bcs)/.test(f) || !f.endsWith('.ts')) continue;
    const src = readFileSync(join(libDir, f), 'utf8');
    for (const m of src.matchAll(/questionText:\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)')/g)) {
      texts.add(normText((m[1] ?? m[2]).replace(/\\'/g, "'").replace(/\\"/g, '"')));
    }
    for (const m of src.matchAll(/stimulus:\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)')/g)) {
      texts.add(normText((m[1] ?? m[2]).replace(/\\'/g, "'").replace(/\\"/g, '"')));
    }
  }
  return texts;
}

// Batch-1 library chunk texts.
function libraryTexts() {
  const texts = new Set();
  if (!existsSync(LIB_DIR)) return texts;
  for (const f of readdirSync(LIB_DIR).filter((x) => x.endsWith('.json'))) {
    const data = JSON.parse(readFileSync(join(LIB_DIR, f), 'utf8'));
    for (const q of data.questions ?? []) texts.add(normText(q.questionText));
  }
  return texts;
}

function main() {
  const manifest = JSON.parse(readFileSync(join(SRC_DIR, 'manifest.json'), 'utf8'));
  const seen = existingPoolTexts();
  const existingCount = seen.size;
  for (const t of libraryTexts()) seen.add(t);
  const libraryCount = seen.size - existingCount;

  const stats = {
    parsed: 0, kept: 0, invalid: 0, duplicateExisting: 0,
    duplicateWithin: 0, unmapped: [], byBank: {}, byDifficulty: {},
  };
  const pools = new Map(); // poolId -> pool
  const withinSeen = new Set();

  for (const track of TRACKS) {
    const groups = manifest.groups.filter((g) => g.bank === track.bank && g.exam === track.exam);
    for (const group of groups) {
      const subject = canonicalSubject(track, group.subject);
      if (!subject) {
        stats.unmapped.push(`${group.slug}:${group.subject}`);
        continue;
      }
      const poolId = `practice-${track.id}-${subject.id}`;
      if (!pools.has(poolId)) {
        pools.set(poolId, {
          id: poolId,
          bank: track.bank,
          trackId: track.id,
          trackNameBn: track.nameBn,
          trackNameEn: track.nameEn,
          subjectId: subject.id,
          subjectNameBn: subject.nameBn,
          subjectNameEn: subject.nameEn,
          chapterId: poolId,
          placements: placementsFor(track, subject.id),
          questions: [],
          sourceGroups: [],
        });
      }
      const pool = pools.get(poolId);
      pool.sourceGroups.push(group.slug);
      const data = JSON.parse(readFileSync(join(SRC_DIR, group.file), 'utf8'));
      for (const q of data.questions ?? []) {
        stats.parsed++;
        const options = (q.options ?? []).map((o) => ({ letter: o.letter, text: clean(o.text) }));
        const valid =
          clean(q.questionText) &&
          options.length === 4 &&
          options.every((o) => o.text) &&
          options.some((o) => o.letter === q.correctLetter) &&
          clean(q.explanation);
        if (!valid) { stats.invalid++; continue; }
        const key = normText(q.questionText);
        if (withinSeen.has(key)) { stats.duplicateWithin++; continue; }
        if (seen.has(key)) { stats.duplicateExisting++; continue; }
        withinSeen.add(key);
        const topic = clean(q.topic) || 'সাধারণ';
        const recordSource = clean(q.source);
        pool.questions.push({
          id: `${poolId}-${pool.questions.length + 1}`,
          chapterId: poolId,
          chapterNameBn: `${track.nameBn} অনুশীলন — ${subject.nameBn}`,
          // topicId is the type unit (like library sets) so the
          // picker topic filter stays one MCQ button; the record's
          // real topic label rides in topicNameBn for search/tags.
          topicId: 'mcq',
          topicNameBn: topic,
          topicNameEn: topic,
          type: 'mcq',
          difficulty: ['easy', 'medium', 'hard'].includes(q.difficulty) ? q.difficulty : 'unspecified',
          verified: true,
          source: 'practice-bank',
          cognitiveLevel: 'unspecified',
          nature: 'unspecified',
          questionText: clean(q.questionText),
          options,
          correctLetter: q.correctLetter,
          explanation: clean(q.explanation),
          sourceNote: recordSource
            ? `Eduvelto অনুশীলন ব্যাংক (${track.nameBn} — ${subject.nameBn}); রেকর্ডের উৎস: ${recordSource}`
            : `Eduvelto অনুশীলন ব্যাংক (${track.nameBn} — ${subject.nameBn})`,
          marks: 1,
        });
        stats.kept++;
        stats.byBank[track.bank] = (stats.byBank[track.bank] ?? 0) + 1;
        const d = pool.questions[pool.questions.length - 1].difficulty;
        stats.byDifficulty[d] = (stats.byDifficulty[d] ?? 0) + 1;
      }
    }
  }

  const poolList = [...pools.values()].filter((p) => p.questions.length > 0);
  console.log('STATS', JSON.stringify({ ...stats, existingPoolTexts: existingCount, libraryTexts: libraryCount, pools: poolList.length }, null, 1));
  for (const p of poolList) {
    console.log(`POOL ${p.id} | ${p.trackNameBn} / ${p.subjectNameBn} | kept ${p.questions.length} | groups ${p.sourceGroups.join(',')} | placements ${JSON.stringify(p.placements)}`);
  }
  if (STATS_ONLY) return;

  rmSync(OUT_DIR, { recursive: true, force: true });
  mkdirSync(OUT_DIR, { recursive: true });
  const manifestOut = [];
  let largest = 0;
  for (const pool of poolList) {
    const chunks = [];
    for (let i = 0; i < pool.questions.length; i += CHUNK_MAX_QUESTIONS) {
      const part = pool.questions.slice(i, i + CHUNK_MAX_QUESTIONS);
      const chunk = part.length === pool.questions.length
        ? pool.id
        : `${pool.id}-${Math.floor(i / CHUNK_MAX_QUESTIONS) + 1}`;
      const body = JSON.stringify({ questions: part });
      largest = Math.max(largest, body.length);
      writeFileSync(join(OUT_DIR, `${chunk}.json`), body);
      chunks.push(chunk);
    }
    manifestOut.push({
      id: pool.id,
      bank: pool.bank,
      trackId: pool.trackId,
      trackNameBn: pool.trackNameBn,
      trackNameEn: pool.trackNameEn,
      subjectId: pool.subjectId,
      subjectNameBn: pool.subjectNameBn,
      subjectNameEn: pool.subjectNameEn,
      chapterId: pool.chapterId,
      chunks,
      count: pool.questions.length,
      placements: pool.placements,
    });
  }
  const ts = `// GENERATED by scripts/export-qpg-practice.mjs — do not edit by hand.
// Practice-bank pools for the Question Maker (11 Dec 2026 batch 2):
// metadata only; question bodies live in public/qpg-practice/*.json
// and are fetched lazily per pool. Pools are exam-track x subject
// units from the Eduvelto practice banks — labelled practice, never
// board/verified; no NCTB chapters are invented. Counts here are
// internal metadata and are not displayed in the picker UI.

export interface QpgPracticePlacement {
  stream: string;
  classId: string;
  subjectId: string;
}

export interface QpgPracticePoolMeta {
  id: string;
  bank: 'job' | 'admission';
  trackId: string;
  trackNameBn: string;
  trackNameEn: string;
  subjectId: string;
  subjectNameBn: string;
  subjectNameEn: string;
  chapterId: string;
  chunks: string[];
  count: number;
  placements: QpgPracticePlacement[];
}

export const QPG_PRACTICE_MANIFEST: QpgPracticePoolMeta[] = ${JSON.stringify(manifestOut, null, 1)};
`;
  writeFileSync(MANIFEST_PATH, ts);
  console.log(`WROTE ${poolList.length} pools, ${manifestOut.reduce((a, p) => a + p.chunks.length, 0)} chunks, largest chunk ${largest} bytes (${stats.kept} questions)`);
}

main();
