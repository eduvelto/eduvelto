// Eduvelto Wordle (2 Dec 2026, Eduvelto Games).
//
// The classic 5-letter game, in Bangla + English. Every answer and
// every valid guess comes from Eduvelto's own dictionary
// (src/lib/wordleWords.ts) — never invented. Daily word (one per
// Dhaka day, same word for everyone) + unlimited practice mode.
// On-screen keyboard + physical keyboard, shareable emoji-grid
// result card, streak in localStorage. No login, no Firestore.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  evaluateGuess,
  loadWordleStats,
  mergeKeyStates,
  recordWordleResult,
  toBnDigits,
  wordleShareText,
  WORDLE_LENGTH,
  WORDLE_MAX_GUESSES,
  type TileState,
  type WordleStats,
} from '../../lib/games';
import {
  dailyWordleWord,
  dhakaDateString,
  isValidWordleGuess,
  randomWordleWord,
  wordleEntry,
} from '../../lib/wordleWords';
import { dictionaryWordPath } from '../../lib/dictionary';

type Mode = 'daily' | 'practice';
type Status = 'playing' | 'won' | 'lost';

const DAILY_KEY_PREFIX = 'eduvelto-games-wordle-v1:daily:';

interface DailySave {
  guesses: string[];
}

function loadDailySave(date: string): DailySave | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(`${DAILY_KEY_PREFIX}${date}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DailySave;
    if (!Array.isArray(parsed.guesses)) return null;
    return { guesses: parsed.guesses.filter((g) => /^[a-z]{5}$/.test(g)).slice(0, WORDLE_MAX_GUESSES) };
  } catch {
    return null;
  }
}

function saveDailySave(date: string, guesses: string[]): void {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(`${DAILY_KEY_PREFIX}${date}`, JSON.stringify({ guesses }));
  } catch {
    // Storage unavailable — the game still works this session.
  }
}

const KEY_ROWS: string[][] = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const TILE_COLORS: Record<TileState, string> = {
  correct: '#0a3d2c',
  present: '#d9a441',
  absent: '#787c7e',
};

function tileStyle(state: TileState | 'empty' | 'typing'): React.CSSProperties {
  if (state === 'empty') {
    return {
      border: '2px solid var(--line)',
      background: 'var(--card)',
      color: 'var(--heading)',
    };
  }
  if (state === 'typing') {
    return {
      border: '2px solid var(--heading)',
      background: 'var(--card)',
      color: 'var(--heading)',
    };
  }
  return {
    border: `2px solid ${TILE_COLORS[state]}`,
    background: TILE_COLORS[state],
    color: '#ffffff',
  };
}

function gameStatus(guesses: string[], answer: string): Status {
  if (guesses.length > 0 && guesses[guesses.length - 1] === answer) return 'won';
  if (guesses.length >= WORDLE_MAX_GUESSES) return 'lost';
  return 'playing';
}

export default function WordleGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [mounted, setMounted] = useState(false);
  const [mode, setMode] = useState<Mode>('daily');
  const [today] = useState(() => dhakaDateString());
  const [practiceAnswer, setPracticeAnswer] = useState(() => randomWordleWord().w);
  const [dailyGuesses, setDailyGuesses] = useState<string[]>([]);
  const [practiceGuesses, setPracticeGuesses] = useState<string[]>([]);
  const [current, setCurrent] = useState('');
  const [message, setMessage] = useState('');
  const [stats, setStats] = useState<WordleStats | null>(null);
  const [copied, setCopied] = useState(false);
  const recordedFor = useRef<string>('');

  const answer = mode === 'daily' ? dailyWordleWord(today).w : practiceAnswer;
  const guesses = mode === 'daily' ? dailyGuesses : practiceGuesses;
  const status = gameStatus(guesses, answer);
  const entry = status !== 'playing' ? wordleEntry(answer) : undefined;

  // Client-only state (localStorage + saved daily game) loads after
  // mount, so the prerendered shell never mismatches hydration.
  useEffect(() => {
    setStats(loadWordleStats());
    const saved = loadDailySave(today);
    if (saved && saved.guesses.length > 0) {
      setDailyGuesses(saved.guesses);
      if (gameStatus(saved.guesses, dailyWordleWord(today).w) !== 'playing') {
        recordedFor.current = `daily:${today}`;
      }
    }
    setMounted(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finishGame = useCallback(
    (nextGuesses: string[], won: boolean) => {
      const gameId = mode === 'daily' ? `daily:${today}` : `practice:${answer}`;
      if (recordedFor.current === gameId) return;
      recordedFor.current = gameId;
      setStats((prev) => {
        const base = prev ?? loadWordleStats();
        return recordWordleResult(base, won, nextGuesses.length);
      });
    },
    [mode, today, answer],
  );

  const submitGuess = useCallback(() => {
    if (status !== 'playing') return;
    if (current.length < WORDLE_LENGTH) {
      setMessage(bn ? '৫ অক্ষরের শব্দ লিখুন।' : 'Enter a 5-letter word.');
      return;
    }
    if (!isValidWordleGuess(current)) {
      setMessage(
        bn
          ? 'শব্দটি অভিধানে নেই — অন্য শব্দ চেষ্টা করুন।'
          : 'Not in the dictionary — try another word.',
      );
      return;
    }
    setMessage('');
    const next = [...guesses, current];
    if (mode === 'daily') {
      setDailyGuesses(next);
      saveDailySave(today, next);
    } else {
      setPracticeGuesses(next);
    }
    setCurrent('');
    const nextStatus = gameStatus(next, answer);
    if (nextStatus !== 'playing') {
      finishGame(next, nextStatus === 'won');
    }
  }, [status, current, bn, guesses, mode, today, answer, finishGame]);

  const typeLetter = useCallback(
    (letter: string) => {
      if (status !== 'playing') return;
      setMessage('');
      setCopied(false);
      setCurrent((c) => (c.length < WORDLE_LENGTH ? c + letter : c));
    },
    [status],
  );

  const backspace = useCallback(() => {
    if (status !== 'playing') return;
    setCurrent((c) => c.slice(0, -1));
  }, [status]);

  // Physical keyboard.
  useEffect(() => {
    if (!mounted) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter') {
        e.preventDefault();
        submitGuess();
      } else if (e.key === 'Backspace') {
        backspace();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        typeLetter(e.key.toLowerCase());
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mounted, submitGuess, backspace, typeLetter]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setCurrent('');
    setMessage('');
    setCopied(false);
  };

  const newPracticeWord = () => {
    setPracticeAnswer(randomWordleWord().w);
    setPracticeGuesses([]);
    setCurrent('');
    setMessage('');
    setCopied(false);
    recordedFor.current = '';
  };

  const shareResult = async () => {
    const dateLabel = new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(new Date(`${today}T00:00:00+06:00`));
    const text = wordleShareText({
      guesses,
      answer,
      dateLabel,
      won: status === 'won',
      streak: stats?.currentStreak ?? 0,
      lang: bn ? 'bn' : 'en',
    });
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
        setMessage(bn ? 'কপি করা যায়নি — আবার চেষ্টা করুন।' : 'Could not copy — try again.');
      }
    }
  };

  const keyStates = mergeKeyStates(guesses, answer);
  const dateLabel = new Intl.DateTimeFormat(bn ? 'bn-BD' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${today}T00:00:00+06:00`));

  return (
    <PageShell titleBn="ওয়ার্ডল" titleEn="Wordle" wide maxWidth={560}>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'ওয়ার্ডল' : 'Wordle' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 12px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? '৫ অক্ষরের শব্দটি ৬ চেষ্টায় ধরুন। সবুজ = সঠিক অক্ষর সঠিক জায়গায়, হলুদ = অক্ষর আছে কিন্তু অন্য জায়গায়।'
          : 'Guess the 5-letter word in 6 tries. Green = right letter, right place; yellow = letter in the word, wrong place.'}
      </p>

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }} role="tablist" aria-label={bn ? 'ধরন' : 'Mode'}>
        {(
          [
            { id: 'daily', bn: 'আজকের শব্দ', en: "Today's word" },
            { id: 'practice', bn: 'অনুশীলন', en: 'Practice' },
          ] as const
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            aria-selected={mode === m.id}
            onClick={() => switchMode(m.id)}
            style={{
              padding: '8px 16px',
              borderRadius: 999,
              border: '1px solid var(--line)',
              background: mode === m.id ? 'var(--forest)' : 'var(--card)',
              color: mode === m.id ? '#ffffff' : 'var(--heading)',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {bn ? m.bn : m.en}
          </button>
        ))}
        {mode === 'practice' && status !== 'playing' ? (
          <button type="button" onClick={newPracticeWord} className="ev-btn ev-btn-outline" style={{ marginLeft: 'auto' }}>
            {bn ? '↻ নতুন শব্দ' : '↻ New word'}
          </button>
        ) : null}
      </div>

      <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--muted)' }}>
        {mode === 'daily'
          ? bn
            ? `আজকের শব্দ — ${dateLabel}`
            : `Today's word — ${dateLabel}`
          : bn
            ? 'অনুশীলন — যত খুশি খেলুন।'
            : 'Practice — play as much as you like.'}
      </p>

      {/* Board */}
      <div
        style={{
          display: 'grid',
          gridTemplateRows: `repeat(${WORDLE_MAX_GUESSES}, 1fr)`,
          gap: 6,
          maxWidth: 330,
          margin: '0 auto 16px',
        }}
        aria-label={bn ? 'ওয়ার্ডল বোর্ড' : 'Wordle board'}
      >
        {Array.from({ length: WORDLE_MAX_GUESSES }, (_, row) => {
          const submitted = guesses[row];
          const isCurrentRow = row === guesses.length && status === 'playing';
          return (
            <div key={row} style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 6 }}>
              {Array.from({ length: WORDLE_LENGTH }, (_, col) => {
                let letter = '';
                let state: TileState | 'empty' | 'typing' = 'empty';
                if (submitted) {
                  letter = submitted[col];
                  state = evaluateGuess(submitted, answer)[col];
                } else if (isCurrentRow && col < current.length) {
                  letter = current[col];
                  state = 'typing';
                }
                return (
                  <div
                    key={col}
                    style={{
                      aspectRatio: '1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 26,
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      borderRadius: 6,
                      ...tileStyle(state),
                    }}
                  >
                    {letter}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {message ? (
        <p role="alert" style={{ textAlign: 'center', margin: '0 0 12px', color: '#b42318', fontWeight: 600, fontSize: 14 }}>
          {message}
        </p>
      ) : null}

      {/* On-screen keyboard */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxWidth: 480, margin: '0 auto' }}>
        {KEY_ROWS.map((row, i) => (
          <div key={i} style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
            {i === 2 ? (
              <button
                type="button"
                onClick={submitGuess}
                aria-label={bn ? 'জমা দিন' : 'Enter'}
                style={keyButtonStyle(undefined)}
              >
                ↵
              </button>
            ) : null}
            {row.map((letter) => (
              <button
                key={letter}
                type="button"
                onClick={() => typeLetter(letter)}
                aria-label={letter.toUpperCase()}
                style={keyButtonStyle(keyStates[letter])}
              >
                {letter.toUpperCase()}
              </button>
            ))}
            {i === 2 ? (
              <button
                type="button"
                onClick={backspace}
                aria-label={bn ? 'মুছুন' : 'Backspace'}
                style={keyButtonStyle(undefined)}
              >
                ⌫
              </button>
            ) : null}
          </div>
        ))}
      </div>

      {/* Result */}
      {status !== 'playing' && mounted ? (
        <div
          style={{
            marginTop: 20,
            padding: 16,
            borderRadius: 12,
            border: '1px solid var(--line)',
            background: 'var(--card)',
          }}
        >
          <p style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 800, color: 'var(--heading)' }}>
            {status === 'won'
              ? bn
                ? `অভিনন্দন! ${toBnDigits(guesses.length)} চেষ্টায় ধরেছেন 🎉`
                : `You got it in ${guesses.length} ${guesses.length === 1 ? 'try' : 'tries'}! 🎉`
              : bn
                ? 'এবার হলো না — শব্দটি ছিল:'
                : 'Not this time — the word was:'}
          </p>
          <p style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 800, letterSpacing: 4, textTransform: 'uppercase', color: 'var(--heading)' }}>
            {answer}
          </p>
          {entry ? (
            <p style={{ margin: '0 0 10px', fontSize: 15, lineHeight: 1.7, color: 'var(--muted)' }}>
              <span style={{ fontWeight: 700, color: 'var(--heading)' }}>{entry.bn}</span>
              {' — '}
              {entry.def}{' '}
              <Link to={dictionaryWordPath(answer)}>
                {bn ? 'অভিধানে দেখুন →' : 'See in dictionary →'}
              </Link>
            </p>
          ) : null}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" onClick={shareResult} className="ev-btn ev-btn-gold">
              {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? 'ফলাফল শেয়ার করুন' : 'Share result'}
            </button>
            {mode === 'practice' ? (
              <button type="button" onClick={newPracticeWord} className="ev-btn ev-btn-outline">
                {bn ? '↻ নতুন শব্দ' : '↻ New word'}
              </button>
            ) : (
              <Link to="/games" className="ev-btn ev-btn-outline" style={{ textDecoration: 'none' }}>
                {bn ? 'সব গেম →' : 'All games →'}
              </Link>
            )}
          </div>
          {stats ? (
            <p style={{ margin: '12px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              {bn
                ? `খেলা: ${toBnDigits(stats.played)} · জয়: ${toBnDigits(stats.wins)} · ধারাবাহিক: ${toBnDigits(stats.currentStreak)}`
                : `Played: ${stats.played} · Won: ${stats.wins} · Streak: ${stats.currentStreak}`}
            </p>
          ) : null}
        </div>
      ) : null}

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'সব শব্দ Eduvelto অভিধান থেকে নেওয়া — কোনো শব্দ বানানো নয়। প্রতিদিনের শব্দটি ঢাকা সময় অনুযায়ী বদলায়।'
          : 'Every word comes from the Eduvelto dictionary — no word is invented. The daily word changes by Dhaka time.'}
      </p>
      <GameGuide slug="wordle" />
    </PageShell>
  );
}

function keyButtonStyle(state: TileState | undefined): React.CSSProperties {
  const base: React.CSSProperties = {
    flex: '1 1 0',
    minWidth: 0,
    maxWidth: 44,
    height: 52,
    borderRadius: 6,
    border: '1px solid var(--line)',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  };
  if (!state) return { ...base, background: 'var(--card)', color: 'var(--heading)' };
  return { ...base, background: TILE_COLORS[state], borderColor: TILE_COLORS[state], color: '#ffffff' };
}
