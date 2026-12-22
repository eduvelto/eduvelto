// Higher or Lower — design blueprint (first AI Mode thread,
// turn 8): split screen (top-bottom on mobile, left-right on PC);
// left card's value is shown, right card has Higher ▲ / Lower ▼
// buttons; correct → the number animates up and the right card
// moves left; current streak + high score. 200 real data points
// (UN WPP 2024 populations; standard reference heights, lengths
// and areas). Every comparison stays inside one unit group.
// Sounds are Web Audio beeps (no mp3).

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import GameGuide from './GameGuide';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import { toBnDigits } from '../../lib/games';
import {
  formatHLValue,
  HIGHER_LOWER_ITEMS,
  HL_GROUP_LABEL,
  higherLowerPercentile,
  higherLowerShareText,
  judgeHLGuess,
  loadHigherLowerBest,
  pickFirstHLItem,
  pickNextHLItem,
  saveHigherLowerBest,
  type HLGuess,
  type HLItem,
} from '../../lib/higherLower';
import { playClick, playError, playGameOver, playSuccess } from '../../lib/gameSounds';
import GameFooter from './GameFooter';

function hlCss(): string {
  return `
.hl-game { box-sizing: border-box; background: #0f172a; color: #f8fafc; max-width: 640px; margin: 0 auto; border-radius: 14px; overflow: hidden; font-family: 'Segoe UI', system-ui, sans-serif; }
.hl-header { padding: 14px 18px; display: flex; justify-content: space-between; align-items: center; background: #1e293b; border-bottom: 1px solid #334155; }
.hl-header h1 { font-size: 16px; font-weight: 700; color: #38bdf8; margin: 0; }
.hl-streak { background: #0f766e; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; white-space: nowrap; }
.hl-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
@media (max-width: 520px) { .hl-cards { grid-template-columns: 1fr; } }
.hl-card { padding: 28px 18px; text-align: center; min-height: 170px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; }
.hl-card-left { background: #1e293b; border-right: 1px solid #334155; }
.hl-card-right { background: #312e81; }
@media (max-width: 520px) { .hl-card-left { border-right: none; border-bottom: 1px solid #334155; } }
.hl-group { font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #7dd3fc; }
.hl-name { font-size: 20px; font-weight: 800; line-height: 1.3; }
.hl-value { font-size: 26px; font-weight: 900; color: #facc15; }
.hl-unknown { font-size: 40px; font-weight: 900; color: #94a3b8; }
.hl-vs { text-align: center; padding: 6px; background: #0f172a; font-size: 13px; font-weight: 800; color: #94a3b8; }
.hl-buttons { display: flex; gap: 10px; padding: 16px 18px; justify-content: center; background: #1e293b; border-top: 1px solid #334155; }
.hl-btn { border: none; padding: 12px 22px; border-radius: 25px; font-size: 15px; font-weight: 700; cursor: pointer; color: #fff; }
.hl-btn-higher { background: #16a34a; }
.hl-btn-lower { background: #dc2626; }
.hl-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.hl-over { text-align: center; padding: 20px; background: rgba(220,38,38,0.12); border-top: 1px solid #ef4444; }
.hl-over h2 { margin: 0 0 6px; font-size: 24px; color: #fca5a5; }
.hl-over p { margin: 4px 0; font-size: 14px; line-height: 1.6; color: #cbd5e1; }
`;
}

