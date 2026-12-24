// Eduvelto — Question Paper Generator page (Milestone 2.5 MVP, 25 Nov 2026).
//
// Route: /question-paper-generator (mounted routing-agnostic; the
// /:lang mount is flagged for the merge — see the route comment in
// src/App.tsx). No login required for the demo; the per-teacher quota
// keys to the signed-in uid when available, otherwise 'guest'.
//
// Flow — academic tracks (General / Madrasah):
//   Stream → Class → Subject → CHAPTER (single or multiple, with
//   select-all + live counter + topic drill-down) → LEVEL-AWARE step 2
//   (primary = প্রান্তিক term; secondary = half-yearly/annual +
//   MCQ/creative/combined; BCS English = question kind only) → pick
//   questions (all verified questions auto-selected; uncheck to
//   remove — NO pre-generation marks/count/difficulty controls,
//   pattern 3) → editable paper setup → preview (partial,
//   protected) → download.
// Flow — Track 3 (Job & Admission Coaching):
//   Exam (verified pattern) → subject preset → section paper from
//   available verified questions. Full mock is honestly GATED: the
//   bank holds only 35 verified BCS English questions, so no full
//   model test can be generated today and the UI says so.
//
// Paper text is FULLY customizable and FREE (owner 25 Nov 08:41):
// exam title, institution name, subject, class, date, marks, time,
// instructions, section headings — pre-filled from selections, always
// editable. Pro-gated (locked, shown with a lock): fonts, columns,
// spacing, divider styles, custom logo upload, editable layout,
// watermark-free export, one-click Answer Key sheet. Institution NAME
// as text is free; the custom LOGO image is Pro.

import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { AlertBox, Button, Card, Chip } from '../components/ui';
import { useAuth } from '../lib/auth';
import { useLanguage } from '../i18n/LanguageContext';
import { db } from '../firebase';
import { ProtectedContentWrapper } from '../components/ProtectedContentWrapper';
import { QuestionPaperDownloadDialog } from '../components/QuestionPaperDownloadDialog';
import { getQpgUsage, loadCachedProStatus } from '../lib/qpgFirestore';
import { QPG_PRO_LOCKED, type QpgProStatus } from '../lib/qpgProOrders';
import { savePaperForSmartboard } from '../lib/qpgSmartboard';
import {
  QPG_CHEAPEST_ANNUAL_BDT,
  QPG_COGNITIVE_OPTIONS,
  QPG_DEFAULT_LAYOUT,
  QPG_COMBINED_PAPERS,
  QPG_FREE_MONTHLY_LIMIT,
  QPG_NATURE_OPTIONS,
  QPG_PAPER_TEMPLATES,
  QPG_PRIMARY_TERMS,
  QPG_SECONDARY_EXAM_KINDS,
  QPG_SECTION_TYPES,
  QPG_SET_CODES,
  QPG_SOURCE_OPTIONS,
  QPG_VERIFIED_CHAPTER_ID,
  QPG_VERIFIED_POOL,
  applyQpgTemplate,
  buildQpgPaper,
  checkQpgPaperStandard,
  defaultPaperSetup,
  isCqQuestion,
  qpgChapterCqCount,
  qpgChapterMcqCount,
  qpgChaptersFor,
  qpgTopicCount,
  qpgCombinedPaperGeneratable,
  qpgCombinedPaperQuestions,
  qpgCombinedPaperReady,
  qpgCombinedSectionAvailable,
  qpgDefaultSectionHeading,
  qpgLayoutOf,
  qpgModelSectionQuestions,
  qpgModelTests,
  qpgMultiSectionTotalMarks,
  qpgPaperLabels,
  qpgPaperSections,
  qpgQuestionsTimeMinutes,
  qpgQuestionsTotalMarks,
  qpgSecondaryQKindsFor,
  qpgSectionsForQuestions,
  qpgTypeForQKind,
  replaceQpgQuestion,
  reviewQpgPaper,
  saveQpgFlowPrefill,
  dedupeQpgQuestions,
  selectQpgQuestions,
  QPG_PENDING_TRACK3_EXAMS,
  type QpgChapter,
  type QpgLayoutOptions,
  type QpgCognitiveLevel,
  type QpgModelTest,
  type QpgPaper,
  type QpgCombinedPaper,
  type QpgPaperSection,
  type QpgPaperLanguage,
  type QpgPaperSetup,
  type QpgPrimaryTerm,
  type QpgQuestion,
  type QpgDifficulty,
  type QpgQuestionNature,
  type QpgQuestionSource,
  type QpgQuestionType,
  type QpgSecondaryExamKind,
  type QpgSecondaryQKind,
  type QpgSectionType,
  type QpgSetCode,
} from '../lib/questionPaper';
import { QPG_PAYMENT_NUMBER, QPG_PRO_MONTHLY_BDT, QPG_PRO_PER_PAPER_BDT } from '../lib/qpgPricing';
import {
  normalizeQpgClassId,
  qpgClassesFor,
  qpgLevelFor,
  qpgSubjectsFor,
  QPG_STREAMS,
  type QpgStream,
} from '../lib/qpgTaxonomy';
import { qpgExercisesFor } from '../lib/qpgExercises';
import { clearQpgDraft, loadQpgDraft, saveQpgDraft } from '../lib/questionPaperDraft';
import { questionsForSet } from '../lib/questionPaperSets';
import {
  QPG_REPORT_REASONS,
  getDemoUsage,
  saveDemoReport,
  type QpgReportReason,
} from '../lib/questionPaperUsage';
import { loadVerifiedChapterQuestions } from '../lib/questionPaperCache';
import { isQpgLibraryChapterId, loadQpgLibraryQuestions } from '../lib/qpgLibrary';
import { isQpgPrimaryChapterId, loadQpgPrimaryQuestions } from '../lib/qpgPrimary';
import { isQpgSecondaryChapterId, loadQpgSecondaryQuestions } from '../lib/qpgSecondary';
import {
  isQpgPracticeChapterId,
  loadQpgPracticePool,
  loadQpgPracticeQuestions,
  qpgPracticePoolById,
  qpgPracticeTracks,
} from '../lib/qpgPractice';
import {
  waitGenProgressClose,
  waitGenProgressPhase,
} from '../lib/genProgressPacing';
import { renderOmrSheetCanvases, renderPaperCanvases } from '../lib/questionPaperPdf';
import { commitClearableNumber } from '../lib/clearableNumber';
import {
  QPG_EMPTY_STRUCTURE,
  QPG_PRESETS,
  buildTeacherCustomQuestion,
  deleteQpgSavedPaper,
  duplicateQpgSavedPaper,
  loadQpgMistakes,
  loadQpgSavedPapers,
  loadQpgWorkingPaper,
  mergeQpgMistakes,
  parseQpgCustomImport,
  qpgPaperExportJson,
  qpgPaperExportText,
  qpgSelectForStructure,
  qpgShareText,
  qpgStructureTotalMarks,
  renameQpgSavedPaper,
  saveQpgMistakes,
  saveQpgSavedPapers,
  saveQpgWorkingPaper,
  upsertQpgSavedPaper,
  type QpgMistakeEntry,
  type QpgTeacherCustomKind,
  type QpgSavedPaper,
  type QpgStructure,
} from '../lib/qpgWorkspace';
import {
  parseQpgRichText,
  qpgRichEnabled,
  stripQpgRichText,
  toggleQpgRichSelection,
  type QpgRichKind,
} from '../lib/qpgRichText';
import '../components/question-paper-print.css';

// i18n (23 Dec 2026): /en/question-paper-generator renders the full
// inner UI + body in English; /bn keeps the original Bangla copy
// verbatim. Every visible string goes through tr({bn, en}) or the
// nameEn/headingEn fields the data layer already carries. Question
// CONTENT (bank questions, teacher-written text) keeps its own
// language — only UI chrome and paper-text DEFAULTS follow the UI.
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
function enDigits(text: string): string {
  return text.replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)));
}
// QPG_PRESETS (lib) carry nameBn/titleBn only — English pairs by id.
const PRESET_EN: Record<string, { name: string; title: string }> = {
  'ssc-100': { name: 'SSC full marks 100 (MCQ 30 + Creative 70)', title: 'SSC Model Test — Full Marks 100' },
  'weekly-20': { name: 'Weekly exam, 20 marks', title: 'Weekly Exam' },
  'class-test-10': { name: 'Class test, 10 marks', title: 'Class Test' },
  'half-yearly-50': { name: 'Half-yearly, 50 marks (MCQ 20 + Creative 30)', title: 'Half-Yearly Exam' },
};
// Model-test pattern sources (lib) are Bangla-only strings — English
// rendering by exam slug; the citation itself is unchanged.
const PATTERN_SOURCE_EN: Record<string, string> = {
  bcs: 'BPSC 50th BCS Preliminary syllabus, 9 December 2025 (verified directly from the PDF)',
  'primary-teacher':
    'Government Primary School Teacher Recruitment Rules 2025, 28 August 2025 (pattern); -0.25 from the January 2026 exam notice/admit card',
  ntrca: 'NTRCA 18th exam circular',
  'nu-admission': 'NU admission circular 2025-26 (Memo 10(226)NU/Regi:/Aca:/2026/3348, 20/11/2025)',
};
// Source-filter disabled reasons (lib) are Bangla-only — by option id.
const SOURCE_DISABLED_EN: Record<string, string> = {
  board: 'No board questions yet (0)',
  'test-exam': 'No test-exam questions yet (0)',
  'repeated-board': 'No repeated board questions yet (0)',
  'multiple-schools': 'No multiple-school questions yet (0)',
  textbook: 'No textbook questions yet (0)',
  guide: 'No guide questions yet (0)',
};
// reviewQpgPaper warnings (lib) are Bangla-only templates — translate
// the finite set; anything unrecognised passes through unchanged.
function warningEn(w: string): string {
  const rules: Array<[RegExp, string]> = [
    [/^পেপারে কোনো প্রশ্ন নেই।$/, 'The paper has no questions.'],
    [/^পূর্ণমান মিলছে না — বিভাগ অনুযায়ী হিসাব (\d+), পেপারে লেখা (\d+)।$/,
     'Full marks do not match — sections add up to $1, the paper says $2.'],
    [/^“(.+)” বিভাগে কোনো প্রশ্ন নেই — ছাপার কাগজে খালি বিভাগ আসবে।$/,
     'The “$1” section has no questions — it will print as an empty section.'],
    [/^“(.+)” বিভাগে উত্তর দিতে হবে (\d+)টি, কিন্তু প্রশ্নই আছে (\d+)টি — সবগুলোর উত্তর দিতে হবে ধরা হবে।$/,
     'The “$1” section asks for $2 answers but has only $3 questions — all of them will count as required.'],
    [/^(\d+) নম্বর প্রশ্নটি পেপারে দুইবার আছে।$/, 'Question $1 appears twice in the paper.'],
    [/^(\d+) ও (\d+) নম্বর প্রশ্নের লেখা একই — দুইবার ছাপা হবে।$/,
     'Questions $1 and $2 have identical text — both will print.'],
    [/^(\d+) নম্বর MCQ-তে অপশন নেই বা একটি মাত্র আছে।$/,
     'MCQ $1 has no options, or only one.'],
    [/^(\d+) নম্বর MCQ-র সঠিক উত্তর দেওয়া নেই — উত্তরপত্রে আসবে না।$/,
     'MCQ $1 has no correct answer set — it will not appear in the answer key.'],
    [/^(\d+) নম্বর MCQ-র সঠিক উত্তর \((.+)\) অপশনগুলোর মধ্যে নেই।$/,
     'The correct answer ($2) of MCQ $1 is not among its options.'],
    [/^(\d+) নম্বর সৃজনশীলের অংশগুলোর নম্বর যোগ করে (\d+), কিন্তু প্রশ্নের নম্বর লেখা (\d+)।$/,
     'The parts of creative question $1 add up to $2 marks, but the question is marked $3.'],
  ];
  for (const [re, out] of rules) {
    if (re.test(w)) return enDigits(w.replace(re, out));
  }
  return w;
}

function fieldStyle(): React.CSSProperties {
  return { width: '100%', padding: 8, boxSizing: 'border-box', marginTop: 4 };
}

/** Rich-text render (Editing Mode, 14 Dec 2026): **bold** *italic*
 *  __underline__ ==highlight== — honoured only for teacher-edited /
 *  teacher-custom questions; bank text renders literally. */
function QpgRichText(props: { text: string; rich: boolean }) {
  if (!props.rich) return <>{props.text}</>;
  return (
    <>
      {parseQpgRichText(props.text).map((seg, i) => (
        <span
          key={i}
          style={{
            fontWeight: seg.bold ? 700 : undefined,
            fontStyle: seg.italic ? 'italic' : undefined,
            textDecoration: seg.underline ? 'underline' : undefined,
            backgroundColor: seg.highlight ? '#fff3a3' : undefined,
            color: seg.highlight ? '#111111' : undefined,
          }}
        >
          {seg.text}
        </span>
      ))}
    </>
  );
}

/**
 * Number input that can be cleared to empty and re-typed freely
 * (26 Nov 2026 fix for the পূর্ণমান / সময় fields: the old
 * `Math.max(min, Number(e.target.value) || min)` onChange snapped an
 * emptied field straight back to the minimum, so the last character
 * could never be deleted). The committed value always stays a valid
 * number, clamped to [min, max]. While the user edits, the raw text
 * lives in a draft, so deleting the last character does not snap the
 * field back. On blur an empty/invalid draft is discarded and the
 * field shows the committed value again. Validation is applied when
 * committing and on blur — never by blocking deletion.
 */
function ClearableNumberInput(props: {
  value: number;
  min: number;
  max?: number;
  onCommit: (n: number) => void;
  style?: React.CSSProperties;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="number"
      min={props.min}
      max={props.max}
      value={draft ?? String(props.value)}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        const next = commitClearableNumber(raw, props.min, props.max);
        if (next !== undefined) props.onCommit(next);
      }}
      onBlur={() => setDraft(null)}
      style={props.style}
    />
  );
}

