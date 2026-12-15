// Reaction Time Test (2 Dec 2026, Eduvelto Games).
//
// Wait for green, then tap as fast as you can — 5 rounds, average
// + best in localStorage, shareable result card. An early tap
// restarts the round. No login, no Firestore.

import { useEffect, useRef, useState } from 'react';
import { Link } from '../../components/LangLink';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  REACTION_ROUNDS,
  loadReactionStats,
  reactionAverage,
  reactionShareText,
  recordReactionGame,
  toBnDigits,
  type ReactionStats,
} from '../../lib/games';

type Phase = 'idle' | 'waiting' | 'ready' | 'round-done' | 'finished' | 'early';

function randomDelayMs(): number {
  return 1000 + Math.random() * 3000;
}

export default function ReactionGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [phase, setPhase] = useState<Phase>('idle');
  const [round, setRound] = useState(1);
  const [times, setTimes] = useState<number[]>([]);
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [stats, setStats] = useState<ReactionStats | null>(null);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState('');
  const startRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setStats(loadReactionStats());
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const scheduleGreen = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      startRef.current = performance.now();
      setPhase('ready');
    }, randomDelayMs());
  };

  const startGame = () => {
    setTimes([]);
    setLastMs(null);
    setRound(1);
    setCopied(false);
    setNotice('');
    setPhase('waiting');
    scheduleGreen();
  };

  const nextRound = (allTimes: number[]) => {
    if (allTimes.length >= REACTION_ROUNDS) {
      setPhase('finished');
      setStats((prev) => {
        const base = prev ?? loadReactionStats();
        return recordReactionGame(base, allTimes);
      });
    } else {
      setRound(allTimes.length + 1);
      setPhase('waiting');
      scheduleGreen();
    }
  };

  const onPadClick = () => {
    if (phase === 'idle' || phase === 'finished') {
      startGame();
      return;
    }
    if (phase === 'waiting') {
      // Too soon — this round restarts.
      if (timerRef.current) clearTimeout(timerRef.current);
      setPhase('early');
      timerRef.current = setTimeout(() => {
        setPhase('waiting');
        scheduleGreen();
      }, 1200);
      return;
    }
    if (phase === 'ready') {
      const ms = Math.max(1, Math.round(performance.now() - startRef.current));
      const all = [...times, ms];
      setTimes(all);
      setLastMs(ms);
      setPhase('round-done');
      return;
    }
    // 'round-done' or 'early' — the pad does nothing; use the button.
  };

  const padLabel = (): string => {
    switch (phase) {
      case 'idle':
        return bn ? '▶ শুরু করতে চাপ দিন' : '▶ Tap to start';
      case 'waiting':
        return bn ? 'লাল — সবুজের অপেক্ষা করুন…' : 'Red — wait for green…';
      case 'ready':
        return bn ? 'সবুজ! এখনই চাপ দিন!' : 'Green! Tap now!';
      case 'round-done':
        return bn
          ? `✓ ${toBnDigits(lastMs ?? 0)} মিলিসেকেন্ড`
          : `✓ ${lastMs ?? 0} ms`;
      case 'early':
        return bn ? 'আগে চেপে ফেলেছেন! আবার…' : 'Too soon! Trying again…';
      case 'finished':
        return bn ? '🏁 শেষ! ফলাফল নিচে' : '🏁 Done! Results below';
    }
  };

  const padBg = (): string => {
    switch (phase) {
      case 'waiting':
        return '#b42318';
      case 'ready':
        return '#0a7d4a';
      case 'early':
        return '#b42318';
      case 'round-done':
        return '#0a3d2c';
      case 'finished':
        return '#0a3d2c';
      default:
        return '#d9a441';
    }
  };

  const avg = times.length > 0 ? reactionAverage(times) : 0;

  const shareResult = async () => {
    const text = reactionShareText(avg, stats?.bestMs ?? Math.min(...times), bn ? 'bn' : 'en');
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

  return (
    <PageShell titleBn="রিঅ্যাকশন টাইম" titleEn="Reaction Time" wide maxWidth={560}>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Games', to: '/games' },
          { label: bn ? 'রিঅ্যাকশন টাইম' : 'Reaction Time' },
        ]}
      />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'লাল দেখলে অপেক্ষা করুন, সবুজ হলেই চাপ দিন। ৫ রাউন্ডের গড়ই আপনার আসল স্কোর — আগে চাপলে রাউন্ড আবার হবে।'
          : 'Wait on red, tap the instant it turns green. Your score is the average of 5 rounds — tapping early restarts the round.'}
      </p>

      <p style={{ textAlign: 'center', fontWeight: 800, color: 'var(--heading)', margin: '0 0 12px' }}>
        {bn ? `রাউন্ড ${toBnDigits(round)}/${toBnDigits(REACTION_ROUNDS)}` : `Round ${round}/${REACTION_ROUNDS}`}
      </p>

      <button
        type="button"
        data-testid="reaction-pad"
        data-phase={phase}
        onClick={onPadClick}
        style={{
          display: 'block',
          width: '100%',
          maxWidth: 420,
          margin: '0 auto 12px',
          minHeight: 220,
          borderRadius: 16,
          border: 'none',
          background: padBg(),
          color: '#ffffff',
          fontSize: 22,
          fontWeight: 800,
          cursor: 'pointer',
          padding: 20,
          lineHeight: 1.4,
        }}
      >
        {padLabel()}
      </button>

      {times.length > 0 ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 12 }}>
          {times.map((t, i) => (
            <span
              key={i}
              style={{
                padding: '6px 12px',
                borderRadius: 999,
                background: 'var(--card)',
                border: '1px solid var(--line)',
                fontSize: 13,
                fontWeight: 700,
                color: 'var(--heading)',
              }}
            >
              {bn ? `${toBnDigits(i + 1)}: ${toBnDigits(t)} মি.সে.` : `${i + 1}: ${t} ms`}
            </span>
          ))}
        </div>
      ) : null}

      {phase === 'round-done' ? (
        <div style={{ textAlign: 'center', marginBottom: 12 }}>
          <button type="button" data-testid="reaction-next" onClick={() => nextRound(times)} className="ev-btn ev-btn-gold">
            {times.length >= REACTION_ROUNDS
              ? bn
                ? 'ফলাফল দেখুন'
                : 'See results'
              : bn
                ? 'পরের রাউন্ড →'
                : 'Next round →'}
          </button>
        </div>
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
            {bn ? toBnDigits(avg) : avg}
            <span style={{ fontSize: 20, color: 'var(--muted)' }}>{bn ? ' মি.সে.' : ' ms'}</span>
          </p>
          <p style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
            {bn ? 'গড় রিঅ্যাকশন টাইম' : 'Average reaction time'}
          </p>
          <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--muted)' }}>
            {bn
              ? `সেরা একক: ${toBnDigits(stats?.bestMs ?? 0)} মি.সে. · সেরা গড়: ${toBnDigits(stats?.bestAvgMs ?? 0)} মি.সে.`
              : `Best single: ${stats?.bestMs ?? 0} ms · Best average: ${stats?.bestAvgMs ?? 0} ms`}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            <button type="button" onClick={shareResult} className="ev-btn ev-btn-gold">
              {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? 'ফলাফল শেয়ার করুন' : 'Share result'}
            </button>
            <button type="button" onClick={startGame} className="ev-btn ev-btn-outline">
              {bn ? '↻ আবার খেলুন' : '↻ Play again'}
            </button>
            <Link to="/games" className="ev-btn ev-btn-outline" style={{ textDecoration: 'none' }}>
              {bn ? 'সব গেম →' : 'All games →'}
            </Link>
          </div>
        </div>
      ) : null}

      {phase !== 'finished' ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 12 }}>
          <Link to="/games" className="ev-btn ev-btn-outline" style={{ textDecoration: 'none' }}>
            {bn ? 'সব গেম →' : 'All games →'}
          </Link>
        </div>
      ) : null}

      {notice ? (
        <p role="alert" style={{ textAlign: 'center', margin: '0 0 12px', color: '#b42318', fontWeight: 600, fontSize: 14 }}>
          {notice}
        </p>
      ) : null}

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 8, color: 'var(--muted)' }}>
        {bn
          ? 'মানুষের গড় রিঅ্যাকশন টাইম প্রায় ২৫০ মিলিসেকেন্ড। আপনার সেরা ফলাফল ব্রাউজারেই থাকে, কোথাও পাঠানো হয় না।'
          : 'The average human reaction time is about 250 ms. Your best results stay in your browser and are never sent anywhere.'}
      </p>
    </PageShell>
  );
}
