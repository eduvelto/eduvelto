// Cloudflare Pages Function — GET /api/nctb-book?book=<bookId>
//
// Owner order (26 Dec 2026): NCTB textbooks must be READABLE inside
// eduvelto.com — no external link, no download button. This endpoint
// is the server half of that reader:
//
//   1. Reads the book doc from Firestore REST (public read) and
//      verifies it is an NCTB book whose stored sourceUrl is on the
//      official nctb.gov.bd host. Nothing is constructed from user
//      input: the only URL fetched first is the stored official
//      class page.
//   2. Fetches that official class page, finds the table row whose
//      text contains the book title, and takes the FIRST PDF link in
//      that row (Bangla version link-1, same rule as the Books app).
//      Later links in the row are tried in order if one fails.
//   3. Streams the PDF bytes back inline so the in-site pdf.js
//      viewer (BookPdfViewer, mode="nctb") renders it page by page.
//      No download/print/open affordance is served; the response is
//      `Content-Disposition: inline` and the viewer has no save UI.
//
// NCTB does not host the PDFs on nctb.gov.bd itself — the class-page
// rows link to Google Drive files. Drive view links are converted to
// the direct-download form server-side only; the Drive URL is never
// sent to the browser. Redirects are followed manually and every hop
// must stay on an allow-listed host (nctb.gov.bd, drive.google.com,
// docs.google.com, *.googleusercontent.com) — SSRF guard.
//
// Honest limits: Eduvelto does not store/mirror the PDF (no-store,
// fetched per read from the official source, credit shown in the UI).
// This is read-in-site, not DRM: screenshots cannot be stopped, and
// the same file is public on NCTB's own site. If NCTB changes its
// class-page layout, the row match fails and the endpoint returns a
// clean 502 the viewer shows with a retry button — never a wrong book
// (no fallback to "any PDF on the page").

const FIRESTORE_BASE =
  'https://firestore.googleapis.com/v1/projects/eduvelto/databases/(default)/documents';
const BOOK_ID_RE = /^[a-z0-9][a-z0-9-]{2,80}$/;
const NCTB_HOST_RE = /^(www\.)?nctb\.gov\.bd$/;
const ALLOWED_HOST_RE =
  /^((www\.)?nctb\.gov\.bd|drive\.google\.com|docs\.google\.com|drive\.usercontent\.google\.com|[a-z0-9-]+\.googleusercontent\.com)$/;
const MAX_PDF_BYTES = 120 * 1024 * 1024; // NCTB books are far below this
const FETCH_TIMEOUT_MS = 30000;

function jsonError(error, status) {
  // 502 bodies are replaced by intermediaries with a plain
  // 'error code: 502', hiding the stage — use 503 + a header so
  // failures stay diagnosable from outside.
  return new Response(JSON.stringify({ error }), {
    status: status === 502 ? 503 : status,
    headers: {
      'content-type': 'application/json',
      'x-content-type-options': 'nosniff',
      'cache-control': 'no-store',
      'x-eduvelto-error': error,
    },
  });
}

