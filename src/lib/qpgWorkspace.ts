// Eduvelto — Question Maker workspace logic (11 Dec 2026, slice 2).
//
// Client-side only: presets, structure (count × marks, answer X of Y),
// localStorage saved papers + mistake notebook, paper export/import of
// teacher custom questions, and share text. No Firestore, no rules,
// no server storage — saved papers live in this browser only until the
// owner decides on account sync.

import {
  qpgPaperLabels,
  qpgCqPartLabel,
  qpgPaperLanguageOf,
  qpgPaperRenderIndices,
  qpgPaperSections,
  qpgSectionHeading,
  type QpgPaper,
  type QpgQuestion,
} from './questionPaper';
import { qpgShuffleSeeded } from './questionPaperSets';
import { qpgRichEnabled, stripQpgRichText } from './qpgRichText';

// ---------------------------------------------------------------------
// Structure: per-type count × marks + answer-X-of-Y
// ---------------------------------------------------------------------

export interface QpgStructure {
  mcqCount: number;
  mcqMarks: number;
  /** How many of the given MCQ must be answered (0 = all). */
  mcqAnswerCount: number;
  cqCount: number;
  cqMarks: number;
  /** How many of the given CQ must be answered (0 = all). */
  cqAnswerCount: number;
  timeMinutes: number;
}

export const QPG_EMPTY_STRUCTURE: QpgStructure = {
  mcqCount: 0,
  mcqMarks: 1,
  mcqAnswerCount: 0,
  cqCount: 0,
  cqMarks: 10,
  cqAnswerCount: 0,
  timeMinutes: 0,
};

/** Answered count for X-of-Y: 0/invalid/>= given means answer all. */
export function qpgAnsweredCount(given: number, answerCount: number): number {
  const safeGiven = Number.isFinite(given) ? Math.max(0, Math.floor(given)) : 0;
  if (!Number.isFinite(answerCount) || answerCount <= 0 || answerCount >= safeGiven) return safeGiven;
  return Math.max(1, Math.floor(answerCount));
}

function safeCount(n: number): number {
  return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
}
function safeMarks(n: number): number {
  return Number.isFinite(n) ? Math.max(0, n) : 0;
}

/** Total marks of a structure — X-of-Y counts only the answered X
 *  (7 given, answer any 5, 3 marks each = 15, not 21). Pure. */
export function qpgStructureTotalMarks(s: QpgStructure): number {
  return (
    qpgAnsweredCount(s.mcqCount, s.mcqAnswerCount) * safeMarks(s.mcqMarks) +
    qpgAnsweredCount(s.cqCount, s.cqAnswerCount) * safeMarks(s.cqMarks)
  );
}

export interface QpgPreset {
  id: string;
  nameBn: string;
  structure: QpgStructure;
  titleBn: string;
}

/** One-click exam presets (owner/Gemini spec). Structure only — the
 *  questions always come from the real bank pool the teacher picked;
 *  when the pool is short the UI says so and takes what exists. */
export const QPG_PRESETS: QpgPreset[] = [
  {
    id: 'ssc-100',
    nameBn: 'SSC পূর্ণমান ১০০ (MCQ ৩০ + সৃজনশীল ৭০)',
    titleBn: 'SSC মডেল টেস্ট — পূর্ণমান ১০০',
    // 30 MCQ × 1 = 30; 11 CQ given, answer any 7 × 10 = 70.
    structure: { mcqCount: 30, mcqMarks: 1, mcqAnswerCount: 0, cqCount: 11, cqMarks: 10, cqAnswerCount: 7, timeMinutes: 180 },
  },
  {
    id: 'weekly-20',
    nameBn: 'সাপ্তাহিক পরীক্ষা ২০ নম্বর',
    titleBn: 'সাপ্তাহিক পরীক্ষা',
    // 10 MCQ × 1 + 1 CQ × 10 = 20.
    structure: { mcqCount: 10, mcqMarks: 1, mcqAnswerCount: 0, cqCount: 1, cqMarks: 10, cqAnswerCount: 0, timeMinutes: 40 },
  },
  {
    id: 'class-test-10',
    nameBn: 'ক্লাস টেস্ট ১০ নম্বর',
    titleBn: 'ক্লাস টেস্ট',
    structure: { mcqCount: 10, mcqMarks: 1, mcqAnswerCount: 0, cqCount: 0, cqMarks: 10, cqAnswerCount: 0, timeMinutes: 15 },
  },
  {
    id: 'half-yearly-50',
    nameBn: 'অর্ধবার্ষিক ৫০ নম্বর (MCQ ২০ + সৃজনশীল ৩০)',
    titleBn: 'অর্ধবার্ষিক পরীক্ষা',
    // 20 MCQ × 1 + 5 CQ given, answer any 3 × 10 = 50.
    structure: { mcqCount: 20, mcqMarks: 1, mcqAnswerCount: 0, cqCount: 5, cqMarks: 10, cqAnswerCount: 3, timeMinutes: 90 },
  },
];

