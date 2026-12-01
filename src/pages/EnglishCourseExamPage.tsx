// Eduvelto — English Course Level 1 Exam (Worker C, 30 Nov 2026).
//
// Route (central integration): /english-course/level-1/exam under
// /:lang. MCQ-based, like every exam on this platform: 20
// questions, client-side scoring only, pass mark 12/20 (60%),
// explanations shown after submitting. No login, no Firestore
// reads or writes, no result is stored.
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
import { AlertBox, Button, Card, ProgressBar } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import {
  LEVEL1_EXAM,
  LEVEL1_EXAM_PASS_MARK,
  SPEAKING_SELF_ASSESSMENT,
} from '../lib/englishCourse';

export default function EnglishCourseExamPage() {
  const { lang } = useLanguage();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [speaking, setSpeaking] = useState<Record<string, boolean>>({});
  const total = LEVEL1_EXAM.length;
  const answered = Object.keys(answers).length;
  const score = submitted
    ? LEVEL1_EXAM.filter((q) => answers[q.id] === q.answerIndex).length
    : 0;
  const passed = score >= LEVEL1_EXAM_PASS_MARK;
  const speakingCount = Object.values(speaking).filter(Boolean).length;

  return (
    <PageShell titleBn="লেভেল ১ পরীক্ষা" titleEn="Level 1 Exam" wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: lang === 'bn' ? 'লেভেল ১ — বেসিক' : 'Level 1 — Basic', to: '/english-course/level-1' },
          { label: lang === 'bn' ? 'পরীক্ষা' : 'Exam' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {lang === 'bn'
          ? `${total}টি বহুনির্বাচনি প্রশ্ন (MCQ)। পাস নম্বর ${LEVEL1_EXAM_PASS_MARK}/${total}। সব প্রশ্নের উত্তর দিয়ে "জমা দিন" চাপুন — প্রতিটি প্রশ্নের ব্যাখ্যা দেখানো হবে। আপনার উত্তর কোথাও সংরক্ষণ করা হয় না।`
          : `${total} multiple-choice questions (MCQ). Pass mark ${LEVEL1_EXAM_PASS_MARK}/${total}. Answer all questions and press "Submit" — an explanation is shown for every question. Your answers are not stored anywhere.`}
      </p>
      <ProgressBar value={total ? (answered / total) * 100 : 0} label={lang === 'bn' ? `উত্তর দেওয়া হয়েছে: ${answered}/${total}` : `Answered: ${answered}/${total}`} />
      {submitted ? (
        <AlertBox tone={passed ? 'ok' : 'error'}>
          {lang === 'bn'
            ? passed
              ? `অভিনন্দন! আপনার নম্বর ${score}/${total} — পাস করেছেন। লেভেল ২-এর পাঠ এখনো তৈরি হচ্ছে; তৈরি হলে এখান থেকেই শুরু করতে পারবেন। আপাতত লেভেল ১-এর পাঠগুলো আবার দেখে নিতে পারেন।`
              : `আপনার নম্বর ${score}/${total} — পাস নম্বর ${LEVEL1_EXAM_PASS_MARK}। ভুল প্রশ্নগুলোর ব্যাখ্যা পড়ে পাঠগুলো আবার দেখুন, তারপর আবার চেষ্টা করুন।`
            : passed
              ? `Well done! Your score is ${score}/${total} — you passed. Level 2 lessons are still being written; you will be able to start them here once they are ready. For now, you can revise the Level 1 lessons.`
              : `Your score is ${score}/${total} — the pass mark is ${LEVEL1_EXAM_PASS_MARK}. Read the explanations for the questions you missed, revise the lessons, and try again.`}
        </AlertBox>
      ) : null}
      <div style={{ display: 'grid', gap: 16, marginTop: 20 }}>
        {LEVEL1_EXAM.map((q, qi) => {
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
            onClick={() => setSubmitted(true)}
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
        {SPEAKING_SELF_ASSESSMENT.map((item) => (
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
          ? `আপনি টিক দিয়েছেন: ${speakingCount}/${SPEAKING_SELF_ASSESSMENT.length}টি — এটি শুধু আপনার নিজের হিসাব।`
          : `You ticked: ${speakingCount}/${SPEAKING_SELF_ASSESSMENT.length} — this is only your own record.`}
      </p>
      <p style={{ fontSize: 14, lineHeight: 1.7, marginTop: 16 }}>
        <Link to="/english-course/level-1">{lang === 'bn' ? 'লেভেল ১-এ ফিরে যান' : 'Back to Level 1'}</Link>
      </p>
    </PageShell>
  );
}
