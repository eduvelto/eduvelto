// Eduvelto Speak — Speed Quiz Race (Phase B, 1 Dec 2026).
//
// Video-style animated race (HTML5/DOM, no video files): answer
// fast to move Mithu along the track — 10 questions from the
// Greetings lessons, 10 seconds each. A correct answer moves Mithu
// forward; a wrong answer or a timeout leaves him where he is.

import { useEffect, useMemo, useRef, useState } from 'react';
import { PageShell } from '../../../components/PageShell';
import { Breadcrumb } from '../../../components/Breadcrumb';
import { useLanguage } from '../../../i18n/LanguageContext';
import { SPEAK_UNITS } from '../../../lib/speakCourse';
import { seededShuffle } from '../../../lib/speakGames';
import { completeGame, loadSpeakState } from '../../../lib/speakProgress';
import GameSummary from '../../../components/speak/GameSummary';
import MithuMascot from '../../../components/speak/MithuMascot';
import SpeakStatsBar from '../../../components/speak/SpeakStatsBar';

const ROUNDS = 10;
const SECONDS_PER_QUESTION = 10;

type RaceQuestion = { question: string; options: string[]; answerIndex: number };

export default function SpeedQuizGame() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const questions = useMemo<RaceQuestion[]>(() => {
    const pool: RaceQuestion[] = [];
    for (const unit of SPEAK_UNITS) {
      for (const lesson of unit.lessons) {
        for (const ex of lesson.exercises) {
          if (ex.kind === 'mcq') pool.push({ question: ex.question, options: ex.options, answerIndex: ex.answerIndex });
          if (ex.kind === 'fill') {
            pool.push({
              question: ex.sentence.replace('_____', '______'),
              options: ex.options,
              answerIndex: ex.answerIndex,
            });
          }
        }
      }
    }
    const shuffled = seededShuffle(pool, seed);
    return shuffled.slice(0, ROUNDS);
  }, [seed]);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [timeLeft, setTimeLeft] = useState(SECONDS_PER_QUESTION);
  const [done, setDone] = useState(false);
  const [reward, setReward] = useState<{ xp: number; gems: number; newAchievements: string[] } | null>(null);
  const savedRef = useRef(false);

  const q = questions[index];
  const progress = Math.round((correct / ROUNDS) * 100);

  function finish(totalCorrect: number): void {
    if (savedRef.current) return;
    savedRef.current = true;
    const res = completeGame(loadSpeakState(), totalCorrect);
    setState(res.state);
    setReward({ xp: res.reward.xp, gems: res.reward.gems, newAchievements: res.newAchievements });
    setDone(true);
  }

  function advance(totalCorrect: number): void {
    if (index + 1 >= ROUNDS) finish(totalCorrect);
    else {
      setIndex((i) => i + 1);
      setPicked(null);
      setTimeLeft(SECONDS_PER_QUESTION);
    }
  }

  function pick(i: number): void {
    if (picked !== null || !q || done) return;
    setPicked(i);
    const ok = i === q.answerIndex;
    const totalCorrect = ok ? correct + 1 : correct;
    if (ok) setCorrect(totalCorrect);
    window.setTimeout(() => advance(totalCorrect), 900);
  }

  // Per-question countdown; a timeout counts as a wrong answer.
  // The interval stops while feedback is showing (picked !== null).
  useEffect(() => {
    if (done || !q || picked !== null) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [index, done, picked, q]);

  useEffect(() => {
    if (timeLeft === 0 && picked === null && !done && q) {
      setPicked(-1);
      window.setTimeout(() => advance(correct), 900);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, picked, done, q]);

  function replay(): void {
    setSeed(Math.floor(Math.random() * 1e9));
    setIndex(0);
    setPicked(null);
    setCorrect(0);
    setTimeLeft(SECONDS_PER_QUESTION);
    setDone(false);
    setReward(null);
    savedRef.current = false;
  }

  return (
    <PageShell titleBn="দ্রুত প্রশ্ন দৌড়" titleEn="Speed Quiz Race" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'খেলার ঘর' : 'Games', to: '/english-course/speak/games' },
          { label: lang === 'bn' ? 'দ্রুত প্রশ্ন দৌড়' : 'Speed Quiz Race' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      {done && reward ? (
        <GameSummary
          titleBn="দ্রুত প্রশ্ন দৌড়"
          titleEn="Speed Quiz Race"
          correct={correct}
          total={ROUNDS}
          xp={reward.xp}
          gems={reward.gems}
          newAchievements={reward.newAchievements}
          onReplay={replay}
        />
      ) : q ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0 4px' }}>
            <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0 }}>
              {lang === 'bn' ? `প্রশ্ন ${index + 1} / ${ROUNDS}` : `Question ${index + 1} / ${ROUNDS}`}
            </p>
            <span
              role="img"
              aria-label={lang === 'bn' ? `${timeLeft} সেকেন্ড বাকি` : `${timeLeft} seconds left`}
              style={{ fontSize: 15, fontWeight: 700, color: timeLeft <= 3 ? 'var(--error)' : 'var(--heading)', whiteSpace: 'nowrap' }}
            >
              ⏱ {timeLeft}s
            </span>
          </div>
          <div className="ev-speak-track" aria-hidden="true">
            <div className="ev-speak-track__line" />
            <div className="ev-speak-track__runner" style={{ left: `${progress}%` }}>
              <MithuMascot mood="happy" size={48} />
            </div>
            <span className="ev-speak-track__flag">🏁</span>
          </div>
          <p style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.6, color: 'var(--heading)', margin: '8px 0 12px' }}>
            {q.question}
          </p>
          <div style={{ display: 'grid', gap: 8 }}>
            {q.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => pick(i)}
                className={`ev-speak-option${picked === i ? (i === q.answerIndex ? ' ev-speak-option--ok' : ' ev-speak-option--wrong') : ''}${picked !== null && i === q.answerIndex ? ' ev-speak-option--ok' : ''}`}
                aria-label={`${opt}${picked !== null && i === q.answerIndex ? ` — ${lang === 'bn' ? 'সঠিক উত্তর' : 'correct answer'}` : picked === i ? ` — ${lang === 'bn' ? 'আপনার উত্তর, ভুল' : 'your answer, wrong'}` : ''}`}
              >
                {opt}
                {picked !== null && i === q.answerIndex ? ' ✓' : picked === i ? ' ✗' : ''}
              </button>
            ))}
          </div>
          {picked !== null && (
            <div className={picked === q.answerIndex ? 'ev-speak-feedback ev-speak-feedback--ok' : 'ev-speak-feedback ev-speak-feedback--wrong'} role="status" style={{ marginTop: 12 }}>
              <div style={{ fontWeight: 700, fontSize: 17 }}>
                {picked === q.answerIndex
                  ? lang === 'bn'
                    ? 'ঠিক হয়েছে — মিঠু এগিয়ে গেল!'
                    : 'Correct — Mithu moves forward!'
                  : lang === 'bn'
                    ? 'সময় শেষ বা ভুল — মিঠু দাঁড়িয়ে থাকল'
                    : 'Wrong or timed out — Mithu stays put'}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </PageShell>
  );
}