export interface QpgPresetSelection {
  selectedIds: string[];
  mcqTaken: number;
  cqTaken: number;
  mcqShortfall: number;
  cqShortfall: number;
}

/** Pick the first N MCQ + M CQ (pool order) for a preset/structure.
 *  Never invents: a short pool yields a shortfall the UI reports. */
export function qpgSelectForStructure(
  pool: readonly QpgQuestion[],
  s: QpgStructure,
  opts: { seed?: number } = {},
): QpgPresetSelection {
  const seen = new Set<string>();
  const unique = pool.filter((q) => {
    if (seen.has(q.id)) return false;
    seen.add(q.id);
    return true;
  });
  // With a seed the pick is a reproducible random draw from the
  // whole pool (same seed + pool = same paper); without one it is
  // the first N in pool order, as before.
  const mcqAll = unique.filter((q) => q.type === 'mcq');
  const cqAll = unique.filter((q) => q.type === 'cq');
  const mcq = opts.seed !== undefined && Number.isFinite(opts.seed)
    ? qpgShuffleSeeded(mcqAll, opts.seed)
    : mcqAll;
  const cq = opts.seed !== undefined && Number.isFinite(opts.seed)
    ? qpgShuffleSeeded(cqAll, opts.seed + 7919)
    : cqAll;
  const wantMcq = safeCount(s.mcqCount);
  const wantCq = safeCount(s.cqCount);
  const takeMcq = mcq.slice(0, wantMcq);
  const takeCq = cq.slice(0, wantCq);
  return {
    selectedIds: [...takeMcq, ...takeCq].map((q) => q.id),
    mcqTaken: takeMcq.length,
    cqTaken: takeCq.length,
    mcqShortfall: Math.max(0, wantMcq - takeMcq.length),
    cqShortfall: Math.max(0, wantCq - takeCq.length),
  };
}

// ---------------------------------------------------------------------
// Saved papers (localStorage only)
// ---------------------------------------------------------------------

export interface QpgSavedPaper {
  id: string;
  name: string;
  savedAt: string;
  paper: QpgPaper;
}

export const QPG_SAVED_PAPERS_KEY = 'eduvelto-qpg-saved-papers:v1';
export const QPG_WORKING_PAPER_KEY = 'eduvelto-qpg-working-paper:v1';
export const QPG_MISTAKES_KEY = 'eduvelto-qpg-mistake-notebook:v1';

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

function readJson<T>(storage: StorageLike | null, key: string): T | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJson(storage: StorageLike | null, key: string, value: unknown): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isSavedPaper(v: unknown): v is QpgSavedPaper {
  if (!v || typeof v !== 'object') return false;
  const s = v as Record<string, unknown>;
  const paper = s.paper as Record<string, unknown> | undefined;
  if (
    typeof s.id !== 'string' ||
    typeof s.name !== 'string' ||
    typeof s.savedAt !== 'string' ||
    !paper ||
    typeof paper !== 'object' ||
    !Array.isArray(paper.questions) ||
    !paper.setup ||
    typeof paper.setup !== 'object'
  ) {
    return false;
  }
  const setup = paper.setup as Record<string, unknown>;
  if (typeof setup.title !== 'string' || typeof setup.totalMarks !== 'number') return false;
  return (paper.questions as unknown[]).every(
    (q) =>
      !!q &&
      typeof q === 'object' &&
      typeof (q as Record<string, unknown>).id === 'string' &&
      typeof (q as Record<string, unknown>).questionText === 'string' &&
      typeof (q as Record<string, unknown>).type === 'string',
  );
}

