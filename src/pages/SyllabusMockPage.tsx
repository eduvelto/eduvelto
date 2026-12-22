// Eduvelto — Syllabus-Based Exam Engine (owner order 28 Nov 2026,
// 10:23).
//
// PUBLIC, login-free, zero Firestore reads. When a student picks an
// exam, the page shows that exam's OFFICIAL pattern — derived ONLY
// from the verified JOB_RULES_CONFIGS (src/lib/jobExams.ts): the
// real subject split, real timing and the verified negative marking
// (BCS −0.50, Bank −0.25, Primary −0.25, NTRCA 18th −0.25). The
// owner's shorthand ("BCS Bangla 35, English 35…") is never used.
// The 19th NTRCA pattern is unresolved, so NTRCA shows the
// last-verified 18th pattern and says so. Exams without a verified
// pattern are not offered — unknown slugs show an honest message.
//
// The engine serves questions ONLY from the bundled verified pool:
// BCS now has verified questions in all 10 subjects (English 66,
// Bangla 31, Bangladesh Affairs 29, International Affairs 19,
// Computer & ICT 15, General Science 14, Ethics 10, Geography 9,
// Mathematics 8, Mental Ability 7) — still not enough per subject
// for a full mock, so the table shows the real per-subject counts
// and no full mock is offered; a subject with zero verified
// questions would show "এই বিষয়ে প্রশ্ন এখনো নেই"
// instead of serving drafts. NO full mock is runnable on verified
// questions alone. RUNNABLE SECTION mocks (29 Nov 2026): every BCS
// subject whose verified serving pool holds at least 10 questions
// gets one — English 30, Bangla 30, Bangladesh Affairs 25,
// International Affairs 15, Computer & ICT 15, General Science 10,
// Ethics 10 — each at the official pace (36 s/question) with the
// verified negative marking (−0.50), instant result with
// explanations. Geography (9), Mathematics (8) and Mental Ability
// (7) have too few verified questions for a real section mock, so
// they get none; Bank, Primary and NTRCA have 0 verified questions
// in every subject, so they get none. The result is labelled
// practice only — never a real exam result (same binding label as
// the job engine).
// Phase 6 (29 Nov 2026): (C) Exam Readiness Score on the result
// screen + latest score per mock on the hub — 50% accuracy, 30%
// speed, 20% coverage, formula disclosed, Eduvelto's own scale;
// (D) cut-mark comparison — "প্রকাশিত হয়নি" until a cut-mark is
// sourced (BPSC publishes none); (F) Date-Seeded Live Model Test
// on the BCS hub — daily 21:00 + Friday 10:00 (Dhaka), 30 questions
// from the verified pool only, identical paper per date + slot;
// (G) no ads during exams — see adsConfig.ts (syllabus mocks,
// live exams and practice screens classify as 'exam').

