#!/usr/bin/env node
// Generate the lazy-loaded PRACTICE-question chunks:
// public/practice-questions/job-<exam>-<subject>.json (Job drafts)
// public/practice-questions/admission-<exam>-<subject>.json (Admission drafts)
// + public/practice-questions/manifest.json
//
// SOURCE: banks/job-questions-drafts/ + banks/admission-questions-drafts/
// (landed bank copies, 29 Nov 2026). These are DRAFTS — every question
// served here is PRACTICE, never Verified. The generator enforces the
// owner's honesty rules at build time:
//
//   * Mirror PYQ drafts that still carry no explanation (110 after
//     the 29 Nov 2026 cleanup — 1,450 of the original 1,560 mirrors
//     gained an AI-drafted explanation and now join the live set)
//     stay OUT — none is invented here.
//   * Only questions with a real key AND a non-empty explanation are
//     served. Invalid shape (missing text, != 4 options, key outside
//     0–3, empty explanation) is dropped and counted, never fixed up.
//   * Answer options are served in their STORED order — never
//     shuffled (owner: verify content first, THEN shuffle).
//   * No verdict/status field is emitted, with ONE exception (30 Nov
//     2026, owner order 07:08 + Worker E): a question that PASSED the
//     strict AI check carries an optional `aiCheck` field
//     {status:'ai-checked', aiName, checkedAt}. It is never
//     'verified' and never carries the 'যাচাইকৃত' label — the UI
//     renders the DISTINCT teal "AI-যাচাইকৃত" badge from it. A
//     failed/unparsed check leaves the question plain Practice (the
//     flag lives only in the review queue).
//   * No question, explanation, key, or source is invented anywhere.
//
// Deterministic: same bank input → byte-identical JSON. Run via
// `npm run generate:practice-chunks` (wired into build:pages).
// Totals are asserted exactly — a bank change that moves a count
// fails the build loudly instead of silently serving a wrong count.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const banksDir = join(root, 'banks');
const outDir = join(root, 'public', 'practice-questions');

// Pinned live counts (29 Nov 2026 cleanup — owner order "sob live
// koro" + audit-fix order 11:52; 3 Dec 2026 owner order "সেগুলো বাদ
// দিয়ে দাও" removed 199 disputed questions): Job = 7,682 bank items
// − 75 mirror drafts still with no explanation = 7,607. Admission =
// 1,094 (1,097 − 3 removed), all with keys + explanations.
// 11 Dec 2026 (owner order "agola question bank a add koro"): +185
// Medical Science Set-4 2026 questions (JOBQ-T###, bcs/medical-science;
// 14 debatable keys + 1 exact duplicate held back) — Job 12,072 → 12,257.
// 12 Dec 2026 (owner order "agola add koro"): +15 DU Science unit
// 2026-27 English MCQs (PYQ-DU-936..950, owner-supplied paper) —
// Admission 11,948 → 11,963.
// 12 Dec 2026 (owner order "add koro"): +52 VAT Audit/Intelligence
// Directorate Ucchoman Shohokari 2026 written-paper items (JOBQ-V001..V052,
// written Q1-3,5-7,9-12 as practice MCQs; Q4 bhab-somprosaron + Q8 paragraph
// held, no MCQ form) — Job 12,257 -> 12,309.
// 12 Dec 2026 (owner order "agola o question bank a likho"): +5,538
// hand-note items (JOBQ-HN0001..5538, grade11-20 bangla/english/math/gk;
// low-confidence, blank, over-long and duplicates held back) — Job 12,309 -> 17,847.
// 13 Dec 2026 (owner order "add koro"): +56 BRDB Nirokkha Sohokari 2026
// written-paper items (JOBQ-BR001..056, grade11-20 bangla/math/english/gk;
// 2 held: ambiguous bagdhara + disputed public-university count) — Job 17,847 -> 17,903.
// 23 Dec 2026: 6 exact-duplicate records removed (5 GST English
// cross-unit + 1 BCS English) — Job 17,903 -> 17,902,
// Admission 11,963 -> 11,958.
const EXPECTED = { job: 17902, admission: 11958, mirrorDropped: 26 };

