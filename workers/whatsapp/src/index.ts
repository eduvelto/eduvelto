// Eduvelto WhatsApp — Cloudflare Worker (free tier).
//
// The business number +8801518926854 (display name "Eduvelto") is
// registered to the Cloud API under WABA 3055928131413645 (portfolio
// "Eduvelto" 1481934598341099, owner Ali Mizan). This Worker is the
// ONLY server that talks to Meta's Graph API for it:
//
//   GET  /                  health check (no auth)
//   GET  /status            live config check (booleans only, no secrets)
//   POST /send              send a text or template message (shared
//                          secret — called only by the site's Pages
//                          Function, which verifies the admin first)
//   POST /send-receipt     send the /store receipt template for one
//                          order (validates the order in Firestore
//                          first — no secret in the browser, abuse
//                          needs a real recent order's TrxID)
//   POST /broadcast        template broadcast to opted-in numbers
//                          (shared secret + BROADCAST_ENABLED=
//                          'true'; dry-run always allowed)
//   GET  /webhook          Meta verification (hub.challenge)
//   POST /webhook          incoming messages + statuses: stored in
//                          Firestore (whatsappMessages) and every
//                          incoming message is auto-forwarded to the
//                          owner's personal WhatsApp +8801538264070
//                          via the incoming-alert template.
//
// Secrets live ONLY as Worker secrets (wrangler secret put) — NEVER
// in this repo, NEVER in chat, NEVER in a log:
//   WHATSAPP_TOKEN            permanent system-user token (owner step)
//   WHATSAPP_VERIFY_TOKEN     webhook verify token (see the handover
//                             note under hidden_files/whatsapp/)
//   WHATSAPP_WORKER_SECRET    shared secret for /send + /broadcast
//                             (see the same handover note)
//   FIREBASE_SERVICE_ACCOUNT  service-account JSON (owner step — the
//                             Worker writes to Firestore with it)
//   WHATSAPP_APP_SECRET       (optional, recommended) Meta app secret
//                             for webhook signature verification
//
// NOT DEPLOYED yet (29 Nov 2026): no token exists, nothing has been
// sent. The Worker answers 503 provider-not-configured until the
// owner sets WHATSAPP_TOKEN. Deploy via `wrangler deploy` or by
// pasting workers/whatsapp/single-file-deploy.js into the Cloudflare
// dashboard editor (see workers/whatsapp/README.md).
//
// Privacy: no message text, phone number or token is ever logged or
// echoed in an error body. Error bodies carry codes only.

import {
  parseServiceAccount,
  firestoreGetDoc,
  firestoreCreateDoc,
  firestorePatchDoc,
  firestoreQuery,
  type ServiceAccount,
} from './firestore';
import {
  buildTemplateMessage,
  buildTextMessage,
  receiptTemplateParameters,
  forwardTemplateParameters,
  normalizeWaId,
  FORWARD_TEMPLATE_NAME,
  RECEIPT_TEMPLATE_NAME,
  DAILY_TEMPLATE_NAME,
} from './templates';

export interface Env {
  WHATSAPP_TOKEN?: string;
  WHATSAPP_VERIFY_TOKEN?: string;
  WHATSAPP_WORKER_SECRET?: string;
  WHATSAPP_APP_SECRET?: string;
  FIREBASE_SERVICE_ACCOUNT?: string;
  PHONE_NUMBER_ID?: string;
  WABA_ID?: string;
  OWNER_FORWARD_NUMBER?: string;
  FORWARD_TEMPLATE?: string;
  RECEIPT_TEMPLATE?: string;
  DAILY_TEMPLATE?: string;
  BROADCAST_ENABLED?: string;
}

export const GRAPH_VERSION = 'v21.0';
export const DEFAULT_PHONE_NUMBER_ID = '1368986152975057';
export const DEFAULT_WABA_ID = '3055928131413645';
export const DEFAULT_OWNER_FORWARD_NUMBER = '8801538264070';
export const MESSAGES_COLLECTION = 'whatsappMessages';
export const OPTINS_COLLECTION = 'whatsappOptIns';
export const STORE_ORDERS_COLLECTION = 'storeOrders';
export const RECEIPT_WINDOW_MS = 24 * 60 * 60 * 1000;
export const BROADCAST_MAX_RECIPIENTS = 200;
export const BROADCAST_SEND_GAP_MS = 300;

