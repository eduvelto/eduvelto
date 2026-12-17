// Eduvelto — PDF to JPG tool UI (27 Nov 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/pdfToJpg.ts (pdf.js 5.4.624 legacy, lazy).
// Scale presets: 1x = 72 DPI, 2x = 144 DPI, 3x = 216 DPI, 300 DPI.
// Depth9 (17 Dec 2026): shared drag/drop/paste/clear picker, editable
// output base name, before/after sizes, stale-result clear when any
// option changes (results used to stay downloadable after a change).

import { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  baseNameOf, getPdfInfo, imageFileName, isPdfFile, renderPdfToJpegs, scaleForDpi,
  PDF_TO_JPG_MAX_MB, PDF_TO_JPG_MAX_PAGES, type PdfInfo, type RenderedPage,
} from '../../lib/tools/pdfToJpg';
import { parsePageSelection } from '../../lib/tools/pdfSplitter';
import { PdfFilePicker } from './pdfSingleFileShared';
import { formatFileSize } from '../../lib/tools/pdfSample';
import {
  cardStyle, errorStyle, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, PrivacyNote, resultStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';

interface RenderedJpg {
  pageNumber: number;
  width: number;
  height: number;
  url: string;
  name: string;
  bytes: number;
  blob: Blob;
}

// DPI presets: 72 / 144 / 216 / 300 (scale = DPI / 72). The default
// 1.5× (108 DPI) is kept from before — it is not a preset any more.
const SCALE_PRESETS = [1, 1.5, 2, 3, scaleForDpi(300)];

export function PdfToJpgTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<PdfInfo | null>(null);
  const [scale, setScale] = useState(1.5);
  const [quality, setQuality] = useState(0.9);
  const [format, setFormat] = useState<'jpeg' | 'png'>('jpeg');
  const [pageRange, setPageRange] = useState('');
  const [outputBase, setOutputBase] = useState('');
  const [busy, setBusy] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<RenderedJpg[]>([]);
  // Snapshot of format/scale the current results were made with, so
  // changing chips afterwards cannot relabel JPG results as PNG.
  const [resultFormat, setResultFormat] = useState<'jpeg' | 'png'>('jpeg');
  const [resultScale, setResultScale] = useState(1.5);
  // Ads rollout B3 (27 Nov 2026): one hidden anchor per page row, so
  // each page's JPG download goes through its own 15s rewarded gate
  // (one gate per download action, never two on the same file).
  const rowRefs = useRef(new Map<number, HTMLAnchorElement | null>());
  const urlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  function clearResults(): void {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    setResults([]);
  }

  async function renderAll(
    pdf: File,
    renderScale: number,
    renderQuality: number,
    docPageCount: number,
    rangeText: string,
  ): Promise<void> {
    setBusy(true);
    setError(null);
    clearResults();
    setProgress('');
    try {
      const pages = rangeText.trim()
        ? parsePageSelection(rangeText, docPageCount)
        : undefined;
      const rendered: RenderedPage[] = await renderPdfToJpegs(
        pdf,
        {
          scale: renderScale,
          quality: renderQuality,
          format,
          pages,
          onProgress: (done, total) => setProgress(`${done}/${total}`),
        },
      );
      const base = outputBase.trim() || baseNameOf(pdf.name);
      const made: RenderedJpg[] = rendered.map((p) => {
        const url = URL.createObjectURL(p.blob);
        urlsRef.current.push(url);
        return {
          pageNumber: p.pageNumber,
          width: p.width,
          height: p.height,
          url,
          name: imageFileName(base, p.pageNumber, docPageCount, format),
          bytes: p.blob.size,
          blob: p.blob,
        };
      });
      setResults(made);
      setResultFormat(format);
      setResultScale(renderScale);
      setProgress('');
    } catch (e) {
      const message = e instanceof Error ? e.message : 'failed';
      setError(
        message.includes('converts up to')
          ? 'too-many-pages'
          : message.includes('password-protected')
            ? 'password-protected'
            : message.includes('Invalid') || message.includes('out of range') || message.includes('Select at least')
              ? 'bad-range'
              : 'failed',
      );
    } finally {
      setBusy(false);
    }
  }

  async function handleDownloadZip(): Promise<void> {
    if (!file || results.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      results.forEach((r) => zip.file(r.name, r.blob));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      urlsRef.current.push(url);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${outputBase.trim() || baseNameOf(file.name)}-images.zip`;
      a.click();
    } finally {
      setZipping(false);
    }
  }

  async function handleFile(next: File | null): Promise<void> {
    setError(null);
    setInfo(null);
    setPageRange('');
    clearResults();
    setProgress('');
    if (!next) {
      setFile(null);
      setOutputBase('');
      return;
    }
    if (!isPdfFile(next, next.name)) {
      setFile(null);
      setError('not-pdf');
      return;
    }
    if (isOverLimit(next, PDF_TO_JPG_MAX_MB)) {
      setFile(null);
      setError('too-big');
      return;
    }
    setFile(next);
    setOutputBase(baseNameOf(next.name));
    try {
      const pdfInfo = await getPdfInfo(next);
      setInfo(pdfInfo);
      if (pdfInfo.pageCount > PDF_TO_JPG_MAX_PAGES) {
        // Too many to convert all at once — show the range box and
        // let the user pick up to 50 pages instead of refusing.
        setError('pick-range');
        return;
      }
      await renderAll(next, scale, quality, pdfInfo.pageCount, '');
    } catch (e) {
      const message = e instanceof Error ? e.message : 'failed';
      setError(
        message.includes('password-protected')
          ? 'password-protected'
          : message.includes('Could not read')
            ? 'unreadable'
            : 'failed',
      );
    }
  }

  const totalJpgBytes = results.reduce((sum, r) => sum + r.bytes, 0);

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="pdf-to-jpg-title">
      <div style={heroStyle}>
        <h2 id="pdf-to-jpg-title" style={heroTitleStyle}>{t({ bn: 'পিডিএফ থেকে জেপিজি', en: 'PDF to JPG' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'PDF-এর পাতাগুলোকে JPG ছবিতে রূপান্তর করুন।', en: 'Convert PDF pages into JPG images.' })}</p>
        <span style={trustChipStyle}>PDF.js (Mozilla) • 5.4.624</span>
        <span style={trustChipStyle}>{t({ bn: '১০ MB পর্যন্ত, একবারে সর্বোচ্চ ৫০ পাতা', en: 'Up to 10 MB, max 50 pages at a time' })}</span>
      </div>
      <PdfFilePicker
        id="pdf-jpg-file"
        labelBn="পিডিএফ ফাইল"
        labelEn="PDF file"
        file={file}
        pageCount={info?.pageCount ?? null}
        maxMb={PDF_TO_JPG_MAX_MB}
        onFile={(f) => void handleFile(f)}
        onClear={() => void handleFile(null)}
      />
      {info ? (
        <div style={{ marginTop: 14 }}>
          <p style={noteStyle} role="status">
            {t({ bn: 'এই পিডিএফে মোট পাতা: ', en: 'This PDF has ' })}
            {info.pageCount}
            {t({ bn: 'টি।', en: ' page(s).' })}
          </p>
          <div style={{ marginTop: 10 }}>
            <span style={labelStyle}>{t({ bn: 'ছবির ধরন', en: 'Image format' })}</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
              {(
                [
                  { value: 'jpeg', bn: 'JPG', en: 'JPG' },
                  { value: 'png', bn: 'PNG', en: 'PNG' },
                ] as const
              ).map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => { setFormat(f.value); clearResults(); }}
                  aria-pressed={format === f.value}
                  style={{
                    minHeight: 40, padding: '0 14px', borderRadius: 8, fontSize: 14, fontWeight: 600,
                    border: format === f.value ? '2px solid var(--teal, #0b7285)' : '1px solid var(--line)',
                    background: format === f.value ? 'var(--teal-soft)' : 'var(--surface)',
                    color: 'var(--heading)', cursor: 'pointer',
                  }}
                >
                  {t({ bn: f.bn, en: f.en })}
                </button>
              ))}
            </div>
            <p style={noteStyle}>
              {format === 'png'
                ? t({ bn: 'PNG মান না হারিয়ে সংরক্ষণ করে — লেখা ও লাইনচিত্র পরিষ্কার থাকে, ফাইল বড় হয়।', en: 'PNG saves without quality loss — text and line art stay crisp, files are larger.' })
                : t({ bn: 'JPG ছবির জন্য ছোট ফাইল দেয় — কোয়ালিটি স্লাইডার দিয়ে মান বাছুন।', en: 'JPG gives smaller files for photos — pick the quality with the slider.' })}
            </p>
          </div>
          <div style={{ marginTop: 10 }}>
            <span style={labelStyle}>{t({ bn: 'ছবির মান (DPI)', en: 'Image quality (DPI)' })}</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
              {SCALE_PRESETS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { setScale(s); clearResults(); }}
                  aria-pressed={scale === s}
                  style={{
                    minHeight: 40, padding: '0 14px', borderRadius: 8, fontSize: 14, fontWeight: 600,
                    border: scale === s ? '2px solid var(--teal, #0b7285)' : '1px solid var(--line)',
                    background: scale === s ? 'var(--teal-soft)' : 'var(--surface)',
                    color: 'var(--heading)', cursor: 'pointer',
                  }}
                >
                  {s}× ({Math.round(s * 72)} DPI)
                </button>
              ))}
            </div>
          </div>
          {format === 'jpeg' ? (
            <div style={{ marginTop: 10 }}>
              <label style={labelStyle} htmlFor="pdf-jpg-quality">
                {t({ bn: 'JPG কোয়ালিটি', en: 'JPG quality' })} — {Math.round(quality * 100)}%
              </label>
              <input
                id="pdf-jpg-quality"
                style={{ width: '100%' }}
                type="range"
                min={50}
                max={100}
                value={Math.round(quality * 100)}
                onChange={(e) => { setQuality(Number(e.target.value) / 100); clearResults(); }}
              />
            </div>
          ) : null}
          <div style={{ marginTop: 10 }}>
            <label style={labelStyle} htmlFor="pdf-jpg-range">
              {t({ bn: 'পাতা বাছাই (যেমন 1-3, 5; খালি রাখলে সব পাতা)', en: 'Page range (e.g. 1-3, 5; leave empty for all pages)' })}
            </label>
            <input
              id="pdf-jpg-range"
              style={inputStyle}
              type="text"
              inputMode="numeric"
              value={pageRange}
              onChange={(e) => { setPageRange(e.target.value); clearResults(); }}
              placeholder="1-3, 5"
            />
          </div>
          <div style={{ marginTop: 10 }}>
            <label style={labelStyle} htmlFor="pdf-jpg-name">
              {t({ bn: 'ছবির নামের শুরু (যেমন report — ফাইল হবে report-p1.jpg)', en: 'Image name start (e.g. report — files become report-p1.jpg)' })}
            </label>
            <input
              id="pdf-jpg-name"
              style={inputStyle}
              type="text"
              maxLength={110}
              value={outputBase}
              onChange={(e) => { setOutputBase(e.target.value); clearResults(); }}
              placeholder="report"
            />
          </div>
          <div style={{ marginTop: 14 }}>
            <Button onClick={() => file && info && void renderAll(file, scale, quality, info.pageCount, pageRange)} loading={busy} disabled={!file || !info}>
              {t({ bn: 'আবার রূপান্তর করুন', en: 'Convert again' })}
            </Button>
            {busy && progress ? (
              <p style={noteStyle} role="status">
                {t({ bn: 'রূপান্তর চলছে: ', en: 'Converting: ' })}
                {progress}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
      <PrivacyNote limitMb={PDF_TO_JPG_MAX_MB} />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-pdf' ? t({ bn: 'শুধু পিডিএফ ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' })
            : error === 'too-big' ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট পিডিএফ বাছুন।', en: 'The file is over 10 MB — choose a smaller PDF.' })
            : error === 'pick-range' ? t({ bn: 'এই পিডিএফে ৫০টির বেশি পাতা আছে — নিচে পাতার পরিসর লিখে একবারে সর্বোচ্চ ৫০ পাতা রূপান্তর করুন (যেমন 1-50)।', en: 'This PDF has more than 50 pages — enter a page range below to convert up to 50 pages at a time (e.g. 1-50).' })
            : error === 'too-many-pages' ? t({ bn: 'একবারে সর্বোচ্চ ৫০ পাতা রূপান্তর করা যায় — ৫০ পাতা বা তার কমের পরিসর বাছুন (যেমন 1-50)।', en: 'At most 50 pages can be converted at once — choose a range of 50 pages or fewer (e.g. 1-50).' })
            : error === 'bad-range' ? t({ bn: 'পাতার পরিসর ঠিক নেই — এই পিডিএফের পাতা অনুযায়ী যেমন "1-3, 5" বা "১-৩, ৫" লিখুন।', en: 'The page range is not valid — write it like "1-3, 5" within this PDF’s pages.' })
            : error === 'password-protected' ? t({ bn: 'এই পিডিএফে পাসওয়ার্ড দেওয়া আছে — আগে পাসওয়ার্ড সরিয়ে নিন।', en: 'This PDF is password-protected — remove the password first.' })
            : error === 'unreadable' ? t({ bn: 'এই ফাইলটি পিডিএফ হিসেবে পড়া যায়নি — ফাইলটি নষ্ট বা পিডিএফ নয়।', en: 'This file could not be read as a PDF — it may be corrupt or not a PDF.' })
            : t({ bn: 'রূপান্তর করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not convert — please try again.' })}
        </p>
      ) : null}
      {results.length > 0 ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: resultFormat === 'png' ? 'PNG ছবি তৈরি হয়েছে' : 'JPG ছবি তৈরি হয়েছে', en: resultFormat === 'png' ? 'PNG images created' : 'JPG images created' })}</p>
          <p style={headlineStyle}>{results.length}</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'পাতা', en: 'Pages' })} value={results.length} />
            {file ? <Tile label={t({ bn: 'আসল PDF-এর আকার', en: 'Original PDF size' })} value={formatFileSize(file.size)} /> : null}
            <Tile label={t({ bn: resultFormat === 'png' ? 'মোট PNG আকার' : 'মোট JPG আকার', en: resultFormat === 'png' ? 'Total PNG size' : 'Total JPG size' })} value={`${(totalJpgBytes / 1024).toFixed(1)} KB`} />
            <Tile label={t({ bn: 'ছবির মান', en: 'Quality' })} value={`${Math.round(resultScale * 72)} DPI`} />
          </div>
          <ol style={{ listStyle: 'none', padding: 0, margin: '14px 0 0', display: 'grid', gap: 10 }}>
            {results.map((r) => (
              <li key={r.pageNumber} style={{ display: 'flex', alignItems: 'center', gap: 10, border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px', background: 'var(--surface)' }}>
                <img src={r.url} alt={r.name} style={{ width: 48, height: 64, objectFit: 'cover', borderRadius: 6 }} />
                <span style={{ fontSize: 14, flex: 1, wordBreak: 'break-word' }}>
                  {t({ bn: 'পাতা ', en: 'Page ' })}{r.pageNumber} · {r.width}×{r.height} · {(r.bytes / 1024).toFixed(1)} KB
                </span>
                <a ref={(el) => { rowRefs.current.set(r.pageNumber, el); }} href={r.url} download={r.name} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
                {/* Ads rollout B3 (27 Nov 2026): each page's JPG download goes through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). */}
                <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => rowRefs.current.get(r.pageNumber)?.click()} />
              </li>
            ))}
          </ol>
          {results.length > 1 ? (
            <div style={{ marginTop: 12 }}>
              <Button onClick={() => void handleDownloadZip()} loading={zipping}>
                {t({ bn: 'সবগুলো ZIP হিসেবে ডাউনলোড করুন', en: 'Download all as ZIP' })}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
