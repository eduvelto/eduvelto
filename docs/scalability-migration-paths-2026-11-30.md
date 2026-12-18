# Eduvelto — Scalability Migration Paths (§9 notes)

- **Date:** 30 Nov 2026
- **Branch / commit:** `main` at `ce594f3` (`~/workspace/eduorbit/merge-locale-fix`)
- **Status: DOCUMENTED PATHS ONLY — nothing here is built, decided, or approved.** Each path below is a note for a future decision, with the threshold that should trigger it. No migration in this file may start without the owner's explicit approval (see "Approval gates" below).
- **Companion file:** `docs/infra-baseline-audit-2026-11-30.md` — the baseline this file is measured against. Quota numbers below come from `DEPLOY.md` §4 / `src/lib/usage.ts` `QUOTAS` (Spark: 50,000 reads/day, 20,000 writes/day, 20,000 deletes/day, 1 GiB stored, 10 GiB egress/month, 50,000 Auth MAU) and from `team/read-reduction-2026-11-22.md` (measured ~25–35 Firestore reads per visit).
- **No secrets, no spend, no code changes** were made to write this file.

## How to read this file

- **Trigger** = a measured threshold, not a date. A date-based migration would move too early (paying for capacity nobody uses) or too late (after the quota has already bitten). Every trigger below names the number to watch and where to read it today — or states that the number cannot be read today and must be instrumented first (§8 of the baseline audit: there is no monitoring system yet).
- **Current state** = what the baseline audit verified on 30 Nov 2026, with file references.
- **Options** = the candidate targets, with what each one costs in the dimensions the owner cares about (money, owner actions, code churn, risk to data/URLs/progress). Options already named somewhere in the repo are marked **(named in repo)**; the rest are standard options recorded here as proposals, marked **(proposal — not previously documented)**.
- **What must NOT change** = the invariants at the end of this file. They apply to every path.

## Approval gates (apply to every path)

- `src/pages/CeoApprovalsPage.tsx` gates `paid-service`, `firebase-upgrade`, `cost-subscription`, `production-deploy`, and `db-migration` behind owner approval. Every path below that touches billing, the Firebase plan, a paid service, a production deploy, or the database structure needs that approval first.
- `DEPLOY.md` §1: "Never activate billing / Blaze, never add a payment method, never buy credits, a domain, or an API key without the owner's explicit approval."
- `DEPLOY.md` §4: a funded upgrade requires "a budget alert set before any upgrade", and notes "Blaze has no spending cap — only alerts." On Spark, budget alerts **cannot** be set (no billing account — `team/step20-gemini-fold-in-2026-11-23.md:84-85`), so the alert must be created as part of the upgrade itself, before traffic grows into it.

## Precondition for ALL paths: measure first

None of the triggers below can be evaluated today, because there is no monitoring system (baseline §8). Before any migration decision, the following must exist — they are instrumentation, not migration:

1. A daily read/write/egress record that is not one browser's localStorage estimate (`src/lib/usage.ts` is explicitly "NOT the quota"). Minimum: a manual weekly console check logged somewhere durable (Firebase console → Firestore Usage; Cloudflare dashboard → Workers/Pages analytics) until an automated check exists.
2. A per-day unique-visitor count that survives (today: `dailyStats/<YYYY-MM-DD>` via `src/lib/visitCounter.ts` — 1 write per unique visitor per day — readable from `src/pages/AdminAnalyticsPage.tsx`).
3. A backup that is restore-tested on production data. Today: `restoreTested: false` (`src/lib/ceo.ts`), last success 24 Nov 08:11 (7,105 docs), then HTTP 429 failures. **No migration of any kind starts with an unproven restore.** `docs/restore-runbook.md` §6 is the procedure; the production validation it calls a "separate follow-up" must happen first.

---

## Path 1 — Scalable database: staying on Firestore vs leaving it

### Current state

