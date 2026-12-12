// Homepage live-scores strip — real data from the same free
// TheSportsDB feed as /sports (src/lib/sports.ts), fetched once
// after mount and refreshed every 60s while visible. Honest
// states only: loading line, real matches with scores, or a
// plain "no live match / could not load" note linking to /sports.
// Nothing is invented; stale data is never shown as live.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { langUrl } from '../lib/langRouting';
import {
  fetchLiveScores,
  SPORTS_POLL_MS,
  type SportMatch,
} from '../lib/sports';

type State =
  | { kind: 'loading' }
  | { kind: 'ok'; matches: SportMatch[]; fetchedAt: number }
  | { kind: 'error' };

export default function HomeLiveScores() {
  const { lang, t } = useLanguage();
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const [cricket, soccer] = await Promise.allSettled([
          fetchLiveScores('cricket'),
          fetchLiveScores('soccer'),
        ]);
        if (!alive) return;
        const matches: SportMatch[] = [];
        let fetchedAt = 0;
        for (const r of [cricket, soccer]) {
          if (r.status === 'fulfilled') {
            matches.push(...r.value.matches);
            fetchedAt = Math.max(fetchedAt, r.value.fetchedAt);
          }
        }
        if (cricket.status === 'rejected' && soccer.status === 'rejected') {
          setState((prev) => (prev.kind === 'ok' ? prev : { kind: 'error' }));
        } else {
          setState({ kind: 'ok', matches: matches.slice(0, 4), fetchedAt });
        }
      } catch {
        if (alive) setState((prev) => (prev.kind === 'ok' ? prev : { kind: 'error' }));
      }
    };
    void load();
    const id = window.setInterval(() => {
      if (!document.hidden) void load();
    }, SPORTS_POLL_MS);
    return () => { alive = false; window.clearInterval(id); };
  }, []);

  const updated = state.kind === 'ok' && state.fetchedAt
    ? new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', {
        hour: 'numeric', minute: '2-digit',
      }).format(new Date(state.fetchedAt))
    : null;

  return (
    <section className="ev-card" aria-label={t({ bn: 'লাইভ স্কোর', en: 'Live scores' })} style={{ padding: 20, marginTop: 24 }}>
      <div className="ev-rd-head">
        <h2>🏏 {t({ bn: 'লাইভ স্কোর', en: 'Live Scores' })}</h2>
        <Link to={langUrl('/sports', lang)}>{t({ bn: 'সব স্কোর →', en: 'All scores →' })}</Link>
      </div>
      {state.kind === 'loading' && (
        <p>{t({ bn: 'স্কোর লোড হচ্ছে…', en: 'Loading scores…' })}</p>
      )}
      {state.kind === 'error' && (
        <p>
          {t({
            bn: 'এই মুহূর্তে স্কোর আনা যাচ্ছে না — স্পোর্টস পেজে আবার চেষ্টা করুন।',
            en: 'Scores could not be loaded right now — please try the sports page.',
          })}
        </p>
      )}
      {state.kind === 'ok' && state.matches.length === 0 && (
        <p>
          {t({
            bn: 'এখন কোনো লাইভ ম্যাচ চলছে না। আসন্ন ম্যাচ ও ফলাফল স্পোর্টস পেজে দেখুন।',
            en: 'No live match right now. See fixtures and results on the sports page.',
          })}
        </p>
      )}
      {state.kind === 'ok' && state.matches.length > 0 && (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 10 }}>
          {state.matches.map((m) => (
            <li key={`${m.sport}-${m.id}`} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <span>
                <strong>{m.homeTeam}</strong>
                {m.homeScore !== null ? ` ${m.homeScore}` : ''}
                {' — '}
                {m.awayScore !== null ? `${m.awayScore} ` : ''}
                <strong>{m.awayTeam}</strong>
                {m.league ? <span style={{ opacity: 0.75 }}> · {m.league}</span> : null}
              </span>
              <span style={{ fontWeight: 700, color: '#b91c1c' }}>{m.status}</span>
            </li>
          ))}
        </ul>
      )}
      {updated && (
        <p style={{ marginTop: 10, fontSize: 13, opacity: 0.8 }}>
          {t({ bn: 'সর্বশেষ আপডেট', en: 'Last updated' })}: {updated}
        </p>
      )}
    </section>
  );
}
