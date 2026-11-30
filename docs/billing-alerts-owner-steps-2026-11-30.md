# Billing alerts & spending guards — owner steps (30 Nov 2026)

Project: **eduvelto** — Firebase **Spark ($0)**, Cloudflare Pages free, AI Proxy
Worker (Gemini). This doc is the §7 companion to the in-app system built
in `src/lib/trafficMonitor.ts` + the admin page section
`src/components/TrafficAlertsSection.tsx` (mounted in Admin → Analytics).

## First, what is already true (no action needed)

- **Spark cannot bill you.** There is no billing account linked, so there is
  nothing to charge. If a free quota is exceeded, that Firebase product
  stops working until the quota resets — it never produces a bill. That is
  the real spending cap, and it is already in place by virtue of staying
  on Spark.
- **No auto-upgrade exists in the code.** Verified 30 Nov 2026 by code
  search (see "§7 verification" at the end): no Blaze enablement, no
  billing-account link, no paid subscription call, no auto-scaling payment
  hook anywhere in `src/`, `functions/`, `scripts/`, `workers/` or `docs/`.
  The only Blaze mentions are comments and UI text saying Blaze is NOT
  enabled and needs the owner's own console action.
- **In-app warnings already exist.** The admin Analytics page shows usage
  vs thresholds (50% / 70% / 85% / 95%) and, from 85%, the app degrades
  itself (non-essential database work paused, caching up, AI tightened).
  But the app can only measure its own browser's counters + daily
  visitors — the authoritative numbers are in the consoles below.

## The one thing you must NOT do

**Do NOT link a billing account / add a payment method to the Firebase
project, and do NOT click "Upgrade to Blaze"** — linking a billing account
automatically upgrades the project to Blaze (pay-as-you-go). That is the
only way a bill can ever appear. Nobody on the team can do it from the
code or the dashboard; only you, in the console, with your card.

## A. Firebase console — 5 minutes, do once + 2 minutes daily

### A1. Confirm you are still on Spark (do once, then after any console change)

1. Open <https://console.firebase.google.com> and open project **eduvelto**.
2. Left menu → gear icon → **Project settings**.
3. Scroll to **Usage and billing** (or open it from the left menu).
4. Check it says **Spark plan** and **no billing account linked**.
   - If it ever says Blaze, stop and tell Muse immediately — that means a
     billing account was linked.

### A2. Daily usage check (2 minutes, every morning)

1. Same console → **Firestore Database** → **Usage** tab.
2. Read **Reads/day** (limit 50,000), **Writes/day** (20,000),
   **Deletes/day** (20,000), **Stored data** (limit 1 GiB).
3. Then **Usage and billing** → **Firestore network egress**
   (limit 10 GiB/month) and **Hosting → Usage** (transfer 360 MB/day,
   storage 10 GB).
4. Compare with the admin Analytics page in the app — if the console
   number is above 70% of any limit, the app should already be showing
   Watch/Critical; if it is not, tell Muse the two numbers disagree.

### A3. Budget alerts — the honest truth

**On Spark you CANNOT create a Firebase/Cloud Billing budget alert.**
Google Cloud budgets require a linked billing account, and linking one
*is* the Blaze upgrade. There is no free-tier budget-alert switch to
flip — anyone who tells you otherwise is guessing. So:

- **While on Spark: do nothing here.** The Spark plan itself is the cap,
  and the in-app alerts + your daily A2 check are the warning system.
- **IF you ever deliberately upgrade to Blaze one day** (your decision
  only, never automatic), do this in the same session, before anything
  else:
  1. <https://console.cloud.google.com/billing> → open the billing
     account → **Budgets & alerts** → **Create budget**.
  2. Name: `eduvelto-spending-guard`. Scope: project `eduvelto`.
  3. Amount: set a fixed amount you would notice (example: $10).
  4. Alert thresholds: tick **50%**, **90%** and **100%** of the budget.
  5. Email recipients: add your own email.
  6. Save. Understand: a budget alert only **emails you** — it does NOT
     stop spending. Stopping spending needs a separate kill-switch
     (Cloud Function disabling billing), which needs Blaze + code work
     and is NOT built. Do not treat the email as a cap.

## B. Cloudflare dashboard — 5 minutes, do once

Cloudflare Pages bandwidth is **unlimited on the free plan** — there is
no Pages bill to guard. The thing to watch is the **AI Proxy Worker**
(Gemini requests) and the Workers free daily limit (100,000 requests/day,
hard-capped: extra requests fail, they are not billed).

