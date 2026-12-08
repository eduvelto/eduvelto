// Build the static library-review-queue snapshot from the 7 Dec 2026
// gapfill work files. One-off generator — run at landing, then commit
// the emitted src/lib/libraryReviewQueueData.ts. Re-run only from a
// fresh live re-query (live_held_state.json is a 7 Dec 01:42 UTC snapshot).
// Derivation: live_held_state.json (43) minus the 2 job-2a-resolved
// questions = 41, joined to held_questions_full.json on (book, lesson,
// label), enriched from scripts/fixtures/books.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..'); // repo root (script lives in scripts/)
const gapfill = '/home/hatch/workspace/eduorbit/render-check-2026-12-07-coord10/gapfill';
const full = JSON.parse(readFileSync(join(gapfill, 'held_questions_full.json'), 'utf8'));
const live = JSON.parse(readFileSync(join(gapfill, 'live_held_state.json'), 'utf8'));
const books = JSON.parse(readFileSync(join(root, 'scripts/fixtures/books.json'), 'utf8'));

const RESOLVED = new Set([
  'ssc-bangla-2nd-paper|Q14', // job 2a: যৌগিক বাক্য (NCTB ব্যাকরণ 2025 pp. 90–92)
  'mad-alim-economics|Q11', // job 2a: explanation corrected (আন্তর্জাতিক বাণিজ্য)
]);

const R1 = new Set([
  'hsc-accounting-2nd-paper|Q9', 'hsc-accounting-2nd-paper|Q10',
  'hsc-chemistry-2nd-paper|Q13', 'hsc-chemistry-2nd-paper|Q14',
  'hsc-civics-good-governance-1st-paper|Q11', 'hsc-civics-good-governance-1st-paper|Q12',
  'hsc-higher-mathematics-2nd-paper|Q13', 'hsc-higher-mathematics-2nd-paper|Q14',
]);

// Even-set / deleted copies. Lesson ids follow the --part-a-setN pattern
// of the deleted set-3/set-5 lessons in held_questions_full.json.
// CONFIRM against live Firestore at landing before shipping.
const EXTRA_COPIES = {
  'ssc-bangla-2nd-paper|Q15': [
    { lessonId: 'ssc-bangla-2nd-paper--part-a-set2', state: 'answered-unverified', answeredText: 'বিদ্যালয়' },
    { lessonId: 'ssc-bangla-2nd-paper--part-a-set4', state: 'answered-unverified', answeredText: 'বিদ্যালয়' },
    { lessonId: 'ssc-bangla-2nd-paper--part-a-set6', state: 'answered-unverified', answeredText: 'বিদ্যালয়' },
    { lessonId: 'ssc-bangla-2nd-paper--part-a-set3', state: 'deleted' },
    { lessonId: 'ssc-bangla-2nd-paper--part-a-set5', state: 'deleted' },
  ],
  'ssc-general-science|Q2': [
    { lessonId: 'ssc-general-science--part-a-set2', state: 'answered-unverified', answeredText: 'পাতার ক্লোরোফিলে' },
    { lessonId: 'ssc-general-science--part-a-set4', state: 'answered-unverified', answeredText: 'পাতার ক্লোরোফিলে' },
    { lessonId: 'ssc-general-science--part-a-set3', state: 'deleted' },
  ],
};

const SOURCE_HINTS = {
  'ssc-general-science|Q2': 'এনসিটিবি নবম শ্রেণির বিজ্ঞান, অধ্যায় ১০.৩; teachers.gov.bd',
};

const bookById = new Map(books.data.books.map((b) => [b.id, b]));
const fullByKey = new Map(full.map((r) => [`${r.book}|${r.lesson}|${r.label}`, r]));

const items = [];
for (const row of live) {
  const key = `${row.book}|${row.label}`;
  if (RESOLVED.has(key)) continue;
  const text = fullByKey.get(`${row.book}|${row.lesson}|${row.label}`);
  if (!text) throw new Error(`no full text for ${key} in ${row.lesson}`);
  const book = bookById.get(row.book);
  if (!book) throw new Error(`no fixture book for ${row.book}`);
  if (text.options.length !== 4) throw new Error(`options != 4 for ${key}`);
  const issueType = R1.has(key)
    ? 'no-correct-option'
    : key === 'ssc-bangla-2nd-paper|Q15'
      ? 'no-unique-answer'
      : key === 'ssc-general-science|Q2'
        ? 'answer-not-in-options'
        : 'stem-rewording';
  items.push({
    id: `${row.book}--${row.label}`,
    bookId: row.book,
    bookTitle: book.title,
    classLevel: book.classLevel,
    lessonId: row.lesson,
    chapterTitle: 'বহুনির্বাচনি প্রশ্ন (MCQ)',
    label: row.label,
    topic: text.topic,
    stem: text.stem,
    options: text.options,
    markedLetter: text.marked_letter,
    markedText: text.marked_text,
    storedExplanation: text.explanation,
    verdict: text.verdict,
    issueType,
    reason: text.reason,
    sourceHint: SOURCE_HINTS[key] ?? null,
    copies: [{ lessonId: row.lesson, state: 'held-empty' }, ...(EXTRA_COPIES[key] ?? [])],
  });
}
if (items.length !== 41) throw new Error(`expected 41 items, got ${items.length}`);
items.sort((a, b) => a.id.localeCompare(b.id));

// Emit the TS file (header comment + types are kept in the committed
// template; here we emit the data array only and the landing worker
// splices it into src/lib/libraryReviewQueueData.ts).
const out = `export const LIBRARY_REVIEW_QUEUE: LibraryReviewItem[] = ${JSON.stringify(items, null, 2)};\n`;
writeFileSync(join(root, 'src/lib/libraryReviewQueueData.generated.json'), JSON.stringify(items, null, 2));
console.log(`OK: ${items.length} items. Paste the array into src/lib/libraryReviewQueueData.ts (see file header).`);
