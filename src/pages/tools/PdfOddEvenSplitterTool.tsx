// Eduvelto — Odd & Even Pages tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: splitOddEvenPdf() in src/lib/tools/pdfPageOps.ts (pdf-lib,
// dynamic import). Pages copied whole — no quality change.
// Depth9 (17 Dec 2026): shared drag/drop/paste/clear picker, editable
// output name, before/after sizes, bn/en errors, stale-result clear
// when the keep choice changes.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';
import RewardedAdButton from '../../components/RewardedAdButton';
import { splitOddEvenPdf, getPdfPageCount, sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { localizePdfError, looksLikePdf } from '../../lib/tools/pdfErrorText';
import { downloadBlob, formatFileSize, makeSamplePdf, pdfOutputName, pdfStem } from '../../lib/tools/pdfSample';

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

type KeepChoice = 'odd' | 'even' | 'both';

export function PdfOddEvenSplitterTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [keep, setKeep] = useState<KeepChoice>('both');
  const [outputName, setOutputName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [oddBlob, setOddBlob] = useState<Blob | null>(null);
  const [evenBlob, setEvenBlob] = useState<Blob | null>(null);

  function clearResult(): void {
    setDone(null);
    setOddBlob(null);
    setEvenBlob(null);
  }

  function clearFile(): void {
    setFile(null);
    setPageCount(0);
    setOutputName('');
    setError(null);
    clearResult();
  }

  async function handleFile(selected: File): Promise<void> {
    setError(null);
    clearResult();
    if (!looksLikePdf(selected) || selected.size === 0) {
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'শুধু PDF ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' }));
      return;
    }
    if (selected.size > 50 * 1024 * 1024) {
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
      setOutputName(pdfStem(selected.name));
    } catch (e) {
      setFile(null);
      setPageCount(0);
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }

  async function makeSample(): Promise<void> {
    setError(null);
    clearResult();
    try {
      const sample = await makeSamplePdf(6);
      setFile(sample);
      setPageCount(6);
      setOutputName(pdfStem(sample.name));
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার বিজোড়/জোড় পাতা আলাদা করুন।', en: 'Sample PDF created — now split its odd and even pages.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  async function handleSplit(): Promise<void> {
    if (!file) return;
    setError(null);
    clearResult();
    if (keep === 'even' && pageCount < 2) {
      setError(t({ bn: 'এই ফাইলে মাত্র ১ পাতা — কোনো জোড় পাতা নেই।', en: 'This file has only 1 page — there are no even pages.' }));
      return;
    }
    setBusy(true);
    try {
      const r = await splitOddEvenPdf(file, keep);
      setOddBlob(r.odd);
      setEvenBlob(r.even);
      const parts: string[] = [];
      if (r.odd) parts.push(t({ bn: `বিজোড়: ${r.oddPages.length} পাতা (${formatFileSize(r.odd.size)})`, en: `Odd: ${r.oddPages.length} page(s) (${formatFileSize(r.odd.size)})` }));
      if (r.even) parts.push(t({ bn: `জোড়: ${r.evenPages.length} পাতা (${formatFileSize(r.even.size)})`, en: `Even: ${r.evenPages.length} page(s) (${formatFileSize(r.even.size)})` }));
      setDone(
        parts.length > 0
          ? t({ bn: `আসল ফাইল ${formatFileSize(file.size)}, ${pageCount} পাতা। ${parts.join(' • ')} — নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `Original ${formatFileSize(file.size)}, ${pageCount} page(s). ${parts.join(' • ')} — download free below.` })
          : t({ bn: 'কোনো পাতা পাওয়া যায়নি।', en: 'No pages were found.' }),
      );
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  const baseName = sanitizePdfFileName(outputName, file ? pdfOutputName(file.name, 'split') : 'document.pdf').replace(/\.pdf$/i, '');

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="বিজোড় ও জোড় পাতা" titleEn="Odd & Even Pages" descBn="PDF থেকে বিজোড় পাতা (১, ৩, ৫) বা জোড় পাতা (২, ৪, ৬) আলাদা করুন — অথবা দুটোই দুটি ফাইল হিসেবে নিন। একদিকের প্রিন্টারের জন্য দুই পাশে ছাপার কাজে লাগে।" descEn="Pull the odd pages (1, 3, 5) or even pages (2, 4, 6) out of a PDF — or both as two files. For manual duplex printing on a simplex printer." />
      <PdfFilePicker
        id="pdf-oe-file"
        labelBn="PDF ফাইল (সর্বোচ্চ ৫০ MB)"
        labelEn="PDF file (at most 50 MB)"
        file={file}
        pageCount={pageCount || null}
        maxMb={50}
        onFile={(f) => void handleFile(f)}
        onClear={clearFile}
      />
      <ButtonRow>
        <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
          {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
        </button>
      </ButtonRow>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {file && pageCount > 0 ? (
        <>
          <div>
            <label style={labelStyle} htmlFor="pdf-oe-keep">{t({ bn: 'কোন পাতা রাখবেন', en: 'Keep which pages' })}</label>
            <select id="pdf-oe-keep" style={inputStyle} value={keep} onChange={(e) => { setKeep(e.target.value as KeepChoice); clearResult(); }}>
              <option value="odd">{t({ bn: 'শুধু বিজোড় পাতা', en: 'Odd pages only' })}</option>
              <option value="even">{t({ bn: 'শুধু জোড় পাতা', en: 'Even pages only' })}</option>
              <option value="both">{t({ bn: 'দুটোই — দুটি আলাদা ফাইল', en: 'Both — two separate files' })}</option>
            </select>
          </div>
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'পাতাগুলো হুবহু কপি করা হয় — মান একটুও কমে না।', en: 'Pages are copied whole — no quality change.' })}</strong></p>
          </div>
          <PdfOutputNameField id="pdf-oe-name" value={outputName} onChange={setOutputName} />
          <p style={noteStyle}>{t({ bn: 'ডাউনলোডের নামে -odd ও -even যোগ হবে।', en: 'Downloads get -odd and -even added to the name.' })}</p>
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleSplit()} disabled={busy}>
              {busy ? t({ bn: 'আলাদা করা হচ্ছে…', en: 'Splitting…' }) : t({ bn: 'পাতা আলাদা করুন', en: 'Split the pages' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {oddBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(`${baseName}-odd.pdf`, oddBlob)} />
            </div>
          ) : null}
          {evenBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(`${baseName}-even.pdf`, evenBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: '১ পাতার ফাইলে কোনো জোড় পাতা থাকে না — সেক্ষেত্রে শুধু বিজোড় ফাইলটাই পাবেন। আসল ফাইল অপরিবর্তিত থাকে।', en: 'A 1-page file has no even pages — in that case you only get the odd file. Your original file stays unchanged.' })}</p>
    </section>
  );
}
