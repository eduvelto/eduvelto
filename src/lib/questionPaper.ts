// Eduvelto — Question Paper Generator (Milestone 2.5, MVP 25 Nov 2026).
//
// Data model + verified-only pool + selection logic. Pure TypeScript —
// no Firestore reads, no network. The generator draws ONLY from
// already-verified questions (see VERIFIED POOL below); anything
// unverified is recorded UNVERIFIED and NEVER enters the pool.
//
// CHAPTER-FIRST (owner 25 Nov 08:36): chapter is the primary selection
// unit and a first-class field — every question carries `chapterId`.
// Teachers pick single OR multiple chapters; topic filters live INSIDE
// the chapter. Topics are NEVER relabelled as chapters.
//
// VERIFIED-PATTERN RULE (Track 3, owner 25 Nov 08:40): model tests use
// the verified real exam patterns ONLY. Patterns are REUSED from the
// repo — JOB_RULES_CONFIGS (./jobExams) for BCS / Bank / Primary /
// NTRCA and nuFullMockConfigSeed() (./nuExamConfig) for NU Admission —
// never re-derived from memory. The owner's "80-mark Primary" example
// is a CUSTOM-VARIANT request, NOT the default: a Primary paper
// defaults to the verified 90. A paper whose counts differ from the
// verified pattern is labelled a custom variant, never a real exam
// pattern.
//
// HONEST LIMITS (stated in the UI too, never hidden):
// - The job bank today holds ONLY 35 verified BCS English questions
//   (7.1% of one full mock per main exam; 455+ missing). Full-mock
//   generation is therefore GATED — the UI shows availability per
//   exam/subject and refuses to invent questions to fill gaps.
//   Academic Classes 6–12 add 1,842 verified questions (27 Nov 2026:
//   1,841 after the Class 1–5 deletion + C910P-018) —
//   thirty-five subjects (Classes 6–8: Bangla, Bangla Grammar, English,
//   Math, Math-depth, Science, Science-depth, BGS, Islam, ICT,
//   Agriculture, Home Science; Class 9: Accounting, Bangla 1st/2nd,
//   Biology (+depth), Business, Finance, Chemistry (+depth), Civics,
//   History, Economics, Geography, English 1st/2nd, Higher Math
//   (+depth), Islam, Math (+depth), Physics (+depth), BGS, ICT;
//   Class 11: Accounting, Bangla, Biology, Chemistry, Civics,
//   Economics, English, Finance, Geography, Higher Math, History,
//   ICT, Islamic History, Logic, Physics, Psychology, Statistics).
//   Academic Creative Questions (CQ) add 359 verified questions
//   (26 Nov 2026) — Classes 9–12, the same thirty-five subjects
//   (190 Class 9-10 + 169 Class 11-12; CQ-1112-020 HELD, excluded).
//   Each CQ is one stimulus + 4 parts ক/খ/গ/ঘ (marks 1/2/3/4 = 10).
//   Class 10 shares the Class 9 pool (same combined draft set) and
//   Class 12 shares the Class 11 pool (same combined draft set).
//   They count ONLY under their NCTB units, never under any job exam (see
//   verifiedAvailableFor).
// - The Class 9 corrected MCQ packs (nctb-mcq-rebuild-evidence) were
//   reviewed + fixed 26 Nov 2026 and ARE in this pool now (557 verified
//   questions). Class 9 was verified against the DAKHIL editions (no
//   general NCTB Class 9-10 book set exists in the workspace).
// - The Class 11-12 MCQ packs were reviewed + fixed 26 Nov 2026 and ARE
//   in this pool now (374 verified questions). NO HSC book exists in the
//   workspace — VERIFIED for Class 11 means "fact correct per a standard
//   reference + topic within the cited HSC syllabus", NOT "confirmed
//   against the book lesson". A teacher with the actual HSC books should
//   spot-check before publication, especially the re-cited chapters.
// - "Published" reviewStatus is NOT verification (the all-books audit
//   found 506 wrong books). Only `verified: true` questions are shown,
//   by default and always in the MVP pool.

import {
  PUBLIC_BCS_ENGLISH_QUESTIONS,
  PUBLIC_BCS_TOPICS,
  type PublicBcsQuestion,
  type PublicBcsTopic,
} from './publicBcsEnglish';
import {
  PUBLIC_ACADEMIC_CHAPTERS,
  PUBLIC_ACADEMIC_QUESTIONS,
  type PublicAcademicQuestion,
} from './publicAcademic';
import {
  PUBLIC_ACADEMIC_CQ_CHAPTERS,
  PUBLIC_ACADEMIC_CQ_QUESTIONS,
  type PublicAcademicCqQuestion,
} from './publicAcademicCq';
import {
  PUBLIC_BCS_PYQ_QUESTIONS,
  PUBLIC_BCS_PYQ_SUBJECTS,
  type PublicBcsPyqQuestion,
} from './publicBcsPyq';
import { JOB_RULES_CONFIGS } from './jobExams';
import { qpgLibraryChaptersFor } from './qpgLibrary';
import { qpgPracticeChaptersFor } from './qpgPractice';
import { qpgPrimaryChaptersFor } from './qpgPrimary';
import { qpgSecondaryChaptersFor } from './qpgSecondary';
import { nuFullMockConfigSeed } from './nuExamConfig';

/** Question types a teacher picks per chapter. */
export type QpgQuestionType =
  | 'mcq'
  | 'cq'
  | 'short'
  /** বহুপদী (Multiple Completion) — no verified questions yet. */
  | 'multi-completion'
  /** অভিন্ন তথ্যভিত্তিক (Situation Set) — no verified questions yet. */
  | 'situation-set'
  /** ছবিভিত্তিক প্রশ্ন — no verified questions yet. */
  | 'picture-based'
  /** রচনামূলক / লিখিত প্রশ্ন (written/essay) — no verified questions yet. */
  | 'written';

/** Section types for the multi-section builder (comparison fixes,
 *  26 Nov 2026 — Proshnobanai primary papers are multi-section:
 *  MCQ + short + essay + fill-in + যুক্তবর্ণ + শব্দার্থ). A section's
 *  type is the question type its questions come from; 'fill-in-blanks'
 *  / 'juktoborno' / 'shobdartho' have no verified questions yet, so
 *  such sections honestly show 0 until packs are verified. */
export type QpgSectionType =
  | 'mcq'
  | 'cq'
  | 'short'
  | 'multi-completion'
  | 'situation-set'
  | 'picture-based'
  | 'fill-in-blanks'
  | 'juktoborno'
  | 'shobdartho'
  | 'matching'
  | 'written';

export const QPG_SECTION_TYPES: Array<{
  id: QpgSectionType;
  nameBn: string;
  nameEn: string;
  /** The question type this section draws from. */
  questionType: QpgQuestionType;
}> = [
  { id: 'mcq', nameBn: 'বহুনির্বাচনি (MCQ)', nameEn: 'MCQ', questionType: 'mcq' },
  { id: 'cq', nameBn: 'সৃজনশীল (CQ)', nameEn: 'Creative (CQ)', questionType: 'cq' },
  { id: 'short', nameBn: 'সংক্ষিপ্ত প্রশ্ন', nameEn: 'Short Answer', questionType: 'short' },
  { id: 'multi-completion', nameBn: 'বহুপদী প্রশ্ন', nameEn: 'Multiple Completion', questionType: 'multi-completion' },
  { id: 'situation-set', nameBn: 'অভিন্ন তথ্যভিত্তিক প্রশ্ন', nameEn: 'Situation Set', questionType: 'situation-set' },
  { id: 'picture-based', nameBn: 'ছবিভিত্তিক প্রশ্ন', nameEn: 'Picture-Based', questionType: 'picture-based' },
  { id: 'fill-in-blanks', nameBn: 'শূন্যস্থান পূরণ', nameEn: 'Fill in the Blanks', questionType: 'short' },
  { id: 'juktoborno', nameBn: 'যুক্তবর্ণ', nameEn: 'Conjunct Letters', questionType: 'short' },
  { id: 'shobdartho', nameBn: 'শব্দার্থ', nameEn: 'Word Meaning', questionType: 'short' },
  // Matching (মিলকরণ, batch 4): teacher-custom only today — the
  // section draws the teacher's own matching questions (short type).
  { id: 'matching', nameBn: 'মিলকরণ', nameEn: 'Matching', questionType: 'short' },
  { id: 'written', nameBn: 'রচনামূলক (লিখিত)', nameEn: 'Written / Essay', questionType: 'written' },
];

export function qpgSectionTypeById(id: QpgSectionType): (typeof QPG_SECTION_TYPES)[number] | undefined {
  return QPG_SECTION_TYPES.find((t) => t.id === id);
}

/** Default heading for a new section of a given type. */
export function qpgDefaultSectionHeading(type: QpgSectionType, index: number): string {
  const label = qpgSectionTypeById(type)?.nameBn ?? 'বিভাগ';
  const letter = ['ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ'][index] ?? '';
  return letter ? `${letter}-বিভাগ: ${label}` : label;
}

/** Question source. HONESTY RULE (owner Turn 32 + 25 Nov 09:19): the
 *  Board Question / Repeated Board Question / Multiple Schools filters
 *  stay DISABLED until verified questions from those sources actually
 *  exist — the bank holds 0 today. Never label an invented question
 *  as a board question. */
export type QpgQuestionSource =
  | 'verified-batch'
  | 'practice-batch'
  | 'board'
  | 'test-exam'
  | 'repeated-board'
  | 'multiple-schools'
  | 'textbook'
  | 'guide'
  | 'teacher-custom'
  /** Library exam-pack practice questions (batch 1, 11 Dec 2026) —
   *  original practice, never board/verified. */
  | 'library-practice'
  /** Verified previous-year exam questions (46th BCS PYQ, wired 11 Dec 2026). */
  | 'pyq'
  /** Job/Admission practice-bank questions (batch 2, 11 Dec 2026) —
   *  practice only, never board/verified. */
  | 'practice-bank'
  /** Primary original practice questions (batch 3, 11 Dec 2026) —
   *  Class 1–5 + Ebtedayi, authored from NCTB syllabus themes,
   *  never board/verified. */
  | 'primary-practice'
  /** Secondary CQ/depth practice questions (batch 4, 11 Dec 2026) —
   *  Classes 6–7 CQ, SSC/HSC CQ depth + MCQ top-up, reviewed drafts,
   *  authored from NCTB syllabus themes, never board/verified. */
  | 'secondary-practice';

/** Cognitive level (Bloom-style, Bangla-first). */
export type QpgCognitiveLevel =
  | 'unspecified'
  | 'knowledge' // জ্ঞান
  | 'comprehension' // অনুধাবন
  | 'application' // প্রয়োগ
  | 'higher' // উচ্চতর দক্ষতা
  ;

/** Question nature. */
export type QpgQuestionNature = 'unspecified' | 'mathematical' | 'theoretical';

/** Difficulty is a filter AND a paper-level label. Academic MCQ/CQ
 *  carry real easy/medium/hard tags in their pool files (wired
 *  through 11 Dec 2026 — previously stripped to 'unspecified');
 *  BCS batch/PYQ questions are untagged ('unspecified') and are
 *  excluded when a specific difficulty is chosen. */
export type QpgDifficulty = 'all' | 'easy' | 'medium' | 'hard';

// Pricing lives in ./qpgPricing (split 5 Dec 2026 — see that file):
// the homepage imports the price constants from there so the ~986 KB
// catalogue below stays out of the main bundle. Re-exported here so
// existing imports (tests, lazy pages, lib helpers) keep working.
export * from './qpgPricing';

// Taxonomy (stream/class/subject) lives in the tiny qpgTaxonomy module
// so eager importers (seo.ts via RouteSeo) do not pull the ~986 KB
// catalogue in this file into the main bundle. Re-exported here so
// existing imports from './questionPaper' keep working.
import {
  normalizeQpgClassId,
  qpgSubjectsFor,
  type QpgStream,
} from './qpgTaxonomy';
export * from './qpgTaxonomy';

// ---------------------------------------------------------------------
// Catalogue: stream → class/level → subject → chapter
// ---------------------------------------------------------------------

export interface QpgChapterTopic {
  id: string;
  nameBn: string;
  nameEn: string;
  /** Verified questions in this topic (0 for practice pools —
   *  practice questions are NEVER counted as verified). */
  verifiedCount: number;
  /** Practice questions in this topic (practice pools only). */
  practiceCount?: number;
}

export interface QpgChapter {
  id: string;
  stream: QpgStream;
  classId: string;
  subjectId: string;
  nameBn: string;
  nameEn: string;
  /** Why this chapter exists in the pool (audit/batch reference). */
  sourceNoteBn: string;
  sourceNoteEn: string;
  topics: QpgChapterTopic[];
  /** Verified questions in the whole chapter (MCQ count — the
   *  long-standing meaning; see cqVerifiedCount for CQ). Practice
   *  pools set this to 0 and carry practiceCount instead, so no
   *  consumer can read a practice pool as verified (23 Dec 2026). */
  verifiedCount: number;
  /** Practice MCQ count (practice pools only; never a verified
   *  claim, never rendered as a verification label). */
  practiceCount?: number;
  /** Practice CQ count (practice pools only). */
  cqPracticeCount?: number;
  /** Which kind of count this chapter carries. */
  countKind?: 'verified' | 'practice';
  /** Verified Creative (CQ) questions in this chapter (0 when the
   *  chapter holds no CQ). The chapter picker shows MCQ and CQ
   *  counts separately — a chapter with 5 MCQ + 1 CQ is NOT "6
   *  questions" for either kind. */
  cqVerifiedCount?: number;
  /** Library unit size (batch 1) — total questions in a library
   *  type-set unit, whatever its type. verifiedCount stays the MCQ
   *  count, so short/written units report their size here. */
  libraryCount?: number;
  libraryType?: 'mcq' | 'short' | 'written';
  /** Practice-bank unit (batch 2): pool size is internal metadata
   *  and is not displayed in the picker UI. */
  hideCount?: boolean;
}

