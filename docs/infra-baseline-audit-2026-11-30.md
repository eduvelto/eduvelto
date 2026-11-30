# Eduvelto — Infrastructure Baseline Audit vs the Owner's "CRITICAL INFRASTRUCTURE & ZERO-COST REQUIREMENTS" Brief

- **Date:** 30 Nov 2026
- **Branch / commit audited:** `main` at `ce594f3` (`~/workspace/eduorbit/merge-locale-fix`)
- **Scope:** read-only audit (grep + file reads). No source file was edited, nothing built, committed or pushed.
- **Working-tree note:** the tree is dirty at audit time, including an **uncommitted** change to `functions/[[path]].js` (the 30 Nov real-404 fix). Findings below describe the files as read on 30 Nov 2026, including that uncommitted change.
- **What was NOT verified live:** no live HTTP checks were run in this audit (no browser). Live statuses below are quoted from in-repo records (READMEs, comments, `src/lib/ceo.ts` constants) and are marked as such. The AI Proxy Worker's "verified HTTP 200 today" comes from the task brief, not from this audit.
- **No secrets were read or pasted.** Where a file contains a credential placeholder or a public-by-design client key, only its existence/shape is reported, never its value.

## Verdict key

- **COMPLIANT** — the brief's requirement is met by what exists today.
- **PARTIAL** — partly met; a named gap remains.
- **MISSING** — no implementation exists today.

## Spark quotas the whole audit is measured against

From `DEPLOY.md` §4 ("verified 20 Nov 2026") and `src/lib/usage.ts` `QUOTAS` (same numbers):

| Quota | Limit |
|---|---|
| Firestore reads | 50,000/day |
| Firestore writes | 20,000/day |
| Firestore deletes | 20,000/day |
| Firestore stored data | 1 GiB |
| Firestore egress | 10 GiB/month |
| Firebase Hosting transfer | 360 MB/day |
| Firebase Hosting storage | 10 GB |
| Auth | 50,000 MAU |

**Stale-quota warning (matters for §2):** the two Hosting rows are Firebase Hosting quotas. Hosting moved to Cloudflare Pages (free) on 27 Nov 2026, and `public/_headers` states `firebase.json` headers "do NOT apply on Pages". The 360 MB/day transfer cap therefore almost certainly no longer binds — but no file in the repo re-states the binding caps for the Pages era. `DEPLOY.md` §4 still documents the Firebase Hosting deploy flow (`npx firebase deploy --only hosting`) and has not been updated for Pages. The binding caps today are most plausibly: Firestore reads/writes/egress/storage, Auth MAU, Workers/Pages Functions request limits, and the Pages 25 MiB single-asset limit — but that list exists nowhere as a single current statement.

---

## §1 — Zero budget: what paid assumptions exist anywhere?

**Verdict: PARTIAL** — the $0 posture is explicit and heavily guarded in code, but there are four paid-adjacent exposures that are undocumented as costs, plus one stale deploy doc.

### What complies

- **No-billing rule is written down and gated in-app.** `DEPLOY.md` §1: "Never activate billing / Blaze, never add a payment method, never buy credits, a domain, or an API key without the owner's explicit approval. The Firebase project stays on the **Spark (free) plan**." `src/firebase-config.ts:4`: "Project: Eduvelto — project ID `eduvelto` (Spark plan, no billing)."
- **Owner-approval gates exist in the UI.** `src/pages/CeoApprovalsPage.tsx:50-90` lists approval items: `paid-service` (any paid service/billing), `firebase-upgrade` (Spark → Blaze or any other plan), `cost-subscription` (any cost/subscription/purchase), `production-deploy`, `db-migration`. `src/lib/admin.ts:1346-1347` states Blaze "is needed at scale — only from the Firebase console, with your payment. Billing cannot change from the dashboard." `src/lib/ceo.ts:211,367` hard-codes `serverCost: { usdPerMonth: 0, blazeEnabled: false }` and renders "Spark (ফ্রি) — Blaze চালু হয়নি" (`src/components/OwnerSummarySection.tsx:129-130,171`).
- **Blaze-gated capabilities are deliberately NOT built.** `workers/ai-proxy/README.md:77-79`: "Cloud Functions need the Blaze (pay-as-you-go) plan… Blaze needs a card the owner does not have. Cloudflare Workers free tier needs no card, which is why the proxy lives here, not in Firebase." `src/lib/rateLimit.ts:3-4`: "Server-side rate limiting needs Cloud Functions, which needs Blaze." `src/lib/pushNotifications.ts:2`: "push with manual Firebase console sends — no server, no Blaze, $0." `src/lib/jobQuestions.ts:38`, `src/lib/jobEngine.ts:19`: server-side scoring needs Blaze — "no approval, ৳0 budget". `docs/restore-runbook.md:188-189`: managed scheduled exports are Blaze-only; manual console export needs no Blaze.
- **No paid dependency, no billing API call, no subscription code in the app.** `package.json` has no paid service dependency (only `firebase@11.10.0`, `onnxruntime-web`, `tesseract.js`, `pdfjs-dist`, `docx`, `jspdf`, `xlsx`, etc. — all client-side libraries with no per-use charge). Grep for `stripe|paypal|shopify` in `src` returns only false positives (`stripExif`, "striped" table styles). No `setBilling`/`enableBilling`/auto-upgrade call exists anywhere (see §7).
- **All third-party APIs used are keyless/free-tier by design.** Gemini via the AI Proxy (free tier, no card — §6); MyMemory translation `src/lib/tools/translateApi.ts:1-3` ("FREE, no key"); Open-Meteo weather `src/lib/tools/weatherApi.ts:1-3` ("FREE, no key"); Google Fonts (index.html:56-59).

### Paid-adjacent exposures (the gaps)

