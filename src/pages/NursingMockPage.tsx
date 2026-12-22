// Eduvelto — Nursing practice mock (BNMC pattern, owner order 29 Nov
// 2026, 22:50).
//
// /admissions/nursing/mock?course=bsc|diploma — a PRACTICE mock only:
// 50 questions sampled from the Nursing practice-draft chunks
// (admission-nursing-*, NEEDS-REVIEW, never Verified) in the official
// subject proportions, at the official pace (45 s/question), no
// negative marking (none is stated in the circular), pass 40%.
// The full official paper is 100 MCQ in 75 minutes; this 50-question
// practice version exists because the draft bank holds 15 questions
// per subject. The page says so plainly. Login-free, like the
// syllabus mocks and the practice-draft pages.

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { AlertBox, Button, Card, Chip, LinkButton } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { loadPracticeChunk, type PracticeChunkQuestion } from '../lib/practiceQuestionChunks';
import { shuffleQuestions } from '../lib/mockExam';
import { NURSING_EXAM, nursingCourseBySlug, nursingMockPlan } from '../lib/nursingAdmission';
import ThinGuideSection from '../components/ThinGuideSection';
import { NURSING_MOCK_GUIDE } from '../lib/thinLane4Guides';
import { NURSING_MOCK_EXTRA_GUIDE } from '../lib/thinRemainingLane3Guides';
import { NURSING_MOCK_EXTRA_GUIDE as NURSING_MOCK_NOTEBOOK_GUIDE } from '../lib/thinLane4bGuides';

interface MockQuestion extends PracticeChunkQuestion {
  subjectBn: string;
  subjectEn: string;
}

