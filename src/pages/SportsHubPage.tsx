// Eduvelto Sports — live cricket + football scores hub (2 Dec 2026).
//
// Cricbuzz/ESPNcricinfo-style match centre: live matches on top,
// scorecard on tap, fixtures + results tabs. Free tier only — the
// scores come from TheSportsDB's free feed (src/lib/sports.ts),
// polled client-side every 45s while the page is open. No login,
// no Firestore, no paid API.
//
// Honesty rules for this page (owner-approved free-first, 2 Dec 2026):
// - Every live payload shows "updated X ago" — the reader always
//   sees how fresh the score is.
// - A failed refresh NEVER shows old scores as live: stale data
//   gets a stale banner, and a total failure says so plainly with
//   a retry button. No scores are ever invented or cached-as-live.
// - No ball-by-ball commentary, no lineups, no detailed scorecard
//   — the free feed does not carry them; the page says so in a
//   footnote instead of pretending otherwise.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, Chip } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import {
  dhakaDayString,
  fetchEventsDay,
  fetchLiveScores,
  formatMatchTime,
  formatUpdatedAgo,
  isFixture,
  isResult,
  isStale,
  parseEventMs,
  sportLabel,
  statusLabel,
  SPORTS_POLL_MS,
  type SportKind,
  type SportMatch,
  type SportPayload,
} from '../lib/sports';

type SportsTab = 'live' | 'fixtures' | 'results';

function dhakaDayStartMs(offsetDays: number): number {
  return new Date(`${dhakaDayString(offsetDays)}T00:00:00+06:00`).getTime();
}

function sortByTimeAsc(a: SportMatch, b: SportMatch): number {
  return parseEventMs(a.timestampUtc) - parseEventMs(b.timestampUtc);
}

function sortByTimeDesc(a: SportMatch, b: SportMatch): number {
  return sortByTimeAsc(b, a);
}

function MatchCard({ m }: { m: SportMatch }) {
  const { lang } = useLanguage();
  const score = m.homeScore !== null && m.awayScore !== null;
  return (
    <Card>
      <Link
        to={`/sports/match/${m.sport}/${m.id}`}
        style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
        aria-label={`${m.homeTeam} vs ${m.awayTeam}`}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 10 }}>
          <Chip tone="gold">{m.league}</Chip>
          {m.round ? <span style={{ color: 'var(--muted)', fontSize: 13 }}>{m.round}</span> : null}
          <span style={{ marginLeft: 'auto', color: 'var(--muted)', fontSize: 13 }}>
            {statusLabel(m.status, lang === 'bn' ? 'bn' : 'en')}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <TeamRow name={m.homeTeam} badge={m.homeBadge} />
            <TeamRow name={m.awayTeam} badge={m.awayBadge} />
          </div>
          <div style={{ textAlign: 'right', minWidth: 64 }}>
            {score ? (
              <div style={{ fontWeight: 800, fontSize: 20, color: 'var(--heading)', whiteSpace: 'nowrap' }}>
                {m.homeScore} - {m.awayScore}
              </div>
            ) : (
              <div style={{ fontSize: 13, color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                {formatMatchTime(m.timestampUtc, lang === 'bn' ? 'bn' : 'en')}
              </div>
            )}
          </div>
        </div>
        {m.venue ? (
          <p style={{ margin: '10px 0 0', color: 'var(--muted)', fontSize: 13 }}>
            {m.venue}
            {m.country ? ` · ${m.country}` : ''}
          </p>
        ) : null}
      </Link>
    </Card>
  );
}