1. **WhatsApp Business Cloud API — Meta per-conversation pricing is never mentioned anywhere in the repo.** Grep for `per-message|per.message|conversation pric|whatsapp.*cost|template.*cost` across `workers/`, `src/`, `team/` returns **zero hits**. The WhatsApp Worker (`workers/whatsapp/`, 732-line `src/index.ts`) sends template messages (`eduvelto_store_receipt`, `eduvelto_incoming_alert`, `eduvelto_daily_update` — `workers/whatsapp/wrangler.toml`) and auto-forwards every inbound message to the owner's personal WhatsApp. Broadcasts are correctly disabled (`BROADCAST_ENABLED = "false"`). But if/when the number goes live, Meta charges per conversation; no file states the rate, the free-tier conversation allowance, or a spend guard. This is a real future billing surface with no cost note.
2. **Gumroad store — third-party fees, manual money flow.** `src/lib/store.ts:3-4,76-144`: 4 products sold in BDT via bKash/Nagad + manual TrxID check, with Gumroad (`https://bindoorah.gumroad.com/l/...`, 4 URLs) as the USD/international option. Gumroad takes a fee on every sale; no file states it. Revenue, not infra cost — but it is the only live money flow touching the site, and its fee/cost treatment is undocumented.
3. **AdSense — revenue-side, approval-gated.** `index.html:89` carries the `google-adsense-account` meta tag (`ca-pub-6571267788512484` — value not reproduced here beyond noting the tag exists); `src/lib/ads.ts` / `src/lib/adsConfig.ts` gate all placements off until approval and IDs are set. AdSense is in review (per standing context); no cost, but the account is the one Google-side billing/revenue identity and its approval state is not tracked in code.
4. **Stale deploy doc.** `DEPLOY.md` §§2–4 still describe Firebase Hosting deploys and Firebase Hosting quotas as if they were live. A future operator following it would deploy to the wrong host. (Also §3.)

### Evidence counts

- `blaze` mentions in `src + workers + functions + scripts + docs`: 19 (all are "Blaze NOT enabled / needs owner approval" statements, not usage).
- `firebase.json` contains **no** `functions` section and no billing reference (verified by parse: keys are only `emulators`, `firestore`, `storage`, `hosting`).

---

## §2 — Traffic goals 10K → 1M+/day: what breaks first?

**Verdict: MISSING (for 10K+/day); PARTIAL for current low traffic** — the binding cap is already quantified in-repo, and it fails long before 10K/day. Nothing in the architecture breaks from *capacity* (no server to crash); everything breaks from *free-tier counters*.

### The binding numbers (from `team/read-reduction-2026-11-22.md`, emulator-measured)

- Typical visit costs **~25–35 Firestore reads** (after the 22 Nov read-reduction fix; before it, a single Honours dashboard visit cost 638 reads).
- 50,000 reads/day therefore covers **~1,400–2,000 visits/day**.
- ~1,000 visitors ≈ 25–35k reads (fits). ~2,000 ≈ 50–70k (at/over the cap). **~10,000 ≈ 250–350k reads — fails.** A lakh (100,000) ≈ 2.5–3.5M reads — "fails no matter how efficient the reads are."
- The report's own conclusion: "**the free tier CANNOT handle lakhs of visitors.** That scale needs Blaze (card; ~$0.06/100k reads)."

### What breaks first, in order

1. **Firestore reads (50k/day) — first.** At 25–35 reads/visit the cap binds at roughly 1,400–2,000 visits/day. This is the hard ceiling for any traffic goal above ~2K/day. Evidence it has already bitten: `src/lib/content.ts:392` and `src/lib/exams.ts:233` document `getCountFromServer` failing live with `resource-exhausted`; `src/lib/ceo.ts:140-160` records backup count queries returning HTTP 429 (`:runAggregationQuery`) on 24–25 Nov 2026; `team/read-reduction-2026-11-22.md` opens with "The site hit the 50,000/day Spark read quota on 22 Nov evening (backup export failed with HTTP 429)."
2. **Firestore writes (20k/day) — second, via the visitor counter.** `src/lib/visitCounter.ts` writes **one doc write per unique visitor per day** (`dailyStats/<YYYY-MM-DD>`, `increment(1)`, localStorage-guarded). At 20k unique visitors/day the write cap binds — before reads do for a mostly-browsing audience, and it also competes with every login-gated write (progress, attempts, bookmarks). A backup restore also burns writes (restore stops on the first quota error — `src/lib/backup.ts:656-727`).
3. **Firestore egress (10 GiB/month) — third, unmeasured.** No file measures current egress. Quiz docs embed full `questions` arrays; the read-reduction report notes one quiz Tests page still transfers ~74 KB for 20 quiz docs. At scale, egress — not reads — can become the binding meter, and there is no egress telemetry in the repo (§8).
4. **Workers / Pages Functions free tier (100,000 requests/day, no card — per the comments in both `workers/*/wrangler.toml`).** The AI Proxy and every Pages Function request count here. At 10K visits/day with the catch-all Function firing per extensionless request (§3), this is ~10K+/day of Function invocations before AI/WhatsApp traffic — fits at 10K, binds well before 1M.
5. **Pages single-asset limit (25 MiB)** — not a traffic cap, but a deploy cap that already bit twice (see §3). Total `dist/` is **197 MB / 5,049 files** (measured 30 Nov 2026); every push redeploys it.
6. **Auth MAU (50,000)** — binds only if login-gated usage grows; reading/exams require login, so MAU grows with active users, not raw visits.

### What does NOT break from traffic

- Static serving: 4,615 prerendered HTML files + hashed assets with `Cache-Control: public, max-age=31536000, immutable` (`public/_headers`) ride the Cloudflare CDN; repeat visits cost ~0 transfer. Guest homepage costs **0 Firestore reads** (read-reduction report table).
- No server process exists to crash or to need horizontal scaling; the failure mode is quota denial (reads stop until daily reset ~midnight Pacific per `DEPLOY.md` §4 / ~14:00 Dhaka per the read-reduction report), not downtime of the static site.

### Scale evidence already in-repo

- `scripts/scale-10k-test.mjs` (552 lines) — emulator-only query-shape test at 100/500/1,000 seeded users, projecting to 10k; explicitly "proves the query SHAPES and the read/write counts, not production latency." No results file exists in this branch (`team/scale-10k-test-progress.log` is absent; results went to `/tmp/scale-10k-results.json`, which does not persist).
- `vite.config.ts:80-100` cites measured vendor-chunk splitting "in the scalability report (`team/scalability-10k-report.md`)" — **that file does not exist** in this branch. The measurement it cites cannot be checked.

---

## §3 — Static-first: which requests still go through Workers/Functions?

**Verdict: PARTIAL** — the site is overwhelmingly static, but the catch-all Pages Function fires on **every** extensionless request, and three other Function/Worker paths exist. Two of the four could be static or removed; the Function also shadows `_redirects`.

### Inventory of non-static request paths