type Phase = 'intro' | 'loading' | 'playing' | 'done';

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function NursingMockPage() {
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const courseSlug = params.get('course') === 'diploma' ? 'diploma' : 'bsc';
  const plan = useMemo(() => nursingMockPlan(courseSlug), [courseSlug]);
  const course = nursingCourseBySlug(courseSlug);

  const [phase, setPhase] = useState<Phase>('intro');
  const [questions, setQuestions] = useState<MockQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loadError, setLoadError] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startMock = async () => {
    if (!plan) return;
    setLoadError(false);
    setPhase('loading');
    try {
      const seed = Date.now() % 2147483647;
      const chunks = await Promise.all(plan.sections.map((s) => loadPracticeChunk(s.chunkSlug)));
      const picked: MockQuestion[] = [];
      plan.sections.forEach((section, i) => {
        const pool = chunks[i].questions;
        const sampled = shuffleQuestions(pool, seed + i).slice(0, section.count);
        for (const q of sampled) {
          picked.push({ ...q, subjectBn: section.subjectBn, subjectEn: section.subjectEn });
        }
      });
      // Mix subjects so the paper reads like the real one.
      const paper = shuffleQuestions(picked, seed + 99);
      setQuestions(paper);
      setAnswers({});
      setIndex(0);
      setSecondsLeft(plan.timeMinutes * 60);
      setPhase('playing');
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            setPhase('done');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch {
      setLoadError(true);
      setPhase('intro');
    }
  };

  const submitMock = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase('done');
  };

  if (!plan || !course) return null;
  const current = questions[index];
  const score = questions.filter((q) => answers[q.id] === q.correctLetter).length;
  const passed = score >= plan.passMark;
  const bySubject = useMemo(() => {
    const map = new Map<string, { bn: string; en: string; total: number; correct: number }>();
    for (const q of questions) {
      const e = map.get(q.subjectEn) ?? { bn: q.subjectBn, en: q.subjectEn, total: 0, correct: 0 };
      e.total += 1;
      if (answers[q.id] === q.correctLetter) e.correct += 1;
      map.set(q.subjectEn, e);
    }
    return [...map.values()];
  }, [questions, answers]);

  return (
    <PageShell titleBn="নার্সিং অনুশীলন মক" titleEn="Nursing Practice Mock" wide>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        <Chip>{t({ bn: 'BNMC ধরন অনুযায়ী', en: 'Per the BNMC pattern' })}</Chip>
      </div>

      {phase === 'intro' && (
        <div>
          <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 0 }}>
            {t({ bn: 'কোর্স বেছে নিন', en: 'Choose a course' })}
          </h2>
          <div style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
            {(['bsc', 'diploma'] as const).map((slug) => {
              const c = nursingCourseBySlug(slug)!;
              return (
                <Card
                  key={slug}
                  style={slug === courseSlug ? { border: '2px solid var(--teal-text)' } : undefined}
                >
                  <strong style={{ fontSize: 16, color: 'var(--heading)' }}>{t({ bn: c.bn, en: c.en })}</strong>
                  <p style={{ margin: '6px 0 10px', color: 'var(--ink-soft)', lineHeight: 1.8, fontSize: 14 }}>
                    {t({ bn: `${c.durationBn} • আবেদন ফি ৳${c.feeBdt}`, en: `${c.durationYears} years • Fee ৳${c.feeBdt}` })}
                  </p>
                  <Button
                    variant={slug === courseSlug ? 'primary' : 'outline'}
                    onClick={() => setParams({ course: slug }, { replace: true })}
                  >
                    {t({ bn: slug === courseSlug ? 'নির্বাচিত ✓' : 'বেছে নিন', en: slug === courseSlug ? 'Selected ✓' : 'Choose' })}
                  </Button>
                </Card>
              );
            })}
          </div>

          <Card style={{ marginTop: 16 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {t({ bn: 'এই মক সম্পর্কে', en: 'About this mock' })}
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20, lineHeight: 2 }}>
              <li>
                {t({
                  bn: `${plan.questionCount}টি প্রশ্ন, ${plan.timeMinutes} মিনিট (অফিসিয়াল গতি: প্রতি প্রশ্নে ৪৫ সেকেন্ড)। অফিসিয়াল পূর্ণ পত্র ১০০ MCQ, ৭৫ মিনিট — অনুশীলন সংস্করণ ৫০ প্রশ্নের।`,
                  en: `${plan.questionCount} questions, ${plan.timeMinutes} minutes (official pace: 45 seconds per question). The official full paper is 100 MCQs in 75 minutes — this practice version has 50 questions.`,
                })}
              </li>
              <li>
                {t({
                  bn: `পাশ নম্বর ${plan.passMark} (৪০%)। ${NURSING_EXAM.negativeMarkingNoteBn} — তাই ভুল উত্তরে নম্বর কাটা হয় না।`,
                  en: `Pass mark ${plan.passMark} (40%). ${NURSING_EXAM.negativeMarkingNoteEn} — so wrong answers lose no marks.`,
                })}
              </li>
            </ul>
            <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <Button variant="primary" onClick={() => void startMock()}>
                {t({ bn: 'মক শুরু করুন →', en: 'Start the mock →' })}
              </Button>
              <LinkButton to={`/admissions/nursing/${courseSlug}`} variant="outline">
                {t({ bn: 'সিলেবাস দেখুন', en: 'See the syllabus' })}
              </LinkButton>
            </div>
            {loadError ? (
              <AlertBox tone="error">
                {t({ bn: 'প্রশ্ন লোড করা যায়নি — সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।', en: 'Questions could not be loaded — check your connection and try again.' })}
              </AlertBox>
            ) : null}
          </Card>

          <Card style={{ marginTop: 16 }}>
            <h2 style={{ margin: '0 0 8px', fontSize: 18 }}>
              {t({ bn: 'বিষয় অনুযায়ী প্রশ্নের ভাগ', en: 'Questions by subject' })}
            </h2>
            <p style={{ margin: '0 0 10px', lineHeight: 1.8, color: 'var(--ink-soft)' }}>
              {t({
                bn: 'অফিসিয়াল অনুপাত অনুযায়ী এই অনুশীলন মকের প্রশ্ন বিষয় অনুযায়ী ভাগ করা। যে বিষয়ে প্রশ্ন বেশি, প্রস্তুতিতে সেই বিষয়ে সময়ও বেশি দিন; তবে কম প্রশ্নের বিষয় বাদ দিলে সহজ নম্বর হারাবেন।',
                en: 'This practice mock splits its questions by subject in the official proportion. Give more preparation time to subjects with more questions, but do not skip a low-question subject or you will lose easy marks.',
              })}
            </p>
            <table style={{ width: '100%', borderCollapse: 'collapse', lineHeight: 1.8 }}>
              <tbody>
                {plan.sections.map((s) => (
                  <tr key={s.subjectEn} style={{ borderTop: '1px solid var(--hatch-widget-border)' }}>
                    <td style={{ padding: '6px 0' }}>{t({ bn: s.subjectBn, en: s.subjectEn })}</td>
                    <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 700 }}>{s.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <ThinGuideSection guide={NURSING_MOCK_GUIDE} />
          <ThinGuideSection guide={NURSING_MOCK_EXTRA_GUIDE} />
          <ThinGuideSection guide={NURSING_MOCK_NOTEBOOK_GUIDE} />
        </div>
      )}

      {phase === 'loading' && (
        <Card>
          <p style={{ margin: 0, lineHeight: 1.8 }}>{t({ bn: 'প্রশ্ন তৈরি হচ্ছে…', en: 'Preparing your paper…' })}</p>
        </Card>
      )}

      {phase === 'playing' && current && (
        <div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
            <Chip tone="blue">{t({ bn: `সময় বাকি: ${formatTime(secondsLeft)}`, en: `Time left: ${formatTime(secondsLeft)}` })}</Chip>
            <Chip>{t({ bn: `প্রশ্ন ${index + 1} / ${questions.length}`, en: `Question ${index + 1} / ${questions.length}` })}</Chip>
            <Chip>{t({ bn: current.subjectBn, en: current.subjectEn })}</Chip>
          </div>
          <Card>
            <p style={{ margin: '0 0 14px', fontSize: 17, lineHeight: 1.9, fontWeight: 600 }}>{current.questionText}</p>
            <div style={{ display: 'grid', gap: 8 }}>
              {current.options.map((o) => {
                const selected = answers[current.id] === o.letter;
                return (
                  <button
                    key={o.letter}
                    type="button"
                    onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: o.letter }))}
                    style={{
                      textAlign: 'left',
                      padding: '10px 12px',
                      borderRadius: 8,
                      border: selected ? '2px solid var(--teal-text)' : '1px solid var(--hatch-widget-border)',
                      background: selected ? 'var(--teal-soft, #e6f4f1)' : 'var(--hatch-widget-surface)',
                      color: 'var(--hatch-widget-text)',
                      cursor: 'pointer',
                      lineHeight: 1.7,
                    }}
                  >
                    <strong>{o.letter}.</strong> {o.text}
                  </button>
                );
              })}
            </div>
          </Card>
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <Button variant="outline" disabled={index === 0} onClick={() => setIndex(index - 1)}>
              {t({ bn: '← আগের প্রশ্ন', en: '← Previous' })}
            </Button>
            {index < questions.length - 1 ? (
              <Button variant="primary" onClick={() => setIndex(index + 1)}>
                {t({ bn: 'পরের প্রশ্ন →', en: 'Next →' })}
              </Button>
            ) : (
              <Button variant="primary" onClick={submitMock}>
                {t({ bn: 'জমা দিন', en: 'Submit' })}
              </Button>
            )}
            <span style={{ alignSelf: 'center', fontSize: 13, color: 'var(--ink-soft)' }}>
              {t({ bn: `উত্তর দেওয়া হয়েছে: ${Object.keys(answers).length}/${questions.length}`, en: `Answered: ${Object.keys(answers).length}/${questions.length}` })}
            </span>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div>
          <AlertBox tone={passed ? 'ok' : 'error'}>
            {t({
              bn: passed
                ? `অভিনন্দন! আপনি পাশ করেছেন — ${score}/${questions.length} সঠিক (পাশ নম্বর ${plan.passMark})।`
                : `পাশ হয়নি — ${score}/${questions.length} সঠিক (পাশ নম্বর ${plan.passMark})। আবার চেষ্টা করুন।`,
              en: passed
                ? `Congratulations! You passed — ${score}/${questions.length} correct (pass mark ${plan.passMark}).`
                : `Not passed — ${score}/${questions.length} correct (pass mark ${plan.passMark}). Try again.`,
            })}
          </AlertBox>

          <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
            {t({ bn: 'বিষয়ভিত্তিক ফল', en: 'Results by subject' })}
          </h2>
          <Card>
            <table style={{ width: '100%', borderCollapse: 'collapse', lineHeight: 1.8 }}>
              <tbody>
                {bySubject.map((s) => (
                  <tr key={s.en} style={{ borderTop: '1px solid var(--hatch-widget-border)' }}>
                    <td style={{ padding: '6px 0' }}>{t({ bn: s.bn, en: s.en })}</td>
                    <td style={{ padding: '6px 0', textAlign: 'right', fontWeight: 700 }}>
                      {s.correct}/{s.total}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <h2 style={{ fontSize: 19, color: 'var(--heading)', marginTop: 20 }}>
            {t({ bn: 'উত্তর পর্যালোচনা', en: 'Answer review' })}
          </h2>
          {questions.map((q, i) => {
            const picked = answers[q.id];
            const ok = picked === q.correctLetter;
            return (
              <Card key={q.id} style={{ marginBottom: 12 }}>
                <p style={{ margin: '0 0 8px', fontWeight: 600, lineHeight: 1.8 }}>
                  {i + 1}. {q.questionText}{' '}
                  <Chip tone={ok ? 'blue' : 'gold'}>{ok ? t({ bn: 'সঠিক ✓', en: 'Correct ✓' }) : t({ bn: 'ভুল', en: 'Wrong' })}</Chip>
                </p>
                <p style={{ margin: '0 0 4px', lineHeight: 1.8 }}>
                  {t({ bn: 'সঠিক উত্তর: ', en: 'Correct answer: ' })}
                  <strong>
                    {q.correctLetter}. {q.options.find((o) => o.letter === q.correctLetter)?.text}
                  </strong>
                  {picked && picked !== q.correctLetter
                    ? t({ bn: ` — আপনার উত্তর: ${picked}. ${q.options.find((o) => o.letter === picked)?.text ?? ''}`, en: ` — your answer: ${picked}. ${q.options.find((o) => o.letter === picked)?.text ?? ''}` })
                    : null}
                </p>
                <p style={{ margin: 0, lineHeight: 1.8, color: 'var(--ink-soft)', fontSize: 14 }}>{q.explanation}</p>
                <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--muted-ivory)' }}>
                  {t({ bn: 'অনুশীলন-খসড়া — উত্তর ভুল হতে পারে।', en: 'Practice draft — the answer may be wrong.' })}
                </p>
              </Card>
            );
          })}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            <Button variant="primary" onClick={() => void startMock()}>
              {t({ bn: 'আবার মক দিন', en: 'Retake the mock' })}
            </Button>
            <LinkButton to={`/admissions/nursing/${courseSlug}`} variant="outline">
              {t({ bn: 'সিলেবাসে ফিরুন', en: 'Back to the syllabus' })}
            </LinkButton>
            <Link to="/admissions" style={{ alignSelf: 'center', fontWeight: 600 }}>
              {t({ bn: '← ভর্তি প্রস্তুতি', en: '← Admission preparation' })}
            </Link>
          </div>
        </div>
      )}
    </PageShell>
  );
}
