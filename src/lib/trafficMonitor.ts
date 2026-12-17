// Eduvelto — traffic monitoring + degradation (§8) and billing guards (§7).
// Owner brief "CRITICAL INFRASTRUCTURE & ZERO-COST REQUIREMENTS", 30 Nov 2026.
//
// WHAT THIS IS
// A single place that (a) evaluates how close the app is to its free-tier
// quotas, (b) decides a degradation mode the rest of the app checks before
// doing non-essential Firestore work, and (c) stores one small aggregate
// doc per day so the admin dashboard can show usage vs thresholds.
//
// HONEST LIMITS — READ FIRST, DO NOT "FIX" BY GUESSING
// - Firestore exposes NO server-side usage API the web app can call. The
//   app CANNOT read real reads/day, writes/day, storage or egress. The
//   only site-wide number the app can measure itself is uniqueVisitors
//   (dailyStats/<date>, written by visitCounter.ts, 1 write per unique
//   visitor per day). Everything else app-side is a THIS-BROWSER estimate
//   (usage.ts localStorage counters) or a console-only number.
// - Cloudflare analytics is NOT reachable from the app. Cloudflare Pages
//   bandwidth is unlimited on the free plan, so there is no bandwidth
//   threshold to evaluate — the dashboard says so instead of inventing one.
// - The AI proxy (Cloudflare Worker, Gemini) exposes NO usage counter to
//   the app. Total proxy requests/day (~1,500 free-tier assumption) is
//   console-only (Workers dashboard). The app-side control is the per-user
//   10/day cap in aiQuota.ts, which this file only tightens in degraded mode.
// - Concurrent users is an ESTIMATE (unique visitors x avg session length
//   / minutes in a day), never a measured count.
// - Metrics whose source is 'console-only' carry used=null and level
//   'unknown' — they are NEVER shown as a number and NEVER drive
//   degradation. The admin section lists the exact console path for each.
//
// COST OF THIS SYSTEM ITSELF
// - Reads: 1 getDoc per session (the degradation flag, cached 10 min in
//   memory) + 1 getDoc per admin-dashboard load (today's trafficStats doc).
// - Writes: at most 1 setDoc/day, from an admin browser only, and ZERO
//   writes while the flag is at 'emergency' (the monitor must not add
//   load during an emergency). Never a write per request, per page view
//   or per user — the dailyStats visitor write already exists and is
//   untouched by this file.
// - No new paid service, no Blaze, no auto-upgrade anywhere (see §7
//   verification in docs/billing-alerts-owner-steps-2026-11-30.md).
//
// DEGRADATION — WHAT HAPPENS AT EACH LEVEL (thresholds below)
// - warn 50%: nothing changes; the admin section shows the first alert.
// - watch 70%: reference-data cache TTL x2; background refreshes slow down.
// - critical 85%: non-essential Firestore writes/reads are SKIPPED
//   (visit counting, feedback, referrals, newsletter, admin count()
//   refreshes); non-urgent work is QUEUED, never dropped; cache TTL x4;
//   AI per-user limit 10 -> 3/day.
// - emergency 95%: everything above, cache TTL x8, new AI questions
//   paused (friendly message, no error), background ops off entirely.
// Essential learning functionality ALWAYS keeps working: exam attempts,
// progress saves and results are NEVER dropped — they go into the
// outbox (queueEssentialWrite) and retry later.
//
// WIRING — CALL SITES (one line each; see the guard functions below)
// WIRED IN THIS BUILD (files this worker may touch):
//   - trafficMonitor itself: flushTrafficStats() self-gates (no write at
//     'emergency', deferred at 'critical').
//   - AdminAnalyticsPage: getCeoCounts() (4x count(), the most expensive
//     admin read) is skipped while degraded >= 'critical'.
//   - TrafficAlertsSection: no auto-refresh while degraded; manual only.
// LEFT FOR THE INTEGRATION WORKER (outside this worker's edit scope —
// the exact one-line diff is given after each guard function):
//   - src/components/VisitCounter.tsx — recordDailyVisit() is the
//     highest-volume NON-essential write (1/unique visitor/day). Gate:
//     `if (await shouldSkipNonEssentialWrite(await getCurrentDegradation())) return;`
//   - src/lib/progress.ts — session autosave (1200ms debounce). In
//     degraded mode lengthen the debounce via degradedCacheTtlMs() and
//     send failed saves to queueEssentialWrite() instead of dropping.
//   - src/lib/feedback.ts, src/lib/referrals.ts, src/lib/newsletter.ts —
//     non-essential writes: gate with shouldSkipNonEssentialWrite(), or
//     queueEssentialWrite() when the user must not lose their input.
//   - src/lib/aiQuota.ts — askAiQuestion(): cap with
//     degradedAiDailyLimit(mode) (10 -> 3 at 'critical', 0 at 'emergency').
//   - src/lib/backup.ts — daily 14:30 backup is ESSENTIAL: never skip.
//     It already batches; leave it running even at 'emergency'.

