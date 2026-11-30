# AI cost protection — audit + changes, 30 Nov 2026

Worker K (§6 of the owner's "CRITICAL INFRASTRUCTURE & ZERO-COST REQUIREMENTS" brief).
All findings below were verified by reading the code, not assumed. Nothing here
claims a quota or cache that was not implemented and tested.

## What existed before (audit, 30 Nov 2026)

| Protection | State before | Where |
| --- | --- | --- |
| Per-user daily quota (10 AI questions/day, shared across tools) | ✅ existed | `src/lib/aiQuota.ts` (`AI_DAILY_LIMIT`, `aiConsumeQuestion`) |
| Response caching (identical prompt → cached reply, no API call, no budget) | ✅ existed | `src/lib/aiQuota.ts` (20 entries, localStorage) |
| Friendly quota-exhausted message (owner's exact Bangla wording, live tool count) | ✅ existed | `src/lib/aiQuota.ts` (`aiQuotaExhaustedMessageBn/En`) |
| Per-message char cap (2,000) + history cap (20 messages) | ✅ existed | `src/lib/aiProviders.ts`, `workers/ai-proxy/src/helpers.ts` |
| Reply length cap (`maxOutputTokens: 1024`) | ✅ existed | `workers/ai-proxy/src/helpers.ts` (`buildGeminiRequest`) |
| Worker rate limit (20 req/min per IP, per isolate) | ✅ existed | `workers/ai-proxy/src/index.ts` |
| Worker origin allowlist (eduvelto.com, www, pages.dev only) | ✅ existed | `workers/ai-proxy/src/index.ts` |
| No API key in the client (key lives as a Worker secret) | ✅ existed | `workers/ai-proxy/src/index.ts` |
| User-triggered AI only (no background/auto calls) | ✅ verified | see "Background-call check" below |
| **AI Assistant chat page under the daily quota** | ❌ **missing** | `src/pages/AiAssistantPage.tsx` called `askAssistant()` directly, bypassing `aiQuota.ts` entirely |
| Server-side response cache (identical prompts from different users) | ❌ missing | — |
| Per-IP daily cap on the Worker | ❌ missing | — |
| Cost monitoring hooks (request/token counts) | ❌ missing | — |
| Total prompt cap per call (20 msgs × 2,000 chars = 40,000 chars) | ❌ missing | — |
| Worker 429 cause distinguished (rate-limit vs Gemini quota) | ❌ missing | client mapped every 429 to "quota-exhausted / try tomorrow" |

## What was added (30 Nov 2026)

### Client — `src/lib/aiUsage.ts` (new file)
- Per-browser daily counters: upstream requests, cache hits, quota-exhausted
  events, rate-limited events, errors, estimated tokens.
- `estimateTokens()` — conservative chars/3 heuristic, documented as an
  estimate (English ≈4 chars/token, Bangla ≈1.5–2; /3 sits between them).
  Never presented as a bill — Gemini free tier bills $0.
- **Monitoring read interface:** `getAiUsageSnapshot()` returns a plain
  JSON-able object. The monitoring system (another worker) samples it in-page.
  Honest limit (documented in the file): per-browser estimates only, not
  global, reset if localStorage is cleared. No prompt/reply text or identity
  is ever stored — counts only.

### Client — `src/lib/aiQuota.ts`
- `askAiChat(messages, lang, opts)` — the same cache + 10/day budget gate
  for the multi-turn AI Assistant chat. Identical history → cached reply
  free; otherwise one question spent; empty history rejected without spending.
- Every call path now records usage via `aiUsage.ts` (requests + token
  estimate on a real call, cache hits, quota-exhausted, rate-limited, errors).
- `AskAiOptions.usageStore` test seam so tests use an isolated store.

### Client — `src/lib/aiProviders.ts`
- `MAX_TOTAL_PROMPT_CHARS = 10000` + exported pure `trimChatMessages()`:
  per-message 2,000 + last 20 messages + 10,000 total (oldest dropped first,
  newest always kept). Shared by `askAssistant()` and `askAiChat()` so both
  trim identically and the chat cache key matches what is sent.
- 429 handling now reads the Worker's error body: `{ error: 'rate-limited' }`
  → `error` result with `code: 'rate-limited'` and a "try again in a minute"
  message (bn/en); any other 429 → `quota-exhausted` as before. Unreadable
  body falls back to quota-exhausted. `AskResult` error variant gained an
  optional `code?: 'rate-limited'` (backward compatible — no caller changes).

### Worker — `workers/ai-proxy/src/index.ts` + `src/helpers.ts`
- **Response cache:** identical (model, messages, lang, mode, context)
  answered from memory for 10 minutes, cap 100 entries (oldest evicted).
  A cache hit costs no Gemini call and never consumes the daily cap.
  Key: `hashChatRequest()` (FNV-1a, new in `helpers.ts`).
- **Per-IP daily cap:** 100 upstream-bound requests/day/IP (UTC), per
  isolate. The client budget is 10/day/user, so 100/IP is 10× headroom for
  a household and still stops one IP draining the shared 1,500/day Gemini
  quota. Answers `{ error: 'daily-limit' }` + `Retry-After` (seconds to UTC
  midnight) — the client maps it to the try-tomorrow quota message, which
  is the correct wording for a daily cap. Shared-NAT caveat documented in
  the code: many users behind one IP share the 100.
- **Usage counters + `GET /api/usage`:** isolate-local aggregates —
  `requests`, `cacheHits`, `upstreamCalls` (every Gemini fetch attempt,
  retries included), `rateLimited`, `dailyCapLimited`, `upstream429`,
  `upstreamErrors`, `cacheEntries`, plus the limits. Counts only: no
  prompts, replies, IPs or keys. The response itself states its scope
  ("per-isolate … health signal, not a global total").
- `resetAiProxyState()` test seam (no route calls it): resets rate-limit
  buckets, cache, counters, daily counts between unit tests.
- `wrangler.toml`: comment-only note of the new protections. No binding,
  no KV, no paid add-on was introduced — everything is in-memory on the
  free tier, so there is nothing new to pay for and nothing to configure
  before deploy. **Deploy is still the integration step** (`wrangler deploy`
  from the owner's account + the site build carrying `VITE_AI_PROXY_URL`).

### Deliberately NOT added
- **Client-side minimum interval between questions.** The UI already
  disables send while a call is in flight, and the real abuse defence is
  server-side (20/min/IP + 100/day/IP + cache). A client timer would only
  annoy legitimate users and would not stop anyone calling the Worker
  directly, so it is not faked here.
- **KV-backed global daily cap.** Workers KV free tier allows only 1,000
  writes/day — a per-request counter write would exhaust that before noon
  and then fail open. A true global cap needs a paid store or AI Gateway;
  not built, not claimed. The per-isolate caps + per-user budget + cache
  are the protection that fits the $0 constraint.

## Background-call check (user-triggered AI only — verified)

Searched every `askAssistant` / `askAiQuestion` / `askAiCached` call site:
`AiAssistantPage.tsx` (chat send button), `AiGrammarCheckerTool.tsx`,
`AiMathSolverTool.tsx`, `AiPdfSummarizerTool.tsx`, `AiResumeTailorTool.tsx`
(all submit handlers), `jobWrittenFeedback.ts` (consent-gated, ships
DISABLED — returns `not-configured`). The only `useEffect` in the AI tool
pages revokes PDF object URLs on unmount; no `useEffect`, `setInterval`
or mount-time AI call exists anywhere. **No background or automatic AI
call exists.**

## AI features + genuine non-AI fallbacks

| AI feature | Non-AI fallback (real, exists today) | When it is used |
| --- | --- | --- |
| AI Life Assistant chat (`/ai-assistant`) | 10 deterministic offline tools on the same page: calculator, converter, budget, planner, letter, application, CV, email, phrasebook, study plan (`src/lib/aiAssistant.ts` — pure functions, no network, no AI) | AI not configured, quota exhausted, or any AI error — the tools stay visible and working |
| AI PDF Summarizer | PDF text extraction runs fully on-device (no AI); the tool shows the extracted text's page/character counts and picks Q&A excerpts locally (`pickRelevantChunks`). No local auto-summary exists — the tool says so rather than inventing one | AI unavailable / quota exhausted |
| AI Grammar Checker | No local grammar engine exists (honest gap). Fallback is the deterministic writing templates: Letter / Application / CV / Email builders on the AI Assistant page, plus the tool's own warning to verify important text yourself | AI unavailable / quota exhausted |
| AI Math Solver | Deterministic Calculator tool (EMI, interest, BMI, percent) on the AI Assistant page; the solver page itself warns to verify every step against book/teacher | AI unavailable / quota exhausted |
| AI Resume Tailor | Deterministic CV Builder template tool (`CvTool`, same page family) — builds a CV from the user's own details with no AI and no invented jobs/skills | AI unavailable / quota exhausted |
| Job written feedback | Ships DISABLED; the self-check rubric list is the fallback and the only thing shown | Always (until Phase 2 verification) |
| Dictionary v1 (1,000 words) + English course Level 1 | Fully local: word data is a bundled JSON file, course content is local — no AI involved at all. Pronunciation is IPA text from the data + (after R2) audio files, not AI speech | Always — these never call AI |
| AI Assistant deterministic tools themselves | They ARE the fallback layer; they need no fallback | — |

Nothing above pretends an unavailable AI works: every AI failure path
returns a `not-configured` / `quota-exhausted` / `error` result and the UI
shows the fallback or the plain message, never a fabricated answer.

## Integration still owed (not in Worker K's editable files)

1. **`src/pages/AiAssistantPage.tsx`** — switch the chat send from
   `askAssistant(history, { lang })` to `askAiChat(history, lang)`:
   ```ts
   import { askAiChat } from '../lib/aiQuota';
   // in send():
   const { result } = await askAiChat(history, lang);
   ```
   The `result` is the same `AskResult` shape the page already handles
   (`ai` / `quota-exhausted` / `not-configured` / `error`), including the
   new `code: 'rate-limited'` error — the page's existing error branch
   already displays `result.messageBn/En`, so the wait-a-minute wording
   shows with no further change. Until this one-line change lands, the
   chat page is the only AI surface without the per-user daily budget
   (the Worker still rate-limits it). Worker K may not edit this file
   (outside the AI-quota file set); the integration worker owns it.
2. **Deploy the Worker** (`wrangler deploy` from the owner's account)
   for the cache / daily cap / `/api/usage` to go live. Source-only change
   until then; the live Worker still runs the previous code.
3. **Monitoring worker:** sample `getAiUsageSnapshot()` (client) and
   `GET https://eduvelto-ai-proxy.eduvelto.workers.dev/api/usage`
   (server, isolate-local) — both interfaces are defined in this doc and
   in the code comments. No monitoring interface existed in the tree
   before this change, so both were created fresh; there was nothing to
   match.

## Tests

- `src/lib/__tests__/aiUsage.test.ts` (new, 3 tests): token estimate,
  counter recording, day reset, corrupt-JSON recovery.
- `src/lib/__tests__/aiQuota.test.ts` (+8 tests): `askAiChat` budget/cache/
  empty-history; usage recording (requests, token estimate, cache hits,
  quota-exhausted event).
- `src/lib/__tests__/aiProviders.test.ts` (+4 tests): `trimChatMessages`
  caps; Worker rate-limited 429 → wait-a-minute error (existing 429 →
  quota-exhausted test kept).
- `src/lib/__tests__/aiProxyHelpers.test.ts` (+1 test): `hashChatRequest`
  determinism + sensitivity to prompt/model/mode.
- `src/lib/__tests__/aiProxyWorker.test.ts` (+5 tests, `afterEach` now
  calls `resetAiProxyState()`): response cache (1 upstream call for 2
  identical prompts), different prompt → new call, 100/day/IP cap →
  `{ error: 'daily-limit' }` with `Retry-After` and no 101st upstream
  call, `/api/usage` counters, `/api/usage` exposes no prompts/replies/IPs.
- **Result: 69/69 pass** (`vitest run` on the five files, 30 Nov 2026).
  `tsc --noEmit` clean. Full unit suite: **293 files, 3,471 tests, all
  pass** (`vitest run src/lib/__tests__/`, 30 Nov 2026) — no regressions
  from this batch or from the other workers' in-flight changes.

## Cost picture (unchanged: $0)

- Gemini free tier ~1,500 req/day shared; per-user budget 10/day; Worker
  free tier 100,000 req/day; response cache + per-IP caps reduce upstream
  calls further. No Blaze, no paid add-on, no new billable meter was
  introduced by any change in this batch. The only way this costs money
  is the Gemini key's own account going over Google's free tier — which
  the per-user budget, the per-IP caps and the cache exist to prevent.