| Path | What runs | Could it be static? |
|---|---|---|
| `functions/[[path]].js` (375 lines, incl. uncommitted 30 Nov real-404 fix) | Catch-all Pages Function: host-unification 301 (`www.eduvelto.com`, `eduvelto.pages.dev`, `www.eduvelto.pages.dev` → apex, lines 250-259), duplicate-tool 301s, prerendered-file lookup (`ASSETS.fetch`), SPA fallback / real 404 | **No — but it is the leak.** It runs on *every* extensionless request (every page view, every bot hit) because it must do the host check + prerender lookup + known-route 404 logic. `public/_redirects` (28 Nov note) states the Function "intercepts every request BEFORE _redirects rules are evaluated, so rules added here do NOT fire." The prerender lookup is a second `ASSETS.fetch` subrequest per hit. This is the single biggest "could be cheaper" surface: host redirects could live in Pages/Cloudflare dashboard rules and the prerender lookup is Pages' native behaviour — but neither is configured that way today. |
| `functions/speedtest-upload.js` (30 lines) | `POST /speedtest-upload` — reads and discards the body, returns byte count | **No (by design)** — an upload-speed probe inherently needs a server endpoint. Tiny, stateless, no storage. Called only by `src/pages/tools/InternetSpeedTestTool.tsx:73`. |
| `functions/api/whatsapp/{_auth,send,status,broadcast}.js` (172 lines) | Admin-only proxy: verifies the caller's Firebase ID token against Firestore REST (`_auth.js`: `FIRESTORE_BASE = .../projects/eduvelto/...`), then calls the WhatsApp Worker with the shared secret | **No** — it exists precisely so the browser never holds the WhatsApp token/Worker secret. But note: every admin WhatsApp action costs one Function invocation + one Firestore REST read + one Worker call. |
| `workers/ai-proxy` (`src/index.ts` 178 lines + `helpers.ts` 274 lines) | `POST /api/chat` → Gemini | **No** — the key must live server-side. See §6. |
| `workers/whatsapp` (`src/index.ts` 732 lines) | WhatsApp webhook + send/receipt/broadcast | **No** — Meta requires a webhook endpoint. **Status conflict:** `workers/whatsapp/README.md` says "**NOT DEPLOYED** (29 Nov 2026). No token exists yet and nothing has been sent." Standing context elsewhere says the Worker is live with webhook verified but inbound failing. This audit did not resolve the conflict live; the README is the in-repo record. |

### What is already static (compliant)

- **4,615 prerendered HTML files** in `dist/` (measured), sitemap **2,229 URLs** (`public/sitemap.xml` and `dist/sitemap.xml` agree), 282 tool pages (`grep -c "slug: '" src/lib/toolsMeta.ts` = 282).
- **Question banks are static JSON, zero Firestore reads:** `public/practice-questions/` (8.5 MB), `public/verified-questions/` (192 KB), fetched by `src/lib/practiceQuestionChunks.ts` / `src/lib/verifiedQuestionChunks.ts` (`fetch('/practice-questions/...')`). The QPG pool is a static in-bundle pool (`src/lib/questionPaperCache.ts`: "TODAY the loader reads the static verified pool (QPG_VERIFIED_POOL — zero Firestore reads at all)").
- **Book search index is a static JSON** (`public/book-search-index.json`, 28 KB; built by `scripts/build-book-search-index.mjs`).
- **Tools are browser-side:** 282 tools run client-side (incl. ONNX bg-remover, Tesseract OCR, PDF tools via `pdfjs-dist`/`pdf-lib`/`qpdf` wasm). External calls are only the two keyless APIs in §1 (MyMemory, Open-Meteo) and the AI Proxy.
- **Dead config to remove/refresh:** `firebase.json` hosting section (71 rewrites, 55 redirects) **does not apply on Pages** — `public/_headers` says so explicitly ("firebase.json headers do NOT apply on Pages — this file is the live one"). `docs/www-to-apex-redirect.md` still says the www→apex redirect "is a Firebase Hosting console action" and "this branch ships none" — superseded by the `[[path]].js` host unification of 27 Nov 2026. Both files are stale and will mislead the next operator.

### Pages limits already enforced in-repo

- `scripts/check-dist-size.mjs` (runs as `postbuild` and at the end of `build:pages`) **fails the build** if any `dist/` file exceeds the Pages 25 MiB single-asset limit. Largest asset today: `dist/assets/ort-wasm-simd-threaded-*.wasm` at **14.16 MB** (the 29.5 MB jsep wasm was fixed 27 Nov by using the `/wasm` subpath — `src/lib/__tests__/tools/bgRemoverWasmFix.test.ts`). Next largest: `dist/speedtest.bin` 4.00 MB, `dist/assets/index-*.js` 3.32 MB. No total-size guard exists (dist is 197 MB).

---

## §4 — Firebase optimisation: reads / writes / listeners / polling

**Verdict: PARTIAL** — the read-reduction work is real and measured, there are **zero live realtime listeners**, and session caching exists; but 141 `getDocs` call sites remain, 9 files have `getDocs` with no `limit()` in the file, `getCountFromServer` is known-broken live, and per-visit write costs are unmeasured. (Worker J owns the fixes; this section names files only.)

### Counts (measured 30 Nov 2026, `src/` excluding tests)

| Operation | Call sites | Files |
|---|---|---|
| `getDocs` | 141 | 37 |
| `getDoc(` | 78 | — |
| `onSnapshot` | **0 live** (5 hits, all comments stating "NO onSnapshot") | — |
| `setDoc` / `addDoc` / `updateDoc` / `deleteDoc` | 84 | 30 |
| `collection(` | 155 | — |
| `query(` | 104 | — |
| `limit(` | 78 occurrences | — |
| `getCountFromServer` | 15 | — |
| `writeBatch` | used in `guardian.ts`, `jobMock.ts`, `jobPractice.ts`, `ownerMfa.ts`, `profile.ts`, `qpgFirestore.ts` | — |

### Listeners — compliant

- **No `onSnapshot` anywhere in live code.** The 5 grep hits are header comments in `src/lib/jobCircularsData.ts`, `src/lib/jobDashboardData.ts`, `src/lib/jobPlannerData.ts`, `src/lib/jobWrongAnswersData.ts`, `src/lib/opportunitiesData.ts`, each stating "One-shot getDoc/getDocs only — NO onSnapshot (read costs / reconnect churn)". The `src/lib/content.ts:3` header states the same policy: "One-time reads only (getDoc / getDocs, no realtime listeners)".

