// Eduvelto Speak — Word Catch game (Phase B, 1 Dec 2026).
//
// Video-style animated game (HTML5/DOM, no video files): words fall
// from the top of the board; catch the word that matches the shown
// Bangla meaning before it hits the ground. 60 seconds, 3 lives —
// a missed target word costs a life. Words come from the verified
// L1+L2 lesson vocabulary.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PageShell } from '../../../components/PageShell';
import { Breadcrumb } from '../../../components/Breadcrumb';
import { useLanguage } from '../../../i18n/LanguageContext';
import { pickGameWords } from '../../../lib/speakGames';
import { completeGame, loadSpeakState } from '../../../lib/speakProgress';
import GameSummary from '../../../components/speak/GameSummary';
import MithuMascot from '../../../components/speak/MithuMascot';
import SpeakStatsBar from '../../../components/speak/SpeakStatsBar';

const GAME_SECONDS = 60;
const BOARD_HEIGHT = 400;

type FallingWord = {
  id: number;
  en: string;
  x: number;
  y: number;
  speed: number;
  isTarget: boolean;
};

export default function WordCatchGame() {
  const { lang } = useLanguage();
  const [state, setState] = useState(() => loadSpeakState());
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e9));
  const words = useMemo(() => pickGameWords(20, seed), [seed]);
  const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [target, setTarget] = useState(() => words[0]);
  const [falling, setFalling] = useState<FallingWord[]>([]);
  const [catches, setCatches] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS);
  const [reward, setReward] = useState<{ xp: number; gems: number; newAchievements: string[] } | null>(null);
  const savedRef = useRef(false);
  const idRef = useRef(1);
  const targetRef = useRef(target);
  targetRef.current = target;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  function pickNewTarget(exceptEn: string): void {
    const pool = words.filter((w) => w.en !== exceptEn);
    if (pool.length === 0) return;
    setTarget(pool[Math.floor(Math.random() * pool.length)]);
  }

  const finish = useCallback(
    (totalCatches: number) => {
      if (savedRef.current) return;
      savedRef.current = true;
      const res = completeGame(loadSpeakState(), totalCatches);
      setState(res.state);
      setReward({ xp: res.reward.xp, gems: res.reward.gems, newAchievements: res.newAchievements });
      setPhase('done');
      setFalling([]);
    },
    [],
  );

  // Game loop: fall + spawn + timer.
  useEffect(() => {
    if (phase !== 'playing') return;
    const tick = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.setTimeout(() => finish(catches), 0);
          return 0;
        }
        return t - 1;
      });
      setFalling((prev) => {
        let lostTarget = false;
        const moved = prev
          .map((w) => ({ ...w, y: w.y + w.speed }))
          .filter((w) => {
            if (w.y >= BOARD_HEIGHT) {
              if (w.isTarget) lostTarget = true;
              return false;
            }
            return true;
          });
        if (lostTarget) {
          setLives((l) => {
            const next = l - 1;
            if (next <= 0) window.setTimeout(() => finish(catches), 0);
            return next;
          });
        }
        if (moved.length < 4) {
          const isTargetWord = Math.random() < 0.35;
          const en = isTargetWord
            ? targetRef.current.en
            : words[Math.floor(Math.random() * words.length)].en;
          moved.push({
            id: idRef.current,
            en,
            x: Math.floor(Math.random() * 78),
            y: -30,
            speed: 3 + Math.random() * 2.5,
            isTarget: isTargetWord,
          });
          idRef.current += 1;
        }
        return moved;
      });
    }, 100);
    return () => window.clearInterval(tick);
  }, [phase, words, catches, finish]);

  function catchWord(id: number, en: string, isTarget: boolean): void {
    if (phase !== 'playing') return;
    setFalling((prev) => prev.filter((w) => w.id !== id));
    if (isTarget) {
      const total = catches + 1;
      setCatches(total);
      pickNewTarget(en);
    }
  }

  function start(): void {
    setPhase('playing');
    setCatches(0);
    setLives(3);
    setTimeLeft(GAME_SECONDS);
    setFalling([]);
    setReward(null);
    savedRef.current = false;
    pickNewTarget(target.en);
  }

  function replay(): void {
    setSeed(Math.floor(Math.random() * 1e9));
    setPhase('idle');
    setCatches(0);
    setLives(3);
    setTimeLeft(GAME_SECONDS);
    setFalling([]);
    setReward(null);
    savedRef.current = false;
  }

  return (
    <PageShell titleBn="শব্দ ধরা" titleEn="Word Catch" wide maxWidth={760}>
      <Breadcrumb
        items={[
          { label: lang === 'bn' ? 'ইংরেজি কোর্স' : 'English Course', to: '/english-course' },
          { label: 'Eduvelto Speak', to: '/english-course' },
          { label: lang === 'bn' ? 'খেলার ঘর' : 'Games', to: '/english-course/speak/games' },
          { label: lang === 'bn' ? 'শব্দ ধরা' : 'Word Catch' },
        ]}
      />
      <SpeakStatsBar state={state} onChanged={setState} />
      {phase === 'done' && reward ? (
        <GameSummary
          titleBn="শব্দ ধরা"
          titleEn="Word Catch"
          correct={catches}
          total={null}
          xp={reward.xp}
          gems={reward.gems}
          newAchievements={reward.newAchievements}
          onReplay={replay}
        />
      ) : (
        <div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', margin: '16px 0' }}>
            <MithuMascot mood="happy" size={64} />
            <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: 0 }}>
              {lang === 'bn'
                ? 'সঠিক শব্দটি পড়ে যাওয়ার আগেই ধরুন! ভুল শব্দ ধরলে কিছু হবে না, কিন্তু সঠিক শব্দটি মাটিতে পড়লে একটি জীবন যাবে।'
                : 'Catch the right word before it hits the ground! Wrong words cost nothing, but a missed target costs a life.'}
            </p>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
              {lang === 'bn' ? `ধরতে হবে: ${target.bn}` : `Catch: ${target.bn}`}
            </span>
            <span
              role="img"
              aria-label={lang === 'bn' ? `${timeLeft} সেকেন্ড বাকি, ${lives}টি জীবন বাকি` : `${timeLeft} seconds left, ${lives} lives left`}
              style={{ fontSize: 15, color: 'var(--muted)', whiteSpace: 'nowrap' }}
            >
              ⏱ {timeLeft}s · {'♥'.repeat(lives)}
              {'♡'.repeat(Math.max(0, 3 - lives))}
            </span>
          </div>
          <div
            style={{
              position: 'relative',
              height: BOARD_HEIGHT,
              overflow: 'hidden',
              border: '2px solid var(--line-strong)',
              borderRadius: 16,
              background: 'var(--surface-muted)',
            }}
          >
            {phase === 'idle' && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 16, textAlign: 'center' }}>
                <MithuMascot mood="happy" size={96} />
                <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--muted)', margin: 0 }}>
                  {lang === 'bn'
                    ? '৬০ সেকেন্ডে যত সঠিক শব্দ ধরতে পারো! সঠিক শব্দটি মাটিতে পড়লেই জীবন যাবে।'
                    : 'Catch as many right words as you can in 60 seconds! A target hitting the ground costs a life.'}
                </p>
                <button type="button" className="ev-speak-check" onClick={start}>
                  {lang === 'bn' ? 'খেলা শুরু করুন' : 'Start the game'}
                </button>
              </div>
            )}
            {phase === 'playing' &&
              falling.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => catchWord(w.id, w.en, w.isTarget)}
                  style={{
                    position: 'absolute',
                    left: `${w.x}%`,
                    top: w.y,
                    // 44px tap target, and a long word spawned near the
                    // right edge wraps inside the board instead of
                    // being clipped by its overflow:hidden.
                    minHeight: 44,
                    maxWidth: `calc(${100 - w.x}% - 8px)`,
                    overflowWrap: 'anywhere',
                    padding: '6px 12px',
                    borderRadius: 999,
                    border: '1px solid var(--amber-deep)',
                    background: 'var(--surface)',
                    color: 'var(--heading)',
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {w.en}
                </button>
              ))}
          </div>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: '8px 0 0' }}>
            {lang === 'bn' ? `ধরা হয়েছে: ${catches}` : `Caught: ${catches}`}
          </p>
        </div>
      )}
    </PageShell>
  );
}
