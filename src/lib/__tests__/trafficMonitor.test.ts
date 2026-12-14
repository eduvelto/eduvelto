// Eduvelto — traffic monitoring + degradation tests (§8, 30 Nov 2026).
// Pure functions only: no Firestore, no localStorage, no network.
import { describe, expect, it } from 'vitest';
import {
  buildTrafficSnapshotDoc,
  degradedAiDailyLimit,
  degradedCacheTtlMs,
  degradationFor,
  estimateConcurrentUsers,
  evaluateMetric,
  evaluateTrafficSnapshot,
  queueEssentialWrite,
  readEssentialQueue,
  shouldFlushTrafficStats,
  shouldSkipNonEssentialRead,
  shouldSkipNonEssentialWrite,
  summarizeRequestOutcomes,
  takeEssentialQueue,
  thresholdLevel,
  usagePercent,
  worstLevel,
  ESSENTIAL_OUTBOX_MAX_ENTRIES,
  type EssentialWriteEntry,
  type StringStorage,
} from '../trafficMonitor';

function makeStore(): StringStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
}

function makeEntry(id: string): EssentialWriteEntry {
  return {
    id,
    collection: 'progress',
    docId: 'user-1',
    data: { score: 8 },
    queuedAt: '2026-11-30T00:00:00.000Z',
    attempts: 0,
  };
}

describe('usagePercent', () => {
  it('computes percent and returns null without a number or quota', () => {
    expect(usagePercent(25_000, 50_000)).toBe(50);
    expect(usagePercent(60_000, 50_000)).toBe(120);
    expect(usagePercent(null, 50_000)).toBeNull();
    expect(usagePercent(1, null)).toBeNull();
    expect(usagePercent(1, 0)).toBeNull();
  });
});

describe('thresholdLevel boundaries (50 / 70 / 85 / 95)', () => {
  it('bands each boundary exactly', () => {
    expect(thresholdLevel(0)).toBe('ok');
    expect(thresholdLevel(49.9)).toBe('ok');
    expect(thresholdLevel(50)).toBe('warn');
    expect(thresholdLevel(69.9)).toBe('warn');
    expect(thresholdLevel(70)).toBe('watch');
    expect(thresholdLevel(84.9)).toBe('watch');
    expect(thresholdLevel(85)).toBe('critical');
    expect(thresholdLevel(94.9)).toBe('critical');
    expect(thresholdLevel(95)).toBe('emergency');
    expect(thresholdLevel(140)).toBe('emergency');
    expect(thresholdLevel(null)).toBe('unknown');
  });
});

describe('worstLevel', () => {
  it('picks the highest level and ignores unknown when a real level exists', () => {
    expect(worstLevel(['ok', 'warn', 'critical'])).toBe('critical');
    expect(worstLevel(['unknown', 'warn'])).toBe('warn');
    expect(worstLevel(['unknown', 'unknown'])).toBe('unknown');
    expect(worstLevel([])).toBe('unknown');
    expect(worstLevel(['emergency', 'critical'])).toBe('emergency');
  });
});

describe('evaluateMetric', () => {
  it('marks console-only metrics unknown and never invents a number', () => {
    const m = evaluateMetric('aiProxyRequests', null, 1500, 'console-only');
    expect(m.used).toBeNull();
    expect(m.percent).toBeNull();
    expect(m.level).toBe('unknown');
    expect(m.consolePath).toContain('Cloudflare');
  });

  it('evaluates an app-measured metric against its quota', () => {
    const m = evaluateMetric('firestoreReads', 43_000, 50_000, 'app-measured');
    expect(m.percent).toBeCloseTo(86);
    expect(m.level).toBe('critical');
  });
});