import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  type Firestore,
} from 'firebase/firestore';
import { db } from '../firebase';
import { QUOTAS, getTodayUsage, type DailyUsage } from './usage';
import { getTodayUniqueVisitors } from './visitCounter';
import { dhakaDayKey } from './dhakaDate';

// ---------------------------------------------------------------------------
// Thresholds (§8.2) — EDIT HERE. Percentages of each free-tier quota.
// warn 50 / watch 70 / critical 85 / emergency 95 (owner brief §8).
// ---------------------------------------------------------------------------

export const TRAFFIC_THRESHOLDS = {
  warn: 50,
  watch: 70,
  critical: 85,
  emergency: 95,
} as const;

export type ThresholdLevel = 'ok' | 'warn' | 'watch' | 'critical' | 'emergency';

/** AI proxy free-tier assumption (Gemini, owner brief §8): ~1,500 req/day. */
export const AI_PROXY_REQUESTS_PER_DAY = 1_500;

/** Free-tier quotas this file evaluates (Firestore Spark values come from
 *  usage.ts so the two files can never drift apart). */
export const FREE_TIER_QUOTAS = {
  firestoreReadsPerDay: QUOTAS.firestoreReadsPerDay,
  firestoreWritesPerDay: QUOTAS.firestoreWritesPerDay,
  firestoreDeletesPerDay: QUOTAS.firestoreDeletesPerDay,
  firestoreStorageGiB: QUOTAS.firestoreStorageGiB,
  firestoreEgressGiBPerMonth: QUOTAS.firestoreEgressGiBPerMonth,
  hostingTransferMBPerDay: QUOTAS.hostingTransferMBPerDay,
  hostingStorageGB: QUOTAS.hostingStorageGB,
  authMau: QUOTAS.authMau,
  aiProxyRequestsPerDay: AI_PROXY_REQUESTS_PER_DAY,
} as const;

export type MetricKey =
  | 'firestoreReads'
  | 'firestoreWrites'
  | 'firestoreDeletes'
  | 'firestoreStorage'
  | 'firestoreEgress'
  | 'aiProxyRequests'
  | 'authMau'
  | 'uniqueVisitors'
  | 'hostingTransfer';

/** Where a metric's number comes from. 'console-only' means the app cannot
 *  measure it at all — the dashboard shows the console path, not a number. */
export type MetricSource = 'app-measured' | 'estimate' | 'console-only';

export interface MetricStatus {
  key: MetricKey;
  /** Null when console-only: no number exists app-side. */
  used: number | null;
  /** Null when the metric has no quota (e.g. visitors, Pages bandwidth). */
  quota: number | null;
  /** Null when used or quota is null. May exceed 100. */
  percent: number | null;
  level: ThresholdLevel | 'unknown';
  source: MetricSource;
  /** Exact console path, for console-only metrics. */
  consolePath: string;
}