// AI-checked map (30 Nov 2026, owner order 07:08 + Worker E):
// questions that PASSED the strict AI check carry an optional
// `aiCheck` field in the chunks. The pass rule mirrors
// passesAiCheck() in src/lib/aiCheckedStatus.ts exactly
// (verdict=agree AND aiAnswerLetter=storedKeyLetter AND
// explanationSound=true) — kept in sync by hand, because this
// generator is plain Node and cannot import the TS lib. If a
// question ever has both a passing and a failing record, the
// failing one wins (mirrors aiCheckStatusFor()).
const AI_RESULTS_DIR = join(root, 'verification-batches-2026-11-30', 'results');
function loadAiCheckedMap() {
  const perId = new Map(); // id -> { passed, aiName, checkedAt }
  if (!existsSync(AI_RESULTS_DIR)) return new Map();
  for (const file of readdirSync(AI_RESULTS_DIR).filter((f) => f.endsWith('.results.json')).sort()) {
    let data;
    try {
      data = JSON.parse(readFileSync(join(AI_RESULTS_DIR, file), 'utf8'));
    } catch {
      continue;
    }
    for (const r of data.questions ?? []) {
      if (!r || typeof r.questionId !== 'string') continue;
      const passes =
        r.verdict === 'agree' && r.aiAnswerLetter === r.storedKeyLetter && r.explanationSound === true;
      const prev = perId.get(r.questionId);
      if (!prev) {
        perId.set(r.questionId, { passed: passes, aiName: r.aiName, checkedAt: r.checkedAt });
      } else if (!passes) {
        prev.passed = false;
      } else if (prev.passed && typeof r.checkedAt === 'string' && r.checkedAt > prev.checkedAt) {
        prev.aiName = r.aiName;
        prev.checkedAt = r.checkedAt;
      }
    }
  }
  const out = new Map();
  for (const [id, v] of perId) {
    if (v.passed) out.set(id, { status: 'ai-checked', aiName: v.aiName, checkedAt: v.checkedAt });
  }
  return out;
}
const AI_CHECKED = loadAiCheckedMap();
let aiCheckedAttached = 0;

const EXAM_BN = {
  bcs: 'বিসিএস',
  bank: 'ব্যাংক',
  primary: 'প্রাথমিক শিক্ষক',
  ntrca: 'এনটিআরসিএ',
  'grade11-20': '১১–২০ গ্রেড',
  ministries: 'মন্ত্রণালয়',
  'shared-pool': 'সাধারণ ভাণ্ডার',
  du: 'ঢাকা বিশ্ববিদ্যালয়',
  cu: 'চট্টগ্রাম বিশ্ববিদ্যালয়',
  ru: 'রাজশাহী বিশ্ববিদ্যালয়',
  ju: 'জাহাঙ্গীরনগর বিশ্ববিদ্যালয়',
  gst: 'গুচ্ছ ভর্তি পরীক্ষা',
  nu: 'জাতীয় বিশ্ববিদ্যালয়',
  medical: 'মেডিকেল ভর্তি',
  nursing: 'নার্সিং ভর্তি',
  engineering: 'প্রকৌশল ভর্তি',
};

const SUBJECT_BN = {
  Bangla: 'বাংলা',
  English: 'ইংরেজি',
  Mathematics: 'গণিত',
  Physics: 'পদার্থবিজ্ঞান',
  Chemistry: 'রসায়ন',
  Biology: 'জীববিজ্ঞান',
  'General Knowledge': 'সাধারণ জ্ঞান',
  'General Science': 'সাধারণ বিজ্ঞান',
  'Medical Science': 'মেডিকেল বিজ্ঞান',
  'ICT and Computer': 'আইসিটি ও কম্পিউটার',
  'computer-ict': 'কম্পিউটার ও আইসিটি',
  'Mental Ability': 'মানসিক দক্ষতা',
  'Bangladesh Affairs': 'বাংলাদেশ বিষয়াবলি',
  'International Affairs': 'আন্তর্জাতিক বিষয়াবলি',
  'Geography, Environment and Disaster Management': 'ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা',
  'Ethics, Values and Good Governance': 'নৈতিকতা, মূল্যবোধ ও সুশাসন',
  'Constitution and Administration': 'সংবিধান ও প্রশাসন',
  'Analytical Skills': 'বিশ্লেষণী দক্ষতা',
  'Banking and Financial Knowledge': 'ব্যাংকিং ও আর্থিক জ্ঞান',
  'Mathematics and Daily Science': 'গণিত ও দৈনন্দিন বিজ্ঞান',
  'Office, Typing and Accounts': 'অফিস, টাইপিং ও হিসাব',
  Accounting: 'হিসাববিজ্ঞান',
  Management: 'ব্যবস্থাপনা',
  Finance: 'অর্থায়ন',
  'Analytical Ability': 'বিশ্লেষণী দক্ষতা',
};

