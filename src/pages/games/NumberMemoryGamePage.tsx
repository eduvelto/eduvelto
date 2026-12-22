// Number Memory (17 Dec 2026, Eduvelto Games).
//
// Standalone page for the number-memory test that already lives
// inside Human Benchmark — same helpers and same best-score storage
// (src/lib/humanBenchmark.ts), so a best set here shows there too.
// No login, no Firestore.

import { useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { toBnDigits } from '../../lib/games';
import {
  NUMBER_MEMORY_START_DIGITS,
  loadBenchmarkScores,
  numberMemoryShareText,
  numberMemoryShowMs,
  randomNumberString,
  saveBenchmarkScores,
} from '../../lib/humanBenchmark';
import { GameResultShare } from './GameResultShare';

type Phase = 'idle' | 'showing' | 'typing' | 'level-done' | 'finished';

export default function NumberMemoryGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (n: number) => (bn ? toBnDigits(n) : String(n));
  const [phase, setPhase] = useState<Phase>('idle');
  const [digits, setDigits] = useState(NUMBER_MEMORY_START_DIGITS);
  const [target, setTarget] = useState('');
  const [guess, setGuess] = useState('');
  const [cleared, setCleared] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setBest(loadBenchmarkScores().number);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const startLevel = (levelDigits: number) => {
    const next = randomNumberString(levelDigits);
    setDigits(levelDigits);
    setTarget(next);
    setGuess('');
    setPhase('showing');
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setPhase('typing'), numberMemoryShowMs(levelDigits));
  };

  const startGame = () => {
    setCleared(0);
    startLevel(NUMBER_MEMORY_START_DIGITS);
  };

  const submit = () => {
    if (guess.trim() === target) {
      const newCleared = cleared + 1;
      setCleared(newCleared);
      const scores = loadBenchmarkScores();
      const newBest = Math.max(scores.number ?? 0, digits);
      saveBenchmarkScores({ ...scores, number: newBest });
      setBest(newBest);
      setPhase('level-done');
    } else {
      setPhase('finished');
    }
  };

  const bestDigits = Math.max(best ?? 0, cleared > 0 ? NUMBER_MEMORY_START_DIGITS + cleared - 1 : 0);

  return (
    <PageShell titleBn="নাম্বার মেমোরি" titleEn="Number Memory" wide maxWidth={560}>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'নাম্বার মেমোরি' : 'Number Memory' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'সংখ্যাটি কিছুক্ষণ দেখাবে, তারপর লুকিয়ে যাবে — মনে রেখে হুবহু লিখুন। প্রতিটি সঠিক উত্তরে এক অঙ্ক বাড়বে।'
          : 'A number appears briefly, then hides — type it back exactly. Each correct answer adds one more digit.'}
      </p>
      {best ? (
        <p style={{ textAlign: 'center', fontWeight: 700, color: 'var(--heading)', margin: '0 0 12px' }}>
          {bn ? `আপনার সেরা: ${num(best)} অঙ্ক` : `Your best: ${best} digits`}
        </p>
      ) : null}

      <div
        style={{
          border: '1px solid var(--line)',
          borderRadius: 16,
          background: 'var(--card)',
          padding: '28px 18px',
          textAlign: 'center',
          marginBottom: 12,
          minHeight: 150,
          boxSizing: 'border-box',
        }}
      >
        {phase === 'idle' ? (
          <>
            <p style={{ fontSize: 16, margin: '0 0 16px', color: 'var(--heading)' }}>
              {bn ? `${num(NUMBER_MEMORY_START_DIGITS)} অঙ্ক দিয়ে শুরু` : `Starts with ${NUMBER_MEMORY_START_DIGITS} digits`}
            </p>
            <button type="button" onClick={startGame} className="ev-btn ev-btn-gold">
              {bn ? '▶ শুরু করুন' : '▶ Start'}
            </button>
          </>
        ) : null}
        {phase === 'showing' ? (
          <>
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 8px' }}>
              {bn ? `${num(digits)} অঙ্ক — মনে রাখুন…` : `${digits} digits — remember it…`}
            </p>
            <p data-testid="number-memory-target" style={{ fontSize: 40, fontWeight: 800, letterSpacing: 4, margin: 0, color: 'var(--heading)', wordBreak: 'break-all' }}>
              {target}
            </p>
          </>
        ) : null}
        {phase === 'typing' ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <label htmlFor="nm-guess" style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 10, color: 'var(--heading)' }}>
              {bn ? 'সংখ্যাটি লিখুন' : 'Type the number'}
            </label>
            <input
              id="nm-guess"
              data-testid="number-memory-input"
              inputMode="numeric"
              autoComplete="off"
              value={guess}
              onChange={(e) => setGuess(e.target.value.replace(/[^0-9]/g, ''))}
              style={{
                width: '100%',
                maxWidth: 320,
                boxSizing: 'border-box',
                minHeight: 52,
                fontSize: 24,
                textAlign: 'center',
                letterSpacing: 3,
                borderRadius: 10,
                border: '1px solid var(--line)',
                background: 'var(--surface)',
                color: 'var(--heading)',
                marginBottom: 14,
              }}
            />
            <div>
              <button type="submit" className="ev-btn ev-btn-gold" disabled={guess.length === 0}>
                {bn ? 'জমা দিন' : 'Submit'}
              </button>
            </div>
          </form>
        ) : null}
        {phase === 'level-done' ? (
          <>
            <p role="status" style={{ fontSize: 18, fontWeight: 800, margin: '0 0 16px', color: 'var(--heading)' }}>
              {bn ? `✓ ঠিক! ${num(digits)} অঙ্ক মনে রেখেছেন।` : `✓ Correct! You remembered ${digits} digits.`}
            </p>
            <button type="button" onClick={() => startLevel(digits + 1)} className="ev-btn ev-btn-gold">
              {bn ? `পরের ধাপ: ${num(digits + 1)} অঙ্ক →` : `Next level: ${digits + 1} digits →`}
            </button>
          </>
        ) : null}
        {phase === 'finished' ? (
          <div role="alert">
            <p style={{ fontSize: 18, fontWeight: 800, margin: '0 0 6px', color: 'var(--heading)' }}>
              {bn ? 'ভুল হয়েছে — খেলা শেষ।' : 'That was not it — game over.'}
            </p>
            <p style={{ fontSize: 15, margin: '0 0 4px', color: 'var(--muted)' }}>
              {bn
                ? `সঠিক সংখ্যা ছিল ${target}। আপনি ${num(bestDigits)} অঙ্ক পর্যন্ত পৌঁছেছেন।`
                : `The number was ${target}. You reached ${bestDigits} digits.`}
            </p>
            <GameResultShare text={numberMemoryShareText(bestDigits, cleared, bn ? 'bn' : 'en')} lang={bn ? 'bn' : 'en'} />
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 14 }}>
              <button type="button" onClick={startGame} className="ev-btn ev-btn-outline">
                {bn ? '↻ আবার খেলুন' : '↻ Play again'}
              </button>
              <Link to="/games" className="ev-btn ev-btn-outline" style={{ textDecoration: 'none' }}>
                {bn ? 'সব গেম →' : 'All games →'}
              </Link>
            </div>
          </div>
        ) : null}
      </div>

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 8, color: 'var(--muted)' }}>
        {bn
          ? 'এই পরীক্ষাটি হিউম্যান বেঞ্চমার্ক পেজেও আছে — সেরা স্কোর দুই জায়গাতেই একই থাকে।'
          : 'This test also lives on the Human Benchmark page — your best score is shared between the two.'}{' '}
        <Link to="/games/human-benchmark">{bn ? 'হিউম্যান বেঞ্চমার্ক খুলুন' : 'Open Human Benchmark'}</Link>
      </p>
      <GameGuide slug="number-memory" />
    </PageShell>
  );
}