describe('evaluateTrafficSnapshot', () => {
  it('overall level is the worst app-measurable level; console-only stays unknown', () => {
    const ev = evaluateTrafficSnapshot({
      localUsage: { date: '2026-11-30', firestoreReads: 36_000, firestoreWrites: 1_000, firestoreDeletes: 0 },
      uniqueVisitors: 120,
      concurrentUsersEst: 1,
    });
    expect(ev.overallLevel).toBe('watch'); // known-minimum reads at 72%
    expect(ev.metrics.find((m) => m.key === 'aiProxyRequests')?.level).toBe('unknown');
    expect(ev.metrics.find((m) => m.key === 'firestoreStorage')?.level).toBe('unknown');
    expect(ev.metrics.find((m) => m.key === 'uniqueVisitors')?.used).toBe(120);
    expect(ev.activeAlerts.length).toBe(1);
    expect(ev.activeAlerts[0]).toContain('firestoreReads');
    expect(ev.consoleOnlyKeys).toContain('aiProxyRequests');
    expect(ev.measuredKeys).toContain('firestoreReads');
  });

  it('is unknown (never fake 0% OK) when local counters recorded nothing', () => {
    const ev = evaluateTrafficSnapshot({
      localUsage: { date: '2026-11-30', firestoreReads: 0, firestoreWrites: 0, firestoreDeletes: 0 },
      uniqueVisitors: null,
      concurrentUsersEst: null,
    });
    expect(ev.overallLevel).toBe('unknown');
    expect(ev.metrics.find((m) => m.key === 'firestoreReads')?.used).toBeNull();
    expect(ev.metrics.find((m) => m.key === 'firestoreReads')?.percent).toBeNull();
    expect(ev.activeAlerts).toEqual([]);
    expect(ev.degradation.level).toBe('ok');
  });

  it('writes known minimum equals counted visitors (451 visitors != 0 writes)', () => {
    const ev = evaluateTrafficSnapshot({
      localUsage: { date: '2026-12-14', firestoreReads: 0, firestoreWrites: 0, firestoreDeletes: 0 },
      uniqueVisitors: 451,
      concurrentUsersEst: 3,
    });
    const writes = ev.metrics.find((m) => m.key === 'firestoreWrites');
    expect(writes?.used).toBe(451);
    expect(writes?.percent).toBeCloseTo(2.255);
    expect(ev.metrics.find((m) => m.key === 'firestoreReads')?.used).toBeNull();
    expect(ev.overallLevel).toBe('unknown'); // true total still console-only
  });
});

describe('degradationFor', () => {
  it('ok/warn change nothing', () => {
    for (const level of ['ok', 'warn'] as const) {
      const d = degradationFor(level);
      expect(d.reduceNonEssentialDbOps).toBe(false);
      expect(d.cacheTtlMultiplier).toBe(1);
      expect(d.disableBackgroundOps).toBe(false);
      expect(d.queueNonUrgent).toBe(false);
      expect(d.aiDailyLimit).toBe(10);
      expect(d.allowVisitCounting).toBe(true);
      expect(d.allowAdminCounts).toBe(true);
    }
  });

  it('watch only increases caching', () => {
    const d = degradationFor('watch');
    expect(d.cacheTtlMultiplier).toBe(2);
    expect(d.reduceNonEssentialDbOps).toBe(false);
    expect(d.aiDailyLimit).toBe(10);
  });

  it('critical skips non-essential ops, queues, tightens AI to 3/day', () => {
    const d = degradationFor('critical');
    expect(d.reduceNonEssentialDbOps).toBe(true);
    expect(d.cacheTtlMultiplier).toBe(4);
    expect(d.disableBackgroundOps).toBe(true);
    expect(d.queueNonUrgent).toBe(true);
    expect(d.aiDailyLimit).toBe(3);
    expect(d.allowVisitCounting).toBe(false);
    expect(d.allowAdminCounts).toBe(false);
  });

  it('emergency pauses AI and multiplies cache x8', () => {
    const d = degradationFor('emergency');
    expect(d.cacheTtlMultiplier).toBe(8);
    expect(d.aiDailyLimit).toBe(0);
    expect(d.reduceNonEssentialDbOps).toBe(true);
    expect(d.allowVisitCounting).toBe(false);
  });
});

describe('degradation gates', () => {
  it('skip gates follow reduceNonEssentialDbOps; TTL scales with the mode', () => {
    expect(shouldSkipNonEssentialWrite(degradationFor('watch'))).toBe(false);
    expect(shouldSkipNonEssentialWrite(degradationFor('critical'))).toBe(true);
    expect(shouldSkipNonEssentialRead(degradationFor('emergency'))).toBe(true);
    expect(shouldSkipNonEssentialRead(degradationFor('ok'))).toBe(false);
    expect(degradedCacheTtlMs(600_000, degradationFor('ok'))).toBe(600_000);
    expect(degradedCacheTtlMs(600_000, degradationFor('watch'))).toBe(1_200_000);
    expect(degradedCacheTtlMs(600_000, degradationFor('critical'))).toBe(2_400_000);
    expect(degradedCacheTtlMs(600_000, degradationFor('emergency'))).toBe(4_800_000);
    expect(degradedAiDailyLimit(degradationFor('critical'))).toBe(3);
    expect(degradedAiDailyLimit(degradationFor('emergency'))).toBe(0);
  });
});