- Firestore (project `eduvelto`, Spark) is the only database. 95 collections in `BACKUP_COLLECTIONS` (`src/lib/backup.ts:121`). 80 files import `firebase/firestore` directly; `collection(` appears 155 times with string-literal names — there is no data-access layer, so the app is coupled to Firestore call-by-call (baseline §9).
- The mitigations that already exist are Firestore-shaped, not portable: loader-maintained stats docs (`leaderboardSnapshots/classStats-*`), 20/page server-side pagination, session caching (`src/lib/cache.ts`), zero live listeners, and static JSON question banks that bypass Firestore entirely (`public/practice-questions/`, `public/verified-questions/`).
- 39 composite indexes (`firestore.indexes.json`); rules file 322,447 bytes with comments (179,472 stripped) — near the compiled-rules size margin (~1,138 bytes at last measurement).

### Trigger

- **Primary: sustained Firestore reads above ~40,000/day for 7 consecutive days** (80% of the 50k cap), or **any two quota-exhaustion days in a month** (reads stop until reset; `DEPLOY.md` §4). At the measured 25–35 reads/visit this is roughly **1,100–1,600 visits/day sustained**.
- **Secondary: writes above ~16,000/day for 7 days** (80% of 20k), or stored data above **0.8 GiB** (80% of 1 GiB), or egress above **8 GiB in a month** (80% of 10 GiB).
- **Do NOT trigger on:** a single viral day. A one-day spike is absorbed by waiting for the reset and by the read-reduction mitigations; a migration is for sustained load.

### Option 1A — Blaze (pay-as-you-go) on the same Firestore **(named in repo)**

- What changes: the plan only. Same database, same rules, same code, same URLs. Cost becomes ~$0.06/100k reads (per `team/read-reduction-2026-11-22.md`) plus writes/storage/egress at Blaze rates — a few taka/day at realistic near-term traffic, per that report's estimate.
- Preconditions: owner approval + payment method + **budget alert created before the upgrade** (`DEPLOY.md` §4); the in-repo owner decision already recorded is "Blaze + budget alert before ~100 MAU" (`team/step20-gemini-fold-in-2026-11-23.md:84-85`).
- What it does NOT fix: nothing about code coupling or query shapes; a bad query just bills instead of failing. The read-reduction work (§4 of the baseline) still matters — it is what keeps the Blaze bill small.
- Rollback: Blaze cannot be "rolled back" to Spark from the console in one click without care; treat the upgrade as one-way and verify the first bill before growing traffic into it.

### Option 1B — Reduce Firestore dependence further before paying **(named in repo, partially built)**

- Extend the pattern that already works: move more reference data to static JSON / prerendered files (the question banks already did this with zero reads), and more aggregates to loader-maintained stats docs (the `classStats-*` pattern). Candidates named in-repo: a metadata-only quiz collection to cut the ~74 KB per Tests page (`team/read-reduction-2026-11-22.md`), and monthly rollup docs for income sums (`src/lib/ceo.ts:238`).
- This path *delays* Option 1A rather than replacing it: it lowers reads/visit, which raises the visits/day the free tier supports. It is the only option that costs $0 and can be done without owner billing approval (code + loader changes only, still behind the deploy gate).
- Limit: it cannot help per-user data (progress, attempts, bookmarks, auth) — those are inherently per-user Firestore reads/writes.

### Option 1C — A different database (e.g. Postgres / other document store) **(proposal — not previously documented)**

- What it would take, honestly: a data-access layer must be introduced first (today 80 files call Firestore directly), then a dual-write or export/import migration of 95 collections, then rules-equivalent authorisation re-implemented in the new store (Firestore Security Rules do not transfer), then the backup/restore procedure rewritten (`docs/restore-runbook.md` is Firestore-specific). This is the highest-churn option and the only one that changes the database itself.
- When it would be considered: only if Firestore's *pricing model* (per-read billing) becomes the problem at sustained scale even after 1A + 1B, or if a feature needs something Firestore cannot do (e.g. joins/aggregations the app currently emulates with stats docs). It is not a response to a quota spike — a spike is fixed by 1A.
- Not recommended as a first move. Recorded here so the option is visible, not so it is chosen.

### What must not change (Path 1)

