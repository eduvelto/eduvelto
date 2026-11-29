// Unit tests — Eduvelto WhatsApp Worker (workers/whatsapp/src/index.ts).
// The handler uses only global fetch + WebCrypto, so it runs in plain
// Node under vitest with a stubbed fetch. No Worker runtime, no deploy,
// no token and no live call: every upstream (Graph API, Firestore REST,
// OAuth token exchange) is stubbed.
//
// Covers 29 Nov 2026: secret auth, request validation, Graph error
// mapping, webhook verification + signature, inbound store + forward,
// receipt validation (wrong TrxID / expired / already-sent), broadcast
// dry-run + disabled gate. No message text, phone number or token is
// asserted from an error body — error bodies carry codes only.

import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest';
import { createHmac } from 'node:crypto';
import worker from '../../../workers/whatsapp/src/index';
import { __clearTokenCacheForTests as clearFirestoreTokenCache } from '../../../workers/whatsapp/src/firestore';

const ORIGIN = 'https://eduvelto.com';
const WORKER_URL = 'https://eduvelto-whatsapp.eduvelto.workers.dev';
const SECRET = 'test-worker-secret-not-real';
const VERIFY_TOKEN = 'test-verify-token-not-real';

const ENV = {
  WHATSAPP_TOKEN: 'test-token-not-real',
  WHATSAPP_VERIFY_TOKEN: VERIFY_TOKEN,
  WHATSAPP_WORKER_SECRET: SECRET,
  PHONE_NUMBER_ID: '1368986152975057',
  WABA_ID: '3055928131413645',
  OWNER_FORWARD_NUMBER: '8801538264070',
  FORWARD_TEMPLATE: 'eduvelto_incoming_alert',
  RECEIPT_TEMPLATE: 'eduvelto_store_receipt',
  DAILY_TEMPLATE: 'eduvelto_daily_update',
  BROADCAST_ENABLED: 'false',
};

