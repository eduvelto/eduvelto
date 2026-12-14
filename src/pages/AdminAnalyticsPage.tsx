// Eduvelto — Admin: Analytics & Reports (mobile mockup screen 5).
//
// HONESTY: the mockup shows 48.2K new users, 320.6K exams, 76.3%
// success rate and a rising User Growth chart — ALL fake. There is no
// time-series tracking and no result data at all. This screen shows
// only real all-time totals (users, exams, books) and honest empty
// states for the growth chart and the top-sections list. Success Rate
// is omitted entirely — there is nothing to average.

import { useEffect, useState } from 'react';
import { getCeoCounts, getNewUsersCount, LAST_VERIFIED_INVENTORY, type CeoCounts } from '../lib/ceo';
import { formatBnNumber } from '../lib/admin';
import {
  dhakaDateKey,
  getTodayUniqueVisitors,
  getVisitorHistory,
  getYesterdayUniqueVisitors,
  yesterdayDateKey,
  type VisitorDay,
} from '../lib/visitCounter';
import { useLanguage } from '../i18n/LanguageContext';
import { EmptyAdminBox, requireDb } from '../components/AdminShared';
import { CeoEmpty, CeoSectionHead, CeoStatTile, CEO_ICON } from '../components/CeoShared';
import TrafficAlertsSection from '../components/TrafficAlertsSection';
import { evaluateLocalUsage } from '../lib/trafficMonitor';

type Period = '30d' | '3m' | '1y';

