// Eduvelto — read-only PDF viewer for a library book page.
//
// Renders the book's PDF page-by-page on canvas with pdf.js (legacy
// build + worker, same pattern as src/lib/tools/pdfToJpg.ts). The PDF
// bytes come from GET /api/book-pdf?book=<id> — an authenticated
// endpoint, never a public/ file URL, so there is no file address to
// share or hotlink. The viewer deliberately has NO download, print, or
// "open in new tab" button; right-click is disabled and text selection
// is off. The watermark is baked into the PDF itself, so it survives
// every render. Guests get the preview PDF (cover + first topic);
// signed-in readers get the full book — the endpoint decides, the
// viewer only passes the caller's ID token when one exists.
//
// Honest limit, stated in the endpoint too: this is obscurity +
// watermark protection, not DRM. A determined reader can screenshot.
// Do not present it as DRM anywhere user-facing.
import { useEffect, useRef, useState } from 'react';
import { Link } from './LangLink';
import { useAuth } from '../lib/auth';
import { AlertBox, Card, Skeleton } from './ui';
import { useLanguage } from '../i18n/LanguageContext';

// Render a little above display resolution so Bangla text stays crisp
// when the reader zooms in.
const RENDER_SCALE = 1.5;
const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.0;

type PdfJsLib = typeof import('pdfjs-dist/legacy/build/pdf.mjs');
type PdfDocumentProxy = Awaited<ReturnType<PdfJsLib['getDocument']>['promise']>;

async function loadPdfJs(): Promise<PdfJsLib> {
  const pdfjs = (await import('pdfjs-dist/legacy/build/pdf.mjs')) as PdfJsLib;
  if (typeof window !== 'undefined' && !pdfjs.GlobalWorkerOptions.workerSrc) {
    const { default: workerUrl } = await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url');
    pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
  }
  return pdfjs;
}