- Collection/document IDs that appear in URLs or in users' stored progress (attempts, bookmarks, progress docs) must be preserved or mapped 1:1 — a renamed ID orphans a student's history.
- `firestore.rules` semantics must be preserved in any new store: signed-in-only exams, guest preview-only reading (`src/lib/gating.ts`), role checks. A migration that loosens a rule is a security regression, not a scale win.
- The backup format version (`BACKUP_VERSION = 1`, `src/lib/backup.ts:98`) must keep restoring old files, or a converter must be shipped with the migration.

---

## Path 2 — More storage: user files, models, and large assets

### Current state

- No object storage is in use. Firebase Storage is **not enabled** (rules committed, owner console action pending): `storage.rules` allows exactly one path, `store-complaints/<product>/<file>` (jpg/png, ≤5 MB, create-only, admin-only read). Code calls exist only in `src/lib/store.ts:453` (`uploadBytes`) and `src/lib/storeAdmin.ts:97` (`getDownloadURL`).
- Everything else is a file in `dist/` served by Pages: `public/` is 18 MB, `dist/` is 197 MB / 5,049 files, largest single asset 14.16 MB (ONNX wasm) against the Pages 25 MiB single-asset limit enforced by `scripts/check-dist-size.mjs`.
- The bg-remover ONNX model (`/models/bg-remover-v1.onnx`, `src/lib/tools/bgRemoverOnnx.ts:35`) does not exist in the repo — `public/models/` is absent — so that tool runs its fallback.

### Trigger

- **Any one of:** a single asset approaching **20 MiB** (80% of the 25 MiB Pages limit); `dist/` total approaching a size where deploys become slow or fail (no fixed number today — record deploy duration when it is noticed); the first feature that needs user uploads beyond complaint proofs (avatars, book covers, teacher documents, video); or the ONNX model being approved for shipment (it cannot be committed as a binary at its real size without hitting the asset limit).
- **Storage enablement is not a scale trigger** — it is a pending owner action from the Digital Store work, independent of traffic.

### Option 2A — Enable Firebase Storage (Blaze not required for the Storage free tier as documented; verify at enablement time) **(named in repo)**

- What changes: the owner enables Storage in the console; `storage.rules` (already committed) takes effect; complaint-proof uploads start working. No code change needed for that path.
- Cost watch: Storage free tier has its own quotas (storage + egress); they must be added to the quota list in §"Precondition" when enabled. User uploads are the one place a single abusive upload can cost real money (5 MB cap + jpg/png-only + create-only already limit this — `storage.rules`).

### Option 2B — Cloudflare R2 for media and large files **(named in repo — one line)**

- The only in-repo mention is `scripts/check-dist-size.mjs:114`: "Move oversized assets to R2 (or exclude them from the build) — Pages will reject this deployment." R2's free tier (10 GB storage, no egress fees) fits the zero-budget posture better than any egress-billed store, which is why it is the named candidate for: the ONNX model file, any future video/audio, book-cover/user-uploaded images, and the 4 MB `public/speedtest.bin` (which currently burns 4 MB of Pages bandwidth per speed test).
- What it takes: an R2 bucket + a public/custom-domain binding + changing the affected URLs from same-origin paths (`/models/...`, `/products/...`) to the R2-backed host (or a Worker that serves them). The URL change is the risk — see invariants.
- What it does NOT do: R2 does not replace Firestore, and it does not store per-user structured data. It is a file store only.

### Option 2C — Keep files in the repo / Pages **(current state, proposal to keep deliberately)**

- Valid while every asset stays under 25 MiB and `dist/` deploys stay fast. The advantage is zero new systems and zero new URLs. The cost is that every deploy re-ships 197 MB and every large file consumes the same deploy pipeline as code.
- Decision rule: stay on 2C until a trigger in this section fires; then 2B for large/public files and 2A for user uploads that need per-user access control (R2 has no Firebase-Auth-aware rules; Storage does).

### What must not change (Path 2)

- Public download URLs that users already have (product PDFs, shared links) must keep working — either keep the same path or ship a 301 from the old path to the new host. A moved PDF with no redirect breaks every buyer link and every search result.
- The 5 MB / jpg-png-only / create-only constraints on user uploads must survive the move (they are the abuse control).
- No user-uploaded file may become publicly listable. The current rule denies everything except the one complaint path; any new bucket must start denied-by-default.

---

