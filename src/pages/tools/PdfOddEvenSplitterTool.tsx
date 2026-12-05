// Eduvelto — Odd & Even Pages tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: splitOddEvenPdf() in src/lib/tools/pdfPageOps.ts (pdf-lib,
// dynamic import). Pages copied whole — no quality change.
// 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import RewardedAdButton from '../../components/RewardedAdButton';
import { splitOddEvenPdf, getPdfPageCount } from '../../lib/tools/pdfPageOps';
import { downloadBlob, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';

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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [oddBlob, setOddBlob] = useState<Blob | null>(null);
  const [evenBlob, setEvenBlob] = useState<Blob | null>(null);

  async function handleFile(selected: File | null): Promise<void> {
    if (!selected) return;
    setError(null);
    setDone(null);
    setOddBlob(null);
    setEvenBlob(null);
    if (selected.size > 50 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  async function makeSample(): Promise<void> {
    setError(null);
    try {
      const sample = await makeSamplePdf(6);
      setFile(sample);
      setPageCount(6);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার বিজোড়/জোড় পাতা আলাদা করুন।', en: 'Sample PDF created — now split its odd and even pages.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  async function handleSplit(): Promise<void> {
    if (!file) return;
    setError(null);
    setDone(null);
    setOddBlob(null);
    setEvenBlob(null);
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
      if (r.odd) parts.push(t({ bn: `বিজোড়: ${r.oddPages.length} পাতা`, en: `Odd: ${r.oddPages.length} page(s)` }));
      if (r.even) parts.push(t({ bn: `জোড়: ${r.evenPages.length} পাতা`, en: `Even: ${r.evenPages.length} page(s)` }));
      setDone(
        parts.length > 0
          ? t({ bn: `${parts.join(' • ')} — নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `${parts.join(' • ')} — download free below.` })
          : t({ bn: 'কোনো পাতা পাওয়া যায়নি।', en: 'No pages were found.' }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'আলাদা করা যায়নি — ফাইলটি সঠিক PDF কি না দেখুন।', en: 'Could not split — check the file is a valid PDF.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="বিজোড় ও জোড় পাতা" titleEn="Odd & Even Pages" descBn="PDF থেকে বিজোড় পাতা (১, ৩, ৫) বা জোড় পাতা (২, ৪, ৬) আলাদা করুন — অথবা দুটোই দুটি ফাইল হিসেবে নিন। একদিকের প্রিন্টারের জন্য দুই পাশে ছাপার কাজে লাগে।" descEn="Pull the odd pages (1, 3, 5) or even pages (2, 4, 6) out of a PDF — or both as two files. For manual duplex printing on a simplex printer." />
      <div>
        <label style={labelStyle} htmlFor="pdf-oe-file">{t({ bn: 'PDF ফাইল (সর্বোচ্চ ৫০ MB)', en: 'PDF file (at most 50 MB)' })}</label>
        <input id="pdf-oe-file" style={inputStyle} type="file" accept="application/pdf,.pdf" onChange={(e) => void handleFile(e.target.files?.[0] ?? null)} />
      </div>
      <ButtonRow>
        <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
          {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
        </button>
      </ButtonRow>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {file && pageCount > 0 ? (
        <>
          <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
          <div>
            <label style={labelStyle} htmlFor="pdf-oe-keep">{t({ bn: 'কোন পাতা রাখবেন', en: 'Keep which pages' })}</label>
            <select id="pdf-oe-keep" style={inputStyle} value={keep} onChange={(e) => setKeep(e.target.value as KeepChoice)}>
              <option value="odd">{t({ bn: 'শুধু বিজোড় পাতা', en: 'Odd pages only' })}</option>
              <option value="even">{t({ bn: 'শুধু জোড় পাতা', en: 'Even pages only' })}</option>
              <option value="both">{t({ bn: 'দুটোই — দুটি আলাদা ফাইল', en: 'Both — two separate files' })}</option>
            </select>
          </div>
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'পাতাগুলো হুবহু কপি করা হয় — মান একটুও কমে না।', en: 'Pages are copied whole — no quality change.' })}</strong></p>
          </div>
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleSplit()} disabled={busy}>
              {busy ? t({ bn: 'আলাদা করা হচ্ছে…', en: 'Splitting…' }) : t({ bn: 'পাতা আলাদা করুন', en: 'Split the pages' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {done && oddBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(file.name, 'odd'), oddBlob)} />
            </div>
          ) : null}
          {done && evenBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(file.name, 'even'), evenBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: '১ পাতার ফাইলে কোনো জোড় পাতা থাকে না — সেক্ষেত্রে শুধু বিজোড় ফাইলটাই পাবেন। আসল ফাইল অপরিবর্তিত থাকে।', en: 'A 1-page file has no even pages — in that case you only get the odd file. Your original file stays unchanged.' })}</p>
    </section>
  );
}