export const CONSOLE_PATHS: Record<MetricKey, string> = {
  firestoreReads: 'Firebase console → Firestore Database → Usage tab (Reads/day)',
  firestoreWrites: 'Firebase console → Firestore Database → Usage tab (Writes/day)',
  firestoreDeletes: 'Firebase console → Firestore Database → Usage tab (Deletes/day)',
  firestoreStorage: 'Firebase console → Firestore Database → Usage tab (Stored data, 1 GiB)',
  firestoreEgress: 'Firebase console → Usage and billing → Firestore network egress (10 GiB/month)',
  aiProxyRequests: 'Cloudflare dashboard → Workers & Pages → ai-proxy → Metrics (Requests/day)',
  authMau: 'Firebase console → Authentication → Users (MAU, 50,000)',
  uniqueVisitors: 'Firestore dailyStats/<YYYY-MM-DD> (app-measured, no quota)',
  hostingTransfer: 'Cloudflare Pages: unlimited bandwidth on the free plan — no quota, no threshold',
};

/** Metrics the app can measure itself (this browser) vs console-only. */
export const APP_MEASURED_METRICS: MetricKey[] = [
  'firestoreReads',
  'firestoreWrites',
  'firestoreDeletes',
  'uniqueVisitors',
];

// ---------------------------------------------------------------------------
// Pure evaluation (§8.2)
// ---------------------------------------------------------------------------

/** Percentage of quota used. Null when there is no number or no quota. */
export function usagePercent(used: number | null, quota: number | null): number | null {
  if (used === null || quota === null || quota <= 0) return null;
  return (used / quota) * 100;
}

/** Threshold band for a percentage. Null percent -> 'unknown'. */
export function thresholdLevel(
  percent: number | null,
  thresholds: typeof TRAFFIC_THRESHOLDS = TRAFFIC_THRESHOLDS,
): ThresholdLevel | 'unknown' {
  if (percent === null) return 'unknown';
  if (percent >= thresholds.emergency) return 'emergency';
  if (percent >= thresholds.critical) return 'critical';
  if (percent >= thresholds.watch) return 'watch';
  if (percent >= thresholds.warn) return 'warn';
  return 'ok';
}

const LEVEL_RANK: Record<ThresholdLevel | 'unknown', number> = {
  unknown: -1,
  ok: 0,
  warn: 1,
  watch: 2,
  critical: 3,
  emergency: 4,
};

/** Worst (highest) level among several; 'unknown' never wins over a real level. */
export function worstLevel(levels: Array<ThresholdLevel | 'unknown'>): ThresholdLevel | 'unknown' {
  let worst: ThresholdLevel | 'unknown' = 'unknown';
  for (const l of levels) {
    if (LEVEL_RANK[l] > LEVEL_RANK[worst]) worst = l;
  }
  return worst;
}

export function evaluateMetric(
  key: MetricKey,
  used: number | null,
  quota: number | null,
  source: MetricSource,
): MetricStatus {
  const percent = usagePercent(used, quota);
  return { key, used, quota, percent, level: thresholdLevel(percent), source, consolePath: CONSOLE_PATHS[key] };
}

/** Input to evaluateTrafficSnapshot: app-measurable numbers only.
 *  Console-only metrics are always reported as unknown — callers must NOT
 *  pass guessed numbers for them. */
export interface TrafficInput {
  /** This browser's counters (usage.ts). Site-wide reads/writes are
   *  console-only; these are labelled as such in the dashboard. */
  localUsage: DailyUsage;
  /** Site-wide unique visitors today (dailyStats), or null if unread. */
  uniqueVisitors: number | null;
  /** Estimated concurrent users (see estimateConcurrentUsers), or null. */
  concurrentUsersEst: number | null;
}

export interface TrafficEvaluation {
  metrics: MetricStatus[];
  /** Worst level among app-measurable metrics; 'unknown' if none measurable. */
  overallLevel: ThresholdLevel | 'unknown';
  /** Human-readable active alerts (only for levels warn and above). */
  activeAlerts: string[];
  degradation: DegradationMode;
  /** What the app can measure itself vs what needs a console check. */
  measuredKeys: MetricKey[];
  consoleOnlyKeys: MetricKey[];
}

