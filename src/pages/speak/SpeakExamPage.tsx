// Eduvelto Speak — final test (2 Dec 2026, Spoken certificate).
//
// Route: /english-course/speak/exam/<unit> (greetings and
// introducing-yourself), chosen by the `unit` prop — never by a
// raw URL slug. MCQ-based, like every exam on this platform: 20 fresh questions on what the unit taught — new sentences and
// scenarios, never the lesson questions themselves — pass mark 12/20 (60%), explanations shown after
// submitting.
//
// The result is STORED for signed-in learners in
// users/{uid}/examAttempts (create-only, rules-validated — the
// learner cannot change their own score). Guests see the same
// result unstored, labelled honestly. A result of 70% or more
// makes the learner eligible for the Spoken certificate (see
// /english-course/speak/certificate).
//
// No speaking self-assessment section here (unlike the Academy
// exam): the Speak lessons themselves ARE the speaking practice
// (speak-out exercises with a mic), and the final tests the
// knowledge those lessons taught.

import { useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { AlertBox, Button, Card, LinkButton, ProgressBar } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../lib/auth';
import { speakUnitBySlug } from '../../lib/speakCourse';
import {
  SPEAK_FINAL_CERTIFICATE_MARK,
  SPEAK_FINAL_PASS_MARK,
  buildSpeakFinalQuestions,
  listSpeakExamAttempts,
  submitSpeakExamAttempt,
  type SpeakExamAttempt,
  type SpeakUnitId,
} from '../../lib/speakExam';

export default function SpeakExamPage({ unit: unitSlug }: { unit: string }) {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const unit = speakUnitBySlug(unitSlug);
  const questions = unit ? buildSpeakFinalQuestions(unit.id) : [];
  const unitId = unit?.id as SpeakUnitId | undefined;
  const unitLabel =
    unit !== undefined
      ? lang === 'bn'
        ? unit.titleBn
        : unit.titleEn
      : '';

  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'failed' | 'guest'>('idle');
  const [attempts, setAttempts] = useState<SpeakExamAttempt[]>([]);
  const total = questions.length;
  const answered = Object.keys(answers).length;
  const score = submitted
    ? questions.filter((q) => answers[q.id] === q.answerIndex).length
    : 0;
  const percentage = submitted ? Math.round((score / total) * 100) : 0;
  const passed = score >= SPEAK_FINAL_PASS_MARK;
  const certificateEligible = submitted && percentage >= 70;
  const best = attempts.length > 0 ? Math.max(...attempts.map((a) => a.percentage)) : null;

  async function handleSubmit(): Promise<void> {
    setSubmitted(true);
    if (!user || !unitId) {
      setSaveState('guest');
      return;
    }
    setSaveState('saving');
    try {
      await submitSpeakExamAttempt({
        uid: user.uid,
        unitId,
        score,
        totalQuestions: total,
      });
      const list = await listSpeakExamAttempts(user.uid, unitId);
      setAttempts(list);
      setSaveState('saved');
    } catch {
      setSaveState('failed');
    }
  }

  if (!unit || total === 0) {
    return (
      <PageShell titleBn="পরীক্ষা পাওয়া যায়নি" titleEn="Exam not found" wide maxWidth={960}>
        <p style={{ color: 'var(--muted)', fontSize: 15, lineHeight: 1.7 }}>
          {lang === 'bn'
            ? 'এই ঠিকানায় কোনো চূড়ান্ত পরীক্ষা নেই।'
            : 'There is no final test at this address.'}
        </p>
        <LinkButton to="/english-course" variant="primary">
          {lang === 'bn' ? 'Eduvelto Speak' : 'Eduvelto Speak'}
        </LinkButton>
      </PageShell>
    );
  }

  return (
    <PageShell titleBn={`${unitLabel} — চূড়ান্ত পরীক্ষা`} titleEn={`${unitLabel} — Final Test`} wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: unitLabel, to: unit.path },
          { label: lang === 'bn' ? 'চূড়ান্ত পরীক্ষা' : 'Final Test' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? `${total}টি বহুনির্বাচনি প্রশ্ন (MCQ) — এই ইউনিটে যা শিখেছেন, তার উপর নতুন প্রশ্ন। পাস নম্বর ${SPEAK_FINAL_PASS_MARK}/${total}। সব প্রশ্নের উত্তর দিয়ে "জমা দিন" চাপুন — প্রতিটি প্রশ্নের ব্যাখ্যা দেখানো হবে। সাইন ইন থাকলে আপনার ফলাফল সংরক্ষণ করা হবে; সাইন ইন না থাকলে ফলাফল কোথাও সংরক্ষণ করা হয় না।`
          : `${total} multiple-choice questions (MCQ) — fresh questions on what this unit taught. Pass mark ${SPEAK_FINAL_PASS_MARK}/${total}. Answer all questions and press "Submit" — an explanation is shown for every question. If you are signed in, your result is saved; if not, it is not stored anywhere.`}
      </p>
      <ProgressBar value={total ? (answered / total) * 100 : 0} label={lang === 'bn' ? `উত্তর দেওয়া হয়েছে: ${answered}/${total}` : `Answered: ${answered}/${total}`} />
      {submitted ? (
        <AlertBox tone={passed ? 'ok' : 'error'}>
          {lang === 'bn'
            ? passed
              ? `অভিনন্দন! আপনার নম্বর ${score}/${total} (${percentage}%) — পাস করেছেন।${certificateEligible ? ` ${SPEAK_FINAL_CERTIFICATE_MARK}/${total} বা তার বেশি পেয়েছেন — আপনি Spoken সার্টিফিকেটের জন্য যোগ্য।` : ''}`
              : `আপনার নম্বর ${score}/${total} (${percentage}%) — পাস নম্বর ${SPEAK_FINAL_PASS_MARK}। ভুল প্রশ্নগুলোর ব্যাখ্যা পড়ে পাঠগুলো আবার দেখুন, তারপর আবার চেষ্টা করুন।`
            : passed
              ? `Well done! Your score is ${score}/${total} (${percentage}%) — you passed.${certificateEligible ? ` You scored ${SPEAK_FINAL_CERTIFICATE_MARK}/${total} or more — you are eligible for the Spoken certificate.` : ''}`
              : `Your score is ${score}/${total} (${percentage}%) — the pass mark is ${SPEAK_FINAL_PASS_MARK}. Read the explanations for the questions you missed, revise the lessons, and try again.`}
        </AlertBox>
      ) : null}
      {submitted && saveState === 'saved' ? (
        <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 8, lineHeight: 1.7 }}>
          {lang === 'bn'
            ? `ফলাফল সংরক্ষণ হয়েছে।${best !== null ? ` এই ইউনিটে আপনার সেরা ফলাফল ${best}%।` : ''}`
            : `Your result is saved.${best !== null ? ` Your best result in this unit is ${best}%.` : ''}`}
        </p>
      ) : null}
      {submitted && saveState === 'guest' ? (
        <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 8, lineHeight: 1.7 }}>
          {lang === 'bn'
            ? 'আপনি সাইন ইন করেননি — এই ফলাফল সংরক্ষণ করা হয়নি। সাইন ইন করে আবার পরীক্ষা দিলে ফলাফল সংরক্ষণ হবে।'
            : 'You are not signed in — this result was not saved. Sign in and retake the test to save your result.'}
        </p>
      ) : null}
      {submitted && saveState === 'failed' ? (
        <p style={{ fontSize: 14, color: 'var(--error)', marginTop: 8, lineHeight: 1.7 }}>
          {lang === 'bn'
            ? 'ফলাফল সংরক্ষণ করা যায়নি — ইন্টারনেট দেখে আবার চেষ্টা করুন। আপনার নম্বর উপরে দেখানো হয়েছে।'
            : 'Your result could not be saved — check your connection and try again. Your score is shown above.'}
        </p>
      ) : null}
      {submitted && certificateEligible ? (
        <div style={{ marginTop: 12 }}>
          <LinkButton to="/english-course/speak/certificate" variant="primary">
            {lang === 'bn' ? 'সার্টিফিকেট দেখুন →' : 'See your certificate →'}
          </LinkButton>
        </div>
      ) : null}
      <div style={{ display: 'grid', gap: 16, marginTop: 20 }}>
        {questions.map((q, qi) => {
          const chosen = answers[q.id];
          const wrong = submitted && chosen !== undefined && chosen !== q.answerIndex;
          return (
            <Card key={q.id}>
              <div style={{ fontWeight: 700, color: 'var(--heading)', fontSize: 16 }}>
                {qi + 1}. {q.question}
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
                      aria-pressed={chosen === oi}
                      onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                      style={{
                        textAlign: 'left',
                        minHeight: 44,
                        padding: '10px 12px',
                        borderRadius: 8,
                        color: 'var(--heading)',
                        overflowWrap: 'anywhere',
                        border: isAnswer
                          ? '2px solid var(--success)'
                          : isChosenWrong
                            ? '2px solid var(--error)'
                            : chosen === oi
                              ? '2px solid var(--hatch-widget-accent, #1a73e8)'
                              : '1px solid var(--hatch-widget-border, #ccc)',
                        background: isAnswer ? 'var(--home-tint-green)' : isChosenWrong ? 'var(--error-bg)' : 'transparent',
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
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16 }}>
        <Link to={unit.path}>{lang === 'bn' ? `${unitLabel}-এ ফিরে যান` : `Back to ${unitLabel}`}</Link>
      </p>
    </PageShell>
  );
}
