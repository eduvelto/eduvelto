// Eduvelto — Remove Blank Pages tool UI (6 Dec 2026, PDF batch slice 2b).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: removeBlankPages() in src/lib/tools/pdfBlankPageRemover.ts
// (pdf.js render + ink-coverage pixel check, pdf-lib rebuild of the
// kept pages). Safety rule: if EVERY page looks blank, nothing is
// removed.
// Depth9 (17 Dec 2026): paste-to-load, editable output name,
// before/after sizes, bn/en errors, stale-result clear on
// sensitivity change, honest 50-page cap at pick time.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount, sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { PdfOutputNameField } from './pdfSingleFileShared';
import { localizePdfError, looksLikePdf } from '../../lib/tools/pdfErrorText';
import {
  BLANK_PAGE_LABELS,
  removeBlankPages,
  type BlankPageSensitivity,
} from '../../lib/tools/pdfBlankPageRemover';
import { downloadBlob, formatFileSize, pdfOutputName } from '../../lib/tools/pdfSample';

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

const optionRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
  padding: '8px 0',
  fontSize: 15,
  lineHeight: 1.6,
  cursor: 'pointer',
};

/** 6-page sample: text on pages 1, 3, 4, 6; blank backs on 2 and 5. */
async function makeMixedSample(): Promise<File> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= 6; i++) {
    const page = doc.addPage([595, 842]);
    if (i === 2 || i === 5) continue;
    page.drawText(`Page ${i}`, { x: 50, y: 752, size: 24, font, color: rgb(0, 0, 0) });
    page.drawText('Eduvelto sample PDF', {
      x: 50,
      y: 712,
      size: 12,
      font,
      color: rgb(0.3, 0.3, 0.3),
    });
  }
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'eduvelto-sample.pdf', { type: 'application/pdf' });
}

export function PdfBlankPageRemoverTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [sensitivity, setSensitivity] = useState<BlankPageSensitivity>('default');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [removedPages, setRemovedPages] = useState<number[]>([]);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('');

  function clearResults(): void {
    setError(null);
    setDone(null);
    setRemovedPages([]);
    setResultBlob(null);
    setProgress('');
  }

  const handleFilesRef = useRef<(files: FileList | null) => Promise<void>>(async () => {});
  // Paste a copied PDF anywhere on the page (files only, so pasting
  // text into fields keeps working).
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        e.preventDefault();
        void handleFilesRef.current(files);
      }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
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
      setOutputName(pdfOutputName(selected.name, 'no-blank-pages'));
      if (pages > 50) {
        setError(t({ bn: `এই PDF-এ ${pages}টি পাতা আছে — একবারে সর্বোচ্চ ৫০ পাতা যাচাই করা যায়। ফাইলটি ভাগ করে নিন।`, en: `This PDF has ${pages} pages — at most 50 pages can be checked at a time. Split the file first.` }));
      }
    } catch (e) {
      setFile(null);
      setPageCount(0);
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }
  handleFilesRef.current = handleFiles;

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const sample = await makeMixedSample();
      setFile(sample);
      setPageCount(6);
      setOutputName(pdfOutputName(sample.name, 'no-blank-pages'));
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — ২ ও ৫ নম্বর পাতা খালি। এবার খালি পাতা সরান।', en: 'Sample PDF created — pages 2 and 5 are blank. Now remove the blank pages.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    setOutputName('');
    clearResults();
  }

  async function handleRemove(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const result = await removeBlankPages(file, {
        sensitivity,
        onProgress: (doneCount, total) =>
          setProgress(
            t({
              bn: `পাতা যাচাই হচ্ছে… ${doneCount} / ${total}`,
              en: `Checking pages… ${doneCount} / ${total}`,
            }),
          ),
      });
      setProgress('');
      if (result.allBlank) {
        setDone(
          t({
            bn: 'সব পাতাই খালি মনে হচ্ছে — ভুল করে পুরো ফাইল মুছে যাক, তা চাই না বলে কিছুই সরানো হয়নি। আরও কড়া সেটিংসে চেষ্টা করুন।',
            en: 'Every page looks blank — nothing was removed, so a very pale document is never wiped by mistake. Try a stricter setting.',
          }),
        );
        return;
      }
      if (result.blankPages.length === 0) {
        setDone(
          t({
            bn: 'কোনো খালি পাতা পাওয়া যায়নি — ফাইলটি একই আছে। আরও সহনশীল সেটিংসে চেষ্টা করতে পারেন।',
            en: 'No blank pages found — the file is unchanged. You can try a more tolerant setting.',
          }),
        );
        return;
      }
      setRemovedPages(result.blankPages);
      setResultBlob(result.blob);
      setDone(
        t({
          bn: `${result.blankPages.join(', ')} নম্বর পাতা সরানো হয়েছে — ${result.pageCount} পাতা থেকে ${result.pageCount - result.blankPages.length} পাতা থাকল। আকার: ${formatFileSize(file.size)} থেকে ${result.blob ? formatFileSize(result.blob.size) : '—'}। নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: `Removed page(s) ${result.blankPages.join(', ')} — ${result.pageCount - result.blankPages.length} of ${result.pageCount} pages remain. Size: ${formatFileSize(file.size)} to ${result.blob ? formatFileSize(result.blob.size) : '—'}. Download it free below.`,
        }),
      );
    } catch (e) {
      setProgress('');
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="খালি পাতা সরান" titleEn="Remove Blank Pages" descBn="দুই পাশে স্ক্যান করা ফাইলের খালি পেছনের পাতাগুলো খুঁজে মুছে দিন — বাকি পাতা হুবহু একই থাকবে।" descEn="Find the blank backs of duplex scans and delete them in one pass — the kept pages stay exactly as they are." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleRemove()}
        runDisabled={!file}
        busy={busy}
        runLabelBn="খালি পাতা সরান"
        runLabelEn="Remove blank pages"
        busyLabelBn="যাচাই হচ্ছে…"
        busyLabelEn="Checking…"
        noteBn="খালি পাতা শনাক্ত করতে প্রতিটি পাতা দেখা হয় — লম্বা ফাইলে একটু সময় লাগতে পারে।"
        noteEn="Every page is checked to spot the blank ones — long files can take a little while."
        dropZone={
          <PdfBatchDropZone
            inputId="pdf-blank-file"
            labelBn="PDF ফাইল এখানে ছাড়ুন"
            labelEn="Drop your PDF here"
            hintBn="অথবা ক্লিক করে ফাইল বাছুন বা পেস্ট করুন — সর্বোচ্চ ৫০ MB, ৫০ পাতা।"
            hintEn="Or click to choose a file, or paste it — at most 50 MB, 50 pages."
            onFiles={(files) => void handleFiles(files)}
            below={
              <>
                <ButtonRow>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                    {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
                  </button>
                </ButtonRow>
                {file && pageCount > 0 ? (
                  <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
                ) : null}
              </>
            }
          />
        }
        options={
          <div role="radiogroup" aria-label={t({ bn: 'সংবেদনশীলতা', en: 'Sensitivity' })}>
            {(Object.keys(BLANK_PAGE_LABELS) as BlankPageSensitivity[]).map((key) => (
              <label key={key} style={optionRowStyle}>
                <input
                  type="radio"
                  name="blank-sensitivity"
                  value={key}
                  checked={sensitivity === key}
                  onChange={() => { setSensitivity(key); clearResults(); }}
                  style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }}
                />
                <span>{t(BLANK_PAGE_LABELS[key])}</span>
              </label>
            ))}
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {removedPages.length > 0 ? (
              <p style={{ margin: '8px 0 0', fontSize: 14 }}>
                {t({ bn: `সরানো পাতা: ${removedPages.join(', ')}`, en: `Removed pages: ${removedPages.join(', ')}` })}
              </p>
            ) : null}
          </div>
        ) : null}
        {file && pageCount > 0 ? (
          <PdfOutputNameField id="pdf-blank-name" value={outputName} onChange={setOutputName} />
        ) : null}
        {done && resultBlob && file ? (
          <div style={{ marginTop: 12 }}>
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'no-blank-pages')), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'PDF ফাইলটি ছাড়ুন বা বেছে নিন।', en: 'Drop your PDF file or choose it.' })}</li>
          <li>{t({ bn: 'সংবেদনশীলতা বাছুন — খুব কড়া, সাধারণ, নাকি সহনশীল।', en: 'Choose the sensitivity — very strict, normal, or tolerant.' })}</li>
          <li>{t({ bn: 'চালান — কোন পাতাগুলো সরানো হলো, তার তালিকা দেখে নিন, তারপর ডাউনলোড করুন।', en: 'Run it — check the list of removed pages, then download.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'দুই পাশে স্ক্যান করা ফাইলের খালি পেছনের পাতাগুলো খুঁজে একবারে মুছে দেয়। প্রতিটি পাতা ছোট করে দেখা হয়, আর সাদার চেয়ে গাঢ় কতটুকু দাগ আছে তা মেপে খালি কি না ঠিক করা হয়। থেকে যাওয়া পাতাগুলো হুবহু কপি করা হয় — লেখা, ছবি ও মান একটুও বদলায় না। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Finds the blank backs of duplex scans and deletes them in one pass. Each page is rendered small and the share of marks darker than near-white is measured to decide whether it is blank. The kept pages are copied whole — text, images and quality never change. Your original file stays unchanged.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোনো খালি পাতা না পেলে কী হবে?', en: 'What if no blank page is found?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'কিছুই বদলায় না — ফাইলটি একই থাকে। আরও সহনশীল সেটিংসে আবার চেষ্টা করতে পারেন।', en: 'Nothing changes — the file stays as it is. You can try again with a more tolerant setting.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সব পাতা খালি মনে হলে কী হবে?', en: 'What if every page looks blank?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'কিছুই সরানো হয় না — খুব হালকা কোনো ফাইল যাতে ভুল করে পুরো মুছে না যায়, সে জন্য এই সুরক্ষা রাখা হয়েছে।', en: 'Nothing is removed — this guard is there so a very pale document is never wiped by mistake.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সহনশীল সেটিংসে কি ভুল হতে পারে?', en: 'Can the tolerant setting make a mistake?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — শুধু একটি ছোট লাইন বা স্বাক্ষর থাকা পাতাও খালি ধরা পড়তে পারে। তাই সরানো পাতার নম্বর ফলাফলে দেখে নিন।', en: 'Yes — a page with only a short line or a signature can count as blank. That is why the result lists the removed page numbers for you to check.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'শুধু লেখা থাকা পাতা কি কখনো খালি ধরা পড়ে?', en: 'Can a page full of text ever count as blank?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — লেখা থাকা পাতায় কালির পরিমাণ অনেক বেশি থাকে, তাই তা কখনো খালি ধরা পড়ে না।', en: 'No — a page full of text holds far too much ink to count as blank.' })}</p>
        </details>
      </div>
    </section>
  );
}