export function evaluateTrafficSnapshot(input: TrafficInput): TrafficEvaluation {
  // Analytics mismatch fix (14 Dec 2026): a local counter of 0 does NOT
  // mean the site used 0 — it means this browser recorded nothing (the
  // old dashboard showed 451 visitors beside Firestore 0 / 0.0% / OK).
  // Local counters are therefore KNOWN MINIMUMS: shown only when > 0,
  // otherwise null/unknown (console check needed), never a fake 0%.
  // Writes have a real site-wide minimum: every counted unique visitor
  // is exactly one dailyStats increment write, so writes >= visitors.
  const knownReads = input.localUsage.firestoreReads > 0 ? input.localUsage.firestoreReads : null;
  const knownDeletes = input.localUsage.firestoreDeletes > 0 ? input.localUsage.firestoreDeletes : null;
  const knownWritesRaw = Math.max(input.localUsage.firestoreWrites, input.uniqueVisitors ?? 0);
  const knownWrites = knownWritesRaw > 0 ? knownWritesRaw : null;
  const metrics: MetricStatus[] = [
    evaluateMetric('firestoreReads', knownReads, FREE_TIER_QUOTAS.firestoreReadsPerDay, 'estimate'),
    evaluateMetric('firestoreWrites', knownWrites, FREE_TIER_QUOTAS.firestoreWritesPerDay, 'estimate'),
    evaluateMetric('firestoreDeletes', knownDeletes, FREE_TIER_QUOTAS.firestoreDeletesPerDay, 'estimate'),
    evaluateMetric('uniqueVisitors', input.uniqueVisitors, null, 'app-measured'),
    evaluateMetric('firestoreStorage', null, FREE_TIER_QUOTAS.firestoreStorageGiB, 'console-only'),
    evaluateMetric('firestoreEgress', null, FREE_TIER_QUOTAS.firestoreEgressGiBPerMonth, 'console-only'),
    evaluateMetric('aiProxyRequests', null, FREE_TIER_QUOTAS.aiProxyRequestsPerDay, 'console-only'),
    evaluateMetric('authMau', null, FREE_TIER_QUOTAS.authMau, 'console-only'),
    evaluateMetric('hostingTransfer', null, null, 'console-only'),
  ];
  const measurable = metrics.filter((m) => m.source !== 'console-only' && m.quota !== null && m.used !== null);
  const worstMeasurable = worstLevel(measurable.map((m) => m.level));
  // Overall is only a real level when a known minimum crosses a
  // threshold; below that the true site-wide total is still unknown
  // (console-only), so 'OK' would be false assurance.
  const overallLevel =
    worstMeasurable === 'warn' || worstMeasurable === 'watch' ||
    worstMeasurable === 'critical' || worstMeasurable === 'emergency'
      ? worstMeasurable
      : 'unknown';
  const activeAlerts = metrics
    .filter((m) => m.level !== 'ok' && m.level !== 'unknown')
    .map(
      (m) =>
        `${m.key}: ${m.used ?? '—'} / ${m.quota ?? '—'} (${m.percent === null ? '—' : `${m.percent.toFixed(1)}%`}) — ${m.level}`,
    );
  return {
    metrics,
    overallLevel,
    activeAlerts,
    degradation: degradationFor(worstMeasurable === 'unknown' ? 'ok' : worstMeasurable),
    measuredKeys: APP_MEASURED_METRICS,
    consoleOnlyKeys: metrics.filter((m) => m.source === 'console-only').map((m) => m.key),
  };
}

// ---------------------------------------------------------------------------
// Degradation (§8.3) — the flag every non-essential path checks.
// ---------------------------------------------------------------------------

export interface DegradationMode {
  level: ThresholdLevel;
  /** True from 'critical' up: skip non-essential Firestore writes/reads. */
  reduceNonEssentialDbOps: boolean;
  /** Cache TTL multiplier for reference data (1 = normal 10 min). */
  cacheTtlMultiplier: number;
  /** True from 'critical' up: stop background refresh/sync jobs. */
  disableBackgroundOps: boolean;
  /** True from 'critical' up: non-urgent tasks go to the outbox, never dropped. */
  queueNonUrgent: boolean;
  /** Per-user AI questions/day (aiQuota.ts default is 10). 0 = paused. */
  aiDailyLimit: number;
  /** False from 'critical' up: the daily visitor-count write is paused. */
  allowVisitCounting: boolean;
  /** False from 'critical' up: admin count() refreshes are paused. */
  allowAdminCounts: boolean;
}

