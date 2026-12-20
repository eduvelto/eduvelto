// Eduvelto — PDF Inspector tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: inspectPdf() in src/lib/tools/pdfInspector.ts (pdf-lib
// structure + pdf.js image count). Read-only: nothing is changed or
// downloaded except the report itself.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, cardStyle, noteStyle } from './toolUi';
import { PdfFilePicker } from './pdfSingleFileShared';
import { localizePdfError } from '../../lib/tools/pdfErrorText';
import { inspectPdf, type PdfInspectorResult } from '../../lib/tools/pdfInspector';
import { formatFileSize, makeSamplePdf } from '../../lib/tools/pdfSample';

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 14,
  marginTop: 12,
};

const cellStyle: CSSProperties = {
  border: '1px solid var(--line)',
  padding: '8px 10px',
  textAlign: 'left',
  verticalAlign: 'top',
  overflowWrap: 'break-word',
};

function formatDate(d: Date | undefined, lang: string): string {
  if (!d || Number.isNaN(d.getTime())) return '—';
  try {
    return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

export function PdfInspectorTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfInspectorResult | null>(null);

  async function runInspect(selected: File): Promise<void> {
    setError(null);
    setResult(null);
    setBusy(true);
    try {
      setResult(await inspectPdf(selected));
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  function handleFile(selected: File | null): void {
    if (!selected) return;
    if (selected.size > 20 * 1024 * 1024) {
      setFile(null);
      setResult(null);
      setError(t({ bn: 'ফাইলটি ২০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 20 MB — choose a smaller file.' }));
      return;
    }
    setFile(selected);
    void runInspect(selected);
  }

  function clearFile(): void {
    setFile(null);
    setResult(null);
    setError(null);
  }

  async function makeSample(): Promise<void> {
    setError(null);
    try {
      const sample = await makeSamplePdf(2);
      setFile(sample);
      await runInspect(sample);
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="PDF পরীক্ষা করুন" titleEn="PDF Inspector" descBn="PDF-এর ভেতরে কী আছে দেখুন: সংস্করণ, পাতার মাপ, ফন্ট, ছবি, ফর্মের ঘর, পাসওয়ার্ড আছে কি না, লুকানো তথ্য।" descEn="See what is inside a PDF: version, page sizes, fonts, images, form fields, encryption, and hidden details." />
      <PdfFilePicker
        id="pdf-insp-file"
        labelBn="PDF ফাইল"
        labelEn="PDF file"
        file={file}
        pageCount={result?.pageCount ?? null}
        maxMb={20}
        onFile={handleFile}
        onClear={clearFile}
      />
      <ButtonRow>
        <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
          {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
        </button>
      </ButtonRow>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {busy ? <p style={noteStyle}>{t({ bn: 'পরীক্ষা করা হচ্ছে…', en: 'Inspecting…' })}</p> : null}
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}><strong>{result.encrypted && result.pageCount === 0
            ? t({ bn: 'পাসওয়ার্ড দেওয়া ফাইল — পাতার সংখ্যা পড়া যায়নি', en: 'Encrypted file — page count could not be read' })
            : t({ bn: `${result.pageCount} পাতা`, en: `${result.pageCount} page(s)` })}</strong></p>
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <tbody>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'ফাইলের আকার', en: 'File size' })}</strong></td>
                  <td style={cellStyle}>{formatFileSize(result.fileSizeBytes)}</td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'PDF সংস্করণ', en: 'PDF version' })}</strong></td>
                  <td style={cellStyle}>{result.version ? `PDF ${result.version}` : '—'}</td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'পাতার মাপ', en: 'Page sizes' })}</strong></td>
                  <td style={cellStyle}>
                    {result.pageSizes.length === 0 ? '—' : null}
                    {result.pageSizes.map((s) => (
                      <span key={`${s.widthMm}x${s.heightMm}`} style={{ display: 'block' }}>
                        {s.name ? `${s.name} — ` : ''}{s.widthMm} × {s.heightMm} mm ({s.count} {t({ bn: 'পাতা', en: 'page(s)' })})
                      </span>
                    ))}
                  </td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'ফন্ট', en: 'Fonts' })}</strong></td>
                  <td style={cellStyle}>
                    {!result.fontsCounted
                      ? t({ bn: 'পাসওয়ার্ড ছাড়া ফন্টের তালিকা পড়া যায়নি।', en: 'The font list could not be read without the password.' })
                      : result.fonts.length === 0
                        ? t({ bn: 'কোনো ফন্ট নেই — প্রায় নিশ্চিতভাবেই এটি স্ক্যান করা ফাইল।', en: 'No fonts at all — almost certainly a scanned file.' })
                        : result.fonts.join(', ')}
                  </td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'ছবি', en: 'Images' })}</strong></td>
                  <td style={cellStyle}>
                    {result.imagesCounted
                      ? result.imageCount
                      : t({ bn: 'গোনা হয়নি (পাসওয়ার্ড দেওয়া ফাইল, অথবা ১০০ পাতার বেশি)', en: 'Not counted (encrypted file, or more than 100 pages)' })}
                  </td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'ফর্মের ঘর', en: 'Form fields' })}</strong></td>
                  <td style={cellStyle}>{result.formFieldCount}</td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'পাসওয়ার্ড', en: 'Encryption' })}</strong></td>
                  <td style={cellStyle}>
                    {result.encrypted
                      ? t({ bn: 'পাসওয়ার্ড দেওয়া আছে — পাসওয়ার্ড ছাড়া কিছু তথ্য পড়া যায়নি।', en: 'Encrypted — some details could not be read without the password.' })
                      : t({ bn: 'নেই', en: 'None' })}
                  </td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'শিরোনাম', en: 'Title' })}</strong></td>
                  <td style={cellStyle}>{result.metadata.title ?? '—'}</td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'লেখক', en: 'Author' })}</strong></td>
                  <td style={cellStyle}>{result.metadata.author ?? '—'}</td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'বানিয়েছে', en: 'Created with' })}</strong></td>
                  <td style={cellStyle}>{result.metadata.creator ?? '—'}</td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'তৈরি করেছে', en: 'Produced by' })}</strong></td>
                  <td style={cellStyle}>{result.metadata.producer ?? '—'}</td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'বানানো হয়েছে', en: 'Created' })}</strong></td>
                  <td style={cellStyle}>{formatDate(result.metadata.creationDate, lang)}</td>
                </tr>
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'শেষ বদল', en: 'Last changed' })}</strong></td>
                  <td style={cellStyle}>{formatDate(result.metadata.modificationDate, lang)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          {result.hasXmp ? (
            <p style={noteStyle}>{t({ bn: 'এই ফাইলে একটি XMP তথ্য-ব্লকও আছে।', en: 'This file also carries an XMP data block.' })}</p>
          ) : null}
        </div>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'ফন্টের নাম যেমন সংরক্ষিত আছে তেমনই দেখানো হয় — যেমন ABCDEF+Calibri-এর মানে ফন্টটির একটি অংশই ফাইলে আছে। ছবির সংখ্যায় ভেক্টর আঁকা (চার্ট/লোগো) ধরা হয় না — সেগুলো ছবি নয়।', en: 'Font names are shown as stored — e.g. ABCDEF+Calibri means only a subset of the font is embedded. Vector drawings (charts/logos) are not counted as images.' })}</p>
      {file ? <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name}`, en: `File: ${file.name}` })}</p> : null}
    </section>
  );
}
