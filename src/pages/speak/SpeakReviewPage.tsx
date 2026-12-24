// Eduvelto Speak — mistake review (1 Dec 2026).
//
// Spaced repetition, honestly: the questions the learner got
// wrong in Speak lessons come back when due (1, then 3, then 7
// days after a correct answer; a wrong answer resets the cycle).
// Most-missed first, then oldest first. A
// finished session with at least one correct answer earns XP
// and a streak day; an empty bank means nothing to review.

import { useEffect, useMemo, useRef, useState } from 'react';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { LinkButton } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  isMistakeDue,
  loadMistakeBank,
  scheduleMistakeReview,
  sortMistakesForReview,
  type MistakeEntry,
} from '../../lib/mistakeBank';
import { SPEAK_XP_PER_REVIEW_CORRECT } from '../../lib/speakCourse';
import { completeReviewSession, loadSpeakState } from '../../lib/speakProgress';
import MithuMascot from '../../components/speak/MithuMascot';

export default function SpeakReviewPage() {
  const { lang } = useLanguage();
  const [queue] = useState<MistakeEntry[]>(() =>
    sortMistakesForReview(loadMistakeBank().filter((e) => e.exam === 'speak' && isMistakeDue(e))).slice(0, 10),
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [done, setDone] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);

  const current = queue[index];
  const total = queue.length;

  const letters = useMemo(() => ['A', 'B', 'C', 'D', 'E', 'F'], []);
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (picked !== null) nextRef.current?.focus();
  }, [picked]);

  function pick(i: number): void {
    if (picked !== null || !current) return;
    setPicked(i);
    const letter = letters[i];
    const correct = letter === current.question.correctLetter;
    if (correct) setCorrectCount((c) => c + 1);
    // True spaced repetition: correct schedules the next review
    // 1/3/7 days out (graduates at strength 3); wrong resets it.
    scheduleMistakeReview(current.question.id, correct);
  }

  function next(): void {
    if (index + 1 >= total) {
      const earned = correctCount * SPEAK_XP_PER_REVIEW_CORRECT;
      setXpEarned(earned);
      if (correctCount > 0) {
        completeReviewSession(loadSpeakState(), correctCount);
      }
      setDone(true);
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  }

  return (
    <PageShell titleBn="ভুলগুলো আবার" titleEn="Mistake Review" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'ভুলগুলো আবার' : 'Mistake review' },
        ]}
      />

      {total === 0 ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <MithuMascot mood="happy" size={120} />
          </div>
          <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '16px 0 8px' }}>
            {lang === 'bn' ? 'আজ আর কোনো রিভিউ বাকি নেই!' : 'No mistakes banked!'}
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 20px' }}>
            {lang === 'bn'
              ? 'ঠিক করা প্রশ্ন ১, তারপর ৩, তারপর ৭ দিন পর আবার আসবে — শেষবার ঠিক করলেই সেটি তালিকা থেকে চলে যাবে।'
              : 'A fixed question returns after 1, then 3, then 7 days — answer it right on the last round and it leaves the list.'}
          </p>
          <LinkButton to="/english-course" variant="primary">
            {lang === 'bn' ? 'পাঠ শুরু করুন' : 'Start a lesson'}
          </LinkButton>
        </div>
      ) : done ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <MithuMascot mood="cheering" size={120} />
          </div>
          <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '16px 0 8px' }}>
            {lang === 'bn' ? 'অনুশীলন শেষ!' : 'Review done!'}
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--heading)', margin: '0 0 8px' }}>
            {lang === 'bn'
              ? `${total}টির মধ্যে ${correctCount}টি ঠিক হয়েছে${xpEarned > 0 ? ` · +${xpEarned} XP` : ''}`
              : `${correctCount} of ${total} correct${xpEarned > 0 ? ` · +${xpEarned} XP` : ''}`}
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 20px' }}>
            {lang === 'bn'
              ? 'ঠিক করা প্রশ্নগুলো ১, ৩ ও ৭ দিনের ব্যবধানে আবার আসবে; শেষবার ঠিক হলে তালিকা থেকে চলে যাবে।'
              : 'Fixed questions return after 1, 3 and 7 days; a correct final round removes them from the list.'}
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            <LinkButton to="/english-course" variant="primary">
              {lang === 'bn' ? 'পথে ফিরুন' : 'Back to the path'}
            </LinkButton>
          </div>
        </div>
      ) : (
        current && (
          <div>
            <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 16px' }}>
              {lang === 'bn'
                ? `প্রশ্ন ${index + 1} / ${total} · ঠিক করলে পরের রিভিউ আরও দূরে যাবে`
                : `Question ${index + 1} of ${total} · a correct answer pushes the next review further out`}
            </p>
            <p style={{ fontSize: 19, fontWeight: 700, color: 'var(--heading)', margin: '0 0 16px', lineHeight: 1.6 }}>
              {current.question.questionText}
            </p>
            <div style={{ display: 'grid', gap: 8 }}>
              {current.question.options.map((opt, i) => {
                const isCorrect = letters[i] === current.question.correctLetter;
                const isPicked = picked === i;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => pick(i)}
                    className={`ev-speak-option${isPicked ? ' ev-speak-option--picked' : ''}${picked !== null && isCorrect ? ' ev-speak-option--right' : ''}${picked !== null && isPicked && !isCorrect ? ' ev-speak-option--wrong' : ''}`}
                    aria-label={`${opt.text}${picked !== null && isCorrect ? ` — ${lang === 'bn' ? 'সঠিক উত্তর' : 'correct answer'}` : picked !== null && isPicked ? ` — ${lang === 'bn' ? 'আপনার উত্তর, ভুল' : 'your answer, wrong'}` : ''}`}
                  >
                    {opt.text}
                    {picked !== null && isCorrect ? ' ✓' : picked !== null && isPicked && !isCorrect ? ' ✗' : ''}
                  </button>
                );
              })}
            </div>
            {picked !== null && (
              <div className="ev-speak-feedback" role="status">
                <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 6 }}>
                  {letters[picked] === current.question.correctLetter
                    ? lang === 'bn'
                      ? 'ঠিক হয়েছে!'
                      : 'Correct!'
                    : lang === 'bn'
                      ? 'সঠিক উত্তর দেখুন'
                      : 'See the correct answer'}
                </div>
                <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7 }}>
                  {current.question.explanation}
                </p>
                <button ref={nextRef} type="button" className="ev-speak-continue" onClick={next}>
                  {lang === 'bn' ? 'পরেরটি' : 'Next'}
                </button>
              </div>
            )}
            {current.missCount > 1 ? (
              <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 16 }}>
                {lang === 'bn'
                  ? `এই প্রশ্নটি ${current.missCount} বার ভুল হয়েছে।`
                  : `This question has been missed ${current.missCount} times.`}
              </p>
            ) : null}
          </div>
        )
      )}
    </PageShell>
  );
}
