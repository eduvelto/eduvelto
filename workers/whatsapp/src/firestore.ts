// Eduvelto WhatsApp Worker — Firestore REST client (no dependencies).
//
// The Worker runs as plain JS in the Cloudflare dashboard editor (or
// via wrangler from src/), so it cannot use the Firebase Admin SDK.
// It talks to Firestore over the REST API instead, authenticated as a
// service account: a short-lived OAuth access token is minted from the
// FIREBASE_SERVICE_ACCOUNT secret (the service-account JSON, set with
// `wrangler secret put FIREBASE_SERVICE_ACCOUNT` — the JSON itself is
// NEVER in this repo, NEVER in chat, NEVER in a log).
//
// The OAuth token is minted with a hand-rolled RS256 JWT signed by
// WebCrypto (no npm deps): header + claims, base64url, PKCS#8 import,
// RSASSA-PKCS1-v1_5 + SHA-256. The token is cached in module memory
// until ~60 s before expiry.
//
// Firestore security rules are BYPASSED by a service-account OAuth
// token (admin privileges). That is why the client-side rules for
// whatsappMessages / whatsappOptIns are admin-only for reads and
// closed for writes: the Worker is the only writer, and the admin
// page is the only reader. Never widen those rules to compensate for
// a missing service account — set the secret instead.
//
// All helpers are pure except the fetch calls, so they are unit-
// testable in plain Node with a stubbed fetch (see
// src/lib/__tests__/whatsappWorker.test.ts).

export const FIRESTORE_PROJECT_ID = 'eduvelto';
const FIRESTORE_BASE = `https://firestore.googleapis.com/v1/projects/${FIRESTORE_PROJECT_ID}/databases/(default)/documents`;
const OAUTH_TOKEN_URL = 'https://oauth2.googleapis.com/token';
const OAUTH_SCOPE = 'https://www.googleapis.com/auth/datastore';

export interface ServiceAccount {
  client_email: string;
  private_key: string;
}

export function parseServiceAccount(raw: string | undefined): ServiceAccount | null {
  if (!raw || raw.trim() === '') return null;
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (typeof parsed.client_email !== 'string' || typeof parsed.private_key !== 'string') return null;
    return { client_email: parsed.client_email, private_key: parsed.private_key };
  } catch {
    return null;
  }
}

