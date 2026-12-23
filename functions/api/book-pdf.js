// Cloudflare Pages Function — GET /api/book-pdf?book=<bookId>
//
// Streams a library book's read-only PDF. The PDF bytes live as base64
// fields on the book's Firestore doc (pdfBase64 = full book, signed-in
// readers only; pdfPreviewBase64 = cover + first topic, guests) — see
// render-check-2026-12-04-library-books/pilot/upload_pilot_pdf.mjs.
// No direct file URL exists anywhere: the viewer fetches this endpoint
// as a blob and renders it with pdf.js. The response is always
// `Content-Disposition: inline`; no download/print/open affordance is
// ever served here.
//
// Auth: the caller's Firebase ID token (optional, Bearer). A usable
// signed-in token gets the FULL pdf; guests — or an invalid/expired
// token — get the PREVIEW pdf. The token is proven genuine by reading
// the book doc from Firestore REST with the caller's OWN token:
// Firestore validates the signature, so no API key is needed here
// (same trust model as functions/api/whatsapp/_auth.js). A token that
// Firestore rejects falls back to the guest preview, not an error.
//
// Honest limit: the books collection is publicly readable, so the base64
// fields are obscurity + baked-in watermark protection, not DRM. A
// determined user with SDK knowledge could read the field directly; the
// endpoint + login gating is the real control, and screenshots can never
// be stopped. Do not present this as DRM anywhere user-facing.

const FIRESTORE_BASE =
  'https://firestore.googleapis.com/v1/projects/eduvelto/databases/(default)/documents';
const BOOK_ID_RE = /^[a-z0-9][a-z0-9-]{2,80}$/;

function jsonError(error, status) {
  return new Response(JSON.stringify({ error }), {
    status,
    headers: { 'content-type': 'application/json', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store' },
  });
}

/** Decode a JWT payload without verifying it (verification happens at
 *  the Firestore read below, which rejects a forged token). */
function decodeJwtPayload(token) {
  if (!token || token.split('.').length !== 3) return null;
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

function isTokenUsable(payload) {
  if (!payload || typeof payload.sub !== 'string' || payload.sub.length === 0) return false;
  if (typeof payload.exp === 'number' && payload.exp * 1000 < Date.now()) return false;
  return true;
}

function b64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

async function fetchBookDoc(bookId, idToken) {
  const headers = idToken ? { authorization: `Bearer ${idToken}` } : {};
  try {
    const res = await fetch(
      `${FIRESTORE_BASE}/books/${encodeURIComponent(bookId)}`,
      { headers },
    );
    if (res.status === 404) return { notFound: true };
    if (res.status === 401 || res.status === 403) return { authRejected: true };
    if (!res.ok) return { failed: true };
    return { doc: await res.json().catch(() => null) };
  } catch {
    return { failed: true };
  }
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const bookId = url.searchParams.get('book') ?? '';
  if (!BOOK_ID_RE.test(bookId)) return jsonError('bad-book', 400);

  const auth = context.request.headers.get('authorization') ?? '';
  const idToken = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const signedIn = isTokenUsable(decodeJwtPayload(idToken));

  // Signed-in: read with the caller's token (Firestore validates it).
  // A rejected token falls back to the guest preview instead of erroring.
  let result = await fetchBookDoc(bookId, signedIn ? idToken : null);
  let effectiveSignedIn = signedIn;
  if (result.authRejected && signedIn) {
    effectiveSignedIn = false;
    result = await fetchBookDoc(bookId, null);
  }
  if (result.notFound) return jsonError('book-not-found', 404);
  if (result.failed || !result.doc) return jsonError('book-fetch-failed', 502);

  const fields = result.doc.fields ?? {};
  const full = fields.pdfBase64?.stringValue ?? '';
  const preview = fields.pdfPreviewBase64?.stringValue ?? '';
  const b64 = effectiveSignedIn ? full || preview : preview;
  if (!b64) return jsonError('pdf-not-ready', 404);

  let bytes;
  try {
    bytes = b64ToBytes(b64);
  } catch {
    return jsonError('pdf-corrupt', 502);
  }

  return new Response(bytes, {
    status: 200,
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `inline; filename="${bookId}.pdf"`,
      'content-length': String(bytes.length),
      'cache-control': 'private, no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}