export default function AdminAnalyticsPage() {
  const { lang, t } = useLanguage();
  const [period, setPeriod] = useState<Period>('30d');
  const [counts, setCounts] = useState<CeoCounts | null>(null);
  const [error, setError] = useState('');
  // Free visitor counter (29 Nov 2026): unique browsers per Dhaka
  // day. Null = not loaded yet; a loaded day with no doc is 0.
  const [visits, setVisits] = useState<{ today: number; yesterday: number } | null>(null);
  // Real period data (14 Dec 2026): visitor history + new users.
  const [history, setHistory] = useState<VisitorDay[] | null>(null);
  const [newUsers, setNewUsers] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    // §8.3 degradation (30 Nov 2026): getCeoCounts() costs 4x count() —
    // the most expensive read on this page and non-essential for the
    // admin view. While this browser's usage is at 'critical' (85%) or
    // above, skip it entirely; the tiles show '—' with the quota note.
    // The visitor tiles below are 2 cheap getDocs and are NOT skipped.
    const degraded = evaluateLocalUsage().degradation.reduceNonEssentialDbOps;
    if (degraded) {
      setCounts(null);
    } else {
      void (async () => {
        try {
          const c = await getCeoCounts(requireDb());
          if (!cancelled) setCounts(c);
        } catch {
          if (!cancelled) setError(t({ bn: 'সংখ্যা লোড করা যায়নি — পরে আবার চেষ্টা করুন।', en: 'Counts could not be loaded — please try again later.' }));
        }
      })();
    }
    void (async () => {
      try {
        const db = requireDb();
        const [today, yesterday] = await Promise.all([
          getTodayUniqueVisitors(db),
          getYesterdayUniqueVisitors(db),
        ]);
        if (!cancelled) setVisits({ today: today ?? 0, yesterday: yesterday ?? 0 });
      } catch {
        // Visits stay null → the tiles show '—' (never a fake 0).
        if (!cancelled) setVisits(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const days = period === '30d' ? 30 : period === '3m' ? 90 : 365;
    void (async () => {
      try {
        const db = requireDb();
        const [h, n] = await Promise.all([getVisitorHistory(db, days), getNewUsersCount(db, days)]);
        if (!cancelled) { setHistory(h); setNewUsers(n); }
      } catch {
        if (!cancelled) { setHistory(null); setNewUsers(null); }
      }
    })();
    return () => { cancelled = true; };
  }, [period]);

  const periodLabel =
    period === '30d'
      ? t({ bn: '৩০ দিন', en: 'Last 30 Days' })
      : period === '3m'
        ? t({ bn: '৩ মাস', en: '3 Months' })
        : t({ bn: '১ বছর', en: '1 Year' });

  return (
    <div>
      <h1 className="ev-admin-page-title">{t({ bn: 'বিশ্লেষণ ও রিপোর্ট', en: 'Analytics & Reports' })}</h1>

      <TrafficAlertsSection />

      <div className="ev-ceo-tabs" role="tablist" aria-label={t({ bn: 'সময়কাল', en: 'Period' })}>
        {(['30d', '3m', '1y'] as Period[]).map((p) => (
          <button
            key={p}
            type="button"
            role="tab"
            aria-selected={period === p}
            className={`ev-ceo-tab${period === p ? ' ev-ceo-tab-active' : ''}`}
            onClick={() => setPeriod(p)}
          >
            {p === '30d' ? t({ bn: '৩০ দিন', en: 'Last 30 Days' }) : p === '3m' ? t({ bn: '৩ মাস', en: '3 Months' }) : t({ bn: '১ বছর', en: '1 Year' })}
          </button>
        ))}
      </div>
      <p className="ev-admin-note">
        {t({
          bn: `${periodLabel}: নিচের দর্শক-ধারা ও নতুন ব্যবহারকারী এই সময়ের আসল তথ্য (দর্শক গণনা ২৯ নভেম্বর ২০২৬ থেকে, তাই আগের সময়ের তথ্য নেই)। মোট সংখ্যাগুলো সব সময়ের। সাফল্যের হার দেখানো হয়নি, কারণ ফলাফলের তথ্য এখনো জমা হয়নি।`,
          en: `${periodLabel}: the visitor trend and new users below are real data for this period (visitor counting started 29 Nov 2026, so earlier days have no data). Totals are all-time. No success rate is shown, because no result data has been collected yet.`,
        })}
      </p>

      {error ? <p role="alert" style={{ color: '#B00020' }}>{error}</p> : null}
      <div className="ev-ceo-stats">
        <CeoStatTile
          icon={<svg {...CEO_ICON}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20v-1a6.5 6.5 0 0 1 13 0v1" /><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8" /><path d="M17.5 13.6a6.5 6.5 0 0 1 4 5.4v1" /></svg>}
          iconBg="#E3F2F0"
          value={counts?.users === null || counts?.users === undefined ? '—' : lang === 'bn' ? formatBnNumber(counts.users) : String(counts.users)}
          labelBn="মোট ব্যবহারকারী"
          labelEn="Total Users"
          subBn={counts?.users === null ? 'লোড হয়নি (কোটা)' : undefined}
          subEn={counts?.users === null ? 'Not loaded (quota)' : undefined}
        />
        <CeoStatTile
          icon={<svg {...CEO_ICON}><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4.5V3h6v1.5" /><path d="M9 11l2 2 4-4" /></svg>}
          iconBg="#F1EAFB"
          value={counts ? (lang === 'bn' ? formatBnNumber(counts.exams) : String(counts.exams)) : '—'}
          labelBn="মোট পরীক্ষা"
          labelEn="Total Exams"
          subBn={counts && !counts.examsLive ? LAST_VERIFIED_INVENTORY.checkedBn : undefined}
          subEn={counts && !counts.examsLive ? LAST_VERIFIED_INVENTORY.checkedEn : undefined}
        />
        <CeoStatTile
          icon={<svg {...CEO_ICON}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>}
          iconBg="#E7F6E7"
          value={counts ? (lang === 'bn' ? formatBnNumber(counts.books) : String(counts.books)) : '—'}
          labelBn="মোট বই"
          labelEn="Total Books"
          subBn={counts && !counts.booksLive ? LAST_VERIFIED_INVENTORY.checkedBn : undefined}
          subEn={counts && !counts.booksLive ? LAST_VERIFIED_INVENTORY.checkedEn : undefined}
        />
      </div>

      <CeoSectionHead bn="দর্শক" en="Visitors" />
      <p className="ev-admin-note">
        {t({
          bn: 'প্রতিদিনের অনন্য দর্শক (ঢাকা সময় অনুযায়ী) — একজন দর্শক একদিনে একবারই গোনা হয়, প্রথম ভিজিটে। ক্রলার/বট গোনা হয় না। গতকালের সংখ্যাটিই দৈনিক বার্তায় যায়।',
          en: 'Unique visitors per day (Dhaka time) — each visitor is counted once per day, on the first visit. Crawlers/bots are not counted. Yesterday’s count is the one the daily message reports.',
        })}
      </p>
      <div className="ev-ceo-stats">
        <CeoStatTile
          icon={<svg {...CEO_ICON}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></svg>}
          iconBg="#E3F2F0"
          value={visits === null ? '—' : lang === 'bn' ? formatBnNumber(visits.today) : String(visits.today)}
          labelBn="আজকের দর্শক"
          labelEn="Today's Visitors"
          subBn={dhakaDateKey()}
          subEn={dhakaDateKey()}
        />
        <CeoStatTile
          icon={<svg {...CEO_ICON}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" /></svg>}
          iconBg="#F1EAFB"
          value={visits === null ? '—' : lang === 'bn' ? formatBnNumber(visits.yesterday) : String(visits.yesterday)}
          labelBn="গতকালের দর্শক"
          labelEn="Yesterday's Visitors"
          subBn={yesterdayDateKey()}
          subEn={yesterdayDateKey()}
        />
      </div>

      <CeoSectionHead bn="দর্শক ধারা ও নতুন ব্যবহারকারী" en="Visitor Trend & New Users" />
      {history === null ? (
        <CeoEmpty
          bn="দর্শকের ইতিহাস লোড করা যায়নি।"
          en="Visitor history could not be loaded."
          nextBn="পরে আবার চেষ্টা করুন — ভুয়া সংখ্যা দেখানো হয় না।"
          nextEn="Try again later — no fake numbers are shown."
        />
      ) : history.length === 0 ? (
        <CeoEmpty
          bn="এই সময়ে দর্শকের তথ্য নেই।"
          en="No visitor data in this period."
          nextBn="দর্শক গণনা ২৯ নভেম্বর ২০২৬ থেকে শুরু।"
          nextEn="Visitor counting started 29 Nov 2026."
        />
      ) : (
        <div className="ev-ceo-card" style={{ padding: 16 }}>
          <p className="ev-admin-note" style={{ marginTop: 0 }}>
            {t({
              bn: `${periodLabel}: মোট দর্শক ${formatBnNumber(history.reduce((a, d) => a + d.visitors, 0))} জন (${formatBnNumber(history.length)} দিনের তথ্য), নতুন ব্যবহারকারী ${newUsers === null ? '—' : formatBnNumber(newUsers)} জন।`,
              en: `${periodLabel}: ${history.reduce((a, d) => a + d.visitors, 0)} visitors over ${history.length} recorded days, ${newUsers === null ? '—' : newUsers} new users.`,
            })}
          </p>
          {history.slice(-14).map((d) => {
            const max = Math.max(...history.map((x) => x.visitors), 1);
            return (
              <div key={d.date} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginBottom: 4 }}>
                <span style={{ width: 82, flexShrink: 0 }}>{d.date}</span>
                <span style={{ flex: 1, background: 'var(--surface-muted, #EEF2F0)', borderRadius: 4, height: 12 }}>
                  <span style={{ display: 'block', height: 12, borderRadius: 4, background: '#12766E', width: `${Math.max(2, (d.visitors / max) * 100)}%` }} />
                </span>
                <span style={{ width: 56, textAlign: 'right' }}>{lang === 'bn' ? formatBnNumber(d.visitors) : d.visitors}</span>
              </div>
            );
          })}
        </div>
      )}

      <CeoSectionHead bn="সেরা বিভাগ" en="Top Performing Sections" />
      <EmptyAdminBox
        bn="বিভাগভিত্তিক দেখা গোনা এখনো চালু হয়নি — প্রতিটি পেজ দেখায় Firestore-এ লিখলে ফ্রি কোটা দ্রুত শেষ হবে।"
        en="Section-view tracking is not enabled — writing to Firestore on every page view would burn the free quota."
        nextBn="চালু করতে Firestore rules বদল ও মালিকের অনুমতি লাগবে; ততদিন ভুয়া তালিকা দেখানো হয় না।"
        nextEn="Enabling it needs a Firestore rules change and owner approval; until then no fake ranking is shown."
      />
    </div>
  );
}