function TeamRow({ name, badge }: { name: string; badge: string | null }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '3px 0', minWidth: 0 }}>
      {badge ? (
        <img
          src={badge}
          alt=""
          width={22}
          height={22}
          loading="lazy"
          style={{ objectFit: 'contain', flexShrink: 0 }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : null}
      <span style={{ fontWeight: 600, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {name}
      </span>
    </div>
  );
}

export default function SportsHubPage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const [sport, setSport] = useState<SportKind>('cricket');
  const [tab, setTab] = useState<SportsTab>('live');
  const [payload, setPayload] = useState<SportPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const reqId = useRef(0);

  const load = useCallback(async (s: SportKind, t: SportsTab) => {
    const id = ++reqId.current;
    setLoading(true);
    setFailed(false);
    try {
      let next: SportPayload;
      if (t === 'live') {
        next = await fetchLiveScores(s);
      } else if (t === 'fixtures') {
        // UTC yesterday + today + tomorrow: covers every match whose
        // Dhaka start time falls today or tomorrow.
        const days = await Promise.all([
          fetchEventsDay(s, dhakaDayString(-1)),
          fetchEventsDay(s, dhakaDayString(0)),
          fetchEventsDay(s, dhakaDayString(1)),
        ]);
        const from = dhakaDayStartMs(0);
        const list = days
          .flatMap((d) => d.matches)
          .filter((m) => isFixture(m) && parseEventMs(m.timestampUtc) >= from)
          .sort(sortByTimeAsc);
        next = { matches: list, fetchedAt: Date.now() };
      } else {
        const days = await Promise.all([
          fetchEventsDay(s, dhakaDayString(-2)),
          fetchEventsDay(s, dhakaDayString(-1)),
        ]);
        const list = days
          .flatMap((d) => d.matches)
          .filter(isResult)
          .sort(sortByTimeDesc);
        next = { matches: list, fetchedAt: Date.now() };
      }
      if (reqId.current !== id) return;
      setPayload(next);
      setFailed(false);
    } catch {
      if (reqId.current !== id) return;
      // Keep any previous payload (shown stale below) — never
      // replace live data with an error, and never fake a refresh.
      setFailed(true);
    } finally {
      if (reqId.current === id) setLoading(false);
    }
  }, []);

  // Initial load + tab/sport change.
  useEffect(() => {
    setPayload(null);
    void load(sport, tab);
  }, [sport, tab, load]);

  // Live tab polls while the page is open. Fixtures/results load
  // once per tab (they change slowly; the refresh button re-loads).
  useEffect(() => {
    if (tab !== 'live') return undefined;
    const timer = setInterval(() => void load(sport, tab), SPORTS_POLL_MS);
    return () => clearInterval(timer);
  }, [sport, tab, load]);

  // Tick the "updated X ago" label.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);

  const stale = payload !== null && isStale(payload.fetchedAt, now);
  const tabLabel: Record<SportsTab, { bn: string; en: string }> = {
    live: { bn: 'লাইভ', en: 'Live' },
    fixtures: { bn: 'আসন্ন ম্যাচ', en: 'Fixtures' },
    results: { bn: 'ফলাফল', en: 'Results' },
  };

  return (
    <PageShell titleBn="Eduvelto Sports" titleEn="Eduvelto Sports" wide maxWidth={960}>
      <Breadcrumb items={[{ label: 'Eduvelto Sports' }]} />
      <p style={{ color: 'var(--muted-ivory)', margin: '0 0 16px', fontSize: 15, lineHeight: 1.7 }}>
        {bn
          ? 'লাইভ ক্রিকেট ও ফুটবল স্কোর — চলমান ম্যাচ, আসন্ন ম্যাচ ও ফলাফল। লগইন ছাড়াই দেখা যায়।'
          : 'Live cricket and football scores — matches in progress, upcoming fixtures and results. No login needed.'}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }} role="tablist" aria-label={bn ? 'খেলা' : 'Sport'}>
        {(['cricket', 'soccer'] as SportKind[]).map((s) => (
          <button
            key={s}
            type="button"
            role="tab"
            aria-selected={sport === s}
            onClick={() => setSport(s)}
            style={{
              padding: '8px 16px',
              borderRadius: 999,
              border: '1px solid var(--line)',
              background: sport === s ? 'var(--forest)' : 'var(--card)',
              color: sport === s ? '#ffffff' : 'var(--heading)',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {sportLabel(s, bn ? 'bn' : 'en')}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }} role="tablist" aria-label={bn ? 'ম্যাচের তালিকা' : 'Match list'}>
        {(['live', 'fixtures', 'results'] as SportsTab[]).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            style={{
              padding: '8px 16px',
              borderRadius: 8,
              border: tab === t ? '2px solid var(--amber)' : '1px solid var(--line)',
              background: 'var(--card)',
              color: 'var(--heading)',
              fontWeight: tab === t ? 700 : 400,
              cursor: 'pointer',
            }}
          >
            {tab === 'live' ? `● ${tabLabel[t][bn ? 'bn' : 'en']}` : tabLabel[t][bn ? 'bn' : 'en']}
          </button>
        ))}
        <button
          type="button"
          onClick={() => void load(sport, tab)}
          disabled={loading}
          className="ev-btn ev-btn-outline"
          style={{ marginLeft: 'auto' }}
        >
          {bn ? '↻ রিফ্রেশ' : '↻ Refresh'}
        </button>
      </div>

      {payload ? (
        <p style={{ color: stale ? '#b45309' : 'var(--muted)', margin: '0 0 12px', fontSize: 13 }}>
          {stale
            ? bn
              ? `তথ্যটি পুরোনো — ${formatUpdatedAgo(payload.fetchedAt, now, 'bn')}, নতুন তথ্য আসছে না।`
              : `This data is stale — ${formatUpdatedAgo(payload.fetchedAt, now, 'en')}; new data is not arriving.`
            : formatUpdatedAgo(payload.fetchedAt, now, bn ? 'bn' : 'en')}
        </p>
      ) : null}

      {loading && !payload ? (
        <Card>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15 }}>
            {bn ? 'স্কোর আসছে…' : 'Loading scores…'}
          </p>
        </Card>
      ) : null}

      {failed && !payload ? (
        <Card>
          <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7 }}>
            {bn
              ? 'লাইভ স্কোর এখন পাওয়া যাচ্ছে না — ফিডে সমস্যা হয়েছে। পুরোনো স্কোর দেখানো হচ্ছে না।'
              : 'Live scores are unavailable right now — the feed failed. No old scores are shown.'}
          </p>
          <button
            type="button"
            onClick={() => void load(sport, tab)}
            className="ev-btn ev-btn-gold"
          >
            {bn ? 'আবার চেষ্টা করুন' : 'Try again'}
          </button>
        </Card>
      ) : null}

      {payload && payload.matches.length === 0 && !loading ? (
        <Card>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15, lineHeight: 1.7 }}>
            {tab === 'live'
              ? bn
                ? `এই মুহূর্তে কোনো লাইভ ${sportLabel(sport, 'bn')} ম্যাচ নেই।`
                : `No live ${sportLabel(sport, 'en').toLowerCase()} match right now.`
              : tab === 'fixtures'
                ? bn
                  ? 'আসন্ন ম্যাচের তথ্য পাওয়া যায়নি।'
                  : 'No upcoming fixtures found.'
                : bn
                  ? 'ফলাফল পাওয়া যায়নি।'
                  : 'No results found.'}
          </p>
        </Card>
      ) : null}

      {payload && payload.matches.length > 0 ? (
        <div style={{ display: 'grid', gap: 12 }}>
          {payload.matches.map((m) => (
            <MatchCard key={`${m.sport}-${m.id}`} m={m} />
          ))}
        </div>
      ) : null}

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'স্কোর ফ্রি ফিড (TheSportsDB) থেকে আসে; লাইভ স্কোর ৩০–৬০ সেকেন্ডে আপডেট হয়। বল-বাই-বল ধারাভাষ্য ও বিস্তারিত স্কোরকার্ড এই ফিডে নেই।'
          : 'Scores come from a free feed (TheSportsDB); live scores update every 30–60 seconds. Ball-by-ball commentary and detailed scorecards are not in this feed.'}
      </p>
    </PageShell>
  );
}
