// Math Duel (2 Dec 2026, Eduvelto Games).
//
// 60-second arithmetic sprint: generated questions (addition,
// subtraction, multiplication — no external data, nothing
// invented), streak bonus, best score in localStorage, shareable
// result card. No login, no Firestore.

import { useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  MATH_DUEL_SECONDS,
  generateMathQuestion,
  loadMathDuelStats,
  mathDuelLevel,
  mathDuelPoints,
  mathDuelShareText,
  recordMathDuelGame,
  toBnDigits,
  type MathDuelStats,
  type MathQuestion,
} from '../../lib/games';

type Phase = 'idle' | 'playing' | 'finished';

export default function MathDuelGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [phase, setPhase] = useState<Phase>('idle');
  const [question, setQuestion] = useState<MathQuestion>(() => generateMathQuestion(0));
  const [timeLeft, setTimeLeft] = useState(MATH_DUEL_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [stats, setStats] = useState<MathDuelStats | null>(null);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setStats(loadMathDuelStats());
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const finishGame = (finalScore: number, finalBestStreak: number) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setPhase('finished');
    setStats((prev) => {
      const base = prev ?? loadMathDuelStats();
      return recordMathDuelGame(base, finalScore, finalBestStreak);
    });
  };

  const startGame = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setQuestion(generateMathQuestion(0));
    setTimeLeft(MATH_DUEL_SECONDS);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setCorrect(0);
    setFeedback('');
    setCopied(false);
    setNotice('');
    setPhase('playing');
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);
  };

  // Refs so the interval callback always sees the latest values.
  const scoreRef = useRef(0);
  const bestStreakRef = useRef(0);
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  useEffect(() => {
    bestStreakRef.current = bestStreak;
  }, [bestStreak]);

  // Time runs out → finish once (phase flips to 'finished', so this
  // cannot fire twice).
  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0) {
      finishGame(scoreRef.current, bestStreakRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase]);

  const answer = (choice: number) => {
    if (phase !== 'playing') return;
    if (choice === question.answer) {
      const newStreak = streak + 1;
      const gained = mathDuelPoints(newStreak);
      setScore((s) => s + gained);
      setStreak(newStreak);
      setBestStreak((b) => Math.max(b, newStreak));
      setCorrect((c) => c + 1);
      setFeedback(
        bn
          ? `✓ সঠিক! +${toBnDigits(gained)}`
          : `✓ Correct! +${gained}`,
      );
      setQuestion(generateMathQuestion(newStreak));
    } else {
      setStreak(0);
      setFeedback(
        bn
          ? `✗ ভুল — সঠিক উত্তর ${toBnDigits(question.answer)}`
          : `✗ Wrong — the answer was ${question.answer}`,
      );
      setQuestion(generateMathQuestion(0));
    }
  };

  const shareResult = async () => {
    const text = mathDuelShareText(score, correct, bn ? 'bn' : 'en');
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ text });
        return;
      }
      throw new Error('no share');
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      } catch {
        setNotice(bn ? 'কপি করা যায়নি — আবার চেষ্টা করুন।' : 'Could not copy — try again.');
      }
    }
  };

  const fmt = (n: number) => (bn ? toBnDigits(n) : n);

  return (
    <PageShell titleBn="গণিতের লড়াই" titleEn="Math Duel" wide maxWidth={560}>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'গণিতের লড়াই' : 'Math Duel' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? '৬০ সেকেন্ডে যত বেশি অঙ্ক পারো। সঠিক উত্তরে ১০ পয়েন্ট, ধারাবাহিক সঠিকে বোনাস — ধারা যত লম্বা, অঙ্ক তত কঠিন।'
          : 'How many sums can you solve in 60 seconds? 10 points per correct answer, with a streak bonus — the longer the streak, the harder the sums.'}
      </p>

      {phase === 'idle' ? (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <p style={{ fontSize: 52, lineHeight: 1, margin: '0 0 16px' }} aria-hidden="true">
            ➗
          </p>
          <button type="button" data-testid="math-start" onClick={startGame} className="ev-btn ev-btn-gold" style={{ fontSize: 18, padding: '12px 28px' }}>
            {bn ? '▶ খেলা শুরু' : '▶ Start game'}
          </button>
          {stats && stats.played > 0 ? (
            <p style={{ margin: '16px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              {bn
                ? `সেরা স্কোর: ${toBnDigits(stats.best)} · সেরা ধারা: ${toBnDigits(stats.bestStreak)}`
                : `Best score: ${stats.best} · Best streak: ${stats.bestStreak}`}
            </p>
          ) : null}
        </div>
      ) : null}

      {phase !== 'idle' ? (
        <>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginBottom: 12 }}>
            <div
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                background: 'var(--card)',
                border: '1px solid var(--line)',
                textAlign: 'center',
                minWidth: 90,
              }}
            >
              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 700 }}>{bn ? 'সময়' : 'Time'}</div>
              <div
                data-testid="math-timer"
                style={{ fontSize: 22, fontWeight: 800, color: timeLeft <= 10 ? '#b42318' : 'var(--heading)' }}
              >
                {fmt(timeLeft)}
              </div>
            </div>
            <div
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                background: 'var(--card)',
                border: '1px solid var(--line)',
                textAlign: 'center',
                minWidth: 90,
              }}
            >
              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 700 }}>{bn ? 'স্কোর' : 'Score'}</div>
              <div data-testid="math-score" style={{ fontSize: 22, fontWeight: 800, color: 'var(--heading)' }}>
                {fmt(score)}
              </div>
            </div>
            <div
              style={{
                padding: '8px 16px',
                borderRadius: 10,
                background: 'var(--card)',
                border: '1px solid var(--line)',
                textAlign: 'center',
                minWidth: 90,
              }}
            >
              <div style={{ fontSize: 12, color: 'var(--muted)', fontWeight: 700 }}>{bn ? 'ধারা' : 'Streak'}</div>
              <div data-testid="math-streak" style={{ fontSize: 22, fontWeight: 800, color: 'var(--heading)' }}>
                🔥 {fmt(streak)}
              </div>
            </div>
          </div>

          {phase === 'playing' ? (
            <>
              <div
                style={{
                  padding: 20,
                  borderRadius: 12,
                  border: '1px solid var(--line)',
                  background: 'var(--card)',
                  textAlign: 'center',
                  marginBottom: 12,
                }}
              >
                <p
                  data-testid="math-question"
                  data-a={question.a}
                  data-b={question.b}
                  data-op={question.op}
                  style={{ margin: 0, fontSize: 36, fontWeight: 800, color: 'var(--heading)' }}
                >
                  {fmt(question.a)} {question.op} {fmt(question.b)} = ?
                </p>
                <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                  {bn ? `লেভেল ${toBnDigits(mathDuelLevel(streak))}` : `Level ${mathDuelLevel(streak)}`}
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, maxWidth: 420, margin: '0 auto 12px' }}>
                {question.choices.map((c) => (
                  <button
                    key={c}
                    type="button"
                    data-testid="math-choice"
                    data-value={c}
                    onClick={() => answer(c)}
                    className="ev-btn ev-btn-outline"
                    style={{ padding: '14px 0', fontSize: 22, fontWeight: 800 }}
                  >
                    {fmt(c)}
                  </button>
                ))}
              </div>

              <p role="status" style={{ textAlign: 'center', minHeight: 22, margin: '0 0 12px', fontWeight: 700, fontSize: 14, color: 'var(--heading)' }}>
                {feedback}
              </p>
            </>
          ) : null}

          {phase === 'finished' ? (
            <div
              role="alert"
              style={{
                padding: 16,
                borderRadius: 12,
                border: '1px solid var(--line)',
                background: 'var(--card)',
                textAlign: 'center',
                marginBottom: 12,
              }}
            >
              <p style={{ margin: '0 0 2px', fontSize: 44, fontWeight: 800, color: 'var(--heading)', lineHeight: 1.1 }}>
                {fmt(score)}
              </p>
              <p style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
                {bn ? '৬০ সেকেন্ডের স্কোর' : 'Score in 60 seconds'}
              </p>
              <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--muted)' }}>
                {bn
                  ? `সঠিক: ${toBnDigits(correct)}টি · সেরা ধারা: ${toBnDigits(bestStreak)} · সেরা স্কোর: ${toBnDigits(stats?.best ?? 0)}`
                  : `Correct: ${correct} · Best streak: ${bestStreak} · Best score: ${stats?.best ?? 0}`}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                <button type="button" onClick={shareResult} className="ev-btn ev-btn-gold">
                  {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? 'ফলাফল শেয়ার করুন' : 'Share result'}
                </button>
                <button type="button" onClick={startGame} className="ev-btn ev-btn-outline">
                  {bn ? '↻ আবার খেলুন' : '↻ Play again'}
                </button>
              </div>
            </div>
          ) : null}
        </>
      ) : null}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 12 }}>
        <Link to="/games" className="ev-btn ev-btn-outline" style={{ textDecoration: 'none' }}>
          {bn ? 'সব গেম →' : 'All games →'}
        </Link>
      </div>

      {notice ? (
        <p role="alert" style={{ textAlign: 'center', margin: '0 0 12px', color: '#b42318', fontWeight: 600, fontSize: 14 }}>
          {notice}
        </p>
      ) : null}

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 8, color: 'var(--muted)' }}>
        {bn
          ? 'সব অঙ্ক এখানেই তৈরি হয়। আপনার সেরা স্কোর ব্রাউজারেই থাকে, কোথাও পাঠানো হয় না।'
          : 'Every sum is generated here. Your best score stays in your browser and is never sent anywhere.'}
      </p>
    </PageShell>
  );
}
