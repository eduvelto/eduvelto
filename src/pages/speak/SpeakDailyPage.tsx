// Eduvelto Speak — Daily Challenge (Phase B, 1 Dec 2026).
//
// One short mixed drill per day: 5 exercises, deterministic for the
// date (same drill for everyone, no server). 3 hearts; finish it for
// +10 XP and a streak day. Once per day — after that the page shows
// the done state. Wrong answers are banked for mistake review.

import { useMemo, useRef, useState } from 'react';
import { PageShell, EmptyState } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { Button, LinkButton } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import { recordMistakeQuestions } from '../../lib/mistakeBank';
import { dailyChallengeExercises } from '../../lib/speakDaily';
import { SPEAK_XP_DAILY_CHALLENGE } from '../../lib/speakCourse';
import { completeDailyChallenge, loadSpeakState, localDateString, type SpeakState } from '../../lib/speakProgress';
import MithuMascot from '../../components/speak/MithuMascot';
import SpeakExercise, { type ExerciseResult } from '../../components/speak/SpeakExercise';
import SpeakStatsBar from '../../components/speak/SpeakStatsBar';

export default function SpeakDailyPage() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [initialCompleted] = useState(() => state.completedLessons);
  const exercises = useMemo(
    () => dailyChallengeExercises(new Date(), initialCompleted),
    [initialCompleted],
  );
  const [index, setIndex] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [phase, setPhase] = useState<'playing' | 'complete' | 'failed'>('playing');
  const [reward, setReward] = useState<{ state: SpeakState; xp: number } | null>(null);
  const savedRef = useRef(false);

  const todayStr = localDateString(new Date());
  const doneToday = state.lastDailyDate === todayStr;

  const total = exercises.length;
  const exercise = exercises[index];
  const isLast = index === total - 1;

  function finish(): void {
    if (savedRef.current) return;
    savedRef.current = true;
    const awarded = completeDailyChallenge(loadSpeakState());
    setState(awarded.state);
    setReward({ state: awarded.state, xp: SPEAK_XP_DAILY_CHALLENGE });
    setPhase('complete');
  }

  function handleDone(result: ExerciseResult): void {
    if (!result.correct) {
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      if (result.mockQuestion) {
        recordMistakeQuestions([result.mockQuestion], 'speak', 'speak-daily');
      }
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      // Feedback first; the failed screen waits for Continue.
    }
  }

  function handleNext(): void {
    if (phase === 'failed') return;
    if (hearts <= 0) {
      setPhase('failed');
      return;
    }
    if (isLast) finish();
    else setIndex((i) => i + 1);
  }

  function retry(): void {
    setIndex(0);
    setHearts(3);
    setMistakes(0);
    setPhase('playing');
    setReward(null);
    savedRef.current = false;
  }

  return (
    <PageShell titleBn="আজকের চ্যালেঞ্জ" titleEn="Daily Challenge" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'আজকের চ্যালেঞ্জ' : 'Daily Challenge' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      {doneToday && phase !== 'complete' ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <MithuMascot mood="happy" size={120} />
          </div>
          <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '16px 0 8px' }}>
            {lang === 'bn' ? 'আজকের চ্যালেঞ্জ শেষ!' : 'Today’s challenge is done!'}
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 20px' }}>
            {lang === 'bn'
              ? 'আগামীকাল আবার নতুন চ্যালেঞ্জ আসবে। আজ একটি পাঠ বা খেলা খেলে ধারাটি ধরে রাখো।'
              : 'A new challenge arrives tomorrow. Keep the streak alive with a lesson or a game today.'}
          </p>
          <LinkButton to="/english-course" variant="primary">
            {lang === 'bn' ? 'পথে ফিরুন' : 'Back to the path'}
          </LinkButton>
        </div>
      ) : phase === 'failed' ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <MithuMascot mood="thinking" size={120} />
          </div>
          <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '16px 0 8px' }}>
            {lang === 'bn' ? 'হার্ট শেষ হয়ে গেছে!' : 'Out of hearts!'}
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 20px' }}>
            {lang === 'bn' ? 'চিন্তা নেই — আবার চেষ্টা করুন, এবার হবে!' : 'No worries — try again, you will get it!'}
          </p>
          <Button onClick={retry}>{lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Try again'}</Button>
        </div>
      ) : phase === 'complete' && reward ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <MithuMascot mood="cheering" size={120} />
          </div>
          <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '16px 0 8px' }}>
            {lang === 'bn' ? 'চ্যালেঞ্জ শেষ — চমৎকার!' : 'Challenge complete — great!'}
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--heading)', margin: '0 0 8px' }}>
            {lang === 'bn' ? `+${reward.xp} XP · ধারা ${reward.state.streak} দিনের` : `+${reward.xp} XP · streak ${reward.state.streak} days`}
          </p>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 20px' }}>
            {lang === 'bn' ? 'আগামীকাল আবার নতুন চ্যালেঞ্জ আসবে।' : 'A new challenge arrives tomorrow.'}
          </p>
          <LinkButton to="/english-course" variant="primary">
            {lang === 'bn' ? 'পথে ফিরুন' : 'Back to the path'}
          </LinkButton>
        </div>
      ) : exercise ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0' }}>
            <div
              className="ev-speak-progress"
              role="progressbar"
              aria-label={lang === 'bn' ? 'অগ্রগতি' : 'Progress'}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={index + 1}
              aria-valuetext={lang === 'bn' ? `প্রশ্ন ${index + 1} / ${total}` : `Question ${index + 1} of ${total}`}
            >
              <div className="ev-speak-progress__bar" style={{ width: `${((index + 1) / total) * 100}%` }} />
            </div>
            <span role="img" aria-label={lang === 'bn' ? `${hearts}টি হার্ট বাকি` : `${hearts} hearts left`} style={{ fontSize: 16, whiteSpace: 'nowrap', marginLeft: 12 }}>
              {'♥'.repeat(hearts)}
              {'♡'.repeat(Math.max(0, 3 - hearts))}
            </span>
          </div>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 12px' }}>
            {lang === 'bn' ? `প্রশ্ন ${index + 1} / ${total}` : `Question ${index + 1} / ${total}`}
          </p>
          <SpeakExercise key={exercise.id} exercise={exercise} onDone={handleDone} onNext={handleNext} />
        </div>
      ) : (
        <EmptyState bn="আজকের চ্যালেঞ্জ পাওয়া যায়নি।" en="Today's challenge could not be loaded." />
      )}
    </PageShell>
  );
}