/** Available MCQ count whatever the pool kind (verified + practice). */
export function qpgChapterMcqCount(ch: QpgChapter): number {
  return ch.verifiedCount + (ch.practiceCount ?? 0);
}
/** Available CQ count whatever the pool kind. */
export function qpgChapterCqCount(ch: QpgChapter): number {
  return (ch.cqVerifiedCount ?? 0) + (ch.cqPracticeCount ?? 0);
}
/** Topic count whatever the pool kind. */
export function qpgTopicCount(t: QpgChapterTopic): number {
  return t.verifiedCount + (t.practiceCount ?? 0);
}

export type QpgPrimaryTerm = 'first' | 'second' | 'third';
export const QPG_PRIMARY_TERMS: Array<{ id: QpgPrimaryTerm; nameBn: string; nameEn: string }> = [
  { id: 'first', nameBn: 'প্রথম প্রান্তিক', nameEn: 'First Term' },
  { id: 'second', nameBn: 'দ্বিতীয় প্রান্তিক', nameEn: 'Second Term' },
  { id: 'third', nameBn: 'তৃতীয় প্রান্তিক', nameEn: 'Third Term' },
];

export type QpgSecondaryExamKind = 'half-yearly' | 'annual';
export const QPG_SECONDARY_EXAM_KINDS: Array<{ id: QpgSecondaryExamKind; nameBn: string; nameEn: string }> = [
  { id: 'half-yearly', nameBn: 'অর্ধবার্ষিক পরীক্ষা', nameEn: 'Half-Yearly Exam' },
  { id: 'annual', nameBn: 'বার্ষিক পরীক্ষা', nameEn: 'Annual Exam' },
];

export type QpgSecondaryQKind = 'mcq' | 'creative' | 'combined' | 'short' | 'written';
export const QPG_SECONDARY_Q_KINDS: Array<{ id: QpgSecondaryQKind; nameBn: string; nameEn: string }> = [
  { id: 'mcq', nameBn: 'বহুনির্বাচনি (MCQ)', nameEn: 'MCQ' },
  { id: 'creative', nameBn: 'সৃজনশীল (Creative)', nameEn: 'Creative (CQ)' },
  { id: 'combined', nameBn: 'সমন্বিত প্রশ্ন (সৃজনশীল + বহুনির্বাচনি)', nameEn: 'Combined (Creative + MCQ)' },
  // Library pools (batch 1, 11 Dec 2026) carry real সংক্ষিপ্ত and
  // রচনামূলক sets for SSC/HSC/Madrasah/Technical — both kinds are
  // offered for every subject; a subject without such a set honestly
  // yields 0 with a reason.
  { id: 'short', nameBn: 'সংক্ষিপ্ত প্রশ্ন', nameEn: 'Short Questions' },
  { id: 'written', nameBn: 'রচনামূলক (লিখিত)', nameEn: 'Written / Essay' },
];

/** Subject-adaptive question kinds (comparison fixes, 26 Nov 2026 —
 *  Proshnobanai's Q-kind list changes per subject). Language subjects
 *  (Bangla / English, Class 6+) also offer রচনামূলক (written/essay):
 *  Bangla 2nd paper and English 2nd paper (writing) are written
 *  exams, so a teacher building those papers needs the written kind.
 *  Every other subject keeps the standard three. The verified pool
 *  holds MCQs + 359 verified CQ (Classes 9–12); 'written' honestly
 *  yields 0 verified questions until written packs are verified —
 *  the UI says so, and never invents written questions. */
export const QPG_WRITTEN_Q_KIND: { id: 'written'; nameBn: string; nameEn: string } = {
  id: 'written',
  nameBn: 'রচনামূলক (লিখিত)',
  nameEn: 'Written / Essay',
};

export function qpgSecondaryQKindsFor(subjectId: string): Array<{ id: QpgSecondaryQKind; nameBn: string; nameEn: string }> {
  void subjectId;
  return QPG_SECONDARY_Q_KINDS;
}

/** Map a level-aware question kind to the selection type filter.
 *  'combined' means no type filter ('all') — the paper mixes MCQ
 *  and CQ from the verified pool (359 verified CQ, Classes 9–12,
 *  since 26 Nov 2026). 'written' maps to the 'written' type, which
 *  has no verified questions yet — the selection honestly returns 0
 *  with a reason. */
export function qpgTypeForQKind(kind: QpgSecondaryQKind): QpgQuestionType | 'all' {
  if (kind === 'creative') return 'cq';
  if (kind === 'combined') return 'all';
  if (kind === 'written') return 'written';
  if (kind === 'short') return 'short';
  return 'mcq';
}

// ---------------------------------------------------------------------
// Verified pool — ONLY already-verified/reviewed questions.
// ---------------------------------------------------------------------

export interface QpgQuestion {
  id: string;
  /** First-class chapter link (never a relabelled topic). */
  chapterId: string;
  chapterNameBn: string;
  /** Topic filter INSIDE the chapter. */
  topicId: string;
  topicNameBn: string;
  topicNameEn: string;
  type: QpgQuestionType;
  /** Real tag for Academic questions; 'unspecified' for BCS batch/PYQ. */
  difficulty: 'easy' | 'medium' | 'hard' | 'unspecified';
  /** True ONLY for the genuinely reviewed/verified pool. Practice
   *  pools (library/primary/secondary/practice-bank) force this to
   *  false on load — their source records carry a stale
   *  verified:true that must never surface as a label. */
  verified: boolean;
  /** Source — the BCS batch is a verified practice batch, NOT a board
   *  question (see QpgQuestionSource honesty rule). */
  source: QpgQuestionSource;
  /** Cognitive level — the verified batch carries no tags yet. */
  cognitiveLevel: QpgCognitiveLevel;
  /** Nature — the verified batch carries no tags yet. */
  nature: QpgQuestionNature;
  /** True when the teacher edited the text inline before export
   *  (paper creation — free). The paper renders the edited text. */
  edited?: boolean;
  /** Exercise this question is mapped to (Phase B, see
   *  ./qpgExercises). Set when a verified pack is mapped to its
   *  exercises; undefined for unmapped questions (today: all 35 BCS
   *  English MCQs). The exercise filter only matches questions that
   *  carry the exercise's id — never guessed. */
  exerciseId?: string;
  questionText: string;
  /** MCQ options — MCQ only. CQ questions carry NO options (written
   *  work, never OMR): `options` is undefined for them, never an
   *  empty placeholder. Read sites must use isCqQuestion() / the
   *  `?? []` guard, never assume 4 options. */
  options?: Array<{ letter: 'A' | 'B' | 'C' | 'D'; text: string }>;
  /** MCQ correct letter — MCQ only. Undefined for CQ (a CQ has no
   *  correct letter); the paper Answer Key covers the MCQ section
   *  only (see buildQpgPaper / qpgMcqAnswerKey). */
  correctLetter?: 'A' | 'B' | 'C' | 'D';
  explanation: string;
  sourceNote: string;
  /** CQ stimulus (passage / poem / problem / situation) — CQ only.
   *  For CQ, questionText IS the stimulus (so search / list / report
   *  flows that read questionText keep working); `stimulus` is kept
   *  as the explicit field renderers use. */
  stimulus?: string;
  /** CQ parts — CQ only. Four parts, marks 1/2/3/4 = 10. */
  parts?: QpgCqPart[];
  /** Total marks of this question: MCQ = 1, CQ = 10 (its parts'
   *  marks summed). Use qpgQuestionMarks() — never guess. */
  marks?: number;
}

/** One part of a Creative Question: ক (1 mark), খ (2), গ (3), ঘ (4).
 *  `answerOutline` is a marking outline for the teacher — NOT a model
 *  answer to print on the paper. */
export interface QpgCqPart {
  label: 'ক' | 'খ' | 'গ' | 'ঘ';
  marks: number;
  question: string;
  answerOutline: string;
}

/** True when the question is a Creative (CQ) question. */
export function isCqQuestion(q: QpgQuestion): boolean {
  return q.type === 'cq';
}

/** Marks one question carries. Defaults match the bank packs
 *  (MCQ/multi/situation/picture 1, short 2, written 5, CQ 10);
 *  a CQ's parts are the source of truth when present. Invalid
 *  stored marks (NaN / <= 0, e.g. a corrupt saved paper) fall
 *  back to the type default instead of poisoning the total. */
export function qpgQuestionMarks(q: QpgQuestion): number {
  if (q.type === 'cq' && q.parts && q.parts.length > 0) {
    const parts = q.parts.reduce(
      (sum, p) => sum + (Number.isFinite(p.marks) && p.marks > 0 ? p.marks : 0),
      0,
    );
    if (parts > 0) return parts;
  }
  if (Number.isFinite(q.marks) && (q.marks as number) > 0) return q.marks as number;
  return q.type === 'cq' ? 10 : q.type === 'short' ? 2 : q.type === 'written' ? 5 : 1;
}

/** Total marks of a question list (MCQ × 1 + CQ × 10). */
export function qpgQuestionsTotalMarks(questions: readonly QpgQuestion[]): number {
  return questions.reduce((sum, q) => sum + qpgQuestionMarks(q), 0);
}

/** Suggested time (minutes) for a question list: MCQ ≈ 1 min each,
 *  CQ ≈ 20 min each (a real HSC/SSC creative section gives ~20 min
 *  per 10-mark CQ). A suggestion only — the teacher edits the paper's
 *  time freely. */
export function qpgQuestionsTimeMinutes(questions: readonly QpgQuestion[]): number {
  let minutes = 0;
  for (const q of questions) {
    minutes +=
      q.type === 'cq'
        ? 20
        : q.type === 'written'
          ? 15
          : q.type === 'short'
            ? Math.max(5, qpgQuestionMarks(q) * 2)
            : q.type === 'situation-set'
              ? 3
              : q.type === 'multi-completion' || q.type === 'picture-based'
                ? 2
                : 1;
  }
  return minutes;
}

/** MCQ questions of a list, in order. */
export function qpgMcqQuestions(questions: readonly QpgQuestion[]): QpgQuestion[] {
  return questions.filter((q) => q.type === 'mcq');
}

/** CQ questions of a list, in order. */
export function qpgCqQuestions(questions: readonly QpgQuestion[]): QpgQuestion[] {
  return questions.filter((q) => q.type === 'cq');
}

/** Answer Key for a question list — the MCQ section's correct
 *  letters, in MCQ order. CQ has no key (written work, never OMR),
 *  so a CQ-only paper's key is []. The OMR evaluator consumes this
 *  key as the MCQ section's key. */
export function qpgMcqAnswerKey(questions: readonly QpgQuestion[]): Array<'A' | 'B' | 'C' | 'D'> {
  return questions
    .filter((q) => q.type === 'mcq' && q.correctLetter !== undefined)
    .map((q) => q.correctLetter as 'A' | 'B' | 'C' | 'D');
}

/** The single verified chapter in the MVP pool. The 35 BCS English
 *  questions (owner-verified Batch 1, published 22 Nov 2026 — see
 *  src/lib/publicBcsEnglish.ts) form ONE chapter unit; the 13 topics
 *  stay topics (filters inside the chapter), never chapters. */
export const QPG_VERIFIED_CHAPTER_ID = 'bcs-english-batch1';

function topicLabel(topic: PublicBcsTopic): { nameBn: string; nameEn: string } {
  const t = PUBLIC_BCS_TOPICS.find((x) => x.topic === topic);
  return { nameBn: t?.nameBn ?? topic, nameEn: t?.nameEn ?? topic };
}

function toQpgQuestion(q: PublicBcsQuestion): QpgQuestion {
  const label = topicLabel(q.topic);
  return {
    id: q.id,
    chapterId: QPG_VERIFIED_CHAPTER_ID,
    chapterNameBn: 'BCS ইংরেজি — ব্যাচ ১',
    topicId: q.topic,
    topicNameBn: label.nameBn,
    topicNameEn: label.nameEn,
    type: 'mcq',
    difficulty: 'unspecified',
    verified: true,
    source: 'verified-batch',
    cognitiveLevel: 'unspecified',
    nature: 'unspecified',
    questionText: q.questionText,
    options: q.options,
    correctLetter: q.correctLetter,
    explanation: q.explanation,
    sourceNote: 'BCS English Batch 1 (owner-verified, 22 Nov 2026)',
  };
}

/** Map one Academic practice question (NCTB unit) to the pool shape.
 *  Difficulty passes through from the Academic pool file (real
 *  easy/medium/hard tags, wired 11 Dec 2026).
 *  Source is 'practice-batch' (29 Nov 2026): the Academic pool is NOT
 *  owner-verified — only the BCS English batch keeps 'verified-batch'. */
function toQpgAcademicQuestion(q: PublicAcademicQuestion): QpgQuestion {
  return {
    id: q.id,
    chapterId: q.chapterId,
    chapterNameBn: q.chapterName,
    topicId: q.topicId,
    topicNameBn: q.topicId,
    topicNameEn: q.topicId,
    type: 'mcq',
    difficulty: q.difficulty,
    verified: true,
    source: 'practice-batch',
    cognitiveLevel: 'unspecified',
    nature: 'unspecified',
    questionText: q.questionText,
    options: q.options,
    correctLetter: q.correctLetter,
    explanation: q.explanation,
    sourceNote: q.sourceNote,
  };
}

/** Map one Academic practice CQ (NCTB unit) to the pool shape.
 *  CQ is chapter-level (topicId 'cq') with a stimulus + 4 parts
 *  (marks 1/2/3/4 = 10). questionText IS the stimulus so search /
 *  list / report flows keep working; options / correctLetter stay
 *  undefined (a CQ has neither). Difficulty passes through from the
 *  CQ pool file (real tags, wired 11 Dec 2026).
 *  Source is 'practice-batch' (29 Nov 2026) — see toQpgAcademicQuestion. */
function toQpgCqQuestion(q: PublicAcademicCqQuestion): QpgQuestion {
  return {
    id: q.id,
    chapterId: q.chapterId,
    chapterNameBn: q.chapterName,
    topicId: q.topicId,
    topicNameBn: 'সৃজনশীল (CQ)',
    topicNameEn: 'Creative (CQ)',
    type: 'cq',
    difficulty: q.difficulty,
    verified: true,
    source: 'practice-batch',
    cognitiveLevel: 'unspecified',
    nature: 'unspecified',
    questionText: q.stimulus,
    stimulus: q.stimulus,
    parts: q.parts.map((p) => ({
      label: p.label,
      marks: p.marks,
      question: p.question,
      answerOutline: p.answer_outline,
    })),
    marks: 10,
    explanation: '',
    sourceNote: q.sourceNote,
  };
}