describe('summarizeRequestOutcomes', () => {
  it('returns nulls when nothing was recorded', () => {
    expect(summarizeRequestOutcomes([])).toEqual({
      total: 0, failed: 0, errorRatePercent: null, avgMs: null, p95Ms: null,
    });
  });

  it('computes error rate, average and p95', () => {
    const outcomes = [
      { ok: true, ms: 100 },
      { ok: true, ms: 200 },
      { ok: false, ms: 300 },
      { ok: true, ms: 400 },
    ];
    const s = summarizeRequestOutcomes(outcomes);
    expect(s.total).toBe(4);
    expect(s.failed).toBe(1);
    expect(s.errorRatePercent).toBe(25);
    expect(s.avgMs).toBe(250);
    expect(s.p95Ms).toBe(400);
  });
});

describe('estimateConcurrentUsers', () => {
  it('returns null without a visitor count and an estimate otherwise', () => {
    expect(estimateConcurrentUsers(null)).toBeNull();
    expect(estimateConcurrentUsers(0)).toBeNull();
    // 1,000 visitors x 8 min / 1,440 min in a day = ~5.6 -> 6.
    expect(estimateConcurrentUsers(1000)).toBe(6);
    expect(estimateConcurrentUsers(1000, 16)).toBe(11);
  });
});

describe('buildTrafficSnapshotDoc', () => {
  it('builds the daily doc with the degradation flag only at critical+', () => {
    const doc = buildTrafficSnapshotDoc(
      '2026-11-30',
      120,
      { date: '2026-11-30', firestoreReads: 100, firestoreWrites: 5, firestoreDeletes: 0 },
      'critical',
    );
    expect(doc.date).toBe('2026-11-30');
    expect(doc.uniqueVisitors).toBe(120);
    expect(doc.concurrentUsersEst).toBe(1);
    expect(doc.degradationLevel).toBe('critical');
    expect(doc.degradationSetAt).not.toBeNull();
    expect(doc.adminBrowserReads).toBe(100);
  });

  it('sets no flag timestamp below critical', () => {
    const doc = buildTrafficSnapshotDoc(
      '2026-11-30',
      50,
      { date: '2026-11-30', firestoreReads: 0, firestoreWrites: 0, firestoreDeletes: 0 },
      'ok',
    );
    expect(doc.degradationSetAt).toBeNull();
  });
});

describe('shouldFlushTrafficStats', () => {
  it('flushes once per day per browser', () => {
    expect(shouldFlushTrafficStats(null, '2026-11-30')).toBe(true);
    expect(shouldFlushTrafficStats('2026-11-29', '2026-11-30')).toBe(true);
    expect(shouldFlushTrafficStats('2026-11-30', '2026-11-30')).toBe(false);
  });
});

describe('essential-write outbox (never silently lose progress)', () => {
  it('queues, reads back and takes entries; take clears the store', () => {
    const store = makeStore();
    expect(readEssentialQueue(store)).toEqual([]);
    expect(queueEssentialWrite(makeEntry('e1'), store)).toEqual({ queued: true, size: 1 });
    expect(queueEssentialWrite(makeEntry('e2'), store)).toEqual({ queued: true, size: 2 });
    expect(readEssentialQueue(store).map((e) => e.id)).toEqual(['e1', 'e2']);
    const taken = takeEssentialQueue(store);
    expect(taken.map((e) => e.id)).toEqual(['e1', 'e2']);
    expect(readEssentialQueue(store)).toEqual([]);
  });

  it('refuses new entries when full instead of dropping old ones', () => {
    const store = makeStore();
    for (let i = 0; i < ESSENTIAL_OUTBOX_MAX_ENTRIES; i++) {
      expect(queueEssentialWrite(makeEntry(`e${i}`), store).queued).toBe(true);
    }
    expect(queueEssentialWrite(makeEntry('overflow'), store)).toEqual({
      queued: false, reason: 'queue-full',
    });
    // The old entries are still all there — nothing was dropped.
    expect(readEssentialQueue(store)).toHaveLength(ESSENTIAL_OUTBOX_MAX_ENTRIES);
  });

  it('returns empty on missing store or corrupt JSON, never throws', () => {
    expect(readEssentialQueue(null)).toEqual([]);
    const store = makeStore();
    store.setItem('eduvelto-essential-outbox-v1', '{not json');
    expect(readEssentialQueue(store)).toEqual([]);
    expect(queueEssentialWrite(makeEntry('e1'), null)).toEqual({
      queued: false, reason: 'unavailable',
    });
  });
});