export function loadQpgSavedPapers(storage: StorageLike | null = defaultStorage()): QpgSavedPaper[] {
  const parsed = readJson<unknown[]>(storage, QPG_SAVED_PAPERS_KEY);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(isSavedPaper);
}

export function saveQpgSavedPapers(
  papers: QpgSavedPaper[],
  storage: StorageLike | null = defaultStorage(),
): boolean {
  return writeJson(storage, QPG_SAVED_PAPERS_KEY, papers);
}

/** Insert or replace (same id) a saved paper; newest first. Pure. */
export function upsertQpgSavedPaper(
  papers: QpgSavedPaper[],
  entry: QpgSavedPaper,
): QpgSavedPaper[] {
  return [entry, ...papers.filter((p) => p.id !== entry.id)];
}

export function renameQpgSavedPaper(
  papers: QpgSavedPaper[],
  id: string,
  name: string,
): QpgSavedPaper[] {
  const trimmed = name.trim();
  if (!trimmed) return papers;
  return papers.map((p) => (p.id === id ? { ...p, name: trimmed } : p));
}

export function deleteQpgSavedPaper(papers: QpgSavedPaper[], id: string): QpgSavedPaper[] {
  return papers.filter((p) => p.id !== id);
}

/** Duplicate a saved paper (Phase 3.5 batch 2): deep copy under a
 *  new id, name suffixed " (কপি)", newest first. The copy shares
 *  nothing with the original, so editing one never touches the
 *  other. Unknown id returns the list unchanged. Pure. */
export function duplicateQpgSavedPaper(
  papers: QpgSavedPaper[],
  id: string,
  newId: string,
  savedAt: string,
): QpgSavedPaper[] {
  const source = papers.find((p) => p.id === id);
  if (!source || papers.some((p) => p.id === newId)) return papers;
  const copy: QpgSavedPaper = {
    id: newId,
    name: `${source.name} (কপি)`,
    savedAt,
    paper: JSON.parse(JSON.stringify(source.paper)) as QpgPaper,
  };
  return [copy, ...papers];
}

// ---------------------------------------------------------------------
// Teacher-custom short / written / fill / true-false (batch 2)
// ---------------------------------------------------------------------

export type QpgTeacherCustomKind = 'short' | 'written' | 'fill' | 'true-false' | 'matching';

/** Parse teacher matching pairs: one pair per line, "বাম | ডান"
 *  (a tab also separates). Blank/incomplete lines are skipped,
 *  never guessed. Pure. */
export function parseQpgMatchingPairs(
  raw: string,
): Array<{ left: string; right: string }> {
  const pairs: Array<{ left: string; right: string }> = [];
  for (const line of raw.split(/\r?\n/)) {
    const at = line.search(/[|\t]/);
    if (at < 0) continue;
    const left = line.slice(0, at).trim();
    const right = line.slice(at + 1).trim();
    if (left && right) pairs.push({ left, right });
  }
  return pairs;
}

/** Build one teacher-custom question reusing existing shapes:
 *  short/written/fill are non-MCQ types (fill rides the 'short'
 *  type, matching QPG_SECTION_TYPES), true-false is an MCQ with
 *  two options (সত্য/মিথ্যা), matching (মিলকরণ, batch 4) rides the
 *  'short' type with the two columns in the question text and the
 *  correct pairs in `explanation`. `explanation` is the teacher's
 *  own answer note — it surfaces in the answer key
 *  (PDF/DOCX/screen), never on the student paper. Returns null on
 *  empty text (matching: fewer than 2 complete pairs). Pure. */
