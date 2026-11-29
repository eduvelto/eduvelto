// Unit tests — /store receipt API hook (src/lib/whatsappReceipt.ts).
// The hook is DISABLED by default and must send nothing until the
// owner enables it after the token + approved template exist. Every
// network call is stubbed; no live send, no Worker, no token.

import { describe, it, expect, vi } from 'vitest';
import { requestStoreReceiptViaApi, WHATSAPP_API_RECEIPT_ENABLED } from '../whatsappReceipt';
import type { StoreReceipt } from '../store';

const RECEIPT: StoreReceipt = {
  orderId: 'order-1',
  productId: 'p3',
  productName: 'BCS English Premium Question Bank',
  amount: 149,
  trxId: 'ABC1234567',
  name: 'Test Buyer',
  mobile: '01712345678',
  method: 'bkash',
  time: new Date().toISOString(),
};

function okResponse(body: unknown): Response {
  return new Response(JSON.stringify(body), { status: 200, headers: { 'Content-Type': 'application/json' } });
}

function errorResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

describe('requestStoreReceiptViaApi — disabled by default', () => {
  it('the flag is false in the shipped code', () => {
    expect(WHATSAPP_API_RECEIPT_ENABLED).toBe(false);
  });

  it('sends nothing (no fetch call) while disabled', async () => {
    const fetchFn = vi.fn();
    const res = await requestStoreReceiptViaApi(RECEIPT, { fetchFn });
    expect(res).toEqual({ sent: false, reason: 'disabled' });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('sends nothing when enabled but no Worker URL is set', async () => {
    const fetchFn = vi.fn();
    const res = await requestStoreReceiptViaApi(RECEIPT, { enabled: true, workerUrl: '', fetchFn });
    expect(res).toEqual({ sent: false, reason: 'not-configured' });
    expect(fetchFn).not.toHaveBeenCalled();
  });
});

describe('requestStoreReceiptViaApi — enabled path (stubbed fetch)', () => {
  const OPTS = { enabled: true, workerUrl: 'https://eduvelto-whatsapp.eduvelto.workers.dev' };

  it('POSTs {orderId, trxId} to /send-receipt and returns the message id', async () => {
    const fetchFn = vi.fn().mockResolvedValue(okResponse({ ok: true, messageId: 'wamid.receipt1' }));
    const res = await requestStoreReceiptViaApi(RECEIPT, { ...OPTS, fetchFn });
    expect(res).toEqual({ sent: true, messageId: 'wamid.receipt1' });
    expect(fetchFn).toHaveBeenCalledTimes(1);
    const [url, init] = fetchFn.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://eduvelto-whatsapp.eduvelto.workers.dev/send-receipt');
    expect(JSON.parse(String(init.body))).toEqual({ orderId: 'order-1', trxId: 'ABC1234567' });
  });

  it('maps provider-not-configured, order-not-found and receipt-expired', async () => {
    const cases: Array<[unknown, { sent: false; reason: string }]> = [
      [errorResponse(503, { error: 'provider-not-configured' }), { sent: false, reason: 'provider-not-configured' }],
      [errorResponse(404, { error: 'order-not-found' }), { sent: false, reason: 'order-not-found' }],
      [errorResponse(410, { error: 'receipt-expired' }), { sent: false, reason: 'receipt-expired' }],
    ];
    for (const [response, expected] of cases) {
      const fetchFn = vi.fn().mockResolvedValue(response);
      expect(await requestStoreReceiptViaApi(RECEIPT, { ...OPTS, fetchFn })).toEqual(expected);
    }
  });

  it('never throws: a network failure returns failed', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error('network down'));
    await expect(requestStoreReceiptViaApi(RECEIPT, { ...OPTS, fetchFn })).resolves.toEqual({
      sent: false,
      reason: 'failed',
    });
  });
});
