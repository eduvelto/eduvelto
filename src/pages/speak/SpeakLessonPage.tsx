// Eduvelto Speak — lesson player (1 Dec 2026).
//
// One bite-size lesson: ~10 exercises in a row, immediate
// feedback after each answer, 5 hearts (a wrong answer costs one
// heart; no hearts left = lesson failed, retry). Completing the
// lesson earns XP + gems and a streak day (localStorage), and for
// signed-in learners the completion is also written to the
// `progress` collection (subject `english-course-speak`) so it
// shows on their Progress page. Wrong answers are banked in the
// Smart Mistake Bank (exam `speak`) for the review session —
// speaking exercises are never banked (self-assessed, no score).

import { useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell, EmptyState } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { AlertBox, Button, LinkButton } from '../../components/ui';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../lib/auth';
import { recordMistakeQuestions } from '../../lib/mistakeBank';
import { markLessonComplete } from '../../lib/progress';
import { SPEAK_ACHIEVEMENTS } from '../../lib/speakAchievements';
import {
  SPEAK_HEARTS_PER_LESSON,
  SPEAK_SUBJECT,
  speakLessonBySlug,
} from '../../lib/speakCourse';
import { completeLesson, loadSpeakState, type SpeakState } from '../../lib/speakProgress';
import { playSpeakComplete, playSpeakFail } from '../../lib/speakSound';
import MithuMascot from '../../components/speak/MithuMascot';
import SpeakSoundToggle from '../../components/speak/SpeakSoundToggle';
import SpeakExercise, { type ExerciseResult } from '../../components/speak/SpeakExercise';

function HeartRow({ hearts }: { hearts: number }) {
  const { lang } = useLanguage();
  return (
    <span role="img" aria-label={lang === 'bn' ? `${hearts}টি হার্ট বাকি` : `${hearts} hearts left`} style={{ display: 'inline-flex', gap: 2 }}>
      {Array.from({ length: SPEAK_HEARTS_PER_LESSON }, (_, i) => (
        <svg key={i} width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <path
            d="M10 17 C4 13 2 9.5 2 6.8 C2 4.4 4 2.8 6 2.8 C7.5 2.8 9 3.8 10 5.2 C11 3.8 12.5 2.8 14 2.8 C16 2.8 18 4.4 18 6.8 C18 9.5 16 13 10 17 Z"
            fill={i < hearts ? 'var(--error)' : 'var(--line-strong)'}
          />
        </svg>
      ))}
    </span>
  );
}

