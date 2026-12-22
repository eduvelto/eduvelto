// Eduvelto Sports — live cricket + football scores hub (2 Dec 2026).
//
// Cricbuzz/ESPNcricinfo-style match centre: live matches on top,
// scorecard on tap, fixtures + results tabs. Free tier only — the
// scores come from TheSportsDB's free feed (src/lib/sports.ts),
// polled client-side every 60s while the page is open. No login,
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
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import ThinGuideSection from '../components/ThinGuideSection';
import { HUB_GUIDES } from '../lib/thinLane5Guides';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, Chip } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import {
  dhakaDayString,
  fetchEventsDay,
  fetchLiveScores,
  formatDayHeading,
  formatMatchTime,
  formatUpdatedAgo,
  groupMatchesByDay,
  isFixture,
  isResult,
  isStale,
  parseEventMs,
  sportLabel,
  SPORTS_DAY_FETCH_GAP_MS,
  SPORTS_DAY_FETCH_RETRY_MS,
  SPORTS_DAY_FETCH_RETRY2_MS,
  SPORTS_FIXTURE_OFFSETS,
  SPORTS_RESULT_OFFSETS,
  statusLabel,
  SPORTS_POLL_MS,
  type SportKind,
  type SportMatch,
  type SportPayload,
} from '../lib/sports';

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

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

