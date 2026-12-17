// Eduvelto — PDF Page Counter tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: countPdfPages() + pageCountCsv() in
// src/lib/tools/pdfPageCounter.ts (pdf-lib, dynamic import). Counts
// the pages in any number of PDFs at once, with double-sided sheets
// per file. Unreadable files are listed as "could not read" — the
// others are still counted.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { countPdfPages, pageCountCsv, type PdfPageCountResult } from '../../lib/tools/pdfPageCounter';
import { downloadBlob, formatFileSize, makeSamplePdf } from '../../lib/tools/pdfSample';
import { localizePdfError } from '../../lib/tools/pdfErrorText';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';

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
  overflowWrap: 'break-word',
};

export function PdfPageCounterTool() {
  const { t, lang } = useLanguage();
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfPageCountResult | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const runRef = useRef(0);

  // Paste copied PDF files anywhere on the tool page.
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const picked = e.clipboardData?.files;
      if (picked && picked.length > 0) {
        e.preventDefault();
        handleFiles(picked);
      }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function runCount(selected: File[]): Promise<void> {
    setError(null);
    setResult(null);
    if (selected.length === 0) return;
    setBusy(true);
    const run = ++runRef.current;
    setProgress({ done: 0, total: selected.length });
    try {
      const r = await countPdfPages(selected, (done, total) => {
        if (runRef.current === run) setProgress({ done, total });
      });
      if (runRef.current === run) setResult(r);
    } catch (e) {
      if (runRef.current === run) setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      if (runRef.current === run) {
        setBusy(false);
        setProgress(null);
      }
    }
  }

  function handleFiles(list: FileList | null): void {
    if (!list) return;
    const selected = Array.from(list);
    setFiles(selected);
    void runCount(selected);
  }

  function clearAll(): void {
    runRef.current += 1;
    setFiles([]);
    setResult(null);
    setError(null);
    setProgress(null);
    setBusy(false);
  }

  async function makeSample(): Promise<void> {
    setError(null);
    setResult(null);
    try {
      const a = await makeSamplePdf(7, { labelPrefix: 'A' });
      const b = await makeSamplePdf(4, { labelPrefix: 'B' });
      const c = await makeSamplePdf(1, { labelPrefix: 'C' });
      // Give the samples distinct names for the table.
      const files = [
        new File([a], 'sample-a.pdf', { type: 'application/pdf' }),
        new File([b], 'sample-b.pdf', { type: 'application/pdf' }),
        new File([c], 'sample-c.pdf', { type: 'application/pdf' }),
      ];
      setFiles(files);
      await runCount(files);
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDFs.' }));
    }
  }

  function handleCsv(): void {
    if (!result) return;
    const csv = pageCountCsv(result);
    downloadBlob('page-count.csv', new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="PDF পাতা গুনুন" titleEn="PDF Page Counter" descBn="একসাথে অনেকগুলো PDF-এর পাতা গুনুন — প্রতিটি ফাইলের পাতা, দুই পাশে ছাপার কাগজ, মোট হিসাব — আর তালিকাটি CSV হিসেবে নিন।" descEn="Count the pages in many PDFs at once — pages per file, double-sided sheets, and totals — and take the list as a CSV." />
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
        style={{ border: `2px dashed ${dragOver ? '#d9a441' : 'var(--line)'}`, borderRadius: 12, padding: '14px 12px', background: dragOver ? 'var(--amber-soft)' : 'var(--surface)' }}
      >
        <label style={labelStyle} htmlFor="pdf-pc-files">{t({ bn: 'PDF ফাইলগুলো (একসাথে অনেকগুলো বাছা যাবে, প্রতিটি সর্বোচ্চ ৫০ MB)', en: 'PDF files (choose many at once, each at most 50 MB)' })}</label>
        <input id="pdf-pc-files" style={inputStyle} type="file" accept="application/pdf,.pdf" multiple onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }} />
        <p style={noteStyle}>{t({ bn: 'ফাইলগুলো এখানে টেনে ছাড়তে বা পেস্টও করতে পারেন।', en: 'You can also drag the files here or paste them.' })}</p>
        {files.length > 0 ? (
          <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={clearAll}>
            {t({ bn: 'সব ফাইল সরান', en: 'Remove all files' })}
          </button>
        ) : null}
      </div>
      <ButtonRow>
        <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
          {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with sample PDFs' })}
        </button>
      </ButtonRow>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {busy ? <p style={noteStyle} role="status">{progress ? t({ bn: `পাতা গোনা হচ্ছে… ${num(progress.done)}/${num(progress.total)} ফাইল`, en: `Counting pages… file ${progress.done} of ${progress.total}` }) : t({ bn: 'পাতা গোনা হচ্ছে…', en: 'Counting pages…' })}</p> : null}
      {result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}><strong>{t({ bn: `মোট ${num(result.totalPages)} পাতা — দুই পাশে ছাপতে ${num(result.totalSheets)} শিট লাগবে।`, en: `Total ${result.totalPages} pages — ${result.totalSheets} sheets for double-sided printing.` })}</strong></p>
          <div style={{ overflowX: 'auto' }}>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={cellStyle}>{t({ bn: 'ফাইল', en: 'File' })}</th>
                  <th style={cellStyle}>{t({ bn: 'পাতা', en: 'Pages' })}</th>
                  <th style={cellStyle}>{t({ bn: 'দুই পাশের শিট', en: 'Double-sided sheets' })}</th>
                  <th style={cellStyle}>{t({ bn: 'আকার', en: 'Size' })}</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row, i) => (
                  <tr key={`${row.name}-${i}`}>
                    <td style={cellStyle}>{row.name}</td>
                    <td style={cellStyle}>{row.pages === null ? t({ bn: 'পড়া যায়নি', en: 'Could not read' }) : num(row.pages)}</td>
                    <td style={cellStyle}>{row.sheets === null ? '—' : num(row.sheets)}</td>
                    <td style={cellStyle}>{formatFileSize(row.sizeBytes)}</td>
                  </tr>
                ))}
                <tr>
                  <td style={cellStyle}><strong>{t({ bn: 'মোট', en: 'Total' })}</strong></td>
                  <td style={cellStyle}><strong>{num(result.totalPages)}</strong></td>
                  <td style={cellStyle}><strong>{num(result.totalSheets)}</strong></td>
                  <td style={cellStyle}><strong>{formatFileSize(result.totalSizeBytes)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={handleCsv}>
              {t({ bn: 'CSV ডাউনলোড করুন', en: 'Download the CSV' })}
            </button>
          </ButtonRow>
        </div>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'দুই পাশের শিট প্রতিটি ফাইলের জন্য আলাদা হিসাব করা হয় — প্রতিটি ডকুমেন্ট নতুন শিট থেকে শুরু হয়, তাই মোট শিট ফাইলভিত্তিক হিসাবের যোগফল। পাসওয়ার্ড দেওয়া ফাইলের পাতাও সাধারণত পাসওয়ার্ড ছাড়াই গোনা যায়। নষ্ট ফাইল পড়া না গেলে তালিকায় "পড়া যায়নি" লেখা থাকে, বাকিগুলো তবু গোনা হয়।', en: 'Double-sided sheets are counted per file — each document starts on a fresh sheet, so the total adds the per-file figures. Password-protected files usually count without the password. A damaged file is listed as "could not read" while the others are still counted.' })}</p>
      {files.length > 0 ? <p style={noteStyle}>{t({ bn: `${num(files.length)}টি ফাইল বাছা হয়েছে।`, en: `${files.length} file(s) chosen.` })}</p> : null}
    </section>
  );
}
