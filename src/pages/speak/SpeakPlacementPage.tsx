// Eduvelto Speak — placement test (1 Dec 2026; Batch 6, 3 Dec 2026).
//
// Five questions across the Greetings unit (Unit 2 — Alphabet &
// Sounds is Unit 1 and is never locked). Score 4/5 or more and the
// whole Greetings unit is marked complete (all three lessons +
// XP + streak day) — and ONLY that unit. Score less and the learner
// is sent to the Greetings unit to learn it — nothing is faked, the
// test only skips what the learner already knows.

import { useState } from 'react';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { AlertBox, LinkButton } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../lib/auth';
import { markLessonComplete } from '../../lib/progress';
import {
  SPEAK_PLACEMENT_PASS_MARK,
  SPEAK_PLACEMENT_QUESTIONS,
  SPEAK_SUBJECT,
  speakUnitBySlug,
} from '../../lib/speakCourse';
import { loadSpeakState, passPlacement } from '../../lib/speakProgress';
import MithuMascot from '../../components/speak/MithuMascot';

export default function SpeakPlacementPage() {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [passed, setPassed] = useState(false);
  const [saveError, setSaveError] = useState('');

  const questions = SPEAK_PLACEMENT_QUESTIONS;
  const total = questions.length;
  const current = questions[index];
  const isLast = index === total - 1;

  async function finish(finalScore: number): Promise<void> {
    const ok = finalScore >= SPEAK_PLACEMENT_PASS_MARK;
    setPassed(ok);
    setDone(true);
    if (!ok) return;
    // Batch 6: only the Greetings unit's 3 lessons are marked complete —
    // never the whole path (with 25 units that would complete 75 lessons).
    const greetings = speakUnitBySlug('greetings');
    const lessonIds = greetings ? greetings.lessons.map((l) => l.id) : [];
    passPlacement(loadSpeakState(), lessonIds);
    if (user) {
      try {
        for (const id of lessonIds) {
          await markLessonComplete(user.uid, SPEAK_SUBJECT, id, 1, 1);
        }
      } catch {
        setSaveError(
          lang === 'bn'
            ? 'অগ্রগতি সার্ভারে সংরক্ষণ করা যায়নি — তবে এই ডিভাইসে সংরক্ষিত আছে।'
            : 'Progress could not be saved to the server — but it is saved on this device.',
        );
      }
    }
  }

  function pick(i: number): void {
    if (picked !== null) return;
    setPicked(i);
    if (i === current.answerIndex) {
      const nextScore = score + 1;
      setScore(nextScore);
      if (isLast) void finish(nextScore);
    } else if (isLast) {
      void finish(score);
    }
  }

  function next(): void {
    if (index + 1 >= total) return;
    setIndex((i) => i + 1);
    setPicked(null);
  }

  return (
    <PageShell titleBn="প্লেসমেন্ট পরীক্ষা" titleEn="Placement Test" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'প্লেসমেন্ট পরীক্ষা' : 'Placement test' },
        ]}
      />

      {!done ? (
        <div>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 16px' }}>
            {lang === 'bn'
              ? `শুভেচ্ছা ইউনিটের ${total}টি প্রশ্ন — ${SPEAK_PLACEMENT_PASS_MARK}টি ঠিক হলে শুভেচ্ছা ইউনিট সম্পূর্ণ হবে।`
              : `${total} questions on the Greetings unit — get ${SPEAK_PLACEMENT_PASS_MARK} right and the Greetings unit is complete.`}
          </p>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 12px' }}>
            {lang === 'bn' ? `প্রশ্ন ${index + 1} / ${total}` : `Question ${index + 1} of ${total}`}
          </p>
          <p style={{ fontSize: 19, fontWeight: 700, color: 'var(--heading)', margin: '0 0 16px', lineHeight: 1.6 }}>
            {lang === 'bn' ? current.questionBn : current.questionEn}
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            {current.options.map((opt, i) => {
              const isCorrect = i === current.answerIndex;
              const isPicked = picked === i;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => pick(i)}
                  className={`ev-speak-option${isPicked ? ' ev-speak-option--picked' : ''}${picked !== null && isCorrect ? ' ev-speak-option--right' : ''}${picked !== null && isPicked && !isCorrect ? ' ev-speak-option--wrong' : ''}`}
                  aria-label={`${opt}${picked !== null && isCorrect ? ` — ${lang === 'bn' ? 'সঠিক উত্তর' : 'correct answer'}` : picked !== null && isPicked ? ` — ${lang === 'bn' ? 'আপনার উত্তর, ভুল' : 'your answer, wrong'}` : ''}`}
                >
                  {opt}
                  {picked !== null && isCorrect ? ' ✓' : picked !== null && isPicked ? ' ✗' : ''}
                </button>
              );
            })}
          </div>
          {picked !== null && !isLast && (
            <div style={{ marginTop: 16 }}>
              <button type="button" className="ev-speak-continue" onClick={next}>
                {lang === 'bn' ? 'পরেরটি' : 'Next'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <MithuMascot mood={passed ? 'cheering' : 'thinking'} size={120} />
          </div>
          <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '16px 0 8px' }}>
            {passed
              ? lang === 'bn'
                ? 'পাস করেছেন — শুভেচ্ছা ইউনিট সম্পূর্ণ!'
                : 'You passed — the Greetings unit is complete!'
              : lang === 'bn'
                ? 'এবার হয়নি — চিন্তা নেই!'
                : 'Not this time — no worries!'}
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--heading)', margin: '0 0 8px' }}>
            {lang === 'bn'
              ? `${total}টির মধ্যে ${score}টি ঠিক হয়েছে।`
              : `${score} of ${total} correct.`}
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 20px' }}>
            {passed
              ? lang === 'bn'
                ? 'শুভেচ্ছা জানাতে আপনি ইতিমধ্যেই পারেন — পরের ইউনিট (নিজের পরিচয়) থেকে শুরু করুন।'
                : 'You already know how to greet — start from the next unit (Introducing Yourself).'
              : lang === 'bn'
                ? 'শুভেচ্ছা ইউনিটের তিনটি পাঠ শেষ করুন — ছোট ছোট পাঠ, মাত্র কয়েক মিনিটের।'
                : 'Finish the three lessons of the Greetings unit — tiny lessons, just a few minutes each.'}
          </p>
          {saveError !== '' && <AlertBox tone="info">{saveError}</AlertBox>}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            {passed ? (
              <LinkButton to="/english-course" variant="primary">
                {lang === 'bn' ? 'পথে ফিরুন' : 'Back to the path'}
              </LinkButton>
            ) : (
              <LinkButton to="/english-course/speak/unit/greetings" variant="primary">
                {lang === 'bn' ? 'শুভেচ্ছা ইউনিট শুরু করুন' : 'Start the Greetings unit'}
              </LinkButton>
            )}
          </div>
        </div>
      )}
    </PageShell>
  );
}
