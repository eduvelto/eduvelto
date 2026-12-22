// Color Blind / Odd One Out — design blueprint (first AI Mode
// thread, turn 8): HSL lightness 50% vs 52% (a subtle
// difference), 60-second timer, grid grows 2×2 → 8×8 as you
// advance, wrong pick −3s. Sounds are Web Audio beeps (no mp3).

import { useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { toBnDigits } from '../../lib/games';
import {
  COLOR_BLIND_DURATION_SECONDS,
  COLOR_BLIND_WRONG_PENALTY_SECONDS,
  colorBlindColors,
  colorBlindGridSize,
  colorBlindPercentile,
  colorBlindShareText,
  loadColorBlindBest,
  pickOddCell,
  saveColorBlindBest,
  type ColorBlindColors,
} from '../../lib/colorBlind';
import { playError, playGameOver, playSuccess } from '../../lib/gameSounds';
import GameFooter from './GameFooter';

function cbCss(): string {
  return `
.cb-game { box-sizing: border-box; background: #0f172a; color: #f8fafc; max-width: 520px; margin: 0 auto; border-radius: 14px; overflow: hidden; user-select: none; font-family: 'Segoe UI', system-ui, sans-serif; }
.cb-header { padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; background: #1e293b; border-bottom: 1px solid #334155; }
.cb-header h1 { font-size: 16px; font-weight: 700; color: #38bdf8; margin: 0; }
.cb-best { background: #0f766e; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; white-space: nowrap; }
.cb-hud { display: flex; justify-content: space-between; padding: 10px 18px; font-size: 15px; font-weight: 800; }
.cb-timer { color: #facc15; }
.cb-timer-low { color: #ef4444; }
.cb-bar { height: 8px; background: #1e293b; }
.cb-bar-fill { height: 100%; background: #facc15; transition: width 0.1s linear; }
.cb-grid-wrap { padding: 18px; }
.cb-grid { display: grid; gap: 8px; width: 100%; }
.cb-cell { aspect-ratio: 1; border: none; border-radius: 8px; cursor: pointer; padding: 0; }
.cb-cell:active { transform: scale(0.96); }
.cb-overlay { text-align: center; padding: 20px; background: rgba(2,132,199,0.12); border-top: 1px solid #0284c7; }
.cb-overlay h2 { margin: 0 0 6px; font-size: 24px; color: #7dd3fc; }
.cb-overlay p { margin: 4px 0; font-size: 14px; line-height: 1.6; color: #cbd5e1; }
.cb-btn { background: #16a34a; color: #fff; border: none; padding: 11px 22px; border-radius: 25px; font-size: 15px; font-weight: 700; cursor: pointer; margin-top: 10px; }
.cb-start { text-align: center; padding: 30px 18px; }
.cb-start p { color: #cbd5e1; font-size: 15px; line-height: 1.7; }
`;
}

export default function ColorBlindGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const gameRef = useRef<HTMLDivElement | null>(null);
  const [correct, setCorrect] = useState(0);
  const [best, setBest] = useState(0);
  const [timeLeft, setTimeLeft] = useState(COLOR_BLIND_DURATION_SECONDS);
  const [started, setStarted] = useState(false);
  const [over, setOver] = useState(false);
  const [colors, setColors] = useState<ColorBlindColors>(() => colorBlindColors());
  const [oddCell, setOddCell] = useState(() => pickOddCell(2));
  const [penaltyFlash, setPenaltyFlash] = useState(false);
  const timerRef = useRef<number | null>(null);
  const overRef = useRef(false);
  const correctRef = useRef(correct);
  useEffect(() => {
    correctRef.current = correct;
  }, [correct]);

  const gridSize = colorBlindGridSize(correct + 1);

  const stopTimer = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    setBest(loadColorBlindBest());
    return stopTimer;
  }, []);

  const endGame = (finalCorrect: number) => {
    if (overRef.current) return;
    overRef.current = true;
    stopTimer();
    setOver(true);
    playGameOver();
    if (finalCorrect > loadColorBlindBest()) {
      saveColorBlindBest(finalCorrect);
      setBest(finalCorrect);
    }
  };

  const startGame = () => {
    setCorrect(0);
    setTimeLeft(COLOR_BLIND_DURATION_SECONDS);
    setOver(false);
    overRef.current = false;
    setColors(colorBlindColors());
    setOddCell(pickOddCell(2));
    setStarted(true);
    stopTimer();
    timerRef.current = window.setInterval(() => {
      setTimeLeft((t) => {
        const next = Math.max(0, +(t - 0.1).toFixed(1));
        if (next <= 0) {
          window.setTimeout(() => endGame(correctRef.current), 0);
        }
        return next;
      });
    }, 100);
  };

  const pick = (index: number) => {
    if (!started || over) return;
    if (index === oddCell) {
      const nextCorrect = correct + 1;
      setCorrect(nextCorrect);
      playSuccess(nextCorrect % 12);
      const nextGrid = colorBlindGridSize(nextCorrect + 1);
      setColors(colorBlindColors());
      setOddCell(pickOddCell(nextGrid));
    } else {
      playError();
      setPenaltyFlash(true);
      window.setTimeout(() => setPenaltyFlash(false), 400);
      setTimeLeft((t) => Math.max(0, +(t - COLOR_BLIND_WRONG_PENALTY_SECONDS).toFixed(1)));
    }
  };

  const percentile = colorBlindPercentile(correct);
  const timeDisplay = Math.ceil(timeLeft);

  return (
    <PageShell titleBn="কালার ব্লাইন্ড" titleEn="Color Blind — Odd One Out Game | Eduvelto" wide maxWidth={640}>
      <style>{cbCss()}</style>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'কালার ব্লাইন্ড' : 'Color Blind' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'সবগুলো রঙের মধ্যে একটিই একটু হালকা — সেটি খুঁজে বের করুন! ৬০ সেকেন্ডে যত বেশি পারবেন, গ্রিড তত বড় হবে। ভুল চাপে ৩ সেকেন্ড কাটা যাবে।'
          : 'One square is just slightly lighter than all the rest — find it! You have 60 seconds; the grid grows as you score. A wrong tap costs 3 seconds.'}
      </p>

      <div className="cb-game" ref={gameRef}>
        <div className="cb-header">
          <h1>🎨 {bn ? 'কালার ব্লাইন্ড' : 'Color Blind'}</h1>
          <div className="cb-best">
            {bn ? `সেরা: ${toBnDigits(best)}` : `Best: ${best}`}
          </div>
        </div>
        <div className="cb-hud">
          <span>
            {bn ? `সঠিক: ${toBnDigits(correct)}` : `Correct: ${correct}`} ·{' '}
            {bn ? `গ্রিড: ${toBnDigits(gridSize)}×${toBnDigits(gridSize)}` : `Grid: ${gridSize}×${gridSize}`}
          </span>
          <span className={timeLeft <= 10 ? 'cb-timer-low' : 'cb-timer'}>
            ⏱ {bn ? toBnDigits(timeDisplay) : timeDisplay}s{penaltyFlash ? (bn ? ' −৩ সেকেন্ড!' : ' −3s!') : ''}
          </span>
        </div>
        <div className="cb-bar">
          <div
            className="cb-bar-fill"
            style={{ width: `${(timeLeft / COLOR_BLIND_DURATION_SECONDS) * 100}%` }}
          />
        </div>
        {!started ? (
          <div className="cb-start">
            <p>
              {bn
                ? 'একই রঙের মধ্যে একটি ঘর সামান্য হালকা (৫০% বনাম ৫২% উজ্জ্বলতা)। চোখ sharp রাখুন — ভুলে সময় কাটা যাবে!'
                : 'One cell is slightly lighter than the rest (50% vs 52% lightness). Keep your eyes sharp — mistakes cost time!'}
            </p>
            <button type="button" className="cb-btn" onClick={startGame}>
              ▶ {bn ? 'শুরু করুন' : 'Start'}
            </button>
          </div>
        ) : !over ? (
          <div className="cb-grid-wrap">
            <div
              className="cb-grid"
              style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)` }}
              role="group"
              aria-label={bn ? 'রঙের গ্রিড' : 'Colour grid'}
            >
              {Array.from({ length: gridSize * gridSize }, (_, i) => (
                <button
                  key={`${correct}-${i}`}
                  type="button"
                  className="cb-cell"
                  style={{ backgroundColor: i === oddCell ? colors.odd : colors.base }}
                  onClick={() => pick(i)}
                  aria-label={bn ? `ঘর ${toBnDigits(i + 1)}` : `Cell ${i + 1}`}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="cb-overlay">
            <h2>{bn ? 'সময় শেষ!' : "Time's Up!"}</h2>
            <p>
              {bn
                ? `৬০ সেকেন্ডে আপনার সঠিক ${toBnDigits(correct)}টি — Eduvelto-র নিজের অনুশীলন স্কেলে আপনি শীর্ষ ${toBnDigits(percentile)}%-এর মধ্যে আছেন।`
                : `You found ${correct} in 60 seconds — on Eduvelto's own practice scale you are in the top ${percentile}%.`}
            </p>
            <p>
              {bn ? `সেরা: ${toBnDigits(best)}` : `Best: ${best}`}
            </p>
            <button type="button" className="cb-btn" onClick={startGame}>
              🔄 {bn ? 'আবার খেলুন' : 'Play Again'}
            </button>
          </div>
        )}
      </div>

      <GameFooter
        lang={bn ? 'bn' : 'en'}
        shareText={colorBlindShareText(correct, best, bn ? 'bn' : 'en')}
        shareTitle={bn ? 'কালার ব্লাইন্ড' : 'Color Blind'}
        shareDisabled={correct <= 0 && best <= 0}
        nextGamePath="/games/suika"
        nextGameName={bn ? 'সুইকা' : 'Suika'}
        gameRef={gameRef}
      />

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'প্রতিটি রাউন্ডে রঙের ছায়া বদলায়, তাই মুখস্থ করে পারা যাবে না — শুধু চোখের পরীক্ষা।'
          : 'The hue changes every round, so you cannot memorise it — it is purely a test of your eyes.'}
      </p>
      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--heading)', fontWeight: 700 }}>
          {bn ? '← সব গেম' : '← All games'}
        </Link>
      </p>
      <GameGuide slug="color-blind" />
    </PageShell>
  );
}
