// Eduvelto WhatsApp — /store receipt API hook (29 Nov 2026).
//
// The receipt that buyers get TODAY is the wa.me link (the buyer
// taps it — see buildStoreReceiptWhatsAppUrl in store.ts). The
// WhatsApp Business API can send the receipt automatically instead,
// but ONLY once two owner steps are done:
//
//   1. WHATSAPP_TOKEN exists on the Worker, AND
//   2. the `eduvelto_store_receipt` template is APPROVED in
//      WhatsApp Manager.
//
// Until then this hook is DISABLED and sends NOTHING —
// WHATSAPP_API_RECEIPT_ENABLED stays `false` and the StorePage call
// site returns immediately without any network call. Flip the flag
// to `true` (and set VITE_WHATSAPP_WORKER_URL in the Pages build)
// only after both steps above are verified, then rebuild + deploy.
//
// When enabled, the hook POSTs {orderId, trxId} to the Worker's
// /send-receipt endpoint. The Worker reads the order from Firestore
// and only sends when the TrxID matches, the order is under 24h old
// and no receipt was sent yet — so a forged call without a real
// recent order's TrxID sends nothing. The hook never throws and
// never blocks the download: a failure only means "no automatic
// receipt", the wa.me button still works.

import { WHATSAPP_WORKER_URL } from './whatsapp';
import type { StoreReceipt } from './store';

/** Flip to true ONLY after the token + approved receipt template
 *  exist (see the header). Default false = send nothing, ever. */
export const WHATSAPP_API_RECEIPT_ENABLED = false;

export type ReceiptApiResult =
  | { sent: true; messageId: string | null }
  | { sent: false; reason: 'disabled' | 'not-configured' | 'failed' | 'provider-not-configured' | 'order-not-found' | 'receipt-expired' };

const RECEIPT_REQUEST_TIMEOUT_MS = 15_000;

/**
 * Request an automatic API receipt for a just-completed store order.
 * Fire-and-forget from the StorePage: never awaited for the
 * download, never throws. `fetchFn` exists so tests can stub the
 * network without touching the global fetch.
 */
export async function requestStoreReceiptViaApi(
  receipt: StoreReceipt,
  opts: { workerUrl?: string; enabled?: boolean; fetchFn?: typeof fetch } = {},
): Promise<ReceiptApiResult> {
  const enabled = opts.enabled ?? WHATSAPP_API_RECEIPT_ENABLED;
  if (!enabled) return { sent: false, reason: 'disabled' };
  const workerUrl = (opts.workerUrl ?? WHATSAPP_WORKER_URL).replace(/\/$/, '');
  if (workerUrl === '') return { sent: false, reason: 'not-configured' };
  const fetchFn = opts.fetchFn ?? fetch;
  try {
    const res = await fetchFn(`${workerUrl}/send-receipt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId: receipt.orderId, trxId: receipt.trxId }),
      signal: AbortSignal.timeout(RECEIPT_REQUEST_TIMEOUT_MS),
    });
    const body = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (!res.ok) {
      const error = body !== null && typeof body.error === 'string' ? body.error : 'failed';
      if (error === 'provider-not-configured') return { sent: false, reason: 'provider-not-configured' };
      if (error === 'order-not-found') return { sent: false, reason: 'order-not-found' };
      if (error === 'receipt-expired') return { sent: false, reason: 'receipt-expired' };
      return { sent: false, reason: 'failed' };
    }
    if (body !== null && body.ok === true) {
      return {
        sent: true,
        messageId: typeof body.messageId === 'string' ? body.messageId : null,
      };
    }
    return { sent: false, reason: 'failed' };
  } catch {
    return { sent: false, reason: 'failed' };
  }
}
