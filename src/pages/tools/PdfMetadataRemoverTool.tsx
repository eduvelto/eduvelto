// Eduvelto — Remove PDF Metadata tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: removePdfMetadata() in src/lib/tools/pdfMetadata.ts
// (pdf-lib, dynamic import). Clears the Info dict AND the
// document-level XMP stream. Dates are written as 1 Jan 1970 (PDF
// apps expect a date value). Does NOT touch metadata inside photos,
// comments, attachments or page content — the UI says so.
// 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import RewardedAdButton from '../../components/RewardedAdButton';
import { removePdfMetadata } from '../../lib/tools/pdfMetadata';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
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

export function PdfMetadataRemoverTool() {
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
      const sample = await makeSamplePdf(2);
      setFile(sample);
      setPageCount(2);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার তথ্য মুছে দেখুন।', en: 'Sample PDF created — now remove its details.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  async function handleRemove(): Promise<void> {
    if (!file) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
    setBusy(true);
    try {
      const r = await removePdfMetadata(file);
      setResultBlob(r.blob);
      setDone(
        r.hadInfo || r.hadXmp
          ? t({ bn: `তথ্য মোছা হয়েছে${r.hadXmp ? ' — XMP তথ্য-ব্লকটিও সরানো হয়েছে' : ''}। তারিখের ঘরে ১ জানুয়ারি ১৯৭০ লেখা হয়েছে। নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `Details removed${r.hadXmp ? ' — including the XMP data block' : ''}. The date fields now read 1 January 1970. Download free below.` })
          : t({ bn: 'ফাইলে মোছার মতো কোনো তথ্য ছিল না — পরিষ্কার কপি তৈরি হয়েছে। নিচে বিনামূল্যে ডাউনলোড করুন।', en: 'There was no detail to remove — a clean copy was made. Download it free below.' }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'মোছা যায়নি — ফাইলটি সঠিক PDF কি না দেখুন।', en: 'Could not remove — check the file is a valid PDF.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="PDF তথ্য মুছুন" titleEn="Remove PDF Metadata" descBn="PDF-এর ভেতরে লুকানো সব তথ্য মুছে ফেলুন: শিরোনাম, লেখক, বিষয়, কীওয়ার্ড, বানিয়েছে কে, তারিখ — এমনকি XMP তথ্য-ব্লকটিও।" descEn="Clear the hidden details stored in a PDF: title, author, subject, keywords, creator, producer, dates — and the XMP block too." />
      <div>
        <label style={labelStyle} htmlFor="pdf-mr-file">{t({ bn: 'PDF ফাইল (সর্বোচ্চ ৫০ MB)', en: 'PDF file (at most 50 MB)' })}</label>
        <input id="pdf-mr-file" style={inputStyle} type="file" accept="application/pdf,.pdf" onChange={(e) => void handleFile(e.target.files?.[0] ?? null)} />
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
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'কোনো সেটিংস নেই — সব তথ্যই মোছা হবে।', en: 'There are no settings — every detail will be removed.' })}</strong></p>
          </div>
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleRemove()} disabled={busy}>
              {busy ? t({ bn: 'মোছা হচ্ছে…', en: 'Removing…' }) : t({ bn: 'তথ্য মুছুন', en: 'Remove the details' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {done && resultBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(file.name, 'clean'), resultBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'ছবির ভেতরের তথ্য, মন্তব্য, সংযুক্তি বা পাতার লেখায় কিছু বদলায় না — শুধু ফাইলের নিজের তথ্যই মোছা হয়। PDF রিডারে খুলে দেখুন: উপরে ফাইলের নাম দেখাবে, শিরোনাম নয়।', en: 'Details inside photos, comments, attachments or page text are untouched — only the file’s own details are removed. Open it in a PDF reader to check: the top bar shows the file name, not a title.' })}</p>
    </section>
  );
}
