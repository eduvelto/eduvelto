// Eduvelto — Gemini free-tier protection (owner safety rule 3, 28 Nov 2026).
//
// The Gemini free tier is 1,500 requests/day TOTAL, shared by every
// visitor — so the 4 AI tools protect it in the browser, before any
// call reaches the proxy:
//
// (a) PER-USER DAILY LIMIT: 10 AI questions/day, shared across all
//     4 AI tools, kept in localStorage. The limit is checked BEFORE
//     askAssistant() is called, so an over-limit user never burns
//     proxy quota. One "question" = one user action (one summary, one
//     grammar check, one maths problem, one tailored resume, one Q&A
//     question) — a long PDF summary still makes several chunk calls
//     internally, but it costs the user one question.
// (b) RESPONSE CACHING: an identical prompt returns the cached
//     answer with no new API call, and a cache hit does NOT consume
//     the daily budget. Cache lives in the same localStorage blob,
//     capped at the last 20 entries so storage never bloats.
// (c) QUOTA EXHAUSTED — never a red error: the tools show the
//     owner's exact friendly Bangla message (tool count from the
//     LIVE registry, never hardcoded) instead of an error box.
// (d) CHAT, TOO: askAiChat() below is the same cache+budget gate for
//     the multi-turn AI Assistant chat (AiAssistantPage). That page
//     today calls askAssistant() directly and so bypasses the daily
//     budget — the page must switch to askAiChat() (one-line change,
//     see docs/ai-cost-protection-2026-11-30.md). Until it does, the
//     chat is the one AI surface without a per-user limit; the Worker
//     still rate-limits it (20/min/IP + 100/day/IP).
// (e) USAGE HOOKS: every call path records counts + estimated tokens
//     in ./aiUsage.ts (getAiUsageSnapshot() is the monitoring read
//     interface). No prompt or reply text is ever recorded.
//
// What this file deliberately does NOT do: a client-side minimum
// interval between questions. The UI already disables send while a
// call is in flight, and the real abuse defence is server-side (the
// Worker: 20/min/IP + 100/day/IP + response cache). A client timer
// would only annoy legitimate users and would not stop anyone
// calling the Worker directly, so it is not faked here.
//
// No API key, no secret, no personal data here — the cache holds
// only the user's own prompts and the AI's replies, on their device.
import {
  askAssistant,
  trimChatMessages,
  type AskOptions,
  type AskResult,
  type ChatMessage,
  type ProviderId,
} from './aiProviders';
import {
  getAiUsageStore,
  recordAiCacheHit,
  recordAiError,
  recordAiQuotaExhausted,
  recordAiRateLimited,
  recordAiRequest,
  type AiUsageStore,
} from './aiUsage';
import { degradedAiDailyLimit, getCurrentDegradation } from './trafficMonitor';
import { TOOLS_META } from './toolsMeta';

/** Free AI questions per user per day (owner rule 3a). */
export const AI_DAILY_LIMIT = 10;
/** Max cached prompt->reply pairs (owner rule 3b). */
export const AI_CACHE_MAX_ENTRIES = 20;
/** Single localStorage blob for budget + cache. */
export const AI_QUOTA_STORAGE_KEY = 'eduvelto-ai-quota-v1';

export interface AiQuotaCacheEntry {
  hash: string;
  prompt: string;
  reply: string;
  provider: ProviderId;
}

export interface AiQuotaState {
  /** Local YYYY-MM-DD the `used` count belongs to. */
  date: string;
  /** Questions consumed on that date. */
  used: number;
  /** Newest-first is NOT kept — entries are oldest-first, evicted from the front. */
  cache: AiQuotaCacheEntry[];
}

export interface AiQuotaStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/** 275 -> '২৭৫'. Local copy (other files keep their own). */
export function toBnDigits(n: number): string {
  return String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)] ?? d);
}

