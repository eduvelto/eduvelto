// Human Benchmark (4-in-1) — AI Mode code (2 Dec 2026, second link, turn 16).
//
// Reaction Time, Number Memory, Chimp Test, Aim Trainer — one page,
// four tabs, one shared best-score object (key 'eduvelto_benchmark_v1').
// All timings, thresholds and messages are the code's own.
//
// RECONSTRUCTED (flagged): the Chimp Test "Wrong Order!" branch —
// its template-literal punctuation was not readable on the Google
// page. It is rebuilt here as a template literal matching the
// surrounding lines (same heading, text and Try Again button).
// The standalone Reaction Time game (/games/reaction) stays live;
// this 4-in-1 is its own page.

import { useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  AIM_TOTAL_TARGETS,
  CHIMP_GRID_CELLS,
  CHIMP_START_COUNT,
  NUMBER_MEMORY_START_DIGITS,
  aimAverageMs,
  benchmarkShareText,
  chimpPositions,
  emptyBenchmarkScores,
  loadBenchmarkScores,
  numberMemoryShowMs,
  randomNumberString,
  reactionVerdict,
  reactionWaitMs,
  saveBenchmarkScores,
  type BenchmarkScores,
} from '../../lib/humanBenchmark';

type Mode = 'reaction' | 'number' | 'chimp' | 'aim';

function hbCss(): string {
  return `
.hb-game { box-sizing: border-box; background: #f1f5f9; color: #0f172a; max-width: 650px; margin: 0 auto; padding-bottom: 65px; user-select: none; font-family: 'Segoe UI', system-ui, sans-serif; }
.hb-header { background: #2563eb; color: #fff; padding: 14px 16px; display: flex; justify-content: space-between; align-items: center; border-radius: 12px 12px 0 0; }
.hb-header h1 { font-size: 16px; font-weight: 700; margin: 0; }
.hb-tabs { display: flex; background: #fff; border-bottom: 1px solid #cbd5e1; }
.hb-tab { flex: 1; padding: 12px 6px; text-align: center; font-size: 12px; font-weight: 700; color: #64748b; cursor: pointer; border-bottom: 3px solid transparent; background: none; border-top: none; border-left: none; border-right: none; }
.hb-tab.active { color: #2563eb; border-bottom-color: #2563eb; background: #eff6ff; }
.hb-arena { width: 100%; height: 340px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 20px; cursor: pointer; transition: background 0.15s; position: relative; overflow: hidden; box-sizing: border-box; }
.hb-bg-blue { background: #2563eb; color: #fff; } .hb-bg-red { background: #dc2626; color: #fff; } .hb-bg-green { background: #16a34a; color: #fff; } .hb-bg-dark { background: #1e293b; color: #fff; }
.hb-arena h2 { font-size: 28px; margin: 0 0 10px; } .hb-arena p { font-size: 15px; opacity: 0.9; max-width: 400px; line-height: 1.5; margin: 0; }
.hb-btn { background: #facc15; color: #0f172a; border: none; padding: 10px 22px; border-radius: 8px; font-size: 14px; font-weight: 700; cursor: pointer; margin-top: 15px; }
.hb-num-input { font-size: 28px; text-align: center; padding: 8px; width: 220px; border-radius: 8px; border: none; margin-top: 12px; font-weight: 700; outline: none; }
.hb-target { position: absolute; width: 52px; height: 52px; background: radial-gradient(circle, #fff 20%, #ef4444 25%, #ef4444 50%, #fff 55%, #ef4444 60%); border-radius: 50%; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.4); }
.hb-chimp-grid { display: grid; grid-template-columns: repeat(5, 52px); gap: 8px; }
.hb-chimp-cell { width: 52px; height: 52px; border: 2px solid rgba(255,255,255,0.3); border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 800; cursor: pointer; box-sizing: border-box; }
.hb-chimp-cell.hidden { background: #fff; color: transparent; border-color: #fff; }
.hb-chimp-cell.empty { border: none; cursor: default; }
.hb-stats { padding: 14px; display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
.hb-stat-card { background: #fff; padding: 12px; border-radius: 10px; border: 1px solid #e2e8f0; }
.hb-stat-card span { font-size: 11px; color: #64748b; display: block; }
.hb-stat-card strong { font-size: 16px; color: #0f172a; }
.hb-footer { position: fixed; bottom: 0; left: 0; right: 0; max-width: 650px; margin: 0 auto; background: #fff; padding: 10px 14px; border-top: 1px solid #e2e8f0; text-align: center; z-index: 10; }
`;
}

