// Eduvelto — Reverse PDF tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: reversePdfPages() in src/lib/tools/pdfPageOps.ts (pdf-lib,
// dynamic import). Pages copied whole — no quality change.
// Bookmarks are not carried (pdf-lib rebuild); the UI says so.
// Depth9 (17 Dec 2026): shared drag/drop/paste/clear picker, editable
// output name, before/after sizes, bn/en errors, stale-result clear.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, cardStyle, noteStyle } from './toolUi';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';
import RewardedAdButton from '../../components/RewardedAdButton';
import { reversePdfPages, getPdfPageCount, sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { localizePdfError, looksLikePdf } from '../../lib/tools/pdfErrorText';
import { downloadBlob, formatFileSize, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';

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
  const [outputName, setOutputName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  function clearResult(): void {
    setDone(null);
    setResultBlob(null);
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
      setOutputName(pdfOutputName(selected.name, 'reversed'));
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
      const sample = await makeSamplePdf(5);
      setFile(sample);
      setPageCount(5);
      setOutputName(pdfOutputName(sample.name, 'reversed'));
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার পাতাগুলো উল্টান।', en: 'Sample PDF created — now reverse its pages.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  async function handleReverse(): Promise<void> {
    if (!file) return;
    setError(null);
    clearResult();
    setBusy(true);
    try {
      const blob = await reversePdfPages(file);
      setResultBlob(blob);
      const sizes = t({
        bn: `আকার: ${formatFileSize(file.size)} থেকে ${formatFileSize(blob.size)}।`,
        en: `Size: ${formatFileSize(file.size)} to ${formatFileSize(blob.size)}.`,
      });
      setDone(
        pageCount <= 1
          ? t({ bn: `ফাইলে মাত্র ১ পাতা — উল্টানোর কিছু নেই, ফাইলটি একই আছে। ${sizes}`, en: `The file has only 1 page — there is nothing to reverse; the file is unchanged. ${sizes}` })
          : t({ bn: `${pageCount}টি পাতার ক্রম উল্টানো হয়েছে — শেষ পাতা এখন প্রথমে। ${sizes} নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `All ${pageCount} pages reversed — the last page is now first. ${sizes} Download it free below.` }),
      );
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="পিডিএফ উল্টান" titleEn="Reverse PDF" descBn="PDF-এর পাতার ক্রম উল্টে দিন — শেষ পাতা প্রথমে আসবে। উল্টো করে স্ক্যান করা ফাইলের সমাধান।" descEn="Flip the page order of a PDF — the last page comes first. The fix for a stack scanned back-to-front." />
      <PdfFilePicker
        id="pdf-rev-file"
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
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'প্রতিটি পাতা উল্টানো হবে — কোনো সেটিংস নেই।', en: 'Every page will be reversed — there are no settings.' })}</strong></p>
          </div>
          <PdfOutputNameField id="pdf-rev-name" value={outputName} onChange={setOutputName} />
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleReverse()} disabled={busy}>
              {busy ? t({ bn: 'উল্টানো হচ্ছে…', en: 'Reversing…' }) : t({ bn: 'পাতা উল্টান', en: 'Reverse the pages' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {done && resultBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'reversed')), resultBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'পাতাগুলো হুবহু কপি করা হয় — মান একটুও কমে না। বুকমার্ক নতুন ফাইলে আসে না। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Pages are copied whole — no quality change. Bookmarks do not carry over. Your original file stays unchanged.' })}</p>
    </section>
  );
}
