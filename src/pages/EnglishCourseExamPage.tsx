// Eduvelto — English Course Exam (Worker C, 30 Nov 2026; Day 3, 1 Dec 2026).
//
// Route (central integration): /english-course/level-<n>/exam under
// /:lang, chosen by the `level` prop — never by a raw URL slug.
// MCQ-based, like every exam on this platform: 20 questions,
// client-side scoring only, pass mark 12/20 (60%), explanations
// shown after submitting.
//
// Day 3: the result is STORED for signed-in learners in
// users/{uid}/examAttempts (create-only, rules-validated — the
// learner cannot change their own score). Guests see the same
// result unstored, labelled honestly. A result of 70% or more
// makes the learner eligible for the Learning Completion
// Certificate (see /english-course/certificate).
//
// The speaking part is a guided SELF-ASSESSMENT checklist —
// clearly labelled self-assessed in both languages. It is NOT
// scored by the site and no automated speaking score is claimed:
// the learner (or a family member / teacher listening) ticks
// what is true.

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { AlertBox, Button, Card, LinkButton, ProgressBar } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../lib/auth';
import {
  ENGLISH_COURSE_CERTIFICATE_PATH,
  ENGLISH_EXAM_CERTIFICATE_MARK,
  LEVEL1_EXAM,
  LEVEL1_EXAM_PASS_MARK,
  LEVEL2_EXAM,
  LEVEL2_EXAM_PASS_MARK,
  SPEAKING_SELF_ASSESSMENT,
  SPEAKING_SELF_ASSESSMENT_L2,
} from '../lib/englishCourse';
import {
  listEnglishExamAttempts,
  submitEnglishExamAttempt,
  type EnglishCourseLevelId,
  type EnglishExamAttempt,
} from '../lib/englishExamAttempts';

type LevelId = 'level-1' | 'level-2';

