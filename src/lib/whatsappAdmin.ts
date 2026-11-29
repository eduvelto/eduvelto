// Eduvelto WhatsApp — admin client (admin inbox + broadcast).
//
// The admin page (/admin/whatsapp) reads incoming messages + opt-ins
// straight from Firestore (rules: admin-only read) and sends replies
// through the site's Pages Functions (/api/whatsapp/*), which verify
// the admin's Firebase ID token first and then call the Worker with
// the shared secret. The browser NEVER holds the WhatsApp token or
// the worker secret.
//
// Error handling is honest: every function returns a typed result or
// throws a plain Error with the server's error code — the page shows
// the code, never a fake success.

import {
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  doc,
  type Firestore,
} from 'firebase/firestore';
import { auth, db } from '../firebase';
import {
  WHATSAPP_MESSAGES_COLLECTION,
  WHATSAPP_OPTINS_COLLECTION,
  isWithin24h,
  type WhatsappMessage,
  type WhatsappOptIn,
  type WhatsappWorkerStatus,
} from './whatsapp';

export const WHATSAPP_INBOX_LIMIT = 100;
export const WHATSAPP_OPTINS_LIMIT = 250;

/** The caller's Firebase ID token for the Pages Function gate. */
export async function getAdminIdToken(): Promise<string | null> {
  const user = auth?.currentUser ?? null;
  if (user === null) return null;
  try {
    return await user.getIdToken();
  } catch {
    return null;
  }
}

function toIso(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'object' && 'toDate' in (value as Record<string, unknown>)) {
    try {
      return ((value as { toDate: () => Date }).toDate()).toISOString();
    } catch {
      return '';
    }
  }
  if (value instanceof Date) return value.toISOString();
  return '';
}

function asMessage(id: string, data: Record<string, unknown>): WhatsappMessage {
  const str = (key: string): string => (typeof data[key] === 'string' ? (data[key] as string) : '');
  const nullableStr = (key: string): string | null =>
    typeof data[key] === 'string' ? (data[key] as string) : null;
  return {
    id,
    waId: str('waId'),
    direction: data.direction === 'out' ? 'out' : 'in',
    type: str('type') || 'text',
    body: str('body'),
    templateName: nullableStr('templateName'),
    messageId: str('messageId') || id,
    status: str('status') || 'received',
    forwardStatus: str('forwardStatus') || 'pending',
    forwardMessageId: nullableStr('forwardMessageId'),
    conversationId: str('conversationId') || str('waId'),
    timestamp: toIso(data.timestamp) || toIso(data.createdAt),
    createdAt: toIso(data.createdAt),
    repliedAt: nullableStr('repliedAt'),
    replyMessageId: nullableStr('replyMessageId'),
    forwardedAt: nullableStr('forwardedAt'),
    readAt: nullableStr('readAt'),
  };
}

function asOptIn(id: string, data: Record<string, unknown>): WhatsappOptIn {
  return {
    id,
    phone: typeof data.phone === 'string' ? data.phone : id,
    name: typeof data.name === 'string' ? data.name : null,
    active: data.active === true,
    source: typeof data.source === 'string' ? data.source : '',
    optedInAt: toIso(data.optedInAt),
    updatedAt: toIso(data.updatedAt),
  };
}