/** The whole verified pool: 35 BCS English MCQs + 1,842 Academic
 *  (Classes 6–12, thirty-five subjects) MCQs + 359 Academic CQs
 *  (Classes 9–12, thirty-five subjects — 190 Class 9-10 + 169 Class
 *  11-12; CQ-1112-020 HELD, excluded) + 173 verified 46th BCS PYQs
 *  (10 subjects, wired 11 Dec 2026) = 2,433. One bank — the Question
 *  Maker and the Education Hub chapter practice draw from this same
 *  pool, so a question verified once appears in both places. BCS
 *  exam accounting counts ONLY the BCS chapter (see
 *  verifiedAvailableFor / qpgModelSectionQuestions). */
/** Chapter id for one 46th BCS PYQ subject unit. */
export function qpgBcsPyqChapterId(subject: string): string {
  return `bcs46-${subject}`;
}

function toQpgPyqQuestion(q: PublicBcsPyqQuestion): QpgQuestion {
  const subj = PUBLIC_BCS_PYQ_SUBJECTS.find((x) => x.subject === q.subject);
  return {
    id: q.id,
    chapterId: qpgBcsPyqChapterId(q.subject),
    chapterNameBn: `৪৬তম BCS প্রিলিমিনারি — ${subj?.nameBn ?? q.subject}`,
    topicId: q.topic,
    topicNameBn: q.topic,
    topicNameEn: q.topic,
    type: 'mcq',
    difficulty: 'unspecified',
    verified: true,
    source: 'pyq',
    cognitiveLevel: 'unspecified',
    nature: 'unspecified',
    questionText: q.questionText,
    options: q.options,
    correctLetter: q.correctLetter,
    explanation: q.explanation,
    sourceNote: `46th BCS Preliminary PYQ (verified, paper Q${q.paperQno})`,
  };
}

export const QPG_VERIFIED_POOL: QpgQuestion[] = [
  ...PUBLIC_BCS_ENGLISH_QUESTIONS.map(toQpgQuestion),
  ...PUBLIC_BCS_PYQ_QUESTIONS.map(toQpgPyqQuestion),
  ...PUBLIC_ACADEMIC_QUESTIONS.map(toQpgAcademicQuestion),
  ...PUBLIC_ACADEMIC_CQ_QUESTIONS.map(toQpgCqQuestion),
];

export function qpgVerifiedChapter(): QpgChapter {
  const topics: QpgChapterTopic[] = PUBLIC_BCS_TOPICS.map((t) => ({
    id: t.topic,
    nameBn: t.nameBn,
    nameEn: t.nameEn,
    verifiedCount: QPG_VERIFIED_POOL.filter(
      (q) => q.chapterId === QPG_VERIFIED_CHAPTER_ID && q.topicId === t.topic,
    ).length,
  }));
  return {
    id: QPG_VERIFIED_CHAPTER_ID,
    stream: 'general',
    classId: 'bcs-english',
    subjectId: 'english',
    nameBn: 'BCS ইংরেজি — ব্যাচ ১',
    nameEn: 'BCS English — Batch 1',
    sourceNoteBn:
      'BCS ইংরেজি ব্যাচ ১ (৩৫টি প্রশ্ন, ২২ নভেম্বর ২০২৬)। NCTB অধ্যায়ভিত্তিক প্রশ্ন এলে এখানে যোগ হবে।',
    sourceNoteEn:
      'BCS English Batch 1 (35 questions, 22 Nov 2026). NCTB chapter packs join here once ready.',
    topics,
    verifiedCount: QPG_VERIFIED_POOL.filter(
      (q) => q.chapterId === QPG_VERIFIED_CHAPTER_ID,
    ).length,
  };
}

/** Chapters with questions for a class/subject. Every other
 *  class/subject returns [] — the UI shows the honest empty state
 *  ("এই অধ্যায়ের অনুশীলন প্রশ্ন এখনো তৈরি হয়নি"), never filler. */
export function qpgChaptersFor(stream: QpgStream, classId: string, subjectId: string): QpgChapter[] {
  if (stream === 'general' && normalizeQpgClassId(classId) === 'bcs-english') {
    // BCS track: Batch-1 English chapter + one verified 46th BCS PYQ
    // chapter per subject (wired 11 Dec 2026). 'math' is the legacy
    // taxonomy id for the PYQ 'mathematics' subject.
    const pyqSubject = subjectId === 'math' ? 'mathematics' : subjectId;
    const subj = PUBLIC_BCS_PYQ_SUBJECTS.find((x) => x.subject === pyqSubject);
    const chapters: QpgChapter[] = [];
    if (subjectId === 'english') chapters.push(qpgVerifiedChapter());
    if (subj) {
      const qs = QPG_VERIFIED_POOL.filter(
        (q) => q.chapterId === qpgBcsPyqChapterId(subj.subject),
      );
      const topicCounts = new Map<string, number>();
      for (const q of qs) topicCounts.set(q.topicId, (topicCounts.get(q.topicId) ?? 0) + 1);
      chapters.push({
        id: qpgBcsPyqChapterId(subj.subject),
        stream: 'general',
        classId: 'bcs-english',
        subjectId,
        nameBn: `৪৬তম BCS প্রিলিমিনারি — ${subj.nameBn}`,
        nameEn: `46th BCS Preliminary — ${subj.nameEn}`,
        sourceNoteBn: '৪৬তম BCS প্রিলিমিনারি পরীক্ষার যাচাইকৃত বিগত প্রশ্ন (PYQ)।',
        sourceNoteEn: 'Verified 46th BCS Preliminary previous-year questions (PYQ).',
        topics: [...topicCounts.entries()].map(([id, count]) => ({
          id,
          nameBn: id,
          nameEn: id,
          verifiedCount: count,
        })),
        verifiedCount: qs.length,
      });
    }
    return [...chapters, ...qpgPracticeChaptersFor(stream, classId, subjectId)];
  }
  if (stream === 'general') {
    return [
      ...qpgAcademicChaptersFor(classId, subjectId),
      ...qpgLibraryChaptersFor(stream, classId, subjectId),
      ...qpgPracticeChaptersFor(stream, classId, subjectId),
      ...qpgPrimaryChaptersFor(stream, classId, subjectId),
      ...qpgSecondaryChaptersFor(stream, classId, subjectId),
    ];
  }
  if (stream === 'madrasah') {
    return [
      ...qpgLibraryChaptersFor(stream, classId, subjectId),
      ...qpgPrimaryChaptersFor(stream, normalizeQpgClassId(classId), subjectId),
      ...qpgSecondaryChaptersFor(stream, classId, subjectId),
    ];
  }
  if (stream === 'technical') {
    return qpgLibraryChaptersFor(stream, classId, subjectId);
  }
  return [];
}

/** Academic chapters (NCTB units / lessons) with verified questions,
 *  built from the Academic pool — one QpgChapter per unit / lesson,
 *  for one class + subject. A class/subject with no verified
 *  questions returns [] (honest empty state). As more Academic
 *  batches are verified and appended to the per-subject pool files,
 *  their units appear here automatically — no code change per batch.
 *  Class 10 resolves to the Class 9 pool (same combined draft set —
 *  no separate Class 10 set) and Class 12 resolves to the Class 11
 *  pool (same combined draft set — no separate Class 12 set); the
 *  returned chapters carry classId 'class-10' / 'class-12'.
 *
 *  CQ MERGE (26 Nov 2026): a chapter that holds verified CQ shows
 *  them as `cqVerifiedCount` + a 'cq' topic (so the topic picker can
 *  select CQ alone); a chapter that holds ONLY CQ (no MCQ — the
 *  CQ's cited chapter matches no MCQ chapter) appears here as its
 *  own entry with verifiedCount 0. `verifiedCount` itself stays the
 *  MCQ count — the picker shows the two counts separately. */
export function qpgAcademicChaptersFor(classId: string, subjectId: string): QpgChapter[] {
  const subj = qpgSubjectsFor('general', classId).find((x) => x.id === subjectId);
  const subjBn = subj?.nameBn ?? subjectId;
  const subjEn = subj?.nameEn ?? subjectId;
  const effectiveClassId =
    classId === 'class-10' ? 'class-9' : classId === 'class-12' ? 'class-11' : classId;
  const cqById = new Map(
    PUBLIC_ACADEMIC_CQ_CHAPTERS.filter(
      (c) => c.classId === effectiveClassId && c.subjectId === subjectId,
    ).map((c) => [c.id, c]),
  );
  const chapters: QpgChapter[] = PUBLIC_ACADEMIC_CHAPTERS.filter(
    (c) => c.classId === effectiveClassId && c.subjectId === subjectId,
  ).map((c) => {
    const cq = cqById.get(c.id);
    const topics: QpgChapterTopic[] = c.topics.map((t) => ({
      id: t.id,
      nameBn: t.id,
      nameEn: t.id,
      verifiedCount: t.count,
    }));
    if (cq) {
      topics.push({
        id: 'cq',
        nameBn: 'সৃজনশীল (CQ)',
        nameEn: 'Creative (CQ)',
        verifiedCount: cq.questionCount,
      });
    }
    return {
      id: c.id,
      stream: 'general' as const,
      classId: classId,
      subjectId: c.subjectId,
      nameBn: c.name,
      nameEn: c.name,
      sourceNoteBn: `NCTB ${subjBn} — অনুশীলন প্রশ্ন (মূল পাঠভিত্তিক)।`,
      sourceNoteEn: `NCTB ${subjEn} — practice questions (lesson-based).`,
      topics,
      verifiedCount: c.questionCount,
      cqVerifiedCount: cq?.questionCount ?? 0,
    };
  });
  // CQ-only chapters (no MCQ chapter with this id) — their own entry.
  const mcqIds = new Set(chapters.map((c) => c.id));
  for (const cq of cqById.values()) {
    if (mcqIds.has(cq.id)) continue;
    chapters.push({
      id: cq.id,
      stream: 'general' as const,
      classId: classId,
      subjectId: cq.subjectId,
      nameBn: cq.name,
      nameEn: cq.name,
      sourceNoteBn: `NCTB ${subjBn} — সৃজনশীল (CQ) অনুশীলন প্রশ্ন (মূল পাঠভিত্তিক)।`,
      sourceNoteEn: `NCTB ${subjEn} — Creative (CQ) practice questions (lesson-based).`,
      topics: [
        {
          id: 'cq',
          nameBn: 'সৃজনশীল (CQ)',
          nameEn: 'Creative (CQ)',
          verifiedCount: cq.questionCount,
        },
      ],
      verifiedCount: 0,
      cqVerifiedCount: cq.questionCount,
    });
  }
  const unitById = new Map<string, number>();
  for (const c of PUBLIC_ACADEMIC_CHAPTERS) unitById.set(c.id, c.unitNumber);
  for (const c of PUBLIC_ACADEMIC_CQ_CHAPTERS) {
    if (!unitById.has(c.id)) unitById.set(c.id, c.unitNumber);
  }
  chapters.sort(
    (a, b) =>
      a.classId.localeCompare(b.classId) ||
      a.subjectId.localeCompare(b.subjectId) ||
      (unitById.get(a.id) ?? 0) - (unitById.get(b.id) ?? 0) ||
      a.id.localeCompare(b.id),
  );
  return chapters;
}

// ---------------------------------------------------------------------
// Selection — chapter(s) → topics → type/count
//
// Pattern 3 (sprint 26 Nov 2026): NO pre-generation marks / count /
// difficulty controls — the teacher picks the level-aware exam +
// question kind (step 2), then picks questions from the verified
// pool. `count` here is only the pool-size request (the page asks
// for everything the chapters hold and lets the teacher tick
// questions on/off); `difficulty` stays 'all' until verified
// questions actually carry difficulty tags.
// ---------------------------------------------------------------------

export interface QpgSelection {
  chapterIds: string[];
  topicIds: string[];
  /** Exercise sub-selection (comparison fixes, 26 Nov 2026 —
   *  Proshnobanai lets teachers pick individual অনুশীলনী inside a
   *  chapter). Empty = no exercise filter (whole chapter). When set,
   *  only questions mapped to one of these exercises are included —
   *  no verified question carries an exerciseId today, so the result
   *  is honestly 0 with a reason until Phase B mapping lands. */
  exerciseIds?: string[];
  /** 'all' = combined paper (MCQ + CQ, no type filter). */
  type: QpgQuestionType | 'all';
  difficulty: QpgDifficulty;
  /** Requested question count. */
  count: number;
  /** Smart filters (Turn 32) — all optional; 'any' means no filter.
   *  Filters whose pool value is 'unspecified' honestly return zero
   *  with a reason (same rule as difficulty): never guess metadata. */
  source?: QpgQuestionSource | 'any';
  cognitiveLevel?: QpgCognitiveLevel | 'any';
  nature?: QpgQuestionNature | 'any';
}