function base64urlEncode(bytes: ArrayBuffer | Uint8Array): string {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  for (let i = 0; i < arr.length; i++) binary += String.fromCharCode(arr[i]);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function pemToDer(pem: string): ArrayBuffer {
  const body = pem
    .replace(/-----BEGIN [A-Z ]+-----/g, '')
    .replace(/-----END [A-Z ]+-----/g, '')
    .replace(/\s+/g, '');
  const binary = atob(body);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out.buffer;
}

/** Build the signed JWT assertion for the OAuth token exchange. */
export async function buildServiceAccountJwt(
  sa: ServiceAccount,
  nowMs: number,
): Promise<string> {
  const header = base64urlEncode(new TextEncoder().encode(JSON.stringify({ alg: 'RS256', typ: 'JWT' })));
  const claims = base64urlEncode(
    new TextEncoder().encode(
      JSON.stringify({
        iss: sa.client_email,
        scope: OAUTH_SCOPE,
        aud: OAUTH_TOKEN_URL,
        iat: Math.floor(nowMs / 1000),
        exp: Math.floor(nowMs / 1000) + 3600,
      }),
    ),
  );
  const signingInput = `${header}.${claims}`;
  const key = await crypto.subtle.importKey(
    'pkcs8',
    pemToDer(sa.private_key),
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = await crypto.subtle.sign(
    'RSASSA-PKCS1-v1_5',
    key,
    new TextEncoder().encode(signingInput),
  );
  return `${signingInput}.${base64urlEncode(signature)}`;
}

interface TokenCache {
  token: string;
  expiresAtMs: number;
}

let tokenCache: TokenCache | null = null;

/** Mint (or reuse a cached) OAuth access token for the service account. */
export async function getServiceAccountToken(
  sa: ServiceAccount,
  fetchImpl: typeof fetch = fetch,
): Promise<string> {
  const now = Date.now();
  if (tokenCache !== null && tokenCache.expiresAtMs - 60_000 > now) return tokenCache.token;
  const assertion = await buildServiceAccountJwt(sa, now);
  const res = await fetchImpl(OAUTH_TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${encodeURIComponent(assertion)}`,
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error('oauth-token-exchange-failed');
  const json = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  const token = json !== null && typeof json.access_token === 'string' ? json.access_token : '';
  const expiresIn = json !== null && typeof json.expires_in === 'number' ? json.expires_in : 3600;
  if (token === '') throw new Error('oauth-token-exchange-failed');
  tokenCache = { token, expiresAtMs: now + expiresIn * 1000 };
  return token;
}

/** Test-only hook: clear the module-level token cache. */
export function __clearTokenCacheForTests(): void {
  tokenCache = null;
}

// ---------------------------------------------------------------------------
// Firestore value encoding (REST wire format).
// ---------------------------------------------------------------------------

export type FirestoreValue =
  | { stringValue: string }
  | { integerValue: string }
  | { booleanValue: boolean }
  | { timestampValue: string }
  | { nullValue: null }
  | { arrayValue: { values: FirestoreValue[] } }
  | { mapValue: { fields: Record<string, FirestoreValue> } };

export function toFirestoreValue(value: unknown): FirestoreValue {
  if (value === null || value === undefined) return { nullValue: null };
  if (typeof value === 'string') return { stringValue: value };
  if (typeof value === 'boolean') return { booleanValue: value };
  if (typeof value === 'number') {
    if (Number.isInteger(value)) return { integerValue: String(value) };
    // Firestore REST has doubleValue; the Worker only writes integers
    // and strings for its own docs — a non-integer number is stored
    // as its string form rather than failing the write.
    return { stringValue: String(value) };
  }
  if (value instanceof Date) return { timestampValue: value.toISOString() };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(toFirestoreValue) } };
  if (typeof value === 'object') {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) fields[k] = toFirestoreValue(v);
    return { mapValue: { fields } };
  }
  return { stringValue: String(value) };
}

export function fromFirestoreValue(value: FirestoreValue | undefined): unknown {
  if (value === undefined) return undefined;
  if ('stringValue' in value) return value.stringValue;
  if ('integerValue' in value) return Number(value.integerValue);
  if ('booleanValue' in value) return value.booleanValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('nullValue' in value) return null;
  if ('arrayValue' in value) return (value.arrayValue.values ?? []).map(fromFirestoreValue);
  if ('mapValue' in value) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value.mapValue.fields ?? {})) out[k] = fromFirestoreValue(v);
    return out;
  }
  return undefined;
}

export interface FirestoreDoc {
  name: string;
  fields: Record<string, unknown>;
}

/** Decode a Firestore REST document ({name, fields}) to plain fields. */
export function decodeFirestoreDoc(doc: unknown): FirestoreDoc | null {
  if (doc === null || typeof doc !== 'object') return null;
  const d = doc as Record<string, unknown>;
  if (typeof d.name !== 'string') return null;
  const rawFields = (d.fields ?? {}) as Record<string, FirestoreValue>;
  const fields: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rawFields)) fields[k] = fromFirestoreValue(v);
  return { name: d.name, fields };
}

export interface FirestoreResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
}

async function firestoreFetch(
  sa: ServiceAccount,
  path: string,
  init: RequestInit,
  fetchImpl: typeof fetch = fetch,
): Promise<{ status: number; json: unknown }> {
  const token = await getServiceAccountToken(sa, fetchImpl);
  const res = await fetchImpl(`${FIRESTORE_BASE}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(15_000),
  });
  const json = await res.json().catch(() => null);
  return { status: res.status, json };
}

/** GET one document by collection + id. 404 → {ok:false, status:404}. */
export async function firestoreGetDoc(
  sa: ServiceAccount,
  collection: string,
  docId: string,
  fetchImpl: typeof fetch = fetch,
): Promise<FirestoreResult<FirestoreDoc>> {
  try {
    const { status, json } = await firestoreFetch(
      sa,
      `/${encodeURIComponent(collection)}/${encodeURIComponent(docId)}`,
      { method: 'GET' },
      fetchImpl,
    );
    if (status === 404) return { ok: false, status, data: null, error: 'not-found' };
    if (status !== 200) return { ok: false, status, data: null, error: 'firestore-error' };
    const doc = decodeFirestoreDoc(json);
    if (doc === null) return { ok: false, status, data: null, error: 'firestore-error' };
    return { ok: true, status, data: doc, error: null };
  } catch {
    return { ok: false, status: 0, data: null, error: 'firestore-unreachable' };
  }
}

/** CREATE a document with an explicit id (POST ?documentId=...). */
export async function firestoreCreateDoc(
  sa: ServiceAccount,
  collection: string,
  docId: string,
  fields: Record<string, unknown>,
  fetchImpl: typeof fetch = fetch,
): Promise<FirestoreResult<FirestoreDoc>> {
  try {
    const encoded: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(fields)) encoded[k] = toFirestoreValue(v);
    const { status, json } = await firestoreFetch(
      sa,
      `/${encodeURIComponent(collection)}?documentId=${encodeURIComponent(docId)}`,
      { method: 'POST', body: JSON.stringify({ fields: encoded }) },
      fetchImpl,
    );
    if (status !== 200) return { ok: false, status, data: null, error: 'firestore-error' };
    const doc = decodeFirestoreDoc(json);
    if (doc === null) return { ok: false, status, data: null, error: 'firestore-error' };
    return { ok: true, status, data: doc, error: null };
  } catch {
    return { ok: false, status: 0, data: null, error: 'firestore-unreachable' };
  }
}