export function buildTeacherCustomQuestion(args: {
  kind: QpgTeacherCustomKind;
  text: string;
  explanation?: string;
  trueFalseAnswer?: 'A' | 'B';
  /** Matching only: "বাম | ডান" lines (see parseQpgMatchingPairs). */
  matchingPairs?: string;
  chapterId?: string;
  id: string;
}): QpgQuestion | null {
  const text = args.text.trim();
  if (!text && args.kind !== 'matching') return null;
  const base: QpgQuestion = {
    id: args.id,
    chapterId: args.chapterId ?? 'teacher-custom',
    chapterNameBn: 'শিক্ষকের নিজের প্রশ্ন',
    topicId: 'teacher-custom',
    topicNameBn: 'নিজের প্রশ্ন',
    topicNameEn: 'Teacher question',
    type: 'short',
    difficulty: 'unspecified',
    verified: true,
    source: 'teacher-custom',
    cognitiveLevel: 'unspecified',
    nature: 'unspecified',
    edited: true,
    questionText: text,
    explanation: (args.explanation ?? '').trim(),
    sourceNote: 'Teacher-added question for this paper only.',
    marks: 2,
  };
  if (args.kind === 'matching') {
    const pairs = parseQpgMatchingPairs(args.matchingPairs ?? '');
    if (pairs.length < 2) return null;
    // Right column rotated by the offset that leaves the fewest
    // rows already matched (duplicate right-side texts can defeat
    // a fixed rotate-by-one). Deterministic for the same pairs.
    let bestOffset = 1;
    let bestMatched = Infinity;
    for (let offset = 1; offset < pairs.length; offset++) {
      const matched = pairs.filter(
        (pair, i) => pairs[(i + offset) % pairs.length].right === pair.right,
      ).length;
      if (matched < bestMatched) {
        bestMatched = matched;
        bestOffset = offset;
      }
    }
    const right = pairs.map((_, i) => pairs[(i + bestOffset) % pairs.length].right);
    // Full Bangla consonant order: with only 20 letters, pair 21+
    // fell back to the row number ("21. বাম — 21. ডান"), which
    // reads as a second question number, not a column label.
    const letters = ['ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ', 'ঝ', 'ঞ', 'ট', 'ঠ', 'ড', 'ঢ', 'ণ', 'ত', 'থ', 'দ', 'ধ', 'ন', 'প', 'ফ', 'ব', 'ভ', 'ম', 'য', 'র', 'ল', 'শ', 'ষ', 'স', 'হ', 'ড়', 'ঢ়', 'য়'];
    const lines = pairs.map(
      (p, i) => `${i + 1}. ${p.left} — ${letters[i] ?? i + 1}. ${right[i]}`,
    );
    const answer = pairs.map((p) => `${p.left} = ${p.right}`).join('\n');
    const note = (args.explanation ?? '').trim();
    return {
      ...base,
      questionText: `${text || 'বাম পাশের সঙ্গে ডান পাশ মেলাও।'}\n${lines.join('\n')}`,
      explanation: note ? `${answer}\n${note}` : answer,
      marks: pairs.length,
    };
  }
  if (args.kind === 'written') return { ...base, type: 'written', marks: 10 };
  if (args.kind === 'true-false') {
    return {
      ...base,
      type: 'mcq',
      options: [
        { letter: 'A', text: 'সত্য' },
        { letter: 'B', text: 'মিথ্যা' },
      ],
      correctLetter: args.trueFalseAnswer ?? 'A',
      marks: 1,
    };
  }
  return base; // short + fill
}

// Working paper auto-save (survives refresh; cleared on reset).
export function saveQpgWorkingPaper(
  paper: QpgPaper | null,
  storage: StorageLike | null = defaultStorage(),
): boolean {
  if (!storage) return false;
  if (!paper) {
    try {
      storage.removeItem(QPG_WORKING_PAPER_KEY);
      return true;
    } catch {
      return false;
    }
  }
  return writeJson(storage, QPG_WORKING_PAPER_KEY, paper);
}

export function loadQpgWorkingPaper(
  storage: StorageLike | null = defaultStorage(),
): QpgPaper | null {
  const parsed = readJson<QpgPaper>(storage, QPG_WORKING_PAPER_KEY);
  if (!parsed || !Array.isArray(parsed.questions) || !parsed.setup) return null;
  return parsed;
}