const ALLOWED_ORIGINS = new Set([
  'https://eduvelto.com',
  'https://www.eduvelto.com',
  'https://eduvelto.pages.dev',
]);

function clientIp(request: Request): string {
  const cf = request.headers.get('CF-Connecting-IP');
  if (cf !== null && cf.trim() !== '') return cf.trim();
  const xff = request.headers.get('X-Forwarded-For');
  if (xff !== null && xff.trim() !== '') return xff.split(',')[0].trim();
  return 'unknown';
}

// Per-route rate limits (in-memory sliding window, per Worker
// isolate — same caveat as the AI proxy: no shared store on the
// free tier, so this stops one abusive client hammering a single
// isolate, at zero cost. Preflight OPTIONS never consumes quota.)
const RATE_LIMIT_WINDOW_MS = 60_000;
const rateLimitHits = new Map<string, number[]>();

function checkRateLimit(key: string, max: number, now: number): number | null {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  let hits = rateLimitHits.get(key);
  if (hits === undefined) {
    hits = [];
    rateLimitHits.set(key, hits);
  }
  while (hits.length > 0 && hits[0] <= cutoff) hits.shift();
  if (hits.length >= max) return Math.ceil((hits[0] + RATE_LIMIT_WINDOW_MS - now) / 1000);
  hits.push(now);
  return null;
}

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = origin !== null && ALLOWED_ORIGINS.has(origin) ? origin : '';
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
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

function phoneNumberId(env: Env): string {
  const id = (env.PHONE_NUMBER_ID ?? '').trim();
  return id !== '' ? id : DEFAULT_PHONE_NUMBER_ID;
}

function wabaId(env: Env): string {
  const id = (env.WABA_ID ?? '').trim();
  return id !== '' ? id : DEFAULT_WABA_ID;
}

function forwardNumber(env: Env): string {
  const n = (env.OWNER_FORWARD_NUMBER ?? '').trim();
  return n !== '' ? n : DEFAULT_OWNER_FORWARD_NUMBER;
}

function forwardTemplate(env: Env): string {
  const t = (env.FORWARD_TEMPLATE ?? '').trim();
  return t !== '' ? t : FORWARD_TEMPLATE_NAME;
}

function receiptTemplate(env: Env): string {
  const t = (env.RECEIPT_TEMPLATE ?? '').trim();
  return t !== '' ? t : RECEIPT_TEMPLATE_NAME;
}

function dailyTemplate(env: Env): string {
  const t = (env.DAILY_TEMPLATE ?? '').trim();
  return t !== '' ? t : DAILY_TEMPLATE_NAME;
}

function serviceAccount(env: Env): ServiceAccount | null {
  return parseServiceAccount(env.FIREBASE_SERVICE_ACCOUNT);
}

function bearerSecret(request: Request): string {
  const auth = request.headers.get('Authorization') ?? '';
  return auth.startsWith('Bearer ') ? auth.slice('Bearer '.length).trim() : '';
}

/** The shared secret gates /send + /broadcast. A missing secret in
 *  env is a configuration error (503), never an open door. */
