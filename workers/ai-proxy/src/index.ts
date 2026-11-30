// Eduvelto AI proxy — Cloudflare Worker (free tier).
//
// The Gemini API key lives HERE as a Worker secret (`wrangler secret
// put GEMINI_API_KEY`). It is NEVER in the frontend, NEVER in this
// repo, and NEVER in a client request. The browser only calls this
// worker; the worker calls Gemini.
//
// This file is DEPLOYED at https://eduvelto-ai-proxy.eduvelto.workers.dev
// (owner's Cloudflare account + his own Gemini API key — see README.md).
// Deploying a change needs `wrangler deploy` from that account; the
// site build must carry VITE_AI_PROXY_URL=<the Worker URL> for the
// chat UI to report "live".

import { validateChatRequest, mapProviderStatus, shouldRetryProviderStatus, buildGeminiRequest, parseGeminiReply, hashChatRequest } from './helpers';

interface Env {
  GEMINI_API_KEY: string;
  MODEL?: string;
}

const ALLOWED_ORIGINS = new Set([
  'https://eduvelto.com',
  'https://www.eduvelto.com',
  // Same live site on the Pages domain (owner order, 27 Nov 2026).
  'https://eduvelto.pages.dev',
]);

// Rate limit (owner order, 27 Nov 2026): max 20 requests/minute per
// client IP. In-memory sliding window, per Worker isolate — the free
// tier has no shared store, so the limit is per isolate, not global:
// a burst spread across many isolates can exceed 20/min in total. It
// still stops one abusive client hammering a single isolate, at zero
// cost. Preflight OPTIONS never consumes quota (handled before this).
//
// Cost protection added 30 Nov 2026 (Worker K, §6) — same per-isolate
// honesty, no shared store on the free tier:
// - RESPONSE CACHE: an identical (model, messages, lang, mode) request
//   answered from memory for 10 minutes costs no Gemini call. Cap 100
//   entries, oldest evicted first. A cache hit never consumes the
//   per-IP daily cap below.
// - PER-IP DAILY CAP: 100 upstream-bound requests/day/IP. The client
//   budget is 10/day/user, so 100/IP is 10× headroom for a household
//   and still stops one IP draining the shared 1,500/day Gemini quota.
//   Shared-NAT caveat: many users behind one IP (a school) share the
//   100 — the client quota message tells them to try tomorrow, and the
//   cap only bites at 10× normal per-user use.
// - USAGE COUNTERS: GET /api/usage returns isolate-local aggregate
//   counts (requests, cache hits, upstream calls, 429s) — the
//   monitoring hook for the monitoring system. Counts are partial
//   across isolates; treat them as a health signal, never a global
//   total. No prompts, no replies, no IPs are ever exposed there.
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 20;
const rateLimitHits = new Map<string, number[]>();

const RESPONSE_CACHE_TTL_MS = 10 * 60_000;
const RESPONSE_CACHE_MAX_ENTRIES = 100;
const responseCache = new Map<string, { reply: string; expiresAt: number }>();

const MAX_IP_REQUESTS_PER_DAY = 100;
const ipDailyRequests = new Map<string, { date: string; count: number }>();

interface AiProxyUsage {
  date: string;
  /** Validated POST /api/chat requests received. */
  requests: number;
  /** Identical prompts answered from the response cache. */
  cacheHits: number;
  /** Every Gemini fetch attempt, retries included (the quota-relevant number). */
  upstreamCalls: number;
  /** 20/min per-IP hits. */
  rateLimited: number;
  /** 100/day per-IP hits. */
  dailyCapLimited: number;
  /** Gemini answered 429. */
  upstream429: number;
  /** Other upstream failures (non-ok status, timeout, fetch failure). */
  upstreamErrors: number;
}

function utcDateKey(now: number): string {
  return new Date(now).toISOString().slice(0, 10);
}

function emptyUsageCounters(date: string): AiProxyUsage {
  return {
    date,
    requests: 0,
    cacheHits: 0,
    upstreamCalls: 0,
    rateLimited: 0,
    dailyCapLimited: 0,
    upstream429: 0,
    upstreamErrors: 0,
  };
}

let usageCounters = emptyUsageCounters(utcDateKey(Date.now()));

/** Counters for today (UTC); a new UTC day zeroes them. */
function usage(): AiProxyUsage {
  const today = utcDateKey(Date.now());
  if (usageCounters.date !== today) usageCounters = emptyUsageCounters(today);
  return usageCounters;
}