/** Local calendar date (the user's day, not UTC). */
export function aiTodayKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** FNV-1a 32-bit hash, hex — a cache key, not a security hash. */
export function aiPromptHash(prompt: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < prompt.length; i++) {
    h ^= prompt.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function emptyAiQuotaState(today: string): AiQuotaState {
  return { date: today, used: 0, cache: [] };
}

function isValidState(value: unknown): value is AiQuotaState {
  if (typeof value !== 'object' || value === null) return false;
  const s = value as Partial<AiQuotaState>;
  return (
    typeof s.date === 'string' &&
    typeof s.used === 'number' &&
    Number.isFinite(s.used) &&
    s.used >= 0 &&
    Array.isArray(s.cache)
  );
}

/** In-memory fallback when localStorage is unavailable (SSR, tests, blocked storage). */
const memoryQuotaBacking = new Map<string, string>();
const memoryQuotaStore: AiQuotaStore = {
  getItem: (key) => memoryQuotaBacking.get(key) ?? null,
  setItem: (key, value) => {
    memoryQuotaBacking.set(key, value);
  },
};

/** localStorage when available, otherwise the in-memory fallback (never null). */
export function getAiQuotaStore(): AiQuotaStore {
  try {
    const ls = (globalThis as unknown as { localStorage?: AiQuotaStore }).localStorage;
    if (ls && typeof ls.getItem === 'function' && typeof ls.setItem === 'function') {
      // Probe: some browsers expose localStorage but throw on access.
      ls.getItem(AI_QUOTA_STORAGE_KEY);
      return ls;
    }
  } catch {
    // Fall through to the in-memory store.
  }
  return memoryQuotaStore;
}

export function loadAiQuotaState(
  store: AiQuotaStore | null = getAiQuotaStore(),
  now: Date = new Date(),
): AiQuotaState {
  const today = aiTodayKey(now);
  if (store === null) return emptyAiQuotaState(today);
  try {
    const raw = store.getItem(AI_QUOTA_STORAGE_KEY);
    if (raw === null) return emptyAiQuotaState(today);
    const parsed: unknown = JSON.parse(raw);
    if (!isValidState(parsed)) return emptyAiQuotaState(today);
    // A new day resets the budget but keeps the cache (replies don't expire).
    if (parsed.date !== today) {
      return { date: today, used: 0, cache: parsed.cache.filter((e) => typeof e?.prompt === 'string') };
    }
    return {
      date: parsed.date,
      used: Math.min(Math.floor(parsed.used), AI_DAILY_LIMIT),
      cache: parsed.cache.filter((e) => typeof e?.prompt === 'string'),
    };
  } catch {
    return emptyAiQuotaState(today);
  }
}

export function saveAiQuotaState(
  state: AiQuotaState,
  store: AiQuotaStore | null = getAiQuotaStore(),
): void {
  if (store === null) return;
  try {
    store.setItem(AI_QUOTA_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked — the budget simply isn't persisted;
    // the call still happened, the next check just sees the old count.
  }
}

/** Questions left today (0 when the daily limit is reached). */
export function aiQuotaRemaining(
  store: AiQuotaStore | null = getAiQuotaStore(),
  now: Date = new Date(),
): number {
  const state = loadAiQuotaState(store, now);
  return Math.max(0, AI_DAILY_LIMIT - state.used);
}

/**
 * Spend one daily question. Returns false (and spends nothing) when
 * the day's budget is already used up — callers show the friendly
 * quota message instead of calling the AI. The `limit` param is the
 * traffic-degraded cap (askAiQuestion/askAiChat pass
 * degradedAiDailyLimit: 10 → 3 at critical, 0 at emergency); direct
 * callers keep the plain 10/day default.
 */
export function aiConsumeQuestion(
  store: AiQuotaStore | null = getAiQuotaStore(),
  now: Date = new Date(),
  limit: number = AI_DAILY_LIMIT,
): boolean {
  const state = loadAiQuotaState(store, now);
  if (state.used >= limit) return false;
  saveAiQuotaState({ ...state, used: state.used + 1 }, store);
  return true;
}

/** Effective per-user AI daily limit right now (10, 3 at critical, 0 at emergency). */
export async function aiEffectiveDailyLimit(): Promise<number> {
  return degradedAiDailyLimit(await getCurrentDegradation());
}

export function aiCacheLookup(
  state: AiQuotaState,
  prompt: string,
): AiQuotaCacheEntry | null {
  const hash = aiPromptHash(prompt);
  for (const entry of state.cache) {
    if (entry.hash === hash && entry.prompt === prompt) return entry;
  }
  return null;
}

/** Store a reply, evicting the oldest entries past the cap. Pure. */
export function aiCacheStore(
  state: AiQuotaState,
  prompt: string,
  reply: string,
  provider: ProviderId,
): AiQuotaState {
  const hash = aiPromptHash(prompt);
  const cache = state.cache.filter((e) => !(e.hash === hash && e.prompt === prompt));
  cache.push({ hash, prompt, reply, provider });
  while (cache.length > AI_CACHE_MAX_ENTRIES) cache.shift();
  return { ...state, cache };
}

export interface AskAiOptions {
  store?: AiQuotaStore | null;
  /** Test seam: usage counters go here instead of the default store. */
  usageStore?: AiUsageStore | null;
  /** Test seam: passed through to askAssistant. */
  askOpts?: AskOptions;
  now?: Date;
}

/** Record a non-AI result in the usage counters (shared by the call paths). */
function recordAiNonAiResult(
  result: AskResult,
  usageStore: AiUsageStore | null | undefined,
  now: Date | undefined,
): void {
  const store = usageStore ?? getAiUsageStore();
  if (result.kind === 'quota-exhausted') recordAiQuotaExhausted(store, now);
  else if (result.kind === 'error' && result.code === 'rate-limited') recordAiRateLimited(store, now);
  else if (result.kind === 'error') recordAiError(store, now);
  // 'not-configured' is not a usage event: no call was attempted.
}

export type AskAiCachedResult = AskResult & { cached: boolean };

/**
 * One AI call with CACHE but NO budget charge (for internal calls
 * inside a single user action, e.g. the PDF summariser's chunk
 * calls — the action itself already spent one question via
 * aiConsumeQuestion()). Identical prompt -> cached reply, no API
 * call. Anything other than a successful AI reply is returned
 * as-is and never cached.
 */
export async function askAiCached(
  prompt: string,
  lang: 'bn' | 'en',
  opts: AskAiOptions = {},
): Promise<AskAiCachedResult> {
  const store = opts.store ?? getAiQuotaStore();
  const usageStore = opts.usageStore ?? getAiUsageStore();
  const state = loadAiQuotaState(store, opts.now);
  const hit = aiCacheLookup(state, prompt);
  if (hit !== null) {
    recordAiCacheHit(usageStore, opts.now);
    return { kind: 'ai', text: hit.reply, provider: hit.provider, cached: true };
  }
  const result = await askAssistant([{ role: 'user', text: prompt }], {
    lang,
    ...opts.askOpts,
  });
  if (result.kind === 'ai') {
    saveAiQuotaState(aiCacheStore(state, prompt, result.text, result.provider), store);
    recordAiRequest(prompt.length, result.text.length, usageStore, opts.now);
  } else {
    recordAiNonAiResult(result, usageStore, opts.now);
  }
  return { ...result, cached: false };
}

/**
 * One user question: cache first (free), then the daily budget,
 * then the API. Returns { result, cached }. A cache hit never
 * consumes budget; an over-limit user never reaches the proxy.
 */
export async function askAiQuestion(
  prompt: string,
  lang: 'bn' | 'en',
  opts: AskAiOptions = {},
): Promise<{ result: AskResult; cached: boolean }> {
  const store = opts.store ?? getAiQuotaStore();
  const usageStore = opts.usageStore ?? getAiUsageStore();
  const state = loadAiQuotaState(store, opts.now);
  if (aiCacheLookup(state, prompt) !== null) {
    const cached = await askAiCached(prompt, lang, opts);
    return { result: cached, cached: true };
  }
  // Traffic management (§8): the per-user AI cap drops with
  // degradation (10 → 3 at critical, 0 at emergency — a cache hit
  // above still serves free, only new calls are capped).
  if (!aiConsumeQuestion(store, opts.now, await aiEffectiveDailyLimit())) {
    recordAiQuotaExhausted(usageStore, opts.now);
    return { result: { kind: 'quota-exhausted' }, cached: false };
  }
  const called = await askAiCached(prompt, lang, opts);
  return { result: called, cached: called.cached };
}

/**
 * Multi-turn chat with CACHE + daily budget — the entry point the AI
 * Assistant chat page (src/pages/AiAssistantPage.tsx) must use instead
 * of calling askAssistant() directly. Same rules as askAiQuestion:
 * an identical history returns the cached reply for free (no budget,
 * no API call); otherwise one question is spent from the shared
 * 10/day budget and the trimmed history goes to the proxy.
 *
 * INTEGRATION (one change in AiAssistantPage.tsx — this file cannot
 * make it; the page is outside the AI-quota files):
 *   import { askAiChat } from '../lib/aiQuota';
 *   const { result } = await askAiChat(history, lang);
 * and use result exactly as the askAssistant() result is used today
 * (same AskResult kinds, including 'quota-exhausted').
 *
 * Cache note: a chat history grows every turn, so the cache only hits
 * when the exact same history is sent again (e.g. a repeated question
 * right after a reload). That is honest: a genuinely new turn is a
 * new call. The per-turn budget is what protects the shared quota.
 */
export async function askAiChat(
  messages: ChatMessage[],
  lang: 'bn' | 'en',
  opts: AskAiOptions = {},
): Promise<{ result: AskResult; cached: boolean }> {
  const store = opts.store ?? getAiQuotaStore();
  const usageStore = opts.usageStore ?? getAiUsageStore();
  const trimmed = trimChatMessages(messages);
  if (trimmed.length === 0 || trimmed.every((m) => m.text.trim() === '')) {
    return {
      result: {
        kind: 'error',
        messageBn: 'প্রশ্ন লিখুন।',
        messageEn: 'Please write a question.',
      },
      cached: false,
    };
  }
  const cacheKey = JSON.stringify(trimmed);
  const state = loadAiQuotaState(store, opts.now);
  const hit = aiCacheLookup(state, cacheKey);
  if (hit !== null) {
    recordAiCacheHit(usageStore, opts.now);
    return { result: { kind: 'ai', text: hit.reply, provider: hit.provider }, cached: true };
  }
  if (!aiConsumeQuestion(store, opts.now, await aiEffectiveDailyLimit())) {
    recordAiQuotaExhausted(usageStore, opts.now);
    return { result: { kind: 'quota-exhausted' }, cached: false };
  }
  const result = await askAssistant(trimmed, { lang, ...opts.askOpts });
  if (result.kind === 'ai') {
    const fresh = loadAiQuotaState(store, opts.now);
    saveAiQuotaState(aiCacheStore(fresh, cacheKey, result.text, result.provider), store);
    const promptChars = trimmed.reduce((n, m) => n + m.text.length, 0);
    recordAiRequest(promptChars, result.text.length, usageStore, opts.now);
  } else {
    recordAiNonAiResult(result, usageStore, opts.now);
  }
  return { result, cached: false };
}

/**
 * Owner's EXACT quota message (28 Nov 2026, rule 3c) — the tool
 * count comes from the LIVE registry so it stays correct as tools
 * are added. Never shown as a red error.
 */
export function aiQuotaExhaustedMessageBn(): string {
  return `আজকের ফ্রি AI কোটা পূর্ণ হয়েছে, আগামীকাল আবার চেষ্টা করুন বা আমাদের ${toBnDigits(TOOLS_META.length)}টি অফলাইন টুল ব্যবহার করুন।`;
}

/** Short English gloss for the English UI (shown UNDER the Bangla message). */
export function aiQuotaExhaustedMessageEn(): string {
  return `Today's free AI quota is used up — try again tomorrow, or use our ${TOOLS_META.length} offline tools.`;
}
