// Eduvelto — PDF to Excel tool UI (S12, 12 Dec 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/pdfToExcel.ts (pdf.js + SheetJS, both lazy).
// Honest limits in the UI: text
// layer only (scanned PDFs refused, no empty workbook), columns are
// split by horizontal gap and the preview shows exactly what will be
// written, images/colours/merged cells/formulas are not carried over.
// Download goes through <RewardedAdButton> like PDF to Word; while
// AdSense is in review the free-download path is live, no fake timer.
import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import AdSlot from '../../components/AdSlot';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  PDF_TO_EXCEL_MAX_MB, PDF_TO_EXCEL_MAX_PAGES, PDF_TO_EXCEL_MIN_TEXT_CHARS,
  buildExcelWorkbook, extractPdfRows, xlsxFileName,
  type ExtractedPdfRows,
} from '../../lib/tools/pdfToExcel';
import { baseNameOf, isPdfFile } from '../../lib/tools/pdfToJpg';
import { downloadBlob } from '../../lib/tools/pdfSample';
import {
  cardStyle, errorStyle, fmtBytes, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, isOverLimit,
  noteStyle, PrivacyNote, resultStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';

type ErrorKind = 'not-pdf' | 'too-big' | 'too-many-pages' | 'password' | 'unreadable' | 'no-text' | 'failed';

export function PdfToExcelTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [extracted, setExtracted] = useState<ExtractedPdfRows | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<ErrorKind | null>(null);
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
  const [outputName, setOutputName] = useState('');

  async function handleFile(next: File | null): Promise<void> {
    setError(null);
    setExtracted(null);
    setResult(null);
    setProgress('');
    if (!next) { setFile(null); setOutputName(''); return; }
    if (!isPdfFile(next, next.name)) { setFile(null); setError('not-pdf'); return; }
    if (isOverLimit(next, PDF_TO_EXCEL_MAX_MB)) { setFile(null); setError('too-big'); return; }
    setFile(next);
    setOutputName(xlsxFileName(baseNameOf(next.name)));
    setBusy(true);
    try {
      const rows = await extractPdfRows(next, {
        onProgress: (done, total) => setProgress(`${done}/${total}`),
      });
      setExtracted(rows);
      if (rows.totalChars < PDF_TO_EXCEL_MIN_TEXT_CHARS) setError('no-text');
    } catch (e) {
      const message = e instanceof Error ? e.message : '';
      setError(
        message.includes('password-protected') ? 'password'
          : message.includes('pages — this tool converts') ? 'too-many-pages'
            : message.includes('Could not read') ? 'unreadable'
              : 'failed',
      );
    } finally {
      setBusy(false);
      setProgress('');
    }
  }

  async function handleConvert(): Promise<void> {
    if (!file || !extracted) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const blob = await buildExcelWorkbook(extracted);
      setResult({ blob, name: xlsxFileName(baseNameOf(file.name)) });
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const hasText = extracted !== null && extracted.totalChars >= PDF_TO_EXCEL_MIN_TEXT_CHARS;
  const previewRows = extracted?.pages[0]?.rows.slice(0, 15) ?? [];

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="pdf-to-excel-title">
      <div style={heroStyle}>
        <h2 id="pdf-to-excel-title" style={heroTitleStyle}>{t({ bn: 'পিডিএফ থেকে এক্সেল', en: 'PDF to Excel' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'পিডিএফের টেবিল ও লেখা Excel (.xlsx) ফাইলে রূপান্তর করুন — প্রতিটি পাতা আলাদা শিট, সংখ্যা সংখ্যাই থাকে।', en: 'Convert a PDF’s tables and text into an Excel (.xlsx) file — one sheet per page, and numbers stay numbers.' })}</p>
        <span style={trustChipStyle}>PDF.js (Mozilla) • SheetJS</span>
        <span style={trustChipStyle}>{t({ bn: '১০ MB পর্যন্ত, সর্বোচ্চ ৫০ পাতা', en: 'Up to 10 MB, max 50 pages' })}</span>
      </div>
      <AdSlot placement="in-content" />
      <PdfFilePicker
        id="pdf-excel-file"
        labelBn="পিডিএফ ফাইল"
        labelEn="PDF file"
        file={file}
        pageCount={extracted?.pageCount ?? null}
        maxMb={PDF_TO_EXCEL_MAX_MB}
        onFile={(f) => void handleFile(f)}
        onClear={() => void handleFile(null)}
      />
      {file ? (
        <PdfOutputNameField id="pdf-excel-output-name" value={outputName} onChange={setOutputName} />
      ) : null}
      <p style={noteStyle}>
        {t({
          bn: 'সতর্কতা: শুধু পিডিএফের লেখাই রূপান্তর হয়। কলাম ভাগ করা হয় লেখার মাঝের ফাঁক দেখে — নিচের প্রিভিউতে ঠিক যা দেখছেন, Excel ফাইলেও তাই যাবে। ছবি, রং, মেশানো ঘর (merged cell) ও সূত্র আসবে না। স্ক্যান করা পিডিএফে লেখা থাকে না, তাই সেটি রূপান্তর করা যায় না।',
          en: 'Note: only the PDF’s text is converted. Columns are split by the gaps between text — the preview below is exactly what goes into the Excel file. Images, colours, merged cells and formulas are not carried over. A scanned PDF has no text, so it cannot be converted.',
        })}
      </p>
      {busy && progress ? (
        <p style={noteStyle} role="status">{t({ bn: 'পড়া হচ্ছে: ', en: 'Reading: ' })}{progress}</p>
      ) : null}
      {extracted && hasText ? (
        <div style={{ marginTop: 14 }}>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'পাতা (শিট)', en: 'Pages (sheets)' })} value={extracted.pageCount} />
            <Tile label={t({ bn: 'সারি', en: 'Rows' })} value={extracted.totalRows} />
            <Tile label={t({ bn: 'ঘর', en: 'Cells' })} value={extracted.totalCells} />
            <Tile label={t({ bn: 'টেবিলের সারি', en: 'Table-like rows' })} value={extracted.multiCellRows} />
            <Tile label={t({ bn: 'সর্বোচ্চ কলাম', en: 'Max columns' })} value={extracted.maxColumns} />
          </div>
          {extracted.multiCellRows === 0 ? (
            <p style={noteStyle} role="status">
              {t({
                bn: 'এই পিডিএফে টেবিলের মতো একাধিক কলামের সারি পাওয়া যায়নি — লেখাগুলো এক কলামে সারি হিসেবে যাবে।',
                en: 'No multi-column, table-like rows were found in this PDF — the text will go in as single-column rows.',
              })}
            </p>
          ) : null}
          <p style={{ ...noteStyle, fontWeight: 600 }}>
            {t({ bn: 'প্রিভিউ — প্রথম পাতার প্রথম ১৫ সারি:', en: 'Preview — first 15 rows of page 1:' })}
          </p>
          <div style={{ overflowX: 'auto', marginTop: 8 }}>
            <table style={{ borderCollapse: 'collapse', fontSize: 14, minWidth: '100%' }}>
              <tbody>
                {previewRows.map((row, i) => (
                  <tr key={i}>
                    {row.map((cell, j) => (
                      <td key={j} style={{ border: '1px solid var(--line)', padding: '6px 10px', color: 'var(--heading)', background: 'var(--card)' }}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 14 }}>
            <Button onClick={() => void handleConvert()} loading={busy} disabled={!file}>
              {t({ bn: 'Excel ফাইলে রূপান্তর করুন', en: 'Convert to Excel' })}
            </Button>
          </div>
        </div>
      ) : null}
      <PrivacyNote limitMb={PDF_TO_EXCEL_MAX_MB} />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-pdf' ? t({ bn: 'শুধু পিডিএফ ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' })
            : error === 'too-big' ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট পিডিএফ বাছুন।', en: 'The file is over 10 MB — choose a smaller PDF.' })
            : error === 'too-many-pages' ? t({ bn: `এই পিডিএফে ${PDF_TO_EXCEL_MAX_PAGES}টির বেশি পাতা আছে — একবারে সর্বোচ্চ ${PDF_TO_EXCEL_MAX_PAGES} পাতা রূপান্তর করা যায়।`, en: `This PDF has more than ${PDF_TO_EXCEL_MAX_PAGES} pages — at most ${PDF_TO_EXCEL_MAX_PAGES} pages can be converted at once.` })
            : error === 'password' ? t({ bn: 'এই পিডিএফে পাসওয়ার্ড দেওয়া আছে — আগে পাসওয়ার্ড সরিয়ে নিন।', en: 'This PDF is password-protected — remove the password first.' })
            : error === 'unreadable' ? t({ bn: 'এই ফাইলটি পিডিএফ হিসেবে পড়া যায়নি — ফাইলটি নষ্ট বা পিডিএফ নয়।', en: 'This file could not be read as a PDF — it may be corrupt or not a PDF.' })
            : error === 'no-text' ? t({ bn: 'এই পিডিএফে পড়ার মতো লেখা পাওয়া যায়নি — এটি সম্ভবত স্ক্যান করা বা ছবির পিডিএফ। ছবির পাতা থেকে টেবিল বের করা যায় না, তাই খালি Excel ফাইল দেওয়া হচ্ছে না।', en: 'No readable text was found in this PDF — it is probably a scanned or image PDF. Tables cannot be extracted from pictures of pages, so no empty Excel file is given.' })
            : t({ bn: 'রূপান্তর করা যায়নি — আবার চেষ্টা করুন।', en: 'Could not convert — please try again.' })}
        </p>
      ) : null}
      {result ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'Excel ফাইল তৈরি হয়েছে', en: 'Excel file created' })}</p>
          <p style={headlineStyle}>.xlsx</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'ফাইলের নাম', en: 'File name' })} value={xlsxFileName(outputName.replace(/\.xlsx$/i, ''))} />
            <Tile label={t({ bn: 'আগের আকার', en: 'Original size' })} value={file ? fmtBytes(file.size) : '—'} />
            <Tile label={t({ bn: 'নতুন আকার', en: 'New size' })} value={fmtBytes(result.blob.size)} />
          </div>
          <div style={{ marginTop: 14 }}>
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(xlsxFileName(outputName.replace(/\.xlsx$/i, '')), result.blob)} />
          </div>
        </div>
      ) : null}
      <AdSlot placement="in-content-2" />
    </section>
  );
}
