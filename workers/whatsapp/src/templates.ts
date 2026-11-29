// Eduvelto WhatsApp Worker — Graph API message builders (pure).
//
// Template names follow Meta's rule: lowercase letters, digits and
// underscores only. The three templates the owner submits in
// WhatsApp Manager are named here so the Worker, the site and the
// template draft (workers/whatsapp/templates.md) can never drift
// apart — change a name in exactly one place (this file) and in
// Meta, never in only one of them.
//
//   eduvelto_store_receipt   UTILITY, bn — /store order receipt.
//   eduvelto_incoming_alert  UTILITY, bn — new-message alert forwarded
//                            to the owner's personal WhatsApp.
//   eduvelto_daily_update    MARKETING, bn — daily broadcast (opt-ins
//                            only; sending is disabled until the owner
//                            approves the recipient list + template).
//
// No message text is ever logged. Template parameters are capped
// (10 params, 1024 chars each) the way Meta caps them, so a bad
// caller fails here with a plain error instead of a Meta 400.

export const RECEIPT_TEMPLATE_NAME = 'eduvelto_store_receipt';
export const FORWARD_TEMPLATE_NAME = 'eduvelto_incoming_alert';
export const DAILY_TEMPLATE_NAME = 'eduvelto_daily_update';

export const MAX_TEMPLATE_PARAMETERS = 10;
export const MAX_TEMPLATE_PARAMETER_CHARS = 1024;
export const MAX_TEXT_MESSAGE_CHARS = 4096;
export const MAX_FORWARD_BODY_CHARS = 500;

const TEMPLATE_NAME_RE = /^[a-z0-9_]{1,128}$/;

export function isValidTemplateName(name: string): boolean {
  return TEMPLATE_NAME_RE.test(name);
}

/** Normalise a phone number to digits-only, E.164 without '+':
 *  a leading 0 is treated as a Bangladesh local number (0 -> 880),
 *  exactly like the site's wa.me link builder. Returns null when
 *  the result is not 8–15 digits. */
export function normalizeWaId(raw: string): string | null {
  let digits = raw.replace(/[^\d]/g, '');
  if (digits.startsWith('0')) digits = `880${digits.slice(1)}`;
  if (!/^\d{8,15}$/.test(digits)) return null;
  return digits;
}

export function truncateText(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return `${text.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`;
}

export interface TemplateMessage {
  messaging_product: 'whatsapp';
  recipient_type: 'individual';
  to: string;
  type: 'template';
  template: {
    name: string;
    language: { code: string };
    components: Array<{
      type: 'body';
      parameters: Array<{ type: 'text'; text: string }>;
    }>;
  };
}

export interface TextMessage {
  messaging_product: 'whatsapp';
  recipient_type: 'individual';
  to: string;
  type: 'text';
  text: { preview_url: false; body: string };
}

export function buildTemplateMessage(
  to: string,
  templateName: string,
  language: string,
  parameters: string[],
): { ok: true; value: TemplateMessage } | { ok: false; error: string } {
  const digits = normalizeWaId(to);
  if (digits === null) return { ok: false, error: 'invalid-recipient' };
  if (!isValidTemplateName(templateName)) return { ok: false, error: 'invalid-template-name' };
  if (language !== 'bn' && language !== 'en') return { ok: false, error: 'invalid-language' };
  if (parameters.length > MAX_TEMPLATE_PARAMETERS) return { ok: false, error: 'too-many-parameters' };
  for (const p of parameters) {
    if (typeof p !== 'string' || p.length > MAX_TEMPLATE_PARAMETER_CHARS) {
      return { ok: false, error: 'parameter-too-long' };
    }
  }
  return {
    ok: true,
    value: {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: digits,
      type: 'template',
      template: {
        name: templateName,
        language: { code: language },
        components: [
          {
            type: 'body',
            parameters: parameters.map((text) => ({ type: 'text', text })),
          },
        ],
      },
    },
  };
}

export function buildTextMessage(
  to: string,
  text: string,
): { ok: true; value: TextMessage } | { ok: false; error: string } {
  const digits = normalizeWaId(to);
  if (digits === null) return { ok: false, error: 'invalid-recipient' };
  if (typeof text !== 'string' || text.trim() === '' || text.length > MAX_TEXT_MESSAGE_CHARS) {
    return { ok: false, error: 'invalid-text' };
  }
  return {
    ok: true,
    value: {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: digits,
      type: 'text',
      text: { preview_url: false, body: text },
    },
  };
}

/** Receipt template parameters, in template order:
 *  {{1}} product title, {{2}} price (৳amount), {{3}} TrxID,
 *  {{4}} order id. The amount is formatted once here so the
 *  Worker and the site can never disagree about it. */
export function receiptTemplateParameters(order: {
  productName: string;
  amount: number;
  trxId: string;
  orderId: string;
}): string[] {
  return [order.productName, `৳${order.amount}`, order.trxId.toUpperCase(), order.orderId];
}

/** Forward (incoming-alert) template parameters, in template order:
 *  {{1}} sender's number, {{2}} the message text (truncated). */
export function forwardTemplateParameters(senderWaId: string, body: string): string[] {
  return [senderWaId, truncateText(body, MAX_FORWARD_BODY_CHARS)];
}