/** Latest inbox messages (newest first). Admin-only read by rules. */
export async function fetchWhatsappMessages(
  firestoreDb: Firestore | null = db,
  max: number = WHATSAPP_INBOX_LIMIT,
): Promise<WhatsappMessage[]> {
  if (!firestoreDb) return [];
  const snap = await getDocs(
    query(
      collection(firestoreDb, WHATSAPP_MESSAGES_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(max),
    ),
  );
  return snap.docs.map((d) => asMessage(d.id, d.data() as Record<string, unknown>));
}

/** Opted-in broadcast recipients (newest first). Admin-only read. */
export async function fetchWhatsappOptIns(
  firestoreDb: Firestore | null = db,
  max: number = WHATSAPP_OPTINS_LIMIT,
): Promise<WhatsappOptIn[]> {
  if (!firestoreDb) return [];
  const snap = await getDocs(
    query(
      collection(firestoreDb, WHATSAPP_OPTINS_COLLECTION),
      orderBy('optedInAt', 'desc'),
      limit(max),
    ),
  );
  return snap.docs.map((d) => asOptIn(d.id, d.data() as Record<string, unknown>));
}

/** Mark one inbox message read (admin-only update by rules). */
export async function markWhatsappMessageRead(
  messageId: string,
  firestoreDb: Firestore | null = db,
): Promise<void> {
  if (!firestoreDb) return;
  await updateDoc(doc(firestoreDb, WHATSAPP_MESSAGES_COLLECTION, messageId), {
    readAt: new Date().toISOString(),
  });
}

/** Group inbox messages into conversations (latest first). */
export function groupWhatsappConversations(messages: WhatsappMessage[]): Array<{
  waId: string;
  messages: WhatsappMessage[];
  lastInboundAt: string | null;
  unread: number;
}> {
  const byWa = new Map<string, WhatsappMessage[]>();
  for (const m of messages) {
    const list = byWa.get(m.conversationId) ?? [];
    list.push(m);
    byWa.set(m.conversationId, list);
  }
  const out = [...byWa.entries()].map(([waId, list]) => {
    const sorted = [...list].sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    const inbound = sorted.filter((m) => m.direction === 'in');
    return {
      waId,
      messages: sorted,
      lastInboundAt: inbound.length > 0 ? inbound[inbound.length - 1].timestamp : null,
      unread: inbound.filter((m) => m.readAt === null).length,
    };
  });
  out.sort((a, b) => {
    const aLast = a.messages[a.messages.length - 1]?.timestamp ?? '';
    const bLast = b.messages[b.messages.length - 1]?.timestamp ?? '';
    return bLast.localeCompare(aLast);
  });
  return out;
}

/** Can the admin still reply free-form to this conversation? (Meta's
 *  24h customer-service window from the customer's last message.) */
export function canReplyFreeForm(conversation: { lastInboundAt: string | null }): boolean {
  if (conversation.lastInboundAt === null) return false;
  return isWithin24h(conversation.lastInboundAt);
}

// ---------------------------------------------------------------------------
// Pages Function calls (same-origin /api/whatsapp/*).
// ---------------------------------------------------------------------------

export type WhatsappFunctionResult =
  | { ok: true; messageId?: string; [key: string]: unknown }
  | { ok: false; error: string };

async function callWhatsappFunction(
  path: string,
  body: Record<string, unknown>,
  fetchFn: typeof fetch = fetch,
): Promise<WhatsappFunctionResult> {
  const token = await getAdminIdToken();
  if (token === null) return { ok: false, error: 'not-signed-in' };
  let res: Response;
  try {
    res = await fetchFn(path, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return { ok: false, error: 'request-failed' };
  }
  const parsed = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok) {
    const error = parsed !== null && typeof parsed.error === 'string' ? parsed.error : 'request-failed';
    return { ok: false, error };
  }
  return { ok: true, ...(parsed ?? {}) };
}

/** Send a reply (free-form text, or a template when the 24h window
 *  has closed). The Pages Function verifies the admin, the Worker
 *  sends it. */
export async function sendWhatsappReply(
  to: string,
  reply: { type: 'text'; text: string } | { type: 'template'; name: string; language: 'bn' | 'en'; parameters: string[] },
  fetchFn: typeof fetch = fetch,
): Promise<WhatsappFunctionResult> {
  if (reply.type === 'text') {
    return callWhatsappFunction('/api/whatsapp/send', { to, type: 'text', text: reply.text }, fetchFn);
  }
  return callWhatsappFunction(
    '/api/whatsapp/send',
    { to, type: 'template', template: { name: reply.name, language: reply.language, parameters: reply.parameters } },
    fetchFn,
  );
}

/** Live Worker config check for the admin status card. */
export async function getWhatsappStatus(fetchFn: typeof fetch = fetch): Promise<
  { ok: true; status: WhatsappWorkerStatus } | { ok: false; error: string }
> {
  const token = await getAdminIdToken();
  if (token === null) return { ok: false, error: 'not-signed-in' };
  let res: Response;
  try {
    res = await fetchFn('/api/whatsapp/status', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(15_000),
    });
  } catch {
    return { ok: false, error: 'request-failed' };
  }
  const parsed = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok || parsed === null) {
    const error = parsed !== null && typeof parsed.error === 'string' ? parsed.error : 'request-failed';
    return { ok: false, error };
  }
  return { ok: true, status: parsed as unknown as WhatsappWorkerStatus };
}

/** Broadcast dry-run (counts recipients, sends nothing) or real send
 *  (disabled server-side until the owner enables it). */
export async function sendWhatsappBroadcast(
  input: { template: string; language: 'bn' | 'en'; parameters: string[]; dryRun: boolean },
  fetchFn: typeof fetch = fetch,
): Promise<WhatsappFunctionResult> {
  return callWhatsappFunction('/api/whatsapp/broadcast', { ...input }, fetchFn);
}