### B1. Turn on Workers usage notifications (email)

1. Open <https://dash.cloudflare.com> and open your account.
2. Left menu → **Observability** → **Alerts** (older dashboard layout:
   the **Notifications** section → **Add**).
3. Under **Workers**, enable these two:
   - **Weekly Summary** — a weekly email with total request counts per
     Worker (this is how you see AI-proxy usage without opening the
     dashboard every day).
   - **Usage Report** — an email when a Worker's CPU usage jumps 25%
     above its previous 7-day average.
4. Recipient: your own email. Save.
5. Note: these are usage summaries, not quota alerts — they will not
   email you the moment the proxy nears 1,500 Gemini requests in a day.

### B2. Check the AI proxy manually (weekly, 1 minute)

1. Cloudflare dashboard → **Workers & Pages** → open the **ai-proxy**
   Worker → **Metrics**.
2. Read **Requests** for today. The Gemini free tier behind it is about
   **1,500 requests/day, shared by all visitors**. The app caps each user
   at 10 AI questions/day, but the total is only visible here.
3. If requests are climbing toward 1,500/day, tell Muse — the per-user
   cap and the proxy rate limit (20 requests/minute per IP) will need
   tightening. There is no automatic alert for this number today.

### B3. Spend Management — NOT available to you, do not look for it

Cloudflare's Spend Management (spending limits that pause a product) is
for pay-as-you-go accounts only. Free-plan accounts do not have it, and
enabling it would require upgrading to Workers Paid ($5/month). Do not
upgrade for this — the Workers Free hard daily limit already fails
requests instead of billing.

## C. Gemini / Google AI Studio — 2 minutes, weekly

1. Open <https://aistudio.google.com> (same Google account that owns the
   Gemini API key set on the Worker — the key itself is never in the app
   and you never need to paste it anywhere for this check).
2. **Get API key** → **API keys** → check the key's usage/quota page for
   requests today vs the 1,500/day free tier.
3. If Google ever shows the key approaching its limit, tell Muse before
   changing anything — rotating a key is a Worker-secret change, not an
   app change.

## D. Your routine (so nothing is missed)

| When | What | Where |
| --- | --- | --- |
| Every morning (2 min) | Firestore Usage tab (A2) | Firebase console |
| Every morning (30 sec) | Admin → Analytics → Traffic & Quota Alerts | In the app |
| Weekly (1 min) | AI-proxy Requests (B2) | Cloudflare dashboard |
| Weekly (2 min) | Gemini quota (C) | Google AI Studio |
| Once | Workers notifications on (B1) | Cloudflare dashboard |
| Once | Confirm Spark, no billing account (A1) | Firebase console |
| Never, unless you decide it | Link a billing account / Blaze | — |

## E. What the app does NOT alert you about (known gaps)

- **No WhatsApp / email / SMS alert from the app exists.** Business
  WhatsApp needs approved templates + a payment method (neither exists),
  and there is no email/SMS sender in the codebase. Alerts live on the
  admin Analytics page until you enable the console notifications above.
- **No console number is visible inside the app.** Firestore usage,
  storage, egress, total AI-proxy requests and Cloudflare metrics are
  console-only by design (Firebase exposes no usage API to the web app).
  The app shows its own measurable numbers and the exact console path
  for the rest — it never invents a number.

---

## §7 verification — searches run 30 Nov 2026 (result: clean)

Searched, case-insensitive, across `src/`, `functions/`, `scripts/`,
`workers/`, `docs/`:

| Search | Result |
| --- | --- |
| `blaze\|pay-as-you-go\|payAsYouGo\|billing.*(enable\|upgrade)\|setBilling\|updateBilling\|enableBilling` | Only comments/UI text stating Blaze is NOT enabled and needs the owner's console action + payment (`OwnerSummarySection.tsx`, `ceo.ts`, `admin.ts`, `CeoApprovalsPage.tsx`, `rateLimit.ts`, `usage.ts`, `jobQuestions.ts`, `jobEngine.ts`, `scripts/load-quizzes.mjs`, `workers/ai-proxy/README.md`, `docs/restore-runbook.md`). No enablement call. |
| `auto.?scal\|auto.?upgrade\|automatic.?upgrade\|subscribe(\|createSubscription\|stripe.*(subscription\|checkout)\|paddle\|lemonsqueezy` | No matches at all. |
| `sendMail\|sendEmail\|nodemailer\|resend\|sendgrid\|twilio\|graph.facebook.com` (out-of-band senders) | No matches — confirms no email/SMS/WhatsApp alert sender exists in code. |
| `firestore.rules` for `trafficStats` | Rule ADDED in the Dec-2 integration (30 Nov 2026, next to `dailyStats` in `firestore.rules`, stripped artifact regenerated) — admin-only create/update with the exact key set, public get, no delete. Emulator-covered (`emulator-tests/rules-dictionary-traffic.test.ts`, 16 tests). |