export default function QuestionPaperGeneratorPage() {
  const { t: tr, lang } = useLanguage();
  const isEn = lang !== 'bn';
  const nm = (x: { nameBn: string; nameEn: string }): string => (isEn ? x.nameEn : x.nameBn);
  const { user } = useAuth();
  const navigate = useNavigate();
  const uid = user?.uid ?? 'guest';
  const userLabel = user?.email ?? user?.uid ?? 'guest';
  const isGuest = uid === 'guest';
  // Free quota: Firestore qpgUsage for signed-in users (Phase 2,
  // spec §5); guests keep the local demo counter, and the demo counter
  // is also the fallback while the qpg rules are not yet deployed.
  const [usage, setUsage] = useState(() => {
    const d = getDemoUsage(uid);
    return { used: d.used, limit: d.limit, remaining: d.remaining };
  });
  const [usageSource, setUsageSource] = useState<'firestore' | 'demo'>('demo');
  // Pro status: one cached load per session (Phase 2, spec §5).
  const [proStatus, setProStatus] = useState<QpgProStatus>(QPG_PRO_LOCKED);

  useEffect(() => {
    if (isGuest || !db) return;
    let alive = true;
    void getQpgUsage(db, uid)
      .then((r) => {
        if (!alive) return;
        setUsage({ used: r.freeDownloads, limit: QPG_FREE_MONTHLY_LIMIT, remaining: Math.max(0, QPG_FREE_MONTHLY_LIMIT - r.freeDownloads) });
        setUsageSource('firestore');
      })
      .catch(() => {
        // Rules not deployed yet — keep the demo counter.
      });
    void loadCachedProStatus(db, uid)
      .then((s) => {
        if (alive) setProStatus(s);
      })
      .catch(() => {
        // Rules not deployed yet — Pro stays locked, honestly.
      });
    return () => {
      alive = false;
    };
  }, [isGuest, uid]);

  // --- Draft autosave (comparison fixes, 26 Nov 2026 — D):
  // --- the wizard state is restored from localStorage on mount
  // --- (when a draft exists) and re-saved on every change, so a
  // --- refresh / tab-close does not lose the teacher's work. The
  // --- draft holds the wizard state only — never the paper itself.
  const restoredDraft = useMemo(() => loadQpgDraft(), []);

  // --- Track + hierarchy state -------------------------------------
  const [stream, setStream] = useState<QpgStream>(restoredDraft?.stream ?? 'general');
  const [classId, setClassId] = useState(normalizeQpgClassId(restoredDraft?.classId ?? 'bcs-english'));
  const [subjectId, setSubjectId] = useState(restoredDraft?.subjectId ?? 'english');
  const [chapterIds, setChapterIds] = useState<string[]>(
    restoredDraft?.chapterIds ?? ['bcs-english-batch1'],
  );
  const [topicIds, setTopicIds] = useState<string[]>(restoredDraft?.topicIds ?? []);
  // Exercise sub-selection (comparison fixes, 26 Nov 2026 — A3):
  // individual অনুশীলনী inside a chapter (Math first). Empty = whole
  // chapter. Only chapters with a Phase B exercise list offer it.
  const [exerciseIds, setExerciseIds] = useState<string[]>(restoredDraft?.exerciseIds ?? []);
  // Level-aware step 2 (pattern 3): primary = term, secondary =
  // exam kind + question kind, BCS English = question kind only. The
  // question TYPE is derived from these — there is no separate
  // pre-generation type/count/difficulty control any more.
  const level = qpgLevelFor(stream, classId);
  const [term, setTerm] = useState<QpgPrimaryTerm>(restoredDraft?.term ?? 'first');
  const [examKind, setExamKind] = useState<QpgSecondaryExamKind>(restoredDraft?.examKind ?? 'half-yearly');
  const [qKind, setQKind] = useState<QpgSecondaryQKind>(restoredDraft?.qKind ?? 'mcq');
  const qType: QpgQuestionType | 'all' =
    level === 'primary'
      ? qKind === 'combined' || qKind === 'creative'
        ? 'all'
        : qpgTypeForQKind(qKind)
      : qpgTypeForQKind(qKind);
  const [sourceFilter, setSourceFilter] = useState<QpgQuestionSource | 'any'>(
    restoredDraft?.sourceFilter ?? 'any',
  );
  const [cognitiveFilter, setCognitiveFilter] = useState<QpgCognitiveLevel | 'any'>(
    restoredDraft?.cognitiveFilter ?? 'any',
  );
  const [natureFilter, setNatureFilter] = useState<QpgQuestionNature | 'any'>(
    restoredDraft?.natureFilter ?? 'any',
  );
  // Difficulty filter (11 Dec 2026): Academic questions carry real
  // easy/medium/hard tags; untagged (BCS batch/PYQ) are excluded
  // when a specific level is chosen — never guessed.
  const [difficultyFilter, setDifficultyFilter] = useState<QpgDifficulty>('all');
  // All verified questions of the chosen chapters are selected by
  // default (pattern 3: one-click generation); the teacher tunes by
  // unchecking individual questions. The effect below re-selects
  // all whenever the available list changes (chapter/topic/kind).
  // A restored draft keeps its own picks (intersected with what is
  // available now) — see the skip flag on that effect.
  const [selectedIds, setSelectedIds] = useState<string[]>(
    () => restoredDraft?.selectedIds ?? QPG_VERIFIED_POOL.map((q) => q.id),
  );
  // Inline question editing (free, part of paper creation): teacher's
  // edits stored per question id; the paper renders the edited text.
  const [edits, setEdits] = useState<Record<string, QpgQuestion>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  // Rich-text Editing Mode: last text selection inside the inline
  // editor, so the B/I/U/highlight toolbar formats that field.
  const [richSel, setRichSel] = useState<{
    qid: string;
    field: 'question' | 'option' | 'part';
    index: number;
    start: number;
    end: number;
  } | null>(null);
  // Teacher's own questions for THIS paper only (Phase 2, 11 Dec 2026):
  // never added to the bank, marked শিক্ষক-সম্পাদিত, kept in memory.
  const [customQuestions, setCustomQuestions] = useState<QpgQuestion[]>([]);
  const [customText, setCustomText] = useState('');
  const [customOptions, setCustomOptions] = useState(['', '', '', '']);
  const [customCorrect, setCustomCorrect] = useState<'A' | 'B' | 'C' | 'D'>('A');
  const [customSectionId, setCustomSectionId] = useState('');
  const [customError, setCustomError] = useState('');
  // Per-question Replace (A-Z parity): which selected question is
  // picking a replacement right now.
  const [replacingId, setReplacingId] = useState<string | null>(null);
  // Swap picker load-more (comparison fixes, 26 Nov 2026 — C): the
  // 5-candidate cap is gone; the picker shows the first 10 and a
  // "আরও দেখুন" button reveals the rest.
  const [pickerSwapShowAll, setPickerSwapShowAll] = useState(false);
  // Paper template (A-Z parity): chosen before creating; pre-fills
  // the setup text fields (title / instructions / section heading).
  const [templateId, setTemplateId] = useState(restoredDraft?.templateId ?? '');
  // Set shuffler: seed is fixed per session so the four sets rebuild
  // identically; setCode '' = single-set paper in original order.
  // Day 4: the seed is editable (setSeed) — a teacher who notes the
  // seed can re-enter it and rebuild the exact same set later.
  const [seed, setSeed] = useState(
    () => restoredDraft?.seed ?? Math.floor(Math.random() * 1_000_000_000),
  );
  const [setCode, setSetCode] = useState<'' | QpgSetCode>(restoredDraft?.setCode ?? '');
  /** Attach the printable OMR Bubble Sheet — FREE toggle (owner
   *  25 Nov 09:43): the sheet follows the paper's tier, watermarked
   *  on free papers, clean on Pro papers. No separate OMR price. */
  const [includeOmrSheet, setIncludeOmrSheet] = useState(restoredDraft?.includeOmrSheet ?? false);

  // --- Track 3 state -------------------------------------------------
  const modelTests = useMemo(() => qpgModelTests(), []);
  const [jobExamSlug, setJobExamSlug] = useState<QpgModelTest['examSlug']>('bcs');
  const [jobSubjectEn, setJobSubjectEn] = useState<string>('English Language & Literature');
  const [jobCount, setJobCount] = useState(10);
  const jobExam = modelTests.find((t) => t.examSlug === jobExamSlug) ?? modelTests[0];
  const jobSubject = jobExam.subjects.find((s) => s.nameEn === jobSubjectEn) ?? jobExam.subjects[0];
  // Dedupe (24 Dec 2026 audit): model/practice pools bypass
  // selectQpgQuestions, so exact stem+options copies — incl.
  // য়-composition variants, 3 with conflicting keys — could print
  // twice in one section paper. First occurrence wins.
  const jobAvailable = dedupeQpgQuestions(
    qpgModelSectionQuestions(jobExam.examSlug, jobSubject.nameEn),
  );
  // Practice-bank pools (batch 2, 11 Dec 2026): exam-track x subject
  // pools from the Job/Admission practice banks. Labelled practice,
  // never verified pattern questions; counts are not displayed.
  const practiceTracks = useMemo(() => qpgPracticeTracks(), []);
  const [jobMode, setJobMode] = useState<'model' | 'practice'>('model');
  const [practiceTrackId, setPracticeTrackId] = useState('bcs');
  const [practicePoolId, setPracticePoolId] = useState('practice-bcs-bangla');
  const [practiceCount, setPracticeCount] = useState(25);
  const [practiceQuestions, setPracticeQuestions] = useState<QpgQuestion[]>([]);
  const [practiceLoading, setPracticeLoading] = useState(false);
  const [practiceError, setPracticeError] = useState('');
  const practiceTrack =
    practiceTracks.find((t) => t.id === practiceTrackId) ?? practiceTracks[0];
  const practicePool = qpgPracticePoolById(practicePoolId) ?? practiceTrack.pools[0];
  useEffect(() => {
    if (stream !== 'job_admission' || !practicePool) return;
    let cancelled = false;
    setPracticeLoading(true);
    loadQpgPracticePool(practicePool.id)
      .then((qs) => {
        if (cancelled) return;
        setPracticeQuestions(dedupeQpgQuestions(qs));
        setPracticeError('');
      })
      .catch(() => {
        if (cancelled) return;
        setPracticeQuestions([]);
        setPracticeError(tr({ bn: 'অনুশীলন প্রশ্ন লোড করা যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।', en: 'Practice questions could not be loaded — check your internet connection and try again.' }));
      })
      .finally(() => {
        if (!cancelled) setPracticeLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stream, practicePool?.id]);

  // --- Paper setup overrides (free, always editable) ----------------
  const [overrides, setOverrides] = useState<Partial<QpgPaperSetup>>(
    restoredDraft?.overrides ?? {},
  );
  const setOverride = <K extends keyof QpgPaperSetup>(key: K, value: QpgPaperSetup[K]) => {
    setOverrides((prev) => ({ ...prev, [key]: value }));
  };

  // --- Generated paper + preview ------------------------------------
  const [paper, setPaper] = useState<QpgPaper | null>(null);
  /** Pool a bundle paper's questions come from (set by
   *  generateBundlePaper, cleared by the normal flow) — the marks
   *  editor's extras + question lookups need the bundle's pool, not
   *  the wizard's chapter selection. */
  const [bundlePool, setBundlePool] = useState<QpgQuestion[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [previewBusy, setPreviewBusy] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const [showDownload, setShowDownload] = useState(false);
  // Online exam mode (Phase 3, 11 Dec 2026): the generated paper as a
  // timed on-screen MCQ exam with instant result + explanations.
  // Local only — no Firestore, no share link (that needs a collection
  // + rules decision). CQ questions show as written work, unscored.
  const [examOpen, setExamOpen] = useState(false);
  const [examAnswers, setExamAnswers] = useState<Record<string, string>>({});
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [examSecondsLeft, setExamSecondsLeft] = useState(0);
  // --- Workspace (slice 2, 11 Dec 2026): tabs, structure, presets,
  // --- saved papers, mistake notebook, picker modal, share/import.
  const [activeTab, setActiveTab] = useState<'header' | 'chapters' | 'custom' | 'print'>('chapters');
  const [structure, setStructure] = useState<QpgStructure>(QPG_EMPTY_STRUCTURE);
  const [structureMsg, setStructureMsg] = useState('');
  const [savedPapers, setSavedPapers] = useState<QpgSavedPaper[]>(() => loadQpgSavedPapers());
  const [saveName, setSaveName] = useState('');
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');
  const [mistakes, setMistakes] = useState<QpgMistakeEntry[]>(() => loadQpgMistakes());
  const [practiceMode, setPracticeMode] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [answerKeyOpen, setAnswerKeyOpen] = useState(false);
  const [autoSavedAt, setAutoSavedAt] = useState<string>('');
  const [importText, setImportText] = useState('');
  const [importMsg, setImportMsg] = useState('');
  const [shareMsg, setShareMsg] = useState('');
  const [customKind, setCustomKind] = useState<'mcq' | 'cq' | QpgTeacherCustomKind>('mcq');
  const [customExplanation, setCustomExplanation] = useState('');
  const [customTfAnswer, setCustomTfAnswer] = useState<'A' | 'B'>('A');
  const [customMatchingPairs, setCustomMatchingPairs] = useState('');
  const [customStem, setCustomStem] = useState('');
  const [customParts, setCustomParts] = useState(['', '', '', '']);
  const [customPartMarks, setCustomPartMarks] = useState([1, 2, 3, 4]);
  const examRecordedRef = useRef<string>('');
  const workingRestoredRef = useRef(false);
  useEffect(() => {
    if (!examOpen || examSubmitted || examSecondsLeft <= 0) return;
    const t = window.setTimeout(() => setExamSecondsLeft((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [examOpen, examSubmitted, examSecondsLeft]);
  useEffect(() => {
    if (examOpen && !examSubmitted && examSecondsLeft === 0 && paper) {
      setExamSubmitted(true);
    }
  }, [examOpen, examSubmitted, examSecondsLeft, paper]);

  // --- Smart Generation Progress Screen (UX feature, sprint 27 Nov
  // --- 2026): label is 'Smart Engine', NEVER 'AI' (owner decision
  // --- still owed — the label here is the task's instruction). Every
  // --- step is a REAL client step, driven by actual callbacks —
  // --- never a fake animation: selecting (the selection memo),
  // --- building (buildQpgPaper), rendering (one callback per A4
  // --- page canvas actually drawn). */
  const [genProgress, setGenProgress] = useState<{
    phase: 'selecting' | 'building' | 'rendering';
    donePages: number;
    totalPages: number;
  } | null>(null);
  // Generation run id: a newer run supersedes an older one, so a
  // slow earlier render can never clear a newer run's progress
  // screen or overwrite its preview.
  const genRunRef = useRef(0);
  // Day 4 pacing (26 Nov 2026): each phase is shown only AFTER its
  // real work is done, then held for its minimum dwell (see
  // ../lib/genProgressPacing) before the next phase starts, and the
  // screen stays up for at least ~2s total. The awaits between the
  // setGenProgress calls are what let React actually paint each
  // phase — the Day 2 version set 'selecting' then 'building'
  // synchronously, so React batched them and 'selecting' likely
  // never painted. A phase never advances on a timer alone.

  // --- Post-generation মানবণ্টন editor (pattern 4) + 1-Click Swap
  // --- on every paper question (UX feature): which paper question is
  // --- picking a replacement right now.
  const [paperReplacingId, setPaperReplacingId] = useState<string | null>(null);
  // Paper-swap load-more (comparison fixes, 26 Nov 2026 — C).
  const [paperSwapShowAll, setPaperSwapShowAll] = useState(false);
  // Extras load-more (comparison fixes, 26 Nov 2026 — C).
  const [extrasShowAll, setExtrasShowAll] = useState(false);
  // Multi-section editor (comparison fixes, 26 Nov 2026 — G2+G3):
  // the paper is edited as a list of sections — each with its own
  // heading, type, marks per question and answer-count — instead of
  // one flat section. Paper-level fields (title / instructions /
  // time) stay above the sections. Editor fields are initialised
  // from the paper whenever a (new) paper is built; "প্রয়োগ করুন"
  // rebuilds + re-renders.
  type EditorSection = {
    id: string;
    headingBn: string;
    type: QpgSectionType;
    questionIds: string[];
    marksPerQuestion: number;
    /** '' = answer all. */
    answerCount: string;
  };
  const [editTitle, setEditTitle] = useState('');
  const [editInstructions, setEditInstructions] = useState('');
  const [editTimeMinutes, setEditTimeMinutes] = useState(30);
  const [editPaperLanguage, setEditPaperLanguage] = useState<QpgPaperLanguage>('bn');
  const [editorSections, setEditorSections] = useState<EditorSection[]>([]);
  useEffect(() => {
    if (!paper) return;
    setEditTitle(paper.setup.title);
    setEditInstructions(paper.setup.instructions);
    setEditTimeMinutes(paper.setup.timeMinutes);
    setEditPaperLanguage(paper.setup.paperLanguage === 'en' ? 'en' : 'bn');
    setEditorSections(
      qpgPaperSections(paper).map((s) => ({
        id: s.id,
        headingBn: s.headingBn,
        type: s.type,
        questionIds: [...s.questionIds],
        marksPerQuestion: s.marksPerQuestion,
        answerCount:
          s.answerCount && s.answerCount < s.questionIds.length ? String(s.answerCount) : '',
      })),
    );
    setPaperReplacingId(null);
    setPaperSwapShowAll(false);
    setExtrasShowAll(false);
  }, [paper?.id]);

  // --- Topic-wise search (pattern 5): filters only the DISPLAYED
  // --- picker list, never the selection itself.
  const [searchText, setSearchText] = useState('');
  // --- Pre-built combined papers (pattern 6): dropped sections per
  // --- bundle (section checkboxes — the structure is editable even
  // --- while generation stays gated on verified questions).
  const [droppedSections, setDroppedSections] = useState<Record<string, string[]>>({});

  // --- Typo report ----------------------------------------------------
  const [reportFor, setReportFor] = useState<QpgQuestion | null>(null);
  const [reportReason, setReportReason] = useState<QpgReportReason>('typo');
  const [reportDetails, setReportDetails] = useState('');
  const [reportMsg, setReportMsg] = useState('');

  const chapterTag = (q: QpgQuestion): string =>
    isEn
      ? (qpgChaptersFor(stream, classId, subjectId).find((c) => c.id === q.chapterId)?.nameEn ??
        q.topicNameEn ??
        q.chapterNameBn)
      : q.chapterNameBn;
  const classes = qpgClassesFor(stream);
  const subjects = qpgSubjectsFor(stream, classId);
  const chapters: QpgChapter[] = stream === 'job_admission' ? [] : qpgChaptersFor(stream, classId, subjectId);
  const classLabel = (() => { const c = classes.find((x) => x.id === classId); return c ? nm(c) : classId; })();
  const subjectLabel = (() => { const x = subjects.find((y) => y.id === subjectId); return x ? nm(x) : subjectId; })();

  // Cache-first chapter pool: filtering / re-selecting chapters reads
  // sessionStorage, never re-fetches (see ./questionPaperCache).
  const cachedPool = useMemo(
    () =>
      chapterIds
        .filter(
          (id) =>
            !isQpgLibraryChapterId(id) && !isQpgPracticeChapterId(id) && !isQpgPrimaryChapterId(id)
            && !isQpgSecondaryChapterId(id),
        )
        .flatMap((id) =>
          loadVerifiedChapterQuestions({ stream, classId, subjectId, chapterId: id }),
        ),
    [chapterIds, stream, classId, subjectId],
  );
  // Library pools (batch 1, 11 Dec 2026): question bodies are static
  // JSON chunks fetched lazily per subject when a library unit is
  // selected. Failure is shown honestly, never silently empty.
  const [libraryPool, setLibraryPool] = useState<QpgQuestion[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryError, setLibraryError] = useState('');
  const libraryChapterKey = chapterIds.filter(isQpgLibraryChapterId).join(',');
  useEffect(() => {
    if (!libraryChapterKey) {
      setLibraryPool([]);
      setLibraryError('');
      return;
    }
    let cancelled = false;
    setLibraryLoading(true);
    loadQpgLibraryQuestions(libraryChapterKey.split(','))
      .then((qs) => {
        if (cancelled) return;
        setLibraryPool(qs);
        setLibraryError('');
      })
      .catch(() => {
        if (cancelled) return;
        setLibraryPool([]);
        setLibraryError(tr({ bn: 'লাইব্রেরি প্রশ্ন লোড করা যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।', en: 'Library questions could not be loaded — check your internet connection and try again.' }));
      })
      .finally(() => {
        if (!cancelled) setLibraryLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [libraryChapterKey]);
  // Practice-bank units in the general picker (batch 2): BCS
  // subjects + admission HSC subjects, lazy chunks like library.
  const [practiceChapterPool, setPracticeChapterPool] = useState<QpgQuestion[]>([]);
  const [practiceChapterLoading, setPracticeChapterLoading] = useState(false);
  const [practiceChapterError, setPracticeChapterError] = useState('');
  const practiceChapterKey = chapterIds.filter(isQpgPracticeChapterId).join(',');
  useEffect(() => {
    if (!practiceChapterKey) {
      setPracticeChapterPool([]);
      setPracticeChapterError('');
      return;
    }
    let cancelled = false;
    setPracticeChapterLoading(true);
    loadQpgPracticeQuestions(practiceChapterKey.split(','))
      .then((qs) => {
        if (cancelled) return;
        setPracticeChapterPool(qs);
        setPracticeChapterError('');
      })
      .catch(() => {
        if (cancelled) return;
        setPracticeChapterPool([]);
        setPracticeChapterError(tr({ bn: 'অনুশীলন প্রশ্ন লোড করা যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।', en: 'Practice questions could not be loaded — check your internet connection and try again.' }));
      })
      .finally(() => {
        if (!cancelled) setPracticeChapterLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [practiceChapterKey]);
  // Primary pools (batch 3, 11 Dec 2026): Class 1–5 + Ebtedayi
  // original practice questions, lazy chunks like library.
  const [primaryPool, setPrimaryPool] = useState<QpgQuestion[]>([]);
  const [primaryLoading, setPrimaryLoading] = useState(false);
  const [primaryError, setPrimaryError] = useState('');
  const primaryChapterKey = chapterIds.filter(isQpgPrimaryChapterId).join(',');
  useEffect(() => {
    if (!primaryChapterKey) {
      setPrimaryPool([]);
      setPrimaryError('');
      return;
    }
    let cancelled = false;
    setPrimaryLoading(true);
    loadQpgPrimaryQuestions(primaryChapterKey.split(','))
      .then((qs) => {
        if (cancelled) return;
        setPrimaryPool(qs);
        setPrimaryError('');
      })
      .catch(() => {
        if (cancelled) return;
        setPrimaryPool([]);
        setPrimaryError(tr({ bn: 'প্রাথমিক অনুশীলন প্রশ্ন লোড করা যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।', en: 'Primary practice questions could not be loaded — check your internet connection and try again.' }));
      })
      .finally(() => {
        if (!cancelled) setPrimaryLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [primaryChapterKey]);
  // Secondary CQ/depth pools (batch 4, 11 Dec 2026): Classes 6–7 CQ,
  // SSC/HSC CQ depth + MCQ top-up, reviewed drafts, lazy chunks.
  const [secondaryPool, setSecondaryPool] = useState<QpgQuestion[]>([]);
  const [secondaryLoading, setSecondaryLoading] = useState(false);
  const [secondaryError, setSecondaryError] = useState('');
  const secondaryChapterKey = chapterIds.filter(isQpgSecondaryChapterId).join(',');
  useEffect(() => {
    if (!secondaryChapterKey) {
      setSecondaryPool([]);
      setSecondaryError('');
      return;
    }
    let cancelled = false;
    setSecondaryLoading(true);
    loadQpgSecondaryQuestions(secondaryChapterKey.split(','))
      .then((qs) => {
        if (cancelled) return;
        setSecondaryPool(qs);
        setSecondaryError('');
      })
      .catch(() => {
        if (cancelled) return;
        setSecondaryPool([]);
        setSecondaryError(tr({ bn: 'মাধ্যমিক অনুশীলন প্রশ্ন লোড করা যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।', en: 'Secondary practice questions could not be loaded — check your internet connection and try again.' }));
      })
      .finally(() => {
        if (!cancelled) setSecondaryLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [secondaryChapterKey]);
  const selectionPool = useMemo(
    () => [...cachedPool, ...libraryPool, ...practiceChapterPool, ...primaryPool, ...secondaryPool],
    [cachedPool, libraryPool, practiceChapterPool, primaryPool, secondaryPool],
  );
  const selection = useMemo(
    () =>
      selectQpgQuestions(
        {
          chapterIds,
          topicIds,
          exerciseIds,
          type: qType,
          difficulty: difficultyFilter,
          // Request exactly what the chapters hold: the teacher's
          // picks are the per-question checkboxes (selectedIds).
          // Requesting an arbitrary large number here would print
          // a bogus "shortfall" message.
          count: selectionPool.length,
          source: sourceFilter,
          cognitiveLevel: cognitiveFilter,
          nature: natureFilter,
        },
        selectionPool,
      ),
    [chapterIds, topicIds, exerciseIds, qType, selectionPool, sourceFilter, cognitiveFilter, natureFilter, difficultyFilter],
  );
  const availableQuestions = selection.questions;
  // Pattern 3 — one-click generation: whenever the available list
  // changes (chapter / topic / exam-kind / question-kind), select
  // ALL of them; the teacher tunes by unchecking. Manual unchecks
  // do not re-trigger this (the dep is the available-id list only).
  // A restored draft keeps its own picks on the FIRST run (intersected
  // with what is available now) — later runs select all as normal.
  const availableIdsKey = availableQuestions.map((q) => q.id).join(',');
  const draftRestoreSkipRef = useRef(restoredDraft !== null);
  // A preset/demo pick must survive the available-list change it
  // itself triggers (e.g. qKind mcq -> combined): the next
  // select-all run is skipped once, keeping the preset's picks.
  const selectionPresetSkipRef = useRef(false);
  const armSelectionPresetSkip = () => {
    selectionPresetSkipRef.current = true;
    // If the available list never changes, the flag must not leak
    // into a later chapter change and skip its select-all.
    window.setTimeout(() => {
      selectionPresetSkipRef.current = false;
    }, 1500);
  };
  useEffect(() => {
    if (selectionPresetSkipRef.current) {
      selectionPresetSkipRef.current = false;
      const availableSet = new Set(availableQuestions.map((q) => q.id));
      setSelectedIds((prev) => prev.filter((id) => availableSet.has(id)));
      return;
    }
    if (draftRestoreSkipRef.current) {
      draftRestoreSkipRef.current = false;
      const availableSet = new Set(availableQuestions.map((q) => q.id));
      setSelectedIds((prev) => prev.filter((id) => availableSet.has(id)));
      return;
    }
    setSelectedIds(availableQuestions.map((q) => q.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [availableIdsKey]);
  const applyEdits = (q: QpgQuestion): QpgQuestion => edits[q.id] ?? q;
  const selectedQuestions = availableQuestions
    .filter((q) => selectedIds.includes(q.id))
    .map(applyEdits);
  // Stable key for the selection (ids in order) — defaultSetup's
  // total marks depend on the MCQ/CQ MIX, not just the count.
  const selectedQuestionsKey = selectedQuestions.map((q) => q.id).join(',');
  // Topic-wise search (pattern 5): filters only the displayed picker
  // list — the selection itself is untouched.
  const displayedQuestions = searchText.trim()
    ? availableQuestions.filter((q) =>
        `${qpgRichEnabled(q) ? stripQpgRichText(q.questionText) : q.questionText} ${q.topicNameBn} ${q.topicNameEn}`
          .toLowerCase()
          .includes(searchText.trim().toLowerCase()),
      )
    : availableQuestions;

  const toggleIn = (list: string[], id: string) =>
    list.includes(id) ? list.filter((x) => x !== id) : [...list, id];

  const pickStream = (s: QpgStream) => {
    setStream(s);
    setPaper(null);
    setBundlePool([]);
    setPreviewUrls([]);
    setTerm('first');
    setExamKind('half-yearly');
    setQKind('mcq');
    if (s === 'general') {
      setClassId('bcs-english');
      setSubjectId('english');
      setChapterIds(['bcs-english-batch1']);
    } else if (s === 'madrasah') {
      setClassId('dakhil');
      setSubjectId('bangla');
      setChapterIds([]);
    } else if (s === 'technical') {
      setClassId('ssc-vocational');
      setSubjectId('bangla');
      setChapterIds([]);
    }
    setTopicIds([]);
    setExerciseIds([]);
    setOverrides({});
  };

  const pickClass = (id: string) => {
    setClassId(id);
    setSubjectId('');
    setChapterIds([]);
    setTopicIds([]);
    setExerciseIds([]);
    setTerm('first');
    setExamKind('half-yearly');
    setQKind('mcq');
    setPaper(null);
    setBundlePool([]);
    setPreviewUrls([]);
    setOverrides({});
  };

  const pickSubject = (id: string) => {
    setSubjectId(id);
    setChapterIds([]);
    setTopicIds([]);
    setExerciseIds([]);
    setPaper(null);
    setBundlePool([]);
    setPreviewUrls([]);
    setOverrides({});
  };

  const toggleChapter = (id: string) => {
    const next = toggleIn(chapterIds, id);
    setChapterIds(next);
    setTopicIds([]);
    setExerciseIds([]);
    setPaper(null);
    setBundlePool([]);
    setPreviewUrls([]);
  };

  // Draft autosave (comparison fixes, 26 Nov 2026 — D): persist the
  // wizard state to localStorage, debounced 300ms, on every change.
  // The paper itself is never saved — only the wizard state.
  const draftSaveTimer = useRef<number | null>(null);
  useEffect(() => {
    if (draftSaveTimer.current !== null) window.clearTimeout(draftSaveTimer.current);
    draftSaveTimer.current = window.setTimeout(() => {
      const saved = saveQpgDraft({
        version: 'v1',
        stream,
        classId,
        subjectId,
        chapterIds,
        topicIds,
        exerciseIds,
        term,
        examKind,
        qKind,
        sourceFilter,
        cognitiveFilter,
        natureFilter,
        selectedIds,
        overrides,
        templateId,
        setCode,
        seed,
        includeOmrSheet,
        savedAt: new Date().toISOString(),
      });
      if (saved) setAutoSavedAt(new Date().toLocaleTimeString(isEn ? 'en-GB' : 'bn-BD', { hour: '2-digit', minute: '2-digit' }));
    }, 300);
    return () => {
      if (draftSaveTimer.current !== null) window.clearTimeout(draftSaveTimer.current);
    };
  }, [
    stream, classId, subjectId, chapterIds, topicIds, exerciseIds, term, examKind, qKind,
    sourceFilter, cognitiveFilter, natureFilter, selectedIds, overrides, templateId,
    setCode, seed, includeOmrSheet,
  ]);

  const toggleQuestion = (id: string) => {
    const next = toggleIn(selectedIds, id);
    setSelectedIds(next);
  };

  /** Defaults for the paper-setup form, from the current selections. */
  const defaultSetup = useMemo((): QpgPaperSetup => {
    if (stream === 'job_admission' && jobMode === 'practice' && practicePool) {
      const n = Math.max(1, Math.min(practiceCount, practiceQuestions.length || practiceCount));
      return defaultPaperSetup({
        title: isEn
          ? `${practicePool.trackNameEn} Practice Model Test — ${practicePool.subjectNameEn}`
          : `${practicePool.trackNameBn} অনুশীলন মডেল টেস্ট — ${practicePool.subjectNameBn}`,
        subject: isEn ? practicePool.subjectNameEn : practicePool.subjectNameBn,
        classLabel: isEn ? practicePool.trackNameEn : practicePool.trackNameBn,
        questionCount: n,
        marksPerQuestion: 1,
        timeMinutes: Math.max(10, n),
        sectionHeading: tr({ bn: 'ক-বিভাগ: বহুনির্বাচনি প্রশ্ন (MCQ)', en: 'Section A: Multiple Choice Questions (MCQ)' }),
        setCode,
        seed,
      });
    }
    if (stream === 'job_admission') {
      const n = Math.min(jobCount, jobAvailable.length);
      return defaultPaperSetup({
        title: isEn
          ? `Model Test — ${jobExam.nameEn} (${jobSubject.nameEn})`
          : `মডেল টেস্ট — ${jobExam.nameBn} (${jobSubject.nameBn})`,
        subject: nm(jobSubject),
        classLabel: nm(jobExam),
        questionCount: Math.max(n, 1),
        marksPerQuestion: jobExam.marksPerQuestion,
        timeMinutes: Math.max(10, Math.round((jobExam.timeMinutes * Math.max(n, 1)) / jobExam.questionCount)),
        sectionHeading: tr({ bn: 'ক-বিভাগ: বহুনির্বাচনি প্রশ্ন (MCQ)', en: 'Section A: Multiple Choice Questions (MCQ)' }),
        setCode,
        seed,
      });
    }
    // Level-aware title (pattern 3): the exam kind / term chosen
    // in step 5 names the paper; the section heading follows the
    // question kind (CQ / combined / MCQ).
    const termObj = QPG_PRIMARY_TERMS.find((t) => t.id === term);
    const termName = termObj ? nm(termObj) : tr({ bn: 'প্রথম প্রান্তিক', en: 'First Term' });
    const examKindObj = QPG_SECONDARY_EXAM_KINDS.find((t) => t.id === examKind);
    const examKindName = examKindObj
      ? nm(examKindObj)
      : tr({ bn: 'অর্ধবার্ষিক পরীক্ষা', en: 'Half-Yearly Exam' });
    const examTitle =
      level === 'primary'
        ? isEn
          ? `${termName} Assessment — ${subjectLabel} (${classLabel})`
          : `${termName} মূল্যায়ন — ${subjectLabel} (${classLabel})`
        : level === 'secondary'
          ? `${examKindName} — ${subjectLabel} (${classLabel})`
          : isEn
            ? `Question Paper — ${subjectLabel} (${classLabel})`
            : `প্রশ্নপত্র — ${subjectLabel} (${classLabel})`;
    const sectionHeading =
      qType === 'cq'
        ? tr({ bn: 'খ-বিভাগ: সৃজনশীল প্রশ্ন (CQ)', en: 'Section B: Creative Questions (CQ)' })
        : qType === 'all'
          ? tr({ bn: 'ক-বিভাগ: বহুনির্বাচনি ও সৃজনশীল প্রশ্ন', en: 'Section A: Multiple Choice and Creative Questions' })
          : tr({ bn: 'ক-বিভাগ: বহুনির্বাচনি প্রশ্ন (MCQ)', en: 'Section A: Multiple Choice Questions (MCQ)' });
    // Total marks + time follow the actual question mix (MCQ × 1 +
    // CQ × 10 marks; MCQ ≈ 1 min, CQ ≈ 20 min each). For MCQ-only
    // papers this is exactly the old values (N marks, N minutes).
    const totalMarks = qpgQuestionsTotalMarks(selectedQuestions);
    const timeMinutes = Math.max(30, qpgQuestionsTimeMinutes(selectedQuestions));
    return defaultPaperSetup({
      title: examTitle,
      subject: subjectLabel,
      classLabel,
      questionCount: Math.max(selectedQuestions.length, 1),
      marksPerQuestion: 1,
      timeMinutes,
      sectionHeading,
      totalMarks,
      setCode,
      seed,
    });
  }, [stream, jobMode, practicePool, practiceCount, practiceQuestions.length, jobExam, jobSubject, jobCount, jobAvailable.length, subjectLabel, classLabel, selectedQuestionsKey, setCode, seed, level, term, examKind, qType, isEn]);

  // English UI defaults the printed paper language to English too
  // (the teacher can still switch it back to Bangla in the setup).
  const setup: QpgPaperSetup = {
    ...defaultSetup,
    ...(isEn && overrides.paperLanguage === undefined
      ? { paperLanguage: 'en' as QpgPaperLanguage }
      : {}),
    ...overrides,
  };
  const layout = qpgLayoutOf(setup);
  const setLayout = (patch: Partial<QpgLayoutOptions>) =>
    setOverride('layout', { ...layout, ...patch });

  /** Standard Checker (A-Z parity): every section must have enough
   *  verified questions for a balanced paper, and the declared full
   *  marks must match questions × marks-per-question. Chapter papers
   *  check one section per question kind (MCQ 1 mark, CQ 10 marks)
   *  so the marks check is exact for CQ / Combined papers. */
  const standardCheck = useMemo(() => {
    if (stream === 'job_admission' && jobMode === 'practice') {
      return checkQpgPaperStandard({
        sections: [
          {
            headingBn: setup.sectionHeading,
            requested: Math.min(practiceCount, practiceQuestions.length),
            available: practiceQuestions.length,
            marksPerQuestion: 1,
          },
        ],
        declaredMarks: setup.totalMarks,
        verified: false,
      });
    }
    if (stream === 'job_admission') {
      return checkQpgPaperStandard({
        sections: [
          {
            headingBn: setup.sectionHeading,
            requested: Math.min(jobCount, jobAvailable.length),
            available: jobAvailable.length,
            marksPerQuestion: jobExam.marksPerQuestion,
          },
        ],
        declaredMarks: setup.totalMarks,
        verified: true,
      });
    }
    const sections = qpgSectionsForQuestions(selectedQuestions).map((s) => ({
      headingBn: s.headingBn,
      requested: s.questionIds.length,
      available: selection.questions.filter((q) => q.type === s.type).length,
      marksPerQuestion: s.marksPerQuestion,
    }));
    return checkQpgPaperStandard({ sections, declaredMarks: setup.totalMarks, verified: false });
  }, [
    stream,
    jobMode,
    practiceCount,
    practiceQuestions.length,
    jobExam.marksPerQuestion,
    jobCount,
    jobAvailable.length,
    selectedQuestionsKey,
    selection,
    setup.sectionHeading,
    setup.totalMarks,
  ]);

  /** Apply a named paper template (A-Z parity): pre-fills the title,
   *  instructions and section heading; everything stays editable. */
  const applyTemplate = (id: string) => {
    setTemplateId(id);
    if (!id) return;
    const applied = applyQpgTemplate(setup, id);
    // English UI: template paper text in English too (lib templates
    // carry Bangla title/instructions only; names have nameEn).
    const tpl = QPG_PAPER_TEMPLATES.find((x) => x.id === id);
    const enTitle = tpl ? `${tpl.nameEn} — ${setup.subject} (${setup.classLabel})` : applied.title;
    const enInstructions =
      id === 'model-test'
        ? 'Answer under exam conditions, keeping time. Check with the Answer Key at the end.'
        : id === 'class-test' || id === 'weekly'
          ? 'Answer all questions.'
          : 'Answer all questions. Write your answers keeping the time and full marks in mind.';
    setOverrides((prev) => ({
      ...prev,
      title: isEn ? enTitle : applied.title,
      instructions: isEn ? enInstructions : applied.instructions,
      sectionHeading: isEn
        ? 'Section A: Multiple Choice Questions (MCQ)'
        : applied.sectionHeading,
    }));
  };

  /** Full-paper preview (owner 25 Nov 19:03 — "question lukai
   *  rakte hobe na sob dekaw"): every question is rendered, one image
   *  per A4 page, paginated between questions — never mid-question.
   *  Copy-protection (wrapper) stays; only the hiding is gone.
   *  The Smart Engine progress screen is driven by the REAL page
   *  callbacks (onPageRendered): done/total are actual canvases. */
  const renderPreview = async (built: QpgPaper, startedAt: number, runId: number) => {
    const isCurrent = () => genRunRef.current === runId;
    setPreviewBusy(true);
    setPreviewError('');
    const renderStartedAt = Date.now();
    setGenProgress({ phase: 'rendering', donePages: 0, totalPages: 0 });
    try {
      const canvases = await renderPaperCanvases(built, {
        watermarked: true,
        userLabel,
        showPageNumbers: built.setup.pageNumbers ?? false,
        onPageRendered: (done, total) => {
          if (isCurrent()) {
            setGenProgress({ phase: 'rendering', donePages: done, totalPages: total });
          }
        },
      });
      // OMR attach (Day 4): when the toggle is on, the bubble sheet
      // pages follow the paper pages in the SAME preview (watermarked,
      // like the free PDF) — before this the toggle only affected
      // downloads, so the preview showed no sheet at all.
      if (includeOmrSheet) {
        canvases.push(...(await renderOmrSheetCanvases(built, { watermarked: true, userLabel })));
      }
      if (!isCurrent()) return;
      setPreviewUrls(canvases.map((c) => c.toDataURL('image/png')));
      // Close gate: the rendering phase keeps its dwell AND the
      // screen stays up for at least ~2s total — only then clear.
      await waitGenProgressClose(renderStartedAt, startedAt);
      if (isCurrent()) setGenProgress(null);
    } catch (err) {
      if (!isCurrent()) return;
      setPreviewError(isEn ? `Preview could not be created: ${err instanceof Error ? err.message : 'unknown error'}` : `প্রিভিউ তৈরি করা যায়নি: ${err instanceof Error ? err.message : 'অজানা ত্রুটি'}`);
      await waitGenProgressClose(renderStartedAt, startedAt);
      if (isCurrent()) setGenProgress(null);
    } finally {
      if (isCurrent()) setPreviewBusy(false);
    }
  };

  // OMR attach (Day 4): flipping the toggle after a paper exists
  // re-renders the preview so the bubble sheet appears / disappears
  // without forcing a full regenerate.
  useEffect(() => {
    if (!paper) return;
    const runId = ++genRunRef.current;
    void renderPreview(paper, Date.now(), runId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includeOmrSheet]);

  const generateChapterPaper = async () => {
    if (selectedQuestions.length === 0 && customQuestions.length === 0) return;
    setBundlePool([]);
    const runId = ++genRunRef.current;
    const startedAt = Date.now();
    const isCurrent = () => genRunRef.current === runId;
    let phaseStartedAt = startedAt;
    setGenProgress({ phase: 'selecting', donePages: 0, totalPages: 0 });
    // Real selecting work: order the verified selection for this set.
    // Teacher custom questions (tab ৩) join this paper only.
    const withCustom = [
      ...selectedQuestions,
      ...customQuestions.filter((c) => !selectedQuestions.some((q) => q.id === c.id)),
    ];
    const ordered = questionsForSet(withCustom, seed, setCode);
    await waitGenProgressPhase(phaseStartedAt);
    if (!isCurrent()) return;
    phaseStartedAt = Date.now();
    setGenProgress({ phase: 'building', donePages: 0, totalPages: 0 });
    // Real building work: build the paper from the ordered questions.
    // CQ / Combined papers get explicit sections (MCQ 1 mark, CQ 10
    // marks each); MCQ-only papers keep the single-section shape.
    // A sectioned paper's flat list runs MCQ-first, CQ-second (each
    // kind keeps its shuffled set order), so question numbers run
    // 1..N in render order.
    const hasCq = ordered.some((q) => q.type === 'cq');
    // Group by type in section order (MCQ-like, CQ, short,
    // written), keeping the set shuffle inside each type. EVERY
    // type is kept — short/written/custom questions must not
    // vanish just because a CQ is present.
    const typeOrder = ['mcq', 'multi-completion', 'situation-set', 'picture-based', 'cq', 'short', 'written'] as const;
    const paperQuestions = typeOrder.flatMap((t) => ordered.filter((q) => q.type === t));
    // Structure controls (slice 2): per-type marks + answer X of Y
    // ride on the MCQ/CQ sections only; other sections keep their
    // own marks. Total recomputes from answered counts.
    const structureActive = structure.mcqCount + structure.cqCount > 0;
    const sections = qpgSectionsForQuestions(paperQuestions).map((sec) => {
      if (!structureActive) return sec;
      if (sec.type === 'cq') {
        return {
          ...sec,
          marksPerQuestion: Math.max(1, structure.cqMarks),
          answerCount:
            structure.cqAnswerCount > 0 && structure.cqAnswerCount < sec.questionIds.length
              ? structure.cqAnswerCount
              : undefined,
        };
      }
      if (sec.type === 'mcq') {
        return {
          ...sec,
          marksPerQuestion: Math.max(1, structure.mcqMarks),
          answerCount:
            structure.mcqAnswerCount > 0 && structure.mcqAnswerCount < sec.questionIds.length
              ? structure.mcqAnswerCount
              : undefined,
        };
      }
      return sec;
    });
    const multiType = new Set(paperQuestions.map((q) => q.type)).size > 1;
    // Total marks/time follow the ACTUAL paper (custom questions
    // included) unless the teacher typed an override.
    const exactTotal = qpgMultiSectionTotalMarks(sections);
    const built = buildQpgPaper({
      setup: {
        ...setup,
        totalMarks:
          overrides.totalMarks !== undefined && !structureActive ? setup.totalMarks : exactTotal,
        timeMinutes:
          overrides.timeMinutes !== undefined
            ? setup.timeMinutes
            : Math.max(setup.timeMinutes, qpgQuestionsTimeMinutes(paperQuestions)),
        answerCount: structureActive ? sections[0]?.answerCount : setup.answerCount,
      },
      questions: paperQuestions,
      sections: hasCq || structureActive || multiType ? sections : undefined,
      isCustomVariant: false,
      kind: 'chapter-paper',
      patternLabelBn: 'অধ্যায়ভিত্তিক প্রশ্নপত্র — অনুশীলন প্রশ্ন',
      patternLabelEn: 'Chapter-based paper — practice questions',
    });
    setPaper(built);
    rememberPaperKey(built);
    await waitGenProgressPhase(phaseStartedAt);
    if (!isCurrent()) return;
    await renderPreview(built, startedAt, runId);
  };

  const generateModelSection = async () => {
    const n = Math.min(jobCount, jobAvailable.length);
    if (n <= 0) return;
    const runId = ++genRunRef.current;
    const startedAt = Date.now();
    const isCurrent = () => genRunRef.current === runId;
    let phaseStartedAt = startedAt;
    setGenProgress({ phase: 'selecting', donePages: 0, totalPages: 0 });
    // Real selecting work: order the verified Job questions for this set.
    const ordered = questionsForSet(jobAvailable.slice(0, n), seed, setCode);
    await waitGenProgressPhase(phaseStartedAt);
    if (!isCurrent()) return;
    phaseStartedAt = Date.now();
    setGenProgress({ phase: 'building', donePages: 0, totalPages: 0 });
    // Real building work: build the section paper.
    const built = buildQpgPaper({
      setup,
      questions: ordered,
      // A section paper is NOT the full verified pattern — label it so.
      isCustomVariant: true,
      kind: 'model-test-section',
      patternLabelBn: `আংশিক মডেল টেস্ট — ${jobExam.nameBn} (${jobExam.questionCount} প্রশ্নের পূর্ণাঙ্গ প্যাটার্ন নয়)`,
      patternLabelEn: `Partial model test — ${jobExam.nameEn} (not the full ${jobExam.questionCount}-question pattern)`,
    });
    setPaper(built);
    rememberPaperKey(built);
    await waitGenProgressPhase(phaseStartedAt);
    if (!isCurrent()) return;
    await renderPreview(built, startedAt, runId);
  };

  /** Practice-pool paper (batch 2): MCQ section from one exam-track
   *  practice pool. Labelled practice — never a verified pattern. */
  const generatePracticeSection = async () => {
    const n = Math.min(practiceCount, practiceQuestions.length);
    if (n <= 0 || !practicePool) return;
    const runId = ++genRunRef.current;
    const startedAt = Date.now();
    const isCurrent = () => genRunRef.current === runId;
    let phaseStartedAt = startedAt;
    setGenProgress({ phase: 'selecting', donePages: 0, totalPages: 0 });
    const ordered = questionsForSet(practiceQuestions.slice(0, n), seed, setCode);
    await waitGenProgressPhase(phaseStartedAt);
    if (!isCurrent()) return;
    phaseStartedAt = Date.now();
    setGenProgress({ phase: 'building', donePages: 0, totalPages: 0 });
    const built = buildQpgPaper({
      setup,
      questions: ordered,
      isCustomVariant: true,
      kind: 'model-test-section',
      patternLabelBn: `অনুশীলন পুল — ${practicePool.trackNameBn} (${practicePool.subjectNameBn}); যাচাইকৃত পরীক্ষার প্যাটার্ন নয়`,
      patternLabelEn: `Practice pool — ${practicePool.trackNameEn} (${practicePool.subjectNameEn}); not a verified exam pattern`,
    });
    setPaper(built);
    rememberPaperKey(built);
    await waitGenProgressPhase(phaseStartedAt);
    if (!isCurrent()) return;
    await renderPreview(built, startedAt, runId);
  };

  /** Bundle → paper (2 Dec 2026): build a Class-8 scholarship bundle
   *  into a paper the same way the normal flow does — sections from
   *  the bundle, questions of each section's own type, preview with
   *  marks editor, download modal, free watermarked PDF. Empty
   *  sections print with their honest "not yet prepared" note (the
   *  established pattern). The questions stay in chapter order — a
   *  scholarship paper is not shuffled, and the section question ids
   *  must match the flat list order the marks editor expects.
   *  Total marks are the ACTUAL marks (questions × marks), never the
   *  100-mark bundle target — a partial bundle is labelled
   *  "কাস্টম ভ্যারিয়েন্ট" (isCustomVariant) until its sections fill
   *  to their marks. */
  const generateBundlePaper = async (bundle: QpgCombinedPaper) => {
    const dropped = droppedSections[bundle.id] ?? [];
    const { sections, questions } = qpgCombinedPaperQuestions(bundle, dropped);
    if (questions.length === 0) return;
    const runId = ++genRunRef.current;
    const startedAt = Date.now();
    const isCurrent = () => genRunRef.current === runId;
    let phaseStartedAt = startedAt;
    setGenProgress({ phase: 'selecting', donePages: 0, totalPages: 0 });
    await waitGenProgressPhase(phaseStartedAt);
    if (!isCurrent()) return;
    phaseStartedAt = Date.now();
    setGenProgress({ phase: 'building', donePages: 0, totalPages: 0 });
    const built = buildQpgPaper({
      setup: defaultPaperSetup({
        title: isEn
          ? `${bundle.nameEn} — Scholarship Exam Question Paper`
          : `${bundle.nameBn} — বৃত্তি পরীক্ষার প্রশ্নপত্র`,
        subject: nm(bundle),
        classLabel: tr({ bn: '৮ম শ্রেণি', en: 'Class 8' }),
        questionCount: Math.max(questions.length, 1),
        marksPerQuestion: 1,
        timeMinutes: bundle.timeMinutes,
        sectionHeading: sections[0]?.headingBn ?? tr({ bn: 'ক-বিভাগ', en: 'Section A' }),
        totalMarks: qpgMultiSectionTotalMarks(sections),
        setCode,
        seed,
      }),
      questions,
      sections,
      isCustomVariant: !qpgCombinedPaperReady(bundle, dropped),
      kind: 'bundle-paper',
      patternLabelBn: 'বৃত্তি পরীক্ষার সমন্বিত প্রশ্নপত্র — অনুশীলন প্রশ্ন',
      patternLabelEn: 'Scholarship combined paper — practice questions',
    });
    setBundlePool(questions);
    setPaper(built);
    rememberPaperKey(built);
    await waitGenProgressPhase(phaseStartedAt);
    if (!isCurrent()) return;
    await renderPreview(built, startedAt, runId);
  };

  /** Post-generation rebuild (pattern 4): same paper, new questions
   *  and/or setup — re-renders the preview with real progress.
   *  No 'selecting' phase here (the questions are already chosen);
   *  the ~2s total is still guaranteed by the building dwell plus
   *  the close gate in renderPreview. */
  const rebuildPaper = async (
    nextQuestions: QpgQuestion[],
    nextSetup: QpgPaperSetup,
    nextSections?: QpgPaperSection[],
  ) => {
    if (!paper) return;
    const runId = ++genRunRef.current;
    const startedAt = Date.now();
    const isCurrent = () => genRunRef.current === runId;
    const phaseStartedAt = startedAt;
    setGenProgress({ phase: 'building', donePages: 0, totalPages: 0 });
    const built = buildQpgPaper({
      setup: nextSetup,
      questions: nextQuestions,
      sections: nextSections,
      isCustomVariant: paper.isCustomVariant,
      kind: paper.kind,
      patternLabelBn: paper.patternLabelBn,
      patternLabelEn: paper.patternLabelEn,
    });
    setPaper(built);
    rememberPaperKey(built);
    await waitGenProgressPhase(phaseStartedAt);
    if (!isCurrent()) return;
    await renderPreview(built, startedAt, runId);
  };

  /** The verified pool the current paper draws extras from — the
   *  academic chapter pool, or the Job subject pool for Track 3. */
  const paperPool = [
    ...(stream === 'job_admission'
      ? [...jobAvailable, ...practiceQuestions]
      : bundlePool.length > 0
        ? bundlePool
        : availableQuestions),
    ...customQuestions,
  ];

  /** Whether the current chapter selection is ONLY the owner-verified
   *  BCS English batch (29 Nov 2026): chapter-picker / question-picker
   *  labels read "যাচাইকৃত" only then; any Academic chapter in the
   *  selection makes the whole pool practice ("অনুশীলন"). */
  const bcsOnlySelection =
    chapterIds.length > 0 &&
    chapterIds.every((id) => id === QPG_VERIFIED_CHAPTER_ID);

  /** All questions the editor can reference (pool + paper), by id —
   *  used to resolve a section's question ids in order. */
  const paperQuestionById = useMemo(() => {
    const m = new Map<string, QpgQuestion>();
    for (const q of paperPool) m.set(q.id, q);
    for (const q of paper?.questions ?? []) m.set(q.id, q);
    return m;
  }, [paperPool, paper]);

  /** Apply the মানবণ্টন editor fields to the paper: per-section
   *  heading / type / marks / answer-count, and the paper-level
   *  title / instructions / time. The questions are the sections'
   *  question ids in order; total marks are recomputed from the
   *  sections (count × marks per question). A section with 0
   *  questions stays in the paper (its heading + honest note print)
   *  — it is a planned section, not a silent gap. */
  const applyPaperEdits = () => {
    if (!paper) return;
    const byId = new Map<string, QpgQuestion>();
    for (const q of paperPool) byId.set(q.id, q);
    for (const q of paper.questions) byId.set(q.id, q);
    const nextSections: QpgPaperSection[] = editorSections.map((sec) => {
      const answerRaw =
        sec.answerCount.trim() === ''
          ? undefined
          : Math.max(1, Math.min(sec.questionIds.length, Number(sec.answerCount) || sec.questionIds.length));
      return {
        id: sec.id,
        headingBn: sec.headingBn.trim() || qpgDefaultSectionHeading(sec.type, 0),
        type: sec.type,
        questionIds: sec.questionIds.filter((id) => byId.has(id)),
        marksPerQuestion: Math.max(1, sec.marksPerQuestion || 1),
        answerCount: answerRaw,
      };
    });
    const nextQuestions: QpgQuestion[] = [];
    for (const sec of nextSections) {
      for (const id of sec.questionIds) {
        const q = byId.get(id);
        if (q) nextQuestions.push(applyEdits(q));
      }
    }
    const first = nextSections[0];
    rebuildPaper(
      nextQuestions,
      {
        ...paper.setup,
        title: editTitle,
        sectionHeading: first?.headingBn ?? paper.setup.sectionHeading,
        instructions: editInstructions,
        timeMinutes: Math.max(5, editTimeMinutes || 5),
        paperLanguage: editPaperLanguage,
        totalMarks: qpgMultiSectionTotalMarks(nextSections),
        answerCount: first?.answerCount,
      },
      nextSections,
    );
  };

  const addCustomQuestion = () => {
    if (customKind !== 'mcq' && customKind !== 'cq') {
      const q = buildTeacherCustomQuestion({
        kind: customKind,
        text: customText,
        explanation: customExplanation,
        trueFalseAnswer: customTfAnswer,
        matchingPairs: customMatchingPairs,
        chapterId: chapterIds[0],
        id: `teacher-custom-${customKind}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      });
      if (!q) {
        setCustomError(
          customKind === 'matching'
            ? tr({ bn: 'অন্তত ২টি জোড়া লিখুন — প্রতি লাইনে: বাম পাশ | ডান পাশ।', en: 'Write at least 2 pairs — one per line: left side | right side.' })
            : tr({ bn: 'প্রশ্নটি লিখুন।', en: 'Write the question.' }),
        );
        return;
      }
      setCustomQuestions((prev) => [...prev, q]);
      const secId = customSectionId || editorSections[0]?.id;
      if (paper && secId) {
        setEditorSections((prev) =>
          prev.map((sec) => (sec.id === secId ? { ...sec, questionIds: [...sec.questionIds, q.id] } : sec)),
        );
      }
      setCustomText('');
      setCustomExplanation('');
      setCustomMatchingPairs('');
      setCustomError('');
      setStructureMsg(tr({ bn: 'নিজের প্রশ্ন যোগ হয়েছে — পেপার তৈরি/প্রয়োগ করলে আসবে।', en: 'Your question has been added — it will appear when you create/apply the paper.' }));
      return;
    }
    if (customKind === 'cq') {
      const stem = customStem.trim();
      const parts = customParts.map((x) => x.trim());
      if (!stem || parts.some((x) => !x)) {
        setCustomError(tr({ bn: 'উদ্দীপক ও ক/খ/গ/ঘ — চারটি অংশই লিখুন।', en: 'Write the stimulus and all four parts.' }));
        return;
      }
      // CQ part labels are paper content (QpgCqPart label type is the
      // Bangla letters) — they stay ক/খ/গ/ঘ in both UI languages.
      const labels = ['ক', 'খ', 'গ', 'ঘ'] as const;
      const cq: QpgQuestion = {
        id: `teacher-custom-cq-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
        chapterId: chapterIds[0] ?? 'teacher-custom',
        chapterNameBn: tr({ bn: 'শিক্ষকের নিজের প্রশ্ন', en: "Teacher's own question" }),
        topicId: 'teacher-custom',
        topicNameBn: tr({ bn: 'নিজের প্রশ্ন', en: 'Own question' }),
        topicNameEn: 'Teacher question',
        type: 'cq',
        difficulty: 'unspecified',
        verified: true,
        source: 'teacher-custom',
        cognitiveLevel: 'unspecified',
        nature: 'unspecified',
        edited: true,
        questionText: stem,
        stimulus: stem,
        parts: parts.map((question, i) => ({
          label: labels[i],
          marks: Math.max(1, customPartMarks[i] || 1),
          question,
          answerOutline: '',
        })),
        explanation: customExplanation.trim(),
        sourceNote: 'Teacher-added question for this paper only.',
        marks: customPartMarks.reduce((sum, m) => sum + Math.max(1, m || 1), 0),
      };
      setCustomQuestions((prev) => [...prev, cq]);
      const secId = customSectionId || editorSections.find((sec) => sec.type === 'cq')?.id || editorSections[0]?.id;
      if (paper && secId) {
        setEditorSections((prev) =>
          prev.map((sec) => (sec.id === secId ? { ...sec, questionIds: [...sec.questionIds, cq.id] } : sec)),
        );
      }
      setCustomStem('');
      setCustomParts(['', '', '', '']);
      setCustomExplanation('');
      setCustomError('');
      setStructureMsg(tr({ bn: 'নিজের সৃজনশীল প্রশ্ন যোগ হয়েছে — পেপার তৈরি/প্রয়োগ করলে আসবে।', en: 'Your creative question has been added — it will appear when you create/apply the paper.' }));
      return;
    }
    const text = customText.trim();
    const options = customOptions.map((o) => o.trim());
    if (!text || options.some((o) => !o)) {
      setCustomError(tr({ bn: 'প্রশ্ন ও চারটি অপশনই লিখুন।', en: 'Write the question and all four options.' }));
      return;
    }
    if (new Set(options.map((o) => o.toLowerCase())).size !== options.length) {
      setCustomError(tr({ bn: 'একই অপশন দুইবার লেখা হয়েছে — চারটি আলাদা অপশন লিখুন।', en: 'The same option is written twice — write four different options.' }));
      return;
    }
    const sectionId = customSectionId || editorSections[0]?.id;
    const q: QpgQuestion = {
      id: `teacher-custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      chapterId: chapterIds[0] ?? 'teacher-custom',
      chapterNameBn: tr({ bn: 'শিক্ষকের নিজের প্রশ্ন', en: "Teacher's own question" }),
      topicId: 'teacher-custom',
      topicNameBn: tr({ bn: 'নিজের প্রশ্ন', en: 'Own question' }),
      topicNameEn: 'Teacher question',
      type: 'mcq',
      difficulty: 'unspecified',
      verified: true,
      source: 'teacher-custom',
      cognitiveLevel: 'unspecified',
      nature: 'unspecified',
      edited: true,
      questionText: text,
      options: options.map((o, i) => ({
        letter: (['A', 'B', 'C', 'D'] as const)[i],
        text: o,
      })),
      correctLetter: customCorrect,
      explanation: customExplanation.trim(),
      sourceNote: 'Teacher-added question for this paper only.',
      marks: 1,
    };
    setCustomQuestions((prev) => [...prev, q]);
    if (paper && sectionId) {
      setEditorSections((prev) =>
        prev.map((sec) =>
          sec.id === sectionId ? { ...sec, questionIds: [...sec.questionIds, q.id] } : sec,
        ),
      );
    }
    setStructureMsg(tr({ bn: 'নিজের প্রশ্ন যোগ হয়েছে — পেপার তৈরি/প্রয়োগ করলে আসবে।', en: 'Your question has been added — it will appear when you create/apply the paper.' }));
    setCustomText('');
    setCustomOptions(['', '', '', '']);
    setCustomExplanation('');
    setCustomError('');
  };

  /** Extras of one section type — verified questions of that type
   *  from the same chapters, not in the paper yet. Only MCQ has any
   *  today; other types honestly show 0. */
  const extrasForSectionType = (type: QpgSectionType): QpgQuestion[] => {
    const questionType = QPG_SECTION_TYPES.find((t) => t.id === type)?.questionType ?? 'mcq';
    const inPaper = new Set(paper?.questions.map((q) => q.id) ?? []);
    // Fill/matching sections draw ONLY the teacher's own questions of
    // that kind (batch 4) — bank short questions must not print
    // under a শূন্যস্থান/মিলকরণ heading. যুক্তবর্ণ/শব্দার্থ have no
    // pool or custom kind yet, so they honestly offer none.
    if (type === 'fill-in-blanks' || type === 'matching') {
      const marker = type === 'matching' ? '-matching-' : '-fill-';
      return paperPool.filter(
        (q) => q.source === 'teacher-custom' && q.id.includes(marker) && !inPaper.has(q.id),
      );
    }
    if (type === 'juktoborno' || type === 'shobdartho') return [];
    return paperPool.filter((q) => q.type === questionType && !inPaper.has(q.id));
  };

  /** Update one editor section (heading / type / marks / answer-count). */
  const updateEditorSection = (id: string, patch: Partial<EditorSection>) => {
    setEditorSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  /** Add a new empty section (default MCQ — the only type with
   *  verified questions today; other types start empty and honest). */
  const addEditorSection = () => {
    setEditorSections((prev) => {
      const type: QpgSectionType = 'mcq';
      return [
        ...prev,
        {
          id: `section-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
          headingBn: qpgDefaultSectionHeading(type, prev.length),
          type,
          questionIds: [],
          marksPerQuestion: 1,
          answerCount: '',
        },
      ];
    });
  };

  /** Remove a section (its questions leave the paper). At least one
   *  section always remains. */
  const removeEditorSection = (id: string) => {
    setEditorSections((prev) => (prev.length <= 1 ? prev : prev.filter((s) => s.id !== id)));
  };

  /** Remember the last generated paper's Answer Key (session only) so
   *  the OMR evaluator page can load it. */
  const rememberPaperKey = (built: QpgPaper) => {
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem(
          'eduvelto-qpg-last-key',
          JSON.stringify({ title: built.setup.title, answerKey: built.answerKey }),
        );
      }
    } catch {
      // Session storage unavailable — OMR key load just won't find it.
    }
  };

  // --- Workspace actions (slice 2) -----------------------------------
  const examQuestions = practiceMode
    ? mistakes.map((m) => m.question)
    : (paper?.questions ?? []);

  /** Apply a structure/preset to the current chapter pool: select the
   *  first N MCQ + M CQ, set marks/time/title overrides, report any
   *  shortfall honestly (never invent questions to fill a preset). */
  const applyStructure = (next: QpgStructure, titleBn?: string) => {
    // Pool = the chapter pool with the teacher's topic/source/
    // difficulty filters applied (type open, so MCQ + CQ both
    // count), drawn at random with the paper seed — reproducible
    // for the same seed, different when the seed changes.
    const pool =
      stream === 'job_admission'
        ? jobMode === 'practice'
          ? practiceQuestions
          : jobAvailable
        : selectQpgQuestions(
            {
              chapterIds,
              topicIds,
              exerciseIds,
              type: 'all',
              difficulty: difficultyFilter,
              count: selectionPool.length,
              source: sourceFilter,
              cognitiveLevel: cognitiveFilter,
              nature: natureFilter,
            },
            selectionPool,
          ).questions;
    const sel = qpgSelectForStructure(pool, next, { seed });
    armSelectionPresetSkip();
    setStructure(next);
    if (next.cqCount > 0 && level !== 'primary') setQKind('combined');
    setSelectedIds(sel.selectedIds);
    setPaper(null);
    setPreviewUrls([]);
    setOverrides((prev) => ({
      ...prev,
      ...(titleBn ? { title: titleBn } : {}),
      totalMarks: qpgStructureTotalMarks({
        ...next,
        mcqCount: sel.mcqTaken,
        cqCount: sel.cqTaken,
        mcqAnswerCount: Math.min(next.mcqAnswerCount, sel.mcqTaken),
        cqAnswerCount: Math.min(next.cqAnswerCount, sel.cqTaken),
      }),
      ...(next.timeMinutes > 0 ? { timeMinutes: next.timeMinutes } : {}),
    }));
    const short: string[] = [];
    if (sel.mcqShortfall > 0) short.push(isEn ? `${sel.mcqShortfall} more MCQ were needed — this chapter has ${sel.mcqTaken}` : `MCQ আরও ${sel.mcqShortfall}টি দরকার ছিল — এই অধ্যায়ে আছে ${sel.mcqTaken}টি`);
    if (sel.cqShortfall > 0) short.push(isEn ? `${sel.cqShortfall} more creative questions were needed — this chapter has ${sel.cqTaken}` : `সৃজনশীল আরও ${sel.cqShortfall}টি দরকার ছিল — এই অধ্যায়ে আছে ${sel.cqTaken}টি`);
    setStructureMsg(
      short.length > 0
        ? isEn
          ? `Selected: ${sel.mcqTaken} MCQ, ${sel.cqTaken} creative. ${short.join('. ')}. Choosing more chapters may fill the gap — questions are never invented to fill a shortfall.`
          : `নির্বাচিত: MCQ ${sel.mcqTaken}টি, সৃজনশীল ${sel.cqTaken}টি। ${short.join('। ')}। আরও অধ্যায় বেছে নিলে পূরণ হতে পারে — প্রশ্ন বানিয়ে ঘাটতি পূরণ করা হয় না।`
        : isEn
          ? `Structure applied: ${sel.mcqTaken} MCQ × ${next.mcqMarks} + ${sel.cqTaken} creative × ${next.cqMarks}${next.cqAnswerCount > 0 && next.cqAnswerCount < sel.cqTaken ? ` (answer ${next.cqAnswerCount})` : ''} = full marks ${qpgStructureTotalMarks(next)}. Now press “Create question paper”.`
          : `কাঠামো বসানো হয়েছে: MCQ ${sel.mcqTaken}টি × ${next.mcqMarks} + সৃজনশীল ${sel.cqTaken}টি × ${next.cqMarks}${next.cqAnswerCount > 0 && next.cqAnswerCount < sel.cqTaken ? ` (উত্তর দিতে হবে ${next.cqAnswerCount}টি)` : ''} = পূর্ণমান ${qpgStructureTotalMarks(next)}। এবার “প্রশ্নপত্র তৈরি করুন” চাপুন।`,
    );
  };

  /** One-click demo: real bank questions (BCS English batch), class-test
   *  structure, generated immediately. */
  const runDemo = () => {
    setStream('general');
    setClassId('bcs-english');
    setSubjectId('english');
    setChapterIds([QPG_VERIFIED_CHAPTER_ID]);
    setTopicIds([]);
    setExerciseIds([]);
    setQKind('mcq');
    const demoStructure: QpgStructure = {
      mcqCount: 10, mcqMarks: 1, mcqAnswerCount: 0,
      cqCount: 0, cqMarks: 10, cqAnswerCount: 0, timeMinutes: 15,
    };
    const pool = QPG_VERIFIED_POOL.filter((q) => q.chapterId === QPG_VERIFIED_CHAPTER_ID);
    const sel = qpgSelectForStructure(pool, demoStructure);
    setStructure(demoStructure);
    armSelectionPresetSkip();
    setSelectedIds(sel.selectedIds);
    setOverrides((prev) => ({ ...prev, title: tr({ bn: 'ডেমো প্রশ্নপত্র — ক্লাস টেস্ট', en: 'Demo Question Paper — Class Test' }), totalMarks: 10, timeMinutes: 15 }));
    setPaper(null);
    setPreviewUrls([]);
    setActiveTab('header');
    setStructureMsg(tr({ bn: 'ডেমো: আসল প্রশ্নব্যাংক থেকে ১০টি MCQ নিয়ে পেপার তৈরি হচ্ছে…', en: 'Demo: creating a paper with 10 MCQs from the real question bank…' }));
    // Generate after state settles so setup/selection are the demo's.
    window.setTimeout(() => {
      document.getElementById('qpg-generate-btn')?.click();
    }, 350);
  };

  const resetWorkspace = () => {
    clearQpgDraft();
    saveQpgWorkingPaper(null);
    setPaper(null);
    setBundlePool([]);
    setPreviewUrls([]);
    setOverrides({});
    setTemplateId('');
    setCustomQuestions([]);
    setStructure(QPG_EMPTY_STRUCTURE);
    setStructureMsg('');
    setExamOpen(false);
    setPracticeMode(false);
    setAnswerKeyOpen(false);
    setStream('general');
    setClassId('bcs-english');
    setSubjectId('english');
    setChapterIds([QPG_VERIFIED_CHAPTER_ID]);
    setTopicIds([]);
    setExerciseIds([]);
    setQKind('mcq');
    setSetCode('');
  };

  const persistSavedPapers = (next: QpgSavedPaper[]) => {
    setSavedPapers(next);
    if (!saveQpgSavedPapers(next)) {
      setShareMsg(tr({ bn: 'সেভ করা যায়নি — জায়গা শেষ হয়ে থাকতে পারে। পুরনো সেভ করা পেপার মুছে আবার চেষ্টা করুন।', en: 'Could not save — storage may be full. Delete an old saved paper and try again.' }));
    }
  };

  const saveCurrentPaper = () => {
    if (!paper) return;
    const entry: QpgSavedPaper = {
      id: `saved-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      name: saveName.trim() || paper.setup.title,
      savedAt: new Date().toISOString(),
      paper,
    };
    persistSavedPapers(upsertQpgSavedPaper(savedPapers, entry));
    setSaveName('');
    setShareMsg(isEn ? `“${entry.name}” has been saved.` : `“${entry.name}” সেভ হয়েছে।`);
  };

  const reopenSavedPaper = (entry: QpgSavedPaper) => {
    setPaper(entry.paper);
    setBundlePool([]);
    setExamOpen(false);
    setPracticeMode(false);
    const runId = ++genRunRef.current;
    void renderPreview(entry.paper, Date.now(), runId);
    setShareMsg(isEn ? `“${entry.name}” is open — edit it, then apply/download again.` : `“${entry.name}” খোলা হয়েছে — সম্পাদনা করে আবার প্রয়োগ/ডাউনলোড করা যাবে।`);
  };

  const downloadTextFile = (name: string, text: string, type: string) => {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const sharePaper = async () => {
    if (!paper) return;
    const url = 'https://eduvelto.com/bn/question-paper-generator';
    const text = qpgShareText(paper, url);
    try {
      if (navigator.share) {
        await navigator.share({ title: paper.setup.title, text, url });
        setShareMsg(tr({ bn: 'শেয়ার করা হয়েছে।', en: 'Shared.' }));
        return;
      }
      throw new Error('no-share');
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setShareMsg(tr({ bn: 'শেয়ারের লেখা কপি হয়েছে — WhatsApp/Messenger-এ পেস্ট করুন।', en: 'Share text copied — paste it into WhatsApp/Messenger.' }));
      } catch {
        setShareMsg(text);
      }
    }
  };

  const importCustomQuestions = () => {
    const { questions, skipped } = parseQpgCustomImport(importText);
    if (questions.length === 0) {
      setImportMsg(tr({ bn: 'কোনো সঠিক প্রশ্ন পাওয়া যায়নি। ফরম্যাট: প্রশ্ন | অপশন১ | অপশন২ | অপশন৩ | অপশন৪ | A (প্রতি লাইনে একটি), অথবা JSON তালিকা।', en: 'No valid question found. Format: question | option1 | option2 | option3 | option4 | A (one per line), or a JSON list.' }));
      return;
    }
    const letters = ['A', 'B', 'C', 'D'] as const;
    const added: QpgQuestion[] = questions.map((q, i) => ({
      id: `teacher-import-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}-${i}`,
      chapterId: chapterIds[0] ?? 'teacher-custom',
      chapterNameBn: tr({ bn: 'শিক্ষকের নিজের প্রশ্ন', en: "Teacher's own question" }),
      topicId: 'teacher-custom',
      topicNameBn: tr({ bn: 'নিজের প্রশ্ন', en: 'Own question' }),
      topicNameEn: 'Teacher question',
      type: 'mcq',
      difficulty: 'unspecified',
      verified: true,
      source: 'teacher-custom',
      cognitiveLevel: 'unspecified',
      nature: 'unspecified',
      edited: true,
      questionText: q.questionText,
      options: q.options.map((text, oi) => ({ letter: letters[oi], text })),
      correctLetter: q.correctLetter,
      explanation: '',
      sourceNote: 'Teacher-imported question for this paper only.',
      marks: 1,
    }));
    setCustomQuestions((prev) => [...prev, ...added]);
    setImportText('');
    setImportMsg(isEn ? `${added.length} questions added${skipped > 0 ? `, ${skipped} skipped for wrong format` : ''}. They will appear when you create the paper; they do not go into the bank.` : `${added.length}টি প্রশ্ন যোগ হয়েছে${skipped > 0 ? `, ${skipped}টি ভুল ফরম্যাটে বাদ গেছে` : ''}। পেপার তৈরি করলে আসবে; ব্যাংকে যাবে না।`);
  };

  // Working paper auto-save: refresh keeps the generated paper.
  useEffect(() => {
    if (!workingRestoredRef.current) return;
    saveQpgWorkingPaper(paper);
  }, [paper]);
  useEffect(() => {
    const restored = loadQpgWorkingPaper();
    workingRestoredRef.current = true;
    if (restored && restored.questions.length > 0) {
      setPaper(restored);
      const runId = ++genRunRef.current;
      void renderPreview(restored, Date.now(), runId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Mistake notebook: record wrong MCQ once per submitted exam.
  useEffect(() => {
    if (!examSubmitted || practiceMode || !paper) return;
    const key = `${paper.id}:${paper.questions.length}`;
    if (examRecordedRef.current === key) return;
    examRecordedRef.current = key;
    const wrong = paper.questions
      .filter((q) => q.type === 'mcq' && examAnswers[q.id] && examAnswers[q.id] !== q.correctLetter)
      .map((q) => ({ question: q, wrongLetter: examAnswers[q.id] }));
    if (wrong.length > 0) {
      const next = mergeQpgMistakes(mistakes, wrong, new Date().toISOString());
      setMistakes(next);
      saveQpgMistakes(next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examSubmitted]);

  const submitReport = () => {
    if (!reportFor) return;
    const res = saveDemoReport({
      reporterId: uid,
      questionId: reportFor.id,
      chapterId: reportFor.chapterId,
      reason: reportReason,
      details: reportDetails.trim(),
    });
    if (!res.saved) {
      setReportMsg(isEn ? `Could not submit: ${res.problems.join(' • ')}` : `জমা দেওয়া যায়নি: ${res.problems.join(' • ')}`);
      return;
    }
    setReportMsg(
      tr({
        bn: 'রিপোর্ট জমা হয়েছে (ডেমো — স্থানীয়ভাবে সংরক্ষিত)। অ্যাডমিন রিভিউয়ের জন্য qpgReports কালেকশন + রুল শাখায় প্রস্তুত; লাইভে এখনো যায়নি। রিপোর্ট থেকে কোনো প্রশ্ন স্বয়ংক্রিয়ভাবে বদলায় না।',
        en: 'Report submitted (demo — saved locally). The qpgReports collection + rules for admin review are ready on a branch; it is not live yet. No question changes automatically because of a report.',
      }),
    );
    setReportDetails('');
  };

  return (
    <PageShell titleBn="প্রশ্নপত্র জেনারেটর" titleEn="Question Paper Generator" wide maxWidth={1400} className="ev-qpg-theme">
      <AlertBox tone="info">
        {tr({
          bn: 'অনুশীলন প্রশ্ন: MCQ (BCS ইংরেজি + একাডেমিক, Class 6–12) ও সৃজনশীল (CQ) প্রশ্ন (Class 9–12)। Class 6–8 + মাদ্রাসার বই সংগ্রহ চলছে; অধ্যায়ভিত্তিক প্রশ্ন এখানে যোগ হবে। একাডেমিক প্রশ্নগুলো NCTB পাঠভিত্তিক অনুশীলন প্রশ্ন।',
          en: 'Practice questions: MCQ (BCS English + Academic, Class 6–12) and Creative (CQ) questions (Class 9–12). Class 6–8 + Madrasah books are being collected; chapter-based questions will be added here. The academic questions are NCTB lesson-based practice questions.',
        })}{' '}
        <Link to="/jobs/bcs/practice/english">{tr({ bn: 'BCS প্রশ্ন দেখুন', en: 'See BCS questions' })}</Link>
      </AlertBox>
      <p style={{ fontSize: 13, color: 'var(--muted)', margin: '12px 0 4px' }}>
        {isEn
          ? `Free: ${QPG_FREE_MONTHLY_LIMIT} papers a month (used this month ${usage.used}/${usage.limit}${usageSource === 'demo' ? ' — demo quota, local' : ''}). Pro: ৳${QPG_PRO_PER_PAPER_BDT} per paper or ৳${QPG_PRO_MONTHLY_BDT}/month or class-based yearly from ৳${QPG_CHEAPEST_ANNUAL_BDT}.`
          : `ফ্রি: প্রতি মাসে ${QPG_FREE_MONTHLY_LIMIT}টি পেপার (এই মাসে ব্যবহার ${usage.used}/${usage.limit}${usageSource === 'demo' ? ' — ডেমো কোটা, স্থানীয়' : ''})। Pro: প্রতি পেপার ৳${QPG_PRO_PER_PAPER_BDT} অথবা ৳${QPG_PRO_MONTHLY_BDT}/মাস অথবা ক্লাসভিত্তিক বার্ষিক ৳${QPG_CHEAPEST_ANNUAL_BDT} থেকে।`}{' '}
      </p>
      <p style={{ fontSize: 13, lineHeight: 1.7, margin: '0 0 12px' }}>
        {tr({
          bn: 'প্রশ্নপত্র দুইভাবে পাবেন। (১) নিজে বানান — জেনারেটরে ফ্রি ৩টি পেপার/মাস (জলছাপসহ PDF); জলছাপ ছাড়া পরিষ্কার PDF, প্রতিষ্ঠানের লোগো ও Answer Key চাইলে Pro নিন — প্রতি পেপার ৳৪৯ অথবা ৳১৯৯/মাস। (২) আমরা বানিয়ে দিই — কাস্টম প্রশ্নপত্র ৳৪৯/পেপার: নম্বর বণ্টনসহ যা যা লাগবে WhatsApp-এ লিখে অর্ডার করুন, আমাদের টিম হাতে বানিয়ে PDF WhatsApp-এ পাঠিয়ে দেবে। পেমেন্ট: বিকাশ/নগদ',
          en: 'You can get a question paper two ways. (1) Make it yourself — 3 free papers/month in the generator (watermarked PDF); for a clean PDF without watermark, your institution logo and an Answer Key, take Pro — ৳49 per paper or ৳199/month. (2) We make it for you — custom question paper ৳49/paper: order on WhatsApp with everything you need, including the marks distribution, and our team will make it by hand and send the PDF on WhatsApp. Payment: bKash/Nagad',
        })}{' '}
        <strong>{QPG_PAYMENT_NUMBER}</strong>{' '}
        {tr({
          bn: 'নম্বরে পাঠিয়ে TrxID + পাঠানো নম্বরের শেষ ৩ সংখ্যা WhatsApp-এ (অথবা অন-সাইট ফরমে) জানান। পেমেন্ট যাচাইয়ের পর Pro চালু হবে / কাস্টম পেপার তৈরি শুরু হবে — টিম WhatsApp-এ নিশ্চিত করবে। নির্দিষ্ট সময়ের প্রতিশ্রুতি দেওয়া হয় না; কাস্টম পেপার কবে নাগাদ লাগবে তা অর্ডারেই জানান।',
          en: '— send to this number, then share the TrxID + the last 3 digits of the sending number on WhatsApp (or in the on-site form). After payment verification, Pro will be activated / custom paper making will start — the team will confirm on WhatsApp. No fixed time is promised; tell us in the order itself when you need the custom paper by.',
        })}
      </p>
      <p style={{ fontSize: 13, margin: '0 0 12px' }}>
        <Link to="/sheet-builder">{tr({ bn: 'শিট বিল্ডার (অধ্যায় → অনুশীলনী)', en: 'Sheet Builder (chapter → exercises)' })}</Link>
        {' · '}
        <Link to="/smartboard">{tr({ bn: 'স্মার্টবোর্ড', en: 'Smartboard' })}</Link>
        {' · '}
        <Link to="/contribute">{tr({ bn: 'প্রশ্ন জমা দিন', en: 'Submit questions' })}</Link>
        {' · '}
        <Link to="/my-orders">{tr({ bn: 'আমার অর্ডার', en: 'My Orders' })}</Link>
        {' · '}
        <Link to="/custom-paper">{tr({ bn: 'কাস্টম পেপার (৳৪৯)', en: 'Custom Paper (৳49)' })}</Link>
      </p>

      {/* Workspace action bar (slice 2): demo, auto-save, reset,
          answer key, online exam, print/PDF — always reachable. */}
      <div className="qpg-no-print qpg-actionbar" role="toolbar" aria-label={tr({ bn: 'প্রশ্নপত্রের কাজ', en: 'Question paper actions' })}>
        <Button size="sm" onClick={runDemo}>{tr({ bn: 'ডেমো প্রশ্নপত্র', en: 'Demo paper' })}</Button>
        <span style={{ fontSize: 12, color: 'var(--ink-soft)' }} aria-live="polite">
          {autoSavedAt ? (isEn ? `Auto-saved ✓ ${autoSavedAt}` : `অটো-সেভড ✓ ${autoSavedAt}`) : tr({ bn: 'অটো-সেভ চালু', en: 'Auto-save on' })}
        </span>
        <Button size="sm" variant="outline" onClick={resetWorkspace}>{tr({ bn: 'নতুন পেপার', en: 'New paper' })}</Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!paper}
          onClick={() => setAnswerKeyOpen((v) => !v)}
        >
          {tr({ bn: 'উত্তরপত্র', en: 'Answer key' })} {answerKeyOpen ? tr({ bn: 'লুকান', en: 'hide' }) : tr({ bn: 'দেখুন', en: 'show' })}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!paper}
          onClick={() => {
            if (!paper) return;
            setPracticeMode(false);
            setExamAnswers({});
            setExamSubmitted(false);
            examRecordedRef.current = '';
            setExamSecondsLeft(Math.max(60, paper.setup.timeMinutes * 60));
            setExamOpen(true);
          }}
        >
          {tr({ bn: 'অনলাইন পরীক্ষা', en: 'Online exam' })}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            if (paper) setShowDownload(true);
            else setActiveTab('header');
          }}
        >
          {tr({ bn: 'প্রিন্ট / PDF', en: 'Print / PDF' })}
        </Button>
      </div>
      {structureMsg ? (
        <p className="qpg-no-print" style={{ fontSize: 13, margin: '0 0 12px' }} aria-live="polite">{structureMsg}</p>
      ) : null}

      <div className="qpg-workspace">
        <div className="qpg-workspace-left">
          <div className="qpg-no-print qpg-tabs" role="tablist" aria-label={tr({ bn: 'প্রশ্নপত্র সেটিংস', en: 'Question paper settings' })}>
            {([
              ['header', tr({ bn: '১. হেডার ও তথ্য', en: '1. Header & info' })],
              ['chapters', tr({ bn: '২. অধ্যায় ও ধরন', en: '2. Chapters & type' })],
              ['custom', tr({ bn: '৩. নিজের প্রশ্ন', en: '3. Your questions' })],
              ['print', tr({ bn: '৪. প্রিন্ট ও লেআউট', en: '4. Print & layout' })],
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activeTab === id}
                className={activeTab === id ? 'qpg-tab qpg-tab-active' : 'qpg-tab'}
                onClick={() => setActiveTab(id)}
              >
                {label}
              </button>
            ))}
          </div>
          {activeTab === 'chapters' ? (
            <>
      {/* Pre-built combined papers (pattern 6): Class 8 scholarship
          bundles — 100 marks / 3 hours, sections droppable. Verified
          Class 8 MCQs arrived 26 Nov 2026, so each section shows its
          real verified count — but bundle generation itself (the button
          handler) is NOT built yet, so the button stays disabled with
          the honest reason. Ready (every kept section has questions)
          is NOT the same as generatable (at least one kept section
          has questions): a bundle with an empty section still builds
          — the empty section prints with its honest "not yet prepared"
          note. Availability counts ONLY questions of the section's own
          type, so a creative section is never "filled" by MCQs.
          No questions are invented to fill a bundle. */}
      <Card style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>
          {tr({ bn: 'প্রস্তুত পেপার — Class 8 স্কলারশিপ বান্ডল (১০০ নম্বর · ৩ ঘণ্টা)', en: 'Ready papers — Class 8 scholarship bundle (100 marks · 3 hours)' })}
        </h2>
        <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 12px' }}>
          {tr({
            bn: 'পুরো বান্ডল একবারে — সেকশন বাদ দিতে পারবেন (টিক উঠিয়ে দিন)। বান্ডল থেকে সরাসরি পেপার বানানো যায় — প্রিভিউ, নম্বর সম্পাদনা ও বিনামূল্যে PDF ডাউনলোড সহ। যে সেকশনের প্রশ্ন এখনো প্রস্তুত নয়, সেটি বাদ দিয়ে পেপার বানানো যাবে।',
            en: 'The whole bundle at once — you can drop sections (untick them). A paper can be made directly from the bundle — with preview, marks editing and free PDF download. A section whose questions are not ready yet can be dropped and the paper still made.',
          })}
        </p>
        {QPG_COMBINED_PAPERS.map((bundle) => {
          const dropped = droppedSections[bundle.id] ?? [];
          const ready = qpgCombinedPaperReady(bundle, dropped);
          return (
            <div
              key={bundle.id}
              style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, marginBottom: 10 }}
            >
              <strong style={{ fontSize: 14 }}>{nm(bundle)}</strong>
              <div style={{ fontSize: 13, color: 'var(--muted)', margin: '4px 0 8px' }}>
                {isEn
                  ? `${bundle.totalMarks} marks · ${Math.floor(bundle.timeMinutes / 60)} hours · Class 8`
                  : `${bundle.totalMarks} নম্বর · ${Math.floor(bundle.timeMinutes / 60)} ঘণ্টা · ৮ম শ্রেণি`}
              </div>
              {bundle.sections.map((sec) => {
                const available = qpgCombinedSectionAvailable(sec);
                const isDropped = dropped.includes(sec.id);
                return (
                  <label key={sec.id} style={{ display: 'block', fontSize: 13, marginBottom: 4 }}>
                    <input
                      type="checkbox"
                      checked={!isDropped}
                      onChange={() =>
                        setDroppedSections((prev) => ({
                          ...prev,
                          [bundle.id]: isDropped
                            ? (prev[bundle.id] ?? []).filter((x) => x !== sec.id)
                            : [...(prev[bundle.id] ?? []), sec.id],
                        }))
                      }
                    />{' '}
                    {isEn ? sec.headingEn : sec.headingBn} — {sec.marks}{' '}
                    {tr({ bn: 'নম্বর', en: 'marks' })}
                    {available === 0
                      ? tr({ bn: ' · এই সেকশনের প্রশ্ন এখনো প্রস্তুত নয়', en: ' · Questions for this section are not ready yet' })
                      : tr({ bn: ' · প্রশ্ন প্রস্তুত', en: ' · Questions ready' })}
                  </label>
                );
              })}
              <div style={{ marginTop: 8 }}>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!qpgCombinedPaperGeneratable(bundle, dropped)}
                  onClick={() => void generateBundlePaper(bundle)}
                >
                  {tr({ bn: 'এই বান্ডল থেকে পেপার বানান', en: 'Make a paper from this bundle' })}
                </Button>{' '}
                {!qpgCombinedPaperGeneratable(bundle, dropped) ? (
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {tr({
                      bn: 'রাখা সেকশনগুলোর প্রশ্ন এখনো প্রস্তুত নয় — প্রশ্ন এলে তৈরি করা যাবে। প্রশ্ন বানিয়ে ঘাটতি পূরণ করা হবে না।',
                      en: 'Questions for the kept sections are not ready yet — it can be made when questions arrive. Questions are never invented to fill a shortfall.',
                    })}
                  </span>
                ) : !ready ? (
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {tr({
                      bn: 'কিছু সেকশনের প্রশ্ন এখনো প্রস্তুত নয় — টিক উঠিয়ে সেগুলো বাদ দিতে পারবেন; না বাদ দিলে সেগুলো পেপারে শিরোনামসহ ছাপা হবে এবং পেপারের মোট নম্বর হবে আসল প্রশ্নের নম্বর (১০০ নম্বরের লক্ষ্য নয়)।',
                      en: 'Questions for some sections are not ready yet — untick to drop them; if not dropped, they will print in the paper with their heading and the paper total will be the marks of the actual questions (not the 100-mark target).',
                    })}
                  </span>
                ) : (
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {tr({ bn: 'সব সেকশনে প্রশ্ন প্রস্তুত — পেপার বানানো যাবে।', en: 'Questions are ready in every section — the paper can be made.' })}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </Card>

      {/* Step 1 — Stream */}
      <Card style={{ marginBottom: 16 }}>
        <h2 style={{ margin: '0 0 8px', fontSize: 16 }}>{tr({ bn: '১. ধারা বেছে নিন (Stream)', en: '1. Choose a stream' })}</h2>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {QPG_STREAMS.map((s) => (
            <Button
              key={s.id}
              variant={stream === s.id ? 'primary' : 'outline'}
              onClick={() => pickStream(s.id)}
            >
              {isEn ? s.nameEn : `${s.nameBn} (${s.nameEn})`}
            </Button>
          ))}
        </div>
      </Card>

      {stream === 'job_admission' ? (
        <Card style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 16 }}>{tr({ bn: '২. মডেল টেস্ট বেছে নিন (যাচাইকৃত প্যাটার্ন)', en: '2. Choose a model test (verified pattern)' })}</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 12px' }}>
            {tr({
              bn: 'প্যাটার্ন শুধু যাচাইকৃত অফিসিয়াল সিলেবাস/বিজ্ঞপ্তি থেকে নেওয়া। প্রাথমিক শিক্ষকের পেপার ডিফল্ট ৯০ নম্বরের — ৮০ নম্বরের উদাহরণটি কাস্টম ভ্যারিয়েন্ট, ডিফল্ট নয়; কাস্টম সংখ্যা বেছে নিলে পেপারে “কাস্টম ভ্যারিয়েন্ট” লেখা থাকবে, প্রকৃত প্যাটার্ন বলে দাবি করা হবে না।',
              en: 'Patterns are taken only from verified official syllabuses/circulars. The Primary Teacher paper defaults to 90 marks — the 80-mark example is a custom variant, not the default; if you choose a custom number, the paper will say “custom variant” and will not claim to be the real pattern.',
            })}
          </p>
          {modelTests.map((t) => {
            const shortfall = t.questionCount - t.totalVerifiedAvailable;
            return (
              <div
                key={t.examSlug}
                style={{
                  border: `2px solid ${jobExamSlug === t.examSlug ? '#1a4d8f' : '#ddd'}`,
                  borderRadius: 8, padding: 12, marginBottom: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                  <strong>{isEn ? t.nameEn : `${t.nameBn} (${t.nameEn})`}</strong>
                  <span>
                    <Chip tone={t.fullMockPossible ? 'gold' : 'outline'}>
                      {t.fullMockPossible ? tr({ bn: 'পূর্ণাঙ্গ মক সম্ভব', en: 'Full mock possible' }) : tr({ bn: 'পূর্ণাঙ্গ মক এখনো সম্ভব নয়', en: 'Full mock not possible yet' })}
                    </Chip>
                  </span>
                </div>
                <p style={{ fontSize: 13, margin: '6px 0' }}>
                  {isEn
                    ? `${t.questionCount} questions • ${t.timeMinutes} minutes • ${t.marksPerQuestion} marks per question${t.negativeMarking !== null ? ` • −${t.negativeMarking} for a wrong answer` : ' • No negative marking'}${t.passMark !== null ? ` • Pass ${t.passMark}` : ''}${t.patternStatus === 'last-verified-18th' ? ' • Pattern: 18th (latest verified)' : ' • Pattern: verified'}`
                    : `${t.questionCount} প্রশ্ন • ${t.timeMinutes} মিনিট • প্রতি প্রশ্ন ${t.marksPerQuestion} নম্বর${t.negativeMarking !== null ? ` • ভুল উত্তরে −${t.negativeMarking}` : ' • নেগেটিভ মার্কিং নেই'}${t.passMark !== null ? ` • পাস ${t.passMark}` : ''}${t.patternStatus === 'last-verified-18th' ? ' • প্যাটার্ন: ১৮তম (সর্বশেষ যাচাইকৃত)' : ' • প্যাটার্ন: যাচাইকৃত'}`}
                </p>
                <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 8px' }}>{tr({ bn: 'উৎস:', en: 'Source:' })} {isEn ? (PATTERN_SOURCE_EN[t.examSlug] ?? t.patternSourceBn) : t.patternSourceBn}</p>
                <p style={{ fontSize: 13, margin: '0 0 8px' }}>
                  {tr({ bn: 'প্রশ্ন আছে:', en: 'Questions available:' })} <strong>{t.totalVerifiedAvailable}{tr({ bn: 'টি', en: '' })}</strong> / {tr({ bn: 'দরকার', en: 'needed' })} {t.questionCount}{tr({ bn: 'টি', en: '' })}
                  {shortfall > 0 ? (isEn ? ` — ${shortfall} more needed. Questions will not be invented to make a full model test.` : ` — আরও ${shortfall}টি বাকি। পূর্ণাঙ্গ মডেল টেস্ট বানাতে প্রশ্ন বানানো হবে না।`) : ''}
                </p>
                <div style={{ fontSize: 13, marginBottom: 8 }}>
                  {t.subjects.map((s) => (
                    <div key={s.nameEn}>
                      {nm(s)}: {tr({ bn: 'প্যাটার্ন', en: 'pattern' })} {s.marks} • {s.verifiedAvailable}{tr({ bn: 'টি', en: '' })}
                    </div>
                  ))}
                </div>
                <Button
                  variant={jobExamSlug === t.examSlug ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => {
                    setJobMode('model');
                    setJobExamSlug(t.examSlug);
                    setJobSubjectEn(t.subjects[0].nameEn);
                    setPaper(null);
                    setPreviewUrls([]);
                    setOverrides({});
                  }}
                >
                  {jobExamSlug === t.examSlug ? tr({ bn: 'নির্বাচিত', en: 'Selected' }) : tr({ bn: 'এই পরীক্ষা বেছে নিন', en: 'Choose this exam' })}
                </Button>
              </div>
            );
          })}

          {QPG_PENDING_TRACK3_EXAMS.map((p) => (
            <div
              key={p.examSlug}
              style={{ border: '2px dashed #ccc', borderRadius: 8, padding: 12, marginBottom: 10, opacity: 0.85 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <strong>{isEn ? p.nameEn : `${p.nameBn} (${p.nameEn})`}</strong>
                <span>
                  <Chip tone="outline">{tr({ bn: 'যাচাইয়ের অপেক্ষায় — বন্ধ আছে', en: 'Awaiting verification — closed' })}</Chip>
                </span>
              </div>
              <p style={{ fontSize: 13, margin: '6px 0 0' }}>{isEn ? p.blockedReasonEn : p.blockedReasonBn}</p>
            </div>
          ))}

          <h3 style={{ margin: '12px 0 8px', fontSize: 15 }}>{tr({ bn: 'বিষয়ভিত্তিক সেকশন পেপার', en: 'Subject-wise section paper' })}</h3>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            {jobExam.subjects.map((s) => (
              <Button
                key={s.nameEn}
                variant={jobSubjectEn === s.nameEn ? 'primary' : 'outline'}
                size="sm"
                onClick={() => {
                  setJobSubjectEn(s.nameEn);
                  setPaper(null);
                  setPreviewUrls([]);
                  setOverrides({});
                }}
              >
                {isEn ? `${s.nameEn} (${s.verifiedAvailable} questions)` : `${s.nameBn} (${s.verifiedAvailable}টি প্রশ্ন)`}
              </Button>
            ))}
          </div>
          {jobAvailable.length === 0 ? (
            <AlertBox tone="info">
              {tr({
                bn: 'এই বিষয়ের প্রশ্ন এখনো তৈরি হয়নি — পূর্ণাঙ্গ বা সেকশন পেপার কোনোটাই বানানো যাবে না। প্রশ্ন বানিয়ে ঘাটতি পূরণ করা হবে না।',
                en: 'Questions for this subject are not ready yet — neither a full nor a section paper can be made. Questions are never invented to fill a shortfall.',
              })}
            </AlertBox>
          ) : (
            <div>
              <label style={{ fontSize: 13 }}>
                {isEn
                  ? `Number of questions (maximum ${jobAvailable.length}; in the ${jobExam.nameEn} pattern this subject has ${jobSubject.marks}):`
                  : `প্রশ্ন সংখ্যা (সর্বোচ্চ ${jobAvailable.length}টি; ${jobExam.nameBn} প্যাটার্নে এই বিষয়ে ${jobSubject.marks}টি):`}
                <ClearableNumberInput
                  value={jobCount}
                  min={1}
                  max={jobAvailable.length}
                  onCommit={setJobCount}
                  style={{ ...fieldStyle(), maxWidth: 120 }}
                />
              </label>
              {jobExam.examSlug === 'primary-teacher' && jobCount !== 90 ? (
                <AlertBox tone="info">
                  {tr({
                    bn: 'কাস্টম ভ্যারিয়েন্ট: প্রাথমিক শিক্ষকের প্রকৃত প্যাটার্ন ৯০ প্রশ্ন/৯০ মিনিট। এই পেপারে “কাস্টম ভ্যারিয়েন্ট” লেখা থাকবে।',
                    en: 'Custom variant: the real Primary Teacher pattern is 90 questions/90 minutes. This paper will say “custom variant”.',
                  })}
                </AlertBox>
              ) : null}
              <div style={{ marginTop: 10 }}>
                <Button onClick={generateModelSection}>
                  {isEn
                    ? `Create section paper (${Math.min(jobCount, jobAvailable.length)} questions)`
                    : `সেকশন পেপার তৈরি করুন (${Math.min(jobCount, jobAvailable.length)}টি প্রশ্ন)`}
                </Button>{' '}
                <Button variant="outline" disabled>
                  {isEn
                    ? `Full model test (${jobExam.questionCount} questions) — not enough questions`
                    : `পূর্ণাঙ্গ মডেল টেস্ট (${jobExam.questionCount} প্রশ্ন) — প্রশ্ন অপর্যাপ্ত`}
                </Button>
              </div>
            </div>
          )}
        </Card>
      ) : null}
      {stream === 'job_admission' ? (
        <Card style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 16 }}>{tr({ bn: 'অনুশীলন পুল — চাকরি ও ভর্তি', en: 'Practice pool — Job & Admission' })}</h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 12px' }}>
            {tr({
              bn: 'Eduvelto অনুশীলন ব্যাংকের প্রশ্ন — পরীক্ষা ও বিষয় বেছে অনুশীলন মডেল টেস্ট বানান। এগুলো অনুশীলন প্রশ্ন, যাচাইকৃত পরীক্ষার প্যাটার্নের প্রশ্ন নয়।',
              en: 'Questions from the Eduvelto practice bank — choose an exam and subject to make a practice model test. These are practice questions, not verified exam-pattern questions.',
            })}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            {practiceTracks.map((t) => (
              <Button
                key={t.id}
                variant={jobMode === 'practice' && practiceTrackId === t.id ? 'primary' : 'outline'}
                size="sm"
                onClick={() => {
                  setJobMode('practice');
                  setPracticeTrackId(t.id);
                  setPracticePoolId(t.pools[0].id);
                  setPaper(null);
                  setPreviewUrls([]);
                  setOverrides({});
                }}
              >
                {nm(t)}
              </Button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            {practiceTrack.pools.map((pool) => (
              <Button
                key={pool.id}
                variant={jobMode === 'practice' && practicePoolId === pool.id ? 'primary' : 'outline'}
                size="sm"
                onClick={() => {
                  setJobMode('practice');
                  setPracticePoolId(pool.id);
                  setPaper(null);
                  setPreviewUrls([]);
                  setOverrides({});
                }}
              >
                {isEn ? pool.subjectNameEn : pool.subjectNameBn}
              </Button>
            ))}
          </div>
          {practiceLoading ? <AlertBox tone="info">{tr({ bn: 'অনুশীলন প্রশ্ন লোড হচ্ছে…', en: 'Loading practice questions…' })}</AlertBox> : null}
          {practiceError ? <AlertBox tone="error">{practiceError}</AlertBox> : null}
          <label style={{ fontSize: 13 }}>
            {tr({ bn: 'প্রশ্ন সংখ্যা:', en: 'Number of questions:' })}{' '}
            <ClearableNumberInput
              value={practiceCount}
              min={1}
              max={200}
              onCommit={setPracticeCount}
              style={{ ...fieldStyle(), maxWidth: 120 }}
            />
          </label>
          <div style={{ marginTop: 10 }}>
            <Button
              onClick={generatePracticeSection}
              disabled={practiceLoading || practiceQuestions.length === 0}
            >
              {tr({ bn: 'অনুশীলন পেপার তৈরি করুন', en: 'Create practice paper' })}
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* Step 2 — Class */}
          <Card style={{ marginBottom: 16 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 16 }}>{tr({ bn: '২. শ্রেণি / স্তর বেছে নিন (Class)', en: '2. Choose a class / level' })}</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {classes.map((c) => (
                <Button
                  key={c.id}
                  variant={classId === c.id ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => pickClass(c.id)}
                >
                  {nm(c)}
                </Button>
              ))}
            </div>
          </Card>

          {/* Step 3 — Subject */}
          <Card style={{ marginBottom: 16 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 16 }}>{tr({ bn: '৩. বিষয় বেছে নিন (Subject)', en: '3. Choose a subject' })}</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {subjects.map((s) => (
                <Button
                  key={s.id}
                  variant={subjectId === s.id ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => pickSubject(s.id)}
                >
                  {nm(s)}
                </Button>
              ))}
            </div>
            {subjectId === '' ? <p style={{ fontSize: 13 }}>{tr({ bn: 'উপরে একটি বিষয় বেছে নিন।', en: 'Choose a subject above.' })}</p> : null}
          </Card>

          {/* Step 4 — Chapter (multi-select, pattern 1: counts +
              drill-down, select-all + live counter, next step gated
              on >= 1 selection) */}
          {subjectId !== '' ? (
            <Card style={{ marginBottom: 16 }}>
              <h2 style={{ margin: '0 0 8px', fontSize: 16 }}>
                {tr({ bn: '৪. অধ্যায় বেছে নিন (Chapter) — এক বা একাধিক', en: '4. Choose chapters — one or more' })}
              </h2>
              {chapters.length === 0 ? (
                <AlertBox tone="info">
                  {tr({
                    bn: 'এই অধ্যায়ের অনুশীলন প্রশ্ন এখনো তৈরি হয়নি। এই বিষয়ের NCTB বইয়ের প্রশ্ন এলে অধ্যায়ভিত্তিক প্রশ্ন এখানে যোগ হবে — ততদিন কোনো প্রশ্ন দেখানো হবে না।',
                    en: 'Practice questions for this chapter are not ready yet. When questions from the NCTB book for this subject arrive, chapter-based questions will be added here — until then no questions will be shown.',
                  })}{' '}
                  <Link to="/library">{tr({ bn: 'বই দেখুন', en: 'See books' })}</Link>
                  {tr({ bn: ' — লাইব্রেরিতে বইগুলো পড়া যায়।', en: ' — the books can be read in the library.' })}
                </AlertBox>
              ) : (
                <>
                  <p style={{ fontSize: 13, margin: '0 0 10px' }}>
                    {tr({ bn: 'নির্বাচিত:', en: 'Selected:' })} <strong>{chapterIds.length}/{chapters.length} {tr({ bn: 'অধ্যায়', en: 'chapters' })}</strong>
                    {chapterIds.length > 0
                      ? (() => {
                          const sel = chapters.filter((c) => chapterIds.includes(c.id));
                          if (sel.some((c) => c.hideCount)) return tr({ bn: ' — অনুশীলন প্রশ্ন নির্বাচিত', en: ' — practice questions selected' });
                          const mcq = sel.reduce((sum, c) => sum + qpgChapterMcqCount(c), 0);
                          const cq = sel.reduce((sum, c) => sum + qpgChapterCqCount(c), 0);
                          return isEn ? ` — ${bcsOnlySelection ? 'BCS English' : 'practice'} ${mcq} questions${cq > 0 ? ` • ${cq} creative (CQ)` : ''}` : ` — ${bcsOnlySelection ? 'BCS ইংরেজি' : 'অনুশীলন'} ${mcq}টি প্রশ্ন${cq > 0 ? ` • ${cq}টি সৃজনশীল (CQ)` : ''}`;
                        })()
                      : ''}
                    {' · '}
                    <Link to="/library">{tr({ bn: 'বই দেখুন', en: 'See books' })}</Link>
                    {' · '}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setChapterIds(chapters.map((c) => c.id));
                        setTopicIds([]);
                        setPaper(null);
                        setPreviewUrls([]);
                      }}
                    >
                      {tr({ bn: 'সব নির্বাচন', en: 'Select all' })}
                    </Button>{' '}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setChapterIds([]);
                        setTopicIds([]);
                        setPaper(null);
                        setPreviewUrls([]);
                      }}
                    >
                      {tr({ bn: 'সব বাতিল', en: 'Clear all' })}
                    </Button>
                  </p>
                  {libraryLoading ? (
                    <AlertBox tone="info">{tr({ bn: 'লাইব্রেরি প্রশ্ন লোড হচ্ছে…', en: 'Loading library questions…' })}</AlertBox>
                  ) : null}
                  {libraryError ? <AlertBox tone="error">{libraryError}</AlertBox> : null}
                  {practiceChapterLoading ? (
                    <AlertBox tone="info">{tr({ bn: 'অনুশীলন প্রশ্ন লোড হচ্ছে…', en: 'Loading practice questions…' })}</AlertBox>
                  ) : null}
                  {practiceChapterError ? <AlertBox tone="error">{practiceChapterError}</AlertBox> : null}
                  {primaryLoading ? (
                    <AlertBox tone="info">{tr({ bn: 'প্রাথমিক অনুশীলন প্রশ্ন লোড হচ্ছে…', en: 'Loading primary practice questions…' })}</AlertBox>
                  ) : null}
                  {primaryError ? <AlertBox tone="error">{primaryError}</AlertBox> : null}
                  {secondaryLoading ? (
                    <AlertBox tone="info">{tr({ bn: 'মাধ্যমিক অনুশীলন প্রশ্ন লোড হচ্ছে…', en: 'Loading secondary practice questions…' })}</AlertBox>
                  ) : null}
                  {secondaryError ? <AlertBox tone="error">{secondaryError}</AlertBox> : null}
                  {chapters.map((ch) => (
                    <div
                      key={ch.id}
                      style={{
                        border: '1px solid #ddd', borderRadius: 8,
                        padding: 10, marginBottom: 8, fontSize: 14,
                      }}
                    >
                      <label style={{ cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={chapterIds.includes(ch.id)}
                          onChange={() => toggleChapter(ch.id)}
                        />{' '}
                        <strong>{nm(ch)}</strong>
                        {isQpgLibraryChapterId(ch.id)
                          ? tr({ bn: ' — লাইব্রেরি অনুশীলন', en: ' — library practice' })
                          : isQpgPrimaryChapterId(ch.id)
                            ? tr({ bn: ' — প্রাথমিক অনুশীলন', en: ' — primary practice' })
                            : isQpgSecondaryChapterId(ch.id)
                              ? tr({ bn: ' — মাধ্যমিক অনুশীলন', en: ' — secondary practice' })
                              : ch.hideCount
                            ? tr({ bn: ' — অনুশীলন ব্যাংক', en: ' — practice bank' })
                            : isEn
                              ? ` — ${ch.id === QPG_VERIFIED_CHAPTER_ID ? 'BCS English' : 'practice'} ${qpgChapterMcqCount(ch)} questions${qpgChapterCqCount(ch) > 0 ? ` • ${qpgChapterCqCount(ch)} creative (CQ)` : ''}`
                              : ` — ${ch.id === QPG_VERIFIED_CHAPTER_ID ? 'BCS ইংরেজি' : 'অনুশীলন'} ${qpgChapterMcqCount(ch)}টি প্রশ্ন${qpgChapterCqCount(ch) > 0 ? ` • ${qpgChapterCqCount(ch)}টি সৃজনশীল (CQ)` : ''}`}
                      </label>
                      <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{isEn ? ch.sourceNoteEn : ch.sourceNoteBn}</div>
                      {ch.topics.length > 0 ? (
                        <div style={{ marginTop: 6 }}>
                          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>
                            {tr({ bn: 'টপিক (অধ্যায়ের ভেতরে — আলাদা করে বাছা যায়):', en: 'Topics (inside the chapter — can be chosen separately):' })}
                          </div>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                            {ch.topics.map((t) => (
                              <Button
                                key={t.id}
                                variant={topicIds.includes(t.id) ? 'primary' : 'outline'}
                                size="sm"
                                onClick={() => {
                                  // Picking a topic also selects its chapter —
                                  // a topic filter alone would empty the pool.
                                  if (!chapterIds.includes(ch.id)) setChapterIds([...chapterIds, ch.id]);
                                  setTopicIds(toggleIn(topicIds, t.id));
                                }}
                              >
                                {isQpgLibraryChapterId(ch.id) || ch.hideCount ? nm(t) : `${nm(t)} (${qpgTopicCount(t)})`}
                              </Button>
                            ))}
                          </div>
                        </div>
                      ) : null}
                      {(() => {
                        // Exercise sub-selection (comparison fixes, A3):
                        // individual অনুশীলনী inside a chapter (Math
                        // first, reusing the Sheet Builder's registry).
                        // Shown only when Phase B has extracted this
                        // chapter's exercise list; otherwise nothing
                        // (the chapter-level selection still works).
                        const exEntry = qpgExercisesFor(ch.id);
                        if (!exEntry || exEntry.exercises.length === 0) return null;
                        return (
                          <div style={{ marginTop: 6 }}>
                            <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 4 }}>
                              {tr({ bn: 'অনুশীলনী (অধ্যায়ের ভেতরে — আলাদা করে বাছা যায়):', en: 'Exercises (inside the chapter — can be chosen separately):' })}
                            </div>
                            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                              {exEntry.exercises.map((ex) => (
                                <Button
                                  key={ex.id}
                                  variant={exerciseIds.includes(ex.id) ? 'primary' : 'outline'}
                                  size="sm"
                                  disabled={ex.verifiedCount === 0}
                                  onClick={() => {
                                    if (!chapterIds.includes(ch.id)) setChapterIds([...chapterIds, ch.id]);
                                    setExerciseIds(toggleIn(exerciseIds, ex.id));
                                  }}
                                >
                                  {isEn ? `Exercise ${enDigits(ex.numberBn)} (${ex.verifiedCount})` : `অনুশীলনী ${ex.numberBn} (${ex.verifiedCount})`}
                                </Button>
                              ))}
                            </div>
                            <p style={{ fontSize: 12, color: 'var(--muted)', margin: '4px 0 0' }}>
                              {tr({
                                bn: 'অনুশীলনী বাছলে শুধু সেই অনুশীলনীর অনুশীলন প্রশ্ন আসবে। অনুশীলন প্রশ্ন নেই এমন অনুশীলনী বন্ধ আছে।',
                                en: 'Choosing an exercise brings only that exercise’s practice questions. Exercises with no practice questions are closed.',
                              })}
                            </p>
                          </div>
                        );
                      })()}
                    </div>
                  ))}
                  <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <Button
                      disabled={chapterIds.length === 0}
                      onClick={() => {
                        document
                          .getElementById('qpg-step-exam-kind')
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                    >
                      {tr({ bn: 'পরবর্তী ধাপ — পরীক্ষার ধরন বাছুন', en: 'Next step — choose the exam type' })}
                    </Button>
                    <Button
                      variant="outline"
                      disabled={chapterIds.length === 0}
                      onClick={() => {
                        saveQpgFlowPrefill({ stream, classId, subjectId, chapterIds });
                        navigate('/sheet-builder');
                      }}
                    >
                      {tr({ bn: 'এই অধ্যায়গুলো দিয়ে শিট বানান', en: 'Make a sheet with these chapters' })}
                    </Button>
                  </div>
                  {chapterIds.length === 0 ? (
                    <p style={{ fontSize: 13, color: 'var(--muted)', margin: '8px 0 0' }}>
                      {tr({
                        bn: 'পরবর্তী ধাপে যেতে কমপক্ষে ১টি অধ্যায় বেছে নিন। একই অধ্যায় দিয়ে পরীক্ষার পেপার বা শিট — দুটোই বানানো যায়।',
                        en: 'Choose at least 1 chapter to go to the next step. With the same chapters you can make either an exam paper or a sheet.',
                      })}
                    </p>
                  ) : (
                    <p style={{ fontSize: 13, color: 'var(--muted)', margin: '8px 0 0' }}>
                      {tr({ bn: 'একই অধ্যায় দিয়ে পরীক্ষার পেপার বা শিট — দুটোই বানানো যায়।', en: 'With the same chapters you can make either an exam paper or a sheet.' })}
                    </p>
                  )}
                </>
              )}
            </Card>
          ) : null}

          {/* Step 5 — Level-aware exam kind (pattern 3). Primary =
              term only; secondary = exam kind + question kind;
              BCS English = question kind only. No marks / count /
              difficulty input before generation. */}
          {chapterIds.length > 0 ? (
            <Card style={{ marginBottom: 16 }}>
              <h2 id="qpg-step-exam-kind" style={{ margin: '0 0 8px', fontSize: 16 }}>
                {tr({ bn: '৫. পরীক্ষার ধরন বেছে নিন', en: '5. Choose the exam type' })}
                {level === 'primary'
                  ? tr({ bn: ' (প্রাথমিক — প্রান্তিক)', en: ' (Primary — term)' })
                  : level === 'secondary'
                    ? tr({ bn: ' (মাধ্যমিক — অর্ধবার্ষিক / বার্ষিক)', en: ' (Secondary — half-yearly / annual)' })
                    : tr({ bn: ' (বিসিএস ইংরেজি — প্রশ্নের ধরন)', en: ' (BCS English — question type)' })}
              </h2>
              {level === 'primary' ? (
                <div>
                  <p style={{ fontSize: 13, margin: '0 0 8px' }}>{tr({ bn: 'কোন প্রান্তিকের পরীক্ষা?', en: 'Which term’s exam?' })}</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                    {QPG_PRIMARY_TERMS.map((t) => (
                      <Button
                        key={t.id}
                        variant={term === t.id ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setTerm(t.id)}
                      >
                        {nm(t)}
                      </Button>
                    ))}
                  </div>
                  <p style={{ fontSize: 13, margin: '0 0 8px' }}>{tr({ bn: 'প্রশ্নের ধরন কোনটি?', en: 'Which question type?' })}</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {(
                      [
                        { id: 'mcq', nameBn: 'বহুনির্বাচনি (MCQ)', nameEn: 'Multiple Choice (MCQ)' },
                        { id: 'short', nameBn: 'সংক্ষিপ্ত প্রশ্ন', nameEn: 'Short Answer' },
                        { id: 'written', nameBn: 'রচনামূলক (লিখিত)', nameEn: 'Written / Essay' },
                        { id: 'combined', nameBn: 'সমন্বিত (সব ধরন)', nameEn: 'Combined (all types)' },
                      ] as Array<{ id: QpgSecondaryQKind; nameBn: string; nameEn: string }>
                    ).map((t) => (
                      <Button
                        key={t.id}
                        variant={qKind === t.id ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setQKind(t.id)}
                      >
                        {nm(t)}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : null}
              {level === 'secondary' ? (
                <div>
                  <p style={{ fontSize: 13, margin: '0 0 8px' }}>{tr({ bn: 'পরীক্ষা কোনটি?', en: 'Which exam?' })}</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                    {QPG_SECONDARY_EXAM_KINDS.map((t) => (
                      <Button
                        key={t.id}
                        variant={examKind === t.id ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setExamKind(t.id)}
                      >
                        {nm(t)}
                      </Button>
                    ))}
                  </div>
                  <p style={{ fontSize: 13, margin: '0 0 8px' }}>{tr({ bn: 'প্রশ্নের ধরন কোনটি?', en: 'Which question type?' })}</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {qpgSecondaryQKindsFor(subjectId).map((t) => (
                      <Button
                        key={t.id}
                        variant={qKind === t.id ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setQKind(t.id)}
                      >
                        {nm(t)}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : null}
              {level === 'tertiary' ? (
                <div>
                  <p style={{ fontSize: 13, margin: '0 0 8px' }}>{tr({ bn: 'প্রশ্নের ধরন কোনটি?', en: 'Which question type?' })}</p>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {qpgSecondaryQKindsFor(subjectId).map((t) => (
                      <Button
                        key={t.id}
                        variant={qKind === t.id ? 'primary' : 'outline'}
                        size="sm"
                        onClick={() => setQKind(t.id)}
                      >
                        {nm(t)}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : null}
              {qKind !== 'mcq' && level !== 'primary' ? (
                <AlertBox tone="info">
                  {qKind === 'combined'
                    ? tr({ bn: 'সমন্বিত পেপারে অনুশীলন MCQ ও সৃজনশীল (CQ) — দুটোই আসবে (Class 9–12-এ CQ আছে; অন্য শ্রেণিতে শুধু MCQ)। প্রশ্ন বানিয়ে ঘাটতি পূরণ করা হবে না।', en: 'A combined paper includes both practice MCQ and Creative (CQ) (CQ exists in Class 9–12; other classes MCQ only). Questions are never invented to fill a shortfall.' })
                    : qKind === 'creative'
                      ? tr({ bn: 'সৃজনশীল (CQ) অনুশীলন প্রশ্ন এখন Class 9–12-এ আছে। অন্য শ্রেণিতে এই ধরনের অনুশীলন প্রশ্ন এখনো তৈরি হয়নি — অনুশীলন প্যাক এলে চালু হবে; প্রশ্ন বানিয়ে ঘাটতি পূরণ করা হবে না।', en: 'Creative (CQ) practice questions currently exist for Class 9–12. For other classes this type of practice question is not ready yet — it will start when the practice pack arrives; questions are never invented to fill a shortfall.' })
                      : tr({ bn: 'অনুশীলন প্রশ্নভান্ডারে এখন MCQ ও সৃজনশীল (CQ) আছে — এই ধরনের (রচনামূলক) অনুশীলন প্রশ্ন এখনো তৈরি হয়নি। অনুশীলন প্যাক এলে এই ধরন পুরোপুরি চালু হবে; প্রশ্ন বানিয়ে ঘাটতি পূরণ করা হবে না।', en: 'The practice question bank currently has MCQ and Creative (CQ) — practice questions of this type (written) are not ready yet. When the practice pack arrives this type will start in full; questions are never invented to fill a shortfall.' })}
                </AlertBox>
              ) : null}
            </Card>
          ) : null}

          {/* Step 6 — Question picker (pattern 3: one-click — every
              verified question is auto-selected; uncheck to remove.
              No count / difficulty input before generation; tuning
              happens here by ticking, and in the paper setup below). */}
          {chapterIds.length > 0 ? (
            <Card style={{ marginBottom: 16 }}>
              <h2 style={{ margin: '0 0 8px', fontSize: 16 }}>{isEn ? `6. Choose questions (${bcsOnlySelection ? 'BCS English' : 'practice'} questions)` : `৬. প্রশ্ন বাছুন (${bcsOnlySelection ? 'BCS ইংরেজি' : 'অনুশীলন'} প্রশ্ন)`}</h2>
              <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 10px' }}>
                {isEn
                  ? `All ${bcsOnlySelection ? 'BCS English' : 'practice'} questions of this chapter are already selected — untick the ones you do not need. Marks / difficulty do not need to be set in advance; the paper setup can be changed below.`
                  : `এই অধ্যায়ের সব ${bcsOnlySelection ? 'BCS ইংরেজি' : 'অনুশীলন'} প্রশ্ন আগেই নির্বাচিত — যেটা লাগবে না, তার টিক উঠিয়ে দিন। নম্বর / কাঠিন্য আগেভাগে ঠিক করতে হয় না; পেপারের সেটআপ নিচে বদলানো যায়।`}
              </p>
              <label style={{ fontSize: 13, display: 'block', marginBottom: 10 }}>
                {isEn
                  ? `Search topics / questions (only inside ${bcsOnlySelection ? 'BCS English' : 'practice'} questions)`
                  : `টপিক / প্রশ্ন খুঁজুন (শুধু ${bcsOnlySelection ? 'BCS ইংরেজি' : 'অনুশীলন'} প্রশ্নের ভেতরে)`}
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={tr({ bn: 'যেমন: grammar, tense, vocabulary…', en: 'e.g. grammar, tense, vocabulary…' })}
                  style={{ ...fieldStyle(), maxWidth: 320 }}
                />
              </label>
              {searchText.trim() ? (
                <p style={{ fontSize: 13, margin: '0 0 10px' }}>
                  {isEn ? `Found ${displayedQuestions.length} questions.` : `খুঁজে পাওয়া গেছে ${displayedQuestions.length}টি প্রশ্ন।`}
                </p>
              ) : null}
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 10 }}>
                <label style={{ fontSize: 13 }}>
                  {tr({ bn: 'উৎস (Source)', en: 'Source' })}
                  <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value as QpgQuestionSource | 'any')}
                    style={{ ...fieldStyle(), maxWidth: 220 }}
                  >
                    {QPG_SOURCE_OPTIONS.map((s) => (
                      <option key={s.id} value={s.id} disabled={s.disabled}>
                        {nm(s)}
                        {s.disabled ? ` — ${isEn ? (SOURCE_DISABLED_EN[s.id] ?? s.disabledReasonBn) : s.disabledReasonBn}` : ''}
                      </option>
                    ))}
                  </select>
                </label>
                <label style={{ fontSize: 13 }}>
                  {tr({ bn: 'জ্ঞানের স্তর (Cognitive Level)', en: 'Cognitive Level' })}
                  <select
                    value={cognitiveFilter}
                    onChange={(e) => setCognitiveFilter(e.target.value as QpgCognitiveLevel | 'any')}
                    style={{ ...fieldStyle(), maxWidth: 220 }}
                  >
                    {QPG_COGNITIVE_OPTIONS.map((c) => (
                      <option key={c.id} value={c.id}>
                        {isEn ? c.nameEn : `${c.nameBn} (${c.nameEn})`}
                      </option>
                    ))}
                  </select>
                </label>
                <label style={{ fontSize: 13 }}>
                  {tr({ bn: 'ধরন (Nature)', en: 'Nature' })}
                  <select
                    value={natureFilter}
                    onChange={(e) => setNatureFilter(e.target.value as QpgQuestionNature | 'any')}
                    style={{ ...fieldStyle(), maxWidth: 200 }}
                  >
                    {QPG_NATURE_OPTIONS.map((o) => (
                      <option key={o.id} value={o.id}>
                        {isEn ? o.nameEn : `${o.nameBn} (${o.nameEn})`}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 10px' }}>
                {tr({
                  bn: 'স্মার্ট ফিল্টার: বোর্ড/টেস্ট/পুনরাবৃত্ত ও পাঠ্যবই/গাইড ফিল্টার এখনো চালু হয়নি — তাই কোনো প্রশ্নকে বোর্ড প্রশ্ন বলে দেখানো হয় না। জ্ঞানের স্তর ও ধরন ট্যাগ এলে এই ফিল্টারগুলো চালু হবে।',
                  en: 'Smart filters: board/test/repeated and textbook/guide filters are not on yet — so no question is shown as a board question. These filters will start when cognitive-level and nature tags arrive.',
                })}
              </p>
              {(isEn ? selection.reasonsEn : selection.reasonsBn).map((r) => (
                <AlertBox key={r} tone="info">
                  {r}
                </AlertBox>
              ))}
              {availableQuestions.length > 0 ? (
                <div>
                  <p style={{ fontSize: 13 }}>
                    {isEn
                      ? `${bcsOnlySelection ? 'BCS English' : 'Practice'} questions found: ${selection.available} — selected ${selectedQuestions.length}. Every question has a “Report error” button.`
                      : `${bcsOnlySelection ? 'BCS ইংরেজি' : 'অনুশীলন'} প্রশ্ন পাওয়া গেছে ${selection.available}টি — নির্বাচিত ${selectedQuestions.length}টি। প্রতিটি প্রশ্নে “ভুল জানান” বোতাম আছে।`}
                  </p>
                  <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedIds(availableQuestions.map((q) => q.id));
                      }}
                    >
                      {isEn ? `Take all (${availableQuestions.length})` : `সব নিন (${availableQuestions.length}টি)`}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSelectedIds([]);
                      }}
                    >
                      {tr({ bn: 'সব বাতিল', en: 'Clear all' })}
                    </Button>
                  </div>
                  {displayedQuestions.map((q, i) => {
                    const shown = applyEdits(q);
                    const isEditing = editingId === q.id;
                    return (
                    <div
                      key={q.id}
                      style={{ border: '1px solid #eee', borderRadius: 8, padding: 10, marginBottom: 8 }}
                    >
                      <label style={{ fontSize: 14, cursor: 'pointer', display: 'block' }}>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(q.id)}
                          onChange={() => toggleQuestion(q.id)}
                        />{' '}
                        <strong>{i + 1}.</strong> <QpgRichText text={shown.questionText} rich={qpgRichEnabled(shown)} />{' '}
                        <Chip tone="outline">{isEn ? shown.topicNameEn : shown.topicNameBn}</Chip>
                        {isCqQuestion(shown) ? (
                          <Chip tone="outline">{tr({ bn: 'সৃজনশীল (CQ) • ১০ নম্বর', en: 'Creative (CQ) • 10 marks' })}</Chip>
                        ) : null}
                        {shown.edited ? <Chip tone="gold">{tr({ bn: 'শিক্ষক-সম্পাদিত', en: 'Teacher-edited' })}</Chip> : null}
                      </label>
                      {isCqQuestion(shown) && shown.parts ? (
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4, paddingLeft: 24 }}>
                          {shown.parts.map((p) => (
                            <span key={p.label} style={{ marginRight: 12 }}>
                              {p.label}. <QpgRichText text={p.question} rich={qpgRichEnabled(shown)} /> ({p.marks} {tr({ bn: 'নম্বর', en: 'marks' })})
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4, paddingLeft: 24 }}>
                          {(shown.options ?? []).map((o) => (<span key={o.letter} style={{ marginRight: 12 }}>( {o.letter} ) <QpgRichText text={o.text} rich={qpgRichEnabled(shown)} /></span>))}
                        </div>
                      )}
                      <div style={{ marginTop: 6, paddingLeft: 24, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setReportFor(q);
                            setReportMsg('');
                          }}
                        >
                          {tr({ bn: 'ভুল জানান (Report Typo/Error)', en: 'Report error (typo/error)' })}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingId(isEditing ? null : q.id)}
                        >
                          {isEditing ? tr({ bn: 'সম্পাদনা বন্ধ', en: 'Close editing' }) : tr({ bn: 'প্রশ্ন সম্পাদনা (ফ্রি)', en: 'Edit question (free)' })}
                        </Button>
                        {selectedIds.includes(q.id) ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setReplacingId(replacingId === q.id ? null : q.id);
                              setPickerSwapShowAll(false);
                            }}
                          >
                            {replacingId === q.id ? tr({ bn: 'বদলানো বাতিল', en: 'Cancel swap' }) : tr({ bn: 'বদলান', en: 'Swap' })}
                          </Button>
                        ) : null}
                        {shown.edited ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEdits((prev) => {
                                const next = { ...prev };
                                delete next[q.id];
                                return next;
                              });
                            }}
                          >
                            {tr({ bn: 'মূল প্রশ্নে ফিরুন', en: 'Back to the original question' })}
                          </Button>
                        ) : null}
                      </div>
                      {isEditing ? (
                        <div style={{ marginTop: 8, paddingLeft: 24 }}>
                          <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 6px' }}>
                            {tr({
                              bn: 'এক্সপোর্টের আগে প্রশ্ন সম্পাদনা করা যায় (পেপার তৈরির অংশ — ফ্রি)। সম্পাদিত প্রশ্নে “শিক্ষক-সম্পাদিত” চিহ্ন থাকবে।',
                              en: 'Questions can be edited before export (part of making the paper — free). Edited questions carry a “Teacher-edited” mark.',
                            })}
                          </p>
                          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', margin: '0 0 8px' }} aria-label="Rich text toolbar">
                            {([
                              ['bold', 'B', tr({ bn: 'মোটা (Bold)', en: 'Bold' })],
                              ['italic', 'I', tr({ bn: 'বাঁকা (Italic)', en: 'Italic' })],
                              ['underline', 'U', tr({ bn: 'আন্ডারলাইন (Underline)', en: 'Underline' })],
                              ['highlight', 'H', tr({ bn: 'হাইলাইট (Highlight)', en: 'Highlight' })],
                            ] as Array<[QpgRichKind, string, string]>).map(([kind, label, title]) => (
                              <Button
                                key={kind}
                                variant="outline"
                                size="sm"
                                title={title}
                                onClick={() => {
                                  const sel = richSel && richSel.qid === q.id ? richSel : null;
                                  const field = sel?.field ?? 'question';
                                  const index = sel?.index ?? 0;
                                  const current =
                                    field === 'option'
                                      ? (shown.options ?? [])[index]?.text ?? ''
                                      : field === 'part'
                                        ? (shown.parts ?? [])[index]?.question ?? ''
                                        : shown.questionText;
                                  const next = toggleQpgRichSelection(current, sel?.start ?? 0, sel?.end ?? 0, kind);
                                  if (next === current) return;
                                  setEdits((prev) => {
                                    if (field === 'option') {
                                      const nextOptions = (shown.options ?? []).map((op, j) => (j === index ? { ...op, text: next } : op));
                                      return { ...prev, [q.id]: { ...shown, options: nextOptions, edited: true } };
                                    }
                                    if (field === 'part') {
                                      const nextParts = (shown.parts ?? []).map((pp, j) => (j === index ? { ...pp, question: next } : pp));
                                      return { ...prev, [q.id]: { ...shown, stimulus: shown.questionText, parts: nextParts, edited: true } };
                                    }
                                    return { ...prev, [q.id]: { ...shown, questionText: next, stimulus: isCqQuestion(shown) ? next : shown.stimulus, edited: true } };
                                  });
                                }}
                              >
                                <span style={{ fontWeight: kind === 'bold' ? 800 : undefined, fontStyle: kind === 'italic' ? 'italic' : undefined, textDecoration: kind === 'underline' ? 'underline' : undefined, backgroundColor: kind === 'highlight' ? '#fff3a3' : undefined, color: kind === 'highlight' ? '#111111' : undefined, padding: kind === 'highlight' ? '0 4px' : undefined }}>{label}</span>
                              </Button>
                            ))}
                            <span style={{ fontSize: 12, color: 'var(--muted)', alignSelf: 'center' }}>
                              {tr({ bn: 'লেখা সিলেক্ট করে B / I / U / H চাপুন — প্রিভিউ, PDF ও Word-এ দেখা যাবে।', en: 'Select text and press B / I / U / H — it will show in the preview, PDF and Word.' })}
                            </span>
                          </div>
                          <label style={{ fontSize: 13, display: 'block' }}>
                            {tr({ bn: 'প্রশ্ন', en: 'Question' })}
                            <input
                              type="text"
                              value={shown.questionText}
                              onSelect={(e) => setRichSel({ qid: q.id, field: 'question', index: 0, start: e.currentTarget.selectionStart ?? 0, end: e.currentTarget.selectionEnd ?? 0 })}
                              onChange={(e) =>
                                setEdits((prev) => ({
                                  ...prev,
                                  [q.id]: { ...shown, questionText: e.target.value, stimulus: isCqQuestion(shown) ? e.target.value : shown.stimulus, edited: true },
                                }))
                              }
                              style={fieldStyle()}
                            />
                          </label>
                          {isCqQuestion(shown) ? (
                            (shown.parts ?? []).map((part, pi) => (
                              <div key={part.label} style={{ display: 'flex', gap: 8, alignItems: 'end', marginTop: 6 }}>
                                <label style={{ fontSize: 13, flex: 1 }}>
                                  {tr({ bn: 'অংশ', en: 'Part' })} {part.label}
                                  <input
                                    type="text"
                                    value={part.question}
                                    onSelect={(e) => setRichSel({ qid: q.id, field: 'part', index: pi, start: e.currentTarget.selectionStart ?? 0, end: e.currentTarget.selectionEnd ?? 0 })}
                                    onChange={(e) =>
                                      setEdits((prev) => {
                                        const nextParts = (shown.parts ?? []).map((pp, j) =>
                                          j === pi ? { ...pp, question: e.target.value } : pp,
                                        );
                                        return {
                                          ...prev,
                                          [q.id]: {
                                            ...shown,
                                            questionText: shown.questionText,
                                            stimulus: shown.questionText,
                                            parts: nextParts,
                                            marks: nextParts.reduce((sum, pp) => sum + pp.marks, 0),
                                            edited: true,
                                          },
                                        };
                                      })
                                    }
                                    style={fieldStyle()}
                                  />
                                </label>
                                <label style={{ fontSize: 13, width: 92 }}>
                                  {tr({ bn: 'নম্বর', en: 'Marks' })}
                                  <ClearableNumberInput
                                    min={1}
                                    max={20}
                                    value={part.marks}
                                    onCommit={(marks) => {
                                      setEdits((prev) => {
                                        const nextParts = (shown.parts ?? []).map((pp, j) =>
                                          j === pi ? { ...pp, marks } : pp,
                                        );
                                        return {
                                          ...prev,
                                          [q.id]: {
                                            ...shown,
                                            stimulus: shown.questionText,
                                            parts: nextParts,
                                            marks: nextParts.reduce((sum, pp) => sum + pp.marks, 0),
                                            edited: true,
                                          },
                                        };
                                      });
                                    }}
                                    style={fieldStyle()}
                                  />
                                </label>
                              </div>
                            ))
                          ) : (
                            (shown.options ?? []).map((o, oi) => (
                            <label key={o.letter} style={{ fontSize: 13, display: 'block', marginTop: 6 }}>
                              {tr({ bn: 'অপশন', en: 'Option' })} {o.letter}
                              <input
                                type="text"
                                value={o.text}
                                onSelect={(e) => setRichSel({ qid: q.id, field: 'option', index: oi, start: e.currentTarget.selectionStart ?? 0, end: e.currentTarget.selectionEnd ?? 0 })}
                                onChange={(e) =>
                                  setEdits((prev) => {
                                    const nextOptions = (shown.options ?? []).map((op, j) =>
                                      j === oi ? { ...op, text: e.target.value } : op,
                                    );
                                    return {
                                      ...prev,
                                      [q.id]: { ...shown, options: nextOptions, edited: true },
                                    };
                                  })
                                }
                                style={fieldStyle()}
                              />
                            </label>
                          )))}
                          <div style={{ marginTop: 8 }}>
                            <Button size="sm" onClick={() => setEditingId(null)}>
                              {tr({ bn: 'সংরক্ষণ', en: 'Save' })}
                            </Button>
                          </div>
                        </div>
                      ) : null}
                      {replacingId === q.id ? (
                        <div style={{ marginTop: 8, paddingLeft: 24 }}>
                          <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 6px' }}>
                            {isEn
                              ? `Take one of the ${bcsOnlySelection ? 'BCS English' : 'practice'} questions below instead of this one — choosing swaps it in the same place (and saves). There are ${availableQuestions.filter((c) => c.id !== q.id && !selectedIds.includes(c.id)).length} questions to swap with.`
                              : `এই প্রশ্নের বদলে নিচের ${bcsOnlySelection ? 'BCS ইংরেজি' : 'অনুশীলন'} প্রশ্নগুলোর একটি নিন — বাছলেই একই জায়গায় বদলে যাবে (সংরক্ষিত হবে)। বদলানোর মতো ${availableQuestions.filter((c) => c.id !== q.id && !selectedIds.includes(c.id)).length}টি প্রশ্ন আছে।`}
                          </p>
                          {(() => {
                            // Swap picker (comparison fixes, C): no
                            // hard 5-cap any more — first 10, then
                            // "আরও দেখুন" reveals the rest.
                            const candidates = availableQuestions.filter(
                              (c) => c.id !== q.id && !selectedIds.includes(c.id),
                            );
                            const shown = pickerSwapShowAll ? candidates : candidates.slice(0, 10);
                            return (
                              <>
                                {shown.map((c) => (
                                  <div
                                    key={c.id}
                                    style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}
                                  >
                                    <span style={{ fontSize: 13, flex: 1 }}><QpgRichText text={c.questionText} rich={qpgRichEnabled(c)} /></span>
                                    <Button
                                      size="sm"
                                      onClick={() => {
                                        setSelectedIds(replaceQpgQuestion(selectedIds, q.id, c.id));
                                        setReplacingId(null);
                                        setPickerSwapShowAll(false);
                                      }}
                                    >
                                      {tr({ bn: 'এই প্রশ্নটি নিন', en: 'Take this question' })}
                                    </Button>
                                  </div>
                                ))}
                                {candidates.length > 10 && !pickerSwapShowAll ? (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setPickerSwapShowAll(true)}
                                  >
                                    {isEn ? `Show ${candidates.length - 10} more` : `আরও ${candidates.length - 10}টি দেখুন`}
                                  </Button>
                                ) : null}
                              </>
                            );
                          })()}
                          {availableQuestions.filter(
                            (c) => c.id !== q.id && !selectedIds.includes(c.id),
                          ).length === 0 ? (
                            <p style={{ fontSize: 13 }}>{isEn ? `No more ${bcsOnlySelection ? 'BCS English' : 'practice'} questions to swap with.` : `বদলানোর মতো আর কোনো ${bcsOnlySelection ? 'BCS ইংরেজি' : 'অনুশীলন'} প্রশ্ন নেই।`}</p>
                          ) : null}
                        </div>
                      ) : null}
                      {reportFor?.id === q.id ? (
                        <div style={{ marginTop: 8, paddingLeft: 24 }}>
                          <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 6px' }}>
                            {tr({
                              bn: 'সঠিক রিপোর্ট অ্যাডমিন যাচাই করলে ৭ দিনের ফ্রি Pro পাবেন — যাচাইয়ের পরে, স্বয়ংক্রিয় নয়।',
                              en: 'If the admin verifies a correct report, you get 7 days of free Pro — after verification, not automatically.',
                            })}
                          </p>
                          <label style={{ fontSize: 13, display: 'block' }}>
                            {tr({ bn: 'কারণ', en: 'Reason' })}
                            <select
                              value={reportReason}
                              onChange={(e) => setReportReason(e.target.value as QpgReportReason)}
                              style={fieldStyle()}
                            >
                              {QPG_REPORT_REASONS.map((r) => (
                                <option key={r.id} value={r.id}>
                                  {nm(r)}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label style={{ fontSize: 13, display: 'block', marginTop: 8 }}>
                            {tr({ bn: 'বিস্তারিত (ঐচ্ছিক)', en: 'Details (optional)' })}
                            <textarea
                              value={reportDetails}
                              onChange={(e) => setReportDetails(e.target.value)}
                              rows={2}
                              style={fieldStyle()}
                            />
                          </label>
                          <div style={{ marginTop: 8 }}>
                            <Button size="sm" onClick={submitReport}>
                              {tr({ bn: 'রিপোর্ট জমা দিন', en: 'Submit report' })}
                            </Button>{' '}
                            <Button variant="ghost" size="sm" onClick={() => setReportFor(null)}>
                              {tr({ bn: 'বাতিল', en: 'Cancel' })}
                            </Button>
                          </div>
                          {reportMsg ? (
                            <p style={{ fontSize: 13, color: '#2a6b2a', marginTop: 8 }}>{reportMsg}</p>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                    );
                  })}
                  <p style={{ fontSize: 13, marginTop: 10 }}>
                    {tr({ bn: 'নিজের প্রশ্ন ব্যাংকে যোগ করতে চান?', en: 'Want to add your own questions to the bank?' })}{' '}
                    <Link to="/contribute">{tr({ bn: 'যাচাইয়ের জন্য জমা দিন', en: 'Submit for verification' })}</Link>
                    {tr({
                      bn: ' — অনুমোদিত প্রশ্ন আপনার প্রতিষ্ঠানের নামসহ ব্যাংকে আসে। যাচাই ছাড়া কোনো প্রশ্ন ব্যাংকে বা পেপারে আসে না।',
                      en: ' — approved questions enter the bank with your institution’s name. No question enters the bank or a paper without verification.',
                    })}
                  </p>
                </div>
              ) : null}
            </Card>
          ) : null}
        </>
      )}

          <Card style={{ marginBottom: 16 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>{tr({ bn: 'প্রিসেট ও কাঠামো (সংখ্যা × নম্বর)', en: 'Presets & structure (count × marks)' })}</h2>
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 10px' }}>
              {tr({
                bn: 'এক ক্লিকে পরিচিত কাঠামো বসান, অথবা নিজে সংখ্যা ঠিক করুন। প্রশ্ন আসবে বেছে নেওয়া অধ্যায়ের আসল প্রশ্নব্যাংক থেকে — ঘাটতি থাকলে জানানো হবে, প্রশ্ন বানানো হবে না। কাঠিন্য অনুযায়ী বাছাই: একাডেমিক প্রশ্নে সহজ/মাঝারি/কঠিন ট্যাগ আছে; ট্যাগ ছাড়া প্রশ্ন (BCS ব্যাচ/PYQ) নির্দিষ্ট স্তর বাছলে বাদ যাবে।',
                en: 'Apply a familiar structure in one click, or set the numbers yourself. Questions come from the real question bank of the chosen chapters — any shortfall is reported, questions are never invented. Difficulty selection: academic questions carry easy/medium/hard tags; untagged questions (BCS batch/PYQ) are excluded when a specific level is chosen.',
              })}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
              {QPG_PRESETS.map((preset) => (
                <Button
                  key={preset.id}
                  variant="outline"
                  size="sm"
                  onClick={() => applyStructure(preset.structure, isEn ? (PRESET_EN[preset.id]?.title ?? preset.titleBn) : preset.titleBn)}
                >
                  {isEn ? (PRESET_EN[preset.id]?.name ?? preset.nameBn) : preset.nameBn}
                </Button>
              ))}
              <Button variant="outline" size="sm" onClick={() => setPickerOpen(true)}>
                {tr({ bn: 'প্রশ্ন খুঁজে বাছুন', en: 'Search & pick questions' })}
              </Button>
            </div>
            <label style={{ fontSize: 13, display: 'block', marginBottom: 12 }}>
              {tr({ bn: 'কাঠিন্য স্তর', en: 'Difficulty level' })}
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as QpgDifficulty)}
                style={fieldStyle()}
                aria-label={tr({ bn: 'কাঠিন্য স্তর', en: 'Difficulty level' })}
              >
                <option value="all">{tr({ bn: 'সবগুলো', en: 'All' })}</option>
                <option value="easy">{tr({ bn: 'সহজ', en: 'Easy' })}</option>
                <option value="medium">{tr({ bn: 'মাঝারি', en: 'Medium' })}</option>
                <option value="hard">{tr({ bn: 'কঠিন', en: 'Hard' })}</option>
              </select>
            </label>
            <div className="qpg-grid2">
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'MCQ সংখ্যা (দেওয়া হবে)', en: 'MCQ count (given)' })}
                <ClearableNumberInput value={structure.mcqCount} min={0} max={200} onCommit={(n) => setStructure((p) => ({ ...p, mcqCount: n }))} style={fieldStyle()} />
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'MCQ প্রতি প্রশ্নের নম্বর', en: 'MCQ marks per question' })}
                <ClearableNumberInput value={structure.mcqMarks} min={1} max={10} onCommit={(n) => setStructure((p) => ({ ...p, mcqMarks: n }))} style={fieldStyle()} />
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'MCQ উত্তর দিতে হবে (০ = সবগুলো)', en: 'MCQ to answer (0 = all)' })}
                <ClearableNumberInput value={structure.mcqAnswerCount} min={0} max={200} onCommit={(n) => setStructure((p) => ({ ...p, mcqAnswerCount: n }))} style={fieldStyle()} />
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'সৃজনশীল (CQ) সংখ্যা (দেওয়া হবে)', en: 'Creative (CQ) count (given)' })}
                <ClearableNumberInput value={structure.cqCount} min={0} max={50} onCommit={(n) => setStructure((p) => ({ ...p, cqCount: n }))} style={fieldStyle()} />
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'CQ প্রতি প্রশ্নের নম্বর', en: 'CQ marks per question' })}
                <ClearableNumberInput value={structure.cqMarks} min={1} max={20} onCommit={(n) => setStructure((p) => ({ ...p, cqMarks: n }))} style={fieldStyle()} />
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'CQ উত্তর দিতে হবে (০ = সবগুলো; যেমন ১১টির মধ্যে ৭টি)', en: 'CQ to answer (0 = all; e.g. 7 of 11)' })}
                <ClearableNumberInput value={structure.cqAnswerCount} min={0} max={50} onCommit={(n) => setStructure((p) => ({ ...p, cqAnswerCount: n }))} style={fieldStyle()} />
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'সময় (মিনিট)', en: 'Time (minutes)' })}
                <ClearableNumberInput value={structure.timeMinutes} min={0} max={600} onCommit={(n) => setStructure((p) => ({ ...p, timeMinutes: n }))} style={fieldStyle()} />
              </label>
            </div>
            <p style={{ fontSize: 13, margin: '10px 0' }}>
              {qpgStructureTotalMarks(structure) > 0 ? (
                <>
                  {tr({ bn: 'পূর্ণমান (স্বয়ংক্রিয়):', en: 'Full marks (automatic):' })} <strong>{qpgStructureTotalMarks(structure)}</strong>
                </>
              ) : (
                tr({ bn: 'কাঠামো বেছে নিলে এখানে পূর্ণমান দেখাবে।', en: 'Choose a structure and the full marks will show here.' })
              )}
              {structure.cqAnswerCount > 0 && structure.cqAnswerCount < structure.cqCount
                ? (isEn ? ` — marks counted for ${structure.cqAnswerCount} of ${structure.cqCount} creative questions` : ` — সৃজনশীল ${structure.cqCount}টির মধ্যে ${structure.cqAnswerCount}টির নম্বর ধরা হয়েছে`)
                : ''}
              {structure.mcqAnswerCount > 0 && structure.mcqAnswerCount < structure.mcqCount
                ? (isEn ? ` — marks counted for ${structure.mcqAnswerCount} of ${structure.mcqCount} MCQ` : ` — MCQ ${structure.mcqCount}টির মধ্যে ${structure.mcqAnswerCount}টির নম্বর ধরা হয়েছে`)
                : ''}
            </p>
            <Button onClick={() => applyStructure(structure)} disabled={structure.mcqCount + structure.cqCount === 0}>
              {tr({ bn: 'এই কাঠামো বসান', en: 'Apply this structure' })}
            </Button>
          </Card>
            </>
          ) : null}
          {activeTab === 'header' ? (
            <>
      {/* Step 7 — Paper setup (FREE, always editable) */}
      {(selectedQuestions.length > 0 || (stream === 'job_admission' && jobAvailable.length > 0)) &&
      paper === null ? (
        <Card style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>
            {tr({ bn: '৭. পেপারের লেখা ঠিক করুন (ফ্রি — সব লেখা বদলানো যায়)', en: '7. Set the paper text (free — all text can be changed)' })}
          </h2>
          <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 12px' }}>
            {tr({
              bn: 'শিক্ষকরা অনেক সময় সরাসরি পরীক্ষার পেপার বানান, শুধু মডেল টেস্ট নয় — তাই পেপারে কোনো লেখা আটকানো (locked) নেই। নিচের সব ঘর বদলানো যায়; যেমন শিরোনামে “বার্ষিক পরীক্ষা ২০২৬” লেখা যাবে। ফ্রি: পরীক্ষার শিরোনাম, প্রতিষ্ঠানের নাম, ঠিকানা ও নীতিবাক্য (মটো), বিষয়, শ্রেণি, তারিখ, নম্বর, সময়, নির্দেশনা, বিভাগের শিরোনাম। Pro (তালাবদ্ধ): ফন্ট, কলাম, স্পেসিং, ডিভাইডার স্টাইল, কাস্টম লোগো, Answer Key শিট।',
              en: 'Teachers often make the actual exam paper, not just a model test — so no text in the paper is locked. Every field below can be changed; for example the title can say “Annual Exam 2026”. Free: exam title, institution name, address and motto, subject, class, date, marks, time, instructions, section heading. Pro (locked): fonts, columns, spacing, divider style, custom logo, Answer Key sheet.',
            })}{' '}
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setOverrides({});
                setTemplateId('');
              }}
            >
              {tr({ bn: 'স্বয়ংক্রিয় মান ফেরান (সব ঘর ডিফল্টে)', en: 'Restore automatic values (all fields to default)' })}
            </Button>
          </p>
          <label style={{ fontSize: 13, display: 'block', marginBottom: 12 }}>
            {tr({ bn: 'টেমপ্লেট (নামকরা পেপার — তৈরির আগে বেছে নিন)', en: 'Template (named paper — choose before creating)' })}
            <select
              value={templateId}
              onChange={(e) => applyTemplate(e.target.value)}
              style={fieldStyle()}
            >
              <option value="">{tr({ bn: 'টেমপ্লেট ছাড়া (নিজের মতো করে)', en: 'No template (your own way)' })}</option>
              {QPG_PAPER_TEMPLATES.map((t) => (
                <option key={t.id} value={t.id}>
                  {isEn ? t.nameEn : `${t.nameBn} (${t.nameEn})`}
                </option>
              ))}
            </select>
          </label>
          <p style={{ fontSize: 12, color: 'var(--muted)', margin: '-6px 0 12px' }}>
            {tr({ bn: 'টেমপ্লেট শুধু শিরোনাম, নির্দেশনা ও বিভাগের শিরোনাম বসিয়ে দেয় — সব ঘর পরে বদলানো যায়।', en: 'A template only fills in the title, instructions and section heading — every field can be changed afterwards.' })}
          </p>
          <div className="qpg-grid2">
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'পরীক্ষার শিরোনাম', en: 'Exam title' })}
              <input
                type="text"
                value={setup.title}
                onChange={(e) => setOverride('title', e.target.value)}
                style={fieldStyle()}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'প্রতিষ্ঠানের নাম', en: 'Institution name' })}
              <input
                type="text"
                value={setup.institutionName}
                onChange={(e) => setOverride('institutionName', e.target.value)}
                placeholder={tr({ bn: 'যেমন: কক্সবাজার সরকারি উচ্চ বিদ্যালয়', en: 'e.g. Cox’s Bazar Government High School' })}
                style={fieldStyle()}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'প্রতিষ্ঠানের ঠিকানা', en: 'Institution address' })}
              <input
                type="text"
                value={setup.institutionAddress}
                onChange={(e) => setOverride('institutionAddress', e.target.value)}
                placeholder={tr({ bn: 'যেমন: কক্সবাজার সদর, কক্সবাজার', en: 'e.g. Cox’s Bazar Sadar, Cox’s Bazar' })}
                style={fieldStyle()}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'প্রতিষ্ঠানের নীতিবাক্য (মটো)', en: 'Institution motto' })}
              <input
                type="text"
                value={setup.institutionMotto}
                onChange={(e) => setOverride('institutionMotto', e.target.value)}
                placeholder={tr({ bn: 'যেমন: জ্ঞানই শক্তি', en: 'e.g. Knowledge is power' })}
                style={fieldStyle()}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'বিষয়', en: 'Subject' })}
              <input
                type="text"
                value={setup.subject}
                onChange={(e) => setOverride('subject', e.target.value)}
                style={fieldStyle()}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'শ্রেণি / পরীক্ষা', en: 'Class / exam' })}
              <input
                type="text"
                value={setup.classLabel}
                onChange={(e) => setOverride('classLabel', e.target.value)}
                style={fieldStyle()}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'তারিখ', en: 'Date' })}
              <input
                type="date"
                value={setup.examDate}
                onChange={(e) => setOverride('examDate', e.target.value)}
                style={fieldStyle()}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'পূর্ণমান', en: 'Full marks' })}
              <ClearableNumberInput
                value={setup.totalMarks}
                min={1}
                onCommit={(n) => setOverride('totalMarks', n)}
                style={fieldStyle()}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'সময় (মিনিট)', en: 'Time (minutes)' })}
              <ClearableNumberInput
                value={setup.timeMinutes}
                min={5}
                onCommit={(n) => setOverride('timeMinutes', n)}
                style={fieldStyle()}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'বিভাগের শিরোনাম', en: 'Section heading' })}
              <input
                type="text"
                value={setup.sectionHeading}
                onChange={(e) => setOverride('sectionHeading', e.target.value)}
                style={fieldStyle()}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'বিষয় কোড (Subject Code — হেডারে দেখাবে)', en: 'Subject code (shows in the header)' })}
              <input
                type="text"
                value={setup.subjectCode}
                onChange={(e) => setOverride('subjectCode', e.target.value)}
                placeholder={tr({ bn: 'যেমন: 101', en: 'e.g. 101' })}
                style={fieldStyle()}
              />
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'সেট কোড (Set Code — প্রশ্নের ক্রম বদলে যায়)', en: 'Set code (changes the question order)' })}
              <select
                value={setCode}
                onChange={(e) => setSetCode(e.target.value as '' | QpgSetCode)}
                style={fieldStyle()}
              >
                <option value="">{tr({ bn: 'একক সেট (মূল ক্রম)', en: 'Single set (original order)' })}</option>
                {QPG_SET_CODES.map((c) => (
                  <option key={c} value={c}>
                    {tr({ bn: 'সেট', en: 'Set' })} {c}
                  </option>
                ))}
              </select>
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'পেপারের ভাষা (ছাপার হেডার/নির্দেশনার লেবেল)', en: 'Paper language (printed header/instruction labels)' })}
              <select
                value={setup.paperLanguage ?? 'bn'}
                onChange={(e) => setOverride('paperLanguage', e.target.value as QpgPaperLanguage)}
                style={fieldStyle()}
              >
                <option value="bn">{tr({ bn: 'বাংলা (বিষয়, শ্রেণি, পূর্ণমান…)', en: 'Bangla (বিষয়, শ্রেণি, পূর্ণমান…)' })}</option>
                <option value="en">English (Subject, Class, Full Marks…)</option>
              </select>
            </label>
            <label style={{ fontSize: 13 }}>
              {tr({ bn: 'সিড (Seed — একই seed-এ একই সেট আবার তৈরি হয়)', en: 'Seed (the same seed recreates the same set)' })}
              <ClearableNumberInput
                value={seed}
                min={0}
                onCommit={setSeed}
                style={fieldStyle()}
              />
            </label>
          </div>
          <p style={{ fontSize: 12, color: 'var(--muted)', margin: '8px 0 0' }}>
            {tr({
              bn: 'সেট ক/খ/গ/ঘ: একই প্রশ্ন, প্রতিটি সেটে আলাদা ক্রম + মিলে যাওয়া Answer Key। Seed লিখে রাখুন — একই seed বসালে একই সেট আবার তৈরি হয়। ইউনিক সেট: একই প্রশ্ন দিয়ে ভিন্ন ভিন্ন সেট তৈরি হয় — নতুন প্রশ্ন বানানো হয় না। Answer Key শিট আলাদা করে Pro-তে পাওয়া যায়।',
              en: 'Sets A/B/C/D: the same questions, a different order in each set + a matching Answer Key. Write the seed down — entering the same seed recreates the same set. Unique sets: different sets are made from the same questions — no new questions are invented. The Answer Key sheet is available separately with Pro.',
            })}
          </p>
          <label style={{ fontSize: 13, display: 'block', marginTop: 12 }}>
            <input
              type="checkbox"
              checked={includeOmrSheet}
              disabled={
                selectedQuestions.length > 0 &&
                !selectedQuestions.some((q) => q.type === 'mcq')
              }
              onChange={(e) => setIncludeOmrSheet(e.target.checked)}
            />{' '}
            {tr({
              bn: 'OMR Bubble Sheet সংযুক্ত করুন (ফ্রি — জলছাপসহ আসবে; Pro পেপারে পরিষ্কার আসে। OMR যাচাই সম্পূর্ণ ফ্রি —',
              en: 'Attach an OMR Bubble Sheet (free — comes watermarked; clean on Pro papers. OMR checking is completely free — check on the',
            })}{' '}
            <Link to="/omr-evaluator">{tr({ bn: 'OMR মূল্যায়ন', en: 'OMR Evaluator' })}</Link>
            {tr({ bn: ' পাতায় যাচাই করুন।)', en: ' page.)' })}
            {selectedQuestions.length > 0 &&
            !selectedQuestions.some((q) => q.type === 'mcq')
              ? tr({ bn: ' (শুধু MCQ পেপারে প্রযোজ্য — সৃজনশীল (CQ) প্রশ্নের OMR হয় না।)', en: ' (Applies to MCQ papers only — Creative (CQ) questions have no OMR.)' })
              : ''}
          </label>
          <label style={{ fontSize: 13, display: 'block', marginTop: 8 }}>
            <input
              type="checkbox"
              checked={setup.pageNumbers ?? false}
              onChange={(e) => setOverride('pageNumbers', e.target.checked)}
            />{' '}
            {tr({ bn: 'পাতার নম্বর দেখান (প্রতি পাতায় “পাতা N / মোট” — ফ্রি)', en: 'Show page numbers (“Page N / total” on every page — free)' })}
          </label>
          <p style={{ fontSize: 12, color: 'var(--muted)', margin: '8px 0 0' }}>
            {tr({ bn: 'ড্রাফট স্বয়ংক্রিয়ভাবে সংরক্ষিত হয় — রিফ্রেশ করলেও এই সেটআপ হারাবে না।', en: 'The draft is saved automatically — this setup will not be lost on refresh.' })}{' '}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                clearQpgDraft();
                setOverrides({});
                setSelectedIds(availableQuestions.map((q) => q.id));
              }}
            >
              {tr({ bn: 'ড্রাফট মুছে ফেলুন', en: 'Delete draft' })}
            </Button>
          </p>
          <label style={{ fontSize: 13, display: 'block', marginTop: 12 }}>
            {tr({ bn: 'নির্দেশনা', en: 'Instructions' })}
            <textarea
              value={setup.instructions}
              onChange={(e) => setOverride('instructions', e.target.value)}
              rows={3}
              style={fieldStyle()}
            />
          </label>
          <div style={{ marginTop: 12 }}>
            <AlertBox tone={standardCheck.passes ? 'ok' : 'error'}>
              <strong>{tr({ bn: 'মান যাচাই (Standard Checker): ', en: 'Standard Checker: ' })}</strong>
              {isEn
                ? standardCheck.passes
                  ? `Standard check passed — every section has enough ${stream === 'job_admission' && jobMode !== 'practice' ? 'BCS English' : 'practice'} questions and the full marks match.`
                  : `Standard check did not pass — ${standardCheck.sections.filter((x) => !x.sufficient).length} section(s) do not have enough questions.${standardCheck.marksMatch ? '' : ` Full marks do not match (computed ${standardCheck.computedMarks}, written ${standardCheck.declaredMarks}).`}`
                : standardCheck.summaryBn}
              {standardCheck.sections.map((s) => (
                <div key={s.headingBn} style={{ fontSize: 13, marginTop: 4 }}>
                  {s.sufficient ? '✓' : '⚠'}{' '}
                  {isEn
                    ? s.requested === 0
                      ? `${s.headingBn}: no questions — take at least 1 question.`
                      : s.shortfall > 0
                        ? `${s.headingBn}: ${s.available} ${stream === 'job_admission' && jobMode !== 'practice' ? 'BCS English' : 'practice'} questions available, ${s.requested} requested — short by ${s.shortfall}.`
                        : `${s.headingBn}: ${s.requested} questions — enough ${stream === 'job_admission' && jobMode !== 'practice' ? 'BCS English' : 'practice'} questions available.`
                    : s.messageBn}
                </div>
              ))}
              {!standardCheck.marksMatch ? (
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  {isEn
                    ? `Computed full marks ${standardCheck.computedMarks}, written ${standardCheck.declaredMarks} — fix the “Full marks” field above. The paper can still be created without passing the check — but it will not be balanced.`
                    : `হিসাব করা পূর্ণমান ${standardCheck.computedMarks}, লেখা আছে ${standardCheck.declaredMarks} — উপরের “পূর্ণমান” ঘরটি ঠিক করুন। যাচাই পাস না হলেও পেপার তৈরি করা যাবে — তবে পেপারটি ভারসাম্যপূর্ণ হবে না।`}
                </div>
              ) : null}
            </AlertBox>
          </div>
          <div style={{ marginTop: 12 }}>
            {stream === 'job_admission' && jobMode === 'practice' ? (
              <Button
                onClick={generatePracticeSection}
                disabled={practiceLoading || practiceQuestions.length === 0}
              >
                {tr({ bn: 'অনুশীলন পেপার তৈরি করুন', en: 'Create practice paper' })}
              </Button>
            ) : stream === 'job_admission' ? (
              <Button onClick={generateModelSection} disabled={jobAvailable.length === 0}>
                {tr({ bn: 'সেকশন পেপার তৈরি করুন', en: 'Create section paper' })}
              </Button>
            ) : (
              <Button id="qpg-generate-btn" onClick={generateChapterPaper} disabled={selectedQuestions.length === 0 && customQuestions.length === 0}>
                {isEn
                  ? `Create question paper (${selectedQuestions.length} questions)`
                  : `প্রশ্নপত্র তৈরি করুন (${selectedQuestions.length}টি প্রশ্ন)`}
              </Button>
            )}
          </div>
        </Card>
      ) : null}


          {paper !== null ? (
            <Card style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 13, margin: 0 }}>
                {tr({
                  bn: 'পেপার তৈরি হয়েছে — ডানদিকে প্রিভিউ ও মানবণ্টন সম্পাদক আছে। হেডার বদলাতে “নতুন পেপার” দিয়ে আবার শুরু করুন, অথবা সম্পাদকে শিরোনাম/নির্দেশনা বদলে “প্রয়োগ করুন” চাপুন।',
                  en: 'The paper is created — the preview and marks-distribution editor are on the right. To change the header, start again with “New paper”, or change the title/instructions in the editor and press “Apply”.',
                })}
              </p>
            </Card>
          ) : selectedQuestions.length === 0 && customQuestions.length === 0 ? (
            <Card style={{ marginBottom: 16 }}>
              <p style={{ fontSize: 13, margin: 0 }}>
                {tr({
                  bn: 'আগে “২. অধ্যায় ও ধরন” ট্যাবে অধ্যায় বেছে প্রশ্ন নির্বাচন করুন — তারপর হেডারের ঘরগুলো এখানে আসবে। এক ক্লিকে দেখতে উপরের “ডেমো প্রশ্নপত্র” চাপুন।',
                  en: 'First choose chapters and select questions in the “2. Chapters & type” tab — then the header fields will appear here. For a one-click look, press “Demo paper” above.',
                })}
              </p>
            </Card>
          ) : null}
            </>
          ) : null}
          {activeTab === 'custom' ? (
            <>
          <Card style={{ marginBottom: 16 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>{tr({ bn: 'নিজের প্রশ্ন যোগ করুন (শুধু এই পেপারে)', en: 'Add your own questions (only in this paper)' })}</h2>
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 10px' }}>
              {isEn
                ? `Your own MCQ or creative (with stimulus) questions will appear only in this paper — they do not go into the question bank. Questions added: ${customQuestions.length}. To format, write **bold**, *italic*, __underline__, ==highlight==.`
                : `নিজের বানানো MCQ বা সৃজনশীল (উদ্দীপকসহ) প্রশ্ন এই পেপারেই আসবে — প্রশ্নব্যাংকে যাবে না। যোগ করা প্রশ্ন: ${customQuestions.length}টি। সাজাতে চাইলে লিখুন **মোটা**, *বাঁকা*, __আন্ডারলাইন__, ==হাইলাইট==।`}
            </p>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
              <Button size="sm" variant={customKind === 'mcq' ? 'primary' : 'outline'} onClick={() => setCustomKind('mcq')}>MCQ</Button>
              <Button size="sm" variant={customKind === 'cq' ? 'primary' : 'outline'} onClick={() => setCustomKind('cq')}>{tr({ bn: 'সৃজনশীল (CQ)', en: 'Creative (CQ)' })}</Button>
              <Button size="sm" variant={customKind === 'short' ? 'primary' : 'outline'} onClick={() => setCustomKind('short')}>{tr({ bn: 'সংক্ষিপ্ত', en: 'Short' })}</Button>
              <Button size="sm" variant={customKind === 'written' ? 'primary' : 'outline'} onClick={() => setCustomKind('written')}>{tr({ bn: 'রচনামূলক', en: 'Written' })}</Button>
              <Button size="sm" variant={customKind === 'fill' ? 'primary' : 'outline'} onClick={() => setCustomKind('fill')}>{tr({ bn: 'শূন্যস্থান', en: 'Fill in the blank' })}</Button>
              <Button size="sm" variant={customKind === 'true-false' ? 'primary' : 'outline'} onClick={() => setCustomKind('true-false')}>{tr({ bn: 'সত্য/মিথ্যা', en: 'True/False' })}</Button>
              <Button size="sm" variant={customKind === 'matching' ? 'primary' : 'outline'} onClick={() => setCustomKind('matching')}>{tr({ bn: 'মিলকরণ', en: 'Matching' })}</Button>
            </div>
            {customKind !== 'mcq' && customKind !== 'cq' ? (
              <>
                <label style={{ fontSize: 13, display: 'block' }}>
                  {customKind === 'fill'
                    ? tr({ bn: 'বাক্য (শূন্যস্থানে ____ দিন)', en: 'Sentence (put ____ in the blank)' })
                    : customKind === 'matching'
                      ? tr({ bn: 'নির্দেশনা (ঐচ্ছিক — না লিখলে “বাম পাশের সঙ্গে ডান পাশ মেলাও।”)', en: 'Instruction (optional — if empty, “Match the left side with the right side.”)' })
                      : tr({ bn: 'প্রশ্ন', en: 'Question' })}
                  <input type="text" value={customText} onChange={(e) => setCustomText(e.target.value)} style={fieldStyle()} />
                </label>
                {customKind === 'matching' ? (
                  <label style={{ fontSize: 13, display: 'block', marginTop: 8 }}>
                    {tr({ bn: 'জোড়াগুলো — প্রতি লাইনে একটি: বাম পাশ | ডান পাশ (ডান পাশ ছাপার সময় এলোমেলো ক্রমে আসবে; সঠিক জোড়া শুধু উত্তরপত্রে থাকবে)', en: 'The pairs — one per line: left side | right side (the right side prints in shuffled order; the correct pairs stay only in the answer key)' })}
                    <textarea
                      value={customMatchingPairs}
                      onChange={(e) => setCustomMatchingPairs(e.target.value)}
                      rows={5}
                      placeholder={isEn ? 'Dhaka | Capital of Bangladesh\nPadma | A river' : 'ঢাকা | বাংলাদেশের রাজধানী\nপদ্মা | একটি নদী'}
                      style={fieldStyle()}
                    />
                  </label>
                ) : null}
                {customKind === 'true-false' ? (
                  <label style={{ fontSize: 13, display: 'block', marginTop: 8, maxWidth: 220 }}>
                    {tr({ bn: 'সঠিক উত্তর', en: 'Correct answer' })}
                    <select value={customTfAnswer} onChange={(e) => setCustomTfAnswer(e.target.value as 'A' | 'B')} style={fieldStyle()}>
                      <option value="A">{tr({ bn: 'সত্য', en: 'True' })}</option>
                      <option value="B">{tr({ bn: 'মিথ্যা', en: 'False' })}</option>
                    </select>
                  </label>
                ) : null}
              </>
            ) : customKind === 'mcq' ? (
              <>
                <label style={{ fontSize: 13, display: 'block' }}>
                  {tr({ bn: 'প্রশ্ন', en: 'Question' })}
                  <input type="text" value={customText} onChange={(e) => setCustomText(e.target.value)} style={fieldStyle()} />
                </label>
                <div className="qpg-grid2" style={{ marginTop: 8 }}>
                  {customOptions.map((o, i) => (
                    <label key={i} style={{ fontSize: 13 }}>
                      {tr({ bn: 'অপশন', en: 'Option' })} {['A', 'B', 'C', 'D'][i]}
                      <input
                        type="text"
                        value={o}
                        onChange={(e) => setCustomOptions((prev) => prev.map((x, j) => (j === i ? e.target.value : x)))}
                        style={fieldStyle()}
                      />
                    </label>
                  ))}
                </div>
                <label style={{ fontSize: 13, display: 'block', marginTop: 8, maxWidth: 220 }}>
                  {tr({ bn: 'সঠিক উত্তর', en: 'Correct answer' })}
                  <select value={customCorrect} onChange={(e) => setCustomCorrect(e.target.value as 'A' | 'B' | 'C' | 'D')} style={fieldStyle()}>
                    {(['A', 'B', 'C', 'D'] as const).map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <>
                <label style={{ fontSize: 13, display: 'block' }}>
                  {tr({ bn: 'উদ্দীপক (প্যাসেজ)', en: 'Stimulus (passage)' })}
                  <textarea value={customStem} onChange={(e) => setCustomStem(e.target.value)} rows={3} style={fieldStyle()} />
                </label>
                {customParts.map((part, i) => (
                  <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'end', marginTop: 8 }}>
                    <label style={{ fontSize: 13, flex: 1 }}>
                      {tr({ bn: 'অংশ', en: 'Part' })} {['ক', 'খ', 'গ', 'ঘ'][i]}
                      <input
                        type="text"
                        value={part}
                        onChange={(e) => setCustomParts((prev) => prev.map((x, j) => (j === i ? e.target.value : x)))}
                        style={fieldStyle()}
                      />
                    </label>
                    <label style={{ fontSize: 13, width: 92 }}>
                      {tr({ bn: 'নম্বর', en: 'Marks' })}
                      <ClearableNumberInput
                        value={customPartMarks[i]}
                        min={1}
                        max={20}
                        onCommit={(n) => setCustomPartMarks((prev) => prev.map((x, j) => (j === i ? n : x)))}
                        style={fieldStyle()}
                      />
                    </label>
                  </div>
                ))}
              </>
            )}
            <label style={{ fontSize: 13, display: 'block', marginTop: 8 }}>
              {tr({ bn: 'উত্তর / ব্যাখ্যা (ঐচ্ছিক — শুধু উত্তরপত্রে আসবে, প্রশ্নপত্রে নয়)', en: 'Answer / explanation (optional — appears only in the answer key, not in the question paper)' })}
              <textarea value={customExplanation} onChange={(e) => setCustomExplanation(e.target.value)} rows={2} style={fieldStyle()} />
            </label>
            {paper && editorSections.length > 0 ? (
              <label style={{ fontSize: 13, display: 'block', marginTop: 8, maxWidth: 320 }}>
                {tr({ bn: 'বিভাগ', en: 'Section' })}
                <select value={customSectionId || editorSections[0]?.id || ''} onChange={(e) => setCustomSectionId(e.target.value)} style={fieldStyle()}>
                  {editorSections.map((sec, i) => (
                    <option key={sec.id} value={sec.id}>{tr({ bn: 'বিভাগ', en: 'Section' })} {i + 1}: {sec.headingBn}</option>
                  ))}
                </select>
              </label>
            ) : null}
            {customError ? <p style={{ fontSize: 13, color: 'var(--danger, #b00020)' }}>{customError}</p> : null}
            <div style={{ marginTop: 10 }}>
              <Button variant="outline" onClick={addCustomQuestion}>{tr({ bn: 'প্রশ্নটি যোগ করুন', en: 'Add this question' })}</Button>
              <span style={{ fontSize: 12, color: 'var(--muted)', marginLeft: 8 }}>
                {paper ? tr({ bn: 'যোগ করার পর ডানদিকের সম্পাদকে “প্রয়োগ করুন” চাপলে প্রিভিউতে আসবে।', en: 'After adding, press “Apply” in the editor on the right and it will appear in the preview.' }) : tr({ bn: 'পেপার তৈরি করলে এই প্রশ্নগুলোও আসবে।', en: 'These questions will also appear when you create the paper.' })}
              </span>
            </div>
            {customQuestions.length > 0 ? (
              <div style={{ marginTop: 12 }}>
                {customQuestions.map((q) => (
                  <div key={q.id} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontSize: 13, flex: 1 }}>
                      {q.type === 'cq' ? tr({ bn: 'সৃজনশীল: ', en: 'Creative: ' }) : q.id.includes('-matching-') ? tr({ bn: 'মিলকরণ: ', en: 'Matching: ' }) : q.type === 'short' ? tr({ bn: 'সংক্ষিপ্ত: ', en: 'Short: ' }) : q.type === 'written' ? tr({ bn: 'রচনামূলক: ', en: 'Written: ' }) : 'MCQ: '}<QpgRichText text={q.questionText} rich={qpgRichEnabled(q)} />
                    </span>
                    <Button size="sm" variant="ghost" onClick={() => setCustomQuestions((prev) => prev.filter((x) => x.id !== q.id))}>
                      {tr({ bn: 'সরান', en: 'Remove' })}
                    </Button>
                  </div>
                ))}
              </div>
            ) : null}
            <h3 style={{ margin: '16px 0 6px', fontSize: 15 }}>{tr({ bn: 'একসাথে অনেক প্রশ্ন যোগ করুন (Import)', en: 'Add many questions at once (Import)' })}</h3>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 8px' }}>
              {tr({ bn: 'প্রতি লাইনে: প্রশ্ন | অপশন১ | অপশন২ | অপশন৩ | অপশন৪ | সঠিক (A/B/C/D) — অথবা JSON তালিকা পেস্ট করুন।', en: 'Per line: question | option1 | option2 | option3 | option4 | correct (A/B/C/D) — or paste a JSON list.' })}
            </p>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              rows={4}
              placeholder={isEn ? 'What is the capital of Bangladesh? | Dhaka | Chattogram | Khulna | Rajshahi | A' : 'বাংলাদেশের রাজধানী কোনটি? | ঢাকা | চট্টগ্রাম | খুলনা | রাজশাহী | A'}
              style={fieldStyle()}
            />
            <div style={{ marginTop: 8 }}>
              <Button variant="outline" size="sm" onClick={importCustomQuestions}>{tr({ bn: 'Import করুন', en: 'Import' })}</Button>
            </div>
            {importMsg ? <p style={{ fontSize: 13, marginTop: 8 }}>{importMsg}</p> : null}
          </Card>
            </>
          ) : null}
          {activeTab === 'print' ? (
            <>
          <Card style={{ marginBottom: 16 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>{tr({ bn: 'প্রিন্টের বাড়তি সেটিং (ফ্রি)', en: 'Extra print settings (free)' })}</h2>
            <label style={{ fontSize: 13, display: 'block', marginTop: 8 }}>
              <input
                type="checkbox"
                checked={setup.studentInfoLines ?? false}
                onChange={(e) => setOverride('studentInfoLines', e.target.checked)}
              />{' '}
              {tr({ bn: 'শিক্ষার্থীর নাম / রোল / শাখার লাইন পেপারে দেখান', en: 'Show student name / roll / section lines in the paper' })}
            </label>
            <label style={{ fontSize: 13, display: 'block', marginTop: 8 }}>
              <input
                type="checkbox"
                checked={setup.showChapterTags ?? false}
                onChange={(e) => setOverride('showChapterTags', e.target.checked)}
              />{' '}
              {tr({ bn: 'অধ্যায়ের ট্যাগ প্রশ্নের পাশে দেখান (শুধু স্ক্রিনে — প্রিন্টে আসবে না)', en: 'Show chapter tags beside questions (screen only — not in print)' })}
            </label>
            <div className="qpg-grid2" style={{ marginTop: 10 }}>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'পাতার মার্জিন (mm, ১০–২৫)', en: 'Page margin (mm, 10–25)' })}
                <ClearableNumberInput
                  value={setup.marginMm ?? 12}
                  min={10}
                  max={25}
                  onCommit={(n) => setOverride('marginMm', n)}
                  style={fieldStyle()}
                />
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'নিজের জলছাপের লেখা (ঐচ্ছিক)', en: 'Your watermark text (optional)' })}
                <input
                  type="text"
                  value={setup.watermarkText ?? ''}
                  onChange={(e) => setOverride('watermarkText', e.target.value)}
                  placeholder={tr({ bn: 'যেমন: EDUVELTO MODEL TEST', en: 'e.g. EDUVELTO MODEL TEST' })}
                  style={fieldStyle()}
                />
              </label>
            </div>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: '8px 0 0' }}>
              {tr({
                bn: 'প্রিন্ট/PDF-এর নিচে “Created with Eduvelto.com” ও সেট ব্যাজ (সেট বাছলে) আসবে। মার্জিন/নাম-রোল/জলছাপ বদলালে পেপার আবার তৈরি বা “প্রয়োগ করুন” চাপলে প্রিভিউতে দেখা যাবে।',
                en: '“Created with Eduvelto.com” and the set badge (if a set is chosen) appear at the bottom of the print/PDF. After changing margin/name-roll/watermark, recreate the paper or press “Apply” to see it in the preview.',
              })}
            </p>
          <fieldset
            disabled={!proStatus.proUnlocked}
            style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, marginTop: 12 }}
          >
            <legend style={{ fontSize: 13, fontWeight: 700 }}>
              {tr({ bn: 'লেআউট', en: 'Layout' })} (Pro{proStatus.proUnlocked ? tr({ bn: ' — চালু', en: ' — on' }) : tr({ bn: ' — তালাবদ্ধ', en: ' — locked' })}) {proStatus.proUnlocked ? '' : '🔒'}
            </legend>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 8px' }}>
              {proStatus.proUnlocked
                ? tr({ bn: 'ফন্ট, কলাম, স্পেসিং ও ডিভাইডার বদলালে প্রিভিউ ও পরিষ্কার Pro PDF/DOCX-এ তা আসবে। ফ্রি জলছাপযুক্ত PDF-এ সবসময় সাধারণ লেআউট থাকবে।', en: 'Changing fonts, columns, spacing and divider will show in the preview and the clean Pro PDF/DOCX. The free watermarked PDF always keeps the standard layout.' })
                : tr({ bn: 'ফন্ট, কলাম, স্পেসিং ও ডিভাইডার Pro-তে — পেপারের লেখা (উপরের ঘরগুলো) ফ্রি, দেখতে কেমন হবে তা Pro।', en: 'Fonts, columns, spacing and divider are in Pro — the paper text (the fields above) is free; how it looks is Pro.' })}
            </p>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'কলাম', en: 'Columns' })}
                <select
                  value={layout.columns}
                  onChange={(e) => setLayout({ columns: e.target.value === '2' ? 2 : 1 })}
                  style={fieldStyle()}
                >
                  <option value={1}>{tr({ bn: '১ কলাম', en: '1 column' })}</option>
                  <option value={2}>{tr({ bn: '২ কলাম', en: '2 columns' })}</option>
                </select>
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'কলাম ডিভাইডার', en: 'Column divider' })}
                <select
                  value={layout.dividerStyle}
                  onChange={(e) => setLayout({ dividerStyle: e.target.value as QpgLayoutOptions['dividerStyle'] })}
                  style={fieldStyle()}
                >
                  <option value="line">{tr({ bn: 'লাইন', en: 'Line' })}</option>
                  <option value="double">{tr({ bn: 'ডাবল লাইন', en: 'Double line' })}</option>
                  <option value="none">{tr({ bn: 'নেই', en: 'None' })}</option>
                </select>
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'ফন্ট', en: 'Font' })}
                <select
                  value={layout.font}
                  onChange={(e) => setLayout({ font: e.target.value as QpgLayoutOptions['font'] })}
                  style={fieldStyle()}
                >
                  <option value="default">{tr({ bn: 'ডিফল্ট', en: 'Default' })}</option>
                  <option value="serif">Serif</option>
                  <option value="sans">Sans</option>
                </select>
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'ফন্ট সাইজ', en: 'Font size' })}
                <select
                  value={layout.fontSize}
                  onChange={(e) => setLayout({ fontSize: e.target.value as QpgLayoutOptions['fontSize'] })}
                  style={fieldStyle()}
                >
                  <option value="normal">{tr({ bn: 'সাধারণ', en: 'Normal' })}</option>
                  <option value="large">{tr({ bn: 'বড়', en: 'Large' })}</option>
                  <option value="small">{tr({ bn: 'ছোট', en: 'Small' })}</option>
                </select>
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'স্পেসিং', en: 'Spacing' })}
                <select
                  value={layout.spacing}
                  onChange={(e) => setLayout({ spacing: e.target.value as QpgLayoutOptions['spacing'] })}
                  style={fieldStyle()}
                >
                  <option value="compact">{tr({ bn: 'ঘন', en: 'Compact' })}</option>
                  <option value="normal">{tr({ bn: 'সাধারণ', en: 'Normal' })}</option>
                  <option value="relaxed">{tr({ bn: 'ফাঁকা', en: 'Relaxed' })}</option>
                </select>
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'প্রশ্ন / অপশন স্টাইল', en: 'Question / option style' })}
                <select
                  value={layout.optionStyle}
                  onChange={(e) => setLayout({ optionStyle: e.target.value as QpgLayoutOptions['optionStyle'] })}
                  style={fieldStyle()}
                >
                  <option value="latin">{tr({ bn: 'ডিফল্ট (A B C D)', en: 'Default (A B C D)' })}</option>
                  <option value="bangla">{tr({ bn: 'ক খ গ ঘ', en: 'Bangla (ক খ গ ঘ)' })}</option>
                  <option value="bangla-paren">{tr({ bn: 'বন্ধনীসহ (ক) (খ) (গ) (ঘ)', en: 'Bangla with brackets (ক) (খ) (গ) (ঘ)' })}</option>
                </select>
              </label>
            </div>
            {proStatus.proUnlocked ? (
              <div style={{ marginTop: 10 }}>
                <Button variant="outline" size="sm" onClick={() => setOverride('layout', QPG_DEFAULT_LAYOUT)}>
                  {tr({ bn: 'লেআউট ডিফল্টে ফেরান', en: 'Reset layout to default' })}
                </Button>
              </div>
            ) : null}
          </fieldset>
          </Card>

          <Card style={{ marginBottom: 16 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>{tr({ bn: 'সেভ করা প্রশ্নপত্র', en: 'Saved question papers' })}</h2>
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 10px' }}>
              {tr({
                bn: 'তৈরি পেপার নাম দিয়ে সেভ করে রাখুন, পরে আবার খুলে সম্পাদনা করুন। এগুলো শুধু এই অ্যাকাউন্টে সিঙ্ক এখনো নেই।',
                en: 'Save a created paper with a name, then reopen and edit it later. These are only on this device — account sync is not available yet.',
              })}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
              <input
                type="text"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder={paper ? paper.setup.title : tr({ bn: 'আগে পেপার তৈরি করুন', en: 'Create a paper first' })}
                style={{ ...fieldStyle(), maxWidth: 280, marginTop: 0 }}
              />
              <Button size="sm" disabled={!paper} onClick={saveCurrentPaper}>{tr({ bn: 'পেপার সেভ করুন', en: 'Save paper' })}</Button>
            </div>
            {savedPapers.length === 0 ? (
              <p style={{ fontSize: 13 }}>{tr({ bn: 'এখনো কোনো পেপার সেভ করা নেই।', en: 'No paper has been saved yet.' })}</p>
            ) : (
              savedPapers.map((entry) => (
                <div key={entry.id} style={{ border: '1px solid #eee', borderRadius: 8, padding: 10, marginBottom: 8 }}>
                  {renameId === entry.id ? (
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <input type="text" value={renameText} onChange={(e) => setRenameText(e.target.value)} style={{ ...fieldStyle(), maxWidth: 260, marginTop: 0 }} />
                      <Button size="sm" onClick={() => { persistSavedPapers(renameQpgSavedPaper(savedPapers, entry.id, renameText)); setRenameId(null); }}>{tr({ bn: 'সেভ', en: 'Save' })}</Button>
                      <Button size="sm" variant="ghost" onClick={() => setRenameId(null)}>{tr({ bn: 'বাতিল', en: 'Cancel' })}</Button>
                    </div>
                  ) : (
                    <>
                      <div style={{ fontSize: 14 }}><strong>{entry.name}</strong></div>
                      <div style={{ fontSize: 12, color: 'var(--muted)', margin: '2px 0 8px' }}>
                        {isEn
                          ? `${entry.paper.questions.length} questions • Full marks ${entry.paper.setup.totalMarks} • ${new Date(entry.savedAt).toLocaleDateString('en-GB')}`
                          : `${entry.paper.questions.length}টি প্রশ্ন • পূর্ণমান ${entry.paper.setup.totalMarks} • ${new Date(entry.savedAt).toLocaleDateString('bn-BD')}`}
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <Button size="sm" variant="outline" onClick={() => reopenSavedPaper(entry)}>{tr({ bn: 'খুলুন', en: 'Open' })}</Button>
                        <Button size="sm" variant="ghost" onClick={() => { setRenameId(entry.id); setRenameText(entry.name); }}>{tr({ bn: 'নাম বদলান', en: 'Rename' })}</Button>
                        <Button size="sm" variant="ghost" onClick={() => persistSavedPapers(duplicateQpgSavedPaper(savedPapers, entry.id, `saved-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`, new Date().toISOString()))}>{tr({ bn: 'কপি করুন', en: 'Copy' })}</Button>
                        <Button size="sm" variant="ghost" onClick={() => persistSavedPapers(deleteQpgSavedPaper(savedPapers, entry.id))}>{tr({ bn: 'মুছুন', en: 'Delete' })}</Button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </Card>

          <Card style={{ marginBottom: 16 }}>
            <h2 style={{ margin: '0 0 4px', fontSize: 16 }}>{tr({ bn: 'শেয়ার ও Export', en: 'Share & Export' })}</h2>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Button size="sm" variant="outline" disabled={!paper} onClick={() => void sharePaper()}>
                {tr({ bn: 'শেয়ার করুন (WhatsApp/Messenger)', en: 'Share (WhatsApp/Messenger)' })}
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={!paper}
                onClick={() => {
                  if (!paper) return;
                  const text = qpgShareText(paper, 'https://eduvelto.com/bn/question-paper-generator');
                  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
                }}
              >
                {tr({ bn: 'WhatsApp-এ পাঠান', en: 'Send on WhatsApp' })}
              </Button>
              <Button size="sm" variant="outline" disabled={!paper} onClick={() => paper && downloadTextFile('question-paper.json', qpgPaperExportJson(paper), 'application/json')}>
                JSON Export
              </Button>
              <Button size="sm" variant="outline" disabled={!paper} onClick={() => paper && downloadTextFile('question-paper.txt', qpgPaperExportText(paper), 'text/plain;charset=utf-8')}>
                Text Export
              </Button>
            </div>
            {shareMsg ? <p style={{ fontSize: 13, marginTop: 10 }}>{shareMsg}</p> : null}
            <h3 style={{ margin: '16px 0 6px', fontSize: 15 }}>{tr({ bn: 'ভুল উত্তর খাতা', en: 'Wrong-answer notebook' })}</h3>
            {mistakes.length === 0 ? (
              <p style={{ fontSize: 13 }}>{tr({ bn: 'অনলাইন পরীক্ষায় ভুল করা MCQ এখানে জমা হবে — পরে শুধু ভুলগুলো অনুশীলন করা যাবে।', en: 'MCQs answered wrong in the online exam collect here — later you can practise only the wrong ones.' })}</p>
            ) : (
              <>
                <p style={{ fontSize: 13 }}>{isEn ? `${mistakes.length} wrong questions are saved.` : `${mistakes.length}টি ভুল প্রশ্ন জমা আছে।`}</p>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <Button
                    size="sm"
                    onClick={() => {
                      setPracticeMode(true);
                      setExamAnswers({});
                      setExamSubmitted(false);
                      setExamSecondsLeft(Math.max(60, mistakes.length * 60));
                      setExamOpen(true);
                    }}
                  >
                    {tr({ bn: 'শুধু ভুলগুলো অনুশীলন করুন', en: 'Practise only the wrong ones' })}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setMistakes([]);
                      saveQpgMistakes([]);
                      setPracticeMode(false);
                    }}
                  >
                    {tr({ bn: 'খাতা মুছুন', en: 'Clear the notebook' })}
                  </Button>
                </div>
              </>
            )}
          </Card>
            </>
          ) : null}
        </div>
        <div className="qpg-workspace-right">
          {paper === null ? (
            <Card style={{ marginBottom: 16 }} className="qpg-no-print">
              <h2 style={{ margin: '0 0 8px', fontSize: 16 }}>{tr({ bn: 'A4 প্রিভিউ', en: 'A4 Preview' })}</h2>
              <div className="qpg-a4-placeholder">
                <div style={{ fontWeight: 700, fontSize: 16 }}>{setup.institutionName || tr({ bn: 'প্রতিষ্ঠানের নাম', en: 'Institution name' })}</div>
                <div style={{ fontWeight: 700, marginTop: 4 }}>{setup.title}</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>
                  {qpgPaperLabels(setup).subject}: {setup.subject} • {qpgPaperLabels(setup).classLabel}: {setup.classLabel} • {qpgPaperLabels(setup).fullMarks}: {setup.totalMarks} • {qpgPaperLabels(setup).time}: {setup.timeMinutes} {qpgPaperLabels(setup).minutes}
                  {setCode ? ` • ${qpgPaperLabels(setup).set} ${setCode}` : ''}
                </div>
                <hr style={{ border: 'none', borderTop: '2px solid #111', margin: '12px 0' }} />
                <p style={{ fontSize: 13, color: 'var(--ink-soft)' }}>
                  {isEn
                    ? `Selected questions: ${selectedQuestions.length}${customQuestions.length > 0 ? ` + ${customQuestions.length} of your own` : ''}. Set the chapters and structure on the left and press “Create question paper” — the full A4 paper will appear here. For a one-click look, press “Demo paper” above.`
                    : `নির্বাচিত প্রশ্ন: ${selectedQuestions.length}টি${customQuestions.length > 0 ? ` + নিজের ${customQuestions.length}টি` : ''}। বামদিকে অধ্যায় ও কাঠামো ঠিক করে “প্রশ্নপত্র তৈরি করুন” চাপলেই পুরো A4 পেপার এখানে আসবে। এক ক্লিকে দেখতে উপরের “ডেমো প্রশ্নপত্র” চাপুন।`}
                </p>
              </div>
            </Card>
          ) : null}
      {/* Smart Generation Progress Screen (UX feature, sprint 27 Nov
          2026): label 'Smart Engine', NEVER 'AI'. Every step is a
          REAL client step — selecting / building / rendering — driven
          by actual callbacks, never a fake animation. */}
      {genProgress !== null ? (
        <Card style={{ marginBottom: 16 }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 16 }}>{tr({ bn: 'Smart Engine — প্রশ্নপত্র তৈরি হচ্ছে', en: 'Smart Engine — creating the question paper' })}</h2>
          <ol style={{ fontSize: 14, margin: 0, paddingLeft: 20 }}>
            <li>
              {genProgress.phase === 'selecting' ? '⏳' : '✓'}{' '}
              {isEn
                ? `Selecting ${stream === 'job_admission' ? 'Job & Admission' : 'practice'} questions`
                : `${stream === 'job_admission' ? 'চাকরি ও ভর্তি' : 'অনুশীলন'} প্রশ্ন বাছাই`}
              {genProgress.phase === 'selecting' ? tr({ bn: ' — চলছে…', en: ' — in progress…' }) : ''}
            </li>
            <li>
              {genProgress.phase === 'selecting'
                ? '○'
                : genProgress.phase === 'building'
                  ? '⏳'
                  : '✓'}{' '}
              {tr({ bn: 'পেপার সাজানো', en: 'Arranging the paper' })}
              {genProgress.phase === 'building' ? tr({ bn: ' — চলছে…', en: ' — in progress…' }) : ''}
            </li>
            <li>
              {genProgress.phase === 'rendering' ? '⏳' : '○'} {tr({ bn: 'প্রিভিউ পাতা তৈরি', en: 'Creating preview pages' })}
              {genProgress.phase === 'rendering' && genProgress.totalPages > 0
                ? (isEn ? ` — ${genProgress.donePages}/${genProgress.totalPages} pages` : ` — ${genProgress.donePages}/${genProgress.totalPages} পাতা`)
                : genProgress.phase === 'rendering'
                  ? tr({ bn: ' — পাতা গোনা হচ্ছে…', en: ' — counting pages…' })
                  : ''}
            </li>
          </ol>
        </Card>
      ) : null}

      {/* Step 8 — Protected FULL preview + download (owner 25 Nov 19:03:
          every question visible; one image per A4 page, so the print
          path also paginates between questions, never mid-question) */}
      {paper !== null ? (
        <Card style={{ marginBottom: 16 }} className="qpg-print-area">
          <h2 className="qpg-no-print" style={{ margin: '0 0 8px', fontSize: 16 }}>
            {tr({ bn: '৮. প্রিভিউ (সুরক্ষিত — পুরো পেপার) ও ডাউনলোড', en: '8. Preview (protected — full paper) & download' })}
          </h2>
          <p className="qpg-no-print" style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 10px' }}>
            {isEn
              ? `${paper.setup.title} — ${paper.questions.length} questions • Full marks ${paper.setup.totalMarks} • ${paper.setup.timeMinutes} minutes • ${paper.patternLabelEn}`
              : `${paper.setup.title} — ${paper.questions.length}টি প্রশ্ন • পূর্ণমান ${paper.setup.totalMarks} • ${paper.setup.timeMinutes} মিনিট • ${paper.patternLabelBn}`}
          </p>
          {reviewQpgPaper(paper).warningsBn.length > 0 ? (
            <div className="qpg-no-print" style={{ marginBottom: 12 }}>
              <AlertBox tone="info">
                <strong>{tr({ bn: 'শিক্ষকের যাচাই (ছাপার আগে দেখে নিন — বাধ্যতামূলক নয়):', en: 'Teacher check (look before printing — not compulsory):' })}</strong>
                {reviewQpgPaper(paper).warningsBn.map((w) => (
                  <div key={w} style={{ fontSize: 13, marginTop: 4 }}>⚠ {isEn ? warningEn(w) : w}</div>
                ))}
              </AlertBox>
            </div>
          ) : null}

          {/* Multi-section মানবণ্টন editor (comparison fixes, G2+G3):
              the paper is a list of sections — each with its own
              heading, type, marks and answer-count. All edits below
              are staged and applied together by "প্রয়োগ করুন". */}
          <div className="qpg-no-print" style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, marginBottom: 12 }}>
            <h3 style={{ margin: '0 0 4px', fontSize: 15 }}>
              {tr({ bn: 'মানবণ্টন সম্পাদক — পেপার তৈরি হওয়ার পরেও বদলানো যায়', en: 'Marks-distribution editor — can be changed even after the paper is created' })}
            </h3>
            <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 10px' }}>
              {isEn
                ? `The paper is split into ${editorSections.length} sections — each section’s heading / type / marks per question / answers required can be changed separately; full marks are calculated automatically (section questions × marks per question). Questions can be added only from the ${stream === 'job_admission' ? 'Job & Admission' : 'practice'} extra questions. All changes below enter the paper when you press “Apply”.`
                : `পেপারটি ${editorSections.length}টি বিভাগে ভাগ করা — প্রতিটি বিভাগের শিরোনাম / ধরন / প্রতি প্রশ্নের নম্বর / উত্তর দিতে হবে আলাদা করে বদলানো যায়; পূর্ণমান স্বয়ংক্রিয়ভাবে হিসাব হয় (বিভাগের প্রশ্ন × প্রতি প্রশ্নের নম্বর)। প্রশ্ন যোগ করা যায় শুধু ${stream === 'job_admission' ? 'চাকরি ও ভর্তি' : 'অনুশীলন'} অতিরিক্ত প্রশ্ন থেকে। নিচের সব পরিবর্তন “প্রয়োগ করুন” চাপলে পেপারে আসবে।`}
            </p>
            <div className="qpg-grid2">
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'পরীক্ষার শিরোনাম', en: 'Exam title' })}
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  style={fieldStyle()}
                />
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'সময় (মিনিট)', en: 'Time (minutes)' })}
                <ClearableNumberInput
                  value={editTimeMinutes}
                  min={5}
                  onCommit={setEditTimeMinutes}
                  style={fieldStyle()}
                />
              </label>
              <label style={{ fontSize: 13 }}>
                {tr({ bn: 'পেপারের ভাষা (ছাপার লেবেল)', en: 'Paper language (printed labels)' })}
                <select
                  value={editPaperLanguage}
                  onChange={(e) => setEditPaperLanguage(e.target.value as QpgPaperLanguage)}
                  style={fieldStyle()}
                >
                  <option value="bn">{tr({ bn: 'বাংলা', en: 'Bangla' })}</option>
                  <option value="en">English</option>
                </select>
              </label>
            </div>
            <label style={{ fontSize: 13, display: 'block', marginTop: 10 }}>
              {tr({ bn: 'নির্দেশনা', en: 'Instructions' })}
              <textarea
                value={editInstructions}
                onChange={(e) => setEditInstructions(e.target.value)}
                rows={2}
                style={fieldStyle()}
              />
            </label>
            <p style={{ fontSize: 13, margin: '8px 0' }}>
              {tr({ bn: 'পূর্ণমান (স্বয়ংক্রিয়):', en: 'Full marks (automatic):' })}{' '}
              <strong>
                {qpgMultiSectionTotalMarks(
                  editorSections.map((s) => ({
                    id: s.id,
                    headingBn: s.headingBn,
                    type: s.type,
                    questionIds: s.questionIds,
                    marksPerQuestion: s.marksPerQuestion,
                    answerCount: s.answerCount.trim() === '' ? undefined : Number(s.answerCount) || undefined,
                  })),
                )}
              </strong>
            </p>

            {editorSections.map((sec, si) => {
              const secQuestions = sec.questionIds
                .map((id) => paperQuestionById.get(id))
                .filter((x): x is QpgQuestion => x !== undefined);
              const secExtras = extrasForSectionType(sec.type);
              const secShown = paperSwapShowAll ? secExtras : secExtras.slice(0, 10);
              const totalQuestions = editorSections.reduce((n, s) => n + s.questionIds.length, 0);
              return (
                <div
                  key={sec.id}
                  style={{ border: '1px solid #ccc', borderRadius: 8, padding: 10, marginBottom: 10 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                    <strong style={{ fontSize: 14 }}>{tr({ bn: 'বিভাগ', en: 'Section' })} {si + 1}</strong>
                    {editorSections.length > 1 ? (
                      <Button variant="ghost" size="sm" onClick={() => removeEditorSection(sec.id)}>
                        {tr({ bn: 'বিভাগ সরান', en: 'Remove section' })}
                      </Button>
                    ) : null}
                  </div>
                  <div className="qpg-grid2">
                    <label style={{ fontSize: 13 }}>
                      {tr({ bn: 'বিভাগের শিরোনাম', en: 'Section heading' })}
                      <input
                        type="text"
                        value={sec.headingBn}
                        onChange={(e) => updateEditorSection(sec.id, { headingBn: e.target.value })}
                        style={fieldStyle()}
                      />
                    </label>
                    <label style={{ fontSize: 13 }}>
                      {tr({ bn: 'বিভাগের ধরন', en: 'Section type' })}
                      <select
                        value={sec.type}
                        onChange={(e) => {
                          const nextType = e.target.value as QpgSectionType;
                          updateEditorSection(sec.id, {
                            type: nextType,
                            headingBn: qpgDefaultSectionHeading(nextType, si),
                            questionIds: [],
                            answerCount: '',
                          });
                        }}
                        style={fieldStyle()}
                      >
                        {QPG_SECTION_TYPES.map((t) => (
                          <option key={t.id} value={t.id}>
                            {nm(t)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label style={{ fontSize: 13 }}>
                      {tr({ bn: 'প্রতি প্রশ্নের নম্বর', en: 'Marks per question' })}
                      <ClearableNumberInput
                        value={sec.marksPerQuestion}
                        min={1}
                        onCommit={(n) => updateEditorSection(sec.id, { marksPerQuestion: n })}
                        style={fieldStyle()}
                      />
                    </label>
                    <label style={{ fontSize: 13 }}>
                      {tr({ bn: 'উত্তর দিতে হবে (খালি = সবগুলোর উত্তর)', en: 'Answers required (empty = answer all)' })}
                      <input
                        type="number"
                        min={1}
                        max={Math.max(1, sec.questionIds.length)}
                        value={sec.answerCount}
                        onChange={(e) => updateEditorSection(sec.id, { answerCount: e.target.value })}
                        placeholder={tr({ bn: 'সবগুলো', en: 'All' })}
                        style={fieldStyle()}
                      />
                    </label>
                  </div>
                  <p style={{ fontSize: 13, margin: '8px 0' }}>
                    {isEn ? `${sec.questionIds.length} questions in this section • ` : `এই বিভাগে ${sec.questionIds.length}টি প্রশ্ন • `}
                    {(sec.answerCount.trim() !== '' && Number(sec.answerCount) > 0 && Number(sec.answerCount) < sec.questionIds.length ? Number(sec.answerCount) : sec.questionIds.length) * Math.max(1, sec.marksPerQuestion || 1)} {tr({ bn: 'নম্বর', en: 'marks' })}
                    {sec.answerCount.trim() !== ''
                      ? (isEn ? ` • Answer ${sec.answerCount} (the rest print as extra alternatives)` : ` • উত্তর দিতে হবে ${sec.answerCount}টি (বাকিগুলো অতিরিক্ত বিকল্প হিসেবে ছাপা হবে)`)
                      : ''}
                  </p>
                  <h4 style={{ margin: '10px 0 6px', fontSize: 14 }}>
                    {tr({ bn: 'এই বিভাগের প্রশ্ন (প্রতিটিতে বদলান / সরান)', en: 'Questions in this section (swap / remove each)' })}
                  </h4>
                  {secQuestions.length === 0 ? (
                    <p style={{ fontSize: 13 }}>
                      {tr({ bn: 'এই বিভাগে এখনো কোনো প্রশ্ন নেই — ', en: 'There are no questions in this section yet — ' })}
                      {secExtras.length > 0
                        ? (isEn ? `add from the ${stream === 'job_admission' ? 'Job & Admission' : 'practice'} extra questions below.` : `নিচের ${stream === 'job_admission' ? 'চাকরি ও ভর্তি' : 'অনুশীলন'} অতিরিক্ত প্রশ্ন থেকে যোগ করুন।`)
                        : (isEn ? `${stream === 'job_admission' ? 'Job & Admission' : 'Practice'} questions of this type are not ready yet.` : `এই ধরনের ${stream === 'job_admission' ? 'চাকরি ও ভর্তি' : 'অনুশীলন'} প্রশ্ন এখনো তৈরি হয়নি।`)}
                    </p>
                  ) : null}
                  {secQuestions.map((q, qi) => {
                    const shown = applyEdits(q);
                    const globalIndex = paper.questions.findIndex((x) => x.id === q.id) + 1;
                    return (
                      <div
                        key={q.id}
                        style={{ border: '1px solid #eee', borderRadius: 8, padding: 8, marginBottom: 6 }}
                      >
                        <div style={{ fontSize: 13 }}>
                          <strong>{globalIndex}.</strong> <QpgRichText text={shown.questionText} rich={qpgRichEnabled(shown)} />{' '}
                          {isCqQuestion(shown) ? (
                            <Chip tone="outline">{tr({ bn: 'সৃজনশীল (CQ) • ১০ নম্বর', en: 'Creative (CQ) • 10 marks' })}</Chip>
                          ) : null}
                          {setup.showChapterTags ? <Chip tone="outline">{chapterTag(shown)}</Chip> : null}
                        </div>
                        <div style={{ marginTop: 4, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setPaperReplacingId(paperReplacingId === q.id ? null : q.id);
                              setPaperSwapShowAll(false);
                            }}
                          >
                            {paperReplacingId === q.id ? tr({ bn: 'বদলানো বাতিল', en: 'Cancel swap' }) : tr({ bn: 'বদলান', en: 'Swap' })}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={qi === 0}
                            onClick={() => {
                              const ids = [...sec.questionIds];
                              [ids[qi - 1], ids[qi]] = [ids[qi], ids[qi - 1]];
                              updateEditorSection(sec.id, { questionIds: ids });
                            }}
                          >
                            ↑ {tr({ bn: 'উপরে', en: 'Up' })}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={qi >= sec.questionIds.length - 1}
                            onClick={() => {
                              const ids = [...sec.questionIds];
                              [ids[qi + 1], ids[qi]] = [ids[qi], ids[qi + 1]];
                              updateEditorSection(sec.id, { questionIds: ids });
                            }}
                          >
                            ↓ {tr({ bn: 'নিচে', en: 'Down' })}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={totalQuestions <= 1}
                            onClick={() => {
                              updateEditorSection(sec.id, {
                                questionIds: sec.questionIds.filter((x) => x !== q.id),
                              });
                            }}
                          >
                            {tr({ bn: 'সরান', en: 'Remove' })}
                          </Button>
                        </div>
                        {paperReplacingId === q.id ? (
                          <div style={{ marginTop: 6 }}>
                            <p style={{ fontSize: 12, color: 'var(--muted)', margin: '0 0 6px' }}>
                              {isEn
                                ? `Take one of the ${stream === 'job_admission' ? 'Job & Admission' : 'practice'} questions below instead of this one — choosing swaps it in the same place. By this section’s type (${QPG_SECTION_TYPES.find((t) => t.id === sec.type)?.nameEn}) there are ${secExtras.length} questions to swap with.`
                                : `এই প্রশ্নের বদলে নিচের ${stream === 'job_admission' ? 'চাকরি ও ভর্তি' : 'অনুশীলন'} প্রশ্নগুলোর একটি নিন — বাছলেই একই জায়গায় বদলে যাবে। এই বিভাগের ধরন (${QPG_SECTION_TYPES.find((t) => t.id === sec.type)?.nameBn}) অনুযায়ী বদলানোর মতো ${secExtras.length}টি প্রশ্ন আছে।`}
                            </p>
                            {secShown.map((c) => (
                              <div
                                key={c.id}
                                style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}
                              >
                                <span style={{ fontSize: 13, flex: 1 }}><QpgRichText text={c.questionText} rich={qpgRichEnabled(c)} /></span>
                                <Button
                                  size="sm"
                                  onClick={() => {
                                    updateEditorSection(sec.id, {
                                      questionIds: sec.questionIds.map((x) => (x === q.id ? c.id : x)),
                                    });
                                    setPaperReplacingId(null);
                                    setPaperSwapShowAll(false);
                                  }}
                                >
                                  {tr({ bn: 'এই প্রশ্নটি নিন', en: 'Take this question' })}
                                </Button>
                              </div>
                            ))}
                            {secExtras.length > 10 && !paperSwapShowAll ? (
                              <Button variant="outline" size="sm" onClick={() => setPaperSwapShowAll(true)}>
                                {isEn ? `Show ${secExtras.length - 10} more` : `আরও ${secExtras.length - 10}টি দেখুন`}
                              </Button>
                            ) : null}
                            {secExtras.length === 0 ? (
                              <p style={{ fontSize: 13 }}>
                                {isEn
                                  ? `No more ${stream === 'job_admission' ? 'Job & Admission' : 'practice'} questions to swap with. `
                                  : `বদলানোর মতো আর কোনো ${stream === 'job_admission' ? 'চাকরি ও ভর্তি' : 'অনুশীলন'} প্রশ্ন নেই। `}
                                <Link to="/contribute">{tr({ bn: 'যাচাইয়ের জন্য নিজের প্রশ্ন জমা দিন', en: 'Submit your own questions for verification' })}</Link>.
                              </p>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                  <h4 style={{ margin: '10px 0 6px', fontSize: 14 }}>
                    {isEn
                      ? `Extra alternatives (${stream === 'job_admission' ? 'Job & Admission' : 'practice'} — not in the paper): ${secExtras.length}`
                      : `অতিরিক্ত বিকল্প (${stream === 'job_admission' ? 'চাকরি ও ভর্তি' : 'অনুশীলন'} — পেপারে নেই): ${secExtras.length}টি`}
                  </h4>
                  {secExtras.length === 0 ? (
                    <p style={{ fontSize: 13 }}>
                      {isEn
                        ? `No more ${stream === 'job_admission' ? 'Job & Admission' : 'practice'} extra questions — every ${stream === 'job_admission' ? 'Job & Admission' : 'practice'} question of this type is already in the paper. `
                        : `আর কোনো ${stream === 'job_admission' ? 'চাকরি ও ভর্তি' : 'অনুশীলন'} অতিরিক্ত প্রশ্ন নেই — এই ধরনের সব ${stream === 'job_admission' ? 'চাকরি ও ভর্তি' : 'অনুশীলন'} প্রশ্নই পেপারে আছে। `}
                      <Link to="/contribute">{tr({ bn: 'যাচাইয়ের জন্য নিজের প্রশ্ন জমা দিন', en: 'Submit your own questions for verification' })}</Link>.
                    </p>
                  ) : (
                    <>
                      {(extrasShowAll ? secExtras : secExtras.slice(0, 10)).map((c) => (
                        <div
                          key={c.id}
                          style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}
                        >
                          <span style={{ fontSize: 13, flex: 1 }}><QpgRichText text={c.questionText} rich={qpgRichEnabled(c)} /></span>
                          <Button
                            size="sm"
                            onClick={() => {
                              updateEditorSection(sec.id, {
                                questionIds: [...sec.questionIds, c.id],
                              });
                            }}
                          >
                            {tr({ bn: 'যোগ করুন', en: 'Add' })}
                          </Button>
                        </div>
                      ))}
                      {secExtras.length > 10 && !extrasShowAll ? (
                        <Button variant="outline" size="sm" onClick={() => setExtrasShowAll(true)}>
                          {isEn ? `Show ${secExtras.length - 10} more` : `আরও ${secExtras.length - 10}টি দেখুন`}
                        </Button>
                      ) : null}
                    </>
                  )}
                </div>
              );
            })}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Button variant="outline" onClick={addEditorSection}>
                + {tr({ bn: 'বিভাগ যোগ করুন', en: 'Add section' })}
              </Button>
              <Button onClick={applyPaperEdits}>{tr({ bn: 'প্রয়োগ করুন — প্রিভিউ আবার তৈরি করুন', en: 'Apply — recreate the preview' })}</Button>
            </div>
          </div>

          {previewBusy ? <p className="qpg-no-print" style={{ fontSize: 13 }}>{tr({ bn: 'প্রিভিউ তৈরি হচ্ছে…', en: 'Creating preview…' })}</p> : null}
          {previewError ? (
            <div className="qpg-no-print">
              <AlertBox tone="error">{previewError}</AlertBox>
            </div>
          ) : null}
          {previewUrls.length > 0 ? (
            <ProtectedContentWrapper userLabel={userLabel}>
              {previewUrls.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={isEn ? `Question paper preview — page ${i + 1}` : `প্রশ্নপত্রের প্রিভিউ — পাতা ${i + 1}`}
                  className="qpg-preview-page"
                  style={{ display: 'block', width: '100%', height: 'auto' }}
                  draggable={false}
                />
              ))}
            </ProtectedContentWrapper>
          ) : null}
          <div className="qpg-no-print" style={{ marginTop: 12, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Button onClick={() => setShowDownload(true)}>{tr({ bn: 'Generate Question Paper — ডাউনলোডের অপশন দেখুন', en: 'Generate Question Paper — see download options' })}</Button>
            <Button
              variant="outline"
              onClick={() => {
                if (savePaperForSmartboard(paper)) {
                  navigate('/smartboard');
                }
              }}
            >
              {tr({ bn: 'Smartboard-এ খুলুন', en: 'Open in Smartboard' })}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setExamAnswers({});
                setExamSubmitted(false);
                setExamSecondsLeft(Math.max(60, paper.setup.timeMinutes * 60));
                setExamOpen(true);
              }}
            >
              {tr({ bn: 'অনলাইন পরীক্ষা চালু করুন', en: 'Start online exam' })}
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              {isEn
                ? `Print (full paper — all ${paper.questions.length} questions)`
                : `প্রিন্ট করুন (পুরো পেপার — সব ${paper.questions.length}টি প্রশ্ন)`}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setPaper(null);
                setPreviewUrls([]);
              }}
            >
              {tr({ bn: 'আবার সাজান', en: 'Rearrange again' })}
            </Button>
          </div>
          {examOpen ? (
            <div className="qpg-no-print" style={{ border: '2px solid #0a3d2c', borderRadius: 10, padding: 14, marginTop: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <h3 style={{ margin: 0, fontSize: 16 }}>{practiceMode ? tr({ bn: 'ভুল উত্তর অনুশীলন', en: 'Wrong-answer practice' }) : isEn ? `Online exam — ${paper.setup.title}` : `অনলাইন পরীক্ষা — ${paper.setup.title}`}</h3>
                <strong>
                  {tr({ bn: 'বাকি সময়:', en: 'Time left:' })} {Math.floor(examSecondsLeft / 60)}:{String(examSecondsLeft % 60).padStart(2, '0')}
                </strong>
              </div>
              {examQuestions.map((q, i) => (
                <div key={q.id} style={{ borderTop: '1px solid #eee', padding: '10px 0' }}>
                  <p style={{ margin: '0 0 6px', fontSize: 14 }}>
                    <strong>{i + 1}.</strong> <QpgRichText text={q.questionText} rich={qpgRichEnabled(q)} />
                  </p>
                  {q.type === 'mcq' ? (
                    <div style={{ display: 'grid', gap: 6 }}>
                      {(q.options ?? []).map((o) => (
                        <label key={o.letter} style={{ fontSize: 14 }}>
                          <input
                            type="radio"
                            name={`exam-${q.id}`}
                            checked={examAnswers[q.id] === o.letter}
                            disabled={examSubmitted}
                            onChange={() => setExamAnswers((prev) => ({ ...prev, [q.id]: o.letter }))}
                          />{' '}
                          ({o.letter}) <QpgRichText text={o.text} rich={qpgRichEnabled(q)} />
                          {examSubmitted && q.correctLetter === o.letter ? tr({ bn: ' ✓ সঠিক', en: ' ✓ Correct' }) : ''}
                          {examSubmitted && examAnswers[q.id] === o.letter && q.correctLetter !== o.letter ? ' ✗' : ''}
                        </label>
                      ))}
                    </div>
                  ) : (
                    <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>
                      {tr({ bn: 'লিখিত প্রশ্ন — খাতায় উত্তর লিখুন; স্বয়ংক্রিয় নম্বর দেওয়া হয় না।', en: 'Written question — write the answer in your notebook; no automatic marks are given.' })}
                      {(q.parts ?? []).map((part) => (<span key={part.label}> {part.label}. <QpgRichText text={part.question} rich={qpgRichEnabled(q)} /> ({part.marks})</span>))}
                    </p>
                  )}
                  {examSubmitted && q.explanation ? (
                    <p style={{ fontSize: 13, margin: '6px 0 0' }}>{tr({ bn: 'ব্যাখ্যা:', en: 'Explanation:' })} {q.explanation}</p>
                  ) : null}
                </div>
              ))}
              {examSubmitted ? (
                <AlertBox tone="ok">
                  {tr({ bn: 'ফলাফল: MCQ-তে সঠিক', en: 'Result: correct in MCQ' })}{' '}
                  {examQuestions.filter((q) => q.type === 'mcq' && examAnswers[q.id] === q.correctLetter).length} /{' '}
                  {examQuestions.filter((q) => q.type === 'mcq').length}{tr({ bn: 'টি।', en: '.' })}
                </AlertBox>
              ) : (
                <Button onClick={() => setExamSubmitted(true)}>{tr({ bn: 'উত্তর জমা দিন', en: 'Submit answers' })}</Button>
              )}{' '}
              <Button variant="ghost" onClick={() => setExamOpen(false)}>{tr({ bn: 'পরীক্ষা বন্ধ করুন', en: 'Close exam' })}</Button>
            </div>
          ) : null}
          <div className="qpg-print-footer">
            {tr({ bn: 'Powered by Eduvelto.com — বাংলাদেশের ফ্রি শিক্ষা প্ল্যাটফর্ম', en: 'Powered by Eduvelto.com — Bangladesh’s free education platform' })}
          </div>
        </Card>
      ) : null}

          {answerKeyOpen && paper ? (
            <Card style={{ marginBottom: 16 }} className="qpg-no-print">
              <h2 style={{ margin: '0 0 8px', fontSize: 16 }}>{tr({ bn: 'উত্তরপত্র', en: 'Answer key' })}</h2>
              {proStatus.proUnlocked ? (
                <div style={{ fontSize: 14, lineHeight: 1.9 }}>
                  {paper.questions.map((q, i) =>
                    q.type === 'mcq' && q.correctLetter ? (
                      <span key={q.id} style={{ marginRight: 14 }}>
                        {i + 1}. {q.correctLetter}
                      </span>
                    ) : null,
                  )}
                  {paper.questions.some((q) => q.explanation?.trim()) ? (
                    <div style={{ marginTop: 10 }}>
                      <strong>{tr({ bn: 'উত্তর / ব্যাখ্যা', en: 'Answer / explanation' })}</strong>
                      {paper.questions.map((q, i) =>
                        q.explanation?.trim() ? (
                          <div key={q.id} style={{ fontSize: 13, marginTop: 6, whiteSpace: 'pre-line' }}>
                            {i + 1}. {q.explanation}
                          </div>
                        ) : null,
                      )}
                    </div>
                  ) : null}
                  {paper.questions.some((q) => (q.parts ?? []).some((part) => part.answerOutline?.trim())) ? (
                    <div style={{ marginTop: 10 }}>
                      <strong>{tr({ bn: 'সৃজনশীল উত্তরের ইঙ্গিত', en: 'Creative answer outline' })}</strong>
                      {paper.questions.map((q, i) =>
                        (q.parts ?? []).some((part) => part.answerOutline?.trim()) ? (
                          <div key={q.id} style={{ fontSize: 13, marginTop: 6 }}>
                            {i + 1}. {(q.parts ?? []).filter((part) => part.answerOutline?.trim()).map((part) => `${part.label}. ${part.answerOutline}`).join(' ')}
                          </div>
                        ) : null,
                      )}
                    </div>
                  ) : null}
                </div>
              ) : (
                <p style={{ fontSize: 13 }}>
                  {tr({
                    bn: 'আলাদা উত্তরপত্র (Answer Key শিট) Pro পেপারের সাথে PDF/DOCX-এ আসে। ডাউনলোডের অপশন থেকে Pro নিলে উত্তরপত্রসহ পরিষ্কার পেপার পাবেন।',
                    en: 'The separate answer key (Answer Key sheet) comes with the Pro paper in PDF/DOCX. Take Pro from the download options to get the clean paper with the answer key.',
                  })}{' '}
                  <Button size="sm" variant="outline" onClick={() => setShowDownload(true)}>{tr({ bn: 'ডাউনলোডের অপশন দেখুন', en: 'See download options' })}</Button>
                </p>
              )}
            </Card>
          ) : null}
        </div>
      </div>
      {pickerOpen ? (
        <div className="qpg-no-print qpg-modal-backdrop" role="dialog" aria-modal="true" aria-label={tr({ bn: 'প্রশ্ন খুঁজে বাছুন', en: 'Search & pick questions' })}>
          <div className="qpg-modal">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <h2 style={{ margin: 0, fontSize: 16 }}>{tr({ bn: 'প্রশ্ন খুঁজে বাছুন', en: 'Search & pick questions' })}</h2>
              <Button size="sm" variant="ghost" onClick={() => setPickerOpen(false)}>{tr({ bn: 'বন্ধ করুন', en: 'Close' })}</Button>
            </div>
            <p style={{ fontSize: 13, color: 'var(--muted)' }}>
              {isEn
                ? `Tick specific questions from the chosen chapters. Selected: ${selectedIds.length}.`
                : `বেছে নেওয়া অধ্যায়ের প্রশ্ন থেকে টিক দিয়ে নির্দিষ্ট প্রশ্ন নিন। নির্বাচিত: ${selectedIds.length}টি।`}
            </p>
            <input
              type="text"
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              placeholder={tr({ bn: 'প্রশ্ন খুঁজুন…', en: 'Search questions…' })}
              style={fieldStyle()}
              autoFocus
            />
            <div style={{ maxHeight: '55vh', overflowY: 'auto', marginTop: 10 }}>
              {availableQuestions
                .filter((q) => !pickerSearch.trim() || q.questionText.toLowerCase().includes(pickerSearch.trim().toLowerCase()))
                .slice(0, 200)
                .map((q) => (
                  <label key={q.id} style={{ display: 'block', fontSize: 13, padding: '8px 0', borderBottom: '1px solid #eee', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(q.id)}
                      onChange={() => toggleQuestion(q.id)}
                    />{' '}
                    {q.type === 'cq' ? tr({ bn: '[সৃজনশীল] ', en: '[Creative] ' }) : ''}<QpgRichText text={q.questionText} rich={qpgRichEnabled(q)} />
                    {setup.showChapterTags ? <Chip tone="outline">{chapterTag(q)}</Chip> : null}
                  </label>
                ))}
              {availableQuestions.length === 0 ? (
                <p style={{ fontSize: 13 }}>{tr({ bn: 'আগে অধ্যায় বেছে নিন — তাহলে সেই অধ্যায়ের প্রশ্ন এখানে আসবে।', en: 'Choose chapters first — then those chapters’ questions will appear here.' })}</p>
              ) : null}
            </div>
            <div style={{ marginTop: 12 }}>
              <Button size="sm" onClick={() => setPickerOpen(false)}>{tr({ bn: 'হয়ে গেছে', en: 'Done' })}</Button>
            </div>
          </div>
        </div>
      ) : null}
      {showDownload && paper ? (
        <QuestionPaperDownloadDialog
          paper={paper}
          uid={uid}
          includeOmrSheet={includeOmrSheet}
          proStatus={proStatus}
          onClose={() => setShowDownload(false)}
        />
      ) : null}
    </PageShell>
  );
}
