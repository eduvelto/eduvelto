// Eduvelto WhatsApp — shared site-side constants + types (29 Nov 2026).
//
// The business number +8801518926854 (display name "Eduvelto") is
// registered to the Cloud API under WABA 3055928131413645 (portfolio
// "Eduvelto" 1481934598341099). The Worker (workers/whatsapp/) is the
// only server that calls Meta's Graph API; the browser NEVER holds
// the WhatsApp token. The admin page talks to the Worker through the
// site's Pages Functions (/api/whatsapp/*), which verify the admin
// first; the /store receipt hook talks to the Worker's /send-receipt
// endpoint, which validates the order in Firestore before sending.
//
// Template names are the single source of truth in
// workers/whatsapp/src/templates.ts — the names below MUST match
// them (and the names submitted in WhatsApp Manager).

export const WHATSAPP_WABA_ID = '3055928131413645';
export const WHATSAPP_PHONE_NUMBER_ID = '1368986152975057';
/** The sender number, digits-only (E.164 without '+'). */
export const WHATSAPP_SENDER_NUMBER = '8801518926854';
/** Auto-forward destination for every incoming business-number
 *  message (owner order 29 Nov 2026, 07:38): the owner's PERSONAL
 *  WhatsApp — NOT the Eduvelto payment/support number. */
export const WHATSAPP_FORWARD_TO = '8801538264070';
/** The test-number account (+1 555-812-5539) also exists under the
 *  portfolio — it is Meta's test number and must NEVER be used as a
 *  sender. It is listed here only so code can refuse it by name. */
export const WHATSAPP_TEST_NUMBER = '15558125539';

export const WHATSAPP_MESSAGES_COLLECTION = 'whatsappMessages';
export const WHATSAPP_OPTINS_COLLECTION = 'whatsappOptIns';

export const WHATSAPP_RECEIPT_TEMPLATE = 'eduvelto_store_receipt';
export const WHATSAPP_FORWARD_TEMPLATE = 'eduvelto_incoming_alert';
export const WHATSAPP_DAILY_TEMPLATE = 'eduvelto_daily_update';

/** Starting messaging tier (29 Nov 2026): 250 business-initiated
 *  customers per 24h. Meta raises it automatically with usage. */
export const WHATSAPP_MESSAGING_LIMIT_PER_DAY = 250;

/** Worker base URL (Pages env var VITE_WHATSAPP_WORKER_URL once the
 *  Worker is deployed; empty until then — every caller treats an
 *  empty URL as "not configured" and sends nothing). */
export const WHATSAPP_WORKER_URL =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_WHATSAPP_WORKER_URL
    ? String(import.meta.env.VITE_WHATSAPP_WORKER_URL).replace(/\/$/, '')
    : '';

export type WhatsappDirection = 'in' | 'out';

export interface WhatsappMessage {
  id: string;
  waId: string;
  direction: WhatsappDirection;
  type: string;
  body: string;
  templateName: string | null;
  messageId: string;
  status: string;
  forwardStatus: string;
  forwardMessageId: string | null;
  conversationId: string;
  /** ISO timestamp (Meta's message timestamp). */
  timestamp: string;
  /** ISO timestamp (when the Worker stored the doc). */
  createdAt: string;
  repliedAt: string | null;
  replyMessageId: string | null;
  forwardedAt: string | null;
  readAt: string | null;
}

export interface WhatsappOptIn {
  id: string;
  phone: string;
  name: string | null;
  active: boolean;
  source: string;
  optedInAt: string;
  updatedAt: string;
}

export interface WhatsappWorkerStatus {
  configured: boolean;
  verifyTokenConfigured: boolean;
  workerSecretConfigured: boolean;
  storeConfigured: boolean;
  phoneNumberId: string;
  wabaId: string;
  broadcastEnabled: boolean;
  forwardTemplate: string;
  receiptTemplate: string;
  dailyTemplate: string;
}

/** Normalise a phone number to digits-only (leading 0 → 880),
 *  exactly like the wa.me link builder. Null when not 8–15 digits. */
export function normalizeWaId(raw: string): string | null {
  let digits = raw.replace(/[^\d]/g, '');
  if (digits.startsWith('0')) digits = `880${digits.slice(1)}`;
  if (!/^\d{8,15}$/.test(digits)) return null;
  return digits;
}

/** Is `isoTimestamp` within the last 24 hours? Meta allows a
 *  free-form reply only inside the 24h customer-service window
 *  that opens when the customer messages first. */
export function isWithin24h(isoTimestamp: string, nowMs: number = Date.now()): boolean {
  const ms = Date.parse(isoTimestamp);
  if (!Number.isFinite(ms)) return false;
  return nowMs - ms >= 0 && nowMs - ms <= 24 * 60 * 60 * 1000;
}

/** Display a phone number masked for logs/lists that non-admins
 *  might see (the admin inbox itself shows full numbers — admins
 *  need them to reply). */
export function maskWaId(waId: string): string {
  if (waId.length <= 5) return waId;
  return `${waId.slice(0, 5)}${'•'.repeat(waId.length - 5)}`;
}
