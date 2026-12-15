// Eduvelto Sports — match scorecard view (2 Dec 2026).
//
// Route: /sports/match/:sport/:id — :sport is cricket|soccer,
// :id is the TheSportsDB event id. The page fetches the single
// event (lookupevent) client-side. What the free feed carries is
// teams, league, venue, time, status and the score — nothing more.
// No batting/bowling detail, no ball-by-ball: the page shows what
// the feed has and says plainly what it does not.

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from '../components/LangLink';
import { PageShell } from '../components/PageShell';
import { Breadcrumb } from '../components/Breadcrumb';
import { Card, Chip } from '../components/ui';
import { useLanguage } from '../i18n/LanguageContext';
import {
  fetchMatchDetail,
  formatMatchTime,
  sportLabel,
  statusLabel,
  type SportMatch,
} from '../lib/sports';

export default function SportsMatchPage() {
  const { lang } = useLanguage();
  const bn = lang === 'bn';
  const { sport, id } = useParams<{ sport: string; id: string }>();
  const sportOk = sport === 'cricket' || sport === 'soccer';
  const [match, setMatch] = useState<SportMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!sportOk || !id) {
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    setFailed(false);
    fetchMatchDetail(id)
      .then((m) => {
        if (!alive) return;
        setMatch(m);
        setLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setFailed(true);
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [sportOk, id]);

  const title = match ? `${match.homeTeam} vs ${match.awayTeam}` : 'Eduvelto Sports';

  return (
    <PageShell titleBn={title} titleEn={title} wide maxWidth={960}>
      <Breadcrumb
        items={[
          { label: 'Eduvelto Sports', to: '/sports' },
          { label: bn ? 'ম্যাচের স্কোর' : 'Match score' },
        ]}
      />

      {!sportOk || (!loading && !failed && !match) ? (
        <Card>
          <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7 }}>
            {bn ? 'এই ম্যাচটি খুঁজে পাওয়া যায়নি।' : 'This match was not found.'}
          </p>
          <Link to="/sports">{bn ? '← লাইভ স্কোরে ফিরুন' : '← Back to live scores'}</Link>
        </Card>
      ) : null}

      {loading ? (
        <Card>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 15 }}>
            {bn ? 'ম্যাচের তথ্য আসছে…' : 'Loading match…'}
          </p>
        </Card>
      ) : null}

      {failed ? (
        <Card>
          <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7 }}>
            {bn
              ? 'ম্যাচের তথ্য এখন পাওয়া যাচ্ছে না — ফিডে সমস্যা হয়েছে।'
              : 'Match details are unavailable right now — the feed failed.'}
          </p>
          <Link to="/sports">{bn ? '← লাইভ স্কোরে ফিরুন' : '← Back to live scores'}</Link>
        </Card>
      ) : null}

      {match ? (
        <Card>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 16 }}>
            <Chip tone="gold">{match.league}</Chip>
            <span style={{ color: 'var(--muted)', fontSize: 13 }}>
              {sportLabel(match.sport, bn ? 'bn' : 'en')}
            </span>
            <span style={{ marginLeft: 'auto', color: 'var(--muted)', fontSize: 13 }}>
              {statusLabel(match.status, bn ? 'bn' : 'en')}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <TeamBlock name={match.homeTeam} badge={match.homeBadge} align="left" />
            <div style={{ textAlign: 'center', minWidth: 90, flex: 1 }}>
              {match.homeScore !== null && match.awayScore !== null ? (
                <div style={{ fontWeight: 800, fontSize: 30, color: 'var(--heading)', whiteSpace: 'nowrap' }}>
                  {match.homeScore} - {match.awayScore}
                </div>
              ) : (
                <div style={{ fontWeight: 700, fontSize: 17, color: 'var(--heading)' }}>
                  {formatMatchTime(match.timestampUtc, bn ? 'bn' : 'en')}
                </div>
              )}
              <div style={{ color: 'var(--muted)', fontSize: 13, marginTop: 4 }}>
                {statusLabel(match.status, bn ? 'bn' : 'en')}
              </div>
            </div>
            <TeamBlock name={match.awayTeam} badge={match.awayBadge} align="right" />
          </div>
          <div style={{ marginTop: 16, color: 'var(--muted)', fontSize: 14, lineHeight: 1.8 }}>
            {match.venue ? (
              <p style={{ margin: 0 }}>
                {bn ? 'ভেন্যু: ' : 'Venue: '}
                {match.venue}
                {match.country ? ` · ${match.country}` : ''}
              </p>
            ) : null}
            <p style={{ margin: 0 }}>
              {bn ? 'শুরুর সময় (ঢাকা): ' : 'Start (Dhaka): '}
              {formatMatchTime(match.timestampUtc, bn ? 'bn' : 'en')}
            </p>
            {match.round ? (
              <p style={{ margin: 0 }}>
                {bn ? 'রাউন্ড: ' : 'Round: '}
                {match.round}
              </p>
            ) : null}
          </div>
        </Card>
      ) : null}

      <p style={{ fontSize: 13, lineHeight: 1.7, marginTop: 20, color: 'var(--muted)' }}>
        {bn
          ? 'এই পাতায় শুধু ম্যাচের স্কোর দেখায় — বল-বাই-বল ধারাভাষ্য ও বিস্তারিত স্কোরকার্ড ফ্রি ফিডে নেই।'
          : 'This page shows only the match score — ball-by-ball commentary and detailed scorecards are not in the free feed.'}
      </p>
      <p style={{ fontSize: 14, lineHeight: 1.7 }}>
        <Link to="/sports">{bn ? '← সব লাইভ স্কোর দেখুন' : '← See all live scores'}</Link>
      </p>
    </PageShell>
  );
}

function TeamBlock({ name, badge, align }: { name: string; badge: string | null; align: 'left' | 'right' }) {
  return (
    <div style={{ flex: 1, minWidth: 120, textAlign: align }}>
      {badge ? (
        <img
          src={badge}
          alt=""
          width={56}
          height={56}
          style={{ objectFit: 'contain' }}
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
      ) : null}
      <div style={{ fontWeight: 700, fontSize: 17, lineHeight: 1.4, marginTop: 6 }}>{name}</div>
    </div>
  );
}