function decodeEntities(s) {
  return String(s ?? '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function stripTags(html) {
  return decodeEntities(
    String(html ?? '')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  );
}

function norm(s) {
  return stripTags(s)
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N} ]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const A_TAG_RE = /<a\s+[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
const TR_RE = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;

function pdfLinksIn(html, baseUrl) {
  const out = [];
  for (const m of String(html).matchAll(A_TAG_RE)) {
    const href = decodeEntities(m[1]).trim();
    const low = href.toLowerCase();
    const isPdf =
      low.includes('.pdf') ||
      low.includes('drive.google.com') ||
      low.includes('docs.google.com');
    if (!isPdf) continue;
    try {
      const abs = new URL(href, baseUrl);
      if (abs.protocol === 'http:') abs.protocol = 'https:';
      if (abs.protocol !== 'https:') continue;
      if (!ALLOWED_HOST_RE.test(abs.hostname)) continue;
      const s = abs.toString();
      if (!out.includes(s)) out.push(s);
    } catch {
      // Unparseable href — skip, never guess.
    }
  }
  return out;
}

/**
 * PDF links for one NCTB book on its official class page: links from
 * the table row whose text contains the book title, in row order.
 * Returns [] when no row matches — the caller must error, not fall
 * back to some other book's PDF.
 */
export function findBookPdfLinks(pageHtml, pageUrl, bookTitle) {
  const want = norm(bookTitle);
  if (!want) return [];
  const html = String(pageHtml);
  // Fast path (Pages free-plan CPU is tight): find the title in the
  // raw HTML, then only inspect its enclosing table row(s).
  const lower = html.toLowerCase();
  const needle = String(bookTitle).toLowerCase().normalize('NFC');
  let at = lower.indexOf(needle);
  while (at !== -1) {
    const rowStart = lower.lastIndexOf('<tr', at);
    const rowEnd = lower.indexOf('</tr>', at);
    if (rowStart !== -1 && rowEnd !== -1) {
      const row = html.slice(rowStart, rowEnd);
      const links = pdfLinksIn(row, pageUrl);
      if (links.length > 0 && norm(row).includes(want)) return links;
    }
    at = lower.indexOf(needle, at + needle.length);
  }
  // Fallback: full row scan (title split by tags/entities).
  for (const m of html.matchAll(TR_RE)) {
    const row = m[1];
    if (!norm(row).includes(want)) continue;
    const links = pdfLinksIn(row, pageUrl);
    if (links.length > 0) return links;
  }
  return [];
}

/** Drive view/share link -> direct file form (server-side only). */
export function driveDirectUrl(url) {
  const u = new URL(url);
  if (u.hostname === 'drive.google.com' || u.hostname === 'docs.google.com') {
    const fileMatch = u.pathname.match(/\/file\/d\/([A-Za-z0-9_-]+)/);
    const id = fileMatch?.[1] ?? u.searchParams.get('id');
    if (id) {
      return `https://drive.usercontent.google.com/download?id=${encodeURIComponent(id)}&export=download&confirm=t`;
    }
  }
  return url;
}

function driveId(url) {
  const u = new URL(url);
  if (u.hostname !== 'drive.google.com' && u.hostname !== 'docs.google.com') return null;
  return u.pathname.match(/\/file\/d\/([A-Za-z0-9_-]+)/)?.[1] ?? u.searchParams.get('id');
}

function driveCandidates(url) {
  const id = driveId(url);
  if (!id) return [url];
  const e = encodeURIComponent(id);
  return [
    `https://drive.usercontent.google.com/download?id=${e}&export=download&confirm=t`,
    `https://drive.google.com/uc?export=download&confirm=t&id=${e}`,
    `https://docs.google.com/uc?export=download&confirm=t&id=${e}`,
  ];
}

/** Drive virus-scan interstitial is an HTML form; submit it server-side. */
async function submitDriveForm(html, cookie) {
  // Viewer/warning pages may carry a direct download href instead of a form.
  for (const m of String(html).matchAll(/href=["']([^"']*(?:export=download|drive\.usercontent)[^"']*)["']/gi)) {
    try {
      const u = new URL(decodeEntities(m[1]), 'https://drive.google.com');
      if (ALLOWED_HOST_RE.test(u.hostname)) {
        const r = await fetchAllowed(u.toString(), { accept: 'application/pdf', cookie });
        if (!(r.headers.get('content-type') ?? '').includes('text/html')) return r;
      }
    } catch { /* try form below */ }
  }
  const form = String(html).match(/<form[^>]+action=["']([^"']+)["'][^>]*>([\s\S]*?)<\/form>/i);
  if (!form) return null;
  const action = decodeEntities(form[1]);
  const params = new URLSearchParams();
  for (const m of form[2].matchAll(/<input[^>]+name=["']([^"']+)["'][^>]*value=["']([^"']*)["']/gi)) {
    params.set(m[1], decodeEntities(m[2]));
  }
  if (!params.has('confirm')) params.set('confirm', 't');
  const sep = action.includes('?') ? '&' : '?';
  return fetchAllowed(`${action}${sep}${params.toString()}`, { accept: 'application/pdf', cookie });
}

async function fetchAllowed(url, { accept, cookie } = {}) {
  let current = url;
  for (let hop = 0; hop < 6; hop += 1) {
    const u = new URL(current);
    if (u.protocol !== 'https:' || !ALLOWED_HOST_RE.test(u.hostname)) {
      throw new Error('host-not-allowed');
    }
    const res = await fetch(current, {
      redirect: 'manual',
      headers: {
        'user-agent':
          'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36',
        'accept-language': 'bn,en;q=0.8',
        ...(cookie ? { cookie } : {}),
        ...(accept ? { accept } : {}),
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get('location');
      if (!loc) throw new Error('redirect-without-location');
      current = new URL(loc, current).toString();
      continue;
    }
    return res;
  }
  throw new Error('too-many-redirects');
}

async function fetchBookDoc(bookId) {
  try {
    const res = await fetch(
      `${FIRESTORE_BASE}/books/${encodeURIComponent(bookId)}`,
      { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) },
    );
    if (res.status === 404) return { notFound: true };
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

  const { doc, notFound, failed } = await fetchBookDoc(bookId);
  if (notFound) return jsonError('book-not-found', 404);
  if (failed || !doc) return jsonError('book-fetch-failed', 502);

  const fields = doc.fields ?? {};
  const sourceType = fields.sourceType?.stringValue ?? '';
  const sourceUrl = fields.sourceUrl?.stringValue ?? '';
  const title = fields.title?.stringValue ?? '';
  if (sourceType !== 'nctb-official' || !title) {
    return jsonError('not-nctb-book', 404);
  }
  let classPage;
  try {
    classPage = new URL(sourceUrl);
  } catch {
    return jsonError('bad-source', 502);
  }
  if (classPage.protocol !== 'https:' || !NCTB_HOST_RE.test(classPage.hostname)) {
    return jsonError('bad-source', 502);
  }

  let pageHtml;
  try {
    const pageRes = await fetchAllowed(classPage.toString(), {
      accept: 'text/html',
    });
    if (!pageRes.ok) return jsonError('nctb-page-failed', 502);
    pageHtml = await pageRes.text();
  } catch {
    return jsonError('nctb-page-failed', 502);
  }

  const links = findBookPdfLinks(pageHtml, classPage.toString(), title);
  if (links.length === 0) return jsonError('book-row-not-found', 502);

  // meta=1: Drive file ids for the in-site preview reader. Direct
  // download from Cloudflare IPs hits Drive's quota page for these
  // popular files, so the site renders Google's own preview (minimal
  // toolbar, no download button) inside the book page instead.
  if (url.searchParams.get('meta') === '1') {
    const driveIds = links.map((l) => driveId(l)).filter(Boolean);
    return new Response(JSON.stringify({ driveIds }), {
      headers: { 'content-type': 'application/json', 'cache-control': 'private, max-age=3600', 'x-content-type-options': 'nosniff' },
    });
  }

  // First link in the matched row first (Bangla version link-1);
  // the rest of the row's links are fallbacks, in order.
  const attempts = [];
  for (const link of links) {
   for (const candidate of driveCandidates(link)) {
    try {
      let pdfRes = await fetchAllowed(candidate, {
        accept: 'application/pdf',
      });
      if ((pdfRes.headers.get('content-type') ?? '').includes('text/html')) {
        const html = await pdfRes.text().catch(() => '');
        const cookie = (pdfRes.headers.get('set-cookie') ?? '').split(';')[0];
        const formRes = html ? await submitDriveForm(html, cookie).catch(() => null) : null;
        if (formRes) pdfRes = formRes;
        else { const t = (html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? html.slice(0,80)).replace(/[^\w .:-]/g,'').slice(0,60); attempts.push(`html-no-form:${t}`); continue; }
      }
      attempts.push(`${new URL(link).hostname}:${pdfRes.status}:${(pdfRes.headers.get('content-type') ?? '').split(';')[0]}`);
      if (!pdfRes.ok || !pdfRes.body) continue;
      const declared = Number(pdfRes.headers.get('content-length') ?? 0);
      if (declared > MAX_PDF_BYTES) continue;
      const ctype = (pdfRes.headers.get('content-type') ?? '').toLowerCase();
      if (ctype.includes('text/html')) continue; // Drive interstitial
      // Peek the first chunk for %PDF magic, then stream the rest —
      // buffering a whole book blows the free-plan CPU/memory budget.
      const reader = pdfRes.body.getReader();
      const first = await reader.read();
      if (first.done || !first.value || first.value.length < 4) continue;
      const head = first.value;
      if (head[0] !== 0x25 || head[1] !== 0x50 || head[2] !== 0x44 || head[3] !== 0x46) {
        attempts.push(`magic:${[...head.slice(0, 8)].map((b) => b.toString(16)).join('')}`);
        try { await reader.cancel(); } catch { /* already closed */ }
        continue;
      }
      const stream = new ReadableStream({
        start(controller) { controller.enqueue(head); },
        async pull(controller) {
          const { done, value } = await reader.read();
          if (done) controller.close();
          else controller.enqueue(value);
        },
        cancel() { return reader.cancel(); },
      });
      return new Response(stream, {
        status: 200,
        headers: {
          'content-type': 'application/pdf',
          'content-disposition': `inline; filename="${bookId}.pdf"`,
          ...(declared ? { 'content-length': String(declared) } : {}),
          // Fetched fresh from the official source per read; the
          // browser may keep it briefly for re-open, CDNs must not
          // mirror it.
          'cache-control': 'private, max-age=3600',
          'x-content-type-options': 'nosniff',
          'x-eduvelto-source': 'National Curriculum and Textbook Board (NCTB)',
        },
      });
    } catch (e) {
      attempts.push(`${new URL(link).hostname}:throw:${String(e?.message ?? e).slice(0, 40)}`);
    }
   }
  }
  const res = jsonError('nctb-pdf-failed', 502);
  res.headers.set('x-eduvelto-detail', attempts.join(',').slice(0, 300));
  return res;
}