function slugify(s) {
  return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'other';
}

function listJsonFiles(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.isFile() && e.name.endsWith('.json')) out.push(p);
    }
  };
  walk(dir);
  return out.sort();
}

function loadItems(file) {
  const d = JSON.parse(readFileSync(file, 'utf8'));
  if (Array.isArray(d)) return d.filter((x) => x && typeof x === 'object');
  if (d && typeof d === 'object') {
    for (const k of ['questions', 'items', 'bank', 'drafts']) {
      if (Array.isArray(d[k])) return d[k].filter((x) => x && typeof x === 'object');
    }
  }
  return [];
}

function keyOf(q) {
  for (const k of ['correct_index', 'correctOptionIndex', 'correct_answer_index']) {
    if (q[k] !== undefined && q[k] !== null) return q[k];
  }
  return null;
}

const LETTERS = ['A', 'B', 'C', 'D'];
const dropped = { mirrorNoExplanation: 0, mirrorNoKey: 0, invalid: [] };
const seenContent = new Set();

/** Validate + normalise one bank item into a chunk question, or null (dropped). */
function normalise(q, bank) {
  const id = typeof q.id === 'string' ? q.id.trim() : '';
  const questionText = typeof q.question === 'string' ? q.question.trim() : '';
  const options = Array.isArray(q.options) ? q.options : [];
  const key = keyOf(q);
  const explanation = typeof q.explanation === 'string' ? q.explanation.trim() : '';
  // Mirror drafts: no explanation (and 6 have no key either) — stay out.
  if (bank === 'job' && explanation === '') {
    if (key === null) dropped.mirrorNoKey += 1;
    else dropped.mirrorNoExplanation += 1;
    return null;
  }
  if (bank === 'job' && key === null) {
    dropped.mirrorNoKey += 1;
    return null;
  }
  if (!id || !questionText || options.length !== 4 || options.some((o) => typeof o !== 'string' || !o.trim())) {
    dropped.invalid.push(`${id || '(no id)'}: bad text/options`);
    return null;
  }
  if (typeof key !== 'number' || key < 0 || key > 3) {
    dropped.invalid.push(`${id}: bad key ${String(key)}`);
    return null;
  }
  if (explanation === '') {
    dropped.invalid.push(`${id}: empty explanation`);
    return null;
  }
  // Full-content dedupe (text + options): distinct questions that
  // share a generic stem (e.g. "Choose the correct sentence:") are
  // DIFFERENT questions — only byte-identical content is dropped.
  const sig = `${questionText}\n${options.join('\n')}`;
  if (seenContent.has(sig)) {
    dropped.invalid.push(`${id}: duplicate content`);
    return null;
  }
  seenContent.add(sig);
  const out = {
    id,
    questionText,
    options: options.map((text, i) => ({ letter: LETTERS[i], text: String(text) })),
    correctLetter: LETTERS[key],
    explanation,
    topic: typeof q.topic === 'string' ? q.topic : '',
    difficulty: typeof q.difficulty === 'string' ? q.difficulty : '',
    source: typeof q.syllabus_source === 'string' ? q.syllabus_source : '',
  };
  // AI-checked (30 Nov 2026): only a strict-rule pass attaches the
  // field. A failing/unparsed check attaches nothing — the question
  // stays plain Practice.
  const check = AI_CHECKED.get(id);
  if (check) {
    out.aiCheck = check;
    aiCheckedAttached += 1;
  }
  return out;
}

