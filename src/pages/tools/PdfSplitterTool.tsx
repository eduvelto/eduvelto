// Eduvelto — PDF Splitter tool UI (100-Tools Project, Phase 2, Wave 3).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// pdf-lib is loaded with a dynamic import() only (never a
// static import), so it stays out of the main bundle. Page selection
// syntax: "1,3-5" — 1-based, bounds-checked against the real page count.
//
// 6 Dec 2026 (Alignment 1A — PrintxPDF parity): split modes — one
// custom selection (the original behaviour), every N pages, every
// page, and several custom ranges at once (separated by ";"). Every
// mode that makes more than one file lists each file separately and
// offers all of them together as one ZIP (jszip).
//
// Depth batch 3 (17 Dec 2026): live plan preview (files, names and
// pages before splitting), per-output name + size, split progress,
// stale-result invalidation on any setting change, remove-file, and
// Bangla digits in the every-N box (text input, not number).

import { useRef, useState, type CSSProperties } from 'react';
import JSZip from 'jszip';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  groupPagesEveryN, groupPagesEveryPage, parsePageSelection, parseSplitGroups,
  normalizeBanglaDigits, splitFileName, splitPdf, splitPdfIntoFiles, uniqueSplitFileNames,
} from '../../lib/tools/pdfSplitter';

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
};

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--heading)',
  marginBottom: 6,
};

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 12,
};

const cardStyle: CSSProperties = {
  marginTop: 16,
  padding: '18px 16px',
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '14px 16px',
  borderRadius: 10,
  background: 'var(--teal-soft)',
};

const noteStyle: CSSProperties = {
  margin: '10px 0 0',
  fontSize: 13,
  color: 'var(--muted)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const chipStyle = (active: boolean): CSSProperties => ({
  minHeight: 40,
  padding: '8px 14px',
  borderRadius: 999,
  border: '1px solid var(--teal)',
  background: active ? 'var(--teal-deep)' : 'var(--card)',
  color: active ? '#fff' : 'var(--teal-text)',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
});

function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function baseNameOf(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? fileName;
  return base.replace(/\.pdf$/i, '') || 'split';
}

type SplitMode = 'custom' | 'every-n' | 'every-page' | 'multi';

interface SplitFile {
  name: string;
  pages: number[];
  url: string;
  blob: Blob;
}

