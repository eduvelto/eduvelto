// Eduvelto — PDF Reader tool UI (6 Dec 2026, PDF batch step 5).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// A view-only reader: thumbnails down the side, prev/next, page
// counter, zoom 40–250%, print (new tab, browser print dialog),
// download of the unchanged file, close. Pages render on demand;
// thumbnails render progressively in small chunks so a long file
// never freezes the tab. 100% in-browser; nothing is uploaded.
// No editing, signing or converting — that is the other tools' job.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { openPdfForRender } from '../../lib/tools/pdfRender';
import { downloadBlob, makeSamplePdf } from '../../lib/tools/pdfSample';
import { downloadBlobInApp } from '../../lib/nativeFileDownload';
import { isNativeApp } from '../../lib/isNativeApp';

const READER_CSS = `
.ev-reader-main{display:flex;gap:16px;align-items:flex-start}
.ev-reader-thumbs{flex:0 0 132px;max-height:640px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding-right:4px}
.ev-reader-view{flex:1 1 0;min-width:0;text-align:center}
@media (max-width:860px){
  .ev-reader-main{flex-direction:column}
  .ev-reader-thumbs{flex:none;width:100%;max-height:none;overflow-x:auto;overflow-y:hidden;flex-direction:row;padding-right:0;padding-bottom:4px}
}
`;

const toolbarStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
  alignItems: 'center',
  margin: '14px 0',
};

const toolButtonStyle: CSSProperties = {
  minHeight: 44,
  padding: '0 14px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--tool-primary, #0a3d2c)',
  fontSize: 15,
  fontWeight: 600,
  cursor: 'pointer',
};

const thumbStyle: CSSProperties = {
  width: '100%',
  borderRadius: 8,
  border: '2px solid var(--line)',
  background: '#ffffff',
  cursor: 'pointer',
  padding: 0,
};