function buildBank(bank, bankDir, examOf, subjectOf) {
  const groups = new Map();
  for (const file of listJsonFiles(bankDir)) {
    if (basename(file).toLowerCase().includes('index')) continue;
    for (const q of loadItems(file)) {
      const nq = normalise(q, bank);
      if (!nq) continue;
      const exam = examOf(q);
      const subject = subjectOf(q);
      const slug = `${bank}-${slugify(exam)}-${slugify(subject)}`;
      let g = groups.get(slug);
      if (!g) {
        g = {
          slug,
          bank,
          kind: 'practice',
          exam: String(exam),
          examBn: EXAM_BN[String(exam).toLowerCase()] ?? String(exam),
          subject: String(subject),
          subjectBn: SUBJECT_BN[String(subject)] ?? String(subject),
          count: 0,
          questions: [],
        };
        groups.set(slug, g);
      }
      g.questions.push(nq);
      g.count = g.questions.length;
    }
  }
  return [...groups.values()].sort((a, b) => (a.slug < b.slug ? -1 : 1));
}

const jobGroups = buildBank('job', join(banksDir, 'job-questions-drafts'), (q) => q.exam_canonical ?? '?', (q) => q.subject_canonical ?? '?');
const admGroups = buildBank('admission', join(banksDir, 'admission-questions-drafts'), (q) => q.exam ?? '?', (q) => q.subject ?? '?');

const jobTotal = jobGroups.reduce((n, g) => n + g.count, 0);
const admTotal = admGroups.reduce((n, g) => n + g.count, 0);
const mirrorDropped = dropped.mirrorNoExplanation + dropped.mirrorNoKey;

if (jobTotal !== EXPECTED.job) {
  console.error(`ERROR: expected ${EXPECTED.job} live Job questions, got ${jobTotal}`);
  process.exit(1);
}
if (admTotal !== EXPECTED.admission) {
  console.error(`ERROR: expected ${EXPECTED.admission} live Admission questions, got ${admTotal}`);
  process.exit(1);
}
if (mirrorDropped !== EXPECTED.mirrorDropped) {
  console.error(`ERROR: expected ${EXPECTED.mirrorDropped} mirror drafts dropped, got ${mirrorDropped}`);
  process.exit(1);
}
if (dropped.invalid.length > 0) {
  console.error(`ERROR: ${dropped.invalid.length} invalid items dropped:`, dropped.invalid.slice(0, 10));
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
// Remove stale chunk files from earlier runs (never the manifest).
if (existsSync(outDir)) {
  for (const f of readdirSync(outDir)) {
    if (/^(job|admission)-.*\.json$/.test(f)) rmSync(join(outDir, f));
  }
}
const groups = [...jobGroups, ...admGroups].sort((a, b) => (a.slug < b.slug ? -1 : 1));
for (const g of groups) {
  const file = `${g.slug}.json`;
  writeFileSync(join(outDir, file), `${JSON.stringify(g, null, 2)}\n`, 'utf8');
}
const manifest = {
  generatedAt: new Date().toISOString(),
  generator: 'scripts/generate-practice-question-chunks.mjs',
  jobTotal,
  admissionTotal: admTotal,
  total: jobTotal + admTotal,
  jobGroups: jobGroups.length,
  admissionGroups: admGroups.length,
  // AI-checked (30 Nov 2026): how many questions carry aiCheck in
  // THIS generation — the test asserts the chunks match this exactly,
  // so a later batch landing mid-run can never make the count drift.
  aiCheckedTotal: aiCheckedAttached,
  groups: groups.map((g) => ({
    slug: g.slug,
    bank: g.bank,
    exam: g.exam,
    examBn: g.examBn,
    subject: g.subject,
    subjectBn: g.subjectBn,
    count: g.count,
    file: `${g.slug}.json`,
  })),
};
writeFileSync(join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(`practice chunks: ${groups.length} files (${jobGroups.length} job + ${admGroups.length} admission), ${jobTotal} job + ${admTotal} admission = ${jobTotal + admTotal} questions`);
console.log(`dropped mirror drafts: ${mirrorDropped} (no explanation ${dropped.mirrorNoExplanation} + no key ${dropped.mirrorNoKey}); invalid: 0`);
console.log(`AI-checked attached: ${aiCheckedAttached} questions carry aiCheck {status:'ai-checked'} (strict-rule passes in verification-batches-2026-11-30/results/)`);