export const QPG_SOURCE_OPTIONS: Array<{
  id: QpgQuestionSource | 'any';
  nameBn: string;
  nameEn: string;
  /** Board / Repeated Board stay DISABLED — 0 verified board
   *  questions exist today (honesty rule, Turn 32). */
  disabled: boolean;
  disabledReasonBn: string;
}> = [
  { id: 'any', nameBn: 'সব উৎস', nameEn: 'All sources', disabled: false, disabledReasonBn: '' },
  {
    id: 'verified-batch',
    nameBn: 'BCS ইংরেজি ব্যাচ',
    nameEn: 'BCS English batch',
    disabled: false,
    disabledReasonBn: '',
  },
  {
    id: 'practice-batch',
    nameBn: 'অনুশীলন প্রশ্ন (একাডেমিক)',
    nameEn: 'Practice questions (Academic)',
    disabled: false,
    disabledReasonBn: '',
  },
  {
    id: 'library-practice',
    nameBn: 'লাইব্রেরি অনুশীলন প্রশ্ন',
    nameEn: 'Library practice questions',
    disabled: false,
    disabledReasonBn: '',
  },
  {
    id: 'practice-bank',
    nameBn: 'অনুশীলন ব্যাংক (চাকরি/ভর্তি)',
    nameEn: 'Practice bank (Job/Admission)',
    disabled: false,
    disabledReasonBn: '',
  },
  {
    id: 'primary-practice',
    nameBn: 'প্রাথমিক অনুশীলন প্রশ্ন',
    nameEn: 'Primary practice questions',
    disabled: false,
    disabledReasonBn: '',
  },
  {
    id: 'secondary-practice',
    nameBn: 'মাধ্যমিক অনুশীলন প্রশ্ন (সৃজনশীল)',
    nameEn: 'Secondary practice questions (CQ)',
    disabled: false,
    disabledReasonBn: '',
  },
  {
    id: 'pyq',
    nameBn: 'বিগত পরীক্ষার প্রশ্ন (PYQ)',
    nameEn: 'Previous-year questions (PYQ)',
    disabled: false,
    disabledReasonBn: '',
  },
  {
    id: 'board',
    nameBn: 'বোর্ড প্রশ্ন',
    nameEn: 'Board Question',
    disabled: true,
    disabledReasonBn: 'বোর্ড প্রশ্ন এখনো নেই (০টি)',
  },
  {
    id: 'test-exam',
    nameBn: 'টেস্ট পরীক্ষা',
    nameEn: 'Test Exam',
    disabled: true,
    disabledReasonBn: 'টেস্ট পরীক্ষার প্রশ্ন এখনো নেই (০টি)',
  },
  {
    id: 'repeated-board',
    nameBn: 'পুনরাবৃত্ত বোর্ড প্রশ্ন',
    nameEn: 'Repeated Board Question',
    disabled: true,
    disabledReasonBn: 'পুনরাবৃত্ত বোর্ড প্রশ্ন এখনো নেই (০টি)',
  },
  {
    id: 'multiple-schools',
    nameBn: 'একাধিক স্কুলের প্রশ্ন',
    nameEn: 'Questions from multiple schools',
    disabled: true,
    disabledReasonBn: 'একাধিক-স্কুল প্রশ্ন এখনো নেই (০টি)',
  },
  {
    id: 'textbook',
    nameBn: 'পাঠ্যবই (Textbook-only)',
    nameEn: 'Textbook only',
    disabled: true,
    disabledReasonBn: 'পাঠ্যবই প্রশ্ন এখনো নেই (০টি)',
  },
  {
    id: 'guide',
    nameBn: 'গাইড (Guide-only)',
    nameEn: 'Guide only',
    disabled: true,
    disabledReasonBn: 'গাইড প্রশ্ন এখনো নেই (০টি)',
  },
];

export const QPG_COGNITIVE_OPTIONS: Array<{
  id: QpgCognitiveLevel | 'any';
  nameBn: string;
  nameEn: string;
}> = [
  { id: 'any', nameBn: 'সব স্তর', nameEn: 'All levels' },
  { id: 'knowledge', nameBn: 'জ্ঞান', nameEn: 'Knowledge' },
  { id: 'comprehension', nameBn: 'অনুধাবন', nameEn: 'Comprehension' },
  { id: 'application', nameBn: 'প্রয়োগ', nameEn: 'Application' },
  { id: 'higher', nameBn: 'উচ্চতর দক্ষতা (দক্ষতা)', nameEn: 'Higher-order skills' },
];

export const QPG_NATURE_OPTIONS: Array<{
  id: QpgQuestionNature | 'any';
  nameBn: string;
  nameEn: string;
}> = [
  { id: 'any', nameBn: 'সব ধরন', nameEn: 'All natures' },
  { id: 'mathematical', nameBn: 'গাণিতিক', nameEn: 'Mathematical' },
  { id: 'theoretical', nameBn: 'তত্ত্বীয়', nameEn: 'Theoretical' },
];

export interface QpgSelectionResult {
  questions: QpgQuestion[];
  available: number;
  requested: number;
  shortfall: number;
  /** Honest reasons shown to the teacher when the pool is short. */
  reasonsBn: string[];
  reasonsEn: string[];
}

/** Identity key for duplicate detection (NCTB/QM audit 24 Dec 2026).
 *  NFKC first: Bangla য়/ড়/ঢ় exist both precomposed (U+09DF etc.)
 *  and decomposed (য + ়), and the pools mix both spellings of the
 *  same question — without NFKC those copies look distinct, which
 *  let 113 stem+options duplicate groups (3 with conflicting answer
 *  keys) survive the export dedupe, the 22 Dec audit test and this
 *  selection. Punctuation/spacing/blank-length variants also
 *  collapse; math signs (+ - × ÷ = < > ^ % /) are KEPT so '-2' and
 *  '2' (or 'a-b' and 'a+b') never collide. */