import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { AlertBox, Button, Card, Chip, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import ThinGuideSection from '../components/ThinGuideSection';
import { SYLLABUS_MOCK_GUIDES } from '../lib/thinLane4Guides';
import { SYLLABUS_MOCK_HUB_GUIDE } from '../lib/thinLane4bGuides';
import { SYLLABUS_MOCK_BUFFER_GUIDES } from '../lib/thin300Lane4Guides';
import { PUBLIC_BCS_READING_PASSAGE, PUBLIC_BCS_TOPICS } from '../lib/publicBcsEnglish';
import {
  SYLLABUS_MOCK_EXAMS,
  bnDigits,
  syllabusMockPlan,
  type MockQuestion,
  type SectionMockPlan,
  type SyllabusMockPlan,
} from '../lib/jobAdmissionPrep';
import { chunkSlugForSubject, loadAllVerifiedChunks, loadVerifiedChunk } from '../lib/verifiedQuestionChunks';
import {
  clearMistakeBank,
  loadMistakeBank,
  mistakeBankQuestions,
  recordMistakes,
} from '../lib/mistakeBank';
import { buildWeaknessRadar } from '../lib/weaknessRadar';
import {
  drawSeededLivePaper,
  nextSeededLiveSlot,
  SEEDED_LIVE_MINUTES,
  SEEDED_LIVE_NEGATIVE_MARKING,
  SEEDED_LIVE_PACE_SECONDS,
  SEEDED_LIVE_QUESTION_COUNT,
  type SeededLiveSlot,
} from '../lib/seededLiveExam';
import {
  computeReadiness,
  loadReadiness,
  READINESS_BAND_BN,
  READINESS_BAND_EN,
  READINESS_FORMULA_BN,
  READINESS_FORMULA_EN,
  READINESS_FORMULA_UNTIMED_BN,
  READINESS_FORMULA_UNTIMED_EN,
  READINESS_SCALE_NOTE_BN,
  READINESS_SCALE_NOTE_EN,
  saveReadiness,
  type SavedReadiness,
} from '../lib/readinessScore';
import {
  latestCutMark,
  notPublishedReason,
  passMarkFor,
} from '../lib/cutMarks';

const EXAM_NAMES: Record<string, { bn: string; en: string }> = {
  bcs: { bn: 'বিসিএস', en: 'BCS' },
  bank: { bn: 'ব্যাংক', en: 'Bank' },
  'primary-teacher': { bn: 'প্রাথমিক শিক্ষক', en: 'Primary Teacher' },
  ntrca: { bn: 'NTRCA', en: 'NTRCA' },
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function formatTime(totalSeconds: number): string {
  const s = Math.max(0, totalSeconds);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

type Phase = 'plan' | 'playing' | 'done';

export default function SyllabusMockPage() {
  const { t, lang } = useLanguage();
  const { exam } = useParams<{ exam?: string }>();
  const examSlug = exam ?? 'bcs';
  const plan: SyllabusMockPlan | null = useMemo(() => syllabusMockPlan(examSlug), [examSlug]);

  const [phase, setPhase] = useState<Phase>('plan');
  const [questions, setQuestions] = useState<MockQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  // Which section mock the student picked (null = the first one).
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  // Chunk loading state for the mock start (Phase 3: the pool is a
  // lazy JSON chunk, fetched on demand).
  const [loadingMock, setLoadingMock] = useState(false);
  const [loadError, setLoadError] = useState(false);
  // Phase 6F — Date-Seeded Live Model Test: the next scheduled
  // slot (daily 21:00 + Friday 10:00, Dhaka time), the paper's
  // verified-pool size, and its per-subject counts for the honest
  // coverage line. The live paper draws from the verified pool
  // only — never drafts.
  const [liveMode, setLiveMode] = useState(false);
  const [loadingLive, setLoadingLive] = useState(false);
  const [liveSlot, setLiveSlot] = useState<SeededLiveSlot | null>(null);
  const [livePoolSize, setLivePoolSize] = useState(0);
  const [liveBySubject, setLiveBySubject] = useState<{ bn: string; en: string; count: number }[]>([]);
  // Phase 6C — latest saved readiness per section mock ('section:<subject>')
  // and for the live paper ('live'), shown on the hub.
  const [readinessByKey, setReadinessByKey] = useState<Record<string, SavedReadiness>>({});
  // Distinct topics in the SERVING pool of the running attempt —
  // the denominator of the readiness coverage component.
  const poolTopicsRef = useRef<Set<string>>(new Set());
  // Phase 5 — Smart Mistake Bank: revision test from the banked
  // mistakes (no timer, no negative marking), the bank size for the
  // hub count line, and the two-step clear confirmation.
  const [mistakeMode, setMistakeMode] = useState(false);
  const [mistakeCount, setMistakeCount] = useState(0);
  const [confirmClearMistakes, setConfirmClearMistakes] = useState(false);
  // Guards the one-time recording of an attempt's wrong answers
  // into the bank (the done-phase effect runs once per attempt;
  // StrictMode's double effect and re-renders must not double-count).
  const recordedRef = useRef<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // The mock actually running (or about to run). Derived, never
  // stored separately, so the result always uses the mock that was
  // started.
  const activeMock: SectionMockPlan | null =
    plan?.sectionMocks.find((m) => m.subjectNameEn === selectedSubject) ??
    plan?.sectionMocks[0] ??
    null;

  /** Phase 6F — the live paper runs as a pseudo section mock: 30
   *  questions, 18 minutes, −0.50, from the verified pool only. */
  const LIVE_MOCK: SectionMockPlan = {
    subjectNameEn: 'Live Model Test',
    subjectNameBn: 'লাইভ মডেল টেস্ট',
    questionCount: SEEDED_LIVE_QUESTION_COUNT,
    timeMinutes: SEEDED_LIVE_MINUTES,
    negativeMarking: SEEDED_LIVE_NEGATIVE_MARKING,
    poolSize: 0,
    sectionMarks: SEEDED_LIVE_QUESTION_COUNT,
  };
  const runningMock: SectionMockPlan | null = liveMode
    ? { ...LIVE_MOCK, poolSize: livePoolSize }
    : activeMock;

  // Switching exam resets any running mock.
  useEffect(() => {
    setPhase('plan');
    setQuestions([]);
    setAnswers({});
    setIndex(0);
    setSelectedSubject(null);
    setMistakeMode(false);
    setLiveMode(false);
    setLiveSlot(null);
    setLivePoolSize(0);
    setLiveBySubject([]);
    setConfirmClearMistakes(false);
    recordedRef.current = null;
    poolTopicsRef.current = new Set();
    if (timerRef.current) clearInterval(timerRef.current);
  }, [examSlug]);

  // The hub count line: refresh the bank size whenever the hub is shown.
  useEffect(() => {
    if (phase !== 'plan') return;
    setMistakeCount(loadMistakeBank().length);
    setLiveSlot(nextSeededLiveSlot(new Date()));
    const map: Record<string, SavedReadiness> = {};
    for (const m of plan?.sectionMocks ?? []) {
      const r = loadReadiness(examSlug, m.subjectNameEn);
      if (r) map[`section:${m.subjectNameEn}`] = r;
    }
    const live = loadReadiness(examSlug, 'live');
    if (live) map.live = live;
    setReadinessByKey(map);
  }, [phase, examSlug, plan]);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  /** Shared countdown for every timed attempt (section mock and
   *  live paper alike): reaching zero submits the attempt. */
  const startTimer = (totalSeconds: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSecondsLeft(totalSeconds);
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setPhase('done');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  const startSectionMock = async () => {
    if (!activeMock || loadingMock) return;
    setMistakeMode(false);
    setLiveMode(false);
    recordedRef.current = null;
    const slug = chunkSlugForSubject(activeMock.subjectNameEn);
    if (!slug) {
      setLoadError(true);
      return;
    }
    setLoadingMock(true);
    setLoadError(false);
    try {
      const chunk = await loadVerifiedChunk(slug);
      // English serves the 35 owner-verified Batch-1 questions
      // only (the existing mock's pool); every other subject serves
      // its whole verified PYQ chunk.
      const pool =
        activeMock.subjectNameEn === 'English Language & Literature'
          ? chunk.questions.filter((q) => q.kind === 'batch1')
          : chunk.questions;
      const picked = shuffle(pool).slice(0, activeMock.questionCount);
      // Readiness coverage denominator: the distinct topics in the
      // serving pool (not just the picked slice).
      poolTopicsRef.current = new Set(pool.map((q) => q.topic));
      setQuestions(picked);
      setAnswers({});
      setIndex(0);
      setPhase('playing');
      startTimer(activeMock.timeMinutes * 60);
    } catch {
      setLoadError(true);
    } finally {
      setLoadingMock(false);
    }
  };

  const submitMock = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase('done');
  };

  /** Phase 5 — Smart Mistake Bank revision test: the banked
   *  questions become the question set, played in the same playing
   *  view but with NO timer and NO negative marking — revision, not
   *  an exam. Works even on exams with no section mocks, because
   *  the bank is global to the browser. */
  const startMistakeTest = () => {
    const bank = loadMistakeBank();
    if (bank.length === 0) return;
    if (timerRef.current) clearInterval(timerRef.current);
    setQuestions(shuffle(mistakeBankQuestions(bank)));
    setAnswers({});
    setIndex(0);
    setSecondsLeft(0);
    setMistakeMode(true);
    setLiveMode(false);
    recordedRef.current = null;
    setPhase('playing');
  };

  /** Phase 6F — start the Live Model Test for the next scheduled
   *  slot: load every verified chunk, draw the slot's seeded paper
   *  (30 questions from the verified pool only), and play it in the
   *  same timed view as a section mock (18 min, −0.50). The paper
   *  is identical for everyone on this date + slot. */
  const startLiveExam = async () => {
    if (loadingLive || !liveSlot) return;
    setLiveMode(true);
    setMistakeMode(false);
    recordedRef.current = null;
    setLoadingLive(true);
    setLoadError(false);
    try {
      const chunks = await loadAllVerifiedChunks();
      const pools = chunks.map((c) => c.questions);
      const total = pools.reduce((n, p) => n + p.length, 0);
      const paper = drawSeededLivePaper(pools, liveSlot.dateKey, liveSlot.kind, SEEDED_LIVE_QUESTION_COUNT);
      const subjectOf = new Map<string, { bn: string; en: string }>();
      for (const c of chunks) {
        for (const q of c.questions) subjectOf.set(q.id, { bn: c.subjectBn, en: c.subjectEn });
      }
      const counts = new Map<string, { bn: string; en: string; count: number }>();
      for (const q of paper) {
        const s = subjectOf.get(q.id);
        if (!s) continue;
        const entry = counts.get(s.en) ?? { ...s, count: 0 };
        entry.count += 1;
        counts.set(s.en, entry);
      }
      // Readiness coverage denominator: the distinct topics in the
      // whole verified pool (the live paper's source).
      poolTopicsRef.current = new Set(chunks.flatMap((c) => c.questions.map((q) => q.topic)));
      setLivePoolSize(total);
      setLiveBySubject([...counts.values()]);
      setQuestions(paper);
      setAnswers({});
      setIndex(0);
      setPhase('playing');
      startTimer(SEEDED_LIVE_MINUTES * 60);
    } catch {
      setLoadError(true);
      setLiveMode(false);
    } finally {
      setLoadingLive(false);
    }
  };

  /** Phase 5 — clear ONLY the mistake bank (two-step confirm in the UI). */
  const handleClearMistakes = () => {
    clearMistakeBank();
    setMistakeCount(0);
    setConfirmClearMistakes(false);
  };

  /** Phase 5 — when an attempt finishes, record its wrong answers
   *  into the mistake bank exactly once. Runs for section mocks and
   *  for mistake-bank revision tests alike (a re-missed question
   *  bumps its miss count); right answers and skips are never saved
   *  (enforced inside recordMistakes). Phase 6C — a timed attempt
   *  also saves its readiness score for the hub (section mock or
   *  live paper). (Defined below the readiness memo it reads, so
   *  the memo is initialised before this effect ever runs.) */
  const result = useMemo(() => {
    if (phase !== 'done') return null;
    let correct = 0;
    let wrong = 0;
    let skipped = 0;
    for (const q of questions) {
      const a = answers[q.id];
      if (!a) skipped++;
      else if (a === q.correctLetter) correct++;
      else wrong++;
    }
    // Mistake-bank revision is practice with no penalty; a section
    // mock or the live paper uses its verified negative marking.
    const negativeMarking = mistakeMode ? 0 : runningMock?.negativeMarking ?? 0;
    const score = correct - wrong * negativeMarking;
    // Elapsed seconds for the readiness speed component (null for
    // untimed revision — the timer never runs there).
    const elapsedSeconds = mistakeMode
      ? null
      : runningMock
        ? runningMock.timeMinutes * 60 - secondsLeft
        : null;
    return { correct, wrong, skipped, score, total: questions.length, negativeMarking, elapsedSeconds };
  }, [phase, questions, answers, activeMock, runningMock, secondsLeft, mistakeMode]);

  /** Per-topic scorecard for the attempt just finished (Phase 3,
   *  29 Nov 2026): attempted + correct per question topic, computed
   *  client-side from this attempt only. Batch-1 topics resolve to
   *  their names; PYQ topics are the paper's own free-text topic. */
  const topicStats = useMemo(() => {
    if (phase !== 'done') return [];
    const map = new Map<string, { attempted: number; correct: number }>();
    for (const q of questions) {
      const entry = map.get(q.topic) ?? { attempted: 0, correct: 0 };
      const a = answers[q.id];
      if (a) {
        entry.attempted += 1;
        if (a === q.correctLetter) entry.correct += 1;
      }
      map.set(q.topic, entry);
    }
    return [...map.entries()]
      .map(([topic, s]) => ({ topic, ...s }))
      .sort((x, y) => x.correct / Math.max(1, x.attempted) - y.correct / Math.max(1, y.attempted));
  }, [phase, questions, answers]);

  function topicName(topic: string): string {
    const found = PUBLIC_BCS_TOPICS.find((x) => x.topic === topic);
    return found ? t({ bn: found.nameBn, en: found.nameEn }) : topic;
  }

  /** Phase 5 — Weakness Radar: extends the Phase 3 per-topic stats
   *  above into weakest-first percentages. The stats are computed
   *  once (topicStats) and passed in — never recomputed here. */
  const radar = useMemo(() => {
    if (phase !== 'done') return null;
    return buildWeaknessRadar(topicStats);
  }, [phase, topicStats]);

  const weakestTopics = radar?.weakest ?? [];

  /** Phase 6C — Exam Readiness Score for the attempt just
   *  finished (timed attempts only; revision has no timer, so no
   *  speed component and no readiness score). Accuracy from the
   *  result, speed from elapsed time vs the official 36 s/question
   *  pace (every timed mock on this page runs at that pace),
   *  coverage from the topics attempted vs the serving pool. */
  const readiness = useMemo(() => {
    if (phase !== 'done' || mistakeMode || !result) return null;
    const attempted = result.correct + result.wrong;
    const avg =
      result.elapsedSeconds !== null && attempted > 0
        ? result.elapsedSeconds / attempted
        : null;
    return computeReadiness({
      correct: result.correct,
      attempted,
      avgSecondsPerQuestion: avg,
      paceSecondsPerQuestion: SEEDED_LIVE_PACE_SECONDS,
      topicsAttempted: topicStats.filter((s) => s.attempted > 0).length,
      topicsTotal: poolTopicsRef.current.size,
    });
  }, [phase, mistakeMode, result, topicStats]);

  /** Phase 6D — latest sourced cut-mark for this exam (null when
   *  none was ever published — the honest state for every exam
   *  today). A section/live-paper score is never compared to a
   *  full-exam cut-mark; the comparison unlocks with a full mock.
   *  NTRCA has no cut-off at all — its fixed 40% pass mark is the
   *  benchmark instead. */
  const latestCut = useMemo(
    () => (phase === 'done' ? latestCutMark(examSlug) : null),
    [phase, examSlug],
  );
  const passMark = useMemo(
    () => (phase === 'done' ? passMarkFor(examSlug) : null),
    [phase, examSlug],
  );
  const cutReason = useMemo(
    () => (phase === 'done' ? notPublishedReason(examSlug) : null),
    [phase, examSlug],
  );

  /** Runs once per finished attempt: mistake-bank recording +
   *  readiness saving (see the comment above `result`). */
  useEffect(() => {
    if (phase !== 'done' || questions.length === 0) return;
    const key = questions.map((q) => q.id).join('|');
    if (recordedRef.current === key) return;
    recordedRef.current = key;
    recordMistakes(questions, answers, examSlug, liveMode ? 'Live Model Test' : activeMock?.subjectNameEn ?? '');
    setMistakeCount(loadMistakeBank().length);
    if (!mistakeMode && readiness) {
      saveReadiness(examSlug, liveMode ? 'live' : activeMock?.subjectNameEn ?? '', readiness);
    }
  }, [phase, questions, answers, examSlug, activeMock, liveMode, mistakeMode, readiness]);

  const examName = EXAM_NAMES[examSlug];

  return (
    <PageShell titleBn="সিলেবাস-ভিত্তিক মক টেস্ট" titleEn="Syllabus-Based Mock Test" wide>
      <p style={{ lineHeight: 1.8, color: 'var(--ink-soft)' }}>
        {t({
          bn: 'পরীক্ষা বেছে নিন — প্রশ্ন আসবে সেই পরীক্ষার অফিসিয়াল সিলেবাস ও নম্বর-বণ্টন অনুযায়ী, আসল সময় ও নেগেটিভ মার্কিংসহ।',
          en: 'Pick an exam — questions follow that exam’s official syllabus and mark distribution, with real timing and negative marking.',
        })}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {SYLLABUS_MOCK_EXAMS.map((slug) => (
          <Link key={slug} to={`/jobs/syllabus-mock/${slug}`}>
            <Chip tone={slug === examSlug ? 'navy' : 'outline'}>
              {t({ bn: EXAM_NAMES[slug].bn, en: EXAM_NAMES[slug].en })}
            </Chip>
          </Link>
        ))}
      </div>

      {!plan || !examName ? (
        <AlertBox tone="info">
          {t({
            bn: 'এই পরীক্ষার ধরন এখনো যাচাই হয়নি — অফিসিয়াল সার্কুলার দেখুন। যাচাইকৃত ধরন আছে শুধু বিসিএস, ব্যাংক, প্রাথমিক শিক্ষক ও NTRCA (১৮তম)-র।',
            en: 'This exam’s pattern is not verified yet — see the official circular. Verified patterns exist only for BCS, Bank, Primary Teacher and NTRCA (18th).',
          })}
        </AlertBox>
      ) : phase === 'plan' ? (
        <>
          <Card style={{ marginBottom: 12 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {t({ bn: `${examName.bn} — অফিসিয়াল ধরন`, en: `${examName.en} — Official Pattern` })}
            </h2>
            <p style={{ margin: '0 0 6px', lineHeight: 1.8 }}>
              {t({
                bn: `${bnDigits(plan.questionCount)}টি প্রশ্ন, ${bnDigits(plan.timeMinutes)} মিনিট, মোট ${bnDigits(plan.totalMarks)} নম্বর। ভুল উত্তরে ${plan.negativeMarking !== null ? `−${bnDigits(plan.negativeMarking.toFixed(2))}` : '—'} নম্বর কাটা যায়${plan.negativeMarkingVerified ? ' (যাচাইকৃত ধরন)' : ''}।`,
                en: `${plan.questionCount} questions, ${plan.timeMinutes} minutes, ${plan.totalMarks} marks in total. A wrong answer loses ${plan.negativeMarking !== null ? `−${plan.negativeMarking.toFixed(2)}` : '—'}${plan.negativeMarkingVerified ? ' (verified pattern)' : ''}.`,
              })}
            </p>
            {plan.applicableCycle ? (
              <p style={{ margin: 0, lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({
                  bn: `এই ধরনটি ${plan.applicableCycle === '18th' ? '১৮তম' : plan.applicableCycle} পরীক্ষার জন্য যাচাইকৃত — ১৯তম NTRCA-র ধরন এখনো অমীমাংসিত, তাই তা অনুমান করা হয়নি।`,
                  en: `This pattern is verified for the ${plan.applicableCycle} exam — the 19th NTRCA pattern is still unresolved, so it is not guessed.`,
                })}
              </p>
            ) : null}
          </Card>

          {!exam ? (
            <ThinGuideSection guide={SYLLABUS_MOCK_HUB_GUIDE} />
          ) : SYLLABUS_MOCK_GUIDES[examSlug] ? (
            <ThinGuideSection guide={SYLLABUS_MOCK_GUIDES[examSlug]} />
          ) : null}
          {exam && SYLLABUS_MOCK_BUFFER_GUIDES[examSlug] ? (
            <ThinGuideSection guide={SYLLABUS_MOCK_BUFFER_GUIDES[examSlug]} />
          ) : null}

          <Card style={{ marginBottom: 12 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {t({ bn: 'বিষয়ভিত্তিক নম্বর-বণ্টন ও প্রশ্ন', en: 'Subject-Wise Marks & Questions' })}
            </h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', lineHeight: 1.8 }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'left', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>
                    {t({ bn: 'বিষয়', en: 'Subject' })}
                  </th>
                  <th style={{ textAlign: 'right', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>
                    {t({ bn: 'নম্বর', en: 'Marks' })}
                  </th>
                  <th style={{ textAlign: 'right', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>
                    {t({ bn: 'অনুশীলন', en: 'Practice' })}
                  </th>
                </tr>
              </thead>
              <tbody>
                {plan.subjects.map((s) => (
                  <tr key={s.nameEn}>
                    <td style={{ borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>
                      {t({ bn: s.nameBn, en: s.nameEn })}
                    </td>
                    <td style={{ textAlign: 'right', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>{lang === 'bn' ? bnDigits(s.marks) : s.marks}</td>
                    <td style={{ textAlign: 'right', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>
                      {s.hasNoVerifiedQuestions
                        ? t({ bn: 'এই বিষয়ে প্রশ্ন এখনো নেই', en: 'No questions for this subject yet' })
                        : t({ bn: 'অনুশীলন করা যাবে', en: 'Available to practise' })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {plan.fullMockPossible ? null : (
            <AlertBox tone="info">
              {t({
                bn: 'পূর্ণ মক এখনো দেওয়া যাচ্ছে না — সব বিষয়ে প্রশ্ন যথেষ্ট নেই। নিচের বিষয়ভিত্তিক মক ও অনুশীলন দিয়ে প্রস্তুতি চালিয়ে যান; সব বিষয়ে প্রশ্ন তৈরি হলেই পূর্ণ মক চালু হবে।',
                en: 'A full mock is not available yet — not every subject has enough questions. Keep preparing with the section mocks and practice below; the full mock will open once every subject is ready.',
              })}
            </AlertBox>
          )}

          {examSlug === 'bcs' && liveSlot ? (
            <Card style={{ marginBottom: 12 }}>
              <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
                {t({ bn: 'লাইভ মডেল টেস্ট', en: 'Live Model Test' })}
              </h2>
              <p style={{ margin: '0 0 6px', lineHeight: 1.8 }}>
                {t({
                  bn: `পরের লাইভ: ${liveSlot.labelBn} — প্রতিদিন রাত ৯:০০ ও প্রতি শুক্রবার সকাল ১০:০০।`,
                  en: `Next live: ${liveSlot.labelEn} — every day 9:00 PM and every Friday 10:00 AM.`,
                })}
              </p>
              <p style={{ margin: '0 0 10px', lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({
                  bn: `${bnDigits(SEEDED_LIVE_QUESTION_COUNT)}টি প্রশ্ন, ${bnDigits(SEEDED_LIVE_MINUTES)} মিনিট, ভুল উত্তরে −${bnDigits(SEEDED_LIVE_NEGATIVE_MARKING.toFixed(2))}। পেপারটি তারিখ + স্লটের বীজ দিয়ে বানানো — একই তারিখে সবাই একই পেপার পায়।`,
                  en: `${SEEDED_LIVE_QUESTION_COUNT} questions, ${SEEDED_LIVE_MINUTES} minutes, −${SEEDED_LIVE_NEGATIVE_MARKING.toFixed(2)} per wrong answer. The paper is drawn by a date + slot seed — everyone on the same date gets the same paper.`,
                })}
              </p>
              {readinessByKey.live ? (
                <p style={{ margin: '0 0 10px', lineHeight: 1.8 }}>
                  {t({
                    bn: `সর্বশেষ লাইভ প্রস্তুতি: ${bnDigits(readinessByKey.live.score)}% (${READINESS_BAND_BN[readinessByKey.live.band]})`,
                    en: `Latest live readiness: ${readinessByKey.live.score}% (${READINESS_BAND_EN[readinessByKey.live.band]})`,
                  })}
                </p>
              ) : null}
              {loadError ? (
                <AlertBox tone="info">
                  {t({
                    bn: 'প্রশ্ন লোড করা যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
                    en: 'The questions could not be loaded — check your connection and try again.',
                  })}
                </AlertBox>
              ) : null}
              <Button variant="primary" onClick={() => void startLiveExam()} loading={loadingLive}>
                {loadingLive
                  ? t({ bn: 'লাইভ পেপার বানানো হচ্ছে…', en: 'Building the live paper…' })
                  : t({ bn: 'লাইভ পেপার শুরু করুন →', en: 'Start the live paper →' })}
              </Button>
            </Card>
          ) : null}

          {plan.sectionMocks.length > 0 ? (
            <Card style={{ marginTop: 12 }}>
              <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
                {t({ bn: 'চালানো যাবে: বিভাগের মক', en: 'Runnable now: section mocks' })}
              </h2>
              <p style={{ margin: '0 0 10px', lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({
                  bn: 'বিষয় বেছে নিন — প্রতিটি মক অফিসিয়াল গতিতে (৩৬ সেকেন্ড/প্রশ্ন) চলে।',
                  en: 'Pick a subject — every mock runs at the official pace (36 seconds per question).',
                })}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                {plan.sectionMocks.map((m) => (
                  <button
                    key={m.subjectNameEn}
                    type="button"
                    onClick={() => setSelectedSubject(m.subjectNameEn)}
                    style={{
                      textAlign: 'left', padding: '10px 12px', borderRadius: 8, cursor: 'pointer',
                      border: activeMock?.subjectNameEn === m.subjectNameEn ? '2px solid var(--teal-text)' : '1px solid var(--hatch-widget-border)',
                      background: activeMock?.subjectNameEn === m.subjectNameEn ? 'var(--teal-soft, #E3F2F0)' : 'transparent',
                    }}
                  >
                    <strong>{t({ bn: m.subjectNameBn, en: m.subjectNameEn })}</strong>
                    <br />
                    {t({
                      bn: `${bnDigits(m.questionCount)}টি প্রশ্ন, ${bnDigits(m.timeMinutes)} মিনিট — ${bnDigits(m.sectionMarks)} নম্বরের বিভাগে প্রশ্ন`,
                      en: `${m.questionCount} questions, ${m.timeMinutes} minutes — questions in a ${m.sectionMarks}-mark section`,
                    })}
                    {readinessByKey[`section:${m.subjectNameEn}`] ? (
                      <>
                        <br />
                        {t({
                          bn: `সর্বশেষ প্রস্তুতি: ${bnDigits(readinessByKey[`section:${m.subjectNameEn}`]!.score)}% (${READINESS_BAND_BN[readinessByKey[`section:${m.subjectNameEn}`]!.band]})`,
                          en: `Latest readiness: ${readinessByKey[`section:${m.subjectNameEn}`]!.score}% (${READINESS_BAND_EN[readinessByKey[`section:${m.subjectNameEn}`]!.band]})`,
                        })}
                      </>
                    ) : null}
                  </button>
                ))}
              </div>
              {activeMock ? (
                <p style={{ margin: '0 0 10px', lineHeight: 1.8 }}>
                  {t({
                    bn: `${bnDigits(activeMock.questionCount)}টি প্রশ্ন, ${bnDigits(activeMock.timeMinutes)} মিনিট (অফিসিয়াল গতি: ৩৬ সেকেন্ড/প্রশ্ন), ভুল উত্তরে −${bnDigits(activeMock.negativeMarking.toFixed(2))}।`,
                    en: `${activeMock.questionCount} questions, ${activeMock.timeMinutes} minutes (official pace: 36 seconds per question), −${activeMock.negativeMarking.toFixed(2)} per wrong answer.`,
                  })}
                </p>
              ) : null}
              {loadError ? (
                <AlertBox tone="info">
                  {t({
                    bn: 'প্রশ্ন লোড করা যায়নি — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।',
                    en: 'The questions could not be loaded — check your connection and try again.',
                  })}
                </AlertBox>
              ) : null}
              <Button variant="primary" onClick={() => void startSectionMock()} loading={loadingMock}>
                {loadingMock
                  ? t({ bn: 'প্রশ্ন লোড হচ্ছে…', en: 'Loading questions…' })
                  : t({ bn: 'মক শুরু করুন →', en: 'Start the mock →' })}
              </Button>
            </Card>
          ) : (
            <Card style={{ marginTop: 12 }}>
              <p style={{ margin: 0, lineHeight: 1.8 }}>
                {t({
                  bn: 'এই পরীক্ষার কোনো বিষয়ে প্রশ্ন এখনো নেই — তাই মক চালানো যাচ্ছে না। প্রশ্ন প্রকাশিত হলেই মক চালু হবে।',
                  en: 'No subject of this exam has questions yet — so no mock can run. The mock will open once questions are published.',
                })}
              </p>
            </Card>
          )}

          <Card style={{ marginTop: 12 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {t({ bn: 'আরও অনুশীলন করুন', en: 'Keep Practising' })}
            </h2>
            <p style={{ margin: '0 0 10px', lineHeight: 1.8 }}>
              {t({
                bn: 'এই পরীক্ষার বিষয়ভিত্তিক অনুশীলন ও কমন প্রস্তুতি থেকে প্রতিদিন অনুশীলন করুন।',
                en: 'Practise daily from this exam’s subject practice and the common preparation hub.',
              })}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <LinkButton to={`/jobs/${examSlug}`} variant="primary">
                {t({ bn: 'এই পরীক্ষার প্রস্তুতি পাতা', en: 'This exam’s preparation page' })}
              </LinkButton>
              <LinkButton to="/jobs/common" variant="outline">
                {t({ bn: 'কমন প্রস্তুতি', en: 'Common preparation' })}
              </LinkButton>
              <LinkButton to="/jobs/circulars" variant="outline">
                {t({ bn: 'চলমান বিজ্ঞপ্তি', en: 'Running circulars' })}
              </LinkButton>
            </div>
          </Card>

          <Card style={{ marginTop: 12 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {t({ bn: 'ভুল ব্যাংক', en: 'Mistake Bank' })}
            </h2>
            <p style={{ margin: '0 0 10px', lineHeight: 1.8 }}>
              {t({
                bn: `ভুল ব্যাংকে ${bnDigits(mistakeCount)}টি প্রশ্ন জমা আছে — মকে ভুল করলেই প্রশ্ন এখানে জমা হয়, শুধু আপনার ব্রাউজারেই থাকে।`,
                en: `${mistakeCount} question${mistakeCount === 1 ? '' : 's'} saved in your mistake bank — a question lands here whenever you get it wrong in a mock, stored only in your browser.`,
              })}
            </p>
            {mistakeCount > 0 ? (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Button variant="primary" onClick={startMistakeTest}>
                  {t({ bn: 'শুধু ভুলগুলো দিয়ে অনুশীলন করুন →', en: 'Practise with my mistakes only →' })}
                </Button>
                {confirmClearMistakes ? (
                  <>
                    <Button variant="outline" onClick={handleClearMistakes}>
                      {t({ bn: 'হ্যাঁ, সব ভুল মুছে ফেলুন', en: 'Yes, clear all mistakes' })}
                    </Button>
                    <Button variant="outline" onClick={() => setConfirmClearMistakes(false)}>
                      {t({ bn: 'বাতিল', en: 'Cancel' })}
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" onClick={() => setConfirmClearMistakes(true)}>
                    {t({ bn: 'ভুল ব্যাংক মুছে ফেলুন', en: 'Clear mistake bank' })}
                  </Button>
                )}
              </div>
            ) : null}
            {confirmClearMistakes ? (
              <p style={{ margin: '10px 0 0', lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({
                  bn: 'নিশ্চিত? এতে শুধু ভুল ব্যাংকের প্রশ্নগুলো মুছে যাবে — অন্য কিছু মুছবে না।',
                  en: 'Are you sure? This clears only the mistake bank — nothing else.',
                })}
              </p>
            ) : null}
          </Card>
        </>
      ) : phase === 'playing' && questions.length > 0 ? (
        <>
          <Card style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <strong>
                {t({ bn: `প্রশ্ন ${bnDigits(index + 1)} / ${bnDigits(questions.length)}`, en: `Question ${index + 1} / ${questions.length}` })}
              </strong>
              {mistakeMode ? (
                <strong>
                  {t({ bn: 'সময়সীমা নেই — নিজের গতিতে অনুশীলন করুন', en: 'No time limit — practise at your own pace' })}
                </strong>
              ) : (
                <strong style={{ color: secondsLeft <= 60 ? '#B91C1C' : 'inherit' }}>
                  {t({ bn: `সময় বাকি: ${formatTime(secondsLeft)}`, en: `Time left: ${formatTime(secondsLeft)}` })}
                </strong>
              )}
            </div>
            <p style={{ margin: '12px 0', lineHeight: 1.8 }}>{questions[index].questionText}</p>
            {questions[index].topic === 'reading' ? (
              <p style={{ fontSize: 14, lineHeight: 1.8, color: 'var(--ink-soft)' }}>{PUBLIC_BCS_READING_PASSAGE.text}</p>
            ) : null}
            <div style={{ display: 'grid', gap: 8 }}>
              {questions[index].options.map((o) => (
                <button
                  key={o.letter}
                  type="button"
                  onClick={() => setAnswers((a) => ({ ...a, [questions[index].id]: o.letter }))}
                  style={{
                    textAlign: 'left', padding: '10px 12px', borderRadius: 8, cursor: 'pointer',
                    border: answers[questions[index].id] === o.letter ? '2px solid var(--teal-text)' : '1px solid var(--hatch-widget-border)',
                    background: answers[questions[index].id] === o.letter ? 'var(--teal-soft, #E3F2F0)' : 'transparent',
                  }}
                >
                  <strong>{o.letter}.</strong> {o.text}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <Button variant="outline" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}>
                {t({ bn: '← আগেরটি', en: '← Previous' })}
              </Button>
              {index < questions.length - 1 ? (
                <Button variant="primary" onClick={() => setIndex((i) => i + 1)}>
                  {t({ bn: 'পরেরটি →', en: 'Next →' })}
                </Button>
              ) : (
                <Button variant="primary" onClick={submitMock}>
                  {t({ bn: 'জমা দিন', en: 'Submit' })}
                </Button>
              )}
            </div>
          </Card>
          <p style={{ lineHeight: 1.8, color: 'var(--ink-soft)' }}>
            {mistakeMode
              ? t({
                  bn: 'ভুল-ব্যাংক অনুশীলন — সময়সীমা নেই, ভুল উত্তরে নম্বর কাটা হয় না। অনুশীলন মক — নিয়োগ পরীক্ষার ফল নয়।',
                  en: 'Mistake-bank revision — no time limit, no negative marking. Practice mock — not a recruitment exam result.',
                })
              : liveMode
                ? t({
                    bn: 'লাইভ মডেল টেস্ট — একই তারিখে সবাই একই পেপার পায়। অনুশীলন মক — নিয়োগ পরীক্ষার ফল নয়।',
                    en: 'Live Model Test — everyone on the same date gets the same paper. Practice mock — not a recruitment exam result.',
                  })
                : t({
                    bn: 'অনুশীলন মক — নিয়োগ পরীক্ষার ফল নয়।',
                    en: 'Practice mock — not a recruitment exam result.',
                  })}
          </p>
        </>
      ) : phase === 'done' && result ? (
        <>
          <AlertBox tone="info">
            {t({
              bn: 'অনুশীলন ফলাফল — নিয়োগ পরীক্ষার ফল নয়।',
              en: 'Practice result — not a recruitment exam result.',
            })}
          </AlertBox>
          <Card style={{ margin: '12px 0' }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {t({ bn: 'ফলাফল', en: 'Result' })}
            </h2>
            <p style={{ margin: '0 0 6px', lineHeight: 1.8 }}>
              {mistakeMode
                ? t({
                    bn: `নম্বর: ${bnDigits(result.score)} / ${bnDigits(result.total)} (সঠিক ${bnDigits(result.correct)}টি, ভুল ${bnDigits(result.wrong)}টি, উত্তর দেওয়া হয়নি ${bnDigits(result.skipped)}টি; ভুল উত্তরে নম্বর কাটা হয়নি)।`,
                    en: `Score: ${result.score} / ${result.total} (correct ${result.correct}, wrong ${result.wrong}, skipped ${result.skipped}; no negative marking).`,
                  })
                : t({
                    bn: `নম্বর: ${bnDigits(result.score)} / ${bnDigits(result.total)} (সঠিক ${bnDigits(result.correct)}টি, ভুল ${bnDigits(result.wrong)}টি, উত্তর দেওয়া হয়নি ${bnDigits(result.skipped)}টি; ভুল উত্তরে −${bnDigits(result.negativeMarking.toFixed(2))} করে কাটা হয়েছে)।`,
                    en: `Score: ${result.score} / ${result.total} (correct ${result.correct}, wrong ${result.wrong}, skipped ${result.skipped}; −${result.negativeMarking.toFixed(2)} per wrong answer).`,
                  })}
            </p>
            {mistakeMode ? (
              <p style={{ margin: 0, lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({
                  bn: 'ভুল-ব্যাংক অনুশীলন — শুধু আপনার ভুল প্রশ্নগুলো দিয়ে অনুশীলন।',
                  en: 'Mistake-bank revision — practise with only the questions you got wrong.',
                })}
              </p>
            ) : null}
            {liveMode && liveBySubject.length > 0 ? (
              <p style={{ margin: '6px 0 0', lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({
                  bn: `এই পেপারে বিষয় অনুযায়ী প্রশ্ন এসেছে — ${liveBySubject.map((s) => s.bn).join(' · ')}। একই তারিখে সবাই একই পেপার পায়।`,
                  en: `This paper draws questions by subject — ${liveBySubject.map((s) => s.en).join(' · ')}. Everyone on the same date gets the same paper.`,
                })}
              </p>
            ) : null}
          </Card>
          {topicStats.length > 0 ? (
            <Card style={{ margin: '12px 0' }}>
              <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
                {t({ bn: 'বিষয়ভিত্তিক স্কোরকার্ড', en: 'Topic-Wise Scorecard' })}
              </h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', lineHeight: 1.8 }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>
                      {t({ bn: 'বিষয়', en: 'Topic' })}
                    </th>
                    <th style={{ textAlign: 'right', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>
                      {t({ bn: 'উত্তর দেওয়া', en: 'Attempted' })}
                    </th>
                    <th style={{ textAlign: 'right', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>
                      {t({ bn: 'সঠিক', en: 'Correct' })}
                    </th>
                    <th style={{ textAlign: 'right', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>
                      {t({ bn: 'হার', en: 'Rate' })}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {topicStats.map((s) => (
                    <tr key={s.topic}>
                      <td style={{ borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>{topicName(s.topic)}</td>
                      <td style={{ textAlign: 'right', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>{lang === 'bn' ? bnDigits(s.attempted) : s.attempted}</td>
                      <td style={{ textAlign: 'right', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>{lang === 'bn' ? bnDigits(s.correct) : s.correct}</td>
                      <td style={{ textAlign: 'right', borderBottom: '1px solid var(--hatch-widget-border)', padding: '6px 4px' }}>
                        {s.attempted === 0 ? '—' : `${Math.round((s.correct / s.attempted) * 100)}%`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {weakestTopics.length > 0 ? (
                <p style={{ margin: '10px 0 0', lineHeight: 1.8 }}>
                  {t({
                    bn: `দুর্বল দিক: ${weakestTopics.map((s) => topicName(s.topic)).join(', ')} — এই বিষয়গুলো আবার পড়ুন, তারপর আবার মক দিন।`,
                    en: `Weakest topics: ${weakestTopics.map((s) => topicName(s.topic)).join(', ')} — revise these topics, then take the mock again.`,
                  })}
                </p>
              ) : (
                <p style={{ margin: '10px 0 0', lineHeight: 1.8 }}>
                  {t({
                    bn: 'কোনো বিষয়ে ৫০%-এর নিচে হার নেই — এই মকে দুর্বল বিষয় পাওয়া যায়নি।',
                    en: 'No topic fell below a 50% rate — no weak topic found in this mock.',
                  })}
                </p>
              )}
            </Card>
          ) : null}
          {radar && radar.rows.length > 0 ? (
            <Card style={{ margin: '12px 0' }}>
              <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
                {t({ bn: 'দুর্বলতা রাডার', en: 'Weakness Radar' })}
              </h2>
              <p style={{ margin: '0 0 12px', lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({
                  bn: 'শুধু আপনার এই মকের ফলের ভিত্তিতে — এটি অফিসিয়াল মূল্যায়ন নয়।',
                  en: 'Based only on your result in this mock — not an official assessment.',
                })}
              </p>
              {radar.rows.map((r) => (
                <div key={r.topic} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, lineHeight: 1.6 }}>
                    <span>{topicName(r.topic)}</span>
                    <span>
                      {lang === 'bn'
                        ? `${bnDigits(r.correct)}/${bnDigits(r.attempted)} · ${bnDigits(r.pct)}%`
                        : `${r.correct}/${r.attempted} · ${r.pct}%`}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 10, background: 'var(--hatch-widget-surface-muted)', borderRadius: 5,
                      overflow: 'hidden', marginTop: 4,
                    }}
                  >
                    <div
                      style={{
                        width: `${r.pct}%`, height: '100%', borderRadius: 5,
                        background: r.pct < 50 ? '#B91C1C' : r.pct < 70 ? '#B45309' : 'var(--teal-text)',
                      }}
                    />
                  </div>
                </div>
              ))}
              {radar.weakest.length > 0 ? (
                <>
                  {radar.weakest.map((w) => (
                    <p key={w.topic} style={{ margin: '10px 0 0', lineHeight: 1.8 }}>
                      {w.adviceLevel === 'low'
                        ? t({
                            bn: `${topicName(w.topic)}: এই বিষয়টি প্রথমে আবার পড়ুন, তারপর অনুশীলন করুন — আবার মক দিন।`,
                            en: `${topicName(w.topic)}: revise this topic first, then practise — and take the mock again.`,
                          })
                        : t({
                            bn: `${topicName(w.topic)}: এই বিষয়ে আরও অনুশীলন করুন, তারপর আবার মক দিন।`,
                            en: `${topicName(w.topic)}: practise this topic more, then take the mock again.`,
                          })}
                    </p>
                  ))}
                </>
              ) : (
                <p style={{ margin: '10px 0 0', lineHeight: 1.8 }}>
                  {t({
                    bn: 'কোনো বিষয়ে ৫০%-এর নিচে হার নেই — এই মকে দুর্বল বিষয় পাওয়া যায়নি।',
                    en: 'No topic fell below a 50% rate — no weak topic found in this mock.',
                  })}
                </p>
              )}
            </Card>
          ) : null}
          {readiness ? (
            <Card style={{ margin: '12px 0' }}>
              <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
                {t({ bn: 'প্রস্তুতি স্কোর', en: 'Exam Readiness Score' })}
              </h2>
              <p style={{ margin: '0 0 6px', lineHeight: 1.8 }}>
                {t({
                  bn: `${bnDigits(readiness.score)}% — ${READINESS_BAND_BN[readiness.band]} (নির্ভুলতা ${bnDigits(readiness.accuracyPct)}% · গতি ${readiness.speedPct === null ? '—' : `${bnDigits(readiness.speedPct)}%`} · কভারেজ ${bnDigits(readiness.coveragePct)}%)।`,
                  en: `${readiness.score}% — ${READINESS_BAND_EN[readiness.band]} (accuracy ${readiness.accuracyPct}% · speed ${readiness.speedPct === null ? '—' : `${readiness.speedPct}%`} · coverage ${readiness.coveragePct}%).`,
                })}
              </p>
              <p style={{ margin: '0 0 6px', lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({
                  bn: readiness.untimed ? READINESS_FORMULA_UNTIMED_BN : READINESS_FORMULA_BN,
                  en: readiness.untimed ? READINESS_FORMULA_UNTIMED_EN : READINESS_FORMULA_EN,
                })}
              </p>
              <p style={{ margin: 0, lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({ bn: READINESS_SCALE_NOTE_BN, en: READINESS_SCALE_NOTE_EN })}
              </p>
            </Card>
          ) : null}
          <Card style={{ margin: '12px 0' }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {t({ bn: 'কাট-মার্ক তুলনা', en: 'Cut-Mark Comparison' })}
            </h2>
            {latestCut ? (
              <p style={{ margin: 0, lineHeight: 1.8 }}>
                {t({
                  bn: `সর্বশেষ প্রকাশিত কাট-মার্ক (${latestCut.year}): ${bnDigits(latestCut.mark)} নম্বর — উৎস: ${latestCut.source}। এই তুলনা শুধু পূর্ণাঙ্গ মকের স্কোরের সাথে করা যায় — বিভাগের মক বা লাইভ পেপারের নম্বর পূর্ণ পরীক্ষার কাট-মার্কের সাথে মেলানো যায় না।`,
                  en: `Latest published cut-mark (${latestCut.year}): ${latestCut.mark} marks — source: ${latestCut.source}. This comparison only works for a full-mock score — a section-mock or live-paper score cannot be compared with a full-exam cut-mark.`,
                })}
              </p>
            ) : passMark ? (
              <p style={{ margin: 0, lineHeight: 1.8 }}>
                {t({
                  bn: `এই পরীক্ষায় কাট-মার্ক নেই — প্রতি ধাপে পাস নম্বর ${bnDigits(passMark.mark)}/${bnDigits(passMark.total)}। উৎস: ${passMark.source}।`,
                  en: `This exam has no cut-mark — the pass mark is ${passMark.mark}/${passMark.total} at every stage. Source: ${passMark.source}.`,
                })}
              </p>
            ) : (
              <>
                <p style={{ margin: '0 0 6px', lineHeight: 1.8 }}>
                  {t({ bn: cutReason?.bn ?? '', en: cutReason?.en ?? '' })}
                </p>
                <p style={{ margin: 0, lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                  {t({
                    bn: 'পূর্ণাঙ্গ মক চালু হলে এবং কাট-মার্ক প্রকাশিত হলে স্কোরের সাথে তুলনা দেখানো হবে — বিভাগের মক বা লাইভ পেপারের নম্বর পূর্ণ পরীক্ষার কাট-মার্কের সাথে মেলানো যায় না।',
                    en: 'Once a full mock runs and a cut-mark is published, the comparison will appear here — a section-mock or live-paper score cannot be compared with a full-exam cut-mark.',
                  })}
                </p>
              </>
            )}
          </Card>
          <Card style={{ margin: '12px 0' }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {t({ bn: 'ভুল ব্যাংক', en: 'Mistake Bank' })}
            </h2>
            <p style={{ margin: '0 0 6px', lineHeight: 1.8 }}>
              {t({
                bn: 'এই মকে ভুল করা প্রশ্নগুলো আপনার ভুল ব্যাংকে জমা হয়েছে',
                en: 'The questions you got wrong in this mock are saved in your mistake bank — stored only',
              })}
            </p>
            <p style={{ margin: '0 0 10px', lineHeight: 1.8 }}>
              {t({
                bn: `ভুল ব্যাংকে ${bnDigits(mistakeCount)}টি প্রশ্ন জমা আছে।`,
                en: `${mistakeCount} question${mistakeCount === 1 ? '' : 's'} saved in your mistake bank.`,
              })}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Button variant="primary" disabled={mistakeCount === 0} onClick={startMistakeTest}>
                {t({ bn: 'শুধু ভুলগুলো দিয়ে অনুশীলন করুন →', en: 'Practise with my mistakes only →' })}
              </Button>
              {confirmClearMistakes ? (
                <>
                  <Button variant="outline" onClick={handleClearMistakes}>
                    {t({ bn: 'হ্যাঁ, সব ভুল মুছে ফেলুন', en: 'Yes, clear all mistakes' })}
                  </Button>
                  <Button variant="outline" onClick={() => setConfirmClearMistakes(false)}>
                    {t({ bn: 'বাতিল', en: 'Cancel' })}
                  </Button>
                </>
              ) : (
                <Button variant="outline" disabled={mistakeCount === 0} onClick={() => setConfirmClearMistakes(true)}>
                  {t({ bn: 'ভুল ব্যাংক মুছে ফেলুন', en: 'Clear mistake bank' })}
                </Button>
              )}
            </div>
            {confirmClearMistakes ? (
              <p style={{ margin: '10px 0 0', lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({
                  bn: 'নিশ্চিত? এতে শুধু ভুল ব্যাংকের প্রশ্নগুলো মুছে যাবে — অন্য কিছু মুছবে না।',
                  en: 'Are you sure? This clears only the mistake bank — nothing else.',
                })}
              </p>
            ) : null}
          </Card>
          {questions.map((q, i) => (
            <Card key={q.id} style={{ marginBottom: 12 }}>
              <p style={{ margin: '0 0 6px', lineHeight: 1.8 }}>
                <strong>{i + 1}. </strong>
                {q.questionText}
              </p>
              <p style={{ margin: '0 0 6px', lineHeight: 1.8 }}>
                {t({ bn: `আপনার উত্তর: ${answers[q.id] ?? '—'}; সঠিক উত্তর: ${q.correctLetter}`, en: `Your answer: ${answers[q.id] ?? '—'}; correct answer: ${q.correctLetter}` })}
              </p>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.8, color: 'var(--ink-soft)' }}>{q.explanation}</p>
            </Card>
          ))}
          <p>
            <Button variant="primary" onClick={() => setPhase('plan')}>
              {t({ bn: '← ধরনে ফিরুন', en: '← Back to the pattern' })}
            </Button>{' '}
            <LinkButton to="/jobs/recent-repeated" variant="accent">
              {t({ bn: 'সাম্প্রতিক ও বারবার আসা প্রশ্ন →', en: 'Recent & most repeated questions →' })}
            </LinkButton>
          </p>
        </>
      ) : null}

      <p style={{ marginTop: 20 }}>
        <Link to="/jobs" style={{ fontWeight: 600 }}>
          {t({ bn: '← চাকরির প্রস্তুতিতে ফিরুন', en: '← Back to job preparation' })}
        </Link>
      </p>
    </PageShell>
  );
}