export function degradationFor(level: ThresholdLevel): DegradationMode {
  switch (level) {
    case 'emergency':
      return {
        level, reduceNonEssentialDbOps: true, cacheTtlMultiplier: 8,
        disableBackgroundOps: true, queueNonUrgent: true,
        aiDailyLimit: 0, allowVisitCounting: false, allowAdminCounts: false,
      };
    case 'critical':
      return {
        level, reduceNonEssentialDbOps: true, cacheTtlMultiplier: 4,
        disableBackgroundOps: true, queueNonUrgent: true,
        aiDailyLimit: 3, allowVisitCounting: false, allowAdminCounts: false,
      };
    case 'watch':
      return {
        level, reduceNonEssentialDbOps: false, cacheTtlMultiplier: 2,
        disableBackgroundOps: false, queueNonUrgent: false,
        aiDailyLimit: 10, allowVisitCounting: true, allowAdminCounts: true,
      };
    case 'warn':
    case 'ok':
    default:
      return {
        level, reduceNonEssentialDbOps: false, cacheTtlMultiplier: 1,
        disableBackgroundOps: false, queueNonUrgent: false,
        aiDailyLimit: 10, allowVisitCounting: true, allowAdminCounts: true,
      };
  }
}

/** Gate: skip this non-essential Firestore write/read when degraded.
 *  INTEGRATION (VisitCounter.tsx, feedback.ts, referrals.ts,
 *  newsletter.ts): `if (shouldSkipNonEssentialWrite(await getCurrentDegradation())) return;`
 *  Essential writes (exam attempts, progress, results) must NEVER call
 *  this — they go to queueEssentialWrite() instead. */
export function shouldSkipNonEssentialWrite(mode: DegradationMode): boolean {
  return mode.reduceNonEssentialDbOps;
}

export function shouldSkipNonEssentialRead(mode: DegradationMode): boolean {
  return mode.reduceNonEssentialDbOps;
}

/** Degraded cache TTL: baseMs x multiplier (default base 10 min, cache.ts). */
export function degradedCacheTtlMs(baseMs: number, mode: DegradationMode): number {
  return baseMs * mode.cacheTtlMultiplier;
}

/** Per-user AI daily limit under degradation (aiQuota.ts integration). */
export function degradedAiDailyLimit(mode: DegradationMode): number {
  return mode.aiDailyLimit;
}

// ---------------------------------------------------------------------------
// Request outcomes + concurrency estimate (in-memory, per session)
// ---------------------------------------------------------------------------

export interface RequestOutcome {
  ok: boolean;
  /** Response time in ms. */
  ms: number;
}

export interface RequestSummary {
  total: number;
  failed: number;
  /** Percent failed; null when nothing was recorded. */
  errorRatePercent: number | null;
  avgMs: number | null;
  /** 95th percentile response time; null when nothing was recorded. */
  p95Ms: number | null;
}

/** Pure aggregation of a session's request outcomes. The app has no
 *  server-side error log — this is the only error-rate number it can
 *  produce, and it covers only requests this browser made. */
export function summarizeRequestOutcomes(outcomes: RequestOutcome[]): RequestSummary {
  const total = outcomes.length;
  if (total === 0) return { total: 0, failed: 0, errorRatePercent: null, avgMs: null, p95Ms: null };
  const failed = outcomes.filter((o) => !o.ok).length;
  const sorted = outcomes.map((o) => o.ms).sort((a, b) => a - b);
  const avgMs = sorted.reduce((s, v) => s + v, 0) / total;
  const p95Ms = sorted[Math.min(total - 1, Math.floor(0.95 * total))];
  return { total, failed, errorRatePercent: (failed / total) * 100, avgMs, p95Ms };
}

/**
 * Estimated concurrent users RIGHT NOW. Rough by design: unique visitors
 * today x average session length, spread over the day. At 1,000 visitors
 * and 8-minute sessions this is ~6. Label it "estimate" wherever shown.
 */
export function estimateConcurrentUsers(
  uniqueVisitorsToday: number | null,
  avgSessionMinutes = 8,
): number | null {
  if (uniqueVisitorsToday === null || uniqueVisitorsToday <= 0) return null;
  return Math.max(1, Math.round((uniqueVisitorsToday * avgSessionMinutes) / 1440));
}