Also confirmed live in code: the AI proxy rate-limits per IP
(20 requests/minute, `workers/ai-proxy/single-file-deploy.ts`), and the
per-user AI cap is 10 questions/day (`src/lib/aiQuota.ts`).

---

## Appendix — for the integration worker (not the owner)

### 1. Firestore rules for the new `trafficStats` collection

Deploy with the next rules deploy. Pattern mirrors `dailyStats` (admin
write, no delete):

```js
// ---------- trafficStats (30 Nov 2026 — traffic monitoring §8)
// One doc per day (ID YYYY-MM-DD, Dhaka date):
// {date, uniqueVisitors, concurrentUsersEst, degradationLevel,
//  degradationSetAt, adminBrowserReads, adminBrowserWrites,
//  adminBrowserDeletes, updatedAt}.
// Written at most once/day, from an admin browser only (flushTrafficStats).
// Get is public (aggregate numbers only, no PII); list + write admin-only.
match /trafficStats/{dateId} {
  allow get: if true;
  allow list: if isAdmin();
  allow create, update: if isAdmin()
    && dateId.matches('^[0-9]{4}-[0-9]{2}-[0-9]{2}$')
    && onlyKeys(['date', 'uniqueVisitors', 'concurrentUsersEst',
      'degradationLevel', 'degradationSetAt',
      'adminBrowserReads', 'adminBrowserWrites', 'adminBrowserDeletes',
      'updatedAt']);
  allow delete: if false;
}
```

### 2. Degradation wiring — DONE in the Dec-2 integration (30 Nov 2026)

All guards live in `src/lib/trafficMonitor.ts` — `getCurrentDegradation()`,
`shouldSkipNonEssentialWrite()`, `degradedCacheTtlMs()`,
`degradedAiDailyLimit()`, `queueEssentialWrite()`.

| Call site | Change | Why |
| --- | --- | --- |
| `src/components/VisitCounter.tsx` (`recordDailyVisit`) | Skip when `shouldSkipNonEssentialWrite(await getCurrentDegradation())` — wired in the component, not in `visitCounter.ts` (`trafficMonitor` imports `visitCounter`, so the check cannot live there without a circular import) | Highest-volume non-essential write (1/unique visitor/day) |
| `src/lib/referrals.ts` (`recordReferralVisit`) | Skip when degraded, same gate (guard not set when skipped, so the visit retries later) | Background counting write; silent-by-design already |
| `src/lib/aiQuota.ts` (`askAiQuestion` + `askAiChat`) | Cap with `degradedAiDailyLimit(mode)` via `aiEffectiveDailyLimit()` — 10 → 3 at critical, 0 at emergency; cache hits still serve free | AI is the only metered third-party call |
| `src/lib/backup.ts` (daily 14:30) | **Do NOT gate** — essential, already batched | Backup must run even at emergency |

Deliberately NOT gated (integration decision, 30 Nov 2026):

- `src/lib/feedback.ts` (`submitQuestionReport` / `submitContactMessage` /
  `submitReport`), `src/lib/newsletter.ts` (`subscribeNewsletter`),
  `src/lib/referrals.ts` (`createReferral`): explicit user actions,
  one write each, negligible volume. Skipping one would silently lose
  the user's own input, and queueing is not an option yet — the
  essential-write outbox (`queueEssentialWrite`) has NO flush path:
  nothing in the codebase calls `takeEssentialQueue`, so a queued
  report would sit in localStorage forever. Gate these only once a
  flush exists.
- Session autosave: the table's `src/lib/progress.ts` has NO autosave
  in it — the real autosave is the exam session autosave
  (`autosaveMockSession` in `jobMock.ts`, debounced by the exam page).
  Those writes are ESSENTIAL (the user's live exam answers, already
  retried on the next tick) — lengthening their debounce during a live
  exam would delay answers landing. Not wired; the spec's own rule
  (preserve essential learning functionality) wins here.

### 3. Never do

No Blaze enablement, no billing-account link, no payment-method add, no
auto-upgrade, no DNS change, no Firestore deletions, no credentials in
code or docs. Any of those needs the owner's explicit, separate decision.