export default function SpeakLessonPage({ lesson: lessonSlug }: { lesson: string }) {
  const { lang } = useLanguage();
  const { user } = useAuth();
  const found = speakLessonBySlug(lessonSlug);
  const [index, setIndex] = useState(0);
  // Lesson queue: a missed exercise is re-queued once at the end of
  // the same lesson (retry-while-fresh), like bite-size game lessons.
  const [queueIds, setQueueIds] = useState<string[]>([]);
  const [retriedIds, setRetriedIds] = useState<string[]>([]);
  const [hearts, setHearts] = useState(SPEAK_HEARTS_PER_LESSON);
  const [mistakes, setMistakes] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [phase, setPhase] = useState<'playing' | 'complete' | 'failed'>('playing');
  const [reward, setReward] = useState<{ state: SpeakState; xp: number; gems: number; perfect: boolean; usedFreeze: boolean; earnedFreeze: boolean; newAchievements: string[] } | null>(null);
  const [saveError, setSaveError] = useState('');
  const savedRef = useRef(false);

  const unit = found?.unit;
  const lesson = found?.lesson;

  useEffect(() => {
    setIndex(0);
    setQueueIds([]);
    setRetriedIds([]);
    setHearts(SPEAK_HEARTS_PER_LESSON);
    setMistakes(0);
    setAnswered(0);
    setPhase('playing');
    setReward(null);
    setSaveError('');
    savedRef.current = false;
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [lessonSlug]);

  if (!unit || !lesson) {
    return (
      <PageShell titleBn="পাতা পাওয়া যায়নি" titleEn="Page not found">
        <EmptyState bn="এই ঠিকানায় কোনো পাঠ নেই।" en="There is no lesson at this address." />
        <LinkButton to="/english-course" variant="primary">
          {lang === 'bn' ? 'Eduvelto Speak' : 'Eduvelto Speak'}
        </LinkButton>
      </PageShell>
    );
  }

  const queue =
    queueIds.length > 0
      ? queueIds
          .map((id) => lesson.exercises.find((e) => e.id === id))
          .filter((e): e is (typeof lesson.exercises)[number] => Boolean(e))
      : lesson.exercises;
  const total = queue.length;
  const exercise = queue[index] ?? queue[queue.length - 1];
  const isLast = index === total - 1;
  // Plain const so the nested finishLesson closure keeps the type.
  const lessonId = lesson.id;
  const lessonExerciseIds: string[] = lesson.exercises.map((e) => e.id);

  async function finishLesson(finalMistakes: number, finalAnswered: number): Promise<void> {
    if (savedRef.current) return;
    savedRef.current = true;
    const { state, reward: rw, usedFreeze, earnedFreeze, newAchievements } = completeLesson(loadSpeakState(), lessonId, finalMistakes);
    setReward({ state, xp: rw.xp, gems: rw.gems, perfect: rw.perfect, usedFreeze, earnedFreeze, newAchievements });
    setPhase('complete');
    playSpeakComplete();
    if (user) {
      try {
        await markLessonComplete(user.uid, SPEAK_SUBJECT, lessonId, finalAnswered, finalAnswered - finalMistakes);
      } catch {
        setSaveError(
          lang === 'bn'
            ? 'অগ্রগতি সার্ভারে সংরক্ষণ করা যায়নি — তবে এই ডিভাইসে আপনার XP ও ধারা সংরক্ষিত আছে।'
            : 'Progress could not be saved to the server — but your XP and streak are saved on this device.',
        );
      }
    }
  }

  function handleDone(result: ExerciseResult): void {
    setAnswered((a) => a + 1);
    if (!result.correct) {
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      if (result.mockQuestion) {
        recordMistakeQuestions([result.mockQuestion], 'speak', unit?.slug ?? 'speak');
      }
      const nextHearts = hearts - 1;
      setHearts(nextHearts);
      if (nextHearts > 0 && !retriedIds.includes(exercise.id)) {
        setRetriedIds((r) => [...r, exercise.id]);
        setQueueIds((q) => [...(q.length > 0 ? q : lessonExerciseIds), exercise.id]);
      }
      // Out of hearts: still show this answer's feedback first —
      // the failed screen comes when Continue is tapped, so the
      // learner always sees the correct answer and explanation.
    }
  }

  function handleNext(): void {
    if (phase !== 'playing') return;
    if (hearts <= 0) {
      playSpeakFail();
      setPhase('failed');
      return;
    }
    if (isLast) {
      // `answered` already includes this last exercise (handleDone
      // ran before Continue was tapped) — do not add 1 again.
      void finishLesson(mistakes, answered);
    } else {
      setIndex((i) => i + 1);
    }
  }

  function retry(): void {
    setIndex(0);
    setQueueIds([]);
    setRetriedIds([]);
    setHearts(SPEAK_HEARTS_PER_LESSON);
    setMistakes(0);
    setAnswered(0);
    setPhase('playing');
    setReward(null);
    savedRef.current = false;
  }

  const nextLesson = unit.lessons.find((l) => l.order === lesson.order + 1);

  return (
    <PageShell
      titleBn={`${lesson.order}. ${lesson.titleBn}`}
      titleEn={`${lesson.order}. ${lesson.titleEn}`}
      wide
      maxWidth={760}
    >
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? unit.titleBn : unit.titleEn, to: unit.path },
          { label: lang === 'bn' ? lesson.titleBn : lesson.titleEn },
        ]}
      />

      {phase === 'playing' ? (
        <>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div
              className="ev-speak-progress"
              role="progressbar"
              aria-label={lang === 'bn' ? 'পাঠের অগ্রগতি' : 'Lesson progress'}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={index}
              aria-valuetext={lang === 'bn' ? `প্রশ্ন ${index + 1} / ${total}` : `Question ${index + 1} of ${total}`}
            >
              <div
                className="ev-speak-progress__bar"
                style={{ width: `${Math.round((index / total) * 100)}%` }}
              />
            </div>
            <HeartRow hearts={hearts} />
            <SpeakSoundToggle />
          </div>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 20px' }}>
            {lang === 'bn'
              ? `প্রশ্ন ${index + 1} / ${total} · ভুল হলে একটি হার্ট যাবে`
              : `Question ${index + 1} of ${total} · a wrong answer costs one heart`}
          </p>
          <SpeakExercise key={`${exercise.id}-${index}`} exercise={exercise} onDone={handleDone} onNext={handleNext} />
        </>
      ) : phase === 'failed' ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <MithuMascot mood="thinking" size={120} />
          </div>
          <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '16px 0 8px' }}>
            {lang === 'bn' ? 'হার্ট শেষ হয়ে গেছে!' : 'Out of hearts!'}
          </h2>
          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 20px' }}>
            {lang === 'bn'
              ? 'চিন্তা নেই — ভুলগুলো জমা হয়েছে। আবার চেষ্টা করুন, এবার হবে!'
              : 'No worries — your mistakes are saved in mistake review. Try again, you will get it!'}
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button onClick={retry}>{lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Try again'}</Button>
            <LinkButton to="/english-course/speak/review" variant="outline">
              {lang === 'bn' ? 'ভুলগুলো আবার' : 'Mistake review'}
            </LinkButton>
          </div>
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <MithuMascot mood="cheering" size={120} />
          </div>
          <h2 style={{ fontSize: 20, color: 'var(--heading)', margin: '16px 0 8px' }}>
            {lang === 'bn' ? 'পাঠ শেষ — চমৎকার!' : 'Lesson complete — great!'}
          </h2>
          {reward ? (
            <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--heading)', margin: '0 0 8px' }}>
              {lang === 'bn'
                ? `+${reward.xp} XP · +${reward.gems} রত্ন${reward.perfect ? ' · নিখুঁত পাঠ!' : ''}`
                : `+${reward.xp} XP · +${reward.gems} gems${reward.perfect ? ' · Perfect lesson!' : ''}`}
            </p>
          ) : null}
          {reward ? (
            <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 8px' }}>
              {lang === 'bn'
                ? `আপনার ধারা এখন ${reward.state.streak} দিনের।${reward.usedFreeze ? ' একটি স্ট্রিক ফ্রিজ ব্যবহার হয়েছে।' : ''}${reward.earnedFreeze ? ' ৭ দিনের ধারা পূর্ণ — একটি স্ট্রিক ফ্রিজ পেয়েছেন!' : ''}`
                : `Your streak is now ${reward.state.streak} days.${reward.usedFreeze ? ' A streak freeze was used.' : ''}${reward.earnedFreeze ? ' 7-day streak — you earned a streak freeze!' : ''}`}
            </p>
          ) : null}
          {reward && reward.newAchievements.length > 0 ? (
            <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--heading)', margin: '0 0 8px' }}>
              {lang === 'bn' ? 'নতুন অর্জন: ' : 'New achievement: '}
              {reward.newAchievements
                .map((id) => {
                  const a = SPEAK_ACHIEVEMENTS.find((x) => x.id === id);
                  return a ? (lang === 'bn' ? a.titleBn : a.titleEn) : id;
                })
                .join(' · ')}
            </p>
          ) : null}
          {mistakes > 0 ? (
            <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 20px' }}>
              {lang === 'bn'
                ? 'ভুল করা প্রশ্নগুলো জমা হয়েছে — ‘ভুলগুলো আবার’-এ গিয়ে পরে আবার চেষ্টা করুন।'
                : 'The questions you missed are saved in mistake review — try them again later.'}
            </p>
          ) : (
            <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: '0 0 20px' }}>
              {lang === 'bn' ? 'একটিও ভুল হয়নি!' : 'Not a single mistake!'}
            </p>
          )}
          {saveError !== '' && <AlertBox tone="info">{saveError}</AlertBox>}
          <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
            {nextLesson ? (
              <LinkButton to={nextLesson.path} variant="primary">
                {lang === 'bn' ? `পরের পাঠ: ${nextLesson.titleBn}` : `Next lesson: ${nextLesson.titleEn}`}
              </LinkButton>
            ) : (
              <LinkButton to={unit.path} variant="primary">
                {lang === 'bn' ? 'ইউনিটে ফিরুন' : 'Back to the unit'}
              </LinkButton>
            )}
            <LinkButton to="/english-course" variant="outline">
              {lang === 'bn' ? 'পথে ফিরুন' : 'Back to the path'}
            </LinkButton>
            {mistakes > 0 ? (
              <LinkButton to="/english-course/speak/review" variant="outline">
                {lang === 'bn' ? 'ভুলগুলো আবার' : 'Mistake review'}
              </LinkButton>
            ) : null}
          </div>
          <p style={{ fontSize: 14, marginTop: 20 }}>
            <Link to={`/english-course/speak/guidebook/${unit.slug}`}>
              {lang === 'bn' ? 'গাইডবুক দেখুন' : 'View the guidebook'}
            </Link>
          </p>
        </div>
      )}
    </PageShell>
  );
}