function graphOk(messageId: string): Response {
  return new Response(JSON.stringify({ messages: [{ id: messageId }] }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

function graphError(status: number): Response {
  return new Response(JSON.stringify({ error: { code: status, message: 'upstream failure' } }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function oauthOk(): Response {
  return new Response(JSON.stringify({ access_token: 'test-oauth-token', expires_in: 3600 }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

function firestoreDoc(name: string, fields: Record<string, unknown>): Response {
  const encoded: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (typeof v === 'string') encoded[k] = { stringValue: v };
    else if (typeof v === 'number') encoded[k] = { integerValue: String(v) };
    else if (typeof v === 'boolean') encoded[k] = { booleanValue: v };
    else encoded[k] = { stringValue: String(v) };
  }
  return new Response(JSON.stringify({ name, fields: encoded }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** A real RSA keypair for the service-account JWT path (generated
 *  fresh per test run — never a real key). */
async function testServiceAccount(): Promise<string> {
  const pair = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify'],
  );
  const der = await crypto.subtle.exportKey('pkcs8', pair.privateKey);
  const b64 = Buffer.from(der).toString('base64');
  const pem = `-----BEGIN PRIVATE KEY-----\n${b64.match(/.{1,64}/g)?.join('\n')}\n-----END PRIVATE KEY-----\n`;
  return JSON.stringify({ client_email: 'test@eduvelto.iam.gserviceaccount.com', private_key: pem });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  clearFirestoreTokenCache();
});

function request(
  path: string,
  init: RequestInit & { ip?: string } = {},
): Request {
  const headers = new Headers(init.headers ?? {});
  headers.set('Origin', ORIGIN);
  if (init.ip) headers.set('CF-Connecting-IP', init.ip);
  return new Request(`${WORKER_URL}${path}`, { ...init, headers });
}

describe('health + status', () => {
  it('GET / answers the health check', async () => {
    const res = await worker.fetch(request('/', { method: 'GET' }), ENV);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, service: 'eduvelto-whatsapp' });
  });

  it('GET /status reports config booleans and public IDs, never secrets', async () => {
    const res = await worker.fetch(request('/status', { method: 'GET' }), ENV);
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.configured).toBe(true);
    expect(body.verifyTokenConfigured).toBe(true);
    expect(body.phoneNumberId).toBe('1368986152975057');
    expect(body.wabaId).toBe('3055928131413645');
    expect(body.broadcastEnabled).toBe(false);
    expect(JSON.stringify(body)).not.toContain('test-token-not-real');
    expect(JSON.stringify(body)).not.toContain(SECRET);
  });

  it('GET /status reports unconfigured when the token is missing', async () => {
    const res = await worker.fetch(request('/status', { method: 'GET' }), { ...ENV, WHATSAPP_TOKEN: '' });
    expect(res.status).toBe(200);
    expect(((await res.json()) as Record<string, unknown>).configured).toBe(false);
  });

  it('rejects a foreign Origin with 403 and no upstream call', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(graphOk('wamid.1'));
    vi.stubGlobal('fetch', fetchImpl);
    const headers = new Headers({ Origin: 'https://evil.example', 'CF-Connecting-IP': '203.0.113.1' });
    const res = await worker.fetch(
      new Request(`${WORKER_URL}/status`, { method: 'GET', headers }),
      ENV,
    );
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'forbidden-origin' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});

describe('GET /webhook — Meta verification', () => {
  it('returns the challenge when mode + token match', async () => {
    const res = await worker.fetch(
      request(`/webhook?hub.mode=subscribe&hub.verify_token=${VERIFY_TOKEN}&hub.challenge=CHALLENGE123`, {
        method: 'GET',
      }),
      ENV,
    );
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('CHALLENGE123');
  });

  it('rejects a wrong verify token with 403', async () => {
    const res = await worker.fetch(
      request('/webhook?hub.mode=subscribe&hub.verify_token=nope&hub.challenge=CHALLENGE123', { method: 'GET' }),
      ENV,
    );
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'webhook-verification-failed' });
  });

  it('503s when no verify token is configured', async () => {
    const res = await worker.fetch(
      request(`/webhook?hub.mode=subscribe&hub.verify_token=${VERIFY_TOKEN}&hub.challenge=X`, { method: 'GET' }),
      { ...ENV, WHATSAPP_VERIFY_TOKEN: '' },
    );
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'webhook-not-configured' });
  });
});

describe('POST /webhook — signature + inbound store + forward', () => {
  const INBOUND = {
    object: 'whatsapp_business_account',
    entry: [
      {
        id: '3055928131413645',
        changes: [
          {
            field: 'messages',
            value: {
              messaging_product: 'whatsapp',
              metadata: { display_phone_number: '8801518926854', phone_number_id: '1368986152975057' },
              messages: [
                {
                  from: '8801712345678',
                  id: 'wamid.inbound1',
                  timestamp: '1795919757',
                  type: 'text',
                  text: { body: 'আসসালামু আলাইকুম, প্রোডাক্টটা কিনতে চাই' },
                },
              ],
            },
          },
        ],
      },
    ],
  };

  it('stores the inbound message and forwards it to the owner via template', async () => {
    const sa = await testServiceAccount();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, body: typeof init?.body === 'string' ? init.body : '' });
      if (url.includes('oauth2.googleapis.com')) return oauthOk();
      if (url.includes('graph.facebook.com')) return graphOk('wamid.forward1');
      if (url.includes('firestore.googleapis.com')) {
        return firestoreDoc(
          'projects/eduvelto/databases/(default)/documents/whatsappMessages/wamid.inbound1',
          { waId: '8801712345678' },
        );
      }
      throw new Error(`unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      request('/webhook', { method: 'POST', body: JSON.stringify(INBOUND), ip: '203.0.113.11' }),
      { ...ENV, FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ received: true, stored: 1, forwarded: 1, statuses: 0, errors: [] });
    // Firestore create for the inbound doc…
    const storeCall = calls.find((c) => c.url.includes('whatsappMessages?documentId=wamid.inbound1'));
    expect(storeCall).toBeDefined();
    expect(storeCall?.body).toContain('8801712345678');
    // …and one Graph template call to the owner's personal number.
    const graphCall = calls.find((c) => c.url.includes('graph.facebook.com'));
    expect(graphCall).toBeDefined();
    const graphBody = JSON.parse(graphCall?.body ?? '{}') as Record<string, unknown>;
    expect(graphBody.to).toBe('8801538264070');
    expect((graphBody.template as Record<string, unknown>).name).toBe('eduvelto_incoming_alert');
    // The forward must never target the test number or the payment number.
    expect(JSON.stringify(calls)).not.toContain('15558125539');
    expect(JSON.stringify(calls)).not.toContain('8801975225751');
  });

  it('still returns 200 with the message stored when the token is missing (forward pending, not faked)', async () => {
    const sa = await testServiceAccount();
    const fetchImpl = vi.fn(async (url: string) => {
      if (url.includes('oauth2.googleapis.com')) return oauthOk();
      if (url.includes('firestore.googleapis.com')) {
        return firestoreDoc(
          'projects/eduvelto/databases/(default)/documents/whatsappMessages/wamid.inbound1',
          { waId: '8801712345678' },
        );
      }
      throw new Error(`unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      request('/webhook', { method: 'POST', body: JSON.stringify(INBOUND), ip: '203.0.113.12' }),
      { ...ENV, WHATSAPP_TOKEN: '', FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      received: true,
      stored: 1,
      forwarded: 0,
      statuses: 0,
      errors: ['forward-not-configured'],
    });
    expect(fetchImpl).not.toHaveBeenCalledWith(expect.stringContaining('graph.facebook.com'), expect.anything());
  });

  it('applies delivery statuses to the stored outbox doc (PATCH by wamid)', async () => {
    const sa = await testServiceAccount();
    const calls: string[] = [];
    const fetchImpl = vi.fn(async (url: string) => {
      calls.push(url);
      if (url.includes('oauth2.googleapis.com')) return oauthOk();
      if (url.includes('firestore.googleapis.com')) {
        return firestoreDoc(
          'projects/eduvelto/databases/(default)/documents/whatsappMessages/wamid.out1',
          { status: 'delivered' },
        );
      }
      throw new Error(`unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchImpl);
    const payload = {
      object: 'whatsapp_business_account',
      entry: [
        {
          id: '3055928131413645',
          changes: [
            {
              field: 'messages',
              value: {
                statuses: [{ id: 'wamid.out1', status: 'delivered', timestamp: '1795919757', recipient_id: '8801712345678' }],
              },
            },
          ],
        },
      ],
    };
    const res = await worker.fetch(
      request('/webhook', { method: 'POST', body: JSON.stringify(payload), ip: '203.0.113.13' }),
      { ...ENV, FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ received: true, stored: 0, forwarded: 0, statuses: 1, errors: [] });
    expect(calls.some((u) => u.includes('whatsappMessages/wamid.out1') && u.includes('updateMask'))).toBe(true);
  });

  it('rejects a bad webhook signature with 401 when the app secret is set', async () => {
    const fetchImpl = vi.fn();
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      request('/webhook', {
        method: 'POST',
        body: JSON.stringify(INBOUND),
        headers: { 'X-Hub-Signature-256': 'sha256=deadbeef', 'Content-Type': 'application/json' },
        ip: '203.0.113.14',
      }),
      { ...ENV, WHATSAPP_APP_SECRET: 'test-app-secret' },
    );
    expect(res.status).toBe(401);
    expect(await res.json()).toEqual({ error: 'bad-signature' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('accepts a correct webhook signature', async () => {
    const sa = await testServiceAccount();
    const raw = JSON.stringify(INBOUND);
    const sig = `sha256=${createHmac('sha256', 'test-app-secret').update(raw).digest('hex')}`;
    const fetchImpl = vi.fn(async (url: string) => {
      if (url.includes('oauth2.googleapis.com')) return oauthOk();
      if (url.includes('graph.facebook.com')) return graphOk('wamid.forward1');
      if (url.includes('firestore.googleapis.com')) {
        return firestoreDoc(
          'projects/eduvelto/databases/(default)/documents/whatsappMessages/wamid.inbound1',
          { waId: '8801712345678' },
        );
      }
      throw new Error(`unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      request('/webhook', {
        method: 'POST',
        body: raw,
        headers: { 'X-Hub-Signature-256': sig, 'Content-Type': 'application/json' },
        ip: '203.0.113.15',
      }),
      { ...ENV, WHATSAPP_APP_SECRET: 'test-app-secret', FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(res.status).toBe(200);
    expect(((await res.json()) as Record<string, unknown>).received).toBe(true);
  });
});

describe('POST /send — shared-secret gate + Graph mapping', () => {
  function sendRequest(body: unknown, ip: string, secret: string | null = SECRET): Request {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (secret !== null) headers.Authorization = `Bearer ${secret}`;
    return request('/send', { method: 'POST', body: JSON.stringify(body), headers, ip });
  }

  it('sends a template message and stores the outbox doc (id = wamid)', async () => {
    const sa = await testServiceAccount();
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, body: typeof init?.body === 'string' ? init.body : '' });
      if (url.includes('oauth2.googleapis.com')) return oauthOk();
      if (url.includes('graph.facebook.com')) return graphOk('wamid.out9');
      if (url.includes('firestore.googleapis.com')) {
        return firestoreDoc(
          'projects/eduvelto/databases/(default)/documents/whatsappMessages/wamid.out9',
          { waId: '8801712345678' },
        );
      }
      throw new Error(`unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      sendRequest(
        {
          to: '01712345678',
          type: 'template',
          template: { name: 'eduvelto_store_receipt', language: 'bn', parameters: ['P', '৳149', 'ABC1234567', 'ord1'] },
        },
        '203.0.113.21',
      ),
      { ...ENV, FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, messageId: 'wamid.out9' });
    const graphCall = calls.find((c) => c.url.includes('graph.facebook.com'));
    expect(graphCall).toBeDefined();
    const graphBody = JSON.parse(graphCall?.body ?? '{}') as Record<string, unknown>;
    expect(graphBody.to).toBe('8801712345678');
    expect(graphBody.type).toBe('template');
    expect(calls.some((c) => c.url.includes('whatsappMessages?documentId=wamid.out9'))).toBe(true);
  });

  it('sends a free-form text message', async () => {
    const fetchImpl = vi.fn(async (url: string) => {
      if (url.includes('graph.facebook.com')) return graphOk('wamid.out10');
      throw new Error(`unexpected fetch: ${url}`);
    });
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      sendRequest({ to: '8801712345678', type: 'text', text: 'আসসালামু আলাইকুম' }, '203.0.113.22'),
      ENV,
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, messageId: 'wamid.out10' });
  });

  it('rejects a missing or wrong worker secret with 401 and no Graph call', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(graphOk('wamid.x'));
    vi.stubGlobal('fetch', fetchImpl);
    const noSecret = await worker.fetch(
      sendRequest({ to: '8801712345678', type: 'text', text: 'hi' }, '203.0.113.23', null),
      ENV,
    );
    expect(noSecret.status).toBe(401);
    const wrongSecret = await worker.fetch(
      sendRequest({ to: '8801712345678', type: 'text', text: 'hi' }, '203.0.113.24', 'wrong'),
      ENV,
    );
    expect(wrongSecret.status).toBe(401);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('503s when no worker secret is configured (never an open door)', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(graphOk('wamid.x'));
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      sendRequest({ to: '8801712345678', type: 'text', text: 'hi' }, '203.0.113.25'),
      { ...ENV, WHATSAPP_WORKER_SECRET: '' },
    );
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'worker-not-configured' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('rejects an invalid template name and an invalid recipient with 400, no Graph call', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(graphOk('wamid.x'));
    vi.stubGlobal('fetch', fetchImpl);
    const badName = await worker.fetch(
      sendRequest({ to: '8801712345678', type: 'template', template: { name: 'Bad Name!', parameters: [] } }, '203.0.113.26'),
      ENV,
    );
    expect(badName.status).toBe(400);
    const badTo = await worker.fetch(
      sendRequest({ to: 'not-a-number', type: 'text', text: 'hi' }, '203.0.113.27'),
      ENV,
    );
    expect(badTo.status).toBe(400);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('maps a Graph 401 to provider-auth-failed (502) and a 429 to 429', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(graphError(401))
      .mockResolvedValueOnce(graphError(429));
    vi.stubGlobal('fetch', fetchImpl);
    const authFail = await worker.fetch(
      sendRequest({ to: '8801712345678', type: 'text', text: 'hi' }, '203.0.113.28'),
      ENV,
    );
    expect(authFail.status).toBe(502);
    expect(await authFail.json()).toEqual({ error: 'provider-auth-failed' });
    const limited = await worker.fetch(
      sendRequest({ to: '8801712345678', type: 'text', text: 'hi' }, '203.0.113.29'),
      ENV,
    );
    expect(limited.status).toBe(429);
    expect(await limited.json()).toEqual({ error: 'provider-rate-limited' });
  });

  it('never echoes the recipient number in an error body', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(graphError(500));
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      sendRequest({ to: '8801712345678', type: 'text', text: 'hi' }, '203.0.113.30'),
      ENV,
    );
    expect(JSON.stringify(await res.json())).not.toContain('8801712345678');
  });
});

describe('POST /send-receipt — order-validated receipt send', () => {
  const ORDER_FIELDS = {
    name: 'Test Buyer',
    mobile: '01712345678',
    method: 'bkash',
    productId: 'p3',
    productName: 'BCS English Premium Question Bank',
    trxId: 'ABC1234567',
    amount: 149,
    createdAt: new Date().toISOString(),
  };
  const ORDER_DOC = 'projects/eduvelto/databases/(default)/documents/storeOrders/order-1';

  /** Routes stub fetch: OAuth, Firestore GET/PATCH, Graph send. */
  function receiptFetch(overrides: Partial<typeof ORDER_FIELDS> = {}, graphStatus = 200) {
    const calls: Array<{ url: string; body: string }> = [];
    const fields = { ...ORDER_FIELDS, ...overrides };
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, body: typeof init?.body === 'string' ? init.body : '' });
      if (url.includes('oauth2.googleapis.com')) return oauthOk();
      if (url.includes('graph.facebook.com')) {
        return graphStatus === 200 ? graphOk('wamid.receipt1') : graphError(graphStatus);
      }
      if (url.includes('/storeOrders/order-1')) {
        if ((init?.method ?? 'GET') === 'PATCH') return firestoreDoc(ORDER_DOC, fields);
        return firestoreDoc(ORDER_DOC, fields);
      }
      throw new Error(`unexpected fetch: ${url}`);
    });
    return { fetchImpl, calls };
  }

  it('sends the receipt template and marks the order receiptSentAt', async () => {
    const sa = await testServiceAccount();
    const { fetchImpl, calls } = receiptFetch();
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      request('/send-receipt', {
        method: 'POST',
        body: JSON.stringify({ orderId: 'order-1', trxId: 'abc1234567' }),
        ip: '203.0.113.31',
      }),
      { ...ENV, FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, messageId: 'wamid.receipt1' });
    const graphCall = calls.find((c) => c.url.includes('graph.facebook.com'));
    const graphBody = JSON.parse(graphCall?.body ?? '{}') as Record<string, unknown>;
    expect(graphBody.to).toBe('8801712345678');
    expect((graphBody.template as Record<string, unknown>).name).toBe('eduvelto_store_receipt');
    const params = (
      ((graphBody.template as Record<string, unknown>).components as Array<Record<string, unknown>>)[0]
        .parameters as Array<Record<string, unknown>>
    ).map((p) => p.text);
    expect(params).toEqual(['BCS English Premium Question Bank', '৳149', 'ABC1234567', 'order-1']);
    expect(calls.some((c) => c.url.includes('/storeOrders/order-1') && c.body.includes('receiptSentAt'))).toBe(true);
  });

  it('returns 404 (not which field) for a wrong TrxID', async () => {
    const sa = await testServiceAccount();
    const { fetchImpl } = receiptFetch();
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      request('/send-receipt', {
        method: 'POST',
        body: JSON.stringify({ orderId: 'order-1', trxId: 'ZZZ9999999' }),
        ip: '203.0.113.32',
      }),
      { ...ENV, FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'order-not-found' });
  });

  it('returns 410 for an order older than 24h and 200 alreadySent when already sent', async () => {
    const sa = await testServiceAccount();
    const old = receiptFetch({ createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString() });
    vi.stubGlobal('fetch', old.fetchImpl);
    const expired = await worker.fetch(
      request('/send-receipt', {
        method: 'POST',
        body: JSON.stringify({ orderId: 'order-1', trxId: 'ABC1234567' }),
        ip: '203.0.113.33',
      }),
      { ...ENV, FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(expired.status).toBe(410);
    expect(await expired.json()).toEqual({ error: 'receipt-expired' });

    const sent = receiptFetch({ receiptSentAt: new Date().toISOString(), receiptMessageId: 'wamid.old' } as never);
    vi.stubGlobal('fetch', sent.fetchImpl);
    const again = await worker.fetch(
      request('/send-receipt', {
        method: 'POST',
        body: JSON.stringify({ orderId: 'order-1', trxId: 'ABC1234567' }),
        ip: '203.0.113.34',
      }),
      { ...ENV, FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(again.status).toBe(200);
    expect(await again.json()).toEqual({ ok: true, alreadySent: true, messageId: 'wamid.old' });
    expect(sent.calls.some((c) => c.url.includes('graph.facebook.com'))).toBe(false);
  });

  it('503s when the token or the service account is missing', async () => {
    const sa = await testServiceAccount();
    const { fetchImpl } = receiptFetch();
    vi.stubGlobal('fetch', fetchImpl);
    const noToken = await worker.fetch(
      request('/send-receipt', {
        method: 'POST',
        body: JSON.stringify({ orderId: 'order-1', trxId: 'ABC1234567' }),
        ip: '203.0.113.35',
      }),
      { ...ENV, WHATSAPP_TOKEN: '', FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(noToken.status).toBe(503);
    expect(await noToken.json()).toEqual({ error: 'provider-not-configured' });
    const noSa = await worker.fetch(
      request('/send-receipt', {
        method: 'POST',
        body: JSON.stringify({ orderId: 'order-1', trxId: 'ABC1234567' }),
        ip: '203.0.113.36',
      }),
      ENV,
    );
    expect(noSa.status).toBe(503);
    expect(await noSa.json()).toEqual({ error: 'store-not-configured' });
  });
});

describe('POST /broadcast — opt-in template broadcast', () => {
  function broadcastFetch(phones: string[]) {
    const calls: Array<{ url: string; body: string }> = [];
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      calls.push({ url, body: typeof init?.body === 'string' ? init.body : '' });
      if (url.includes('oauth2.googleapis.com')) return oauthOk();
      if (url.includes('graph.facebook.com')) return graphOk('wamid.bc1');
      if (url.includes(':runQuery')) {
        const docs = phones.map((phone) => ({
          document: {
            name: `projects/eduvelto/databases/(default)/documents/whatsappOptIns/${phone}`,
            fields: { phone: { stringValue: phone }, active: { booleanValue: true } },
          },
        }));
        return new Response(JSON.stringify(docs), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }
      throw new Error(`unexpected fetch: ${url}`);
    });
    return { fetchImpl, calls };
  }

  function broadcastRequest(body: unknown, ip: string): Request {
    return request('/broadcast', {
      method: 'POST',
      body: JSON.stringify(body),
      headers: { Authorization: `Bearer ${SECRET}`, 'Content-Type': 'application/json' },
      ip,
    });
  }

  it('dry-run counts recipients and sends nothing, even while broadcasts are disabled', async () => {
    const sa = await testServiceAccount();
    const { fetchImpl, calls } = broadcastFetch(['8801712345678', '8801812345678']);
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      broadcastRequest({ template: 'eduvelto_daily_update', language: 'bn', parameters: ['২৯ নভেম্বর ২০২৬', '১২৩', 'নতুন মক'], dryRun: true }, '203.0.113.41'),
      { ...ENV, FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.dryRun).toBe(true);
    expect(body.recipients).toBe(2);
    expect(calls.some((c) => c.url.includes('graph.facebook.com'))).toBe(false);
    // The sample never carries a full phone number.
    expect(JSON.stringify(body.sample)).not.toContain('8801712345678');
  });

  it('refuses a real send with 403 while BROADCAST_ENABLED is false', async () => {
    const sa = await testServiceAccount();
    const { fetchImpl, calls } = broadcastFetch(['8801712345678']);
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      broadcastRequest({ template: 'eduvelto_daily_update', parameters: ['x', 'y', 'z'] }, '203.0.113.42'),
      { ...ENV, FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ error: 'broadcast-disabled' });
    expect(calls.some((c) => c.url.includes('graph.facebook.com'))).toBe(false);
  });

  it('sends to every opt-in when enabled and reports counts only', async () => {
    const sa = await testServiceAccount();
    const { fetchImpl, calls } = broadcastFetch(['8801712345678', '8801812345678']);
    vi.stubGlobal('fetch', fetchImpl);
    const res = await worker.fetch(
      broadcastRequest({ template: 'eduvelto_daily_update', parameters: ['২৯ নভেম্বর ২০২৬', '১২৩', 'নতুন মক'] }, '203.0.113.43'),
      { ...ENV, BROADCAST_ENABLED: 'true', FIREBASE_SERVICE_ACCOUNT: sa },
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, sent: 2, failed: 0, skipped: 0 });
    expect(calls.filter((c) => c.url.includes('graph.facebook.com'))).toHaveLength(2);
  });
});
