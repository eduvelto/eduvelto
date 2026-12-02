// "আমার জীবন: শূন্য থেকে শিখরে" — life simulator game page
// (2 Dec 2026, Eduvelto Games). Playable prototype: levels 1–20
// (birth → first job, age 0–19). Marriage (20+), children (30+),
// house and country come in later builds.
//
// No login, no Firestore — the life lives in localStorage
// (src/lib/lifeSim.ts). A downfall is never a game over: the
// level-14 shop fire wipes savings and adds ৳15,000 debt, and the
// player repays it through the comeback levels 15–20.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/PageShell';
import { Breadcrumb } from '../../components/Breadcrumb';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  applyChoice,
  applyDownfall,
  dailyEventForDate,
  dhakaDateString,
  lifeLevel,
  lifeShareText,
  loadLifeSave,
  newLife,
  offlineIncome,
  saveLifeSave,
  toBnDigits,
  DOWNFALL_LEVEL,
  LIFE_MAX_LEVEL,
  type DailyEvent,
  type LifeSave,
} from '../../lib/lifeSim';

type Phase = 'choice' | 'result' | 'end';

interface DailyState {
  event: DailyEvent;
  chosen: boolean;
  resultBn: string;
  resultEn: string;
}

const STAT_BARS: Array<{ key: 'health' | 'happiness' | 'knowledge' | 'relationships' | 'wisdom' | 'resilience'; labelBn: string; labelEn: string; icon: string }> = [
  { key: 'health', labelBn: 'স্বাস্থ্য', labelEn: 'Health', icon: '❤️' },
  { key: 'happiness', labelBn: 'সুখ', labelEn: 'Happiness', icon: '😊' },
  { key: 'knowledge', labelBn: 'জ্ঞান', labelEn: 'Knowledge', icon: '📚' },
  { key: 'relationships', labelBn: 'সম্পর্ক', labelEn: 'Relationships', icon: '👨‍👩‍👧' },
  { key: 'wisdom', labelBn: 'প্রজ্ঞা', labelEn: 'Wisdom', icon: '🦉' },
  { key: 'resilience', labelBn: 'সহনশীলতা', labelEn: 'Resilience', icon: '💪' },
];

const BTN: React.CSSProperties = {
  display: 'block',
  width: '100%',
  textAlign: 'left',
  padding: '12px 14px',
  borderRadius: 12,
  border: '1px solid var(--hatch-widget-border, #ddd)',
  background: 'var(--hatch-widget-surface, #fff)',
  color: 'inherit',
  fontSize: 15,
  lineHeight: 1.5,
  cursor: 'pointer',
};