export default function BookPdfViewer({
  bookId,
  mode = 'library',
}: {
  bookId: string;
  /** 'nctb': in-site NCTB textbook reader (26 Dec 2026 owner order) —
   *  bytes come from /api/nctb-book (official NCTB source, streamed
   *  server-side), readable by everyone with no sign-in, credit line
   *  shown, still no download/print/open button. */
  mode?: 'library' | 'nctb';
}) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState('');
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [retryCount, setRetryCount] = useState(0);
  const [driveId, setDriveId] = useState('');
  const docRef = useRef<PdfDocumentProxy | null>(null);
  const canvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Fetch the PDF (full for signed-in readers, preview for guests) and
  // open it with pdf.js. Re-runs when the auth state settles.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setStatus('loading');
      setError('');
      try {
        if (mode === 'nctb') {
          // In-site preview reader: Google renders the official NCTB
          // file inside this page (minimal toolbar, no download
          // button); direct byte streaming hits Drive quota pages.
          const meta = await fetch(`/api/nctb-book?book=${encodeURIComponent(bookId)}&meta=1`);
          if (!meta.ok) throw new Error(`HTTP ${meta.status}`);
          const data = (await meta.json()) as { driveIds?: string[] };
          const id = data.driveIds?.[0] ?? '';
          if (!id) throw new Error('no-drive-id');
          if (!cancelled) {
            setDriveId(id);
            setStatus('ready');
          }
          return;
        }
        const token = user ? await user.getIdToken() : null;
        const endpoint = '/api/book-pdf';
        const res = await fetch(`${endpoint}?book=${encodeURIComponent(bookId)}`, {
          headers: token ? { authorization: `Bearer ${token}` } : {},
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = await res.arrayBuffer();
        if (buf.byteLength === 0) throw new Error('empty-pdf');
        const pdfjs = await loadPdfJs();
        const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
        if (cancelled) {
          await doc.destroy();
          return;
        }
        docRef.current = doc;
        setNumPages(doc.numPages);
        setCurrentPage(1);
        setStatus('ready');
      } catch {
        if (!cancelled) {
          setStatus('error');
          setError(t({ bn: 'বইটি লোড করা যায়নি। আবার চেষ্টা করুন।', en: 'The book could not be loaded. Please try again.' }));
        }
      }
    })();
    return () => {
      cancelled = true;
      const doc = docRef.current;
      docRef.current = null;
      if (doc) void doc.destroy();
    };
  }, [bookId, user, retryCount, t, mode]);

  // Render every page into its canvas whenever the doc or zoom changes.
  useEffect(() => {
    if (status !== 'ready') return;
    const doc = docRef.current;
    if (!doc) return;
    let cancelled = false;
    const tasks: { cancel: () => void }[] = [];
    (async () => {
      for (let n = 1; n <= doc.numPages; n += 1) {
        if (cancelled) return;
        const canvas = canvasRefs.current[n - 1];
        if (!canvas) continue;
        try {
          const page = await doc.getPage(n);
          if (cancelled) return;
          const viewport = page.getViewport({ scale: zoom * RENDER_SCALE });
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          // pdf.js 5.4 takes the canvas element (it gets the 2d context
          // itself) — same call as src/lib/tools/pdfToJpg.ts.
          const task = page.render({ canvas, viewport });
          tasks.push(task);
          await task.promise;
        } catch {
          // A cancelled render is not an error; anything else leaves
          // this page blank and the rest still render.
          if (cancelled) return;
        }
      }
    })();
    return () => {
      cancelled = true;
      for (const task of tasks) {
        try {
          task.cancel();
        } catch {
          // Already finished — nothing to cancel.
        }
      }
    };
  }, [status, zoom, numPages]);

  function onScroll() {
    const container = containerRef.current;
    if (!container) return;
    const top = container.scrollTop + 80;
    let current = 1;
    for (let i = 0; i < pageRefs.current.length; i += 1) {
      const el = pageRefs.current[i];
      if (el && el.offsetTop <= top) current = i + 1;
      else break;
    }
    setCurrentPage(current);
  }

  function scrollToPage(n: number) {
    const el = pageRefs.current[n - 1];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <section aria-label={t({ bn: 'বইটি পড়ুন', en: 'Read the book' })} style={{ marginTop: 20 }}>
      <Card style={{ borderTop: '3px solid #d9a441' }}>
        <h2 style={{ margin: '0 0 4px', fontSize: 20 }}>{t({ bn: 'বইটি পড়ুন', en: 'Read the book' })}</h2>
        <p style={{ margin: '0 0 16px', color: 'var(--ink-soft)', fontSize: 14, lineHeight: 1.6 }}>
          {mode === 'nctb'
            ? t({
                bn: 'বইটি এখানেই পড়ুন — ডাউনলোড করা যাবে না। কৃতিত্ব: জাতীয় শিক্ষাক্রম ও পাঠ্যপুস্তক বোর্ড (NCTB)।',
                en: 'Read the book right here — it cannot be downloaded. Credit: National Curriculum and Textbook Board (NCTB).',
              })
            : user
              ? t({ bn: 'বইটি এখানেই পড়ুন — ডাউনলোড করা যাবে না।', en: 'Read the book right here — it cannot be downloaded.' })
              : t({ bn: 'এটি প্রাকদর্শন — সম্পূর্ণ বই পড়তে লগইন করুন।', en: 'This is a preview — sign in to read the full book.' })}
        </p>
        {mode === 'library' && !user ? (
          <p style={{ margin: '0 0 16px' }}>
            <Link to="/login" className="ev-btn ev-btn-primary" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center', padding: '8px 18px' }}>
              {t({ bn: 'লগইন করুন', en: 'Sign in' })}
            </Link>
          </p>
        ) : null}
        {status === 'loading' ? (
          <Skeleton height={420} />
        ) : mode === 'nctb' && driveId ? (
          <div style={{ position: 'relative', borderRadius: 8, overflow: 'hidden', background: '#f0ede4' }}>
            <iframe
              title={t({ bn: 'NCTB পাঠ্যবই', en: 'NCTB textbook' })}
              src={`https://drive.google.com/file/d/${driveId}/preview?rm=minimal`}
              style={{ display: 'block', width: '100%', height: '78vh', border: 0, background: '#f0ede4' }}
              sandbox="allow-scripts allow-same-origin"
              referrerPolicy="no-referrer"
              allow="autoplay"
            />
            {/* Cover Google preview's pop-out corner: tapping it opened
                the Drive page where the book can be downloaded (owner
                video 26 Dec 2026). The sandbox above also blocks
                popups, top navigation and downloads. */}
            <div
              aria-hidden="true"
              onClick={(e) => e.preventDefault()}
              onContextMenu={(e) => e.preventDefault()}
              style={{
                position: 'absolute', top: 0, right: 0, width: 64, height: 64,
                background: '#f0ede4', borderBottomLeftRadius: 8, zIndex: 2,
                touchAction: 'none',
              }}
            />
          </div>
        ) : status === 'error' ? (
          <div>
            <AlertBox tone="error">{error}</AlertBox>
            <button type="button" className="ev-btn ev-btn-outline" style={{ marginTop: 12, minHeight: 44 }} onClick={() => setRetryCount((c) => c + 1)}>
              {t({ bn: 'আবার চেষ্টা করুন', en: 'Try again' })}
            </button>
          </div>
        ) : (
          <div onContextMenu={(e) => e.preventDefault()}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
              <button type="button" className="ev-btn ev-btn-outline" disabled={currentPage <= 1} onClick={() => scrollToPage(currentPage - 1)} style={{ minHeight: 48 }}>
                {t({ bn: '← আগের পাতা', en: '← Previous page' })}
              </button>
              <span style={{ fontSize: 14, minWidth: 90, textAlign: 'center' }}>
                {t({ bn: `পাতা ${currentPage} / ${numPages}`, en: `Page ${currentPage} of ${numPages}` })}
              </span>
              <button type="button" className="ev-btn ev-btn-outline" disabled={currentPage >= numPages} onClick={() => scrollToPage(currentPage + 1)} style={{ minHeight: 48 }}>
                {t({ bn: 'পরের পাতা →', en: 'Next page →' })}
              </button>
              <span style={{ flex: 1 }} />
              <button type="button" className="ev-btn ev-btn-outline" disabled={zoom <= MIN_ZOOM} onClick={() => setZoom((z) => Math.max(MIN_ZOOM, +(z - 0.25).toFixed(2)))} style={{ minHeight: 48, minWidth: 52 }} aria-label={t({ bn: 'ছোট করুন', en: 'Zoom out' })}>
                −
              </button>
              <span style={{ fontSize: 14, minWidth: 52, textAlign: 'center' }}>{Math.round(zoom * 100)}%</span>
              <button type="button" className="ev-btn ev-btn-outline" disabled={zoom >= MAX_ZOOM} onClick={() => setZoom((z) => Math.min(MAX_ZOOM, +(z + 0.25).toFixed(2)))} style={{ minHeight: 48, minWidth: 52 }} aria-label={t({ bn: 'বড় করুন', en: 'Zoom in' })}>
                +
              </button>
            </div>
            <div
              ref={containerRef}
              onScroll={onScroll}
              style={{ maxHeight: '78vh', overflowY: 'auto', background: '#f0ede4', borderRadius: 8, padding: 12, userSelect: 'none' }}
            >
              {Array.from({ length: numPages }, (_, i) => (
                <div
                  key={i + 1}
                  ref={(el) => {
                    pageRefs.current[i] = el;
                  }}
                  style={{ marginBottom: i + 1 === numPages ? 0 : 12, background: '#fff', boxShadow: '0 1px 6px rgba(0,0,0,0.15)' }}
                >
                  <canvas
                    ref={(el) => {
                      canvasRefs.current[i] = el;
                    }}
                    style={{ display: 'block', width: '100%', height: 'auto' }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>
    </section>
  );
}
