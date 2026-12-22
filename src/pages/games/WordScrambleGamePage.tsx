// Word Scramble (17 Dec 2026, Eduvelto Games).
//
// Unscramble the letters to find the English word — 10 rounds, a
// Bangla/English hint on request, emoji result summary to copy or
// share. No login, no Firestore; best score in localStorage.

import { useEffect, useMemo, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { toBnDigits } from '../../lib/games';
import {
  SCRAMBLE_ROUNDS,
  isScrambleCorrect,
  loadScrambleBest,
  pickScrambleWords,
  recordScrambleBest,
  scrambleShareText,
  scrambleWord,
  type ScrambleWord,
} from '../../lib/wordScramble';
import { GameResultShare } from './GameResultShare';

export default function WordScrambleGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const num = (n: number) => (bn ? toBnDigits(n) : String(n));
  const [words, setWords] = useState<ScrambleWord[]>([]);
  const [round, setRound] = useState(0);
  const [guess, setGuess] = useState('');
  const [results, setResults] = useState<boolean[]>([]);
  const [feedback, setFeedback] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [best, setBest] = useState(0);

  useEffect(() => {
    setBest(loadScrambleBest());
  }, []);

  const current = words[round] ?? null;
  const scrambled = useMemo(
    () => (current ? scrambleWord(current.word) : ''),
    // Re-scramble only when the round's word changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [current?.word, round],
  );
  const finished = words.length > 0 && round >= words.length;
  const solved = results.filter(Boolean).length;

  const startGame = () => {
    setWords(pickScrambleWords(SCRAMBLE_ROUNDS));
    setRound(0);
    setGuess('');
    setResults([]);
    setFeedback('');
    setShowHint(false);
  };

  const advance = (ok: boolean, message: string) => {
    const nextResults = [...results, ok];
    setResults(nextResults);
    setFeedback(message);
    setGuess('');
    setShowHint(false);
    if (round + 1 >= words.length) {
      setBest(recordScrambleBest(nextResults.filter(Boolean).length));
    }
    setRound(round + 1);
  };

  const submit = () => {
    if (!current || guess.trim() === '') return;
    if (isScrambleCorrect(guess, current.word)) {
      advance(true, bn ? `✓ ঠিক! শব্দটি ছিল “${current.word}”।` : `✓ Correct! The word was “${current.word}”.`);
    } else {
      setFeedback(bn ? 'হয়নি — আরেকবার চেষ্টা করুন, বা ছেড়ে দিন।' : 'Not yet — try again, or skip this one.');
    }
  };

  const skip = () => {
    if (!current) return;
    advance(false, bn ? `শব্দটি ছিল “${current.word}”।` : `The word was “${current.word}”.`);
  };

  return (
    <PageShell titleBn="ওয়ার্ড স্ক্র্যাম্বল" titleEn="Word Scramble" wide maxWidth={560}>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'ওয়ার্ড স্ক্র্যাম্বল' : 'Word Scramble' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'এলোমেলো অক্ষর সাজিয়ে ইংরেজি শব্দটি বের করুন। ১০ রাউন্ড — আটকে গেলে ইঙ্গিত দেখুন।'
          : 'Rearrange the scrambled letters to find the English word. 10 rounds — ask for a hint if you get stuck.'}
      </p>
      {best > 0 ? (
        <p style={{ textAlign: 'center', fontWeight: 700, color: 'var(--heading)', margin: '0 0 12px' }}>
          {bn ? `আপনার সেরা: ${num(best)}/${num(SCRAMBLE_ROUNDS)}` : `Your best: ${best}/${SCRAMBLE_ROUNDS}`}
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
          boxSizing: 'border-box',
        }}
      >
        {words.length === 0 ? (
          <button type="button" onClick={startGame} className="ev-btn ev-btn-gold">
            {bn ? '▶ শুরু করুন' : '▶ Start'}
          </button>
        ) : null}

        {current && !finished ? (
          <>
            <p style={{ fontSize: 13, color: 'var(--muted)', margin: '0 0 8px' }}>
              {bn
                ? `রাউন্ড ${num(round + 1)}/${num(words.length)} · ঠিক হয়েছে ${num(solved)}টি`
                : `Round ${round + 1}/${words.length} · Solved ${solved}`}
            </p>
            <p
              data-testid="scramble-letters"
              style={{ fontSize: 38, fontWeight: 800, letterSpacing: 6, margin: '0 0 16px', color: 'var(--heading)', textTransform: 'uppercase', wordBreak: 'break-all' }}
            >
              {scrambled}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
            >
              <label htmlFor="ws-guess" style={{ display: 'block', fontSize: 14, fontWeight: 700, marginBottom: 10, color: 'var(--heading)' }}>
                {bn ? 'শব্দটি লিখুন' : 'Type the word'}
              </label>
              <input
                id="ws-guess"
                data-testid="scramble-input"
                autoComplete="off"
                autoCapitalize="none"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                style={{
                  width: '100%',
                  maxWidth: 320,
                  boxSizing: 'border-box',
                  minHeight: 52,
                  fontSize: 22,
                  textAlign: 'center',
                  borderRadius: 10,
                  border: '1px solid var(--line)',
                  background: 'var(--surface)',
                  color: 'var(--heading)',
                  marginBottom: 14,
                }}
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                <button type="submit" className="ev-btn ev-btn-gold" disabled={guess.trim() === ''}>
                  {bn ? 'জমা দিন' : 'Submit'}
                </button>
                <button type="button" className="ev-btn ev-btn-outline" onClick={() => setShowHint(true)}>
                  {bn ? 'ইঙ্গিত দেখুন' : 'Show hint'}
                </button>
                <button type="button" className="ev-btn ev-btn-outline" onClick={skip}>
                  {bn ? 'ছেড়ে দিন' : 'Skip'}
                </button>
              </div>
            </form>
            {showHint ? (
              <p role="status" style={{ marginTop: 14, fontSize: 15, color: 'var(--heading)' }}>
                💡 {bn ? current.hintBn : current.hintEn}
              </p>
            ) : null}
          </>
        ) : null}

        {finished ? (
          <div role="alert">
            <p style={{ fontSize: 20, fontWeight: 800, margin: '0 0 6px', color: 'var(--heading)' }}>
              {bn ? `শেষ! ${num(solved)}/${num(results.length)}টি শব্দ ধরেছেন।` : `Done! You solved ${solved}/${results.length} words.`}
            </p>
            <GameResultShare text={scrambleShareText(results, bn ? 'bn' : 'en')} lang={bn ? 'bn' : 'en'} />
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

      {feedback ? (
        <p role="status" style={{ textAlign: 'center', margin: '0 0 12px', fontWeight: 600, fontSize: 15, color: 'var(--heading)' }}>
          {feedback}
        </p>
      ) : null}
      <GameGuide slug="word-scramble" />
    </PageShell>
  );
}