export default function HigherLowerGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const gameRef = useRef<HTMLDivElement | null>(null);
  const [current, setCurrent] = useState<HLItem>(() => pickFirstHLItem());
  const [next, setNext] = useState<HLItem | null>(null);
  const [usedIds, setUsedIds] = useState<ReadonlySet<string>>(new Set());
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [over, setOver] = useState(false);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const advanceTimer = useRef<number | null>(null);

  useEffect(() => {
    setBest(loadHigherLowerBest());
    return () => {
      if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current);
    };
  }, []);

  // Deal the first "next" card once the current card is set.
  useEffect(() => {
    if (next === null && !over) {
      setNext((prev) => {
        if (prev !== null) return prev;
        return pickNextHLItem(current, usedIds);
      });
    }
  }, [current, next, over, usedIds]);

  const dealFreshPair = useCallback(() => {
    const first = pickFirstHLItem();
    const second = pickNextHLItem(first, new Set([first.id]));
    setCurrent(first);
    setNext(second);
    setUsedIds(new Set([first.id, ...(second ? [second.id] : [])]));
    setRevealed(false);
    setLastCorrect(null);
  }, []);

  const guess = (g: HLGuess) => {
    if (revealed || over || next === null) return;
    playClick();
    const correct = judgeHLGuess(current.value, next.value, g);
    setRevealed(true);
    setLastCorrect(correct);
    if (correct) {
      playSuccess(streak);
      const newStreak = streak + 1;
      setStreak(newStreak);
      if (newStreak > best) {
        setBest(newStreak);
        saveHigherLowerBest(newStreak);
      }
      const used = new Set(usedIds);
      used.add(current.id);
      used.add(next.id);
      advanceTimer.current = window.setTimeout(() => {
        let following = pickNextHLItem(next, used);
        if (following === null) {
          // Group exhausted — start a fresh group.
          dealFreshPair();
          return;
        }
        setCurrent(next);
        setNext(following);
        setUsedIds(new Set([...used, following.id]));
        setRevealed(false);
        setLastCorrect(null);
      }, 1100);
    } else {
      playError();
      playGameOver();
      setOver(true);
    }
  };

  const restart = () => {
    if (advanceTimer.current !== null) window.clearTimeout(advanceTimer.current);
    setStreak(0);
    setOver(false);
    setRevealed(false);
    setLastCorrect(null);
    dealFreshPair();
  };

  const percentile = higherLowerPercentile(streak);
  const groupLabel = HL_GROUP_LABEL[current.group];

  return (
    <PageShell titleBn="বেশি না কম" titleEn="Higher or Lower — Free Viral Brain Game | Eduvelto" wide maxWidth={680}>
      <style>{hlCss()}</style>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'বেশি না কম' : 'Higher or Lower' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'বামের মানটি দেখা যাচ্ছে — ডানেরটি বেশি না কম, আন্দাজ করুন! জনসংখ্যা, উচ্চতা, দৈর্ঘ্য আর আয়তন — একটানা কতগুলো পারবেন?'
          : 'The left value is shown — guess whether the right one is higher or lower! Population, height, length and area — how long a streak can you build?'}
      </p>

      <div className="hl-game" ref={gameRef}>
        <div className="hl-header">
          <h1>🔼🔽 {bn ? 'বেশি না কম' : 'Higher or Lower'}</h1>
          <div className="hl-streak">
            {bn ? `ধারাবাহিক: ${toBnDigits(streak)}` : `Streak: ${streak}`} ·{' '}
            {bn ? `সেরা: ${toBnDigits(best)}` : `Best: ${best}`}
          </div>
        </div>
        <div className="hl-cards">
          <div className="hl-card hl-card-left">
            <div className="hl-group">{bn ? groupLabel.bn : groupLabel.en}</div>
            <div className="hl-name">{bn ? current.labelBn : current.labelEn}</div>
            <div className="hl-value">{formatHLValue(current, bn ? 'bn' : 'en')}</div>
          </div>
          <div className="hl-card hl-card-right">
            <div className="hl-group">{bn ? groupLabel.bn : groupLabel.en}</div>
            <div className="hl-name">{next ? (bn ? next.labelBn : next.labelEn) : '…'}</div>
            {revealed && next ? (
              <div className="hl-value">{formatHLValue(next, bn ? 'bn' : 'en')}</div>
            ) : (
              <div className="hl-unknown">?</div>
            )}
          </div>
        </div>
        <div className="hl-vs">
          {revealed
            ? lastCorrect
              ? bn
                ? '✓ ঠিক ধরেছেন!'
                : '✓ Correct!'
              : bn
                ? '✗ ভুল হয়েছে'
                : '✗ Wrong'
            : bn
              ? 'ডানের মানটি কি বেশি, না কম?'
              : 'Is the right value higher or lower?'}
        </div>
        {!over ? (
          <div className="hl-buttons">
            <button type="button" className="hl-btn hl-btn-higher" onClick={() => guess('higher')} disabled={revealed || next === null}>
              ▲ {bn ? 'বেশি' : 'Higher'}
            </button>
            <button type="button" className="hl-btn hl-btn-lower" onClick={() => guess('lower')} disabled={revealed || next === null}>
              ▼ {bn ? 'কম' : 'Lower'}
            </button>
          </div>
        ) : (
          <div className="hl-over">
            <h2>{bn ? 'খেলা শেষ!' : 'Game Over!'}</h2>
            <p>
              {bn
                ? `আপনার ধারাবাহিক স্কোর ${toBnDigits(streak)} — Eduvelto-র নিজের অনুশীলন স্কেলে আপনি শীর্ষ ${toBnDigits(percentile)}%-এর মধ্যে আছেন।`
                : `Your streak is ${streak} — on Eduvelto's own practice scale you are in the top ${percentile}%.`}
            </p>
            <p>
              {bn ? `সেরা ধারাবাহিক: ${toBnDigits(best)}` : `Best streak: ${best}`}
            </p>
            <button type="button" className="hl-btn hl-btn-higher" onClick={restart}>
              🔄 {bn ? 'আবার খেলুন' : 'Play Again'}
            </button>
          </div>
        )}
      </div>

      <GameFooter
        lang={bn ? 'bn' : 'en'}
        shareText={higherLowerShareText(streak, best, bn ? 'bn' : 'en')}
        shareTitle={bn ? 'বেশি না কম' : 'Higher or Lower'}
        shareDisabled={streak <= 0 && best <= 0}
        nextGamePath="/games/map-pin"
        nextGameName={bn ? 'ম্যাপ পিন' : 'Map Pin'}
        gameRef={gameRef}
      />

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? `তথ্যসূত্র: জনসংখ্যা — জাতিসংঘের World Population Prospects 2024 (নিকটতম মিলিয়নে); উচ্চতা, দৈর্ঘ্য ও আয়তন — প্রচলিত রেফারেন্স মান। প্রতিটি তুলনা একই এককে হয়, আর খুব কাছাকাছি মান কখনো পরের কার্ড হয় না। মোট ${toBnDigits(HIGHER_LOWER_ITEMS.length)}টি তথ্য।`
          : `Sources: populations — UN World Population Prospects 2024 (rounded to the nearest million); heights, lengths and areas — standard reference values. Every comparison stays in one unit, and near-ties are never dealt as the next card. ${HIGHER_LOWER_ITEMS.length} data points in total.`}
      </p>
      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--heading)', fontWeight: 700 }}>
          {bn ? '← সব গেম' : '← All games'}
        </Link>
      </p>
      <GameGuide slug="higher-or-lower" />
    </PageShell>
  );
}