const TABS: { id: Mode; icon: string; labelEn: string; labelBn: string }[] = [
  { id: 'reaction', icon: '⚡', labelEn: 'Reaction', labelBn: 'প্রতিক্রিয়া' },
  { id: 'number', icon: '🔢', labelEn: 'Numbers', labelBn: 'সংখ্যা' },
  { id: 'chimp', icon: '🐒', labelEn: 'Chimp Test', labelBn: 'চিম্প টেস্ট' },
  { id: 'aim', icon: '🎯', labelEn: 'Aim Trainer', labelBn: 'লক্ষ্যভেদ' },
];

export default function HumanBenchmarkGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [scores, setScores] = useState<BenchmarkScores>(() => emptyBenchmarkScores());
  const [mode, setMode] = useState<Mode>('reaction');
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Reaction state
  const [reactionPhase, setReactionPhase] = useState<'intro' | 'waiting' | 'ready' | 'result' | 'toosoon'>('intro');
  const [reactionMs, setReactionMs] = useState(0);
  const reactionStartRef = useRef(0);
  const reactionReadyRef = useRef(false);

  // Number memory state
  const [digits, setDigits] = useState(NUMBER_MEMORY_START_DIGITS);
  const [numPhase, setNumPhase] = useState<'intro' | 'showing' | 'asking' | 'over'>('intro');
  const [numStr, setNumStr] = useState('');
  const [numAnswer, setNumAnswer] = useState('');
  const [numWrong, setNumWrong] = useState({ correct: '', typed: '' });
  const numInputRef = useRef<HTMLInputElement | null>(null);

  // Chimp state
  const [chimpCount, setChimpCount] = useState(CHIMP_START_COUNT);
  const [chimpPhase, setChimpPhase] = useState<'intro' | 'playing' | 'wrong'>('intro');
  const [positions, setPositions] = useState<number[]>([]);
  const [nextExpected, setNextExpected] = useState(1);
  const [hideOthers, setHideOthers] = useState(false);
  const [clickedNums, setClickedNums] = useState<Set<number>>(new Set());

  // Aim state
  const [aimPhase, setAimPhase] = useState<'intro' | 'playing' | 'done'>('intro');
  const [aimHits, setAimHits] = useState(0);
  const [aimAvg, setAimAvg] = useState(0);
  const [targetPos, setTargetPos] = useState({ left: 100, top: 100 });
  const aimStartRef = useRef(0);
  const arenaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setScores(loadBenchmarkScores());
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const updateScores = (next: BenchmarkScores) => {
    setScores(next);
    saveBenchmarkScores(next);
  };

  const selectMode = (m: Mode) => {
    clearTimer();
    reactionReadyRef.current = false;
    setMode(m);
    setReactionPhase('intro');
    setNumPhase('intro');
    setChimpPhase('intro');
    setAimPhase('intro');
  };

  // --- Reaction ------------------------------------------------------------
  const reactionTap = () => {
    if (reactionPhase === 'intro' || reactionPhase === 'result' || reactionPhase === 'toosoon') {
      setReactionPhase('waiting');
      reactionReadyRef.current = false;
      timerRef.current = window.setTimeout(() => {
        reactionStartRef.current = performance.now();
        reactionReadyRef.current = true;
        setReactionPhase('ready');
      }, reactionWaitMs());
    } else if (reactionPhase === 'waiting') {
      clearTimer();
      reactionReadyRef.current = false;
      setReactionPhase('toosoon');
    } else if (reactionPhase === 'ready' && reactionReadyRef.current) {
      const diff = Math.round(performance.now() - reactionStartRef.current);
      setReactionMs(diff);
      if (!scores.reaction || diff < scores.reaction) {
        updateScores({ ...scores, reaction: diff });
      }
      setReactionPhase('result');
    }
  };

  // --- Number memory -------------------------------------------------------
  const startNumberRound = (d: number) => {
    const num = randomNumberString(d);
    setNumStr(num);
    setNumAnswer('');
    setNumPhase('showing');
    timerRef.current = window.setTimeout(() => {
      setNumPhase('asking');
      window.setTimeout(() => numInputRef.current?.focus(), 0);
    }, numberMemoryShowMs(d));
  };

  const submitNumber = () => {
    const val = numAnswer.trim();
    if (val === numStr) {
      const next = digits + 1;
      if (!scores.number || digits > scores.number) {
        updateScores({ ...scores, number: digits });
      }
      setDigits(next);
      startNumberRound(next);
    } else {
      setNumWrong({ correct: numStr, typed: val });
      setNumPhase('over');
    }
  };

  // --- Chimp ---------------------------------------------------------------
  const startChimpLevel = (count: number) => {
    setPositions(chimpPositions(count));
    setNextExpected(1);
    setHideOthers(false);
    setClickedNums(new Set());
    setChimpPhase('playing');
  };

  const chimpClick = (val: number) => {
    if (chimpPhase !== 'playing') return;
    if (val === 1) setHideOthers(true);
    if (val === nextExpected) {
      setClickedNums((prev) => new Set(prev).add(val));
      const next = nextExpected + 1;
      setNextExpected(next);
      if (next > chimpCount) {
        if (!scores.chimp || chimpCount > scores.chimp) {
          updateScores({ ...scores, chimp: chimpCount });
        }
        const nextCount = chimpCount + 1;
        setChimpCount(nextCount);
        startChimpLevel(nextCount);
      }
    } else {
      // RECONSTRUCTED line (see file header): the page's "Wrong Order!"
      // branch, rebuilt as a template literal from the visible fragments.
      setChimpPhase('wrong');
    }
  };

  // --- Aim -----------------------------------------------------------------
  const spawnTarget = () => {
    const arena = arenaRef.current;
    const w = arena?.offsetWidth ?? 600;
    const h = arena?.offsetHeight ?? 340;
    setTargetPos({
      left: 20 + Math.random() * Math.max(1, w - 80),
      top: 35 + Math.random() * Math.max(1, h - 95),
    });
  };

  const startAim = () => {
    setAimHits(0);
    aimStartRef.current = performance.now();
    setAimPhase('playing');
    spawnTarget();
  };

  const hitTarget = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const hits = aimHits + 1;
    setAimHits(hits);
    if (hits >= AIM_TOTAL_TARGETS) {
      const avg = aimAverageMs(performance.now() - aimStartRef.current);
      setAimAvg(avg);
      if (!scores.aim || avg < scores.aim) {
        updateScores({ ...scores, aim: avg });
      }
      setAimPhase('done');
    } else {
      spawnTarget();
    }
  };

  // --- Share ---------------------------------------------------------------
  const shareBenchmark = async () => {
    const text = benchmarkShareText(scores, bn ? 'bn' : 'en');
    try {
      if (typeof navigator !== 'undefined' && navigator.share) {
        await navigator.share({ title: 'Human Benchmark', text });
        return;
      }
      throw new Error('no share');
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
      } catch {
        // Clipboard unavailable — nothing to show.
      }
    }
  };

  const arenaBg =
    mode === 'reaction'
      ? reactionPhase === 'waiting'
        ? 'hb-bg-red'
        : reactionPhase === 'ready'
          ? 'hb-bg-green'
          : 'hb-bg-blue'
      : mode === 'chimp' && chimpPhase === 'playing'
        ? 'hb-bg-dark'
        : mode === 'aim' && aimPhase === 'playing'
          ? 'hb-bg-dark'
          : numPhase === 'over'
            ? 'hb-bg-red'
            : 'hb-bg-blue';

  const stat = (label: string, value: string) => (
    <div className="hb-stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );

  return (
    <PageShell titleBn="হিউম্যান বেঞ্চমার্ক — মস্তিষ্কের পরীক্ষা" titleEn="Human Benchmark — 4-in-1 Brain, Reflex & Memory Test" wide maxWidth={680}>
      <style>{hbCss()}</style>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'হিউম্যান বেঞ্চমার্ক' : 'Human Benchmark' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'আপনার মস্তিষ্কের গতি, প্রতিক্রিয়ার সময়, সংখ্যার স্মৃতি আর দৃষ্টিগত প্রতিক্রিয়া মাপুন।'
          : 'Measure your brain speed, reaction time, number memory, and visual reflexes.'}
      </p>

      <div className="hb-game">
        <div className="hb-header">
          <h1>🧠 {bn ? 'হিউম্যান বেঞ্চমার্ক' : 'Human Benchmark'}</h1>
          <span style={{ fontSize: 12, opacity: 0.9 }}>
            {bn ? 'Eduvelto ব্রেইন ল্যাব' : 'Eduvelto Brain Lab'}
          </span>
        </div>
        <div className="hb-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={mode === t.id}
              className={`hb-tab${mode === t.id ? ' active' : ''}`}
              onClick={() => selectMode(t.id)}
            >
              {t.icon} {bn ? t.labelBn : t.labelEn}
            </button>
          ))}
        </div>

        <div
          ref={arenaRef}
          className={`hb-arena ${arenaBg}`}
          onClick={mode === 'reaction' ? reactionTap : undefined}
        >
          {mode === 'reaction' && (
            <>
              {reactionPhase === 'intro' && (
                <>
                  <h2>⚡ {bn ? 'প্রতিক্রিয়া সময় পরীক্ষা' : 'Reaction Time Test'}</h2>
                  <p>
                    {bn
                      ? 'লাল বাক্স সবুজ হলে যত তাড়াতাড়ি পারেন চাপ দিন।'
                      : 'When the red box turns green, tap as quickly as you can.'}
                    <br />
                    <b>{bn ? 'শুরু করতে যেকোনো জায়গায় চাপ দিন' : 'Tap anywhere to start'}</b>
                  </p>
                </>
              )}
              {reactionPhase === 'waiting' && (
                <>
                  <h2>{bn ? 'সবুজের অপেক্ষা করুন...' : 'Wait for green...'}</h2>
                  <p>{bn ? 'এখনো চাপ দেবেন না!' : 'Do not tap yet!'}</p>
                </>
              )}
              {reactionPhase === 'ready' && <h2>{bn ? 'এখনই চাপ দিন!' : 'TAP NOW!'}</h2>}
              {reactionPhase === 'toosoon' && (
                <>
                  <h2>{bn ? 'খুব তাড়াতাড়ি! 😅' : 'Too Soon! 😅'}</h2>
                  <p>{bn ? 'সবুজ হওয়ার আগেই চেপেছেন। আবার চেষ্টা করতে চাপ দিন।' : 'You tapped before it turned green. Tap to try again.'}</p>
                </>
              )}
              {reactionPhase === 'result' && (
                <>
                  <h2>{reactionMs} ms</h2>
                  <p>
                    {reactionVerdict(reactionMs, bn ? 'bn' : 'en')}
                    <br />
                    {bn ? 'আবার চেষ্টা করতে চাপ দিন' : 'Tap to try again'}
                  </p>
                </>
              )}
            </>
          )}

          {mode === 'number' && (
            <>
              {numPhase === 'intro' && (
                <>
                  <h2>🔢 {bn ? 'সংখ্যার স্মৃতি' : 'Number Memory'}</h2>
                  <p>
                    {bn
                      ? 'গড় মানুষ একবারে ৭টি সংখ্যা মনে রাখতে পারে। আপনি কি আরও বেশি পারবেন?'
                      : 'The average person can remember 7 numbers at once. Can you do more?'}
                  </p>
                  <button type="button" className="hb-btn" onClick={() => startNumberRound(digits)}>
                    {bn ? 'পরীক্ষা শুরু করুন' : 'Start Test'}
                  </button>
                </>
              )}
              {numPhase === 'showing' && (
                <>
                  <p>
                    {bn ? `লেভেল ${digits - 2} (${digits} অঙ্ক)` : `Level ${digits - 2} (${digits} digits)`}
                  </p>
                  <h2 style={{ fontSize: 42, letterSpacing: 4 }}>{numStr}</h2>
                  <p>{bn ? 'এই সংখ্যাটি মুখস্থ করুন...' : 'Memorize this number...'}</p>
                </>
              )}
              {numPhase === 'asking' && (
                <>
                  <p>{bn ? 'সংখ্যাটি কী ছিল?' : 'What was the number?'}</p>
                  <input
                    ref={numInputRef}
                    type="tel"
                    className="hb-num-input"
                    value={numAnswer}
                    onChange={(e) => setNumAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') submitNumber();
                    }}
                    aria-label={bn ? 'আপনার উত্তর' : 'Your answer'}
                  />
                  <button type="button" className="hb-btn" onClick={submitNumber}>
                    {bn ? 'জমা দিন' : 'Submit'}
                  </button>
                </>
              )}
              {numPhase === 'over' && (
                <>
                  <h2>{bn ? 'খেলা শেষ!' : 'Game Over!'}</h2>
                  <p>
                    {bn ? 'সঠিক: ' : 'Correct: '}
                    <b>{numWrong.correct}</b>
                    {bn ? ' | আপনি লিখেছেন: ' : ' | You typed: '}
                    <b>{numWrong.typed || (bn ? 'কিছুই না' : 'nothing')}</b>
                  </p>
                  <button
                    type="button"
                    className="hb-btn"
                    onClick={() => {
                      setDigits(NUMBER_MEMORY_START_DIGITS);
                      setNumPhase('intro');
                    }}
                  >
                    {bn ? 'আবার চেষ্টা করুন' : 'Try Again'}
                  </button>
                </>
              )}
            </>
          )}

          {mode === 'chimp' && (
            <>
              {chimpPhase === 'intro' && (
                <>
                  <h2>🐒 {bn ? 'চিম্পের কাজের স্মৃতি' : 'Chimp Working Memory'}</h2>
                  <p>
                    {bn
                      ? 'সংখ্যাগুলো ক্রমানুসারে চাপ দিন (১, ২, ৩...)। ১ চাপার পর বাকিগুলো লুকিয়ে যাবে!'
                      : 'Click the numbers in order (1, 2, 3...). After clicking 1, the others will hide!'}
                  </p>
                  <button type="button" className="hb-btn" onClick={() => startChimpLevel(chimpCount)}>
                    {bn ? 'পরীক্ষা শুরু করুন' : 'Start Test'}
                  </button>
                </>
              )}
              {chimpPhase === 'playing' && (
                <div className="hb-chimp-grid">
                  {Array.from({ length: CHIMP_GRID_CELLS }, (_, i) => {
                    const idx = positions.indexOf(i);
                    if (idx === -1) return <div key={i} className="hb-chimp-cell empty" />;
                    const val = idx + 1;
                    const hidden = clickedNums.has(val);
                    const masked = hideOthers && val !== 1 && !hidden;
                    return (
                      <div
                        key={i}
                        className={`hb-chimp-cell${masked ? ' hidden' : ''}`}
                        style={hidden ? { visibility: 'hidden' } : undefined}
                        onClick={(e) => {
                          e.stopPropagation();
                          chimpClick(val);
                        }}
                      >
                        {val}
                      </div>
                    );
                  })}
                </div>
              )}
              {chimpPhase === 'wrong' && (
                <>
                  <h2>{bn ? 'ভুল ক্রম!' : 'Wrong Order!'}</h2>
                  <p>
                    {bn
                      ? `আপনি ${chimpCount}টি সংখ্যা পর্যন্ত পৌঁছেছেন।`
                      : `You reached ${chimpCount} numbers.`}
                  </p>
                  <button
                    type="button"
                    className="hb-btn"
                    onClick={() => {
                      // The code's initChimp(): back to the intro screen,
                      // count reset to 4.
                      setChimpCount(CHIMP_START_COUNT);
                      setChimpPhase('intro');
                    }}
                  >
                    {bn ? 'আবার চেষ্টা করুন' : 'Try Again'}
                  </button>
                </>
              )}
            </>
          )}

          {mode === 'aim' && (
            <>
              {aimPhase === 'intro' && (
                <>
                  <h2>🎯 {bn ? 'লক্ষ্যভেদের প্রশিক্ষণ' : 'Aim Trainer'}</h2>
                  <p>{bn ? 'যত তাড়াতাড়ি পারেন ১৫টি লক্ষ্যে আঘাত করুন!' : 'Hit 15 targets as fast as possible!'}</p>
                  <button type="button" className="hb-btn" onClick={startAim}>
                    {bn ? 'লক্ষ্যভেদের পরীক্ষা শুরু করুন' : 'Start Aim Test'}
                  </button>
                </>
              )}
              {aimPhase === 'playing' && (
                <>
                  <div style={{ position: 'absolute', top: 10, fontSize: 13 }}>
                    {bn ? `বাকি: ${AIM_TOTAL_TARGETS - aimHits}` : `Remaining: ${AIM_TOTAL_TARGETS - aimHits}`}
                  </div>
                  <div
                    className="hb-target"
                    style={{ left: targetPos.left, top: targetPos.top }}
                    onMouseDown={hitTarget}
                    onTouchStart={hitTarget}
                  />
                </>
              )}
              {aimPhase === 'done' && (
                <>
                  <h2>
                    {aimAvg} {bn ? 'মিলিসেকেন্ড / লক্ষ্য' : 'ms / target'}
                  </h2>
                  <p>{bn ? 'দারুণ হাত-চোখের সমন্বয়!' : 'Awesome hand-eye coordination!'}</p>
                  <button type="button" className="hb-btn" onClick={startAim}>
                    {bn ? 'আবার খেলুন' : 'Play Again'}
                  </button>
                </>
              )}
            </>
          )}
        </div>

        <div className="hb-stats">
          {stat(
            bn ? '⚡ সেরা প্রতিক্রিয়া সময়' : '⚡ Best Reaction Time',
            scores.reaction ? `${scores.reaction} ms` : '-- ms',
          )}
          {stat(
            bn ? '🔢 সর্বোচ্চ সংখ্যার স্মৃতি' : '🔢 Max Number Memory',
            scores.number ? (bn ? `${scores.number} অঙ্ক` : `${scores.number} digits`) : '-- digits',
          )}
          {stat(
            bn ? '🐒 চিম্প টেস্টের লেভেল' : '🐒 Chimp Test Level',
            scores.chimp ? (bn ? `${scores.chimp}টি সংখ্যা` : `${scores.chimp} numbers`) : '-- numbers',
          )}
          {stat(
            bn ? '🎯 সেরা লক্ষ্যভেদের গতি' : '🎯 Best Aim Speed',
            scores.aim ? `${scores.aim} ms/target` : '-- ms/target',
          )}
        </div>

        <div className="hb-footer">
          <button
            type="button"
            className="hb-btn"
            style={{ margin: 0, background: '#16a34a', color: '#fff' }}
            onClick={shareBenchmark}
          >
            {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? '📤 আমার ব্রেইন রিপোর্ট কার্ড শেয়ার করুন' : '📤 Share My Brain Report Card'}
          </button>
        </div>
      </div>

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'আপনার সেরা ফলাফলগুলো আপনার ব্রাউজারেই সংরক্ষিত থাকে। কোনো তথ্য কোথাও পাঠানো হয় না।'
          : 'Your best results are saved in your browser. Nothing is sent anywhere.'}
      </p>
      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--heading)', fontWeight: 700 }}>
          {bn ? '← সব গেম' : '← All games'}
        </Link>
      </p>
    </PageShell>
  );
}