const thumbActiveStyle: CSSProperties = {
  ...thumbStyle,
  borderColor: 'var(--tool-accent, #d9a441)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const ZOOM_LEVELS = [40, 50, 60, 75, 100, 125, 150, 175, 200, 250];
/** Render scale at 100% zoom: 108 DPI — crisp on screen without huge canvases. */
const READER_BASE_SCALE = 1.5;
/** Thumbnails render at ~25 DPI — small and fast. */
const THUMB_SCALE = 0.35;
/** Thumbnails render this many pages per chunk, then yield to the UI. */
const THUMB_CHUNK = 8;

type OpenedPdf = Awaited<ReturnType<typeof openPdfForRender>>;

export function PdfReaderTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [opened, setOpened] = useState<OpenedPdf | null>(null);
  const [page, setPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [thumbs, setThumbs] = useState<Array<string | null>>([]);
  const [thumbProgress, setThumbProgress] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const thumbsRef = useRef<Array<string | null>>([]);
  thumbsRef.current = thumbs;
  const renderToken = useRef(0);
  const printUrlRef = useRef<string | null>(null);

  const pageCount = opened?.doc.numPages ?? 0;
  const openedRef = useRef<OpenedPdf | null>(null);
  openedRef.current = opened;
  useEffect(
    () => () => {
      if (openedRef.current) void openedRef.current.doc.destroy().catch(() => undefined);
    },
    [],
  );

  function clearAll(): void {
    // Release the pdf.js document (worker + page caches) — without
    // this every opened file stayed resident until the tab closed,
    // which matters for 50 MB / thousand-page files (phase2 fix).
    if (opened) void opened.doc.destroy().catch(() => undefined);
    setFile(null);
    setOpened(null);
    setPage(1);
    setZoom(100);
    setError(null);
    setInfo(null);
    setThumbs([]);
    setThumbProgress('');
    if (printUrlRef.current) {
      URL.revokeObjectURL(printUrlRef.current);
      printUrlRef.current = null;
    }
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearAll();
    if (selected.size > 50 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    setBusy(true);
    try {
      const result = await openPdfForRender(selected);
      setFile(selected);
      setOpened(result);
      setPage(1);
      setThumbs(Array.from({ length: result.doc.numPages }, () => null));
      setInfo(t({ bn: `${result.doc.numPages} পাতার ফাইল খুলেছে।`, en: `Opened a ${result.doc.numPages}-page file.` }));
    } catch (e) {
      const msg = e instanceof Error ? e.message : '';
      setError(
        /password-protected/i.test(msg)
          ? t({ bn: 'এই PDF-এ পাসওয়ার্ড দেওয়া আছে — পড়তে হলে আগে PDF Unlocker দিয়ে লক খুলুন।', en: 'This PDF is password-protected — unlock it with the PDF Unlocker first to read it.' })
          : t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন।', en: 'Could not read the file — check it is a valid PDF.' }),
      );
    } finally {
      setBusy(false);
    }
  }

  async function makeSample(): Promise<void> {
    clearAll();
    try {
      const sample = await makeSamplePdf(5);
      setBusy(true);
      const result = await openPdfForRender(sample);
      setFile(sample);
      setOpened(result);
      setPage(1);
      setThumbs(Array.from({ length: result.doc.numPages }, () => null));
      setInfo(t({ bn: 'নমুনা PDF খুলেছে — ৫ পাতা।', en: 'Sample PDF opened — 5 pages.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    } finally {
      setBusy(false);
    }
  }

  // Render the current page whenever it, the zoom or the file changes.
  useEffect(() => {
    if (!opened || !canvasRef.current) return;
    const token = ++renderToken.current;
    const canvas = canvasRef.current;
    const scale = (zoom / 100) * READER_BASE_SCALE;
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<unknown> } | null = null;
    void (async () => {
      try {
        const pdfPage = await opened.doc.getPage(page);
        if (cancelled || token !== renderToken.current) return;
        const viewport = pdfPage.getViewport({ scale });
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        renderTask = pdfPage.render({ canvas, viewport });
        await renderTask.promise;
      } catch {
        /* a stale/cancelled render racing a newer one — ignore */
      }
    })();
    return () => {
      cancelled = true;
      // Two renders on one canvas corrupt each other — cancel the
      // stale one instead of letting it race the new page/zoom.
      renderTask?.cancel();
    };
  }, [opened, page, zoom]);

  // Thumbnails: progressively, in small chunks, so long files never
  // freeze the tab — and only for a window around the current page.
  // Rendering ALL thumbnails of a 1,000-page file kept 1,000 data
  // URLs in memory and burned minutes of CPU for pages the reader
  // may never visit (phase2 fix, 18 Dec 2026); pages outside the
  // window keep their numbered placeholder and render when the
  // reader gets near them.
  useEffect(() => {
    if (!opened) return;
    let cancelled = false;
    const total = opened.doc.numPages;
    const windowStart = Math.max(1, page - 40);
    const windowEnd = Math.min(total, page + 40);
    void (async () => {
      for (let start = windowStart; start <= windowEnd; start += THUMB_CHUNK) {
        if (cancelled) return;
        const end = Math.min(windowEnd, start + THUMB_CHUNK - 1);
        const updates: Array<{ index: number; url: string }> = [];
        for (let n = start; n <= end; n++) {
          if (thumbsRef.current[n - 1]) continue;
          try {
            const pdfPage = await opened.doc.getPage(n);
            if (cancelled) return;
            const viewport = pdfPage.getViewport({ scale: THUMB_SCALE });
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(viewport.width));
            canvas.height = Math.max(1, Math.round(viewport.height));
            const ctx = canvas.getContext('2d');
            if (!ctx) continue;
            await pdfPage.render({ canvas, viewport }).promise;
            updates.push({ index: n - 1, url: canvas.toDataURL('image/jpeg', 0.7) });
          } catch {
            /* one bad thumbnail must not stop the rest */
          }
        }
        if (cancelled) return;
        if (updates.length === 0) continue;
        setThumbs((prev) => {
          const next = [...prev];
          for (const u of updates) next[u.index] = u.url;
          return next;
        });
        setThumbProgress(
          total > 81
            ? t({ bn: `ছোট ছবি বানানো হচ্ছে… পাতা ${windowStart}–${windowEnd} / ${total}`, en: `Making thumbnails… pages ${windowStart}–${windowEnd} of ${total}` })
            : t({ bn: `ছোট ছবি বানানো হচ্ছে… ${end} / ${total}`, en: `Making thumbnails… ${end} / ${total}` }),
        );
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
      if (!cancelled) setThumbProgress('');
    })();
    return () => {
      cancelled = true;
    };
  }, [opened, page, t]);

  function zoomOut(): void {
    setZoom((z) => {
      const i = ZOOM_LEVELS.indexOf(z);
      return ZOOM_LEVELS[Math.max(0, (i < 0 ? 2 : i) - 1)];
    });
  }

  function zoomIn(): void {
    setZoom((z) => {
      const i = ZOOM_LEVELS.indexOf(z);
      return ZOOM_LEVELS[Math.min(ZOOM_LEVELS.length - 1, (i < 0 ? 2 : i) + 1)];
    });
  }

  function handlePrint(): void {
    if (!file) return;
    // v0.2.7 (A1): window.open(blob:) does nothing in the app
    // WebView — send the PDF through the native share sheet instead
    // (the user opens/prints it from a PDF viewer). The browser keeps
    // opening a new tab for printing.
    if (isNativeApp()) {
      void downloadBlobInApp(file, file.name);
      return;
    }
    if (printUrlRef.current) URL.revokeObjectURL(printUrlRef.current);
    const url = URL.createObjectURL(file);
    printUrlRef.current = url;
    window.open(url, '_blank');
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <style>{READER_CSS}</style>
      <ToolHero titleBn="PDF Reader" titleEn="PDF Reader" descBn="PDF ফাইলটি এখানেই পড়ুন — পাতা উল্টে, জুম করে, ছাপিয়ে। সম্পাদনা বা পরিবর্তন নয়, শুধু পড়া।" descEn="Read your PDF right here — flip pages, zoom in, print. Viewing only, no editing or changes." />
      {!opened ? (
        <PdfBatchDropZone
          inputId="pdf-reader-file"
          labelBn="PDF ফাইল এখানে ছাড়ুন"
          labelEn="Drop your PDF here"
          hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB।"
          hintEn="Or click to choose a file — at most 50 MB."
          onFiles={(files) => void handleFiles(files)}
          below={
            <>
              <ButtonRow>
                <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                  {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
                </button>
              </ButtonRow>
              {busy ? <p style={noteStyle} role="status">{t({ bn: 'ফাইল খোলা হচ্ছে…', en: 'Opening the file…' })}</p> : null}
            </>
          }
        />
      ) : null}
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {opened && file ? (
        <div>
          <div style={toolbarStyle}>
            <button type="button" style={toolButtonStyle} disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
              {t({ bn: '← আগের পাতা', en: '← Previous' })}
            </button>
            <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' }}>
              {t({ bn: `পাতা ${page} / ${pageCount}`, en: `Page ${page} of ${pageCount}` })}
            </span>
            <button type="button" style={toolButtonStyle} disabled={page >= pageCount} onClick={() => setPage((p) => Math.min(pageCount, p + 1))}>
              {t({ bn: 'পরের পাতা →', en: 'Next →' })}
            </button>
            <button type="button" style={toolButtonStyle} disabled={zoom <= ZOOM_LEVELS[0]} onClick={zoomOut} aria-label={t({ bn: 'ছোট করুন', en: 'Zoom out' })}>
              −
            </button>
            <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)', minWidth: 52, textAlign: 'center' }}>{zoom}%</span>
            <button type="button" style={toolButtonStyle} disabled={zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]} onClick={zoomIn} aria-label={t({ bn: 'বড় করুন', en: 'Zoom in' })}>
              +
            </button>
            <button type="button" style={toolButtonStyle} onClick={handlePrint}>
              {t({ bn: 'ছাপান', en: 'Print' })}
            </button>
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(file.name, file)} />
            <button type="button" style={toolButtonStyle} onClick={clearAll}>
              {t({ bn: 'বন্ধ করুন', en: 'Close' })}
            </button>
          </div>
          {info ? <p style={noteStyle} role="status">{info}</p> : null}
          {thumbProgress ? <p style={noteStyle} role="status">{thumbProgress}</p> : null}
          <div className="ev-reader-main" style={{ marginTop: 8 }}>
            <div className="ev-reader-thumbs" aria-label={t({ bn: 'পাতার ছোট ছবি', en: 'Page thumbnails' })}>
              {thumbs.map((url, i) => (
                <button
                  key={i}
                  type="button"
                  style={i + 1 === page ? thumbActiveStyle : thumbStyle}
                  onClick={() => setPage(i + 1)}
                  aria-label={t({ bn: `পাতা ${i + 1}-এ যান`, en: `Go to page ${i + 1}` })}
                  aria-current={i + 1 === page}
                >
                  {url ? (
                    <img src={url} alt="" style={{ display: 'block', width: '100%', borderRadius: 6 }} />
                  ) : (
                    <span style={{ display: 'block', padding: '18px 0', fontSize: 13, color: 'var(--muted)' }}>
                      {i + 1}
                    </span>
                  )}
                </button>
              ))}
            </div>
            <div className="ev-reader-view">
              <canvas
                ref={canvasRef}
                style={{ maxWidth: '100%', height: 'auto', borderRadius: 12, border: '1px solid var(--line)', background: '#ffffff', boxShadow: 'var(--shadow-sm)' }}
              />
            </div>
          </div>
        </div>
      ) : null}
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'PDF ফাইলটি ছাড়ুন বা বেছে নিন।', en: 'Drop your PDF file or choose it.' })}</li>
          <li>{t({ bn: 'পাশের ছোট ছবিতে ক্লিক করে বা তীর চিহ্নে পাতা বদলান, − / + দিয়ে জুম করুন।', en: 'Jump to a page from the thumbnails on the side or with the arrows, and zoom with − / +.' })}</li>
          <li>{t({ bn: 'ছাপাতে চাইলে "ছাপান" চাপুন — ফাইলটি নতুন ট্যাবে খুলবে, সেখান থেকে ব্রাউজারের ছাপার ডায়ালগ আসবে।', en: 'To print, tap "Print" — the file opens in a new tab, where the browser print dialog appears.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'শুধু পড়ার জন্য PDF রিডার — কিছু বদলায় না, কিছু যোগ করে না। পাশের ছোট ছবি থেকে যেকোনো পাতায় যাওয়া যায়, জুম ৪০% থেকে ২৫০% পর্যন্ত, ছাপানো ও আগের মতো ফাইল ডাউনলোড করা যায়। লম্বা ফাইলের ছোট ছবি একটু একটু করে বানানো হয়, যাতে পাতা আটকে না যায়। মোবাইলে ছোট ছবিগুলো নিচে সারি হয়ে থাকে।', en: 'A read-only PDF reader — it changes nothing and adds nothing. Jump to any page from the thumbnails on the side, zoom from 40% to 250%, print, or download the file unchanged. Thumbnails for long files are built a few at a time so the tab never freezes. On mobile the thumbnails sit in a row below.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পাসওয়ার্ড দেওয়া ফাইল কি খুলবে?', en: 'Will a password-protected file open?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — পাসওয়ার্ড না জানলে পড়া যায় না। আগে PDF Unlocker দিয়ে লক খুলে নিন।', en: 'No — it cannot be read without the password. Unlock it first with the PDF Unlocker.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ছাপতে বা কপি করতে বাধা দেওয়া ফাইল কি খুলবে?', en: 'Will a file that blocks printing or copying open?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — পড়তে বাধা নেই, শুধু ছাপা বা কপি করতে গেলে বাধা আসবে। বাধা তুলতে PDF Unlocker ব্যবহার করুন।', en: 'Yes — reading is not blocked, only printing or copying. Use the PDF Unlocker to lift those limits.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'খুব লম্বা ফাইল কি আটকে যাবে?', en: 'Will a very long file freeze the tab?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — পাতা যখন দেখা হয় তখনই শুধু বানানো হয়, আর ছোট ছবিগুলো অল্প অল্প করে আসে।', en: 'No — pages are rendered only when you view them, and thumbnails arrive a few at a time.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এই রিডারে কি লেখা বদলানো বা সই করা যায়?', en: 'Can I edit text or sign in this reader?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — এটি শুধু পড়ার জন্য। লেখা যোগ করতে PDF Editor, সই করতে PDF Signer ব্যবহার করুন।', en: 'No — this is for reading only. Use the PDF Editor to add text and the PDF Signer to sign.' })}</p>
        </details>
      </div>
    </section>
  );
}
