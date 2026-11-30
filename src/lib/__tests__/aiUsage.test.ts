// Unit tests — AI usage counters (./aiUsage.ts), 30 Nov 2026.
// Counts + token estimates only; no prompt/reply text is ever stored.
import { describe, expect, it } from 'vitest';
import {
  AI_USAGE_STORAGE_KEY,
  emptyAiUsage,
  estimateTokens,
  estimateTokensForChars,
  getAiUsageSnapshot,
  loadAiUsage,
  recordAiCacheHit,
  recordAiError,
  recordAiQuotaExhausted,
  recordAiRateLimited,
  recordAiRequest,
  type AiUsageStore,
} from '../aiUsage';

function makeStore(): AiUsageStore {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
}

describe('estimateTokens (conservative chars/3 heuristic)', () => {
  it('estimates 0 for empty text and ceil(chars/3) otherwise', () => {
    expect(estimateTokens('')).toBe(0);
    expect(estimateTokens('abc')).toBe(1);
    expect(estimateTokens('abcdef')).toBe(2);
    expect(estimateTokensForChars(0)).toBe(0);
    expect(estimateTokensForChars(10)).toBe(4);
  });
});

describe('usage counters (per-browser daily estimates)', () => {
  it('starts at zero and records requests, cache hits and quota events', () => {
    const store = makeStore();
    const today = new Date(2026, 10, 30);
    expect(getAiUsageSnapshot(store, today)).toEqual(emptyAiUsage('2026-11-30'));
    recordAiRequest(6, 6, store, today);
    recordAiCacheHit(store, today);
    recordAiQuotaExhausted(store, today);
    recordAiRateLimited(store, today);
    recordAiError(store, today);
    const snap = getAiUsageSnapshot(store, today);
    expect(snap.requests).toBe(1);
    expect(snap.cacheHits).toBe(1);
    expect(snap.quotaExhausted).toBe(1);
    expect(snap.rateLimited).toBe(1);
    expect(snap.errors).toBe(1);
    // 6 prompt + 6 reply chars -> ceil(12/3) = 4 estimated tokens.
    expect(snap.estimatedTokens).toBe(4);
  });

  it('resets on a new day and recovers from corrupt stored JSON', () => {
    const store = makeStore();
    const today = new Date(2026, 10, 30);
    const tomorrow = new Date(2026, 11, 1);
    recordAiRequest(9, 0, store, today);
    expect(getAiUsageSnapshot(store, today).requests).toBe(1);
    expect(getAiUsageSnapshot(store, tomorrow).requests).toBe(0);
    store.setItem(AI_USAGE_STORAGE_KEY, 'not json{');
    expect(loadAiUsage(store, today).requests).toBe(0);
  });
});
