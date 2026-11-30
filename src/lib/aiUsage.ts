// Eduvelto — AI usage counters (client-side estimates), 30 Nov 2026.
//
// MONITORING HOOK for the monitoring system (built by another worker):
//   import { getAiUsageSnapshot } from './aiUsage';
//   const snapshot = getAiUsageSnapshot();   // plain JSON-able object
// That is the read interface — one function, no setup. The monitoring
// system can sample it (same tab) and forward it however it collects
// other client-side counters. The server-side counterpart is the AI
// Proxy Worker's GET /api/usage (workers/ai-proxy/src/index.ts), which
// returns isolate-local aggregate counters.
//
// HONEST LIMIT, READ THIS FIRST (same as ./usage.ts):
// These counters are ESTIMATES kept in this browser's localStorage.
// They are NOT the quota and NOT global: they see only what THIS
// browser did, they reset if localStorage is cleared, and they cannot
// see other users. The authoritative Gemini numbers live in Google AI
// Studio (API key usage) and the authoritative Worker numbers in the
// Cloudflare dashboard. Treat this snapshot as a rough dashboard for
// the admin, never as proof the quota is safe.
//
// What is counted (one entry per user action, recorded by aiQuota.ts):
//   requests         — upstream AI calls actually made (cache misses)
//   cacheHits        — identical prompts answered from the local cache
//   quotaExhausted   — times an AI call was refused for quota (the
//     per-user 10/day limit OR the shared Gemini quota answering 429)
//   rateLimited      — times the Worker answered 429 rate-limited
//   errors           — other failed AI calls (network / provider error)
//   estimatedTokens  — prompt + reply tokens, ESTIMATED, see below
//
// No prompt text, no reply text, no identity is stored here — counts
// and token estimates only. No API key, no secret, no personal data.

export const AI_USAGE_STORAGE_KEY = 'eduvelto-ai-usage-v1';

/** Gemini free tier: ~1,500 requests/day TOTAL, shared by every visitor.
 *  The client cannot enforce a global cap (it cannot see other users);
 *  the per-user cap is AI_DAILY_LIMIT in ./aiQuota.ts (10/day). This
 *  constant is only for display/context in the snapshot. */
export const GEMINI_FREE_TIER_REQUESTS_PER_DAY = 1500;

export interface AiUsageSnapshot {
  /** Local YYYY-MM-DD the counters belong to. */
  date: string;
  /** Upstream AI calls actually made (cache misses only). */
  requests: number;
  /** Identical prompts answered from the local cache (no API call). */
  cacheHits: number;
  /** Times the user hit the per-user daily quota. */
  quotaExhausted: number;
  /** Times the Worker answered 429 rate-limited. */
  rateLimited: number;
  /** Other failed AI calls (network / provider error / empty reply). */
  errors: number;
  /** Prompt + reply tokens, estimated (see estimateTokens). */
  estimatedTokens: number;
}

export interface AiUsageStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/**
 * Rough token estimate for cost monitoring. English runs ~4 chars per
 * token; Bangla runs ~1.5–2 chars per token (non-Latin scripts
 * tokenise less efficiently). Dividing by 3 is a deliberately
 * conservative middle: it overestimates English and underestimates
 * dense Bangla, and it is labelled an estimate everywhere it is used.
 * Never present this number as a bill — Gemini's free tier bills $0
 * and the authoritative token counts live in Google AI Studio.
 */
export function estimateTokens(text: string): number {
  return estimateTokensForChars(text.length);
}

/** Char-count form of estimateTokens (same heuristic, no string built). */
export function estimateTokensForChars(chars: number): number {
  if (chars <= 0) return 0;
  return Math.ceil(chars / 3);
}

/** Local calendar date (the user's day, not UTC). */
export function aiUsageTodayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function emptyAiUsage(date: string): AiUsageSnapshot {
  return { date, requests: 0, cacheHits: 0, quotaExhausted: 0, rateLimited: 0, errors: 0, estimatedTokens: 0 };
}

function isValidSnapshot(value: unknown): value is AiUsageSnapshot {
  if (typeof value !== 'object' || value === null) return false;
  const s = value as Partial<AiUsageSnapshot>;
  return (
    typeof s.date === 'string' &&
    typeof s.requests === 'number' &&
    typeof s.cacheHits === 'number' &&
    typeof s.quotaExhausted === 'number' &&
    typeof s.rateLimited === 'number' &&
    typeof s.errors === 'number' &&
    typeof s.estimatedTokens === 'number'
  );
}

/** In-memory fallback when localStorage is unavailable (SSR, tests, blocked storage). */
const memoryUsageBacking = new Map<string, string>();
const memoryUsageStore: AiUsageStore = {
  getItem: (key) => memoryUsageBacking.get(key) ?? null,
  setItem: (key, value) => {
    memoryUsageBacking.set(key, value);
  },
};