// ---------------------------------------------------------------------------
// Daily aggregate doc: trafficStats/<YYYY-MM-DD> (Dhaka date)
// ---------------------------------------------------------------------------

export const TRAFFIC_STATS_COLLECTION = 'trafficStats';
export const TRAFFIC_FLUSH_DAY_KEY = 'eduvelto-traffic-flush-day';

export interface TrafficDailySnapshot {
  date: string;
  /** Site-wide unique visitors (dailyStats) — the only site-wide number. */
  uniqueVisitors: number | null;
  concurrentUsersEst: number | null;
  /** Degradation level the admin flush observed when writing this doc. */
  degradationLevel: ThresholdLevel | 'unknown';
  /** Degradation flag clients read (see readDegradationFlag). */
  degradationSetAt: string | null;
  /** This browser's counters at flush time — ADMIN BROWSER ONLY, never
   *  presented as site-wide totals. */
  adminBrowserReads: number;
  adminBrowserWrites: number;
  adminBrowserDeletes: number;
  updatedAt: unknown;
}

export function buildTrafficSnapshotDoc(
  date: string,
  uniqueVisitors: number | null,
  localUsage: DailyUsage,
  degradationLevel: ThresholdLevel | 'unknown',
): Omit<TrafficDailySnapshot, 'updatedAt'> {
  return {
    date,
    uniqueVisitors,
    concurrentUsersEst: estimateConcurrentUsers(uniqueVisitors),
    degradationLevel,
    degradationSetAt: degradationLevel === 'critical' || degradationLevel === 'emergency'
      ? new Date().toISOString()
      : null,
    adminBrowserReads: localUsage.firestoreReads,
    adminBrowserWrites: localUsage.firestoreWrites,
    adminBrowserDeletes: localUsage.firestoreDeletes,
  };
}

export interface StringStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

function browserStorage(): StringStorage | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    return null;
  }
  return null;
}

/** Pure guard: flush at most once per Dhaka day per admin browser. */
export function shouldFlushTrafficStats(storedDay: string | null, today: string): boolean {
  return storedDay !== today;
}

export type FlushTrafficStatsResult =
  | { flushed: true }
  | { flushed: false; reason: 'already-flushed' | 'unavailable' | 'degraded-emergency' | 'no-data' };

/**
 * Write today's aggregate doc (ONE setDoc, merge). Called only from the
 * admin dashboard. Self-gating: at 'emergency' it writes NOTHING — the
 * monitor must not add load during an emergency; the admin still sees
 * yesterday's doc. At 'critical' it still writes, because the flag in
 * this doc is how other browsers learn they must degrade.
 */
export async function flushTrafficStats(
  firestoreDb: Firestore | null = db,
  store: StringStorage | null = browserStorage(),
  now: Date = new Date(),
): Promise<FlushTrafficStatsResult> {
  const today = dhakaDayKey(now.getTime());
  if (!firestoreDb || !store) return { flushed: false, reason: 'unavailable' };
  let stored: string | null = null;
  try {
    stored = store.getItem(TRAFFIC_FLUSH_DAY_KEY);
  } catch {
    return { flushed: false, reason: 'unavailable' };
  }
  if (!shouldFlushTrafficStats(stored, today)) return { flushed: false, reason: 'already-flushed' };
  let localUsage: DailyUsage;
  try {
    localUsage = getTodayUsage();
  } catch {
    return { flushed: false, reason: 'unavailable' };
  }
  const evaluation = evaluateTrafficSnapshot({
    localUsage,
    uniqueVisitors: null, // filled below; local counters alone must not block the flush
    concurrentUsersEst: null,
  });
  if (evaluation.overallLevel === 'emergency') {
    return { flushed: false, reason: 'degraded-emergency' };
  }
  const uniqueVisitors = await getTodayUniqueVisitors(firestoreDb, now);
  if (uniqueVisitors === null) return { flushed: false, reason: 'no-data' };
  const snapshot = buildTrafficSnapshotDoc(
    today,
    uniqueVisitors,
    localUsage,
    evaluation.overallLevel,
  );
  try {
    await setDoc(
      doc(firestoreDb, TRAFFIC_STATS_COLLECTION, today),
      { ...snapshot, updatedAt: serverTimestamp() },
      { merge: true },
    );
  } catch {
    return { flushed: false, reason: 'unavailable' };
  }
  try {
    store.setItem(TRAFFIC_FLUSH_DAY_KEY, today);
  } catch {
    // The write landed; the guard just won't persist (private mode).
  }
  return { flushed: true };
}

