// Eduvelto — Admin: Traffic & Quota alerts (§8, 30 Nov 2026).
//
// Admin-visible surface showing today's usage vs the free-tier thresholds
// + which degradations are active. Mounted inside AdminAnalyticsPage
// (no new route — App.tsx is owned by the integration worker).
//
// HONESTY (same rule as the rest of the admin panel):
// - Numbers the app can measure itself (this browser's Firestore counters
//   from usage.ts, site-wide unique visitors from dailyStats) are shown
//   as numbers, labelled with their source.
// - Numbers the app CANNOT measure (real Firestore reads/writes, storage,
//   egress, total AI proxy requests, Cloudflare bandwidth) are shown as
//   "console check needed" with the exact console path — NEVER a guessed
//   number, NEVER a fake percentage.
// - The overall level is computed from app-measurable metrics only.
//   Degradation is driven by that level + the shared flag on
//   trafficStats/<today> (see trafficMonitor.ts).
//
// COST: 2 getDocs on mount (today's dailyStats via getTodayUniqueVisitors
// + today's trafficStats doc) and at most 1 setDoc/day (the flush). While
// degraded, there is NO auto-refresh — a manual Refresh button only — so
// this section never adds load during an incident.
//
// OUT-OF-BAND NOTIFICATION — PLAIN TRUTH: there is NO working channel.
// Business-initiated WhatsApp needs approved templates + a payment
// method (neither exists — inbound WhatsApp itself is broken, 29 Nov).
// There is no email/SMS sender in the codebase. So alerts live ONLY on
// this page until the owner enables Firebase budget alerts + Cloudflare
// notifications himself — the exact clicks are in
// docs/billing-alerts-owner-steps-2026-11-30.md. This file does NOT
// pretend otherwise.

import { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { requireDb } from './AdminShared';
import { CeoSectionHead } from './CeoShared';
import { formatBnNumber } from '../lib/admin';
import {
  evaluateTrafficSnapshot,
  flushTrafficStats,
  getTodayTrafficSnapshot,
  getCurrentDegradation,
  estimateConcurrentUsers,
  type DegradationMode,
  type MetricStatus,
  type TrafficDailySnapshot,
  type TrafficEvaluation,
} from '../lib/trafficMonitor';
import { getTodayUniqueVisitors } from '../lib/visitCounter';
import { getTodayUsage } from '../lib/usage';

const LEVEL_LABEL: Record<string, { bn: string; en: string }> = {
  ok: { bn: 'ঠিক আছে', en: 'OK' },
  warn: { bn: 'সতর্ক (৫০%)', en: 'Warning (50%)' },
  watch: { bn: 'নজরে (৭০%)', en: 'Watch (70%)' },
  critical: { bn: 'জরুরি (৮৫%) — সীমিত মোড', en: 'Critical (85%) — degraded' },
  emergency: { bn: 'জরুরি (৯৫%) — জরুরি মোড', en: 'Emergency (95%)' },
  unknown: { bn: 'জানা নেই — কনসোল দেখুন', en: 'Unknown — check console' },
};

const METRIC_LABEL: Record<string, { bn: string; en: string }> = {
  firestoreReads: { bn: 'Firestore পড়া / দিন', en: 'Firestore reads / day' },
  firestoreWrites: { bn: 'Firestore লেখা / দিন', en: 'Firestore writes / day' },
  firestoreDeletes: { bn: 'Firestore মোছা / দিন', en: 'Firestore deletes / day' },
  firestoreStorage: { bn: 'Firestore সংরক্ষণ', en: 'Firestore stored data' },
  firestoreEgress: { bn: 'Firestore এগ্রেস / মাস', en: 'Firestore egress / month' },
  aiProxyRequests: { bn: 'AI প্রক্সি অনুরোধ / দিন', en: 'AI proxy requests / day' },
  authMau: { bn: 'Auth মাসিক ব্যবহারকারী', en: 'Auth monthly users' },
  uniqueVisitors: { bn: 'অনন্য দর্শক (আজ)', en: 'Unique visitors (today)' },
  hostingTransfer: { bn: 'Cloudflare ব্যান্ডউইথ', en: 'Cloudflare bandwidth' },
};

function levelStyle(level: string): React.CSSProperties {
  const color =
    level === 'emergency' ? '#B00020'
    : level === 'critical' ? '#B45309'
    : level === 'watch' ? '#92400E'
    : level === 'warn' ? '#6D4C00'
    : '#12766E';
  return { fontWeight: 700, color };
}

function metricRow(m: MetricStatus, lang: string): React.ReactNode {
  const label = METRIC_LABEL[m.key] ?? { bn: m.key, en: m.key };
  const level = LEVEL_LABEL[m.level] ?? LEVEL_LABEL.unknown;
  const used =
    m.used === null
      ? '—'
      : lang === 'bn'
        ? formatBnNumber(m.used)
        : String(m.used);
  const quota =
    m.quota === null
      ? '—'
      : lang === 'bn'
        ? formatBnNumber(m.quota)
        : String(m.quota);
  const percent = m.percent === null ? '—' : `${m.percent.toFixed(1)}%`;
  const source =
    m.used === null
      ? lang === 'bn'
        ? 'কনসোলেই দেখতে হবে'
        : 'console check needed'
      : m.source === 'estimate'
        ? m.key === 'firestoreWrites'
          ? lang === 'bn'
            ? 'জানা সর্বনিম্ন (দর্শক = লেখা)'
            : 'known minimum (visitors = writes)'
          : lang === 'bn'
            ? 'জানা সর্বনিম্ন (এই ব্রাউজার)'
            : 'known minimum (this browser)'
        : m.key === 'uniqueVisitors'
        ? lang === 'bn'
          ? 'অ্যাপে মাপা (সাইটজুড়ে)'
          : 'app-measured (site-wide)'
        : lang === 'bn'
          ? 'অ্যাপে মাপা (এই ব্রাউজার)'
          : 'app-measured (this browser)';
  return (
    <tr key={m.key}>
      <td>{lang === 'bn' ? label.bn : label.en}</td>
      <td style={{ textAlign: 'right' }}>{used}</td>
      <td style={{ textAlign: 'right' }}>{quota}</td>
      <td style={{ textAlign: 'right' }}>{percent}</td>
      <td style={levelStyle(m.level)}>{lang === 'bn' ? level.bn : level.en}</td>
      <td style={{ fontSize: 13, color: 'var(--muted)' }}>
        {source}
        {m.used === null ? ` — ${m.consolePath}` : ''}
      </td>
    </tr>
  );
}

export default function TrafficAlertsSection() {
  const { lang, t } = useLanguage();
  const [evaluation, setEvaluation] = useState<TrafficEvaluation | null>(null);
  const [degradation, setDegradation] = useState<DegradationMode | null>(null);
  const [snapshot, setSnapshot] = useState<TrafficDailySnapshot | null>(null);
  const [visitors, setVisitors] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const db = requireDb();
      const [todayVisitors, snap, mode] = await Promise.all([
        getTodayUniqueVisitors(db),
        getTodayTrafficSnapshot(db),
        getCurrentDegradation(db),
      ]);
      const localUsage = getTodayUsage();
      setVisitors(todayVisitors);
      setSnapshot(snap);
      setDegradation(mode);
      setEvaluation(
        evaluateTrafficSnapshot({
          localUsage,
          uniqueVisitors: todayVisitors,
          concurrentUsersEst: estimateConcurrentUsers(todayVisitors),
        }),
      );
      setLastRefresh(new Date());
      setError('');
      // One aggregate write/day, from the admin browser only. Skipped
      // automatically at 'emergency' (see flushTrafficStats).
      void flushTrafficStats(db).catch(() => {
        // Best effort — a failed flush must never break the admin page.
      });
    } catch {
      setError(
        t({
          bn: 'ট্রাফিক তথ্য লোড করা যায়নি — পরে আবার চেষ্টা করুন।',
          en: 'Traffic data could not be loaded — please try again later.',
        }),
      );
    } finally {
      setRefreshing(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
    // No auto-refresh while degraded: the section must not add load
    // during an incident. Manual Refresh only (see the button below).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const degraded = degradation !== null && degradation.level !== 'ok' && degradation.level !== 'warn';
  const overall = evaluation?.overallLevel ?? 'unknown';
  const overallLabel = LEVEL_LABEL[overall] ?? LEVEL_LABEL.unknown;
  const concurrent = estimateConcurrentUsers(visitors);

  return (
    <div>
      <CeoSectionHead
        bn="ট্রাফিক ও কোটা সতর্কতা"
        en="Traffic & Quota Alerts"
        action={
          <button
            type="button"
            onClick={() => void load()}
            disabled={refreshing}
            style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid #CBD5E1', background: 'var(--surface, #fff)', cursor: refreshing ? 'wait' : 'pointer' }}
          >
            {refreshing
              ? t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })
              : t({ bn: 'রিফ্রেশ', en: 'Refresh' })}
          </button>
        }
      />
      <p className="ev-admin-note">
        {t({
          bn: 'ফ্রি কোটার ৫০% / ৭০% / ৮৫% / ৯৫%-এ সতর্কতা। ৮৫% থেকে অপ্রয়োজনীয় ডাটাবেস কাজ বন্ধ হয়, ক্যাশ বাড়ে, জরুরি নয় এমন কাজ জমা হয়; পড়াশোনা ও পরীক্ষার ফল কখনো হারায় না। নিচের “কনসোলেই দেখতে হবে” সংখ্যাগুলো অ্যাপ মাপতে পারে না — আসল সংখ্যা Firebase/Cloudflare কনসোলে।',
          en: 'Alerts at 50% / 70% / 85% / 95% of each free quota. From 85%, non-essential database work stops, caching increases and non-urgent work is queued; learning progress and exam results are never lost. Numbers marked “console check needed” cannot be measured by the app — the real numbers live in the Firebase/Cloudflare console.',
        })}
      </p>

      {error ? <p role="alert" style={{ color: '#B00020' }}>{error}</p> : null}

      {degradation !== null && degradation.level !== 'ok' ? (
        <div
          role="alert"
          style={{
            border: `1px solid ${degradation.level === 'emergency' ? '#B00020' : '#B45309'}`,
            background: degradation.level === 'emergency' ? '#FDECEA' : '#FFFBEB',
            borderRadius: 8,
            padding: '10px 12px',
            marginBottom: 12,
          }}
        >
          <strong style={levelStyle(degradation.level)}>
            {lang === 'bn' ? overallLabel.bn : overallLabel.en}
          </strong>
          <ul style={{ margin: '8px 0 0', paddingLeft: 20 }}>
            <li>
              {t({
                bn: 'অপ্রয়োজনীয় ডাটাবেস লেখা/পড়া বন্ধ আছে — দর্শক গণনা, ফিডব্যাক, রেফারেল জমা হচ্ছে (হারাচ্ছে না)।',
                en: 'Non-essential database writes/reads are paused — visitor counting, feedback and referrals are queued (not lost).',
              })}
            </li>
            <li>
              {t({
                bn: `ক্যাশের মেয়াদ ${degradation.cacheTtlMultiplier} গুণ বেড়েছে; ব্যাকগ্রাউন্ড কাজ ${degradation.disableBackgroundOps ? 'বন্ধ' : 'চলছে'}।`,
                en: `Cache lifetime is x${degradation.cacheTtlMultiplier}; background work is ${degradation.disableBackgroundOps ? 'off' : 'on'}.`,
              })}
            </li>
            <li>
              {degradation.aiDailyLimit === 0
                ? t({ bn: 'নতুন AI প্রশ্ন আপাতত বন্ধ আছে।', en: 'New AI questions are paused for now.' })
                : t({
                    bn: `AI: প্রতিজনে দিনে সর্বোচ্চ ${degradation.aiDailyLimit}টি প্রশ্ন।`,
                    en: `AI: at most ${degradation.aiDailyLimit} questions per user per day.`,
                  })}
            </li>
          </ul>
        </div>
      ) : null}

      <p className="ev-admin-note" style={{ marginTop: 0 }}>
        {t({
          bn: `সামগ্রিক অবস্থা: ${overallLabel.bn}। `,
          en: `Overall status: ${overallLabel.en}. `,
        })}
        {visitors !== null
          ? t({
              bn: `আজকের দর্শক ${lang === 'bn' ? formatBnNumber(visitors) : visitors} জন; একসাথে অনলাইনে (আনুমানিক) ${concurrent === null ? '—' : lang === 'bn' ? formatBnNumber(concurrent) : concurrent} জন।`,
              en: `Today's visitors: ${visitors}; concurrently online (estimate): ${concurrent ?? '—'}.`,
            })
          : t({ bn: 'আজকের দর্শক সংখ্যা লোড হয়নি।', en: "Today's visitor count did not load." })}
        {snapshot
          ? t({
              bn: ` আজকের সারাংশ ডক আছে (trafficStats/${snapshot.date})।`,
              en: ` Today's summary doc exists (trafficStats/${snapshot.date}).`,
            })
          : t({
              bn: ' আজকের সারাংশ ডক এখনো নেই — প্রথম অ্যাডমিন লোডে তৈরি হবে।',
              en: " Today's summary doc does not exist yet — it is created on the first admin load.",
            })}
        {lastRefresh
          ? t({
              bn: ` শেষ আপডেট: ${lastRefresh.toLocaleTimeString('bn-BD')}`,
              en: ` Last updated: ${lastRefresh.toLocaleTimeString('en-GB')}`,
            })
          : ''}
      </p>

      {degraded ? (
        <p className="ev-admin-note">
          {t({
            bn: 'সীমিত মোড চলছে — স্বয়ংক্রিয় রিফ্রেশ বন্ধ আছে; দরকার হলে উপরের রিফ্রেশ বোতাম চাপুন।',
            en: 'Degraded mode is active — auto-refresh is off; use the Refresh button above if needed.',
          })}
        </p>
      ) : null}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #E2E8F0' }}>
              <th style={{ padding: '6px 8px' }}>{t({ bn: 'মেট্রিক', en: 'Metric' })}</th>
              <th style={{ padding: '6px 8px', textAlign: 'right' }}>{t({ bn: 'ব্যবহার', en: 'Used' })}</th>
              <th style={{ padding: '6px 8px', textAlign: 'right' }}>{t({ bn: 'কোটা', en: 'Quota' })}</th>
              <th style={{ padding: '6px 8px', textAlign: 'right' }}>%</th>
              <th style={{ padding: '6px 8px' }}>{t({ bn: 'অবস্থা', en: 'Status' })}</th>
              <th style={{ padding: '6px 8px' }}>{t({ bn: 'উৎস', en: 'Source' })}</th>
            </tr>
          </thead>
          <tbody>
            {evaluation === null ? (
              <tr>
                <td colSpan={6} style={{ padding: 12, color: 'var(--muted)' }}>
                  {t({ bn: 'লোড হচ্ছে…', en: 'Loading…' })}
                </td>
              </tr>
            ) : (
              evaluation.metrics.map((m) => metricRow(m, lang))
            )}
          </tbody>
        </table>
      </div>

      {evaluation !== null && evaluation.activeAlerts.length > 0 ? (
        <div style={{ marginTop: 12 }}>
          <strong>{t({ bn: 'সক্রিয় সতর্কতা', en: 'Active alerts' })}</strong>
          <ul style={{ margin: '6px 0 0', paddingLeft: 20 }}>
            {evaluation.activeAlerts.map((a) => (
              <li key={a} style={levelStyle('warn')}>{a}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <p className="ev-admin-note">
        {t({
          bn: 'অ্যাপের বাইরে কোনো সতর্কবার্তা (WhatsApp/ইমেইল/SMS) এখনো চালু হয়নি — সেটা চালু করতে মালিকের কনসোলের কাজ লাগবে, দেখুন docs/billing-alerts-owner-steps-2026-11-30.md।',
          en: 'No out-of-band alert (WhatsApp/email/SMS) is wired yet — enabling one needs the owner’s console steps, see docs/billing-alerts-owner-steps-2026-11-30.md.',
        })}
      </p>
    </div>
  );
}
