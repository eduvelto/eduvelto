// Eduvelto — Reverse PDF tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: reversePdfPages() in src/lib/tools/pdfPageOps.ts (pdf-lib,
// dynamic import). Pages copied whole — no quality change.
// Bookmarks are not carried (pdf-lib rebuild); the UI says so.
// 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import RewardedAdButton from '../../components/RewardedAdButton';
import { reversePdfPages, getPdfPageCount } from '../../lib/tools/pdfPageOps';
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

export function PdfReverserTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  async function handleFile(selected: File | null): Promise<void> {
    if (!selected) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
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
      const sample = await makeSamplePdf(5);
      setFile(sample);
      setPageCount(5);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার পাতাগুলো উল্টান।', en: 'Sample PDF created — now reverse its pages.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  async function handleReverse(): Promise<void> {
    if (!file) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
    setBusy(true);
    try {
      const blob = await reversePdfPages(file);
      setResultBlob(blob);
      setDone(
        pageCount <= 1
          ? t({ bn: 'ফাইলে মাত্র ১ পাতা — উল্টানোর কিছু নেই, ফাইলটি একই আছে।', en: 'The file has only 1 page — there is nothing to reverse; the file is unchanged.' })
          : t({ bn: `${pageCount}টি পাতার ক্রম উল্টানো হয়েছে — শেষ পাতা এখন প্রথমে। নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `All ${pageCount} pages reversed — the last page is now first. Download it free below.` }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'উল্টানো যায়নি — ফাইলটি সঠিক PDF কি না দেখুন।', en: 'Could not reverse — check the file is a valid PDF.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="পিডিএফ উল্টান" titleEn="Reverse PDF" descBn="PDF-এর পাতার ক্রম উল্টে দিন — শেষ পাতা প্রথমে আসবে। উল্টো করে স্ক্যান করা ফাইলের সমাধান।" descEn="Flip the page order of a PDF — the last page comes first. The fix for a stack scanned back-to-front." />
      <div>
        <label style={labelStyle} htmlFor="pdf-rev-file">{t({ bn: 'PDF ফাইল (সর্বোচ্চ ৫০ MB)', en: 'PDF file (at most 50 MB)' })}</label>
        <input id="pdf-rev-file" style={inputStyle} type="file" accept="application/pdf,.pdf" onChange={(e) => void handleFile(e.target.files?.[0] ?? null)} />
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
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'প্রতিটি পাতা উল্টানো হবে — কোনো সেটিংস নেই।', en: 'Every page will be reversed — there are no settings.' })}</strong></p>
          </div>
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleReverse()} disabled={busy}>
              {busy ? t({ bn: 'উল্টানো হচ্ছে…', en: 'Reversing…' }) : t({ bn: 'পাতা উল্টান', en: 'Reverse the pages' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {done && resultBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(file.name, 'reversed'), resultBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'পাতাগুলো হুবহু কপি করা হয় — মান একটুও কমে না। বুকমার্ক নতুন ফাইলে আসে না। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Pages are copied whole — no quality change. Bookmarks do not carry over. Your original file stays unchanged.' })}</p>
    </section>
  );
}