function MatchCard({ m, fetchedAt, now }: { m: SportMatch; fetchedAt: number; now: number }) {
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
        <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: 12 }}>
          {formatUpdatedAgo(fetchedAt, now, lang === 'bn' ? 'bn' : 'en')}
        </p>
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
  const [loadingMore, setLoadingMore] = useState(false);
  const [partialFailed, setPartialFailed] = useState(false);
  const [daysLoaded, setDaysLoaded] = useState(0);
  const [daysTotal, setDaysTotal] = useState(0);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const reqId = useRef(0);

  const load = useCallback(async (s: SportKind, t: SportsTab, force = false) => {
    const id = ++reqId.current;
    setLoading(true);
    setLoadingMore(false);
    setPartialFailed(false);
    setDaysLoaded(0);
    setDaysTotal(0);
    setFailed(false);
    try {
      if (t === 'live') {
        // Live tab unchanged: one call, polled every 60s.
        const next = await fetchLiveScores(s);
        if (reqId.current !== id) return;
        setPayload(next);
        setFailed(false);
        return;
      }
      // Fixtures (today + next 6 days) and results (today + past 7
      // days): one day at a time, in order, so the shared demo key
      // is never hit with a burst of parallel calls. The first day
      // renders immediately; the rest stream in below it. Day
      // fetches are spaced out (SPORTS_DAY_FETCH_GAP_MS); a failed
      // day is retried once after 3s, and failed days get one more
      // attempt in a second pass after a 10s pause — the feed fails
      // bursts with net::ERR_FAILED/CORS errors in the browser,
      // and the same day usually loads once the burst settles
      // (verified 2 Dec 2026).
      const offsets = t === 'fixtures' ? SPORTS_FIXTURE_OFFSETS : SPORTS_RESULT_OFFSETS;
      const filter = t === 'fixtures' ? isFixture : isResult;
      const from = dhakaDayStartMs(0);
      setDaysTotal(offsets.length);
      const seen = new Set<string>();
      let acc: SportMatch[] = [];
      let firstDayDone = false;
      let anyDayFailed = false;
      // Honest freshness: the oldest day actually fetched in this
      // load (cached days keep their original fetchedAt).
      let oldestFetchedAt = Number.POSITIVE_INFINITY;
      const appendDay = (day: SportPayload) => {
        oldestFetchedAt = Math.min(oldestFetchedAt, day.fetchedAt);
        for (const m of day.matches) {
          const keep =
            t === 'fixtures'
              ? filter(m) && parseEventMs(m.timestampUtc) >= from
              : filter(m);
          if (!keep) continue;
          const key = `${m.sport}-${m.id}`;
          if (seen.has(key)) continue;
          seen.add(key);
          acc.push(m);
        }
        acc = [...acc].sort(t === 'fixtures' ? sortByTimeAsc : sortByTimeDesc);
        setPayload({ matches: acc, fetchedAt: oldestFetchedAt });
      };
      const failedOffsets: number[] = [];
      for (let i = 0; i < offsets.length; i++) {
        const off = offsets[i];
        if (reqId.current !== id) return;
        if (i > 0) await sleep(SPORTS_DAY_FETCH_GAP_MS);
        if (reqId.current !== id) return;
        let day: SportPayload | null = null;
        for (let attempt = 0; attempt < 2 && day === null; attempt++) {
          try {
            day = await fetchEventsDay(s, dhakaDayString(off), force);
          } catch {
            if (reqId.current !== id) return;
            if (attempt === 0) await sleep(SPORTS_DAY_FETCH_RETRY_MS);
          }
        }
        if (reqId.current !== id) return;
        if (day === null) {
          if (!firstDayDone) {
            // First day failed and nothing loaded yet: hard failure.
            setFailed(true);
            setLoading(false);
            return;
          }
          // A later day failed twice: keep the days already loaded
          // and retry it in the second pass below instead of
          // silently dropping it.
          failedOffsets.push(off);
          setDaysLoaded((n) => n + 1);
          continue;
        }
        appendDay(day);
        setDaysLoaded((n) => n + 1);
        if (!firstDayDone) {
          firstDayDone = true;
          setLoading(false);
          setLoadingMore(true);
        }
      }
      if (reqId.current !== id) return;
      if (failedOffsets.length > 0) {
        // Second pass: one more attempt per failed day, after a
        // pause — by now the burst of badge-image requests from
        // the rendered cards has settled, and the same day usually
        // loads (verified 2 Dec 2026: sequential calls succeed
        // right after the browser's burst fails).
        await sleep(SPORTS_DAY_FETCH_RETRY2_MS);
        if (reqId.current !== id) return;
        const stillFailed: number[] = [];
        for (const off of failedOffsets) {
          if (reqId.current !== id) return;
          try {
            appendDay(await fetchEventsDay(s, dhakaDayString(off), force));
          } catch {
            stillFailed.push(off);
          }
          if (reqId.current !== id) return;
          await sleep(SPORTS_DAY_FETCH_GAP_MS);
        }
        anyDayFailed = stillFailed.length > 0;
      }
      if (reqId.current !== id) return;
      setPartialFailed(anyDayFailed);
      setLoadingMore(false);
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

      <p style={{ fontSize: 15, lineHeight: 1.8, margin: '0 0 16px' }}>
        {bn
          ? 'উপরে ক্রিকেট বা ফুটবল বেছে নিন, তারপর চলমান ম্যাচ, আসন্ন ম্যাচ বা ফলাফলের তালিকা দেখুন। স্কোর কতক্ষণ আগে হালনাগাদ হয়েছে তা তালিকার উপরে লেখা থাকে — তথ্য পুরোনো হলে সেটিও জানানো হয়, যাতে পুরোনো স্কোরকে লাইভ ভেবে ভুল না হয়। ম্যাচ চলাকালে পাতাটি নিজে থেকে হালনাগাদ হয়; তবু সন্দেহ হলে রিফ্রেশ বোতাম চাপুন। কোনো ম্যাচে চাপ দিলে সেই ম্যাচের বিস্তারিত পাতা খোলে। খেলার স্কোরের জন্য লগইন লাগে না, তবে পড়াশোনার পাতাগুলোতে ফিরতে উপরের মেনু ব্যবহার করুন।'
          : 'Choose cricket or football above, then view matches in progress, upcoming fixtures or results. How long ago the scores were updated is shown above the list — and stale data is labelled as stale, so an old score is never mistaken for a live one. The page refreshes itself while a match is on; if in doubt, press the refresh button. Tapping a match opens its detail page. No login is needed for scores; use the menu above to return to the study pages.'}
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
          onClick={() => void load(sport, tab, true)}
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

      {payload && payload.matches.length === 0 && !loading && !loadingMore ? (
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
          {tab === 'live' ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              <button type="button" className="ev-btn ev-btn-outline" onClick={() => setTab('fixtures')}>
                {bn ? 'আসন্ন ম্যাচ দেখুন' : 'See fixtures'}
              </button>
              <button type="button" className="ev-btn ev-btn-outline" onClick={() => setTab('results')}>
                {bn ? 'ফলাফল দেখুন' : 'See results'}
              </button>
            </div>
          ) : null}
        </Card>
      ) : null}

      {loadingMore ? (
        <p style={{ color: 'var(--muted)', fontSize: 13, margin: '0 0 12px' }}>
          {bn
            ? `আরও দিনের ম্যাচ আসছে… (${daysLoaded}/${daysTotal} দিন)`
            : `Loading more days… (${daysLoaded}/${daysTotal} days)`}
        </p>
      ) : null}

      {failed && payload ? (
        <p style={{ color: '#b45309', fontSize: 13, margin: '0 0 12px' }}>
          {bn
            ? 'নতুন তথ্য আসেনি — সর্বশেষ পাওয়া তথ্য দেখানো হচ্ছে।'
            : 'Refresh failed — showing the last data received.'}
        </p>
      ) : null}

      {partialFailed && payload ? (
        <p style={{ color: '#b45309', fontSize: 13, margin: '0 0 12px' }}>
          {bn
            ? 'কিছু দিনের তথ্য আসেনি — রিফ্রেশ করলে আবার চেষ্টা করা হবে।'
            : 'Some days failed to load — refresh to retry them.'}
        </p>
      ) : null}

      {payload && payload.matches.length > 0 ? (
        <div style={{ display: 'grid', gap: 16 }}>
          {groupMatchesByDay(payload.matches, tab === 'results' ? 'desc' : 'asc').map((g) => (
            <section key={g.day} aria-label={formatDayHeading(g.day, bn ? 'bn' : 'en', dhakaDayString(0))}>
              <h2 style={{ fontSize: 16, fontWeight: 800, color: 'var(--heading)', margin: '0 0 10px' }}>
                {formatDayHeading(g.day, bn ? 'bn' : 'en', dhakaDayString(0))}
              </h2>
              <div style={{ display: 'grid', gap: 12 }}>
                {g.matches.map((m) => (
                  <MatchCard key={`${m.sport}-${m.id}`} m={m} fetchedAt={payload.fetchedAt} now={now} />
                ))}
              </div>
            </section>
          ))}
        </div>
      ) : null}

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'স্কোর ফ্রি ফিড (TheSportsDB) থেকে আসে; লাইভ স্কোর ৩০–৬০ সেকেন্ডে আপডেট হয়। আসন্ন ম্যাচ আগামী ৭ দিনের, ফলাফল গত ৭ দিনের। ফ্রি ফিডে প্রতিদিন অল্প কিছু ম্যাচ আসে — সব লিগের সব ম্যাচ এখানে নাও থাকতে পারে। বল-বাই-বল ধারাভাষ্য ও বিস্তারিত স্কোরকার্ড এই ফিডে নেই।'
          : 'Scores come from a free feed (TheSportsDB); live scores update every 30–60 seconds. Fixtures cover the next 7 days; results cover the past 7 days. The free feed returns only a small sample of matches per day — not every league\u2019s every match may appear. Ball-by-ball commentary and detailed scorecards are not in this feed.'}
      </p>
    <ThinGuideSection guide={HUB_GUIDES['sports']} />
    </PageShell>
  );
}