## Path 3 — Distributed services: splitting the Workers and Functions

### Current state

- Two Cloudflare Workers: `workers/ai-proxy` (live; `POST /api/chat` → Gemini) and `workers/whatsapp` (732-line `src/index.ts`; README says NOT DEPLOYED 29 Nov 2026 — status conflict noted in the baseline audit, §3). Both are free tier, 100,000 requests/day, no card (per `wrangler.toml` comments), with **no bindings** (no KV, Durable Objects, D1, Queues, or R2).
- Pages Functions: `functions/[[path]].js` (catch-all, runs on every extensionless request), `functions/speedtest-upload.js`, `functions/api/whatsapp/*` (admin proxy to the WhatsApp Worker).
- No background jobs in-repo: the 14:30 backup is an external scheduler job; no cron triggers exist in any `wrangler.toml`.

### Trigger

- **Any one of:** Workers requests sustained above ~80,000/day (80% of the free 100k); a single Worker becoming a bottleneck because it does two jobs (e.g. the AI Proxy also needing response caching or a global rate-limit counter, which needs shared state it does not have); or the WhatsApp Worker going live and its webhook/forward traffic needing isolation from the AI path so one cannot starve the other.
- **Do NOT trigger on:** code size. Splitting for tidiness alone adds deploy targets and failure modes for no measured gain.

### Options

- **3A — Add shared state to the existing Workers (KV or Durable Objects) (proposal).** This is the prerequisite for a true global AI daily cap (§6 of the baseline: today the limit is 20/min/IP *per isolate* with no shared store) and for server-side AI response caching. KV is eventually consistent and cheap; a Durable Object gives a single authoritative counter but is a bigger conceptual step. Either one is a new binding in `wrangler.toml` and a new failure mode (the Worker must degrade gracefully when the store is unavailable — never fail a chat because a counter is down).
- **3B — Split by responsibility (proposal).** If WhatsApp goes live, keep it isolated from the AI Proxy (separate Worker, separate deploy, separate rate limits — already the case by directory; the split to preserve is the *operational* one: separate deploy credentials/steps so a WhatsApp deploy cannot break AI chat). The Pages Functions stay as they are — they are thin proxies by design (`functions/api/whatsapp/_auth.js` exists so the browser never holds the Worker secret).
- **3C — Scheduled Workers / cron triggers (proposal).** If the 14:30 backup or a future quota-check ever needs to run without the external scheduler, a Worker's cron trigger is the free-tier replacement. Not built today; the external job works. Only move it if the external scheduler proves unreliable — and the backup-staleness display (`src/lib/ceo.ts:151-157`) is the detector for that.
- **What is NOT an option while the budget is $0:** Cloud Functions (needs Blaze — baseline §1/§7). Any "add a backend service" proposal must name its free-tier home (Worker / Pages Function) or be deferred until a paid decision is approved.

### What must not change (Path 3)

- The public endpoints' URLs and contracts: `POST /api/chat` (`{messages, lang}` → `{reply, provider}`), the WhatsApp webhook path, and the Pages `/api/whatsapp/*` routes. The browser and the admin pages call these by URL; a renamed endpoint breaks the deployed site until the site is rebuilt and redeployed.
- CORS allowlists (`https://eduvelto.com`, `https://www.eduvelto.com`, `https://eduvelto.pages.dev`) and the no-Origin rule (server/curl clients allowed) must be preserved on any new Worker.
- Secrets stay secrets: `GEMINI_API_KEY`, `WHATSAPP_TOKEN`, `WHATSAPP_WORKER_SECRET`, `FIREBASE_SERVICE_ACCOUNT` remain `wrangler secret`s, never in the repo, never in client code.

---

## Path 4 — More CDN: beyond Pages' built-in CDN

### Current state

- Cloudflare Pages serves `eduvelto.com` (apex; `www` + `pages.dev` 301 to apex in `functions/[[path]].js:250-259`). Hashed assets are `Cache-Control: public, max-age=31536000, immutable`; images 1 day; HTML/JSON/XML `no-cache` (`public/_headers`). 4,615 prerendered pages. No additional CDN, no image-resizing service, no separate asset domain.
- External assets: Google Fonts (`index.html:56-59`) and AdSense (gated, in review). No images are served from a third-party CDN today.