/** Test seam: reset all in-memory state (rate-limit buckets, response
 *  cache, usage counters, per-IP daily counts). The unit tests call
 *  this in afterEach so module-level state never leaks across tests.
 *  No route calls it. */
export function resetAiProxyState(): void {
  rateLimitHits.clear();
  responseCache.clear();
  ipDailyRequests.clear();
  usageCounters = emptyUsageCounters(utcDateKey(Date.now()));
}

function clientIp(request: Request): string {
  const cf = request.headers.get('CF-Connecting-IP');
  if (cf !== null && cf.trim() !== '') return cf.trim();
  const xff = request.headers.get('X-Forwarded-For');
  if (xff !== null && xff.trim() !== '') return xff.split(',')[0].trim();
  return 'unknown';
}

/** Returns seconds to wait when limited, or null when the request may proceed. */
function checkRateLimit(ip: string, now: number): number | null {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  let hits = rateLimitHits.get(ip);
  if (hits === undefined) {
    hits = [];
    rateLimitHits.set(ip, hits);
  }
  while (hits.length > 0 && hits[0] <= cutoff) hits.shift();
  if (hits.length >= RATE_LIMIT_MAX) {
    return Math.ceil((hits[0] + RATE_LIMIT_WINDOW_MS - now) / 1000);
  }
  hits.push(now);
  return null;
}

/** Seconds until the next UTC midnight (Retry-After for the daily cap). */
function secondsUntilUtcMidnight(now: number): number {
  const d = new Date(now);
  const nextMidnight = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  return Math.max(1, Math.ceil((nextMidnight - now) / 1000));
}

/**
 * Per-IP daily cap (cache misses only). Returns seconds to wait when
 * the IP already used its 100 upstream-bound requests today (UTC),
 * or null when the request may proceed (and counts it). A failed
 * upstream call still counts: the attempt is what the cap budgets.
 */
function checkIpDailyLimit(ip: string, now: number): number | null {
  const today = utcDateKey(now);
  let rec = ipDailyRequests.get(ip);
  if (rec === undefined || rec.date !== today) {
    rec = { date: today, count: 0 };
    ipDailyRequests.set(ip, rec);
  }
  if (rec.count >= MAX_IP_REQUESTS_PER_DAY) return secondsUntilUtcMidnight(now);
  rec.count += 1;
  return null;
}

/** Identical-prompt reply from the response cache, or null. */
function responseCacheLookup(key: string, now: number): string | null {
  const entry = responseCache.get(key);
  if (entry === undefined) return null;
  if (entry.expiresAt <= now) {
    responseCache.delete(key);
    return null;
  }
  return entry.reply;
}

/** Store a reply, evicting the oldest entries past the cap. */
function responseCacheStore(key: string, reply: string, now: number): void {
  if (responseCache.has(key)) responseCache.delete(key);
  responseCache.set(key, { reply, expiresAt: now + RESPONSE_CACHE_TTL_MS });
  while (responseCache.size > RESPONSE_CACHE_MAX_ENTRIES) {
    const oldest = responseCache.keys().next();
    if (oldest.done) break;
    responseCache.delete(oldest.value);
  }
}

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = origin !== null && ALLOWED_ORIGINS.has(origin) ? origin : '';
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };
}

