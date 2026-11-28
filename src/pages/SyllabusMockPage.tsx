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
// questions would show "এই বিষয়ে যাচাইকৃত প্রশ্ন এখনো নেই"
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

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { AlertBox, Button, Card, Chip, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { PUBLIC_BCS_READING_PASSAGE, PUBLIC_BCS_TOPICS } from '../lib/publicBcsEnglish';
import {
  BANK_STATE,
  RECENT_REPEATED_COUNT,
  SYLLABUS_MOCK_EXAMS,
  bnDigits,
  syllabusMockPlan,
  type MockQuestion,
  type SectionMockPlan,
  type SyllabusMockPlan,
} from '../lib/jobAdmissionPrep';
import { chunkSlugForSubject, loadVerifiedChunk } from '../lib/verifiedQuestionChunks';
import {
  clearMistakeBank,
  loadMistakeBank,
  mistakeBankQuestions,
  recordMistakes,
} from '../lib/mistakeBank';
import { buildWeaknessRadar } from '../lib/weaknessRadar';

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

  // Switching exam resets any running mock.
  useEffect(() => {
    setPhase('plan');
    setQuestions([]);
    setAnswers({});
    setIndex(0);
    setSelectedSubject(null);
    setMistakeMode(false);
    setConfirmClearMistakes(false);
    recordedRef.current = null;
    if (timerRef.current) clearInterval(timerRef.current);
  }, [examSlug]);

  // The hub count line: refresh the bank size whenever the hub is shown.
  useEffect(() => {
    if (phase === 'plan') setMistakeCount(loadMistakeBank().length);
  }, [phase]);

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current);
  }, []);

  const startSectionMock = async () => {
    if (!activeMock || loadingMock) return;
    setMistakeMode(false);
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
      setQuestions(picked);
      setAnswers({});
      setIndex(0);
      setSecondsLeft(activeMock.timeMinutes * 60);
      setPhase('playing');
      if (timerRef.current) clearInterval(timerRef.current);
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
    recordedRef.current = null;
    setPhase('playing');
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
   *  (enforced inside recordMistakes). */
  useEffect(() => {
    if (phase !== 'done' || questions.length === 0) return;
    const key = questions.map((q) => q.id).join('|');
    if (recordedRef.current === key) return;
    recordedRef.current = key;
    recordMistakes(questions, answers, examSlug, activeMock?.subjectNameEn ?? '');
    setMistakeCount(loadMistakeBank().length);
  }, [phase, questions, answers, examSlug, activeMock]);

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
    // mock uses its verified negative marking.
    const negativeMarking = mistakeMode ? 0 : activeMock?.negativeMarking ?? 0;
    const score = correct - wrong * negativeMarking;
    return { correct, wrong, skipped, score, total: questions.length, negativeMarking };
  }, [phase, questions, answers, activeMock, mistakeMode]);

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

  const examName = EXAM_NAMES[examSlug];

  return (
    <PageShell titleBn="সিলেবাস-ভিত্তিক মক টেস্ট" titleEn="Syllabus-Based Mock Test" wide>
      <p style={{ lineHeight: 1.8, color: 'var(--ink-soft)' }}>
        {t({
          bn: 'পরীক্ষা বেছে নিন — প্রশ্ন আসবে সেই পরীক্ষার অফিসিয়াল সিলেবাস ও নম্বর-বণ্টন অনুযায়ী, আসল সময় ও নেগেটিভ মার্কিংসহ। শুধু যাচাইকৃত প্রশ্নই দেওয়া হয়।',
          en: 'Pick an exam — questions follow that exam’s official syllabus and mark distribution, with real timing and negative marking. Only verified questions are served.',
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

          <Card style={{ marginBottom: 12 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {t({ bn: 'বিষয়ভিত্তিক নম্বর-বণ্টন ও যাচাইকৃত প্রশ্ন', en: 'Subject-Wise Marks & Verified Questions' })}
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
                    {t({ bn: 'যাচাইকৃত প্রশ্ন', en: 'Verified questions' })}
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
                        ? t({ bn: 'এই বিষয়ে যাচাইকৃত প্রশ্ন এখনো নেই', en: 'No verified questions for this subject yet' })
                        : lang === 'bn' ? bnDigits(s.verifiedAvailable) : s.verifiedAvailable}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {plan.fullMockPossible ? null : (
            <AlertBox tone="info">
              {t({
                bn: `পূর্ণ মক এখনো দেওয়া যাচ্ছে না — সব বিষয়ে যাচাইকৃত প্রশ্ন যথেষ্ট নেই। এই পরীক্ষার পূর্ণ মকের জন্য আরও ${bnDigits(plan.fullMockShortfall)}টি যাচাইকৃত প্রশ্ন লাগবে। ব্যাংকে যাচাইকৃত প্রশ্ন ${bnDigits(BANK_STATE.jobVerified)}টি, কিন্তু পাবলিক বান্ডেলে এখন ${bnDigits(RECENT_REPEATED_COUNT)}টি যাচাইকৃত প্রশ্ন আছে (বিসিএস ইংরেজি ব্যাচ ১-এর ৩৫টি + ৪৬তম বিসিএস প্রিলিমিনারি PYQ ১৭৩টি) — সব বিষয়ে পূর্ণ মকের জন্য যথেষ্ট নয়।`,
                en: `A full mock is not available yet — not every subject has enough verified questions. A full mock for this exam needs ${plan.fullMockShortfall} more verified questions. The bank holds ${BANK_STATE.jobVerified} verified questions, but the public bundle now has ${RECENT_REPEATED_COUNT} verified questions (35 BCS English Batch 1 + 173 46th BCS Preliminary PYQs) — not enough in every subject for a full mock.`,
              })}
            </AlertBox>
          )}

          {plan.sectionMocks.length > 0 ? (
            <Card style={{ marginTop: 12 }}>
              <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
                {t({ bn: 'চালানো যাবে: বিভাগের মক', en: 'Runnable now: section mocks' })}
              </h2>
              <p style={{ margin: '0 0 10px', lineHeight: 1.8, color: 'var(--ink-soft)' }}>
                {t({
                  bn: 'বিষয় বেছে নিন — প্রতিটি মক অফিসিয়াল গতিতে (৩৬ সেকেন্ড/প্রশ্ন) চলে, শুধু যাচাইকৃত প্রশ্ন দিয়ে।',
                  en: 'Pick a subject — every mock runs at the official pace (36 seconds per question), with verified questions only.',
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
                      bn: `${bnDigits(m.questionCount)}টি প্রশ্ন, ${bnDigits(m.timeMinutes)} মিনিট — ${bnDigits(m.sectionMarks)} নম্বরের বিভাগে ${bnDigits(m.poolSize)}টি যাচাইকৃত প্রশ্ন`,
                      en: `${m.questionCount} questions, ${m.timeMinutes} minutes — ${m.poolSize} verified questions in a ${m.sectionMarks}-mark section`,
                    })}
                  </button>
                ))}
              </div>
              {activeMock ? (
                <p style={{ margin: '0 0 10px', lineHeight: 1.8 }}>
                  {t({
                    bn: `${bnDigits(activeMock.questionCount)}টি যাচাইকৃত প্রশ্ন, ${bnDigits(activeMock.timeMinutes)} মিনিট (অফিসিয়াল গতি: ৩৬ সেকেন্ড/প্রশ্ন), ভুল উত্তরে −${bnDigits(activeMock.negativeMarking.toFixed(2))}।`,
                    en: `${activeMock.questionCount} verified questions, ${activeMock.timeMinutes} minutes (official pace: 36 seconds per question), −${activeMock.negativeMarking.toFixed(2)} per wrong answer.`,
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
                  bn: 'এই পরীক্ষার কোনো বিষয়ে যাচাইকৃত প্রশ্ন এখনো নেই — তাই মক চালানো যাচ্ছে না। যাচাইকৃত প্রশ্ন প্রকাশিত হলেই মক চালু হবে।',
                  en: 'No subject of this exam has verified questions yet — so no mock can run. The mock will open once verified questions are published.',
                })}
              </p>
            </Card>
          )}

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
          <Card style={{ margin: '12px 0' }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {t({ bn: 'ভুল ব্যাংক', en: 'Mistake Bank' })}
            </h2>
            <p style={{ margin: '0 0 6px', lineHeight: 1.8 }}>
              {t({
                bn: 'এই মকে ভুল করা প্রশ্নগুলো আপনার ভুল ব্যাংকে জমা হয়েছে — শুধু আপনার ব্রাউজারেই থাকে, কোথাও পাঠানো হয় না।',
                en: 'The questions you got wrong in this mock are saved in your mistake bank — stored only in your browser, never sent anywhere.',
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
