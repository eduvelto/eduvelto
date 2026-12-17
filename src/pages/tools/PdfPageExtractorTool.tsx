// Eduvelto — PDF Page Extractor tool UI (Batch 3, 27 Nov 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/pdfPageOps.ts (pdf-lib, lazy).

import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { extractPdfPages, getPdfPageCount, parsePageSelection, sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { downloadBlob, formatFileSize, pdfOutputName } from '../../lib/tools/pdfSample';
import { localizePdfError, looksLikePdf } from '../../lib/tools/pdfErrorText';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';
import {
  cardStyle, errorStyle, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, PrivacyNote, resultStyle, sectionDescStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';

export function PdfPageExtractorTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [selection, setSelection] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; pages: number[]; originalPages: number; originalBytes: number } | null>(null);
  const [outputName, setOutputName] = useState('');

  function clearFile(): void {
    setFile(null); setPageCount(null); setSelection(''); setResult(null); setError(null); setOutputName('');
  }

  async function handleFile(next: File): Promise<void> {
    setResult(null); setPageCount(null); setError(null);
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
      setOutputName(pdfOutputName(next.name, 'extracted-pages'));
    } catch (e) {
      setFile(null);
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }

  function changeSelection(value: string): void {
    setSelection(value);
    setResult(null);
    setError(null);
  }

  const preview = useMemo<{ pages: number[] } | { error: string } | null>(() => {
    if (pageCount === null || selection.trim() === '') return null;
    try {
      return { pages: parsePageSelection(selection, pageCount) };
    } catch (e) {
      return { error: localizePdfError(e, lang === 'bn' ? 'bn' : 'en') };
    }
  }, [selection, pageCount, lang]);

  async function handleExtract(): Promise<void> {
    if (!file || pageCount === null) return;
    setBusy(true); setError(null); setResult(null);
    try {
      const pages = parsePageSelection(selection, pageCount);
      const blob = await extractPdfPages(file, pages);
      setResult({ blob, pages, originalPages: pageCount, originalBytes: file.size });
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="pdf-page-extractor-title">
      <div style={heroStyle}>
        <h2 id="pdf-page-extractor-title" style={heroTitleStyle}>{t({ bn: 'পিডিএফ পাতা এক্সট্রাক্টর', en: 'PDF Page Extractor' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'PDF থেকে একটি বা একাধিক পাতা বেছে আলাদা PDF হিসেবে সংরক্ষণ করুন।', en: 'Pick one or more pages from a PDF and save them as a separate PDF.' })}</p>
        <span style={trustChipStyle}>{t({ bn: '১০ MB পর্যন্ত', en: 'Up to 10 MB' })}</span>
      </div>
      <p style={sectionDescStyle}>{t({ bn: 'পাতা বাছাই করুন — যেমন "1,3-5" মানে ১, ৩, ৪ ও ৫ নম্বর পাতা। বাংলা সংখ্যাতেও লেখা যায় (১,৩-৫)।', en: 'Choose pages — e.g. "1,3-5" means pages 1, 3, 4 and 5. Bangla digits work too (১,৩-৫).' })}</p>
      <PdfFilePicker id="pdf-extract-file" labelBn="পিডিএফ ফাইল" labelEn="PDF file" file={file} pageCount={pageCount} maxMb={10} onFile={(f) => void handleFile(f)} onClear={clearFile} />
      <div style={{ marginTop: 12, maxWidth: 420 }}>
        <label style={labelStyle} htmlFor="pdf-extract-selection">{t({ bn: 'পাতা বাছাই (যেমন 1,3-5)', en: 'Page selection (e.g. 1,3-5)' })}</label>
        <input id="pdf-extract-selection" style={inputStyle} type="text" value={selection} onChange={(e) => changeSelection(e.target.value)} placeholder="1,3-5" disabled={pageCount === null} aria-describedby="pdf-extract-preview" />
      </div>
      {pageCount !== null && file ? (
        <p style={noteStyle} role="status">{t({ bn: 'এই পিডিএফে মোট পাতা: ', en: 'This PDF has ' })}{pageCount}{t({ bn: 'টি।', en: ' page(s).' })}</p>
      ) : null}
      {preview ? (
        <p id="pdf-extract-preview" style={'error' in preview ? errorStyle : noteStyle} role={'error' in preview ? 'alert' : 'status'}>
          {'error' in preview ? preview.error : t({ bn: `${preview.pages.length}টি পাতা আলাদা হবে: ${preview.pages.join(', ')}`, en: `${preview.pages.length} page(s) will be extracted: ${preview.pages.join(', ')}` })}
        </p>
      ) : null}
      {file ? <PdfOutputNameField id="pdf-extract-output-name" value={outputName} onChange={setOutputName} /> : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleExtract()} loading={busy} disabled={!file || pageCount === null || selection.trim() === '' || (preview !== null && 'error' in preview)}>
          {busy ? t({ bn: 'পাতা আলাদা করা হচ্ছে…', en: 'Extracting pages…' }) : t({ bn: 'পাতা আলাদা করুন', en: 'Extract pages' })}
        </Button>
        <Button onClick={() => changeSelection(pageCount ? `1-${pageCount}` : '')} disabled={pageCount === null}>
          {t({ bn: 'সব পাতা বাছুন', en: 'Select all pages' })}
        </Button>
        <Button onClick={() => changeSelection('')} disabled={selection === ''}>
          {t({ bn: 'বাছাই মুছুন', en: 'Clear selection' })}
        </Button>
      </div>
      <PrivacyNote />
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {result ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'আলাদা করা পাতা', en: 'Extracted pages' })}</p>
          <p style={headlineStyle}>{result.pages.join(', ')}</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'মূল ফাইল', en: 'Original file' })} value={`${result.originalPages} ${t({ bn: 'পাতা', en: 'pages' })} · ${formatFileSize(result.originalBytes)}`} />
            <Tile label={t({ bn: 'নতুন ফাইল', en: 'New file' })} value={`${result.pages.length} ${t({ bn: 'পাতা', en: 'pages' })} · ${formatFileSize(result.blob.size)}`} />
          </div>
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, 'extracted-pages.pdf'), result.blob)} />
        </div>
      ) : null}
    </section>
  );
}