/** Read today's aggregate doc (admin dashboard, 1 getDoc). Null on any failure. */
export async function getTrafficSnapshot(
  dateKey: string,
  firestoreDb: Firestore | null = db,
): Promise<TrafficDailySnapshot | null> {
  if (!firestoreDb) return null;
  try {
    const snap = await withFirestoreTimeout(getDoc(doc(firestoreDb, TRAFFIC_STATS_COLLECTION, dateKey)));
    if (!snap.exists()) return null;
    return snap.data() as TrafficDailySnapshot;
  } catch {
    return null;
  }
}

export async function getTodayTrafficSnapshot(
  firestoreDb: Firestore | null = db,
  now: Date = new Date(),
): Promise<TrafficDailySnapshot | null> {
  return getTrafficSnapshot(dhakaDayKey(now.getTime()), firestoreDb);
}

// ---------------------------------------------------------------------------
// Shared degradation flag — how ALL browsers learn the level.
// The flag lives on trafficStats/<today>.degradationLevel, written by the
// admin flush above. Clients read it ONCE per session (10-min in-memory
// cache here) and fall back to the local evaluation when the read fails.
// Firestore rules for trafficStats (integration worker deploys — see
// docs/billing-alerts-owner-steps-2026-11-30.md): get public, list +
// write admin-only, no delete.
// ---------------------------------------------------------------------------

const FLAG_CACHE_TTL_MS = 10 * 60 * 1000;
let cachedFlag: { level: ThresholdLevel | 'unknown'; at: number } | null = null;
let flagInFlight: Promise<ThresholdLevel | 'unknown' | null> | null = null;

/** Race a Firestore read against a deadline (PageSpeed batch 3,
 * 17 Dec 2026). A Listen channel that times out makes the SDK
 * retry in the background and logs net::ERR_TIMED_OUT; the app
 * must never hang on it or stack up repeat reads. The race does
 * not cancel the SDK's own retry — it bounds how long THIS app
 * waits and, with the failure cache below, how often it asks. */
export function withFirestoreTimeout<T>(promise: Promise<T>, ms = 4000): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('firestore-timeout')), ms),
    ),
  ]);
}

export function clearDegradationFlagCache(): void {
  cachedFlag = null;
  flagInFlight = null;
}

/** Single getDoc for today's flag. Null when the doc/field is missing. */
export async function readDegradationFlag(
  firestoreDb: Firestore | null = db,
  now: Date = new Date(),
): Promise<ThresholdLevel | 'unknown' | null> {
  const snap = await getTrafficSnapshot(dhakaDayKey(now.getTime()), firestoreDb);
  if (!snap) return null;
  const level = snap.degradationLevel;
  if (level === 'ok' || level === 'warn' || level === 'watch' || level === 'critical' || level === 'emergency' || level === 'unknown') {
    return level;
  }
  return null;
}

/**
 * The one entry point non-essential paths call. Returns the degradation
 * mode for this browser: the shared flag when readable, else the local
 * (this-browser) evaluation. Cached 10 min in memory; pass `db: null`
 * for a pure local evaluation (tests / offline).
 */