### Trigger

- **Any one of:** sustained Pages requests above the free-tier request allowance (read the Cloudflare dashboard — the repo does not state the Pages request limit; add it to the quota list when known); Time-to-First-Byte or asset latency becoming a measured problem for Bangladeshi users on slow connections (measure, don't assume — the PWA shell + hashed chunks already cache aggressively); or image/media traffic growing enough that on-the-fly resizing/caching would cut bandwidth materially.
- **Do NOT trigger on:** a single slow day or a Pages outage. The mitigation for an outage is the PWA offline shell (`public/offline.html`), not a second CDN.

### Options

- **4A — Stay on Pages + tighten caching (proposal).** The cheapest "more CDN" is using the one already there better: longer cache on versioned JSON question banks (today `/*.json` is `no-cache` — every visit re-fetches the manifest/chunks), and immutable caching for the versioned product PDFs. Each change is a `public/_headers` edit; each must be checked against content freshness (a stale question bank is worse than a re-fetch).
- **4B — Cloudflare cache rules / image resizing on the same zone (proposal).** Same account, same apex, no new host. Only if 4A is exhausted and latency is measured.
- **4C — A second CDN / multi-CDN (proposal — not recommended).** Adds a second provider, a second cache-invalidation path, and a second bill to watch, for a site whose static traffic is already CDN-served. Consider only if Cloudflare itself becomes the constraint, which nothing today suggests.

### What must not change (Path 4)

- URLs. A CDN change must be invisible: same `eduvelto.com` paths, same prerendered HTML, same asset hashes. No URL may change as a side effect of a CDN move.
- Cache correctness: HTML must stay `no-cache` (deploy freshness), hashed assets may stay immutable. A wrong cache header after a CDN move serves stale content to every visitor at once.
- The host-unification 301s (apex canonical) must survive — a second CDN that serves `www` or `pages.dev` directly would re-split the SEO/AdSense host the 27 Nov unification fixed.

---

## Path 5 — Dedicated media: when files get their own service

### Current state

- There is no media service. See Path 2 for the inventory: ~18 MB in `public/`, 15.4 MB of wasm in `dist/assets`, no video/audio, no user images, no model file.
- The closest thing to a media pipeline is the client-side tooling: ONNX bg-remover, Tesseract OCR, PDF tools — all run in the browser, no server processing.

### Trigger

- **Any one of:** the first feature that stores user-generated media at volume (student uploads, teacher documents, book covers, profile photos); the first video/audio feature; total media passing **~100 MB** served per deploy; or repeated 25 MiB asset-limit pressure (Path 2 trigger firing more than once).

### Options

- **5A — R2 as the media origin (proposal; same target as Path 2B, media-specific).** Public media (covers, PDFs, model files) on R2 behind the apex or a media subdomain; private/user media behind signed URLs or the existing Firebase Storage path (Path 2A) where per-user rules matter. R2's no-egress-fee shape is what makes it the zero-budget candidate — verify the free tier at build time, since Cloudflare's free allowances change.
- **5B — Firebase Storage for user media, R2 for public media (proposal).** Split by access control, not by file type: anything needing "only this user / only admins may read it" goes to Storage (Firebase-Auth-aware rules); anything public and large goes to R2. This is the most likely end state if both upload types grow.
- **5C — Transcoding/processing service (proposal — deferred).** If video ever needs transcoding or images need thumbnails, that is a Worker + R2 pipeline (or a paid service later). No such need exists today; do not build it speculatively. Client-side processing (already the pattern for bg-removal/OCR/PDF) stays the default while it fits in the browser.

### What must not change (Path 5)

- Existing public URLs (product PDFs, logos, og-image) — see Path 2 invariants.
- No user media may be public by default. Every new media path starts private/denied and is opened deliberately, with the rule written down next to the bucket.
- Alt text / Bangla filenames / SEO metadata for any media that becomes public must travel with the file — a media move that drops metadata degrades search and accessibility silently.

---

## Path 6 — Paid AI when affordable

### Current state

- One provider, one model: Gemini `gemini-3.5-flash-lite` via the AI Proxy Worker (`workers/ai-proxy/wrangler.toml`); assumed ~1,500 requests/day free tier (assumed, not verified — baseline §6; `src/lib/aiProviders.ts:46` still cites "Gemini 2.5 Flash"). Client-side: 10 questions/user/day + 20-entry cache (`src/lib/aiQuota.ts`). Fallback providers are described but not built (Groq primary fallback, OpenRouter second; OpenAI/Anthropic marked `not-free`).
- Failure mode today: when the 1,500/day is gone, every user gets the friendly quota message and the offline tools carry the experience. There is no paid fallback and no way to buy more quota for a day.

### Trigger

- **Any one of:** sustained AI demand above ~1,200 calls/day for 7 days (80% of the assumed free tier — measure it first; the count does not exist today, baseline §6.3); repeated user-visible `quota-exhausted` days (two or more in a month); or the owner deciding that AI is a revenue-supporting feature worth a defined monthly budget (not a traffic number — a business decision).
- **Do NOT trigger on:** one viral day, or on the existence of a paid tier. The free tier plus caching is the design; paying is for sustained demand, not for a spike.

### Options

- **6A — Free fallbacks first (named in repo, not built).** Add Groq as the second provider in the Worker ("a second secret (`GROQ_API_KEY`) + one branch in `src/index.ts`" — `workers/ai-proxy/README.md`): when Gemini returns 429, try Groq (free, 1,000 req/day, 30/min per `src/lib/aiProviders.ts:55`). The client already accepts a `groq` provider in replies, so no UI change is needed. OpenRouter `:free` models (50/day without credit) are the third rung. This roughly doubles free capacity before any money is spent — but each provider's free tier is itself a shared daily pool with its own abuse surface, and each needs its own key as a Worker secret.
- **6B — Same-provider paid tier (proposal).** Gemini paid tier (or the equivalent for whichever provider is primary) with a hard monthly budget cap set in the provider console + a budget alert. The owner approval gate (`cost-subscription`) applies; the amount must be stated before it is enabled, per `DEPLOY.md` §1.
- **6C — Per-user paid AI / quota top-up (proposal — business decision, not infra).** Only if the owner wants it: paying users get a higher daily limit. This needs server-side per-user quota (which needs shared state — Path 3A) and a payment flow (the store's bKash/Nagad TrxID flow is manual; a real top-up flow is a product decision, not an infra patch). Do not build 6C as an infra response to a quota spike.
- **Guardrails that apply to 6A–6C:** keep the 10/day/user client limit and the 20-entry cache (they are what make any tier last); keep the 1,024 max-output-tokens cap and the 2,000-char input cap; keep "quota-exhausted is a friendly message, never an invented answer"; never log message text; never send identity to a provider (the Worker already rejects identity fields — `workers/ai-proxy/src/helpers.ts`).

### What must not change (Path 6)

- The offline tools must keep working with no AI at all. AI is an enhancement on top of 282 deterministic tools, never a dependency — a provider outage or a billing failure must degrade to the quota message, never to a broken page.
- No API key in the client or the repo, on any tier. Paid or free, the key lives only as a Worker secret.
- The honest quota message and the "try again tomorrow" behaviour must survive any paid tier — a paid tier raises the ceiling; it does not remove the ceiling or the message.

---

## Business-logic independence from one provider

This is the property every path above is trying to preserve, and it is only partly true today:

- **True today:** the AI layer (provider descriptors + Worker boundary — `src/lib/aiProviders.ts`, `workers/ai-proxy/`); the static content layer (question banks, guides, prerendered HTML are plain files); the backup format (`BACKUP_VERSION = 1` JSON, restorable in principle without Firebase).
- **Not true today:** the data layer (80 files import Firestore directly; no repository abstraction); auth (Firebase Auth throughout); rules (Firestore Security Rules encode authorisation that would have to be re-implemented anywhere else).
- **The cheapest independence to buy, before any migration:** introduce a thin data-access boundary for the *new* code first (one module that owns `collection()`/`query()` construction for the collections it touches), and extend the static-JSON pattern for reference data (Path 1B). A full abstraction retrofit of 80 files is not justified until a migration is actually triggered — but every new Firestore call site should go through the boundary once it exists, so the next migration starts from fewer than 80 files.
- **The test for independence:** "could this module run against a different store with only its data-access file changed?" Today the answer is yes for AI, static content, and backup — and no for everything in `src/lib/job*`, `src/lib/nu*`, `src/lib/qpg*`, `src/lib/progress.ts`, `src/lib/bookmarks.ts`, and the other Firestore-coupled modules. That list is the migration's real scope, and it is why Path 1C is recorded as the highest-churn option.

---

## Invariants — what must NOT change during ANY migration

These apply to Paths 1–6 equally. A migration plan that violates one is not ready.

1. **Data.** No user data lost: accounts, progress, attempts, bookmarks, orders, complaints, referrals, newsletter subscriptions, and the question banks (draft banks recounted 18 Dec 2026: Job 17,929 + Admission 11,963 draft questions, plus the 208 published — counts to re-verify at migration time). Every migration ships with a backup taken immediately before it (restore-tested — see Precondition 3) and a row/document-count reconciliation after it.
2. **URLs.** No public URL changes without a 301 from the old URL: page routes (`/bn/...`, `/en/...`), tool slugs (282), product/store URLs, sitemap URLs (2,229), and download links. The 30 Nov real-404 work in `functions/[[path]].js` exists precisely because dead URLs linger in search — a migration must not create new ones.
3. **User progress.** A student's progress, attempts, bookmarks, streaks, certificates, and verification IDs must survive byte-for-byte in meaning. A migration that resets progress, orphans attempts, or invalidates certificates/QR verification IDs (`/verify/:id`) is a failure even if the site stays up.
4. **Auth continuity.** Users must not be forced to re-register or lose their accounts. Any auth move preserves UIDs (or a verified UID mapping) and the role model (owner/admin/moderator/teacher/student/guardian).
5. **Free-to-use promise.** Features that are free today stay free through a migration. A migration may add an optional paid tier (owner decision, Path 6C) but may not put an existing free feature behind a payment.
6. **Language and content honesty.** Bangla-first content, the 8-language routing (`bn en hi ar es pt fr id`), and the Verified-vs-Practice labelling must survive unchanged. A migration must not re-label unverified questions as Verified, and must not drop a language.
7. **Zero-budget posture until the owner changes it.** No migration step may introduce a charge without the owner approval gates (above) and a budget alert created first. "The migration needed it" is not approval.
8. **Rollback plan.** Every migration ships with its way back written down before it starts: the previous deploy, the previous backup, and the condition that triggers the rollback (e.g. error rate, missing data, broken logins) — not decided after something breaks.

## Suggested order (if triggers fire)

1. Instrument (§"Precondition") + restore-test the backup — before anything else.
2. Path 1B (more static/reference data) and Path 6A (Groq fallback) — both $0, both reduce pressure without a billing decision.
3. Path 1A (Blaze + budget alert) when the read/write triggers fire sustained — the smallest change that removes the hard ceiling.
4. Paths 2B/5A (R2 media) when a media trigger fires.
5. Path 3A (shared state for a true AI cap) when AI demand triggers fire.
6. Paths 1C / 4C / 6C only on their own, separate, owner-decided triggers — never as a response to a single spike.

## Open items (for the parent agent, not decided here)

- The WhatsApp Worker deployment status conflict: `workers/whatsapp/README.md` says NOT DEPLOYED (29 Nov 2026); standing context says the Worker is live with webhook verified but inbound failing. Path 3 assumes the README; the live status needs one verified check before any WhatsApp migration is planned.
- The Pages request-limit number is not stated anywhere in the repo; add it to the quota list when known (Path 4 trigger depends on it).
- `team/scalability-10k-report.md` is cited by `vite.config.ts` but does not exist in this branch — its measurements (vendor-chunk splitting) cannot be checked; if the file exists elsewhere, link it here.
- The Gemini free-tier figure (~1,500 req/day) and model name (2.5 Flash in `aiProviders.ts` vs `gemini-3.5-flash-lite` deployed) disagree — reconcile before setting the Path 6 trigger threshold.