function json(
  body: unknown,
  status: number,
  origin: string | null,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders(origin), ...extraHeaders },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin');
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    // Monitoring hook (30 Nov 2026): isolate-local aggregate counters
    // for the monitoring system. No prompts, no replies, no IPs, no
    // keys — counts only. Counts are partial across isolates; the
    // `scope` field says so in the response itself.
    if (url.pathname === '/api/usage' && request.method === 'GET') {
      const u = usage();
      return json(
        {
          date: u.date,
          scope: 'per-isolate in-memory counters (partial across isolates — health signal, not a global total)',
          requests: u.requests,
          cacheHits: u.cacheHits,
          upstreamCalls: u.upstreamCalls,
          rateLimited: u.rateLimited,
          dailyCapLimited: u.dailyCapLimited,
          upstream429: u.upstream429,
          upstreamErrors: u.upstreamErrors,
          cacheEntries: responseCache.size,
          limits: {
            rateLimitPerMinutePerIp: RATE_LIMIT_MAX,
            dailyCapPerIp: MAX_IP_REQUESTS_PER_DAY,
            responseCacheTtlSeconds: RESPONSE_CACHE_TTL_MS / 1000,
          },
        },
        200,
        origin,
      );
    }
    if (url.pathname !== '/api/chat' || request.method !== 'POST') {
      return json({ error: 'not-found' }, 404, origin);
    }
    // Missing Origin is allowed (pre-existing pattern): a browser
    // cross-origin POST always carries Origin, so a request with no
    // Origin is a server/curl client, not a browser bypass. Only a
    // present-but-foreign Origin is rejected.
    if (origin !== null && !ALLOWED_ORIGINS.has(origin)) {
      return json({ error: 'forbidden-origin' }, 403, origin);
    }
    // Bad origins never consume quota; invalid bodies DO count (the
    // limit sits before parsing, so flooding with junk is still cut off).
    const limited = checkRateLimit(clientIp(request), Date.now());
    if (limited !== null) {
      usage().rateLimited += 1;
      return json({ error: 'rate-limited' }, 429, origin, { 'Retry-After': String(limited) });
    }
    if (!env.GEMINI_API_KEY) {
      // Key not configured yet (owner step) — say so, do not fake.
      return json({ error: 'provider-not-configured' }, 503, origin);
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return json({ error: 'invalid-json' }, 400, origin);
    }
    const valid = validateChatRequest(body);
    if (!valid.ok) return json({ error: 'invalid-request', detail: valid.error }, 400, origin);
    usage().requests += 1;

    const model = env.MODEL && env.MODEL.trim() !== '' ? env.MODEL : 'gemini-3.5-flash-lite';
    // Response cache: an identical prompt answered from memory costs
    // no Gemini call and never consumes the per-IP daily cap.
    const cacheKey = hashChatRequest(valid.value, model);
    const cachedReply = responseCacheLookup(cacheKey, Date.now());
    if (cachedReply !== null) {
      usage().cacheHits += 1;
      return json({ reply: cachedReply, provider: 'gemini' }, 200, origin);
    }
    // Per-IP daily cap (cache misses only). The error is 'daily-limit'
    // (not 'rate-limited') so the client maps it to the try-tomorrow
    // quota message instead of the wait-a-minute one.
    const dailyLimited = checkIpDailyLimit(clientIp(request), Date.now());
    if (dailyLimited !== null) {
      usage().dailyCapLimited += 1;
      return json({ error: 'daily-limit' }, 429, origin, { 'Retry-After': String(dailyLimited) });
    }
    // One retry with backoff on fast transient upstream failures
    // (audit M1, 24 Nov 2026): Gemini-side overload/quota returns a
    // 429/5xx quickly, and a single retry a second later often
    // succeeds. Timeouts are NOT retried (see shouldRetryProviderStatus).
    // The upstream status is surfaced as `upstreamStatus` so the
    // client — and the next diagnosis — can tell a 503 overload from
    // a 429 quota hit instead of guessing from a bare 502. Message
    // text is never logged or echoed anywhere in this file.
    const UPSTREAM_TIMEOUT_MS = 25000;
    const RETRY_BACKOFF_MS = 1000;
    let res: Response | null = null;
    let timedOut = false;
    let fetchFailed = false;
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        usage().upstreamCalls += 1;
        res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
            body: JSON.stringify(buildGeminiRequest(valid.value)),
            signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
          },
        );
      } catch (err) {
        if (err instanceof Error && err.name === 'TimeoutError') {
          timedOut = true;
        } else {
          fetchFailed = true;
        }
        break;
      }
      if (res.ok) break;
      if (!shouldRetryProviderStatus(res.status, attempt)) break;
      await new Promise((r) => setTimeout(r, RETRY_BACKOFF_MS));
      res = null;
    }
    if (timedOut) {
      usage().upstreamErrors += 1;
      return json({ error: 'provider-timeout', upstreamStatus: null }, 502, origin);
    }
    if (fetchFailed || res === null) {
      usage().upstreamErrors += 1;
      return json({ error: 'provider-error', upstreamStatus: null }, 502, origin);
    }
    if (!res.ok) {
      // Quota exhaustion is reported distinctly so the UI can say so.
      if (res.status === 429) usage().upstream429 += 1;
      else usage().upstreamErrors += 1;
      return json(
        { error: mapProviderStatus(res.status), upstreamStatus: res.status },
        res.status === 429 ? 429 : 502,
        origin,
      );
    }
    const reply = parseGeminiReply(await res.json().catch(() => null));
    if (reply === null) {
      usage().upstreamErrors += 1;
      return json({ error: 'empty-reply' }, 502, origin);
    }
    responseCacheStore(cacheKey, reply, Date.now());
    return json({ reply, provider: 'gemini' }, 200, origin);
  },
};
