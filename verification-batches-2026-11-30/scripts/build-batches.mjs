#!/usr/bin/env node
// Worker E (30 Nov 2026) — build the AI-verification batch set.
// READ-ONLY wrt banks/: reads banks/job-questions-drafts + banks/admission-questions-drafts
// and the 29 Nov cleanup artefacts; writes ONLY under verification-batches-2026-11-30/.
// Deterministic: same bank input -> byte-identical batches.
//
// POOL DEFINITION (reconciled 30 Nov 2026 — see ../inventory.json):
//   * Draft banks total 8,975 unique IDs (Job 7,878 + Admission 1,097 incl. 120 Nursing).
//   * The published Verified pool (208 = 35 Batch-1 + 173 PYQ-46th) uses DISJOINT ids —
//     it is NOT subtracted from the drafts; it never was in them.
//   * 110 Job drafts have no explanation (all PYQ mirror drafts). The generator
//     (scripts/generate-practice-question-chunks.mjs) excludes exactly those 110,
//     so live Practice = 8,865 (Job 7,768 + Admission 1,097).
//   * All 59 key-suspect flags are a SUBSET of those 110 (verified by set
//     intersection) — they are NOT an additional subtraction.
//   * AI-CHECKABLE POOL = the 8,865 live Practice questions (key + explanation
//     present). The 110 go to flagged/flagged-queue.json instead: an AI cannot
//     judge "explanation soundness" where no explanation exists.
//   * CAVEAT (do not hide): Job bank records also carry review_verdict
//     VERIFIED 1,208 + VERIFIED-AFTER-FIX 130 = 1,338 items. Those are NOT part
//     of the published 208 Verified pool and are served as Practice today.
//     They are INCLUDED in the AI-check pool below; excluding them is an
//     owner decision, not taken here.
// Key fields: Job uses correct_index, Admission uses correctOptionIndex,
// Nursing uses correct_index — keyOf() accepts correct_index,
// correctOptionIndex, correct_answer_index (same order as the generator).
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const outDir = join(root, 'verification-batches-2026-11-30');
const BATCH_SIZE = 50;
const LETTERS = ['A', 'B', 'C', 'D'];

function listJsonFiles(dir) {
  const out = [];
  const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p); else if (e.name.endsWith('.json')) out.push(p);
  } };
  walk(dir); return out.sort();
}
function loadItems(file) {
  const d = JSON.parse(readFileSync(file, 'utf8'));
  if (Array.isArray(d)) return d.filter((x) => x && typeof x === 'object');
  if (d && typeof d === 'object') for (const k of ['questions', 'items', 'bank', 'drafts'])
    if (Array.isArray(d[k])) return d[k].filter((x) => x && typeof x === 'object');
  return [];
}
function keyOf(q) {
  for (const k of ['correct_index', 'correctOptionIndex', 'correct_answer_index'])
    if (q[k] !== undefined && q[k] !== null) return q[k];
  return null;
}
function examOf(q, bank) {
  return String(q.exam_canonical ?? q.exam ?? (bank === 'job' ? 'unknown' : 'unknown'));
}
function subjectOf(q) {
  return String(q.subject_canonical ?? q.subject ?? 'unknown');
}

const flagsPath = join(root, '..', 'verification-batches-2026-11-29', 'key-suspect-flags.json');
const flags = JSON.parse(readFileSync(flagsPath, 'utf8')).flags; // id -> Bangla note

const inventory = {
  generatedAt: new Date().toISOString(),
  generatedBy: 'verification-batches-2026-11-30/scripts/build-batches.mjs',
  bankCommit: 'ce594f3 (branch main; owner corrections JOBQ-0011/0032/0039 present as uncommitted working-tree changes — read as-is, never touched)',
  drafts: {}, verifiedPool: {}, exclusions: {}, pool: {}, batches: {},
};
const pool = [];        // AI-checkable (live Practice)
const noExplanation = []; // flagged queue
const seenContent = new Set();
let invalid = 0;