/** localStorage when available, otherwise the in-memory fallback (never null). */
export function getAiUsageStore(): AiUsageStore {
  try {
    const ls = (globalThis as unknown as { localStorage?: AiUsageStore }).localStorage;
    if (ls && typeof ls.getItem === 'function' && typeof ls.setItem === 'function') {
      ls.getItem(AI_USAGE_STORAGE_KEY);
      return ls;
    }
  } catch {
    // Fall through to the in-memory store.
  }
  return memoryUsageStore;
}

export function loadAiUsage(
  store: AiUsageStore | null = getAiUsageStore(),
  now: Date = new Date(),
): AiUsageSnapshot {
  const today = aiUsageTodayKey(now);
  if (store === null) return emptyAiUsage(today);
  try {
    const raw = store.getItem(AI_USAGE_STORAGE_KEY);
    if (raw === null) return emptyAiUsage(today);
    const parsed: unknown = JSON.parse(raw);
    if (!isValidSnapshot(parsed)) return emptyAiUsage(today);
    if (parsed.date !== today) return emptyAiUsage(today);
    return {
      date: parsed.date,
      requests: Math.max(0, Math.floor(parsed.requests)),
      cacheHits: Math.max(0, Math.floor(parsed.cacheHits)),
      quotaExhausted: Math.max(0, Math.floor(parsed.quotaExhausted)),
      rateLimited: Math.max(0, Math.floor(parsed.rateLimited)),
      errors: Math.max(0, Math.floor(parsed.errors)),
      estimatedTokens: Math.max(0, Math.floor(parsed.estimatedTokens)),
    };
  } catch {
    return emptyAiUsage(today);
  }
}

export function saveAiUsage(
  snapshot: AiUsageSnapshot,
  store: AiUsageStore | null = getAiUsageStore(),
): void {
  if (store === null) return;
  try {
    store.setItem(AI_USAGE_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Storage full or blocked — the counters simply are not persisted.
  }
}

/**
 * Monitoring read interface: the current day's snapshot. A new day
 * returns a zeroed snapshot (yesterday's counts are not kept — the
 * Worker-side /api/usage and the Google AI Studio console are the
 * places history lives).
 */
export function getAiUsageSnapshot(
  store: AiUsageStore | null = getAiUsageStore(),
  now: Date = new Date(),
): AiUsageSnapshot {
  return loadAiUsage(store, now);
}

/** One upstream AI call happened (cache miss). `promptChars` +
 *  `replyChars` feed the token estimate. */
export function recordAiRequest(
  promptChars: number,
  replyChars: number,
  store: AiUsageStore | null = getAiUsageStore(),
  now?: Date,
): void {
  const snapshot = loadAiUsage(store, now);
  saveAiUsage(
    {
      ...snapshot,
      requests: snapshot.requests + 1,
      estimatedTokens:
        snapshot.estimatedTokens +
        estimateTokensForChars(Math.max(0, promptChars) + Math.max(0, replyChars)),
    },
    store,
  );
}

/** An identical prompt was answered from the local cache (no API call). */
export function recordAiCacheHit(
  store: AiUsageStore | null = getAiUsageStore(),
  now?: Date,
): void {
  const snapshot = loadAiUsage(store, now);
  saveAiUsage({ ...snapshot, cacheHits: snapshot.cacheHits + 1 }, store);
}

/** The user hit a quota: the per-user daily limit, or the shared
 *  Gemini quota answering 429 (both are "quota-exhausted" to the user;
 *  the per-user path is recorded by aiQuota.ts, the shared path by
 *  askAiCached/askAiChat when the proxy answers 429). */
export function recordAiQuotaExhausted(
  store: AiUsageStore | null = getAiUsageStore(),
  now?: Date,
): void {
  const snapshot = loadAiUsage(store, now);
  saveAiUsage({ ...snapshot, quotaExhausted: snapshot.quotaExhausted + 1 }, store);
}

/** The Worker answered 429 rate-limited (per-IP minute limit). */
export function recordAiRateLimited(
  store: AiUsageStore | null = getAiUsageStore(),
  now?: Date,
): void {
  const snapshot = loadAiUsage(store, now);
  saveAiUsage({ ...snapshot, rateLimited: snapshot.rateLimited + 1 }, store);
}

/** Any other failed AI call (network / provider error / empty reply). */
export function recordAiError(
  store: AiUsageStore | null = getAiUsageStore(),
  now?: Date,
): void {
  const snapshot = loadAiUsage(store, now);
  saveAiUsage({ ...snapshot, errors: snapshot.errors + 1 }, store);
}
