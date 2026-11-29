// Shared helpers for the WhatsApp Pages Functions (29 Nov 2026).
//
// These Functions sit between the browser and the Worker:
//   browser -> /api/whatsapp/send|status|broadcast -> Worker -> Graph API
// The browser never holds the WhatsApp token or the Worker secret.
//
// Admin check: the caller's Firebase ID token is decoded for its `sub`
// (uid); the uid's role is read from Firestore REST with the caller's
// OWN token (rules allow a user to read their own doc). Firestore
// validates the token signature, so no API key is needed here.
// (Files whose name starts with `_` are not routed by Pages.)

export const FIRESTORE_BASE =
  'https://firestore.googleapis.com/v1/projects/eduvelto/databases/(default)/documents';

export function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

function decodeJwtPayload(token) {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  try {
    const json = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** Verifies the caller is an admin/owner.
 *  Returns { uid } on success, else { error, status }. */
export async function verifyAdmin(request) {
  const auth = request.headers.get('authorization') ?? '';
  const idToken = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  if (!idToken) return { error: 'missing-id-token', status: 401 };
  const payload = decodeJwtPayload(idToken);
  const uid = payload && typeof payload.sub === 'string' ? payload.sub : '';
  if (!uid) return { error: 'invalid-id-token', status: 401 };
  let res;
  try {
    res = await fetch(`${FIRESTORE_BASE}/users/${encodeURIComponent(uid)}`, {
      headers: { authorization: `Bearer ${idToken}` },
    });
  } catch {
    return { error: 'admin-check-failed', status: 502 };
  }
  if (!res.ok) return { error: 'not-admin', status: 403 };
  const doc = await res.json().catch(() => null);
  const role = doc && doc.fields && doc.fields.role && doc.fields.role.stringValue;
  if (role !== 'admin' && role !== 'owner') return { error: 'not-admin', status: 403 };
  return { uid };
}

/** Calls the WhatsApp Worker with the shared secret.
 *  Returns { ok, status, body } — body is the Worker's JSON. */
export async function callWorker(env, path, method, body) {
  const workerUrl = (env.WHATSAPP_WORKER_URL || '').replace(/\/+$/, '');
  const secret = env.WHATSAPP_WORKER_SECRET || '';
  if (!workerUrl || !secret) {
    return { ok: false, status: 503, body: { error: 'whatsapp-not-configured' } };
  }
  const res = await fetch(`${workerUrl}${path}`, {
    method,
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${secret}`,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let parsed = null;
  try {
    parsed = JSON.parse(text);
  } catch {
    // Non-JSON upstream body — fall through to the generic error.
  }
  return { ok: res.ok, status: res.status, body: parsed ?? { error: 'worker-bad-response' } };
}