for (const bank of ['job', 'admission']) {
  const dir = join(root, 'banks', bank === 'job' ? 'job-questions-drafts' : 'admission-questions-drafts');
  let total = 0, bankVerdictVerified = 0;
  for (const file of listJsonFiles(dir)) {
    if (basename(file).toLowerCase().includes('index')) continue;
    for (const q of loadItems(file)) {
      total++;
      if (q.review_verdict === 'VERIFIED' || q.review_verdict === 'VERIFIED-AFTER-FIX') bankVerdictVerified++;
      const id = typeof q.id === 'string' ? q.id.trim() : '';
      const text = typeof q.question === 'string' ? q.question.trim() : '';
      const options = Array.isArray(q.options) ? q.options : [];
      const key = keyOf(q);
      const expl = typeof q.explanation === 'string' ? q.explanation.trim() : '';
      if (!id || !text || options.length !== 4 || options.some((o) => typeof o !== 'string' || !o.trim()) ||
          typeof key !== 'number' || key < 0 || key > 3) { invalid++; continue; }
      if (expl === '') { noExplanation.push({ id, bank, exam: examOf(q, bank), subject: subjectOf(q), question: text, options: options.map(String), storedKey: LETTERS[key], keySuspect: flags[id] ?? null, reason: 'explanation-missing' + (flags[id] ? ' + key-suspect-flag' : '') }); continue; }
      const sig = `${text}\n${options.join('\n')}`;
      if (seenContent.has(sig)) { invalid++; continue; } // same content-dedupe as the practice generator
      seenContent.add(sig);
      pool.push({ id, bank, exam: examOf(q, bank), subject: subjectOf(q), topic: typeof q.topic === 'string' ? q.topic : '', difficulty: typeof q.difficulty === 'string' ? q.difficulty : '', question: text, options: options.map(String), storedKey: LETTERS[key], explanation: expl });
    }
  }
  inventory.drafts[bank] = { total, bankReviewVerdictVerifiedOrAfterFix: bankVerdictVerified };
}
// Nursing slice (subset of admission)
const nursing = pool.filter((q) => q.bank === 'admission' && q.id.startsWith('ADMQ-NUR'));
inventory.drafts.admission.nursingInPool = nursing.length;
inventory.drafts.admission.nonNursingTotal = inventory.drafts.admission.total - 120;
inventory.verifiedPool = { publishedTotal: 208, batch1BcsEnglish: 35, pyq46thBcs: 173, disjointFromDrafts: true, note: 'Verified ids (bcs-eng-* + PYQ-BCS46-*) do not occur in either draft bank; nothing is subtracted.' };
inventory.exclusions = {
  explanationLess: noExplanation.length,
  keySuspectFlags: Object.keys(flags).length,
  keySuspectSubsetOfExplanationLess: noExplanation.filter((q) => q.keySuspect).length,
  keySuspectOutsideExplanationLess: Object.keys(flags).filter((id) => !noExplanation.some((q) => q.id === id)).length,
  invalidShapeOrDuplicateContent: invalid,
  note: 'All 59 key-suspect flags sit INSIDE the 110 explanation-less set — naive subtraction of 110 + 59 would double-count 59.',
};
inventory.pool = { aiCheckable: pool.length, job: pool.filter((q) => q.bank === 'job').length, admission: pool.filter((q) => q.bank === 'admission').length, nursing: nursing.length };

// Stable order: job first, then admission; id-sorted within bank.
pool.sort((a, b) => (a.bank === b.bank ? (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) : a.bank === 'job' ? -1 : 1));
noExplanation.sort((a, b) => (a.id < b.id ? -1 : 1));

const batches = [];
for (let i = 0; i < pool.length; i += BATCH_SIZE) {
  const n = i / BATCH_SIZE + 1;
  const batchId = `AI30-B${String(n).padStart(3, '0')}`;
  const items = pool.slice(i, i + BATCH_SIZE);
  const batch = { batchId, created: '2026-11-30', pool: 'live-practice', size: items.length, questionIds: items.map((q) => q.id), questions: items };
  writeFileSync(join(outDir, 'batches', `batch-${batchId}.json`), JSON.stringify(batch, null, 2) + '\n');
  batches.push({ batchId, size: items.length, firstId: items[0].id, lastId: items[items.length - 1].id });
  // Browser prompt: stored key DELIBERATELY withheld — the AI must solve
  // independently; the harness compares offline. Explanation IS shown so
  // the AI can judge its soundness. No private info, no credentials.
  const lines = [
    `# AI question check — batch ${batchId} (${items.length} questions, Eduvelto live Practice pool)`,
    ``,
    `You are checking Bangladeshi job/admission MCQ questions for correctness. For EACH question below, solve it independently from your own knowledge, then judge the given explanation.`,
    `Reply with ONE JSON array only, no other text, one object per question in order:`,
    `[{"id":"<question id>","answerLetter":"A|B|C|D","explanationSound":true|false,"note":"<one short sentence in English or Bangla>"}]`,
    `- answerLetter: the option YOU judge correct (do not guess from the explanation — solve first).`,
    `- explanationSound: true only if the given explanation is factually correct AND actually supports the correct answer. false if it is wrong, misleading, or does not support the answer.`,
    `- If you are unsure of the correct answer, still pick your best letter and say so in "note" — never leave a question out.`,
    ``,
  ];
  items.forEach((q, j) => {
    lines.push(`## Q${j + 1} — ${q.id} [${q.bank}/${q.exam}/${q.subject}]`);
    lines.push(q.question);
    q.options.forEach((o, k) => lines.push(`${LETTERS[k]}. ${o}`));
    lines.push(`Given explanation: ${q.explanation}`);
    lines.push(``);
  });
  writeFileSync(join(outDir, 'prompts', `prompt-${batchId}.md`), lines.join('\n'));
}
inventory.batches = { count: batches.length, size: BATCH_SIZE, lastBatchSize: batches[batches.length - 1].size, totalQuestions: pool.length, list: batches };
writeFileSync(join(outDir, 'inventory.json'), JSON.stringify(inventory, null, 2) + '\n');
writeFileSync(join(outDir, 'flagged', 'flagged-queue.json'), JSON.stringify({
  generatedAt: inventory.generatedAt, generatedBy: inventory.generatedBy,
  note: 'NOT AI-checkable: no explanation to judge. 59 carry a key-suspect flag from 29 Nov cleanup (all 59 are inside this 110). Queue for owner/teacher review — fix key and/or write explanation first, then they may enter a later AI-check batch.',
  count: noExplanation.length, keySuspectCount: noExplanation.filter((q) => q.keySuspect).length,
  items: noExplanation,
}, null, 2) + '\n');
console.log(JSON.stringify({ drafts: inventory.drafts, exclusions: inventory.exclusions, pool: inventory.pool, batches: { count: batches.length, total: pool.length } }, null, 2));