export function PdfSplitterTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [mode, setMode] = useState<SplitMode>('custom');
  const [selection, setSelection] = useState('');
  const [everyN, setEveryN] = useState('2');
  const [multiRanges, setMultiRanges] = useState('');
  const [busy, setBusy] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const [resultPages, setResultPages] = useState<number[]>([]);
  const [splitFiles, setSplitFiles] = useState<SplitFile[]>([]);
  const [resultName, setResultName] = useState('');
  const [resultSize, setResultSize] = useState<number | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const urlsRef = useRef<string[]>([]);

  function clearResults(): void {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
    setResultUrl(null);
    setResultPages([]);
    setSplitFiles([]);
    setResultName('');
    setResultSize(null);
    setProgress(null);
  }

  // Any setting change makes a previous result stale: drop it so the
  // download on screen always matches the settings on screen.
  function invalidate(): void {
    clearResults();
    setError(null);
  }

  async function handleFileChange(next: File | null): Promise<void> {
    clearResults();
    setPageCount(null);
    setError(null);
    if (!next) {
      setFile(null);
      return;
    }
    if (!isPdfFile(next)) {
      setFile(null);
      setError('not-pdf');
      return;
    }
    setFile(next);
    // Read the real page count (lazy pdf-lib load — dynamic import only).
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.load(await next.arrayBuffer());
      setPageCount(doc.getPageCount());
    } catch {
      setFile(null);
      setError('unreadable');
    }
  }

  async function handleSplit(): Promise<void> {
    if (!file || pageCount === null) return;
    setBusy(true);
    setError(null);
    clearResults();
    try {
      if (mode === 'custom') {
        const pages = parsePageSelection(selection, pageCount);
        const blob = await splitPdf(file, pages);
        setResultPages(pages);
        setResultName(splitFileName(baseNameOf(file.name), pages));
        setResultSize(blob.size);
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        setResultUrl(url);
        return;
      }
      const groups =
        mode === 'every-n'
          ? groupPagesEveryN(pageCount, Number(normalizeBanglaDigits(everyN)))
          : mode === 'every-page'
            ? groupPagesEveryPage(pageCount)
            : parseSplitGroups(multiRanges, pageCount);
      setProgress({ done: 0, total: groups.length });
      const blobs = await splitPdfIntoFiles(file, groups, (done, total) =>
        setProgress({ done, total }),
      );
      const base = baseNameOf(file.name);
      const names = uniqueSplitFileNames(base, groups);
      const made: SplitFile[] = blobs.map((blob, i) => {
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        return { name: names[i], pages: groups[i], url, blob };
      });
      setSplitFiles(made);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleDownloadZip(): Promise<void> {
    if (!file || splitFiles.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      splitFiles.forEach((f) => zip.file(f.name, f.blob));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      urlsRef.current.push(url);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseNameOf(file.name)}-split.zip`;
      a.click();
    } finally {
      setZipping(false);
    }
  }

  // Live plan: what Split will make, from the current settings.
  let planGroups: number[][] | null = null;
  if (file && pageCount !== null) {
    try {
      planGroups =
        mode === 'custom'
          ? selection.trim() === ''
            ? null
            : [parsePageSelection(selection, pageCount)]
          : mode === 'every-n'
            ? groupPagesEveryN(pageCount, Number(normalizeBanglaDigits(everyN)))
            : mode === 'every-page'
              ? groupPagesEveryPage(pageCount)
              : multiRanges.trim() === ''
                ? null
                : parseSplitGroups(multiRanges, pageCount);
    } catch {
      planGroups = null;
    }
  }
  const planNames = planGroups && file ? uniqueSplitFileNames(baseNameOf(file.name), planGroups) : [];

  const runDisabled =
    !file ||
    pageCount === null ||
    (mode === 'custom' && selection.trim() === '') ||
    (mode === 'every-n' && (!Number.isInteger(Number(normalizeBanglaDigits(everyN))) || Number(normalizeBanglaDigits(everyN)) < 1)) ||
    (mode === 'multi' && multiRanges.trim() === '');

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="pdf-splitter-title">
      <h2 id="pdf-splitter-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 4px' }}>
        {t({ bn: 'পিডিএফ ভাগ করুন', en: 'Split PDF' })}
      </h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 14px' }}>
        {t({
          bn: 'পিডিএফ থেকে দরকারি পাতাগুলো আলাদা করে নতুন পিডিএফ বানান।',
          en: 'Extract the pages you need from a PDF into a new PDF.',
        })}
      </p>
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="pdf-split-file">
            {t({ bn: 'পিডিএফ ফাইল', en: 'PDF file' })}
          </label>
          <input
            ref={fileInputRef}
            id="pdf-split-file"
            style={inputStyle}
            type="file"
            accept="application/pdf,.pdf"
            onChange={(e) => void handleFileChange(e.target.files?.[0] ?? null)}
          />
        </div>
      </div>
      <div style={{ marginTop: 14 }}>
        <span style={labelStyle}>{t({ bn: 'ভাগের ধরন', en: 'Split mode' })}</span>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label={t({ bn: 'ভাগের ধরন', en: 'Split mode' })}>
          {(
            [
              { value: 'custom', bn: 'নিজের মতো পাতা বাছাই', en: 'Custom pages' },
              { value: 'every-n', bn: 'প্রতি N পাতায়', en: 'Every N pages' },
              { value: 'every-page', bn: 'প্রতি পাতা আলাদা', en: 'Every page' },
              { value: 'multi', bn: 'কয়েকটি ভাগ একসাথে', en: 'Several ranges' },
            ] as const
          ).map((m) => (
            <button
              key={m.value}
              type="button"
              style={chipStyle(mode === m.value)}
              aria-pressed={mode === m.value}
              onClick={() => { setMode(m.value); invalidate(); }}
            >
              {t({ bn: m.bn, en: m.en })}
            </button>
          ))}
        </div>
      </div>
      {mode === 'custom' ? (
        <div style={{ marginTop: 14 }}>
          <label style={labelStyle} htmlFor="pdf-split-selection">
            {t({ bn: 'পাতা বাছাই (যেমন 1,3-5)', en: 'Page selection (e.g. 1,3-5)' })}
          </label>
          <input
            id="pdf-split-selection"
            style={inputStyle}
            type="text"
            inputMode="numeric"
            value={selection}
            onChange={(e) => { setSelection(e.target.value); invalidate(); }}
            placeholder="1,3-5"
            disabled={pageCount === null}
          />
        </div>
      ) : null}
      {mode === 'every-n' ? (
        <div style={{ marginTop: 14 }}>
          <label style={labelStyle} htmlFor="pdf-split-every-n">
            {t({ bn: 'প্রতি ফাইলে কত পাতা', en: 'Pages per file' })}
          </label>
          <input
            id="pdf-split-every-n"
            style={inputStyle}
            type="text"
            inputMode="numeric"
            value={everyN}
            onChange={(e) => { setEveryN(e.target.value); invalidate(); }}
            disabled={pageCount === null}
          />
          <p style={noteStyle}>
            {t({
              bn: 'যেমন ২ দিলে প্রতি ২ পাতায় একটি করে ফাইল হবে।',
              en: 'For example, 2 makes one file per 2 pages.',
            })}
          </p>
        </div>
      ) : null}
      {mode === 'every-page' ? (
        <p style={noteStyle}>
          {t({
            bn: 'প্রতিটি পাতা আলাদা একটি পিডিএফ ফাইল হবে।',
            en: 'Every page becomes its own PDF file.',
          })}
        </p>
      ) : null}
      {mode === 'multi' ? (
        <div style={{ marginTop: 14 }}>
          <label style={labelStyle} htmlFor="pdf-split-multi">
            {t({ bn: 'ভাগগুলো (যেমন 1-3; 4-6; 7-)', en: 'Ranges (e.g. 1-3; 4-6; 7-)' })}
          </label>
          <input
            id="pdf-split-multi"
            style={inputStyle}
            type="text"
            value={multiRanges}
            onChange={(e) => { setMultiRanges(e.target.value); invalidate(); }}
            placeholder="1-3; 4-6; 7-"
            disabled={pageCount === null}
          />
          <p style={noteStyle}>
            {t({
              bn: '";" দিয়ে আলাদা করুন — প্রতিটি ভাগ একটি ফাইল হবে। শেষে "-" দিলে শেষ পাতা পর্যন্ত যাবে।',
              en: 'Separate ranges with ";" — each range becomes one file. A trailing "-" means "to the last page".',
            })}
          </p>
        </div>
      ) : null}
      {pageCount !== null && file ? (
        <p style={noteStyle} role="status">
          {t({ bn: 'এই পিডিএফে মোট পাতা: ', en: 'This PDF has ' })}
          {pageCount}
          {t({ bn: 'টি।', en: ' page(s).' })}
        </p>
      ) : null}
      {planGroups && planGroups.length > 0 ? (
        <div style={{ ...resultStyle, background: 'var(--surface)', border: '1px solid var(--line)' }} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 15 }}>
            <strong>
              {t({ bn: 'পরিকল্পনা: মোট ফাইল ', en: 'Plan: ' })}
              {planGroups.length}
              {t({ bn: 'টি', en: ' file(s) will be made' })}
            </strong>
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 14, color: 'var(--muted)' }}>
            {planGroups.slice(0, 10).map((pages, i) => (
              <li key={planNames[i]}>
                {planNames[i]}
                {' · '}
                {t({ bn: 'পাতা ', en: 'Pages ' })}
                {pages.join(', ')}
              </li>
            ))}
          </ul>
          {planGroups.length > 10 ? (
            <p style={noteStyle}>
              {t({ bn: '…আরও ', en: '…and ' })}
              {planGroups.length - 10}
              {t({ bn: 'টি ফাইল', en: ' more file(s)' })}
            </p>
          ) : null}
        </div>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleSplit()} loading={busy} disabled={runDisabled}>
          {t({ bn: 'ভাগ করুন', en: 'Split PDF' })}
        </Button>
        {file ? (
          <Button
            variant="outline"
            onClick={() => {
              void handleFileChange(null);
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
          >
            {t({ bn: 'ফাইল সরান', en: 'Remove file' })}
          </Button>
        ) : null}
      </div>
      {busy && progress ? (
        <p style={noteStyle} role="status">
          {t({ bn: 'ভাগ করা হচ্ছে… ফাইল ', en: 'Splitting… file ' })}
          {progress.done}/{progress.total}
        </p>
      ) : null}
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-pdf'
            ? t({ bn: 'শুধু পিডিএফ ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' })
            : error === 'unreadable'
              ? t({ bn: 'এই ফাইলটি পিডিএফ হিসেবে পড়া যায়নি — ফাইলটি নষ্ট বা পিডিএফ নয়।', en: 'This file could not be read as a PDF — it may be corrupt or not a PDF.' })
              : error === 'failed'
                ? t({ bn: 'ভাগ করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not split — please try again.' })
                : t({
                    bn: 'পাতা বাছাই ঠিক নেই — এই পিডিএফের পাতা অনুযায়ী যেমন "1,3-5" বা "১,৩-৫" লিখুন।',
                    en: error,
                  })}
        </p>
      ) : null}
      {resultUrl ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'তৈরি! ', en: 'Done! ' })}
              {resultName}
              {resultSize !== null ? ` · ${formatSize(resultSize)}` : ''}
              {' · '}
              {t({ bn: 'পাতা: ', en: 'Pages: ' })}
              {resultPages.join(', ')}
            </strong>
          </p>
          <a ref={downloadRef} href={resultUrl} download={resultName || 'split-pages.pdf'} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          {/* Ads rollout B2 (27 Nov 2026): this download goes through RewardedAdButton — Free Download is live, the 30s Unlock stays disabled until AdSense approval (never a fake timer). */}
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadRef.current?.click()} />
          <p style={noteStyle}>
            {t({
              bn: 'পাতা ১ থেকে গোনা হয়; যেমন "1,3-5" মানে ১, ৩, ৪ ও ৫ নম্বর পাতা।',
              en: 'Pages are counted from 1; e.g. "1,3-5" means pages 1, 3, 4 and 5.',
            })}
          </p>
        </div>
      ) : null}
      {splitFiles.length > 0 ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'তৈরি! মোট ফাইল: ', en: 'Done! Files: ' })}
              {splitFiles.length}
            </strong>
          </p>
          <ol style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 8 }}>
            {splitFiles.map((f) => (
              <li key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 10, border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px', background: 'var(--surface)' }}>
                <span style={{ fontSize: 14, flex: 1, wordBreak: 'break-word' }}>
                  {f.name}
                  {' · '}
                  {formatSize(f.blob.size)}
                  {' · '}
                  {t({ bn: 'পাতা ', en: 'Pages ' })}
                  {f.pages.join(', ')}
                </span>
                <a href={f.url} download={f.name} style={{ fontSize: 14, fontWeight: 600, color: 'var(--teal-text)' }}>
                  {t({ bn: 'ডাউনলোড', en: 'Download' })}
                </a>
              </li>
            ))}
          </ol>
          <div style={{ marginTop: 12 }}>
            <Button onClick={() => void handleDownloadZip()} loading={zipping}>
              {t({ bn: 'সবগুলো ZIP হিসেবে ডাউনলোড করুন', en: 'Download all as ZIP' })}
            </Button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