function checkWorkerSecret(request: Request, env: Env): { ok: true } | { ok: false; status: number; error: string } {
  const secret = (env.WHATSAPP_WORKER_SECRET ?? '').trim();
  if (secret === '') return { ok: false, status: 503, error: 'worker-not-configured' };
  if (bearerSecret(request) !== secret) return { ok: false, status: 401, error: 'unauthorized' };
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Graph API.
// ---------------------------------------------------------------------------

interface GraphSendResult {
  ok: boolean;
  status: number;
  messageId: string | null;
  error: string | null;
}

async function graphSendMessage(
  env: Env,
  payload: Record<string, unknown>,
): Promise<GraphSendResult> {
  const token = (env.WHATSAPP_TOKEN ?? '').trim();
  if (token === '') return { ok: false, status: 503, messageId: null, error: 'provider-not-configured' };
  let res: Response;
  try {
    res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(phoneNumberId(env))}/messages`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(25_000),
      },
    );
  } catch {
    return { ok: false, status: 502, messageId: null, error: 'provider-error' };
  }
  const body = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok) {
    const metaError = body !== null ? (body.error as Record<string, unknown> | undefined) : undefined;
    const code = metaError !== undefined && typeof metaError.code === 'number' ? metaError.code : 0;
    // 190/102 = bad/expired token, 131030 = recipient not in allowed
    // list / 24h window — all surface as upstream-rejected with the
    // status so the caller can tell auth from policy from overload.
    if (res.status === 401 || res.status === 403) {
      return { ok: false, status: 502, messageId: null, error: 'provider-auth-failed' };
    }
    if (res.status === 429) {
      return { ok: false, status: 429, messageId: null, error: 'provider-rate-limited' };
    }
    void code;
    return { ok: false, status: 502, messageId: null, error: 'upstream-rejected' };
  }
  const messages = body !== null ? (body.messages as Array<Record<string, unknown>> | undefined) : undefined;
  const id =
    messages !== undefined && messages.length > 0 && typeof messages[0].id === 'string'
      ? (messages[0].id as string)
      : null;
  if (id === null) return { ok: false, status: 502, messageId: null, error: 'provider-error' };
  return { ok: true, status: 200, messageId: id, error: null };
}

async function graphSendTemplate(
  env: Env,
  to: string,
  templateName: string,
  language: string,
  parameters: string[],
): Promise<GraphSendResult> {
  const built = buildTemplateMessage(to, templateName, language, parameters);
  if (!built.ok) return { ok: false, status: 400, messageId: null, error: built.error };
  return graphSendMessage(env, built.value as unknown as Record<string, unknown>);
}

async function graphSendText(env: Env, to: string, text: string): Promise<GraphSendResult> {
  const built = buildTextMessage(to, text);
  if (!built.ok) return { ok: false, status: 400, messageId: null, error: built.error };
  return graphSendMessage(env, built.value as unknown as Record<string, unknown>);
}

// ---------------------------------------------------------------------------
// Webhook signature (Meta X-Hub-Signature-256, HMAC-SHA256 over the raw
// body with the app secret). Verified only when WHATSAPP_APP_SECRET
// is set — the handover lists setting it as a recommended owner step.
// ---------------------------------------------------------------------------

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyMetaSignature(
  appSecret: string,
  rawBody: string,
  signatureHeader: string | null,
): Promise<boolean> {
  if (signatureHeader === null) return false;
  const parts = signatureHeader.split('=');
  if (parts.length !== 2 || parts[0] !== 'sha256' || parts[1] === '') return false;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(appSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody));
  const hex = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return timingSafeEqual(hex, parts[1].toLowerCase());
}

// ---------------------------------------------------------------------------
// Inbound webhook processing (best-effort: a Firestore or forward
// failure must NEVER make the webhook return non-2xx — Meta would
// retry and the message would be stored twice).
// ---------------------------------------------------------------------------

interface InboundMessage {
  waId: string;
  wamid: string;
  type: string;
  body: string;
  timestampMs: number;
}

function extractInboundBody(msg: Record<string, unknown>): string {
  const type = typeof msg.type === 'string' ? msg.type : 'unknown';
  if (type === 'text') {
    const text = msg.text as Record<string, unknown> | undefined;
    if (text !== undefined && typeof text.body === 'string' && text.body.trim() !== '') return text.body;
  }
  if (type === 'button') {
    const button = msg.button as Record<string, unknown> | undefined;
    if (button !== undefined && typeof button.text === 'string') return button.text;
  }
  if (type === 'interactive') {
    const interactive = msg.interactive as Record<string, unknown> | undefined;
    const reply = interactive !== undefined ? (interactive.button_reply ?? interactive.list_reply) : undefined;
    if (reply !== undefined && typeof (reply as Record<string, unknown>).title === 'string') {
      return (reply as Record<string, unknown>).title as string;
    }
  }
  return `[${type} message]`;
}

function parseInboundMessages(payload: unknown): InboundMessage[] {
  const out: InboundMessage[] = [];
  if (payload === null || typeof payload !== 'object') return out;
  const entries = (payload as Record<string, unknown>).entry;
  if (!Array.isArray(entries)) return out;
  for (const entry of entries) {
    const changes = (entry as Record<string, unknown>).changes;
    if (!Array.isArray(changes)) continue;
    for (const change of changes) {
      const value = (change as Record<string, unknown>).value as Record<string, unknown> | undefined;
      if (value === undefined || !Array.isArray(value.messages)) continue;
      for (const raw of value.messages as unknown[]) {
        if (raw === null || typeof raw !== 'object') continue;
        const msg = raw as Record<string, unknown>;
        const from = typeof msg.from === 'string' ? normalizeWaId(msg.from) : null;
        const wamid = typeof msg.id === 'string' ? msg.id : '';
        if (from === null || wamid === '') continue;
        const ts = typeof msg.timestamp === 'string' ? Number(msg.timestamp) * 1000 : Date.now();
        out.push({
          waId: from,
          wamid,
          type: typeof msg.type === 'string' ? msg.type : 'unknown',
          body: extractInboundBody(msg),
          timestampMs: Number.isFinite(ts) ? ts : Date.now(),
        });
      }
    }
  }
  return out;
}

interface StatusUpdate {
  wamid: string;
  status: string;
}

function parseStatusUpdates(payload: unknown): StatusUpdate[] {
  const out: StatusUpdate[] = [];
  if (payload === null || typeof payload !== 'object') return out;
  const entries = (payload as Record<string, unknown>).entry;
  if (!Array.isArray(entries)) return out;
  for (const entry of entries) {
    const changes = (entry as Record<string, unknown>).changes;
    if (!Array.isArray(changes)) continue;
    for (const change of changes) {
      const value = (change as Record<string, unknown>).value as Record<string, unknown> | undefined;
      if (value === undefined || !Array.isArray(value.statuses)) continue;
      for (const raw of value.statuses as unknown[]) {
        if (raw === null || typeof raw !== 'object') continue;
        const st = raw as Record<string, unknown>;
        if (typeof st.id === 'string' && typeof st.status === 'string') {
          out.push({ wamid: st.id, status: st.status });
        }
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Route handlers.
// ---------------------------------------------------------------------------

async function handleWebhookPost(request: Request, env: Env): Promise<Response> {
  const rawBody = await request.text();
  const appSecret = (env.WHATSAPP_APP_SECRET ?? '').trim();
  if (appSecret !== '') {
    const ok = await verifyMetaSignature(appSecret, rawBody, request.headers.get('X-Hub-Signature-256'));
    if (!ok) return json({ error: 'bad-signature' }, 401, null);
  }
  let payload: unknown;
  try {
    payload = JSON.parse(rawBody) as unknown;
  } catch {
    return json({ error: 'invalid-json' }, 400, null);
  }
  const inbound = parseInboundMessages(payload);
  const statuses = parseStatusUpdates(payload);
  const sa = serviceAccount(env);
  let stored = 0;
  let forwarded = 0;
  const errors: string[] = [];
  for (const msg of inbound) {
    const nowIso = new Date().toISOString();
    const fields: Record<string, unknown> = {
      waId: msg.waId,
      direction: 'in',
      type: msg.type,
      body: msg.body,
      templateName: null,
      messageId: msg.wamid,
      status: 'received',
      forwardStatus: 'pending',
      conversationId: msg.waId,
      timestamp: new Date(msg.timestampMs).toISOString(),
      createdAt: nowIso,
    };
    if (sa !== null) {
      const created = await firestoreCreateDoc(sa, MESSAGES_COLLECTION, msg.wamid, fields);
      if (created.ok) stored++;
      else errors.push('store-failed');
    } else {
      errors.push('store-not-configured');
    }
    // Auto-forward to the owner: a template message FROM the business
    // number TO the owner's personal WhatsApp with the sender + text.
    // Template-only on purpose — a free-form message to the owner
    // outside his 24h window would break Meta's policy. When the
    // token or the template is not ready yet, the forward is left
    // 'pending' on the doc (visible in the admin inbox) instead of
    // being faked or sent free-form.
    const sent = await graphSendTemplate(
      env,
      forwardNumber(env),
      forwardTemplate(env),
      'bn',
      forwardTemplateParameters(msg.waId, msg.body),
    );
    if (sent.ok && sent.messageId !== null) {
      forwarded++;
      if (sa !== null) {
        await firestorePatchDoc(sa, MESSAGES_COLLECTION, msg.wamid, {
          forwardStatus: 'sent',
          forwardMessageId: sent.messageId,
          forwardedAt: nowIso,
        });
      }
    } else if (sent.error === 'provider-not-configured') {
      errors.push('forward-not-configured');
    } else {
      errors.push('forward-failed');
      if (sa !== null) {
        await firestorePatchDoc(sa, MESSAGES_COLLECTION, msg.wamid, { forwardStatus: 'failed' });
      }
    }
  }
  if (sa !== null) {
    for (const st of statuses) {
      // Outbox docs are stored with id = wamid by /send, so a status
      // update is a direct PATCH — no query needed.
      await firestorePatchDoc(sa, MESSAGES_COLLECTION, st.wamid, { status: st.status });
    }
  }
  // Always 2xx: Meta retries anything else and the message would be
  // stored twice. The summary carries counts + error codes only.
  return json({ received: true, stored, forwarded, statuses: statuses.length, errors }, 200, null);
}

async function handleSend(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get('Origin');
  const secret = checkWorkerSecret(request, env);
  if (!secret.ok) return json({ error: secret.error }, secret.status, origin);
  const limited = checkRateLimit(`send:${clientIp(request)}`, 60, Date.now());
  if (limited !== null) {
    return json({ error: 'rate-limited' }, 429, origin, { 'Retry-After': String(limited) });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid-json' }, 400, origin);
  }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return json({ error: 'invalid-request' }, 400, origin);
  }
  const b = body as Record<string, unknown>;
  const to = typeof b.to === 'string' ? b.to : '';
  const type = b.type === 'template' ? 'template' : b.type === 'text' ? 'text' : '';
  if (to === '' || type === '') return json({ error: 'invalid-request' }, 400, origin);
  let result: GraphSendResult;
  let outFields: Record<string, unknown> | null = null;
  if (type === 'text') {
    const text = typeof b.text === 'string' ? b.text : '';
    result = await graphSendText(env, to, text);
    if (result.ok) outFields = { body: text };
  } else {
    const template = (b.template ?? {}) as Record<string, unknown>;
    const name = typeof template.name === 'string' ? template.name : '';
    const language = template.language === 'en' ? 'en' : 'bn';
    const parameters = Array.isArray(template.parameters)
      ? (template.parameters as unknown[]).filter((p): p is string => typeof p === 'string')
      : [];
    result = await graphSendTemplate(env, to, name, language, parameters);
    if (result.ok) outFields = { templateName: name, body: parameters.join(' | ') };
  }
  if (!result.ok || result.messageId === null) {
    const status = result.status === 400 ? 400 : result.status === 429 ? 429 : 502;
    return json({ error: result.error ?? 'provider-error' }, status, origin);
  }
  // Best-effort outbox record (id = wamid) so delivery statuses can
  // PATCH it later and the admin inbox shows the reply thread.
  const sa = serviceAccount(env);
  if (sa !== null && outFields !== null) {
    const digits = normalizeWaId(to);
    await firestoreCreateDoc(sa, MESSAGES_COLLECTION, result.messageId, {
      waId: digits ?? '',
      direction: 'out',
      type,
      ...outFields,
      messageId: result.messageId,
      status: 'sent',
      forwardStatus: 'skipped',
      conversationId: digits ?? '',
      timestamp: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    });
  }
  return json({ ok: true, messageId: result.messageId }, 200, origin);
}

async function handleSendReceipt(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get('Origin');
  const limited = checkRateLimit(`receipt:${clientIp(request)}`, 10, Date.now());
  if (limited !== null) {
    return json({ error: 'rate-limited' }, 429, origin, { 'Retry-After': String(limited) });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid-json' }, 400, origin);
  }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return json({ error: 'invalid-request' }, 400, origin);
  }
  const b = body as Record<string, unknown>;
  const orderId = typeof b.orderId === 'string' ? b.orderId.trim() : '';
  const trxId = typeof b.trxId === 'string' ? b.trxId.trim().toUpperCase() : '';
  if (orderId === '' || orderId.length > 128 || !/^[A-Z0-9]{8,10}$/.test(trxId)) {
    return json({ error: 'invalid-request' }, 400, origin);
  }
  const token = (env.WHATSAPP_TOKEN ?? '').trim();
  if (token === '') return json({ error: 'provider-not-configured' }, 503, origin);
  const sa = serviceAccount(env);
  if (sa === null) return json({ error: 'store-not-configured' }, 503, origin);
  const order = await firestoreGetDoc(sa, STORE_ORDERS_COLLECTION, orderId);
  if (!order.ok || order.data === null) {
    return json({ error: order.status === 404 ? 'order-not-found' : 'store-error' }, order.status === 404 ? 404 : 502, origin);
  }
  const f = order.data.fields;
  const orderTrxId = typeof f.trxId === 'string' ? String(f.trxId).toUpperCase() : '';
  const mobile = typeof f.mobile === 'string' ? f.mobile : '';
  const productName = typeof f.productName === 'string' ? f.productName : '';
  const amount = typeof f.amount === 'number' ? f.amount : Number(f.amount ?? 0);
  const createdAt = typeof f.createdAt === 'string' ? Date.parse(f.createdAt) : NaN;
  if (orderTrxId === '' || orderTrxId !== trxId) return json({ error: 'order-not-found' }, 404, origin);
  if (!Number.isFinite(createdAt) || Date.now() - createdAt > RECEIPT_WINDOW_MS) {
    return json({ error: 'receipt-expired' }, 410, origin);
  }
  if (typeof f.receiptSentAt === 'string' && f.receiptSentAt !== '') {
    return json(
      {
        ok: true,
        alreadySent: true,
        messageId: typeof f.receiptMessageId === 'string' ? f.receiptMessageId : null,
      },
      200,
      origin,
    );
  }
  const digits = normalizeWaId(mobile);
  if (digits === null || productName === '' || !(amount > 0)) {
    return json({ error: 'order-not-found' }, 404, origin);
  }
  const sent = await graphSendTemplate(
    env,
    digits,
    receiptTemplate(env),
    'bn',
    receiptTemplateParameters({ productName, amount, trxId, orderId }),
  );
  if (!sent.ok || sent.messageId === null) {
    const status = sent.status === 429 ? 429 : 502;
    return json({ error: sent.error ?? 'provider-error' }, status, origin);
  }
  await firestorePatchDoc(sa, STORE_ORDERS_COLLECTION, orderId, {
    receiptSentAt: new Date().toISOString(),
    receiptMessageId: sent.messageId,
  });
  return json({ ok: true, messageId: sent.messageId }, 200, origin);
}

async function handleBroadcast(request: Request, env: Env): Promise<Response> {
  const origin = request.headers.get('Origin');
  const secret = checkWorkerSecret(request, env);
  if (!secret.ok) return json({ error: secret.error }, secret.status, origin);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: 'invalid-json' }, 400, origin);
  }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return json({ error: 'invalid-request' }, 400, origin);
  }
  const b = body as Record<string, unknown>;
  const templateName = typeof b.template === 'string' ? b.template : dailyTemplate(env);
  const language = b.language === 'en' ? 'en' : 'bn';
  const parameters = Array.isArray(b.parameters)
    ? (b.parameters as unknown[]).filter((p): p is string => typeof p === 'string')
    : [];
  const dryRun = b.dryRun === true;
  if (!dryRun && (env.BROADCAST_ENABLED ?? '').trim() !== 'true') {
    return json({ error: 'broadcast-disabled' }, 403, origin);
  }
  const token = (env.WHATSAPP_TOKEN ?? '').trim();
  if (token === '') return json({ error: 'provider-not-configured' }, 503, origin);
  const sa = serviceAccount(env);
  if (sa === null) return json({ error: 'store-not-configured' }, 503, origin);
  const optins = await firestoreQuery(sa, OPTINS_COLLECTION, [{ field: 'active', value: true }], 250);
  if (!optins.ok || optins.data === null) {
    return json({ error: 'store-error' }, 502, origin);
  }
  const phones = optins.data
    .map((d) => (typeof d.fields.phone === 'string' ? normalizeWaId(d.fields.phone) : null))
    .filter((p): p is string => p !== null);
  if (dryRun) {
    // Sends nothing: count + masked sample only, never full numbers.
    const sample = phones.slice(0, 3).map((p) => `${p.slice(0, 5)}${'•'.repeat(Math.max(0, p.length - 5))}`);
    return json({ ok: true, dryRun: true, recipients: phones.length, sample }, 200, origin);
  }
  let sent = 0;
  let failed = 0;
  const limited = checkRateLimit(`broadcast:${clientIp(request)}`, 5, Date.now());
  if (limited !== null) {
    return json({ error: 'rate-limited' }, 429, origin, { 'Retry-After': String(limited) });
  }
  for (const phone of phones.slice(0, BROADCAST_MAX_RECIPIENTS)) {
    const r = await graphSendTemplate(env, phone, templateName, language, parameters);
    if (r.ok) sent++;
    else failed++;
    await new Promise((resolve) => setTimeout(resolve, BROADCAST_SEND_GAP_MS));
  }
  return json({ ok: true, sent, failed, skipped: Math.max(0, phones.length - BROADCAST_MAX_RECIPIENTS) }, 200, origin);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get('Origin');
    const url = new URL(request.url);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }
    if (origin !== null && !ALLOWED_ORIGINS.has(origin)) {
      return json({ error: 'forbidden-origin' }, 403, origin);
    }

    if (request.method === 'GET' && url.pathname === '/') {
      return json({ ok: true, service: 'eduvelto-whatsapp' }, 200, origin);
    }
    if (request.method === 'GET' && url.pathname === '/status') {
      return json(
        {
          configured: (env.WHATSAPP_TOKEN ?? '').trim() !== '',
          verifyTokenConfigured: (env.WHATSAPP_VERIFY_TOKEN ?? '').trim() !== '',
          workerSecretConfigured: (env.WHATSAPP_WORKER_SECRET ?? '').trim() !== '',
          storeConfigured: parseServiceAccount(env.FIREBASE_SERVICE_ACCOUNT) !== null,
          phoneNumberId: phoneNumberId(env),
          wabaId: wabaId(env),
          broadcastEnabled: (env.BROADCAST_ENABLED ?? '').trim() === 'true',
          forwardTemplate: forwardTemplate(env),
          receiptTemplate: receiptTemplate(env),
          dailyTemplate: dailyTemplate(env),
        },
        200,
        origin,
      );
    }
    if (url.pathname === '/webhook' && request.method === 'GET') {
      const mode = url.searchParams.get('hub.mode');
      const token = url.searchParams.get('hub.verify_token');
      const challenge = url.searchParams.get('hub.challenge');
      const configured = (env.WHATSAPP_VERIFY_TOKEN ?? '').trim();
      if (configured === '') return json({ error: 'webhook-not-configured' }, 503, origin);
      if (mode === 'subscribe' && token === configured && challenge !== null && challenge !== '') {
        return new Response(challenge, { status: 200, headers: { 'Content-Type': 'text/plain' } });
      }
      return json({ error: 'webhook-verification-failed' }, 403, origin);
    }
    if (url.pathname === '/webhook' && request.method === 'POST') {
      return handleWebhookPost(request, env);
    }
    if (url.pathname === '/send' && request.method === 'POST') {
      return handleSend(request, env);
    }
    if (url.pathname === '/send-receipt' && request.method === 'POST') {
      return handleSendReceipt(request, env);
    }
    if (url.pathname === '/broadcast' && request.method === 'POST') {
      return handleBroadcast(request, env);
    }
    return json({ error: 'not-found' }, 404, origin);
  },
};