// ---------------------------------------------------------------------
// Mistake notebook (ভুল উত্তর খাতা, local only)
// ---------------------------------------------------------------------

export interface QpgMistakeEntry {
  question: QpgQuestion;
  wrongLetter: string;
  count: number;
  lastAt: string;
}

export function loadQpgMistakes(storage: StorageLike | null = defaultStorage()): QpgMistakeEntry[] {
  const parsed = readJson<unknown[]>(storage, QPG_MISTAKES_KEY);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (e): e is QpgMistakeEntry =>
      !!e &&
      typeof e === 'object' &&
      !!(e as QpgMistakeEntry).question &&
      typeof (e as QpgMistakeEntry).question.id === 'string',
  );
}

export function saveQpgMistakes(
  entries: QpgMistakeEntry[],
  storage: StorageLike | null = defaultStorage(),
): boolean {
  return writeJson(storage, QPG_MISTAKES_KEY, entries);
}

/** Merge newly-wrong MCQ into the notebook (count repeats). Pure. */
export function mergeQpgMistakes(
  entries: QpgMistakeEntry[],
  wrong: Array<{ question: QpgQuestion; wrongLetter: string }>,
  nowIso: string,
): QpgMistakeEntry[] {
  const byId = new Map(entries.map((e) => [e.question.id, { ...e }]));
  for (const w of wrong) {
    const prev = byId.get(w.question.id);
    if (prev) {
      prev.count += 1;
      prev.wrongLetter = w.wrongLetter;
      prev.lastAt = nowIso;
      prev.question = w.question;
    } else {
      byId.set(w.question.id, {
        question: w.question,
        wrongLetter: w.wrongLetter,
        count: 1,
        lastAt: nowIso,
      });
    }
  }
  return [...byId.values()].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

// ---------------------------------------------------------------------
// Export / import / share
// ---------------------------------------------------------------------

export function qpgPaperExportJson(paper: QpgPaper): string {
  return JSON.stringify(
    { app: 'Eduvelto Question Maker', version: 1, exportedAt: new Date().toISOString(), paper },
    null,
    2,
  );
}

export function qpgPaperExportText(paper: QpgPaper): string {
  const labels = qpgPaperLabels(paper.setup);
  const lines: string[] = [
    paper.setup.institutionName || '',
    paper.setup.title,
    `${labels.subject}: ${paper.setup.subject} • ${labels.classLabel}: ${paper.setup.classLabel} • ${labels.fullMarks}: ${paper.setup.totalMarks} • ${labels.time}: ${paper.setup.timeMinutes} ${labels.minutes}`,
    paper.setup.setCode ? `${labels.set}: ${paper.setup.setCode}` : '',
    '',
  ].filter((l) => l !== '');
  // Print order (sections in order) with section headings, so the
  // text file numbers questions exactly like the printed paper.
  const sections = qpgPaperSections(paper);
  const multi = (paper.sections?.length ?? 0) > 1;
  const renderIndices = qpgPaperRenderIndices(paper);
  const numberOf = new Map(renderIndices.map((qi, at) => [qi, at + 1]));
  const byIdQueues = new Map<string, number[]>();
  paper.questions.forEach((q, i) => {
    const list = byIdQueues.get(q.id) ?? [];
    list.push(i);
    byIdQueues.set(q.id, list);
  });
  const used = new Set<number>();
  const emit = (qi: number) => {
    const q = paper.questions[qi];
    if (!q) return;
    const n = numberOf.get(qi) ?? qi + 1;
    lines.push(`${n}. ${qpgRichEnabled(q) ? stripQpgRichText(q.questionText) : q.questionText}`);
    if (q.type === 'cq' && q.parts) {
      for (const part of q.parts) lines.push(`   ${qpgCqPartLabel(part.label, qpgPaperLanguageOf(paper.setup))}. ${qpgRichEnabled(q) ? stripQpgRichText(part.question) : part.question} (${part.marks} ${labels.marksWord})`);
    } else {
      for (const o of q.options ?? []) lines.push(`   (${o.letter}) ${qpgRichEnabled(q) ? stripQpgRichText(o.text) : o.text}`);
    }
    lines.push('');
  };
  for (const section of sections) {
    if (multi) lines.push(qpgSectionHeading(section, qpgPaperLanguageOf(paper.setup)), '');
    for (const qid of section.questionIds) {
      const qi = (byIdQueues.get(qid) ?? []).find((i) => !used.has(i));
      if (qi !== undefined) {
        used.add(qi);
        emit(qi);
      }
    }
  }
  paper.questions.forEach((_q, i) => {
    if (!used.has(i)) emit(i);
  });
  lines.push('Created with Eduvelto.com');
  return lines.join('\n');
}

export interface QpgImportedQuestion {
  questionText: string;
  options: string[];
  correctLetter: 'A' | 'B' | 'C' | 'D';
}

/** Parse teacher custom questions from JSON or plain text.
 *  JSON: [{questionText|question, options:[4 strings], correctLetter|correct}]
 *  Text: one question per line — প্রশ্ন | অপশন১ | অপশন২ | অপশন৩ | অপশন৪ | A
 *  Invalid rows are skipped and counted, never guessed. */
export function parseQpgCustomImport(raw: string): {
  questions: QpgImportedQuestion[];
  skipped: number;
} {
  const text = raw.trim();
  if (!text) return { questions: [], skipped: 0 };
  const letters = ['A', 'B', 'C', 'D'] as const;
  const banglaLetters: Record<string, string> = { 'ক': 'A', 'খ': 'B', 'গ': 'C', 'ঘ': 'D' };
  const valid = (q: string, opts: string[], correct: string): QpgImportedQuestion | null => {
    const options = opts.map((o) => o.trim()).filter(Boolean);
    const rawLetter = correct.trim();
    const letter = banglaLetters[rawLetter] ?? rawLetter.toUpperCase();
    if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) return null;
    if (!q.trim() || options.length !== 4 || !letters.includes(letter as (typeof letters)[number])) {
      return null;
    }
    return {
      questionText: q.trim(),
      options,
      correctLetter: letter as (typeof letters)[number],
    };
  };
  if (text.startsWith('[') || text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text) as unknown;
      const rows = Array.isArray(parsed) ? parsed : [parsed];
      const questions: QpgImportedQuestion[] = [];
      let skipped = 0;
      for (const row of rows) {
        const r = (row ?? {}) as Record<string, unknown>;
        const opts = Array.isArray(r.options)
          ? [...r.options]
              .sort((a, b) => {
                const la = typeof a === 'object' && a ? String((a as Record<string, unknown>).letter ?? '') : '';
                const lb = typeof b === 'object' && b ? String((b as Record<string, unknown>).letter ?? '') : '';
                return la && lb ? la.localeCompare(lb) : 0;
              })
              .map((o) =>
                typeof o === 'string' ? o : String((o as Record<string, unknown>)?.text ?? ''),
              )
          : [];
        const got = valid(
          String(r.questionText ?? r.question ?? ''),
          opts,
          String(r.correctLetter ?? r.correct ?? ''),
        );
        if (got) questions.push(got);
        else skipped += 1;
      }
      return { questions, skipped };
    } catch {
      return { questions: [], skipped: 1 };
    }
  }
  const questions: QpgImportedQuestion[] = [];
  let skipped = 0;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const parts = line.split('|').map((p) => p.trim());
    const got =
      parts.length >= 6 ? valid(parts[0], parts.slice(1, 5), parts[5]) : null;
    if (got) questions.push(got);
    else skipped += 1;
  }
  return { questions, skipped };
}

export function qpgShareText(paper: QpgPaper, url: string): string {
  const labels = qpgPaperLabels(paper.setup);
  return `${paper.setup.title} — ${paper.setup.subject} (${paper.setup.classLabel}), ${labels.fullMarks} ${paper.setup.totalMarks}, ${labels.time} ${paper.setup.timeMinutes} ${labels.minutes}। Eduvelto Question Maker দিয়ে তৈরি: ${url}`;
}