export default function LifeSimGamePage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [save, setSave] = useState<LifeSave | null>(null);
  const [phase, setPhase] = useState<Phase>('choice');
  const [result, setResult] = useState<{ bn: string; en: string } | null>(null);
  const [daily, setDaily] = useState<DailyState | null>(null);
  const [offline, setOffline] = useState<{ hours: number; amount: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const [showDownfall, setShowDownfall] = useState(false);

  // Load the saved life client-side only (SSR has no window).
  useEffect(() => {
    const loaded = loadLifeSave();
    const now = Date.now();
    let next = loaded;
    // Safety: a save sitting at level 14 without the downfall
    // applied (e.g. an older save) gets it now.
    if (next.level === DOWNFALL_LEVEL && !next.downfallHit) {
      next = applyDownfall(next);
      setShowDownfall(true);
    }
    const off = offlineIncome(next, now);
    if (off.amount > 0) {
      next = { ...next, stats: { ...next.stats, money: next.stats.money + off.amount } };
      setOffline(off);
    }
    next = { ...next, lastVisitTime: now };
    saveLifeSave(next);
    setSave(next);
    const today = dhakaDateString();
    if (next.lastDailyDate !== today) {
      setDaily({ event: dailyEventForDate(today), chosen: false, resultBn: '', resultEn: '' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!save) {
    return (
      <PageShell titleBn="আমার জীবন" titleEn="My Life" wide maxWidth={720}>
        <p style={{ color: 'var(--muted)', fontSize: 15 }}>
          {bn ? 'জীবন লোড হচ্ছে…' : 'Loading your life…'}
        </p>
      </PageShell>
    );
  }

  // Narrowed once here — the handlers below close over `life`
  // (a const), so TypeScript keeps the non-null type.
  const life: LifeSave = save;
  const level = lifeLevel(life.level);
  const age = life.level - 1;
  const num = (n: number) => (bn ? toBnDigits(n) : String(n));

  function persist(next: LifeSave) {
    setSave(next);
    saveLifeSave({ ...next, lastVisitTime: Date.now() });
  }

  function choose(choiceIndex: number) {
    const out = applyChoice(life, life.level, choiceIndex);
    if (!out) return;
    persist(out.save);
    setResult({ bn: out.resultBn, en: out.resultEn });
    setPhase(life.level >= LIFE_MAX_LEVEL ? 'end' : 'result');
    if (life.level >= LIFE_MAX_LEVEL) {
      const finished = { ...out.save, livesCompleted: out.save.livesCompleted + 1 };
      persist(finished);
    }
  }

  function nextYear() {
    const nextLevel = Math.min(LIFE_MAX_LEVEL, life.level + 1);
    let next: LifeSave = { ...life, level: nextLevel, bestLevel: Math.max(life.bestLevel, nextLevel) };
    if (nextLevel === DOWNFALL_LEVEL && !next.downfallHit) {
      next = applyDownfall(next);
      setShowDownfall(true);
    } else {
      setShowDownfall(false);
    }
    persist(next);
    setResult(null);
    setPhase('choice');
  }

  function chooseDaily(choiceIndex: number) {
    if (!daily || daily.chosen) return;
    const choice = daily.event.choices[choiceIndex];
    if (!choice) return;
    const e = choice.effect;
    const s = { ...life.stats };
    s.money = Math.max(0, s.money + (e.money ?? 0));
    s.health = Math.max(0, Math.min(100, s.health + (e.health ?? 0)));
    s.happiness = Math.max(0, Math.min(100, s.happiness + (e.happiness ?? 0)));
    s.knowledge = Math.max(0, Math.min(100, s.knowledge + (e.knowledge ?? 0)));
    s.relationships = Math.max(0, Math.min(100, s.relationships + (e.relationships ?? 0)));
    s.wisdom = Math.max(0, Math.min(100, s.wisdom + (e.wisdom ?? 0)));
    s.resilience = Math.max(0, Math.min(100, s.resilience + (e.resilience ?? 0)));
    const debt = Math.max(0, life.debt + (e.debt ?? 0));
    persist({ ...life, stats: s, debt, lastDailyDate: dhakaDateString() });
    setDaily({ ...daily, chosen: true, resultBn: choice.resultBn, resultEn: choice.resultEn });
  }

  async function share() {
    const text = lifeShareText(life, bn ? 'bn' : 'en');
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
        window.setTimeout(() => setCopied(false), 2500);
      } catch {
        // Clipboard unavailable — nothing to do; the card is on screen.
      }
    }
  }

  function newLifeStart() {
    const fresh = newLife();
    fresh.livesCompleted = life.livesCompleted;
    fresh.bestLevel = life.bestLevel;
    persist(fresh);
    setResult(null);
    setPhase('choice');
    setShowDownfall(false);
    const today = dhakaDateString();
    if (fresh.lastDailyDate !== today) {
      setDaily({ event: dailyEventForDate(today), chosen: false, resultBn: '', resultEn: '' });
    }
  }

  return (
    <PageShell titleBn="আমার জীবন" titleEn="My Life" wide maxWidth={720}>
      <Breadcrumb items={[{ label: 'Eduvelto Games', to: '/games' }, { label: bn ? 'আমার জীবন' : 'My Life' }]} />

      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'শূন্য থেকে শিখরে — জন্ম থেকে প্রথম চাকরি পর্যন্ত আপনার জীবনের গল্প। প্রতিটি সিদ্ধান্ত আপনার ভবিষ্যৎ বদলে দেবে। বিপদ আসবে, কিন্তু হাল ছাড়া যাবে না।'
          : 'From zero to the top — the story of your life, from birth to your first job. Every decision changes your future. Hard times will come, but never give up.'}
      </p>

      {/* Offline income — money earned while away. */}
      {offline && (
        <div
          data-testid="life-offline"
          style={{ background: '#0a3d2c', color: '#fff', borderRadius: 12, padding: '14px 16px', marginBottom: 16 }}
        >
          <strong>{bn ? '👋 ফিরে এসেছেন!' : '👋 Welcome back!'}</strong>
          <p style={{ margin: '6px 0 10px', lineHeight: 1.6, fontSize: 14.5 }}>
            {bn
              ? `আপনি দূরে থাকতে ${num(offline.hours)} ঘণ্টায় ৳${num(offline.amount)} আয় হয়েছে।`
              : `While you were away, you earned ৳${offline.amount} in ${offline.hours} hours.`}
          </p>
          <button
            type="button"
            onClick={() => setOffline(null)}
            style={{ padding: '8px 16px', borderRadius: 999, border: 'none', background: '#d9a441', color: '#142b3b', fontWeight: 800, cursor: 'pointer' }}
          >
            {bn ? 'টাকা নিলাম ✓' : 'Collect ✓'}
          </button>
        </div>
      )}

      {/* Stats HUD. */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '8px 16px',
          background: 'var(--hatch-widget-surface, #fff)',
          border: '1px solid var(--hatch-widget-border, #e5e0d5)',
          borderRadius: 12,
          padding: '14px 16px',
          marginBottom: 16,
        }}
      >
        <div data-testid="life-stat-money" style={{ fontSize: 15 }}>
          💰 {bn ? 'টাকা' : 'Money'}: <strong>৳{num(life.stats.money)}</strong>
        </div>
        <div data-testid="life-stat-debt" style={{ fontSize: 15, color: life.debt > 0 ? '#b3261e' : 'inherit' }}>
          {life.debt > 0 ? `⚠️ ${bn ? 'ঋণ' : 'Debt'}: ` : `✅ ${bn ? 'ঋণ নেই' : 'Debt-free'}`}
          {life.debt > 0 && <strong>৳{num(life.debt)}</strong>}
        </div>
        {STAT_BARS.map((s) => (
          <div key={s.key} style={{ fontSize: 13.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
              <span>
                {s.icon} {bn ? s.labelBn : s.labelEn}
              </span>
              <strong>{num(life.stats[s.key])}</strong>
            </div>
            <div style={{ height: 8, borderRadius: 99, background: 'var(--hatch-widget-surface-muted, #eee)' }}>
              <div
                style={{
                  height: '100%',
                  width: `${life.stats[s.key]}%`,
                  borderRadius: 99,
                  background: life.stats[s.key] >= 70 ? '#0a3d2c' : life.stats[s.key] >= 40 ? '#d9a441' : '#b3261e',
                }}
              />
            </div>
          </div>
        ))}
        <div style={{ fontSize: 13.5, color: 'var(--muted)' }}>
          🎂 {bn ? 'বয়স' : 'Age'}: <strong>{num(age)}</strong> · {bn ? 'লেভেল' : 'Level'}: <strong>{num(life.level)}/{num(LIFE_MAX_LEVEL)}</strong>
        </div>
      </div>

      {/* Downfall banner — shown when the level-14 fire hits. */}
      {showDownfall && life.downfallHit && (
        <div
          data-testid="life-downfall"
          style={{ background: '#b3261e', color: '#fff', borderRadius: 12, padding: '14px 16px', marginBottom: 16, lineHeight: 1.6 }}
        >
          <strong>{bn ? '🔥 বিপদ! বাবার দোকানে আগুন!' : '🔥 Crisis! Fire at father\'s shop!'}</strong>
          <p style={{ margin: '6px 0 0', fontSize: 14.5 }}>
            {bn
              ? 'জমানো টাকা সব শেষ, ৳১৫,০০০ ঋণ নিতে হলো। কিন্তু এটা শেষ নয় — জীবন চলছে। ঋণ শোধ করে কামব্যাক করুন!'
              : 'All savings are gone, ৳15,000 debt taken on. But this is not the end — life goes on. Repay the debt and make your comeback!'}
          </p>
        </div>
      )}

      {/* Daily event — one per Dhaka day. */}
      {daily && (
        <div
          data-testid="life-daily"
          style={{ border: '2px dashed #d9a441', borderRadius: 12, padding: '14px 16px', marginBottom: 16 }}
        >
          <h3 style={{ margin: '0 0 6px', fontSize: 16 }}>📅 {bn ? 'আজকের ঘটনা' : "Today's event"}: {bn ? daily.event.titleBn : daily.event.titleEn}</h3>
          <p style={{ margin: '0 0 12px', lineHeight: 1.6, fontSize: 14.5 }}>{bn ? daily.event.storyBn : daily.event.storyEn}</p>
          {daily.chosen ? (
            <p style={{ margin: 0, lineHeight: 1.6, fontSize: 14.5, color: 'var(--muted)' }}>
              ✓ {bn ? daily.resultBn : daily.resultEn}
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 8 }}>
              {daily.event.choices.map((c, i) => (
                <button key={i} type="button" data-testid={`life-daily-choice-${i}`} onClick={() => chooseDaily(i)} style={BTN}>
                  {bn ? c.labelBn : c.labelEn}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* End card — prototype complete at level 20. */}
      {phase === 'end' ? (
        <div data-testid="life-end" style={{ borderRadius: 12, padding: '18px', background: '#0a3d2c', color: '#fff', lineHeight: 1.7 }}>
          <h2 style={{ margin: '0 0 8px', fontSize: 21 }}>🎉 {bn ? 'প্রথম পর্ব শেষ!' : 'First chapter complete!'}</h2>
          <p style={{ margin: '0 0 8px', fontSize: 15 }}>
            {bn
              ? `আপনি ${num(age)} বছর বয়সে পৌঁছেছেন — জন্ম থেকে প্রথম চাকরি পর্যন্ত।`
              : `You reached age ${age} — from birth to your first job.`}
          </p>
          {life.comebackDone && (
            <p style={{ margin: '0 0 8px', fontSize: 15 }}>
              💪 {bn ? 'বিপদ থেকে কামব্যাক! ঋণ শোধ করে ফিরে এসেছেন — এটাই আসল জয়।' : 'Comeback from crisis! You repaid the debt and bounced back — that is the real win.'}
            </p>
          )}
          {life.downfallHit && life.debt > 0 && (
            <p style={{ margin: '0 0 8px', fontSize: 15 }}>
              ⚠️ {bn ? `এখনো ৳${num(life.debt)} ঋণ বাকি — তবু আপনি হাল ছাড়েননি। নতুন জীবনে আবার চেষ্টা করুন!` : `৳${life.debt} debt still left — but you never gave up. Try again in a new life!`}
            </p>
          )}
          <p style={{ margin: '0 0 14px', fontSize: 14.5, opacity: 0.9 }}>
            {bn
              ? 'পরের পর্বে আসছে: বিয়ে (লেভেল ২০+), সন্তান, নিজের বাড়ি আর দেশের জন্য কিছু করা।'
              : 'Coming in the next chapter: marriage (level 20+), children, your own house, and doing something for the country.'}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              type="button"
              data-testid="life-share"
              onClick={share}
              style={{ padding: '10px 18px', borderRadius: 999, border: 'none', background: '#d9a441', color: '#142b3b', fontWeight: 800, cursor: 'pointer', fontSize: 14 }}
            >
              {copied ? (bn ? '✓ কপি হয়েছে' : '✓ Copied') : bn ? '📣 লাইফ স্ট্যাটাস শেয়ার করুন' : '📣 Share Life Status'}
            </button>
            <button
              type="button"
              data-testid="life-new"
              onClick={newLifeStart}
              style={{ padding: '10px 18px', borderRadius: 999, border: '1px solid #fff', background: 'transparent', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: 14 }}
            >
              {bn ? '🔄 নতুন জীবন শুরু করুন' : '🔄 Start a new life'}
            </button>
          </div>
        </div>
      ) : (
        level && (
          <div>
            <p style={{ margin: '0 0 4px', fontSize: 13, color: 'var(--muted)' }}>
              {bn ? level.stageBn : level.stageEn} · {bn ? `বয়স ${num(age)}` : `Age ${age}`}
            </p>
            <h2 style={{ margin: '0 0 8px', fontSize: 21, color: 'var(--heading)' }}>
              {bn ? level.titleBn : level.titleEn}
            </h2>
            <p style={{ margin: '0 0 16px', lineHeight: 1.7, fontSize: 15 }}>{bn ? level.storyBn : level.storyEn}</p>
            {phase === 'choice' ? (
              <div style={{ display: 'grid', gap: 8 }}>
                {level.choices.map((c, i) => (
                  <button key={i} type="button" data-testid={`life-choice-${i}`} onClick={() => choose(i)} style={BTN}>
                    {bn ? c.labelBn : c.labelEn}
                  </button>
                ))}
              </div>
            ) : (
              result && (
                <div>
                  <p style={{ margin: '0 0 14px', lineHeight: 1.7, fontSize: 15, background: 'var(--hatch-widget-surface-muted, #f4f1e9)', borderRadius: 12, padding: '12px 14px' }}>
                    ✓ {bn ? result.bn : result.en}
                  </p>
                  <button
                    type="button"
                    data-testid="life-next-year"
                    onClick={nextYear}
                    style={{ padding: '12px 24px', borderRadius: 999, border: 'none', background: '#0a3d2c', color: '#fff', fontWeight: 800, cursor: 'pointer', fontSize: 15 }}
                  >
                    {bn ? 'পরের বছর →' : 'Next year →'}
                  </button>
                </div>
              )
            )}
          </div>
        )
      )}

      {/* Recent life events. */}
      {life.log.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <h3 style={{ margin: '0 0 8px', fontSize: 16 }}>{bn ? '📖 জীবনের ডায়েরি' : '📖 Life diary'}</h3>
          <ul style={{ margin: 0, paddingLeft: 18, lineHeight: 1.7, fontSize: 14, color: 'var(--muted)' }}>
            {life.log.map((e, i) => (
              <li key={i}>
                {bn ? `লেভেল ${num(e.level)}` : `Level ${e.level}`} — {bn ? e.textBn : e.textEn}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'প্রোটোটাইপ: লেভেল ১–২০ (জন্ম থেকে প্রথম চাকরি)। আপনার অগ্রগতি এই ব্রাউজারেই সংরক্ষিত থাকে।'
          : 'Prototype: levels 1–20 (birth to first job). Your progress is saved in this browser.'}
      </p>

      <p style={{ marginTop: 12 }}>
        <Link to="/games" style={{ color: 'var(--amber, #d9a441)', fontWeight: 700 }}>
          ← {bn ? 'সব গেম' : 'All games'}
        </Link>
      </p>
    </PageShell>
  );
}
