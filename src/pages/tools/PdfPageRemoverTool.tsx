// Eduvelto — PDF Page Remover tool UI (Batch 3, 27 Nov 2026;
// depth batch 4, 17 Dec 2026: drag/drop/paste + clear file via
// PdfFilePicker, stale-result invalidation when ticks change,
// before/after size+pages, editable output name, bn/en engine
// errors, download via canonical downloadBlob instead of a leaked
// object URL + hidden anchor).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/pdfPageOps.ts (pdf-lib, lazy).

import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount, removePdfPages, sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { downloadBlob, formatFileSize, pdfOutputName } from '../../lib/tools/pdfSample';
import { localizePdfError, looksLikePdf } from '../../lib/tools/pdfErrorText';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';
import {
  cardStyle, errorStyle, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, isOverLimit,
  noteStyle, PrivacyNote, resultStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';

interface RemoveResult {
  blob: Blob;
  kept: number;
  removed: number;
  originalPages: number;
  originalBytes: number;
}

export function PdfPageRemoverTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [remove, setRemove] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RemoveResult | null>(null);
  const [outputName, setOutputName] = useState('');

  function clearFile(): void {
    setFile(null);
    setPageCount(null);
    setRemove(new Set());
    setResult(null);
    setError(null);
    setOutputName('');
  }

  async function handleFile(next: File): Promise<void> {
    setResult(null); setRemove(new Set()); setPageCount(null); setError(null);
    if (!looksLikePdf(next)) {
      setFile(null);
      setError(t({ bn: 'শুধু পিডিএফ ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' }));
      return;
    }
    if (isOverLimit(next)) {
      setFile(null);
      setError(t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(next);
      setFile(next);
      setPageCount(pages);
      setOutputName(pdfOutputName(next.name, 'pages-removed'));
    } catch (e) {
      setFile(null);
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }

  function toggle(page: number): void {
    // Any tick change makes a finished result stale — drop it so the
    // download can never be a different page set than the ticks show.
    setResult(null);
    setRemove((prev) => {
      const next = new Set(prev);
      if (next.has(page)) next.delete(page); else next.add(page);
      return next;
    });
  }

  const removesAll = pageCount !== null && remove.size >= pageCount;

  async function handleRemove(): Promise<void> {
    if (!file || pageCount === null || remove.size === 0 || removesAll) return;
    setBusy(true); setError(null); setResult(null);
    try {
      const blob = await removePdfPages(file, [...remove].sort((a, b) => a - b));
      setResult({
        blob,
        kept: pageCount - remove.size,
        removed: remove.size,
        originalPages: pageCount,
        originalBytes: file.size,
      });
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="pdf-page-remover-title">
      <div style={heroStyle}>
        <h2 id="pdf-page-remover-title" style={heroTitleStyle}>{t({ bn: 'পিডিএফ পাতা রিমুভার', en: 'PDF Page Remover' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'PDF থেকে অপ্রয়োজনীয় পাতা সরিয়ে নতুন PDF সংরক্ষণ করুন।', en: 'Remove unwanted pages from a PDF and save a new PDF.' })}</p>
        <span style={trustChipStyle}>{t({ bn: '১০ MB পর্যন্ত', en: 'Up to 10 MB' })}</span>
      </div>
      <PdfFilePicker
        id="pdf-remove-file"
        labelBn="পিডিএফ ফাইল"
        labelEn="PDF file"
        file={file}
        pageCount={pageCount}
        maxMb={10}
        onFile={(f) => void handleFile(f)}
        onClear={clearFile}
      />
      {pageCount !== null && file ? (
        <div style={{ marginTop: 14 }}>
          <p style={noteStyle}>{t({ bn: 'সরাতে চাওয়া পাতাগুলোতে টিক দিন (মোট পাতা: ', en: 'Tick the pages to remove (total pages: ' })}{pageCount}{t({ bn: ')। কমপক্ষে একটি পাতা থাকতে হবে।', en: '). At least one page must remain.' })}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((page) => (
              <label key={page} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: '1px solid var(--line)', borderRadius: 8, padding: '8px 12px', fontSize: 14, background: remove.has(page) ? 'var(--teal-soft)' : 'var(--surface)', cursor: 'pointer', minHeight: 44, boxSizing: 'border-box' }}>
                <input type="checkbox" checked={remove.has(page)} onChange={() => toggle(page)} aria-label={`${t({ bn: 'পাতা', en: 'Page' })} ${page}`} />
                {t({ bn: 'পাতা ', en: 'Page ' })}{page}
              </label>
            ))}
          </div>
          {remove.size > 0 ? (
            <p style={noteStyle} role="status">
              {removesAll
                ? t({ bn: 'সব পাতায় টিক দেওয়া হয়েছে — অন্তত একটি পাতা রাখুন, নইলে ফাঁকা PDF হয়ে যাবে।', en: 'Every page is ticked — keep at least one page, or the new PDF would be empty.' })
                : t({ bn: `${remove.size}টি পাতা সরানো হবে, ${pageCount - remove.size}টি থাকবে।`, en: `${remove.size} page(s) will be removed, ${pageCount - remove.size} will remain.` })}
            </p>
          ) : null}
          <PdfOutputNameField id="pdf-remove-output-name" value={outputName} onChange={setOutputName} />
          <div style={{ marginTop: 14 }}>
            <Button onClick={() => void handleRemove()} loading={busy} disabled={remove.size === 0 || removesAll}>
              {busy ? t({ bn: 'পাতা সরানো হচ্ছে…', en: 'Removing pages…' }) : t({ bn: 'পাতা সরিয়ে নতুন পিডিএফ বানান', en: 'Remove pages & make new PDF' })}
            </Button>
          </div>
        </div>
      ) : null}
      <PrivacyNote />
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {result ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'বাকি পাতা', en: 'Pages kept' })}</p>
          <p style={headlineStyle}>{result.kept}</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'সরানো পাতা', en: 'Pages removed' })} value={result.removed} />
            <Tile label={t({ bn: 'মূল ফাইল', en: 'Original file' })} value={`${result.originalPages} ${t({ bn: 'পাতা', en: 'pages' })} · ${formatFileSize(result.originalBytes)}`} />
            <Tile label={t({ bn: 'নতুন ফাইল', en: 'New file' })} value={`${result.kept} ${t({ bn: 'পাতা', en: 'pages' })} · ${formatFileSize(result.blob.size)}`} />
          </div>
          {/* Ads rollout B2 (27 Nov 2026): Free Download is live, the 30s Unlock stays disabled until AdSense approval (never a fake timer). */}
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, 'pages-removed.pdf'), result.blob)} />
        </div>
      ) : null}
    </section>
  );
}