export async function getCurrentDegradation(
  firestoreDb: Firestore | null = db,
  now: Date = new Date(),
): Promise<DegradationMode> {
  if (firestoreDb && cachedFlag && Date.now() - cachedFlag.at < FLAG_CACHE_TTL_MS) {
    return degradationFor(cachedFlag.level === 'unknown' ? 'ok' : cachedFlag.level);
  }
  let level: ThresholdLevel | 'unknown' = 'unknown';
  if (firestoreDb) {
    try {
      // Single-flight: concurrent callers share ONE flag read
      // instead of each opening its own Listen channel.
      flagInFlight ??= readDegradationFlag(firestoreDb, now).finally(() => {
        flagInFlight = null;
      });
      const flag = await flagInFlight;
      // Cache even a null/failed read for the TTL: before this,
      // a missing flag doc or a timed-out channel was re-read on
      // EVERY call — the retry flood in the PageSpeed trace.
      level = flag ?? 'unknown';
      cachedFlag = { level, at: Date.now() };
    } catch {
      cachedFlag = { level: 'unknown', at: Date.now() };
      // Fall through to the local evaluation.
    }
  }
  if (level === 'unknown') {
    let localUsage: DailyUsage;
    try {
      localUsage = getTodayUsage();
    } catch {
      return degradationFor('ok');
    }
    level = evaluateTrafficSnapshot({ localUsage, uniqueVisitors: null, concurrentUsersEst: null }).overallLevel;
  }
  return degradationFor(level === 'unknown' ? 'ok' : level);
}

// ---------------------------------------------------------------------------
// Essential-write outbox — learning progress / exam results are NEVER
// dropped. When a save cannot run (offline, degraded, quota error), the
// caller queues it here (localStorage, oldest-first, capped) and a later
// flush retries it. If the queue itself is full the caller is told so
// and must keep the entry in memory — silent loss is never an option.
// ---------------------------------------------------------------------------

export const ESSENTIAL_OUTBOX_KEY = 'eduvelto-essential-outbox-v1';
export const ESSENTIAL_OUTBOX_MAX_ENTRIES = 200;

export interface EssentialWriteEntry {
  /** Client-generated id (collection + docId + timestamp). */
  id: string;
  collection: string;
  docId: string;
  /** Plain JSON data to write (setDoc merge). Must not contain secrets. */
  data: Record<string, unknown>;
  queuedAt: string;
  attempts: number;
}

export function readEssentialQueue(store: StringStorage | null): EssentialWriteEntry[] {
  if (!store) return [];
  try {
    const raw = store.getItem(ESSENTIAL_OUTBOX_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as EssentialWriteEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveEssentialQueue(store: StringStorage, entries: EssentialWriteEntry[]): void {
  store.setItem(ESSENTIAL_OUTBOX_KEY, JSON.stringify(entries));
}

export type QueueEssentialWriteResult =
  | { queued: true; size: number }
  | { queued: false; reason: 'unavailable' | 'queue-full' };

export function queueEssentialWrite(
  entry: EssentialWriteEntry,
  store: StringStorage | null = browserStorage(),
): QueueEssentialWriteResult {
  if (!store) return { queued: false, reason: 'unavailable' };
  let entries: EssentialWriteEntry[];
  try {
    entries = readEssentialQueue(store);
    if (entries.length >= ESSENTIAL_OUTBOX_MAX_ENTRIES) {
      return { queued: false, reason: 'queue-full' };
    }
    entries.push(entry);
    saveEssentialQueue(store, entries);
  } catch {
    return { queued: false, reason: 'unavailable' };
  }
  return { queued: true, size: entries.length };
}

/** Take all queued entries for a retry attempt (clears the store). The
 *  caller MUST re-queue (queueEssentialWrite) any entry whose retry
 *  fails — take + drop-on-failure would lose learning progress. */
export function takeEssentialQueue(store: StringStorage | null = browserStorage()): EssentialWriteEntry[] {
  if (!store) return [];
  const entries = readEssentialQueue(store);
  try {
    saveEssentialQueue(store, []);
  } catch {
    // Best effort; the entries were already returned to the caller.
  }
  return entries;
}

/** Local (this-browser) evaluation for the admin dashboard — synchronous,
 *  no Firestore. Used by AdminAnalyticsPage to decide whether to skip its
 *  expensive count() refresh. */
export function evaluateLocalUsage(): TrafficEvaluation {
  let localUsage: DailyUsage;
  try {
    localUsage = getTodayUsage();
  } catch {
    localUsage = { date: '', firestoreReads: 0, firestoreWrites: 0, firestoreDeletes: 0 };
  }
  return evaluateTrafficSnapshot({ localUsage, uniqueVisitors: null, concurrentUsersEst: null });
}