### Polling — compliant, with one nuance

- `setInterval` in `src/lib` is only in `src/lib/activeStudyTime.ts`, whose header states "segments, never a running setInterval" and "the clock writes NOTHING itself" — flush happens on navigation/submit only. The other 99 `setInterval`/`setTimeout` hits are UI timers (Pomodoro, Stopwatch, ExamCountdown, QuizStopwatch, WorldClock, exam pages' countdowns) — no Firestore polling. **No dashboard auto-refresh interval exists** (`setInterval` grep over `src/pages/Admin*.tsx`, `src/pages/Ceo*.tsx`, `src/components/*` returns nothing except UI timers). No polling fetch loop exists anywhere in `src/lib`.

### Caching — partial, good bones

- `src/lib/cache.ts` — in-memory session cache + in-flight dedupe, TTL 10 min (`DEFAULT_TTL_MS`), only for reference lists (`books:published`, `directory:published`, `quizzes:published`); explicitly never caches per-user data and never persists to localStorage.
- `src/lib/mockExamCache.ts` — IndexedDB bundle cache (question text + options only, **never the answer key**), versioned cache keys.
- `src/lib/questionPaperCache.ts` — sessionStorage chapter-question cache, version `v2`, keyed per chapter.
- `src/lib/rateLimit.ts` — client-side `dedupeInFlight` + `throttle` (header: "Server-side rate limiting needs Cloud Functions, which needs Blaze").
- Read-reduction results (emulator-measured, `team/read-reduction-2026-11-22.md`): class dashboard 638 → 21–30 reads; class index 609 → 5; subject page 609 → 20; homepage guest 0 reads. Loader-maintained stats docs (`leaderboardSnapshots/classStats-*`) are the mechanism; **activation depends on those docs existing live** (written by `scripts/write-class-stats.mjs`, ~1,623 live reads + 5 writes per run) — the code falls back to full-list reads when a stats doc is missing, so a missing/stale stats doc silently restores the old cost.

### Remaining read/write risks (for Worker J — named, not fixed)

1. **9 files contain `getDocs` with no `limit()` literal in the file** (each needs individual verification — some may bound via a helper/cap elsewhere): `src/lib/bookmarks.ts`, `src/lib/guardian.ts`, `src/lib/jobDashboardData.ts`, `src/lib/jobPlannerData.ts`, `src/lib/jobQuestionPools.ts`, `src/lib/jobWrongAnswersData.ts`, `src/lib/teacherChanges.ts`, `src/lib/mockExam.ts`, `src/lib/storeAdmin.ts`. Notable: `src/lib/guardian.ts:388` reads the whole `parentLinks` collection (`getDocs(collection(db, 'parentLinks'))`); `src/lib/exams.ts:401` reads a whole `quizAttempts` subcollection without a visible limit.
2. **`getCountFromServer` fails live.** Documented in `src/lib/content.ts:392`, `src/lib/exams.ts:233`, `src/pages/DirectoryPage.tsx:150`, `src/pages/LibraryPage.tsx:155` ("getCountFromServer fails on live Firestore (resource-exhausted)") — so totals are served from stats docs or omitted, and admin counts (`src/lib/ceo.ts:52`, `src/lib/admin.ts:1277-1278`) return null on quota exhaustion. The backup preflight counts hit HTTP 429 on 24–25 Nov (`src/lib/ceo.ts:140-160`).
3. **Per-visit write cost is unmeasured.** `visitCounter` (1 write/unique visitor/day) + login-gated writes (progress, attempts, bookmarks, `jobPractice`/`jobMock` batched submits) have no per-visit write budget analogous to the 25–35 reads/visit figure. At 20k writes/day the write cap binds at 20k unique visitors/day even if reads were free.
4. **Backup itself is a heavy reader.** `BACKUP_COLLECTIONS` in `src/lib/backup.ts:121` now has **95 entries** (counted 30 Nov 2026); the last successful backup counted 7,105 docs (`src/lib/ceo.ts`, previous success 24 Nov 08:11) — a full export costs ~1 read/doc, i.e. ~14% of a day's read quota, plus `getCountFromServer` preflight calls. `docs/restore-runbook.md` §1.1 still says 82 (in-app) / 84 (scripted) collections — the runbook count has drifted from the code (95). Two collections (`directMessages`, `follows`) are exportable only via the scripted REST path, never in-app (`src/lib/backup.ts:307-349`).
5. **Rules file is near its size ceiling.** `firestore.rules` is 322,447 bytes with comments / 179,472 stripped; the read-reduction report notes the compiled-rules margin was only ~1,138 bytes at the time. Every new collection rule (e.g. for a migration) must fit that margin — `scripts/strip-firestore-rules-comments.mjs` exists for that reason. 39 composite indexes in `firestore.indexes.json`.

---

## §5 — R2 for media: what media exists, where is it served from now?

**Verdict: MISSING** — R2 does not exist anywhere in the project (zero real mentions). All media is served from Cloudflare Pages as part of the 197 MB `dist/`, plus one pending Firebase Storage path. That is fine at current scale and is the thing to migrate first when media grows.

### R2 status

- Grep for `r2` / `object storage` / `S3` across `src/`, `workers/`, `functions/`, `scripts/`, `docs/` returns **no real hits** (only false positives: `r2` inside variable names, `attempt({id:'r2'…})` in tests, quadratic-formula `r2` in maths tools). No R2 bucket, no R2 binding in either `wrangler.toml`, no R2 code, no R2 doc.
- The only forward-looking mention is in `scripts/check-dist-size.mjs:114`: "Move oversized assets to R2 (or exclude them from the build) — Pages will reject this deployment."

### Media inventory today (all served from Pages, same origin)

| Media | Location | Size | Notes |
|---|---|---|---|
| Logos / favicon / og-image / founder photo / PWA icons | `public/logo.png` (144 KB), `logo-white.png` (120 KB), `symbol.png` (184 KB), `favicon.*`, `og-image.jpg` (56 KB), `founder-photo.jpg` (80 KB), `public/icons/` | ~1 MB | Static, hashed or 1-day cached (`public/_headers`: images 86400s) |
| Store product PDFs (4) | `public/products/p3/p5/p7/p8-*.pdf` | 2.2 MB total | Gated downloads (TrxID); served from Pages |
| Practice-question JSON | `public/practice-questions/` | 8.5 MB | Data, not media, but the largest `public/` directory; fetched as JSON |
| Verified-question JSON | `public/verified-questions/` | 192 KB | Static JSON |
| pdf.js standard fonts | `public/pdfjs-standard-fonts/` | 800 KB | 4× `.pfb` + 4× `.ttf` |
| Speed-test payload | `public/speedtest.bin` | 4.0 MB | Deliberately downloaded by the speed-test tool (`InternetSpeedTestTool.tsx:52`, `cache: 'no-store'`) — every speed test burns 4 MB of Pages bandwidth |
| WASM (bg-remover + qpdf) | `dist/assets/ort-wasm-simd-threaded-*.wasm` 14.16 MB, `qpdf-*.wasm` 1.27 MB | 15.4 MB | Bundled, not in `public/`; the 14.16 MB file is the largest single asset and the closest to the 25 MiB Pages limit |
| Book/library images | **None in repo** | — | No book-cover or user images are stored; covers are 3D-style SVG (per standing context) |
| Video / audio | **None in repo** | — | No `.mp4`/`.mp3` in `public/` or `dist/` |
| AI model file | **Missing** | — | `src/lib/tools/bgRemoverOnnx.ts:35` expects `/models/bg-remover-v1.onnx`; `public/models/` **does not exist**. The tool falls back to the simple remover with an honest "model not available" message. No model binary is committed anywhere. |

### The one non-Pages media path (pending)

- **Firebase Storage is NOT enabled** (task brief; confirmed by the code shape): `storage.rules` is committed (29 Nov 2026, Digital Store complaints only — one writable path `store-complaints/<product>/<file>`, jpg/png, max 5 MB, create-only, admin-only read, everything else denied). `src/firebase.ts` wires `getStorage(app)`; `src/lib/store.ts:453` (`uploadBytes`) and `src/lib/storeAdmin.ts:97` (`getDownloadURL`) are the only Storage call sites. `src/firebase-config.ts` notes the bucket is `eduvelto.firebasestorage.app`. Enabling it is an owner console action (per brief) — until then complaint-proof uploads cannot work, and there is no other user-uploaded media path at all.

### Implication

Media is not the current bottleneck (total ~18 MB in `public/`, ~32 MB in `dist/assets`). The migration trigger is not today's volume but the first user-generated or large-file need: complaint photos (Storage, pending), the bg-remover ONNX model (~tens of MB, currently absent), any book-cover/user-avatar/video feature. Any of those landing in `dist/` would push toward the 25 MiB single-asset wall and bloat every deploy (197 MB already).

---

## §6 — AI cost protection: quotas / caching / limits

**Verdict: PARTIAL** — client-side protection is thorough and honest; server-side protection is a thin per-IP rate limit with no global cap, no shared state, and no response caching. The free-tier arithmetic only works while traffic is low.

### What exists

**Server side — `workers/ai-proxy/` (live at `https://eduvelto-ai-proxy.eduvelto.workers.dev` per `workers/ai-proxy/README.md` and `workers/ai-proxy/src/index.ts:8`)**

- CORS allowlist: only `https://eduvelto.com`, `https://www.eduvelto.com`, `https://eduvelto.pages.dev` (present-but-foreign Origin → 403; missing Origin allowed as a server/curl client).
- Rate limit: **20 requests/minute per client IP**, in-memory sliding window **per Worker isolate** (`src/index.ts:27-65`). The file itself warns: "the free tier has no shared store, so the limit is per isolate, not global: a burst spread across many isolates can exceed 20/min in total."
- Validation: max 20 messages, max 2,000 chars each (`helpers.ts`: `MAX_MESSAGE_CHARS = 2000`, `MAX_HISTORY_MESSAGES = 20`); written-feedback context max 2,000 chars per field, 1–7 rubric dimensions, identity fields (`uid`/`name`/`email`/`phone`) rejected outright.
- Reply cap: `generationConfig: { maxOutputTokens: 1024 }`; upstream timeout 25 s; **one** retry on 429/5xx only.
- Gemini 429 → HTTP 429 `{ error: 'quota-exhausted' }` so the UI can say so; no message text is logged or stored.
- Model: `gemini-3.5-flash-lite` (`workers/ai-proxy/wrangler.toml` `[vars] MODEL`). **Discrepancy:** `src/lib/aiProviders.ts:46` free-facts still say "Gemini 2.5 Flash allows about 1,500 requests/day" — the model name and the quota figure do not match the deployed model; the 1,500/day figure is labelled "varies by model" and is assumed, not measured.
- Key handling is correct: key lives only as a Worker secret (`wrangler secret put GEMINI_API_KEY`), never in the repo or the client (`wrangler.toml` comment; `src/lib/aiProviders.ts` header: "It holds NO API key, NO secret").

**Client side — `src/lib/aiQuota.ts` (278 lines) + `src/lib/aiProviders.ts` (224 lines)**

- **Per-user daily limit: 10 AI questions/day**, shared across all 4 AI tools, in `localStorage` (`eduvelto-ai-quota-v1`), checked before any call (`AI_DAILY_LIMIT = 10`; `aiConsumeQuestion()`). One user action = one question even if it fans out to several chunk calls internally.
- **Response caching: last 20 prompt→reply pairs** in the same localStorage blob (`AI_CACHE_MAX_ENTRIES = 20`, FNV-1a hash); a cache hit costs no API call and no budget (`askAiCached` / `askAiQuestion`).
- **Quota-exhausted is a first-class UI state**, never a red error: the owner's exact friendly Bangla message with the live tool count (`TOOLS_META.length` = 282).
- **Only 4 tools call the AI**, all through `aiQuota.ts`: `AiGrammarCheckerTool`, `AiMathSolverTool`, `AiPdfSummarizerTool` (chunk calls via `askAiCached`, one budget charge per action), `AiResumeTailorTool`. The AI chat (`src/pages/AiAssistantPage.tsx`) calls `askAssistant()` in `aiProviders.ts` directly (30 s timeout, 429 → `quota-exhausted`); the written-feedback mode is **disabled** (`src/lib/jobWrittenFeedback.ts:5`: "SHIPS DISABLED… returns 'not-configured'").
- **Fallback provider is designed, not built.** `aiProviders.ts`: `PROVIDER_DESCRIPTORS` — gemini (primary, free), groq (fallback, free, 1,000 req/day), openrouter (fallback, free, 50/day), openai/anthropic (`freeTier: false`, `role: 'not-free'`). The client already accepts a `groq` provider in replies, and the Worker README describes adding Groq as "a second secret + one branch in `src/index.ts`". **No fallback branch exists in the Worker today** — when Gemini 429s, the user gets the quota message and the tools keep working offline. That is the honest behaviour, but it is not a failover.

### The gaps (the arithmetic)

1. **No server-side global daily cap.** The 1,500 req/day Gemini free tier is shared by every visitor. The only server-side control is 20/min/IP *per isolate* — an attacker (or a viral day) can burn the whole 1,500 in minutes across isolates/IPs, and the per-user 10/day localStorage limit is trivially bypassable (clear storage, another browser, curl with no Origin — allowed by design). After that, *every* user gets `quota-exhausted` for the rest of the day. There is no KV / Durable Object / shared counter in the Worker (no bindings at all in `wrangler.toml`), so a true global cap cannot be built without a paid-or-free shared store decision.
2. **No server-side response caching.** Identical prompts from different users each cost a Gemini call; only same-browser localStorage caching exists. The most common questions (e.g. repeated grammar checks) are re-paid on every new browser.
3. **No per-tool or per-day spend visibility.** No logging of request counts exists server-side (deliberately: "Never logs… message text" — but even an anonymous counter is absent), so nobody can see the burn rate until the 429s start. No alerting (§8).
4. **Model/quota documentation drift.** 2.5 Flash vs 3.5-flash-lite (§6, server side); the 1,500/day figure is assumed in `src/lib/aiQuota.ts:3` ("The Gemini free tier is 1,500 requests/day TOTAL") with no verification record in-repo.

### Free-tier math

- At 10 questions/user/day, **150 distinct users exhaust the entire Gemini day** (1,500 ÷ 10) if none hit cache. At 1,000 visits/day, AI is unusable for most of the day unless the cache hit rate is very high. The client-side limit protects the *per-user* experience only while total demand stays under ~1,500 calls/day.

---

## §7 — Zero unexpected billing: any auto-upgrade / Blaze / subscription path?

**Verdict: COMPLIANT (in code)** — no auto-upgrade, Blaze, or subscription path exists in code, config, or scripts. The residual risk is entirely outside the repo (console actions, Meta/WhatsApp pricing — §1).

### Evidence

- **No billing API surface.** Grep for `auto.?upgrade|auto.?scale|setBilling|enableBilling|billing account|payment method|card.*on file|subscribe` (excluding newsletter/product "subscribe" and i18n strings) across `src/`, `workers/`, `functions/`, `scripts/` returns no billing-enablement path. `firebase.json` has no `functions` key and no billing key (parsed — keys are only `emulators`, `firestore`, `storage`, `hosting`).
- **No Cloud Functions at all.** There is no `functions/` directory for Firebase (the repo's `functions/` is Cloudflare Pages Functions). Nothing in the repo can deploy a Blaze-gated Cloud Function by accident; `package.json` has no `firebase-functions` dependency.
- **No scheduled/paid job can self-start.** No cron triggers in either `wrangler.toml` (no `[triggers]` section), no `.github/workflows/` (directory does not exist), no CI config in the repo at all. The daily 14:30 backup is an external (Muse scheduler) job, not repo config — see §8.
- **Spend is owner-gated in three places.** `DEPLOY.md` §1 (quoted in §1); `src/pages/CeoApprovalsPage.tsx` (`paid-service`, `firebase-upgrade`, `cost-subscription`); `src/lib/admin.ts:1346-1347` ("Billing cannot change from the dashboard"). `DEPLOY.md` §4 is explicit about the failure mode: "Blaze has no spending cap — only alerts", and requires "a budget alert set before any upgrade" — which is itself impossible on Spark ("On Spark free there is no billing account, so Cloud budget alerts **cannot** be set" — `team/step20-gemini-fold-in-2026-11-23.md:84-85`).
- **Secrets hygiene supports this:** `src/firebase-config.example.ts:6-7` and `src/firebase-config.ts` state the client keys are public-by-design and "NEVER commit a SERVICE-ACCOUNT key"; `.gitignore` covers service-account files (per the config comment). No secret/key/token value was found in the audited files (none was searched for beyond this structural check, per the task constraint).

### What could still bill the owner (outside code)

1. A human enabling Blaze / adding a card in the Firebase console (code cannot prevent it; only the approval gates + `DEPLOY.md` rule stand in the way).
2. WhatsApp Business per-conversation charges once the number is live (§1.1) — no in-repo cost note or guard.
3. AdSense is revenue, not cost; Gumroad fees are revenue-side (§1.2–1.3).

---

## §8 — Traffic management: monitoring / thresholds / degradation

**Verdict: MISSING** — there is no monitoring, alerting, threshold, or degradation *system*. What exists is a set of honest local displays and failure fallbacks that report problems only to whoever happens to be looking at that screen.

### What exists (displays and fallbacks, not a system)

- **Client-side usage estimates.** `src/lib/usage.ts` — `QUOTAS` constants + localStorage counters (`eduvelto-usage-v1`) + `usagePercentages()`; header warns "These counters are ESTIMATES… They are NOT the quota. The authoritative numbers live in the Firebase console." Wired into only `src/components/OwnerSummarySection.tsx`, `src/pages/AdminBackupPage.tsx`, `src/pages/AdminPage.tsx` (via `recordReads`/`getTodayUsage`). One browser's numbers; cleared storage resets them; no cross-user view.
- **Visitor counter.** `src/lib/visitCounter.ts` (29 Nov 2026) — 1 write/unique visitor/day into `dailyStats/<YYYY-MM-DD>`; read back by `src/pages/AdminAnalyticsPage.tsx` (today + yesterday tiles). `src/pages/AdminAnalyticsPage.tsx:1-8` is explicit that the old mockup numbers were fake and the page now shows "only real all-time totals… and honest empty states". No trend, no threshold, no alert.
- **Backup staleness (the only threshold-like rule in the repo).** `src/lib/ceo.ts:151-157`: `backupStaleness()` — >24h since last success = `due`, >36h = `overdue`; `LAST_VERIFIED_INVENTORY` records `restoreTested: false`, previous backup success 24 Nov 08:11 (7,105 docs), then 429 failures 24–25 Nov. The staleness is *computed*; nothing *acts* on it (no notification, no auto-retry in-repo).
- **Graceful degradation at the feature level (good, but per-feature, not systemic).** AI quota → friendly Bangla message + offline tools keep working (§6). Missing stats docs → full-list reads (degrades cost, not UX — §4). Missing ONNX model → simple remover + honest message (§5). `getCountFromServer` failure → tiles show "— (not loaded)" (`src/lib/ceo.ts:179`). Login walls for guests (`src/lib/gating.ts`). No-ads-during-exams policy (`src/lib/ads.ts` header). `public/offline.html` + PWA service worker (app shell only; `vite.config.ts:26` `registerType: 'autoUpdate'`, precache; "Never silently force-reload during a quiz" — `DEPLOY.md` §3).
- **Error handling.** `src/components/ErrorBoundary.tsx` — top-level boundary, fallback UI with no providers/hooks/i18n; "Errors are logged to console only. There is no error-reporting endpoint on the platform (no Sentry, no logging endpoint) — do not invent one."
- **Build-time guard.** `scripts/check-dist-size.mjs` (25 MiB asset gate, §3) is the only automated threshold enforcement in the repo.

### What does not exist

- **No alerting of any kind.** No email/SMS/WhatsApp alert on quota exhaustion, backup failure/overdue, AI quota exhaustion, error spikes, or traffic spikes. No Sentry, no logging endpoint, no Cloudflare Web Analytics ("No Cloudflare Web Analytics (that needs a dashboard token the owner would have to create)" — `src/lib/visitCounter.ts` header).
- **No thresholds on traffic, quota, cost, or errors.** The only numeric thresholds in the repo are product rules (exam timers, weak-topic 60% in `src/lib/progress.ts:130`, evidence thresholds in `src/lib/jobTopicAnalytics.ts`) — none govern infrastructure.
- **No degradation / read-only / maintenance mode.** No flag, route, or Function that can shed load (e.g. disable AI, disable writes, serve static-only) under quota pressure. When Firestore reads exhaust, authenticated pages fail per-feature with walls/errors; the static site keeps serving. There is no documented runbook for "quota hit at 10:00, what do we turn off first" — `DEPLOY.md` §4 says "Do NOT upgrade… Wait for the reset… Reduce load: paginate 20/page, no realtime listeners, no per-view writes, export backups off-peak", which is advice, not a switch.
- **No scheduled job in-repo.** The 14:30 daily backup has no cron definition in this repo (no `wrangler.toml` `[triggers]`, no GitHub Actions, no `vercel.json`/scheduler file). Its schedule lives in the external Muse scheduler (`src/lib/ceo.ts:151` calls it a "daily 14:30 Dhaka schedule + retry window" and `docs/restore-runbook.md` says "The production backup file is produced by the 23 Nov 14:30 job"). If that external job stops, nothing in-repo notices except the `backupStaleness()` display.
- **No uptime/status page, no health endpoint for the site.** The WhatsApp Worker has `GET /` and `GET /status` (booleans + public IDs); the AI Proxy has no health endpoint (only `POST /api/chat` + OPTIONS). No synthetic check hits either on a schedule.

---

## §9 — Scalability: modular architecture; documented migration paths?

**Verdict: PARTIAL (modularity) / MISSING (migration paths)** — the AI layer is genuinely modular; the data layer is hard-coupled to Firestore in 80 files; no migration path is documented anywhere as a plan.

### Modularity — what is modular

- **AI providers are swappable by design.** `src/lib/aiProviders.ts` — `PROVIDER_DESCRIPTORS` + `PRIMARY_PROVIDER_ID = 'gemini'` / `FALLBACK_PROVIDER_ID = 'groq'`; "adding a provider means adding one descriptor below + one branch in the Worker, never touching the chat UI or the deterministic tools". The client sends only message text + language, never identity. The deterministic tools (`src/lib/aiAssistant.ts`, 698 lines) work with no provider at all. This is the one layer that could change provider without touching callers.
- **Build is split for caching.** `vite.config.ts` `manualChunks`: `vendor-react`, `vendor-firebase` (comment cites a scalability report — see the missing-file note in §2).
- **Static content is provider-independent by construction.** Question banks, guides, book index, and prerendered HTML are plain files; moving CDN/host would not change their format (see migration notes doc).
- **Backup format is versioned and portable.** `BACKUP_VERSION = 1`, one JSON file per collection + manifest (`src/lib/backup.ts:98-121`); the scripted REST export uses the same format.

### Modularity — what is not

- **Firestore is hard-coupled across the app.** 80 files import `firebase/firestore` or `../firebase` directly (of 919 `src/` files excluding tests); `collection(` appears 155 times with string-literal collection names; there is no data-access layer / repository abstraction — a database change means editing call sites, not one adapter. (Counterpoint: the *static* question banks already bypass Firestore entirely, which is the pattern a migration would extend.)
- **Auth is Firebase Auth throughout** (`src/firebase.ts`, `src/lib/auth.tsx`); no auth abstraction.
- **Storage has exactly one use** (complaint proofs, §5) — trivially movable, but no abstraction either.
- **Business logic lives in 100+ `src/lib/*.ts` modules** (one per domain: `job*`, `nu*`, `qpg*`, `health`, `life*`, `tools/*`) — well-factored as modules, but each imports Firestore directly, so "business logic independence from one provider" is a module-boundary fact, not a tested property. No test asserts that a lib module works against a non-Firestore store.

### Migration paths — documented?

**None as a plan.** Searched `docs/` (2 files: `restore-runbook.md`, `www-to-apex-redirect.md`) and `team/` for migration/scalability plans:

- `docs/restore-runbook.md` — backup/restore only (emulator-tested; production restore explicitly **not** proven: `restoreTested: false`, `src/lib/ceo.ts`).
- `docs/www-to-apex-redirect.md` — host redirect only, and stale (§3).
- `team/read-reduction-2026-11-22.md` — the closest thing to a scale plan: per-visit budgets, "That scale needs Blaze (card; ~$0.06/100k reads)".
- `team/step20-gemini-fold-in-2026-11-23.md:84-85` — the owner decision "Blaze + budget alert before ~100 MAU" (because budget alerts cannot be set on Spark).
- `DEPLOY.md` §4 — qualitative Blaze path only (owner approval + budget alert first; "Blaze has no spending cap — only alerts").
- **No document covers:** a second database option, more storage (R2/Storage), distributed services, more CDN, dedicated media, or paid AI — nor triggers, nor what must not change during a migration. That gap is the subject of the companion file `docs/scalability-migration-paths-2026-11-30.md` (documented paths only, nothing built).

---

## §10 — Load testing: has any load test ever run?

**Verdict: PARTIAL (emulator query-shape test only) / MISSING (production load test)** — one emulator test exists and is honest about its limits; no production, concurrent-user, or RPS test has ever run; no load-test results file exists in this branch.

### What exists

- **`scripts/scale-10k-test.mjs` (552 lines)** — "Scale/10k emulator load test (TEMPORARY test script)". Seeds the Firestore **emulator** with synthetic data at 100/500/1,000 registered-user milestones and measures query time, docs read, bytes returned, and write counts for the tested sequences. Its own header states the honest limits: "PROJECTED (not measured): 2,500/5,000/10,000 registered users — the sandbox cannot seed 10,000 users in reasonable time"; "Emulator latency is LOCAL (no network, no TLS, no cold start) — it proves the query SHAPES and the read/write counts, not production latency. Production latency must be measured on staging after deploy."
- **`scripts/measure-live-sizes.mjs` (64 lines)** — measures live asset sizes (a size audit, not a load test).
- **`scripts/audit-site.mjs` (321 lines)** — site audit script (correctness/SEO, not load).
- **Emulator test suites** (`emulator-tests/`, `vitest run`) — correctness of rules/queries, including `emulator-tests/read-usage-measure.test.ts` (the before/after read counts in §2/§4).
- **Real-world load event (unrecorded as a test):** the 28 Nov 2026 Product Hunt launch drove launch-day traffic of 104,000 requests, 67% up day-over-day, with zero Workers errors (per standing context). No load-test report, timeline, or bottleneck note from that day exists in the repo.

### What does not exist

- No k6 / Artillery / Locust / JMeter / `ab` / `wrk` / Vegeta script or config anywhere (grep across `src/`, `scripts/`, `team/`, `docs/`, `workers/`, `functions/`, `package.json` — zero hits).
- No concurrent-user, requests-per-second, p50/p95/p99 latency, or error-rate measurement of any kind.
- No results artifact: `team/scale-10k-test-progress.log` does **not** exist in this branch, and results were written to `/tmp/scale-10k-results.json` (ephemeral; wiped on restart). Whether the scale-10k script ever completed a run cannot be established from this repo.
- No staging environment exists to load-test against (`src/firebase.ts` has an emulator flag `VITE_USE_FIREBASE_EMULATORS=1`, but no staging project/host is defined; `firebase.json` lists only `emulators` + production rules).

---

## Cross-section summary

| § | Verdict | One-line |
|---|---|---|
| 1 Zero budget | **PARTIAL** | $0 posture is guarded and gated; WhatsApp Meta pricing, Gumroad fees, and a stale deploy doc are undocumented exposures. |
| 2 Traffic 10K→1M+ | **MISSING** | Firestore reads bind at ~1,400–2,000 visits/day; 10K/day needs ~250–350k reads. In-repo math already says the free tier cannot do lakhs. |
| 3 Static-first | **PARTIAL** | Overwhelmingly static (4,615 prerendered pages, static JSON banks); the catch-all Pages Function fires on every page view. |
| 4 Firebase optimisation | **PARTIAL** | Zero live listeners, session caching, measured read cuts; 141 `getDocs` sites, 9 files with no `limit()`, `getCountFromServer` broken live. |
| 5 R2 for media | **MISSING** | No R2 anywhere; all media on Pages (18 MB `public/`); Storage rules committed but Storage not enabled. |
| 6 AI cost protection | **PARTIAL** | Strong client-side (10/day/user, 20-entry cache); server-side is 20/min/IP per isolate with no global cap and no caching; 150 users can exhaust the Gemini day. |
| 7 Zero unexpected billing | **COMPLIANT** | No auto-upgrade/Blaze/subscription path in code, config, or scripts; risk is console-side human action + WhatsApp pricing. |
| 8 Traffic management | **MISSING** | No monitoring, alerts, thresholds, or degradation mode; only local displays (usage estimates, visitor counter, backup staleness). |
| 9 Scalability | **PARTIAL / MISSING** | AI layer is modular; data layer is Firestore-coupled in 80 files; no migration path documented anywhere. |
| 10 Load testing | **PARTIAL / MISSING** | One honest emulator query-shape test; no production/concurrent-user/RPS test ever; no results file in-repo. |

## The three most urgent gaps (for the parent agent)

1. **§2/§4 — Firestore reads are the hard ceiling and the numbers are already public in-repo: ~25–35 reads/visit → the 50k/day cap binds at ~1,400–2,000 visits/day.** Any traffic goal above that is unachievable on Spark without the Blaze decision (`team/step20-gemini-fold-in-2026-11-23.md`: Blaze + budget alert before ~100 MAU). The read-reduction fix is real but its activation depends on `leaderboardSnapshots/classStats-*` docs existing live, with silent fallback to full-list reads if they are missing.
2. **§6 — The Gemini free tier (assumed ~1,500 req/day) has no server-side global cap.** The Worker limit is 20/min/IP *per isolate* with no shared store (`workers/ai-proxy/src/index.ts:27-65`); the 10/day/user limit lives in bypassable localStorage (`src/lib/aiQuota.ts`). 150 users × 10 questions exhausts the whole day, after which every user sees `quota-exhausted`. There is also no server-side response cache and no usage counter, so the burn is invisible until it happens.
3. **§8 — Nothing watches the system.** No alerting, no quota/traffic thresholds, no degradation switch, no Cloudflare Web Analytics, no health endpoint for the site or the AI Proxy, and the daily 14:30 backup has no in-repo schedule — if the external job stops, only the `backupStaleness()` display in `src/lib/ceo.ts:151-157` would show it, to whoever opens that screen. The last recorded backup success was 24 Nov 08:11 with 429 failures after (`restoreTested: false`).

## Method note

Counts were produced 30 Nov 2026 with `grep -rn` over `src/` (excluding `__tests__` where stated), `wc`/`find`/`du` over `dist/` and `public/`, and `python3` parsing of `firebase.json`, `firestore.indexes.json`, and the `BACKUP_COLLECTIONS` literal. File:line references are to the `ce594f3` tree as read, including the uncommitted `functions/[[path]].js` change. Where a count depends on a definition (e.g. "no `limit()` in the file"), the definition is stated so Worker J can re-check it.
