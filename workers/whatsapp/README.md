# Eduvelto WhatsApp — Cloudflare Worker (free tier)

The business number **+8801518926854** (display name "Eduvelto") is
registered to the WhatsApp Business Cloud API under WABA
**3055928131413645** (portfolio "Eduvelto" 1481934598341099). This
Worker is the only server that talks to Meta's Graph API for it.

## Status

**NOT DEPLOYED** (29 Nov 2026). No token exists yet and nothing has
been sent. Deploy it only after the owner finishes the steps below.

## What the Worker does

- `GET /` — health check.
- `GET /status` — live config check (booleans + public IDs only, no
  secrets). The admin page reads this for its setup card.
- `POST /send` — send one text or template message (shared secret
  `WHATSAPP_WORKER_SECRET`; only the site's Pages Function calls it,
  after verifying the admin). The sent message is stored in
  Firestore (`whatsappMessages`, id = Meta's message id) so delivery
  statuses can update it and the admin inbox shows the reply thread.
- `POST /send-receipt` — send the /store receipt template for one
  order. No secret in the browser: the Worker reads the order from
  Firestore first and only sends when the TrxID matches, the order
  is under 24h old and no receipt was sent yet. Rate-limited to
  10/min per IP.
- `POST /broadcast` — template broadcast to opted-in numbers
  (`whatsappOptIns`, `active == true`). Real sends need
  `BROADCAST_ENABLED='true'`; `dryRun: true` only counts recipients
  (masked sample) and never sends.
- `GET /webhook` — Meta webhook verification (`hub.challenge`).
- `POST /webhook` — incoming messages + statuses. Every incoming
  message is stored in Firestore (`whatsappMessages`) and
  auto-forwarded to the owner's personal WhatsApp **+8801538264070**
  via the `eduvelto_incoming_alert` template (template-only on
  purpose — a free-form message to the owner outside his 24h window
  would break Meta's policy). A failed store/forward never makes
  the webhook return non-2xx (Meta would retry and double-store).

Rate limits (per Worker isolate, free tier): `/send` 60/min/IP,
`/send-receipt` 10/min/IP, `/broadcast` 5/min/IP. Preflight
`OPTIONS` never consumes quota. CORS allowlist: only
`https://eduvelto.com`, `https://www.eduvelto.com` and
`https://eduvelto.pages.dev` (a request with no `Origin` is a server
client and is allowed; a present-but-foreign Origin gets 403).

No message text, phone number or token is ever logged or echoed in
an error body. Error bodies carry codes only.

## Secrets (owner step — never in this repo, never in chat)

```sh
cd workers/whatsapp
wrangler secret put WHATSAPP_TOKEN            # permanent system-user token
wrangler secret put WHATSAPP_VERIFY_TOKEN     # see hidden_files/whatsapp/verify-token.txt
wrangler secret put WHATSAPP_WORKER_SECRET    # see hidden_files/whatsapp/worker-secret.txt
wrangler secret put FIREBASE_SERVICE_ACCOUNT  # service-account JSON (Firebase console)
wrangler secret put WHATSAPP_APP_SECRET       # optional, recommended (Meta app secret)
```

## Deploy

```sh
cd workers/whatsapp
wrangler deploy
# note the Worker URL, e.g. https://eduvelto-whatsapp.<subdomain>.workers.dev
```

No `wrangler` on the machine? Paste `single-file-deploy.js`
(dashboard-paste bundle, generated from `src/` with esbuild) into
the Cloudflare dashboard editor (Workers & Pages →
eduvelto-whatsapp → Edit code → Save and Deploy). A dashboard
deploy never touches the secrets already set on the Worker.
Regenerate the bundle after any `src/` change:

```sh
./node_modules/.bin/esbuild workers/whatsapp/src/index.ts --bundle \
  --format=esm --outfile=workers/whatsapp/single-file-deploy.js
```

## Owner steps to activate (in order — see the handover note under
`~/workspace/goals/eduorbit-free-education-platform/hidden_files/whatsapp/`
for the exact clicks)

1. Create the Meta developer app + system user + permanent token
   (developers.facebook.com) and set `WHATSAPP_TOKEN`.
2. Deploy this Worker and set the five secrets above.
3. In the Meta app (WhatsApp → Configuration): set the webhook URL
   to `<Worker URL>/webhook` and the verify token to the value in
   `hidden_files/whatsapp/verify-token.txt`; subscribe to
   `messages` + `message_status` webhook fields.
4. Submit the three templates in WhatsApp Manager (exact specs in
   `workers/whatsapp/templates.md`): `eduvelto_store_receipt`,
   `eduvelto_incoming_alert`, `eduvelto_daily_update`.
5. Upload the Eduvelto logo as the number's profile picture
   (WhatsApp Manager → phone number → Profile).
6. Set the three Pages env vars (`WHATSAPP_WORKER_URL`,
   `WHATSAPP_WORKER_SECRET`, `WHATSAPP_BROADCAST_ENABLED`) in the
   Cloudflare Pages dashboard.
7. Only after the receipt template is APPROVED: enable the /store
   receipt hook (flip `WHATSAPP_API_RECEIPT_ENABLED` in
   `src/lib/whatsappReceipt.ts`). Only after the recipient list +
   marketing template are approved: set `WHATSAPP_BROADCAST_ENABLED`
   to `'true'`.

## Tests

```sh
npx vitest run src/lib/__tests__/whatsappWorker.test.ts
```

Every upstream (Graph API + Firestore REST + OAuth) is stubbed —
no live call, no token, no deploy. The suite covers: secret auth,
request validation, Graph error mapping, webhook verification +
signature, inbound store + forward, receipt validation (wrong
TrxID / expired / already-sent), broadcast dry-run + disabled gate.