export default function EnglishCourseExamPage({ level }: { level: LevelId }) {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const isL1 = level === 'level-1';
  const exam = isL1 ? LEVEL1_EXAM : LEVEL2_EXAM;
  const passMark = isL1 ? LEVEL1_EXAM_PASS_MARK : LEVEL2_EXAM_PASS_MARK;
  const speakingList = isL1 ? SPEAKING_SELF_ASSESSMENT : SPEAKING_SELF_ASSESSMENT_L2;
  const levelLabel = isL1
    ? lang === 'bn'
      ? 'লেভেল ১ — বেসিক'
      : 'Level 1 — Basic'
    : lang === 'bn'
      ? 'লেভেল ২ — এলিমেন্টারি'
      : 'Level 2 — Elementary';
  const levelPath = `/english-course/${level}`;
  const levelId = level as EnglishCourseLevelId;

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [speaking, setSpeaking] = useState<Record<string, boolean>>({});
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'failed' | 'guest'>('idle');
  const [attempts, setAttempts] = useState<EnglishExamAttempt[]>([]);
  const total = exam.length;
  const answered = Object.keys(answers).length;
  const score = submitted
    ? exam.filter((q) => answers[q.id] === q.answerIndex).length
    : 0;
  const percentage = submitted ? Math.round((score / total) * 100) : 0;
  const passed = score >= passMark;
  const certificateEligible = submitted && percentage >= 70;
  const speakingCount = Object.values(speaking).filter(Boolean).length;
  const best = attempts.length > 0 ? Math.max(...attempts.map((a) => a.percentage)) : null;

  async function handleSubmit(): Promise<void> {
    setSubmitted(true);
    if (!user) {
      setSaveState('guest');
      return;
    }
    setSaveState('saving');
    try {
      await submitEnglishExamAttempt({
        uid: user.uid,
        levelId,
        score,
        totalQuestions: total,
      });
      const list = await listEnglishExamAttempts(user.uid, levelId);
      setAttempts(list);
      setSaveState('saved');
    } catch {
      setSaveState('failed');
    }
  }

  return (
    <PageShell titleBn={`লেভেল ${isL1 ? '১' : '২'} পরীক্ষা`} titleEn={`Level ${isL1 ? 1 : 2} Exam`} wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: levelLabel, to: levelPath },
          { label: lang === 'bn' ? 'পরীক্ষা' : 'Exam' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? `${total}টি বহুনির্বাচনি প্রশ্ন (MCQ)। পাস নম্বর ${passMark}/${total}। সব প্রশ্নের উত্তর দিয়ে "জমা দিন" চাপুন — প্রতিটি প্রশ্নের ব্যাখ্যা দেখানো হবে। সাইন ইন থাকলে আপনার ফলাফল সংরক্ষণ করা হবে; সাইন ইন না থাকলে ফলাফল কোথাও সংরক্ষণ করা হয় না।`
          : `${total} multiple-choice questions (MCQ). Pass mark ${passMark}/${total}. Answer all questions and press "Submit" — an explanation is shown for every question. If you are signed in, your result is saved; if not, it is not stored anywhere.`}
      </p>
      <ProgressBar value={total ? (answered / total) * 100 : 0} label={lang === 'bn' ? `উত্তর দেওয়া হয়েছে: ${answered}/${total}` : `Answered: ${answered}/${total}`} />
      {submitted ? (
        <AlertBox tone={passed ? 'ok' : 'error'}>
          {lang === 'bn'
            ? passed
              ? `অভিনন্দন! আপনার নম্বর ${score}/${total} (${percentage}%) — পাস করেছেন।${certificateEligible ? ` ${ENGLISH_EXAM_CERTIFICATE_MARK}/${total} বা তার বেশি পেয়েছেন — আপনি Learning Completion Certificate-এর জন্য যোগ্য।` : ''}`
              : `আপনার নম্বর ${score}/${total} (${percentage}%) — পাস নম্বর ${passMark}। ভুল প্রশ্নগুলোর ব্যাখ্যা পড়ে পাঠগুলো আবার দেখুন, তারপর আবার চেষ্টা করুন।`
            : passed
              ? `Well done! Your score is ${score}/${total} (${percentage}%) — you passed.${certificateEligible ? ` You scored ${ENGLISH_EXAM_CERTIFICATE_MARK}/${total} or more — you are eligible for the Learning Completion Certificate.` : ''}`
              : `Your score is ${score}/${total} (${percentage}%) — the pass mark is ${passMark}. Read the explanations for the questions you missed, revise the lessons, and try again.`}
        </AlertBox>
      ) : null}
      {submitted && saveState === 'saved' ? (
        <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 8, lineHeight: 1.7 }}>
          {lang === 'bn'
            ? `ফলাফল সংরক্ষণ হয়েছে।${best !== null ? ` এই লেভেলে আপনার সেরা ফলাফল ${best}%।` : ''}`
            : `Your result is saved.${best !== null ? ` Your best result in this level is ${best}%.` : ''}`}
        </p>
      ) : null}
      {submitted && saveState === 'guest' ? (
        <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 8, lineHeight: 1.7 }}>
          {lang === 'bn'
            ? 'আপনি সাইন ইন করেননি — এই ফলাফল সংরক্ষণ করা হয়নি। সাইন ইন করে আবার পরীক্ষা দিলে ফলাফল সংরক্ষণ হবে।'
            : 'You are not signed in — this result was not saved. Sign in and retake the exam to save your result.'}
        </p>
      ) : null}
      {submitted && saveState === 'failed' ? (
        <p style={{ fontSize: 14, color: '#b3261e', marginTop: 8, lineHeight: 1.7 }}>
          {lang === 'bn'
            ? 'ফলাফল সংরক্ষণ করা যায়নি — ইন্টারনেট দেখে আবার চেষ্টা করুন। আপনার নম্বর উপরে দেখানো হয়েছে।'
            : 'Your result could not be saved — check your connection and try again. Your score is shown above.'}
        </p>
      ) : null}
      {submitted && certificateEligible ? (
        <div style={{ marginTop: 12 }}>
          <LinkButton to={ENGLISH_COURSE_CERTIFICATE_PATH} variant="primary">
            {lang === 'bn' ? 'সার্টিফিকেট দেখুন →' : 'See your certificate →'}
          </LinkButton>
        </div>
      ) : null}
      <div style={{ display: 'grid', gap: 16, marginTop: 20 }}>
        {exam.map((q, qi) => {
          const chosen = answers[q.id];
          const wrong = submitted && chosen !== undefined && chosen !== q.answerIndex;
          return (
            <Card key={q.id}>
              <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
                {qi + 1}. {lang === 'bn' ? q.questionBn : q.questionEn}
              </div>
              <div style={{ display: 'grid', gap: 8, marginTop: 12 }}>
                {q.options.map((opt, oi) => {
                  const isAnswer = submitted && oi === q.answerIndex;
                  const isChosenWrong = wrong && oi === chosen;
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                      style={{
                        textAlign: 'left',
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: isAnswer
                          ? '2px solid green'
                          : isChosenWrong
                            ? '2px solid red'
                            : chosen === oi
                              ? '2px solid var(--hatch-widget-accent, #1a73e8)'
                              : '1px solid var(--hatch-widget-border, #ccc)',
                        background: isAnswer ? '#e6f4ea' : isChosenWrong ? '#fce8e6' : 'transparent',
                        cursor: submitted ? 'default' : 'pointer',
                        fontSize: 15,
                      }}
                    >
                      {String.fromCharCode(65 + oi)}. {opt}
                      {isAnswer ? (lang === 'bn' ? ' ✓ সঠিক' : ' ✓ Correct') : ''}
                      {isChosenWrong ? (lang === 'bn' ? ' ✗ ভুল' : ' ✗ Wrong') : ''}
                    </button>
                  );
                })}
              </div>
              {submitted ? (
                <p style={{ margin: '12px 0 0', fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>
                  {lang === 'bn' ? `ব্যাখ্যা: ${q.explanationBn}` : `Explanation: ${q.explanationEn}`}
                </p>
              ) : null}
            </Card>
          );
        })}
      </div>
      {!submitted ? (
        <div style={{ marginTop: 24 }}>
          <Button
            onClick={handleSubmit}
            disabled={answered < total}
          >
            {lang === 'bn'
              ? answered < total
                ? `জমা দিন (${answered}/${total} উত্তর দেওয়া হয়েছে)`
                : 'জমা দিন — ফলাফল দেখুন'
              : answered < total
                ? `Submit (${answered}/${total} answered)`
                : 'Submit — see your result'}
          </Button>
        </div>
      ) : (
        <div style={{ marginTop: 24 }}>
          <Button
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
              setSaveState('idle');
              setAttempts([]);
            }}
          >
            {lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Try again'}
          </Button>
        </div>
      )}

      <h2 style={{ fontSize: 20, margin: '32px 0 8px' }}>
        {lang === 'bn' ? 'বলার অংশ — নিজে যাচাই করুন' : 'Speaking part — self-assessment'}
      </h2>
      <AlertBox tone="info">
        {lang === 'bn'
          ? 'এই অংশের কোনো নম্বর সাইট দেয় না — এটি স্ব-মূল্যায়ন (self-assessed)। নিজে বলুন, অথবা পরিবারের কেউ শুনে টিক দিন। এখানে কোনো স্বয়ংক্রিয় বলার মূল্যায়ন নেই।'
          : 'This part is NOT scored by the site — it is a self-assessment. Speak aloud yourself, or ask a family member or teacher to listen and tick. There is no automated speaking scoring here.'}
      </AlertBox>
      <div style={{ display: 'grid', gap: 8, marginTop: 16 }}>
        {speakingList.map((item) => (
          <label key={item.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.7, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={!!speaking[item.id]}
              onChange={(e) => setSpeaking((s) => ({ ...s, [item.id]: e.target.checked }))}
              style={{ marginTop: 5 }}
            />
            <span>{lang === 'bn' ? item.bn : item.en}</span>
          </label>
        ))}
      </div>
      <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 12 }}>
        {lang === 'bn'
          ? `আপনি টিক দিয়েছেন: ${speakingCount}/${speakingList.length}টি — এটি শুধু আপনার নিজের হিসাব।`
          : `You ticked: ${speakingCount}/${speakingList.length} — this is only your own record.`}
      </p>
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16 }}>
        <Link to={levelPath}>{lang === 'bn' ? `${levelLabel}-এ ফিরে যান` : `Back to ${levelLabel}`}</Link>
      </p>
    </PageShell>
  );
}