export function qpgQuestionIdentityKey(text: string): string {
  return text
    .normalize('NFKC')
    .replace(/\*\*/g, '')
    .toLowerCase()
    .replace(/[—–−]/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/[^\p{L}\p{N}\p{M}+\-×÷=<>^%/]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Drop duplicate questions from a pool, first occurrence wins.
 *  Exact duplicates = same stem identity + same option set (option
 *  order ignored) — one question however many copies the pool
 *  holds, including copies whose answer key disagrees. Generic
 *  stems with different options stay distinct. Cross-type rule:
 *  the same stem under two types (MCQ + short variants in the
 *  library chunks) is offered once, under the first type seen, so
 *  a combined paper never prints it twice. No question data is
 *  deleted from the pools; this only governs what one paper /
 *  selection may contain. */
export function dedupeQpgQuestions<T extends QpgQuestion>(questions: readonly T[]): T[] {
  const seenExact = new Set<string>();
  const stemFirstType = new Map<string, QpgQuestionType>();
  return questions.filter((q) => {
    const key = qpgQuestionIdentityKey(q.questionText);
    if (!key) return true;
    if (q.options && q.options.length > 0) {
      const exactKey =
        key +
        '||' +
        q.options
          .map((o) => qpgQuestionIdentityKey(o.text))
          .sort()
          .join('|');
      if (seenExact.has(exactKey)) return false;
      seenExact.add(exactKey);
    }
    const firstType = stemFirstType.get(key);
    if (firstType === undefined) {
      stemFirstType.set(key, q.type);
      return true;
    }
    return firstType === q.type;
  });
}

export function selectQpgQuestions(
  sel: QpgSelection,
  /** Pool to select from — the page passes the CACHE-FIRST chapter
   *  pool (see ./questionPaperCache); defaults to the static pool. */
  pool: QpgQuestion[] = QPG_VERIFIED_POOL,
): QpgSelectionResult {
  const reasonsBn: string[] = [];
  const reasonsEn: string[] = [];
  // A question reachable through two selected chapters/pools must
  // enter the paper once, never twice under the same id.
  const seenPoolIds = new Set<string>();
  const uniquePool = pool.filter((q) => {
    if (seenPoolIds.has(q.id)) return false;
    seenPoolIds.add(q.id);
    return true;
  });
  let filtered = uniquePool.filter((q) => sel.chapterIds.includes(q.chapterId));
  if (sel.topicIds.length > 0) {
    filtered = filtered.filter((q) => sel.topicIds.includes(q.topicId));
  }
  if (sel.exerciseIds && sel.exerciseIds.length > 0) {
    // Exercise sub-selection: only questions mapped to one of the
    // chosen exercises. No verified question carries an exerciseId
    // today (Phase B mapping not done), so this honestly yields 0
    // with a reason — never a silent gap, never guessed mapping.
    const mapped = filtered.filter(
      (q) => q.exerciseId !== undefined && sel.exerciseIds!.includes(q.exerciseId),
    );
    if (mapped.length === 0) {
      reasonsBn.push(
        'নির্বাচিত অনুশীলনীগুলোর অনুশীলন প্রশ্ন এখনো তৈরি হয়নি — অনুশীলনী ম্যাপিং শেষে এখানে যোগ হবে। অনুশীলনী না বেছে পুরো অধ্যায় দিয়ে পেপার বানান।',
      );
      reasonsEn.push(
        'No practice questions exist for the selected exercises yet — they join here once exercise mapping finishes. Build from the whole chapter instead.',
      );
    }
    filtered = mapped;
  }
  if (sel.type === 'all') {
    // Combined paper (MCQ + CQ) — no type filter. The pool holds
    // both, so 'all' honestly yields both kinds.
  } else {
    // A specific kind: keep ONLY that type. (An explicit 'mcq'
    // filter matters now that CQ shares the pool — without it an
    // MCQ paper would silently include CQ questions.)
    filtered = filtered.filter((q) => q.type === sel.type);
    if (filtered.length === 0) {
      // No verified questions of this type in the selected
      // chapters/topics — an honest reason, never filler. CQ exists
      // for Classes 9–12 only; short / written / other kinds have
      // no verified pack yet.
      const section = QPG_SECTION_TYPES.find((t) => t.questionType === sel.type);
      const typeBn = section?.nameBn ?? sel.type;
      const typeEn = section?.nameEn ?? sel.type;
      reasonsBn.push(
        `নির্বাচিত অধ্যায়/টপিকে অনুশীলন ${typeBn} প্রশ্ন নেই। অন্য অধ্যায় বা ধরন বেছে নিন।`,
      );
      reasonsEn.push(
        `No practice ${typeEn} questions in the selected chapters/topics. Pick another chapter or kind.`,
      );
    }
  }
  if (sel.source && sel.source !== 'any') {
    if (
      sel.source === 'board' ||
      sel.source === 'repeated-board' ||
      sel.source === 'test-exam' ||
      sel.source === 'multiple-schools' ||
      sel.source === 'textbook' ||
      sel.source === 'guide'
    ) {
      // Honesty rule: these sources hold 0 verified questions today.
      reasonsBn.push('বোর্ড/টেস্ট প্রশ্ন এখনো নেই — এই ফিল্টারটি বন্ধ আছে।');
      reasonsEn.push('No verified board/test questions exist yet — this filter is disabled.');
      filtered = [];
    } else {
      filtered = filtered.filter((q) => q.source === sel.source);
    }
  }
  if (sel.cognitiveLevel && sel.cognitiveLevel !== 'any') {
    // Filter by the real tag; untagged questions never match.
    const before = filtered.length;
    filtered = filtered.filter((q) => q.cognitiveLevel === sel.cognitiveLevel);
    if (filtered.length === 0 && before > 0) {
      reasonsBn.push(
        'অনুশীলন প্রশ্নে জ্ঞান/অনুধাবন/প্রয়োগ স্তর এখনো ট্যাগ করা হয়নি — আপাতত "সব স্তর" বেছে নিন।',
      );
      reasonsEn.push(
        'Practice questions are not cognitive-level-tagged yet — please keep "All levels" for now.',
      );
    }
  }
  if (sel.nature && sel.nature !== 'any') {
    const before = filtered.length;
    filtered = filtered.filter((q) => q.nature === sel.nature);
    if (filtered.length === 0 && before > 0) {
      reasonsBn.push(
        'অনুশীলন প্রশ্নে গাণিতিক/তত্ত্বীয় ধরন এখনো ট্যাগ করা হয়নি — আপাতত "সব ধরন" বেছে নিন।',
      );
      reasonsEn.push(
        'Practice questions are not nature-tagged yet — please keep "All natures" for now.',
      );
    }
  }
  if (sel.difficulty !== 'all') {
    // Real tags (Academic pool, wired 11 Dec 2026). Untagged
    // questions (BCS batch/PYQ) are excluded — never guessed.
    const before = filtered.length;
    filtered = filtered.filter((q) => q.difficulty === sel.difficulty);
    if (filtered.length === 0 && before > 0) {
      reasonsBn.push(
        'বেছে নেওয়া অধ্যায়ে এই কাঠিন্য স্তরের ট্যাগ করা প্রশ্ন নেই — "সবগুলো" বেছে নিন।',
      );
      reasonsEn.push(
        'No difficulty-tagged questions at this level in the selected chapters — please keep "All".',
      );
    }
  }
  // Duplicate stems/copies (cross-type MCQ+short pairs and exact
  // stem+options copies, incl. য়-composition variants) are offered
  // once per selection — see dedupeQpgQuestions.
  filtered = dedupeQpgQuestions(filtered);
  const available = filtered.length;
  const requested = Number.isFinite(sel.count) ? Math.max(0, Math.floor(sel.count)) : 0;
  const questions = filtered.slice(0, requested);
  const shortfall = Math.max(0, requested - questions.length);
  // Shortfall wording splits per selection (29 Nov 2026): the BCS
  // English batch chapter is owner-verified, every other chapter is
  // practice — a mixed selection reads "অনুশীলন" for the total.
  const bcsOnlySelection =
    sel.chapterIds.length > 0 &&
    sel.chapterIds.every((id) => id === QPG_VERIFIED_CHAPTER_ID);
  if (shortfall > 0 && available > 0) {
    reasonsBn.push(
      `এই অধ্যায়ে ${bcsOnlySelection ? 'BCS ইংরেজি' : 'অনুশীলন'} প্রশ্ন আছে ${available}টি — চাওয়া ${requested}টির মধ্যে ${shortfall}টির ঘাটতি।`,
    );
    reasonsEn.push(
      `This chapter has ${available} ${bcsOnlySelection ? 'verified' : 'practice'} questions — ${shortfall} short of the ${requested} requested.`,
    );
  }
  if (available === 0 && (sel.type === 'mcq' || sel.type === 'all') && sel.difficulty === 'all') {
    reasonsBn.push('এই অধ্যায়ের অনুশীলন প্রশ্ন এখনো তৈরি হয়নি।');
    reasonsEn.push('No practice questions exist for this chapter yet.');
  }
  return { questions, available, requested, shortfall, reasonsBn, reasonsEn };
}

// ---------------------------------------------------------------------
// Two-flow prefill (pattern 2, sprint 26 Nov 2026): the SAME chapter
// picker feeds (a) the exam paper and (b) the Sheet Builder. The
// generator saves the teacher's stream/class/subject/chapters to
// sessionStorage; the Sheet Builder reads it once on mount and
// scopes itself to those chapters. Session-only — never persisted,
// never sent anywhere.
// ---------------------------------------------------------------------

export const QPG_FLOW_PREFILL_KEY = 'eduvelto-qpg-flow-prefill';

export interface QpgFlowPrefill {
  stream: QpgStream;
  classId: string;
  subjectId: string;
  chapterIds: string[];
}

export function saveQpgFlowPrefill(prefill: QpgFlowPrefill): boolean {
  try {
    if (typeof sessionStorage === 'undefined') return false;
    sessionStorage.setItem(QPG_FLOW_PREFILL_KEY, JSON.stringify(prefill));
    return true;
  } catch {
    return false;
  }
}

export function loadQpgFlowPrefill(): QpgFlowPrefill | null {
  try {
    if (typeof sessionStorage === 'undefined') return null;
    const raw = sessionStorage.getItem(QPG_FLOW_PREFILL_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !['general', 'madrasah', 'technical', 'job_admission'].includes((parsed as { stream?: unknown }).stream as string) ||
      typeof (parsed as { classId?: unknown }).classId !== 'string' ||
      typeof (parsed as { subjectId?: unknown }).subjectId !== 'string' ||
      !Array.isArray((parsed as { chapterIds?: unknown }).chapterIds)
    ) {
      return null;
    }
    return parsed as QpgFlowPrefill;
  } catch {
    return null;
  }
}

export function clearQpgFlowPrefill(): void {
  try {
    if (typeof sessionStorage === 'undefined') return;
    sessionStorage.removeItem(QPG_FLOW_PREFILL_KEY);
  } catch {
    // ignore
  }
}

// ---------------------------------------------------------------------
// Paper setup — ALL paper text is customizable and FREE (owner
// 25 Nov 08:41). Pre-filled from the teacher's selections, ALWAYS
// editable. Content text (what the paper says) = free; presentation
// / layout (how it looks) = Pro (see QpgLayoutOptions).
// ---------------------------------------------------------------------

export interface QpgPaperSetup {
  /** Exam title — teacher may write e.g. "বার্ষিক পরীক্ষা ২০২৬". */
  title: string;
  institutionName: string;
  /** Institution address — free editable text (auto-field, 25 Nov 09:19). */
  institutionAddress: string;
  /** Institution motto — free editable text (auto-field, 25 Nov 09:19). */
  institutionMotto: string;
  subject: string;
  classLabel: string;
  /** ISO date (YYYY-MM-DD). */
  examDate: string;
  totalMarks: number;
  timeMinutes: number;
  instructions: string;
  sectionHeading: string;
  /** মানবণ্টন (pattern 4, sprint 27 Nov 2026): how many questions
   *  of this section the student must answer — the rest print as
   *  extra alternatives. Undefined (or >= question count) means
   *  "answer all". */
  answerCount?: number;
  /** Subject Code — part of the restored 8-field exam header (Turn 32).
   *  Free editable text; empty renders as "—". */
  subjectCode: string;
  /** Set Code (ক/খ/গ/ঘ) — empty means a single-set paper. */
  setCode: '' | 'ক' | 'খ' | 'গ' | 'ঘ';
  /** Set seed (Day 4 hardening, 26 Nov 2026) — the shuffle seed
   *  for ক/খ/গ/ঘ papers. Printed on set papers so re-entering it
   *  rebuilds the identical set. Undefined for single-set papers. */
  seed?: number;
  /** Page numbers (comparison fixes, 26 Nov 2026 — eProshnoBank has
   *  a page-number toggle): when true, every rendered page carries
   *  "পাতা N / মোট" at the bottom. Free, default off. */
  pageNumbers?: boolean;
  /** Student name/roll/section dotted lines on the paper (slice 2
   *  print extra). Free, default off. */
  studentInfoLines?: boolean;
  /** Page margin in mm (10–25, slice 2 print extra). Free. */
  marginMm?: number;
  /** Teacher's own faint watermark text across the paper (slice 2).
   *  Empty = none. Free — distinct from the Eduvelto free-tier mark. */
  watermarkText?: string;
  /** Show chapter/source tag beside each question ON SCREEN only
   *  (editor list; never printed). Slice 2. */
  showChapterTags?: boolean;
  /** Pro layout (completed 11 Dec 2026): chosen in Step 7, honoured
   *  in the preview and clean Pro PDF/DOCX. The free watermarked PDF
   *  deliberately strips it back to QPG_DEFAULT_LAYOUT. */
  layout?: QpgLayoutOptions;
  /** Language of the PRINTED paper's fixed labels (header fields,
   *  instructions label, answer-count note, OMR/answer-key sheets) —
   *  batch 4, 18 Dec 2026. An English-version paper previously still
   *  printed বিষয়/শ্রেণি/পূর্ণমান/সময় around English questions.
   *  Free (it is paper text, not layout). Undefined = 'bn', so every
   *  existing paper/draft renders exactly as before. The teacher's
   *  own text (title, subject, instructions, section headings) is
   *  never translated — only the fixed labels switch. */
  paperLanguage?: QpgPaperLanguage;
}

/** Printed-paper label language (see QpgPaperSetup.paperLanguage). */
export type QpgPaperLanguage = 'bn' | 'en';

export function qpgPaperLanguageOf(setup: QpgPaperSetup): QpgPaperLanguage {
  return setup.paperLanguage === 'en' ? 'en' : 'bn';
}

/** Fixed labels printed on a paper, per paper language. One source
 *  for the PDF DOM, the DOCX export, the on-screen preview header
 *  and the plain-text export, so they can never disagree. */
export interface QpgPaperLabels {
  subject: string;
  classLabel: string;
  chapter: string;
  date: string;
  fullMarks: string;
  time: string;
  minutes: string;
  subjectCode: string;
  set: string;
  instructions: string;
  studentName: string;
  roll: string;
  section: string;
  name: string;
  continued: string;
  customVariant: string;
  cqInstruction: string;
  marksWord: string;
  emptySection: string;
  emptySectionPractice: string;
  answerKey: string;
  answerKeyContinued: string;
  hintsHeading: string;
  omrTitle: string;
  omrInstruction: string;
  pageWord: string;
}

export const QPG_PAPER_LABELS: Record<QpgPaperLanguage, QpgPaperLabels> = {
  bn: {
    subject: 'বিষয়',
    classLabel: 'শ্রেণি',
    chapter: 'অধ্যায়',
    date: 'তারিখ',
    fullMarks: 'পূর্ণমান',
    time: 'সময়',
    minutes: 'মিনিট',
    subjectCode: 'বিষয় কোড',
    set: 'সেট',
    instructions: 'নির্দেশনা',
    studentName: 'শিক্ষার্থীর নাম',
    roll: 'রোল',
    section: 'শাখা',
    name: 'নাম',
    continued: 'চলমান',
    customVariant: 'কাস্টম ভ্যারিয়েন্ট — প্রকৃত পরীক্ষার প্যাটার্ন নয়',
    cqInstruction: 'উদ্দীপকটি পড়ে নিচের প্রশ্নগুলোর উত্তর দাও।',
    marksWord: 'নম্বর',
    emptySection: 'এই বিভাগের যাচাইকৃত প্রশ্ন এখনো তৈরি হয়নি।',
    emptySectionPractice: 'এই বিভাগের অনুশীলন প্রশ্ন এখনো তৈরি হয়নি।',
    answerKey: 'Answer Key',
    answerKeyContinued: 'Answer Key (continued)',
    hintsHeading: 'সৃজনশীল উত্তরের ইঙ্গিত / ব্যাখ্যা',
    omrTitle: 'OMR উত্তরপত্র (Bubble Sheet)',
    omrInstruction:
      'প্রতিটি প্রশ্নের জন্য একটি বৃত্ত ভরাট করুন। একাধিক বৃত্ত ভরাট করলে উত্তরটি ভুল ধরা হবে।',
    pageWord: 'পাতা',
  },
  en: {
    subject: 'Subject',
    classLabel: 'Class',
    chapter: 'Chapter',
    date: 'Date',
    fullMarks: 'Full Marks',
    time: 'Time',
    minutes: 'minutes',
    subjectCode: 'Subject Code',
    set: 'Set',
    instructions: 'Instructions',
    studentName: 'Student Name',
    roll: 'Roll',
    section: 'Section',
    name: 'Name',
    continued: 'continued',
    customVariant: 'Custom variant — not a real exam pattern',
    cqInstruction: 'Read the stimulus and answer the questions below.',
    marksWord: 'marks',
    emptySection: 'Questions for this section are not ready yet.',
    emptySectionPractice: 'Practice questions for this section are not ready yet.',
    answerKey: 'Answer Key',
    answerKeyContinued: 'Answer Key (continued)',
    hintsHeading: 'Creative-question hints / explanations',
    omrTitle: 'OMR Answer Sheet (Bubble Sheet)',
    omrInstruction:
      'Fill in one bubble for each question. Filling more than one bubble counts as a wrong answer.',
    pageWord: 'Page',
  },
};

export function qpgPaperLabels(setup: QpgPaperSetup): QpgPaperLabels {
  return QPG_PAPER_LABELS[qpgPaperLanguageOf(setup)];
}

/** "Answer X of Y" note printed under a section heading. */
/** Section heading in the paper's language. Generated headings
 *  ("ক-বিভাগ: …") translate for an English paper; a teacher's own
 *  heading text is never rewritten. */
export function qpgSectionHeading(
  section: { headingBn: string; type: QpgSectionType },
  language: QpgPaperLanguage,
): string {
  if (language !== 'en') return section.headingBn;
  const match = section.headingBn.match(/^([কখগঘঙচছজঝঞটঠ])-বিভাগ:\s*(.+)$/);
  if (!match) return section.headingBn;
  const letters: Record<string, string> = {
    'ক': 'A', 'খ': 'B', 'গ': 'C', 'ঘ': 'D', 'ঙ': 'E', 'চ': 'F',
    'ছ': 'G', 'জ': 'H', 'ঝ': 'I', 'ঞ': 'J', 'ট': 'K', 'ঠ': 'L',
  };
  const labelByBn: Record<string, string> = {
    'বহুনির্বাচনি প্রশ্ন (MCQ)': 'Multiple Choice Questions (MCQ)',
    'বহুপদী প্রশ্ন': 'Multiple Completion Questions',
    'অভিন্ন তথ্যভিত্তিক প্রশ্ন': 'Situation Set Questions',
    'ছবিভিত্তিক প্রশ্ন': 'Picture-Based Questions',
    'সৃজনশীল প্রশ্ন (CQ)': 'Creative Questions (CQ)',
    'সংক্ষিপ্ত প্রশ্ন': 'Short Questions',
    'রচনামূলক প্রশ্ন': 'Written Questions',
  };
  const typeLabel = QPG_SECTION_TYPES.find((t) => t.id === section.type)?.nameEn;
  const label = labelByBn[match[2].trim()] ?? typeLabel ?? match[2];
  return `Section ${letters[match[1]] ?? match[1]}: ${label}`;
}

/** CQ part label in the paper's language (ক/খ/গ/ঘ or a/b/c/d). */
export function qpgCqPartLabel(label: string, language: QpgPaperLanguage): string {
  if (language !== 'en') return label;
  return ({ 'ক': 'a', 'খ': 'b', 'গ': 'c', 'ঘ': 'd' } as Record<string, string>)[label] ?? label;
}

export function qpgAnswerCountNote(
  language: QpgPaperLanguage,
  answerCount: number,
  givenCount: number,
): string {
  return language === 'en'
    ? `Answer ${answerCount} of the ${givenCount} questions in this section.`
    : `এই বিভাগের ${answerCount}টি প্রশ্নের উত্তর দিতে হবে (মোট ${givenCount}টি প্রশ্ন দেওয়া আছে)।`;
}

/** One section of a multi-section paper (comparison fixes, 26 Nov
 *  2026 — G2+G3: the primary-school pattern is a paper of sections,
 *  e.g. MCQ + সংক্ষিপ্ত + রচনামূলক + শূন্যস্থান, each with its own
 *  type, count, marks and answer-count). A section's questions are
 *  listed by id; the paper's flat `questions` array is the
 *  concatenation in section order (so OMR / answer key / export keep
 *  working unchanged). */
export interface QpgPaperSection {
  id: string;
  headingBn: string;
  type: QpgSectionType;
  questionIds: string[];
  marksPerQuestion: number;
  /** "Answer X of Y" for this section — the rest print as extra
   *  alternatives. Undefined (or >= question count) = answer all. */
  answerCount?: number;
}

/** Sections of a paper — the paper's own `sections` when it is a
 *  multi-section paper, otherwise ONE synthetic section built from
 *  the flat questions list (so single-section papers keep working
 *  unchanged: the heading / marks / answer-count come from the
 *  setup). */
export function qpgPaperSections(paper: QpgPaper): QpgPaperSection[] {
  if (paper.sections && paper.sections.length > 0) return paper.sections;
  const uniformMarks =
    paper.questions.length > 0 &&
    paper.questions.every((q) => qpgQuestionMarks(q) === qpgQuestionMarks(paper.questions[0]))
      ? qpgQuestionMarks(paper.questions[0])
      : null;
  const marksPerQ =
    uniformMarks ??
    (paper.questions.length > 0 && Number.isFinite(paper.setup.totalMarks)
      ? Math.max(1, Math.round(paper.setup.totalMarks / paper.questions.length))
      : 1);
  // The synthetic type follows the questions when they share one
  // type (an all-short paper is a short section, not MCQ).
  const onlyType =
    paper.questions.length > 0 &&
    paper.questions.every((q) => q.type === paper.questions[0].type)
      ? paper.questions[0].type
      : 'mcq';
  return [
    {
      id: 'section-1',
      headingBn: paper.setup.sectionHeading,
      type: onlyType,
      questionIds: paper.questions.map((q) => q.id),
      marksPerQuestion: marksPerQ,
      answerCount: paper.setup.answerCount,
    },
  ];
}

/** Question indices in PRINT order: sections in order, each
 *  section's questions in order, then any question no section
 *  references (an orphan from a saved/edited paper must still
 *  print — never silently vanish). Duplicate ids consume
 *  successive occurrences. Every renderer (paper, OMR, answer
 *  key, DOCX, text export) numbers questions by this order, so
 *  the numbers always agree. Pure. */
export function qpgPaperRenderIndices(paper: QpgPaper): number[] {
  const queues = new Map<string, number[]>();
  paper.questions.forEach((q, i) => {
    const list = queues.get(q.id) ?? [];
    list.push(i);
    queues.set(q.id, list);
  });
  const used = new Set<number>();
  const order: number[] = [];
  for (const section of qpgPaperSections(paper)) {
    for (const qid of section.questionIds) {
      const next = (queues.get(qid) ?? []).find((i) => !used.has(i));
      if (next !== undefined) {
        used.add(next);
        order.push(next);
      }
    }
  }
  paper.questions.forEach((_q, i) => {
    if (!used.has(i)) order.push(i);
  });
  return order;
}

/** Build explicit sections for a question list, grouped by type
 *  AND marks (a section carries one marks-per-question, so mixed
 *  marks split into sibling sections and the total stays exact).
 *  All seven question types get a section — none is dropped.
 *  Order: MCQ-like kinds, CQ, short, written. A single-kind list
 *  yields one section. */
export function qpgSectionsForQuestions(questions: readonly QpgQuestion[]): QpgPaperSection[] {
  const order: Array<{ type: QpgQuestionType; label: string }> = [
    { type: 'mcq', label: 'বহুনির্বাচনি প্রশ্ন (MCQ)' },
    { type: 'multi-completion', label: 'বহুপদী প্রশ্ন' },
    { type: 'situation-set', label: 'অভিন্ন তথ্যভিত্তিক প্রশ্ন' },
    { type: 'picture-based', label: 'ছবিভিত্তিক প্রশ্ন' },
    { type: 'cq', label: 'সৃজনশীল প্রশ্ন (CQ)' },
    { type: 'short', label: 'সংক্ষিপ্ত প্রশ্ন' },
    { type: 'written', label: 'রচনামূলক প্রশ্ন' },
  ];
  const letters = ['ক', 'খ', 'গ', 'ঘ', 'ঙ', 'চ', 'ছ', 'জ', 'ঝ', 'ঞ', 'ট', 'ঠ'];
  const sections: QpgPaperSection[] = [];
  for (const e of order) {
    const byMarks = new Map<number, QpgQuestion[]>();
    for (const q of questions) {
      if (q.type !== e.type) continue;
      const marks = qpgQuestionMarks(q);
      const list = byMarks.get(marks) ?? [];
      list.push(q);
      byMarks.set(marks, list);
    }
    for (const [marks, qs] of byMarks) {
      sections.push({
        id: byMarks.size > 1 ? `section-${e.type}-${marks}` : `section-${e.type}`,
        headingBn: `${letters[sections.length] ?? sections.length + 1}-বিভাগ: ${e.label}`,
        type: e.type,
        questionIds: qs.map((q) => q.id),
        marksPerQuestion: marks,
      });
    }
  }
  return sections;
}

/** Total marks of a multi-section paper = sum over sections of
 *  (answered questions × marks per question). Pure. */
export function qpgMultiSectionTotalMarks(sections: QpgPaperSection[]): number {
  // Answer X of Y counts only the answered X (11 Dec 2026 slice 2):
  // 7 given, answer any 5, 3 marks each = 15 — the extra alternatives
  // print but do not add to the full marks.
  return sections.reduce((sum, s) => {
    const given = s.questionIds.length;
    const rawAnswer = Number.isFinite(s.answerCount) ? Math.floor(s.answerCount as number) : 0;
    const answered = rawAnswer > 0 && rawAnswer < given ? rawAnswer : given;
    const marks = Number.isFinite(s.marksPerQuestion) ? Math.max(0, s.marksPerQuestion) : 0;
    return sum + answered * marks;
  }, 0);
}

/** Auto Set Code Generator — the four set codes (Turn 32). */
export const QPG_SET_CODES = ['ক', 'খ', 'গ', 'ঘ'] as const;
export type QpgSetCode = (typeof QPG_SET_CODES)[number];

/** Pro-gated layout options — shown LOCKED in the MVP (never free). */
export interface QpgLayoutOptions {
  font: 'default' | 'serif' | 'sans';
  fontSize: 'normal' | 'large' | 'small';
  /** MCQ option columns (the Step 7 “কলাম” control). */
  columns: 1 | 2;
  spacing: 'compact' | 'normal' | 'relaxed';
  dividerStyle: 'line' | 'double' | 'none';
  optionStyle: 'latin' | 'bangla' | 'bangla-paren';
  /** Custom logo IMAGE upload is Pro; the institution NAME as text is free. */
  customLogoDataUrl: string | null;
  /** One-click separate Answer Key sheet is Pro. */
  includeAnswerKey: boolean;
}

/** The layout every paper had before Step 7 was wired (11 Dec 2026):
 *  two option columns, single header rule, A/B/C/D labels. Free
 *  exports always render with this, whatever Pro layout was chosen. */
export const QPG_DEFAULT_LAYOUT: QpgLayoutOptions = {
  font: 'default',
  fontSize: 'normal',
  columns: 2,
  spacing: 'normal',
  dividerStyle: 'line',
  optionStyle: 'latin',
  customLogoDataUrl: null,
  includeAnswerKey: false,
};

/** Merge a possibly-partial stored layout (old drafts) over defaults. */
export function qpgLayoutOf(setup: QpgPaperSetup): QpgLayoutOptions {
  return { ...QPG_DEFAULT_LAYOUT, ...(setup.layout ?? {}) };
}

/** Option label for a layout: A / ক / (ক). Index 0..3. */
export function qpgOptionLabel(layout: QpgLayoutOptions, letter: string): string {
  const bangla: Record<string, string> = { A: 'ক', B: 'খ', C: 'গ', D: 'ঘ' };
  if (layout.optionStyle === 'bangla') return bangla[letter] ?? letter;
  if (layout.optionStyle === 'bangla-paren') return `(${bangla[letter] ?? letter})`;
  return `(${letter})`;
}

export function defaultPaperSetup(args: {
  title: string;
  subject: string;
  classLabel: string;
  questionCount: number;
  marksPerQuestion: number;
  /** Suggested time in minutes (pattern time, or 1 min / MCQ). */
  timeMinutes: number;
  sectionHeading: string;
  subjectCode?: string;
  setCode?: QpgPaperSetup['setCode'];
  /** Set seed (Day 4 hardening, 26 Nov 2026) — printed on set papers. */
  seed?: number;
  /** মানবণ্টন (pattern 4): "answer X of Y" — see QpgPaperSetup. */
  answerCount?: number;
  /** Auto-fields (25 Nov 09:19): pre-filled, editable, resettable. */
  institutionAddress?: string;
  institutionMotto?: string;
  /** Exact total marks (CQ / Combined papers: MCQ × 1 + CQ × 10 —
   *  see qpgQuestionsTotalMarks). When given, it replaces
   *  questionCount × marksPerQuestion; otherwise the product is used
   *  (unchanged MCQ behaviour). */
  totalMarks?: number;
}): QpgPaperSetup {
  // Local calendar date (UTC would show yesterday in Dhaka mornings).
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  return {
    title: args.title,
    institutionName: '',
    institutionAddress: args.institutionAddress ?? '',
    institutionMotto: args.institutionMotto ?? '',
    subject: args.subject,
    classLabel: args.classLabel,
    examDate: today,
    totalMarks: Math.max(
      0,
      Number.isFinite(args.totalMarks)
        ? (args.totalMarks as number)
        : (Number.isFinite(args.questionCount) ? args.questionCount : 0) *
            (Number.isFinite(args.marksPerQuestion) ? args.marksPerQuestion : 0),
    ),
    timeMinutes: Number.isFinite(args.timeMinutes) ? Math.max(0, args.timeMinutes) : 0,
    instructions:
      'সব প্রশ্নের উত্তর দাও। প্রতিটি সঠিক উত্তরের জন্য নির্ধারিত নম্বর পাবে। ভুল উত্তরের জন্য নম্বর কাটা যেতে পারে (প্রশ্নপত্রে উল্লেখ থাকলে)।',
    sectionHeading: args.sectionHeading,
    answerCount: args.answerCount,
    subjectCode: args.subjectCode ?? '',
    setCode: args.setCode ?? '',
    seed: args.seed,
  };
}

export interface QpgPaper {
  id: string;
  setup: QpgPaperSetup;
  questions: QpgQuestion[];
  /** Multi-section papers (comparison fixes, 26 Nov 2026): when
   *  present, the paper's sections — each with its own heading, type,
   *  marks and answer-count. `questions` is the concatenation in
   *  section order. Absent = the original single-section paper. */
  sections?: QpgPaperSection[];
  /** Answer key in MCQ order (correct letters) — drives the
   *  per-set keys and the OMR evaluator. CQ has no key (written
   *  work, never OMR), so a CQ-only paper's key is [] and a Combined
   *  paper's key covers its MCQ section only (see qpgMcqAnswerKey). */
  answerKey: Array<'A' | 'B' | 'C' | 'D'>;
  /** Chapter(s) the paper draws from, for the 8-field header. */
  chapterNameBn: string;
  /** True when the counts differ from the verified real-exam pattern
   *  (e.g. a Primary paper that is not 90) — labelled "custom
   *  variant", never a real exam pattern. */
  isCustomVariant: boolean;
  /** Track that produced the paper (academic chapter paper vs model test). */
  kind: 'chapter-paper' | 'model-test-section' | 'bundle-paper';
  /** Verified-pattern label shown on the paper, or the custom-variant label. */
  patternLabelBn: string;
  patternLabelEn: string;
  createdAt: string;
}

export function buildQpgPaper(args: {
  setup: QpgPaperSetup;
  questions: QpgQuestion[];
  sections?: QpgPaperSection[];
  isCustomVariant: boolean;
  kind: QpgPaper['kind'];
  patternLabelBn: string;
  patternLabelEn: string;
}): QpgPaper {
  return {
    id: `qpg-${Date.now().toString(36)}-${Math.floor(Math.random() * 1296).toString(36)}`,
    setup: args.setup,
    questions: args.questions,
    sections: args.sections,
    answerKey: qpgMcqAnswerKey(args.questions),
    chapterNameBn:
      [...new Set(args.questions.map((q) => q.chapterNameBn))].join(' • ') || '—',
    isCustomVariant: args.isCustomVariant,
    kind: args.kind,
    patternLabelBn: args.patternLabelBn,
    patternLabelEn: args.patternLabelEn,
    createdAt: new Date().toISOString(),
  };
}

// ---------------------------------------------------------------------
// A-Z parity (Proshnobanai read, 25 Nov 2026 10:14) — MVP adds.
// ---------------------------------------------------------------------

export interface QpgPaperTemplate {
  id: string;
  nameBn: string;
  nameEn: string;
  /** Title pattern — {subject} / {class} are filled from the setup. */
  titlePatternBn: string;
  instructionsBn: string;
  sectionHeading: string;
}

/** Named paper templates — chosen BEFORE creating, they pre-fill the
 *  paper's text fields (title / instructions / section heading).
 *  Everything stays editable afterwards (all paper text is free).
 *  No template invents content: only wording presets. */
export const QPG_PAPER_TEMPLATES: QpgPaperTemplate[] = [
  {
    id: 'annual',
    nameBn: 'বার্ষিক পরীক্ষা',
    nameEn: 'Annual Exam',
    titlePatternBn: 'বার্ষিক পরীক্ষা — {subject} ({class})',
    instructionsBn: 'সব প্রশ্নের উত্তর দাও। সময় ও পূর্ণমান মাথায় রেখে উত্তর লেখো।',
    sectionHeading: 'ক-বিভাগ: বহুনির্বাচনি প্রশ্ন (MCQ)',
  },
  {
    id: 'half-yearly',
    nameBn: 'অর্ধবার্ষিক পরীক্ষা',
    nameEn: 'Half-Yearly Exam',
    titlePatternBn: 'অর্ধবার্ষিক পরীক্ষা — {subject} ({class})',
    instructionsBn: 'সব প্রশ্নের উত্তর দাও। সময় ও পূর্ণমান মাথায় রেখে উত্তর লেখো।',
    sectionHeading: 'ক-বিভাগ: বহুনির্বাচনি প্রশ্ন (MCQ)',
  },
  {
    id: 'model-test',
    nameBn: 'মডেল টেস্ট',
    nameEn: 'Model Test',
    titlePatternBn: 'মডেল টেস্ট — {subject} ({class})',
    instructionsBn: 'পরীক্ষার মতো করে সময় ধরে উত্তর দাও। শেষে Answer Key মিলিয়ে নাও।',
    sectionHeading: 'ক-বিভাগ: বহুনির্বাচনি প্রশ্ন (MCQ)',
  },
  {
    id: 'class-test',
    nameBn: 'ক্লাস টেস্ট',
    nameEn: 'Class Test',
    titlePatternBn: 'ক্লাস টেস্ট — {subject} ({class})',
    instructionsBn: 'সব প্রশ্নের উত্তর দাও।',
    sectionHeading: 'ক-বিভাগ: বহুনির্বাচনি প্রশ্ন (MCQ)',
  },
  {
    id: 'weekly',
    nameBn: 'সাপ্তাহিক পরীক্ষা',
    nameEn: 'Weekly Exam',
    titlePatternBn: 'সাপ্তাহিক পরীক্ষা — {subject} ({class})',
    instructionsBn: 'সব প্রশ্নের উত্তর দাও।',
    sectionHeading: 'ক-বিভাগ: বহুনির্বাচনি প্রশ্ন (MCQ)',
  },
];

export function qpgPaperTemplateById(id: string): QpgPaperTemplate | undefined {
  return QPG_PAPER_TEMPLATES.find((t) => t.id === id);
}

/** Apply a template to a setup: title / instructions / section heading
 *  are replaced from the template; every other field is kept. Unknown
 *  template id → the setup unchanged. */
export function applyQpgTemplate(
  setup: QpgPaperSetup,
  templateId: string,
): QpgPaperSetup {
  const template = qpgPaperTemplateById(templateId);
  if (!template) return setup;
  return {
    ...setup,
    title: template.titlePatternBn
      .split('{subject}')
      .join(setup.subject)
      .split('{class}')
      .join(setup.classLabel),
    instructions: template.instructionsBn,
    sectionHeading: template.sectionHeading,
  };
}

// ---------------------------------------------------------------------
// Standard Checker (A-Z parity) — validates each section has enough
// verified questions for a balanced paper, and that the declared full
// marks match the questions × marks-per-question. Pure: no I/O.
// ---------------------------------------------------------------------

export interface QpgStandardSectionInput {
  headingBn: string;
  /** Questions the teacher wants in this section. */
  requested: number;
  /** Verified questions actually available for this section. */
  available: number;
  marksPerQuestion: number;
}

export interface QpgStandardSectionCheck extends QpgStandardSectionInput {
  sufficient: boolean;
  shortfall: number;
  messageBn: string;
}

export interface QpgStandardCheck {
  sections: QpgStandardSectionCheck[];
  totalRequested: number;
  totalAvailable: number;
  computedMarks: number;
  declaredMarks: number;
  marksMatch: boolean;
  /** Overall: every section sufficient AND marks match. */
  passes: boolean;
  summaryBn: string;
}

export function checkQpgPaperStandard(args: {
  sections: QpgStandardSectionInput[];
  declaredMarks: number;
  /** True when the checked pool is owner-verified (Track 3 job
   *  papers); false for the Academic practice pool (29 Nov 2026).
   *  Defaults true so older callers keep the verified wording. */
  verified?: boolean;
}): QpgStandardCheck {
  const verified = args.verified ?? true;
  const sections: QpgStandardSectionCheck[] = args.sections.map((s) => {
    const requested = Number.isFinite(s.requested) ? Math.max(0, Math.floor(s.requested)) : 0;
    const available = Number.isFinite(s.available) ? Math.max(0, Math.floor(s.available)) : 0;
    const shortfall = Math.max(0, requested - available);
    const sufficient = requested > 0 && shortfall === 0;
    return {
      ...s,
      requested,
      available,
      shortfall,
      sufficient,
      messageBn:
        requested === 0
          ? `${s.headingBn}: কোনো প্রশ্ন নেই — অন্তত ১টি প্রশ্ন নিন।`
          : shortfall > 0
            ? `${s.headingBn}: ${available}টি ${verified ? 'BCS ইংরেজি' : 'অনুশীলন'} প্রশ্ন আছে, ${requested}টি চাওয়া — ${shortfall}টির ঘাটতি।`
            : `${s.headingBn}: ${requested}টি প্রশ্ন — যথেষ্ট ${verified ? 'BCS ইংরেজি' : 'অনুশীলন'} প্রশ্ন আছে।`,
    };
  });
  const totalRequested = sections.reduce((a, s) => a + s.requested, 0);
  const totalAvailable = sections.reduce((a, s) => a + s.available, 0);
  const computedMarks = sections.reduce((a, s) => a + s.requested * (Number.isFinite(s.marksPerQuestion) ? Math.max(0, s.marksPerQuestion) : 0), 0);
  const marksMatch = computedMarks === args.declaredMarks;
  const passes = sections.length > 0 && sections.every((s) => s.sufficient) && marksMatch;
  const summaryBn = passes
    ? `মান যাচাই পাস — প্রতিটি বিভাগে যথেষ্ট ${verified ? 'BCS ইংরেজি' : 'অনুশীলন'} প্রশ্ন আছে এবং পূর্ণমান মিলেছে।`
    : `মান যাচাই পাস হয়নি — ${sections
        .filter((s) => !s.sufficient)
        .map((s) => s.messageBn)
        .join(' ')}${marksMatch ? '' : ` পূর্ণমান মিলছে না (হিসাব ${computedMarks}, লেখা ${args.declaredMarks})।`}`;
  return {
    sections,
    totalRequested,
    totalAvailable,
    computedMarks,
    declaredMarks: args.declaredMarks,
    marksMatch,
    passes,
    summaryBn,
  };
}

// ---------------------------------------------------------------------
// Teacher review of a GENERATED paper (batch 4, 18 Dec 2026).
// checkQpgPaperStandard above checks pool availability BEFORE
// generation; nothing checked the finished paper after swaps, edits,
// custom questions and মানবণ্টন changes. This is that final check —
// advisory only, it never blocks printing/downloading: the teacher
// decides. Pure: no I/O.
// ---------------------------------------------------------------------

export interface QpgPaperReview {
  /** Computed full marks from the sections (answer X of Y counts X). */
  computedMarks: number;
  declaredMarks: number;
  marksMatch: boolean;
  /** Suggested duration from the question mix (qpgQuestionsTimeMinutes). */
  suggestedMinutes: number;
  timeMinutes: number;
  /** Bangla warnings for the teacher; empty = nothing to flag. */
  warningsBn: string[];
}

export function reviewQpgPaper(paper: QpgPaper): QpgPaperReview {
  const warningsBn: string[] = [];
  const sections = qpgPaperSections(paper);
  const declaredMarks = paper.setup.totalMarks;
  // Explicit sections carry exact per-section marks. A legacy
  // single-section paper has no per-question section marks (the
  // synthetic section rounds total ÷ count), so compute from the
  // questions themselves — and when "answer X of Y" applies the
  // answered mix is the teacher's choice, so no mismatch is claimed.
  const computedMarks =
    paper.sections && paper.sections.length > 0
      ? qpgMultiSectionTotalMarks(sections)
      : paper.setup.answerCount &&
          paper.setup.answerCount > 0 &&
          paper.setup.answerCount < paper.questions.length
        ? declaredMarks
        : qpgQuestionsTotalMarks(paper.questions);
  const marksMatch = computedMarks === declaredMarks;
  if (paper.questions.length === 0) {
    warningsBn.push('পেপারে কোনো প্রশ্ন নেই।');
  }
  if (!marksMatch) {
    warningsBn.push(
      `পূর্ণমান মিলছে না — বিভাগ অনুযায়ী হিসাব ${computedMarks}, পেপারে লেখা ${declaredMarks}।`,
    );
  }
  for (const section of sections) {
    if (section.questionIds.length === 0 && paper.sections && paper.sections.length > 0) {
      warningsBn.push(`“${section.headingBn}” বিভাগে কোনো প্রশ্ন নেই — ছাপার কাগজে খালি বিভাগ আসবে।`);
    }
    if (
      section.answerCount !== undefined &&
      section.answerCount > 0 &&
      section.answerCount >= section.questionIds.length &&
      section.questionIds.length > 0
    ) {
      warningsBn.push(
        `“${section.headingBn}” বিভাগে উত্তর দিতে হবে ${section.answerCount}টি, কিন্তু প্রশ্নই আছে ${section.questionIds.length}টি — সবগুলোর উত্তর দিতে হবে ধরা হবে।`,
      );
    }
  }
  // Duplicate questions in one paper (same id twice, or same text
  // from two sources) — a swap/custom-add can create these silently.
  const seenIds = new Set<string>();
  const seenText = new Map<string, number>();
  paper.questions.forEach((q, i) => {
    if (seenIds.has(q.id)) {
      warningsBn.push(`${i + 1} নম্বর প্রশ্নটি পেপারে দুইবার আছে।`);
    }
    seenIds.add(q.id);
    const key = q.questionText.trim().toLowerCase().replace(/\s+/g, ' ');
    const first = seenText.get(key);
    if (key && first !== undefined && paper.questions[first].id !== q.id) {
      warningsBn.push(`${first + 1} ও ${i + 1} নম্বর প্রশ্নের লেখা একই — দুইবার ছাপা হবে।`);
    } else if (key) {
      seenText.set(key, i);
    }
    if (q.type === 'mcq') {
      if (!q.options || q.options.length < 2) {
        warningsBn.push(`${i + 1} নম্বর MCQ-তে অপশন নেই বা একটি মাত্র আছে।`);
      } else if (!q.correctLetter) {
        warningsBn.push(`${i + 1} নম্বর MCQ-র সঠিক উত্তর দেওয়া নেই — উত্তরপত্রে আসবে না।`);
      } else if (!q.options.some((o) => o.letter === q.correctLetter)) {
        warningsBn.push(`${i + 1} নম্বর MCQ-র সঠিক উত্তর (${q.correctLetter}) অপশনগুলোর মধ্যে নেই।`);
      }
    }
    if (q.type === 'cq' && q.parts && q.parts.length > 0) {
      const partsMarks = q.parts.reduce((sum, p) => sum + p.marks, 0);
      if (q.marks !== undefined && q.marks !== partsMarks) {
        warningsBn.push(
          `${i + 1} নম্বর সৃজনশীলের অংশগুলোর নম্বর যোগ করে ${partsMarks}, কিন্তু প্রশ্নের নম্বর লেখা ${q.marks}।`,
        );
      }
    }
  });
  // Section integrity: a question no section references, or a
  // section referencing a question that is not in the paper, means
  // the printed paper and the marks/key can disagree.
  if (paper.sections && paper.sections.length > 0) {
    const referenced = new Map<string, number>();
    for (const section of sections) {
      for (const qid of section.questionIds) {
        referenced.set(qid, (referenced.get(qid) ?? 0) + 1);
        if (!paper.questions.some((q) => q.id === qid)) {
          warningsBn.push(
            `“${section.headingBn}” বিভাগে এমন প্রশ্নের উল্লেখ আছে যা পেপারে নেই — ছাপায় আসবে না।`,
          );
        }
      }
    }
    paper.questions.forEach((q, i) => {
      if (!referenced.has(q.id)) {
        warningsBn.push(`${i + 1} নম্বর প্রশ্নটি কোনো বিভাগে নেই — শেষে ছাপা হবে, বিভাগে যোগ করে নিন।`);
      }
    });
  }
  paper.questions.forEach((q, i) => {
    if (!q.questionText.trim()) {
      warningsBn.push(`${i + 1} নম্বর প্রশ্নের লেখা খালি।`);
    }
    if (q.type === 'cq' && (!q.parts || q.parts.length === 0)) {
      warningsBn.push(`${i + 1} নম্বর সৃজনশীলের ক/খ/গ/ঘ অংশ নেই।`);
    }
    if (q.type === 'mcq' && q.options && q.options.length >= 2) {
      const texts = q.options.map((o) => o.text.trim().toLowerCase());
      if (new Set(texts).size !== texts.length) {
        warningsBn.push(`${i + 1} নম্বর MCQ-তে একই অপশন দুইবার আছে।`);
      }
      if (texts.some((t) => !t)) {
        warningsBn.push(`${i + 1} নম্বর MCQ-র একটি অপশন খালি।`);
      }
    }
  });
  if (!Number.isFinite(declaredMarks) || declaredMarks <= 0) {
    warningsBn.push('পূর্ণমান ঠিকমতো দেওয়া নেই।');
  }
  if (!Number.isFinite(paper.setup.timeMinutes) || paper.setup.timeMinutes <= 0) {
    warningsBn.push('সময় ঠিকমতো দেওয়া নেই।');
  }
  if (paper.setup.examDate && Number.isNaN(Date.parse(paper.setup.examDate))) {
    warningsBn.push('পরীক্ষার তারিখ ঠিক ফরম্যাটে নেই।');
  }
  const suggestedMinutes = qpgQuestionsTimeMinutes(paper.questions);
  const timeMinutes = paper.setup.timeMinutes;
  if (paper.questions.length > 0 && timeMinutes > 0 && suggestedMinutes > 0) {
    if (timeMinutes < suggestedMinutes / 2) {
      warningsBn.push(
        `সময় ${timeMinutes} মিনিট — এই প্রশ্নগুলোর জন্য আনুমানিক ${suggestedMinutes} মিনিট লাগতে পারে, সময় কম হতে পারে।`,
      );
    } else if (timeMinutes > suggestedMinutes * 3) {
      warningsBn.push(
        `সময় ${timeMinutes} মিনিট — এই প্রশ্নগুলোর জন্য আনুমানিক ${suggestedMinutes} মিনিটই যথেষ্ট হতে পারে।`,
      );
    }
  }
  return { computedMarks, declaredMarks, marksMatch, suggestedMinutes, timeMinutes, warningsBn };
}

// ---------------------------------------------------------------------
// Per-question Replace (A-Z parity) — swap one selected question for
// another, keeping its position. Pure: returns a new array; no-op
// when oldId is not selected or newId is already selected.
// ---------------------------------------------------------------------

export function replaceQpgQuestion(
  selectedIds: string[],
  oldId: string,
  newId: string,
): string[] {
  const at = selectedIds.indexOf(oldId);
  if (at < 0 || selectedIds.includes(newId)) return [...selectedIds];
  const next = [...selectedIds];
  next[at] = newId;
  return next;
}

// ---------------------------------------------------------------------
// Track 3 — Job & Admission Coaching model tests.
// Patterns REUSED from the repo (never re-derived):
//  - BCS / Bank / Primary / NTRCA: JOB_RULES_CONFIGS (jobExams.ts)
//  - NU Admission: nuFullMockConfigSeed() (nuExamConfig.ts)
// ---------------------------------------------------------------------

export interface QpgModelTestSubject {
  nameBn: string;
  nameEn: string;
  /** Verified marks/questions for this subject in the real pattern. */
  marks: number;
  /** Verified questions available TODAY for this exam+subject. */
  verifiedAvailable: number;
}

export interface QpgModelTest {
  examSlug: 'bcs' | 'bank' | 'primary-teacher' | 'ntrca' | 'nu-admission';
  nameBn: string;
  nameEn: string;
  questionCount: number;
  timeMinutes: number;
  marksPerQuestion: number;
  negativeMarking: number | null;
  passMark: number | null;
  subjects: QpgModelTestSubject[];
  patternSourceBn: string;
  /** 'verified' | 'last-verified-18th' — NTRCA 18th is last-verified, never presented as current. */
  patternStatus: 'verified' | 'last-verified-18th';
  /** Full mock possible today? (available verified >= pattern count) */
  fullMockPossible: boolean;
  /** Total verified questions available for this exam today. */
  totalVerifiedAvailable: number;
}

/** Verified questions available per exam+subject TODAY. Only the BCS
 *  English batch is verified — and it is verified FOR BCS, so it
 *  counts only under BCS English, never under Bank / Primary / NTRCA
 *  / NU English (reusing it there would mislabel its verification). */
function verifiedAvailableFor(examSlug: string, subjectNameEn: string): number {
  return qpgModelSectionQuestions(examSlug, subjectNameEn).length;
}

function modelTestFromRules(
  examSlug: 'bcs' | 'bank' | 'primary-teacher' | 'ntrca',
  nameBn: string,
  nameEn: string,
  patternStatus: 'verified' | 'last-verified-18th',
): QpgModelTest {
  const cfg = JOB_RULES_CONFIGS[examSlug];
  const subjects: QpgModelTestSubject[] = cfg.subjects.map((s) => ({
    nameBn: s.nameBn,
    nameEn: s.nameEn,
    marks: s.marks,
    verifiedAvailable: verifiedAvailableFor(examSlug, s.nameEn),
  }));
  const totalVerifiedAvailable = subjects.reduce((a, s) => a + s.verifiedAvailable, 0);
  return {
    examSlug,
    nameBn,
    nameEn,
    questionCount: cfg.questionCount ?? 0,
    timeMinutes: cfg.timeMinutes ?? 0,
    marksPerQuestion: cfg.marksPerQuestion ?? 1,
    negativeMarking: cfg.negativeMarking,
    passMark: cfg.passMark,
    subjects,
    patternSourceBn: cfg.patternSource,
    patternStatus,
    // Per-subject, not just total (11 Dec 2026): 208 verified BCS
    // questions exist but several subjects are below pattern marks,
    // so a true full mock is still not possible.
    fullMockPossible: subjects.every((x) => x.verifiedAvailable >= x.marks),
    totalVerifiedAvailable,
  };
}

export function qpgModelTests(): QpgModelTest[] {
  const nu = nuFullMockConfigSeed();
  const nuSubjects: QpgModelTestSubject[] = [
    { nameBn: 'বাংলা', nameEn: 'Bangla', marks: nu.sections.bangla, verifiedAvailable: 0 },
    { nameBn: 'ইংরেজি', nameEn: 'English', marks: nu.sections.english, verifiedAvailable: 0 },
    { nameBn: 'সাধারণ জ্ঞান', nameEn: 'General Knowledge', marks: nu.sections.generalKnowledge, verifiedAvailable: 0 },
    { nameBn: 'শাখা-ভিত্তিক বিষয়', nameEn: 'Group subjects', marks: nu.sections.groupSubjects, verifiedAvailable: 0 },
  ];
  const nuTotal = 0;
  return [
    modelTestFromRules('bcs', 'BCS প্রিলিমিনারি', 'BCS Preliminary', 'verified'),
    modelTestFromRules('bank', 'ব্যাংক জব', 'Bank Job', 'verified'),
    modelTestFromRules('primary-teacher', 'প্রাথমিক শিক্ষক', 'Primary Teacher', 'verified'),
    modelTestFromRules('ntrca', 'NTRCA', 'NTRCA', 'last-verified-18th'),
    {
      examSlug: 'nu-admission',
      nameBn: 'জাতীয় বিশ্ববিদ্যালয় ভর্তি',
      nameEn: 'National University Admission',
      questionCount: nu.totalQuestions,
      timeMinutes: nu.durationSeconds / 60,
      marksPerQuestion: nu.marking.correct,
      negativeMarking: null, // Verified: no negative marking (2025-26 config).
      passMark: nu.passMark.value,
      subjects: nuSubjects,
      patternSourceBn:
        'NU ভর্তি বিজ্ঞপ্তি ২০২৫-২৬ (মেমো ১০(২২৬)জাতী:বি:/রেজি:/অ্যাকা:/২০২৬/৩৩৪৮, ২০/১১/২০২৫)',
      patternStatus: 'verified',
      fullMockPossible: nuTotal >= nu.totalQuestions,
      totalVerifiedAvailable: nuTotal,
    },
  ];
}

/** Questions available for one model-test subject section today. */
export function qpgModelSectionQuestions(examSlug: string, subjectNameEn: string): QpgQuestion[] {
  if (examSlug !== 'bcs') return [];
  // BCS only — Academic questions are not BCS questions. Sources:
  // Batch-1 English (35) + verified 46th BCS PYQs per subject
  // (wired 11 Dec 2026; matched by the pattern's subject name).
  const pyq = PUBLIC_BCS_PYQ_SUBJECTS.find(
    (x) => x.rulesSubjectNameEn === subjectNameEn,
  );
  const out: QpgQuestion[] = [];
  if (subjectNameEn === 'English Language & Literature') {
    out.push(...QPG_VERIFIED_POOL.filter((q) => q.chapterId === QPG_VERIFIED_CHAPTER_ID));
  }
  if (pyq) {
    out.push(
      ...QPG_VERIFIED_POOL.filter((q) => q.chapterId === qpgBcsPyqChapterId(pyq.subject)),
    );
  }
  return out;
}

/** Track 3 scope, PENDING (Turn 32): Medical / University admission
 *  sits under Track 3 ONLY with a verified pattern. The medical
 *  admission pattern must be verified against the official circular
 *  before ANY paper is generated — until then it is BLOCKED here, not
 *  built. (University admission via NU is covered by qpgModelTests.) */
export const QPG_PENDING_TRACK3_EXAMS: Array<{
  examSlug: string;
  nameBn: string;
  nameEn: string;
  blockedReasonBn: string;
  blockedReasonEn: string;
}> = [
  {
    examSlug: 'medical-admission',
    nameBn: 'মেডিকেল ভর্তি',
    nameEn: 'Medical Admission',
    blockedReasonBn:
      'প্যাটার্ন যাচাই হয়নি — অফিসিয়াল সার্কুলারের বিরুদ্ধে যাচাই শেষ না হওয়া পর্যন্ত কোনো পেপার বানানো যাবে না।',
    blockedReasonEn:
      'Pattern not verified — no paper can be generated until the pattern is verified against the official circular.',
  },
];

// ---------------------------------------------------------------------
// Pre-built combined papers (pattern 6, sprint 27 Nov 2026): Class 8
// scholarship bundles — 100 marks / 3 hours, sections droppable.
// The STRUCTURE (subjects, sections, marks, time) is fixed and
// honest; GENERATION is built (2 Dec 2026) — a bundle builds a paper
// from the verified questions of each section's own type, and a
// section with no questions yet prints with its honest "not yet
// prepared" note instead of being silently dropped. No questions are
// invented to fill a bundle.
// ---------------------------------------------------------------------

export interface QpgCombinedSection {
  id: string;
  headingBn: string;
  headingEn: string;
  /** Subject id in the general stream (see GENERAL_SUBJECTS_BY_BAND). */
  subjectId: string;
  /** Question type this section draws from — availability counts
   *  ONLY questions of this type, so a creative section (marks 50)
   *  is NOT filled by MCQs (2 Dec 2026 fix: the old count ignored
   *  type and reported 22 MCQs "available" for a 50-mark creative
   *  section that can never be built from them). */
  type: QpgSectionType;
  marks: number;
}

export interface QpgCombinedPaper {
  id: string;
  nameBn: string;
  nameEn: string;
  classId: string;
  totalMarks: number;
  timeMinutes: number;
  sections: QpgCombinedSection[];
}

export const QPG_COMBINED_PAPERS: QpgCombinedPaper[] = [
  {
    id: 'class-8-scholarship-bangla',
    nameBn: 'বাংলা — সাহিত্য-কণিকা + আনন্দপাঠ + ব্যাকরণ ও নির্মিতি',
    nameEn: 'Bangla — Literature + Supplementary Reader + Grammar',
    classId: 'class-8',
    totalMarks: 100,
    timeMinutes: 180,
    sections: [
      { id: 'bangla-lit', headingBn: 'সাহিত্য-কণিকা (গদ্য ও কবিতা)', headingEn: 'Literature (Prose & Poetry)', subjectId: 'bangla', type: 'mcq', marks: 50 },
      { id: 'bangla-grammar', headingBn: 'ব্যাকরণ ও নির্মিতি', headingEn: 'Grammar & Composition', subjectId: 'bangla-grammar', type: 'mcq', marks: 50 },
    ],
  },
  {
    id: 'class-8-scholarship-english',
    nameBn: 'English — 1st Paper + 2nd Paper',
    nameEn: 'English — 1st Paper + 2nd Paper',
    classId: 'class-8',
    totalMarks: 100,
    timeMinutes: 180,
    sections: [
      { id: 'english-1st', headingBn: 'English 1st Paper', headingEn: 'English 1st Paper', subjectId: 'english', type: 'mcq', marks: 50 },
      { id: 'english-2nd', headingBn: 'English 2nd Paper (Grammar & Composition)', headingEn: 'English 2nd Paper (Grammar & Composition)', subjectId: 'english', type: 'written', marks: 50 },
    ],
  },
  {
    id: 'class-8-scholarship-math',
    nameBn: 'গণিত — বহুনির্বাচনী + সংক্ষিপ্ত-উত্তর + সৃজনশীল',
    nameEn: 'Mathematics — MCQ + Short Answer + Creative',
    classId: 'class-8',
    totalMarks: 100,
    timeMinutes: 180,
    sections: [
      { id: 'math-mcq', headingBn: 'বহুনির্বাচনী প্রশ্ন', headingEn: 'MCQ', subjectId: 'math', type: 'mcq', marks: 30 },
      { id: 'math-short', headingBn: 'সংক্ষিপ্ত-উত্তর প্রশ্ন', headingEn: 'Short Answer', subjectId: 'math', type: 'short', marks: 20 },
      { id: 'math-creative', headingBn: 'সৃজনশীল প্রশ্ন', headingEn: 'Creative', subjectId: 'math', type: 'cq', marks: 50 },
    ],
  },
  {
    id: 'class-8-scholarship-science-bgs',
    nameBn: 'বিজ্ঞান + বাংলাদেশ ও বিশ্বপরিচয় (৫০+৫০)',
    nameEn: 'Science + Bangladesh & Global Studies (50+50)',
    classId: 'class-8',
    totalMarks: 100,
    timeMinutes: 180,
    sections: [
      { id: 'science', headingBn: 'বিজ্ঞান', headingEn: 'Science', subjectId: 'science', type: 'mcq', marks: 50 },
      { id: 'bgs', headingBn: 'বাংলাদেশ ও বিশ্বপরিচয়', headingEn: 'Bangladesh & Global Studies', subjectId: 'bgs', type: 'mcq', marks: 50 },
    ],
  },
];

/** The question type a combined section draws from. */
export function qpgCombinedSectionQuestionType(section: QpgCombinedSection): QpgQuestionType {
  return qpgSectionTypeById(section.type)?.questionType ?? 'mcq';
}

/** Verified questions available for one combined-paper section today
 *  (Class 8 Academic, verified 26 Nov 2026 — Bangla lit 20 MCQ, Bangla
 *  grammar 15 MCQ, English 1st 20 MCQ, Math 22 MCQ, Science 24 MCQ,
 *  BGS 16 MCQ; Math short 0, Math creative 0, English 2nd written 0).
 *  Availability counts ONLY questions of the section's own type
 *  (2 Dec 2026 fix — the old count summed the chapter's verifiedCount
 *  for every section, so the 50-mark creative section reported 22
 *  "available" MCQs it can never use). Section marks are the TARGET,
 *  never the availability. */
export function qpgCombinedSectionAvailable(section: QpgCombinedSection): number {
  const type = qpgCombinedSectionQuestionType(section);
  return qpgQuestionsForSubject('class-8', section.subjectId).filter(
    (q) => q.type === type,
  ).length;
}

/** All verified questions of one class+subject, in chapter order
 *  (chapter order = the order the chapters are listed in, which is
 *  the book's unit order for NCTB subjects). Within a chapter the
 *  pool order is kept. */
export function qpgQuestionsForSubject(classId: string, subjectId: string): QpgQuestion[] {
  const chapters = qpgChaptersFor('general', classId, subjectId);
  const order = new Map(chapters.map((c, i) => [c.id, i]));
  return QPG_VERIFIED_POOL.filter((q) => order.has(q.chapterId)).sort(
    (a, b) => (order.get(a.chapterId) ?? 0) - (order.get(b.chapterId) ?? 0),
  );
}

/** Build the paper content for a bundle: per kept section, the
 *  verified questions of the section's own type, in chapter order.
 *  Sections with no questions are INCLUDED with an empty question
 *  list — the renderer prints their heading + the honest "not yet
 *  prepared" note (the established pattern), so the paper is never
 *  silently short of its named sections. Marks per question: CQ 10,
 *  everything else 1 (matching the normal flow's marksPerQuestion). */
export function qpgCombinedPaperQuestions(
  paper: QpgCombinedPaper,
  droppedSectionIds: string[] = [],
): { sections: QpgPaperSection[]; questions: QpgQuestion[] } {
  const sections: QpgPaperSection[] = [];
  const questions: QpgQuestion[] = [];
  for (const sec of paper.sections) {
    if (droppedSectionIds.includes(sec.id)) continue;
    const type = qpgCombinedSectionQuestionType(sec);
    const qs = qpgQuestionsForSubject(paper.classId, sec.subjectId).filter(
      (q) => q.type === type,
    );
    sections.push({
      id: sec.id,
      headingBn: sec.headingBn,
      type: sec.type,
      questionIds: qs.map((q) => q.id),
      marksPerQuestion: type === 'cq' ? 10 : 1,
    });
    questions.push(...qs);
  }
  return { sections, questions };
}

/** A bundle is READY (every kept section has at least one question
 *  of its own type) when every kept section has questions. Ready is
 *  NOT the same as generatable: a bundle with an empty section (e.g.
 *  English 2nd / Math creative today) is still generatable — the
 *  empty section prints with its honest note — so the button enables
 *  on qpgCombinedPaperGeneratable, not on this flag. */
export function qpgCombinedPaperGeneratable(
  paper: QpgCombinedPaper,
  droppedSectionIds: string[] = [],
): boolean {
  const kept = paper.sections.filter((s) => !droppedSectionIds.includes(s.id));
  return kept.length > 0 && kept.some((s) => qpgCombinedSectionAvailable(s) > 0);
}

export function qpgCombinedPaperReady(
  paper: QpgCombinedPaper,
  droppedSectionIds: string[] = [],
): boolean {
  const kept = paper.sections.filter((s) => !droppedSectionIds.includes(s.id));
  return kept.length > 0 && kept.every((s) => qpgCombinedSectionAvailable(s) > 0);
}