/** PATCH (merge) fields on a document. updateMask = the field names. */
export async function firestorePatchDoc(
  sa: ServiceAccount,
  collection: string,
  docId: string,
  fields: Record<string, unknown>,
  fetchImpl: typeof fetch = fetch,
): Promise<FirestoreResult<FirestoreDoc>> {
  try {
    const encoded: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(fields)) encoded[k] = toFirestoreValue(v);
    const mask = Object.keys(fields)
      .map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
      .join('&');
    const { status, json } = await firestoreFetch(
      sa,
      `/${encodeURIComponent(collection)}/${encodeURIComponent(docId)}?${mask}`,
      { method: 'PATCH', body: JSON.stringify({ fields: encoded }) },
      fetchImpl,
    );
    if (status !== 200) return { ok: false, status, data: null, error: 'firestore-error' };
    const doc = decodeFirestoreDoc(json);
    if (doc === null) return { ok: false, status, data: null, error: 'firestore-error' };
    return { ok: true, status, data: doc, error: null };
  } catch {
    return { ok: false, status: 0, data: null, error: 'firestore-unreachable' };
  }
}

/** Structured query: equality filters only (field == value), ordered
 *  by document id, capped at `limit`. Returns decoded docs. */
export async function firestoreQuery(
  sa: ServiceAccount,
  collection: string,
  filters: Array<{ field: string; value: string | boolean | number }>,
  limit: number,
  fetchImpl: typeof fetch = fetch,
): Promise<FirestoreResult<FirestoreDoc[]>> {
  try {
    const where =
      filters.length === 0
        ? undefined
        : {
            compositeFilter: {
              op: 'AND',
              filters: filters.map((f) => ({
                fieldFilter: { field: { fieldPath: f.field }, op: 'EQUAL', value: toFirestoreValue(f.value) },
              })),
            },
          };
    const body: Record<string, unknown> = {
      structuredQuery: {
        from: [{ collectionId: collection }],
        ...(where !== undefined ? { where } : {}),
        orderBy: [{ field: { fieldPath: '__name__' }, direction: 'ASCENDING' }],
        limit,
      },
    };
    const { status, json } = await firestoreFetch(
      sa,
      ':runQuery',
      { method: 'POST', body: JSON.stringify(body) },
      fetchImpl,
    );
    if (status !== 200 || !Array.isArray(json)) {
      return { ok: false, status, data: null, error: 'firestore-error' };
    }
    const docs: FirestoreDoc[] = [];
    for (const row of json) {
      const doc = decodeFirestoreDoc((row as Record<string, unknown>).document);
      if (doc !== null) docs.push(doc);
    }
    return { ok: true, status, data: docs, error: null };
  } catch {
    return { ok: false, status: 0, data: null, error: 'firestore-unreachable' };
  }
}
