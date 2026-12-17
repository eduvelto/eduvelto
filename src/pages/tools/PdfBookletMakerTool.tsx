// Eduvelto — PDF Booklet Maker tool UI (6 Dec 2026, PDF batch slice 2a).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: makeBookletPdf() in src/lib/tools/pdfPrintLayout.ts (pdf-lib,
// dynamic import). Pages are scaled VECTOR copies — text stays crisp
// and selectable. Layout: drop zone left, options panel right on
// desktop, stacked on mobile (printToolLayout.tsx, Eduvelto brand
// only — gold Run button, no orange).
// Print instruction (in the UI, unmissable): double-sided, flipping
// on the SHORT edge — a long-edge flip prints every back side upside
// down.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, labelStyle, cardStyle, noteStyle, shortInputStyle, buttonStyle } from './toolUi';
import {
  printLayoutStyle,
  printDropCellStyle,
  printDropZoneStyle,
  printDropZoneActiveStyle,
  printOptionsPanelStyle,
  printOptionsTitleStyle,
  printOptionRowStyle,
  printCheckRowStyle,
  goldRunButtonStyle,
  goldRunButtonDisabledStyle,
  printRunNoteStyle,
  printFileInfoStyle,
  printInfoSectionStyle,
  printInfoTitleStyle,
  printStepsStyle,
  printAboutTextStyle,
  printAboutListStyle,
  printFaqStyle,
  printFaqSummaryStyle,
  printFaqBodyStyle,
} from './printToolLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { makeBookletPdf, STANDARD_SIZE_LABELS, type StandardSizeKey } from '../../lib/tools/pdfPrintLayout';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import { downloadBlob, formatFileSize, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';
import { sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { localizePdfError } from '../../lib/tools/pdfErrorText';
import { PdfOutputNameField } from './pdfSingleFileShared';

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

const SHEET_KEYS: StandardSizeKey[] = ['a4', 'a3', 'a5', 'letter', 'legal', 'tabloid'];

export function PdfBookletMakerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [fileKey, setFileKey] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [sheet, setSheet] = useState<StandardSizeKey>('a4');
  const [marginText, setMarginText] = useState('10');
  const [foldLine, setFoldLine] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('');
  const marginMm = parseLocalizedNumber(marginText);

  function clearResult(): void {
    setDone(null);
    setResultBlob(null);
  }

  async function handleFile(selected: File | null): Promise<void> {
    if (!selected) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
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
      setOutputName(pdfOutputName(selected.name, 'booklet'));
    } catch {
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  const handleFileRef = useRef(handleFile);
  handleFileRef.current = handleFile;
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        e.preventDefault();
        void handleFileRef.current(files[0]);
      }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  async function makeSample(): Promise<void> {
    setError(null);
    clearResult();
    try {
      const sample = await makeSamplePdf(8);
      setFile(sample);
      setPageCount(8);
      setOutputName(pdfOutputName(sample.name, 'booklet'));
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার বুকলেট বানান।', en: 'Sample PDF created — now make the booklet.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFile(): void {
    setFile(null);
    setPageCount(0);
    setDone(null);
    setResultBlob(null);
    setError(null);
    setFileKey((k) => k + 1);
  }

  async function handleRun(): Promise<void> {
    if (!file) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
    if (marginMm === null || marginMm < 0 || marginMm > 50) {
      setError(t({ bn: 'বাইরের ফাঁকা জায়গা ০ থেকে ৫০ মিমি-এর মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Write the outer margin between 0 and 50 mm (Bangla digits work too).' }));
      return;
    }
    setBusy(true);
    try {
      const r = await makeBookletPdf(file, { sheet, marginMm, foldLine });
      setResultBlob(r.blob);
      setDone(
        t({
          bn: `${r.sheets}টি শিট (${r.sides}টি পাশ) তৈরি হয়েছে।${r.blanksAdded > 0 ? ` শেষে ${r.blanksAdded}টি খালি পাতা যোগ হয়েছে।` : ''} আকার: ${formatFileSize(file.size)} → ${formatFileSize(r.blob.size)}। নিচে বিনামূল্যে ডাউনলোড করুন — তারপর দুই পাশে ছেপে ভাঁজ করুন।`,
          en: `${r.sheets} sheet(s) (${r.sides} printed side(s)) made.${r.blanksAdded > 0 ? ` ${r.blanksAdded} blank page(s) added at the end.` : ''} Size: ${formatFileSize(file.size)} → ${formatFileSize(r.blob.size)}. Download it free below — then print double-sided and fold.`,
        }),
      );
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="পিডিএফ বুকলেট" titleEn="PDF Booklet Maker" descBn="পাতাগুলো এমনভাবে সাজান যাতে দুই পাশে ছেপে ভাঁজ করলেই ছোট বই হয়ে যায়। পাতার সংখ্যা চারের গুণিতক করতে শেষে খালি পাতা যোগ করা হয়।" descEn="Reorder pages two-to-a-landscape-sheet so that, printed double-sided and folded, they read in order like a small book. Blank pages are added at the end to reach a multiple of 4." />
      <div style={printLayoutStyle}>
        <div style={printDropCellStyle}>
          <div
            style={dragOver ? printDropZoneActiveStyle : printDropZoneStyle}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); void handleFile(e.dataTransfer.files?.[0] ?? null); }}
          >
            <label style={labelStyle} htmlFor="pdf-booklet-file">{t({ bn: 'PDF ফাইল — পড়ার ক্রমে, প্রচ্ছদ প্রথমে (সর্বোচ্চ ৫০ MB)', en: 'PDF file — in reading order, cover first (at most 50 MB)' })}</label>
            <input key={fileKey} id="pdf-booklet-file" style={shortInputStyle} type="file" accept="application/pdf,.pdf" onChange={(e) => void handleFile(e.target.files?.[0] ?? null)} />
            <ButtonRow>
              <button type="button" style={buttonStyle} onClick={() => void makeSample()}>
                {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
              </button>
            </ButtonRow>
            {file && pageCount > 0 ? (
              <p style={printFileInfoStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
            ) : null}
          </div>
        </div>
        <div style={printOptionsPanelStyle}>
          <h3 style={printOptionsTitleStyle}>{t({ bn: 'আপনার অপশন ঠিক করুন', en: 'Set your options' })}</h3>
          <div style={printOptionRowStyle}>
            <label style={labelStyle} htmlFor="pdf-booklet-sheet">{t({ bn: 'শিটের আকার', en: 'Sheet size' })}</label>
            <select id="pdf-booklet-sheet" style={shortInputStyle} value={sheet} onChange={(e) => { setSheet(e.target.value as StandardSizeKey); clearResult(); }}>
              {SHEET_KEYS.map((k) => (
                <option key={k} value={k}>{STANDARD_SIZE_LABELS[k]}</option>
              ))}
            </select>
            <p style={noteStyle}>{t({ bn: 'A4 পাতা A4 শিটে ছাপলে A5 বুকলেট হয়; A4 বুকলেট চাইলে A3 বাছুন।', en: 'A4 pages on an A4 sheet make an A5 booklet; choose A3 for a finished A4 booklet.' })}</p>
          </div>
          <div style={printOptionRowStyle}>
            <label style={labelStyle} htmlFor="pdf-booklet-margin">{t({ bn: 'বাইরের ফাঁকা জায়গা (মিমি)', en: 'Outer margin (mm)' })}</label>
            <input id="pdf-booklet-margin" style={shortInputStyle} type="text" inputMode="decimal" value={marginText} onChange={(e) => { setMarginText(e.target.value); clearResult(); }} />
          </div>
          <label style={printCheckRowStyle}>
            <input type="checkbox" checked={foldLine} onChange={(e) => { setFoldLine(e.target.checked); clearResult(); }} />
            {t({ bn: 'মাঝখানে ভাঁজের দাগ দিন (হালকা ড্যাশ লাইন)', en: 'Draw a fold line down the middle (faint dashed guide)' })}
          </label>
          {file ? <PdfOutputNameField id="pdf-booklet-out" value={outputName} onChange={setOutputName} /> : null}
          <div>
            <button type="button" style={buttonStyle} onClick={removeFile} disabled={!file}>
              {t({ bn: 'ফাইল সরান', en: 'Remove files' })}
            </button>
          </div>
          <button type="button" style={!file || busy ? goldRunButtonDisabledStyle : goldRunButtonStyle} onClick={() => void handleRun()} disabled={!file || busy}>
            {busy ? t({ bn: 'বানানো হচ্ছে…', en: 'Making the booklet…' }) : t({ bn: 'বুকলেট বানান', en: 'Make the booklet' })}
          </button>
          <p style={printRunNoteStyle}>{t({ bn: 'ছাপার সময়: দুই পাশে (double-sided), ছোট দিক (short edge) ধরে উল্টিয়ে ছাপুন — long edge ধরলে পেছনের পাতা উল্টো আসবে।', en: 'When printing: double-sided, flipping on the short edge — a long-edge flip prints every back side upside down.' })}</p>
        </div>
      </div>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {done ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: 0, fontSize: 16 }}><strong>{done}</strong></p>
        </div>
      ) : null}
      {done && resultBlob && file ? (
        <div style={{ marginTop: 12 }}>
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'booklet')), resultBlob)} />
        </div>
      ) : null}
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to use it' })}</h3>
        <ol style={printStepsStyle}>
          <li>{t({ bn: 'পড়ার ক্রমে PDF খুলুন — প্রচ্ছদ প্রথমে।', en: 'Open a PDF in reading order, cover first.' })}</li>
          <li>{t({ bn: 'শিটের আকার আর বাইরের ফাঁকা জায়গা বাছুন; চাইলে মাঝখানে ভাঁজের দাগ দিন।', en: 'Choose the sheet size and the outer margin; add a fold line if you want one.' })}</li>
          <li>{t({ bn: 'বুকলেট বানিয়ে ডাউনলোড করুন।', en: 'Make the booklet and download the file.' })}</li>
          <li>{t({ bn: 'দুই পাশে ছেপে (ছোট দিক ধরে উল্টিয়ে), আসল আকারে — তারপর শিটগুলো ক্রমে রেখে মাঝখানে ভাঁজ করুন আর ভাঁজের উপর স্ট্যাপল করুন।', en: 'Print double-sided, flipping on the short edge, at actual size — then keep the sheets in order, fold the stack in half and staple along the fold.' })}</li>
        </ol>
      </div>
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={printAboutTextStyle}>{t({ bn: 'বুকলেট মানে ভাঁজ করা ছোট বই: প্রতি শিটে ৪টি পাতা বসে — সামনে-পেছনে দুই পাশে দুটি করে। প্রথম শিটের বাইরের দিকে প্রচ্ছদ আর শেষ পাতা পাশাপাশি থাকে, ভেতরের দিকে দ্বিতীয় আর শেষের আগের পাতা। এই টুল পাতার এই ক্রম নিজে থেকে সাজিয়ে দেয়।', en: 'A booklet is a small folded book: each sheet carries 4 pages — two on each side. The outside of the first sheet holds the cover next to the last page, and the inside holds the second page next to the second-to-last. This tool works out that order for you.' })}</p>
        <ul style={printAboutListStyle}>
          <li>{t({ bn: 'পাতার সংখ্যা চারের গুণিতক না হলে শেষে খালি পাতা যোগ হয় — যেমন ১০ পাতার ফাইলে ২টি খালি পাতা যোগ হয়ে ১২ হয়।', en: 'When the page count is not a multiple of 4, blank pages are added at the end — a 10-page file gets 2 blank pages to reach 12.' })}</li>
          <li>{t({ bn: 'A4 পাতা A4 শিটে ছাপলে A5 বুকলেট হয়; A4 বুকলেট চাইলে A3 বাছুন।', en: 'A4 pages on an A4 sheet make an A5 booklet; choose A3 for a finished A4 booklet.' })}</li>
          <li>{t({ bn: 'ছাপার নিয়ম: দুই পাশে (double-sided), ছোট দিক (short edge) ধরে উল্টিয়ে, আসল আকারে (১০০%)। লম্বা দিক ধরে উল্টালে পেছনের প্রতিটি পাতা উল্টো আসবে। প্রিন্টারের নিজের বুকলেট মোড বন্ধ রাখুন — নইলে পাতা দুইবার সাজানো হবে।', en: 'Print double-sided, flipping on the short edge, at 100% scale. A long-edge flip prints every back side upside down. Leave the printer’s own booklet mode off, or the pages get shuffled a second time.' })}</li>
          <li>{t({ bn: 'প্রিন্টার দুই পাশে ছাপতে না পারলে: বিজোড় পাতাগুলো ছেপে কাগজ আবার ভরে জোড় পাতাগুলো ছাপুন। কাগজ কোন দিকে ভরতে হবে বুঝতে এক শিট আগে পরীক্ষা করুন।', en: 'If the printer cannot print both sides, print the odd pages, put the stack back in the tray and print the even pages. Try a single sheet first to see which way the paper goes back in.' })}</li>
          <li>{t({ bn: 'লেখা ভেক্টর হিসেবে বসে — ঝকঝকে থাকে আর সিলেক্ট করা যায়। তবে লিংক আর ফর্মের ঘর নতুন পাতায় আসে না।', en: 'Pages are placed as vector content, so text stays sharp and selectable. Links and form fields do not carry over, though.' })}</li>
          <li>{t({ bn: 'কাগজের পুরুত্বের জন্য কোনো সমন্বয় করা হয় না — পাতলা বুকলেটে সমস্যা হয় না। মোটা বুকলেটে ভেতরের পাতা কিনারা থেকে একটু বেরিয়ে আসতে পারে — প্রয়োজনে কিনারা কেটে সমান করুন।', en: 'No adjustment is made for paper thickness — thin booklets are unaffected. In a thick booklet the inner sheets push out slightly at the edge once folded; trim the edge if it matters.' })}</li>
        </ul>
      </div>
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'সাধারণ প্রশ্ন', en: 'Frequently asked questions' })}</h3>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'বুকলেট কীভাবে ছাপব?', en: 'How do I print the booklet?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'ফাইলটি দুই পাশে ছাপুন, ছোট দিক (short edge) ধরে উল্টিয়ে, আসল আকারে। তারপর শিটগুলো ক্রমে রেখে মাঝখানে ভাঁজ করুন আর ভাঁজের উপর স্ট্যাপল করুন।', en: 'Print the file double-sided with “flip on short edge”, at actual size. Then keep the sheets in order, fold the stack in half and staple along the fold.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'পেছনের পাতা উল্টো আসছে কেন?', en: 'Why are the back pages upside down?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'প্রিন্টার কাগজ লম্বা দিক ধরে উল্টিয়েছে। আবার ছাপুন — এবার ছোট দিক (short edge) ধরে উল্টানো বাছুন; প্রিন্টারের ডায়ালগে এটি “Short-Edge binding” বা “Flip up” নামেও থাকতে পারে।', en: 'The printer flipped on the long edge. Print again choosing “flip on short edge” — the setting is in the printer dialog, often under Two-sided or Layout, and printers do not all name the two settings the same way.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'প্রিন্টার দুই পাশে ছাপতে পারে না — কী করব?', en: 'My printer cannot print both sides — what do I do?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'বিজোড় পাতাগুলো ছেপে নিন, কাগজের গোছা আবার ট্রেতে ভরে জোড় পাতাগুলো ছাপুন। কাগজ কোন দিকে ভরতে হবে তা প্রিন্টারভেদে আলাদা — এক শিট দিয়ে আগে পরীক্ষা করুন।', en: 'Print the odd pages, put the stack back in the tray and print the even pages. Printers differ in which way the paper has to go back in, so try a single sheet first.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'পাতার সংখ্যা ৪ দিয়ে ভাগ যায় না — সমস্যা হবে?', en: 'My page count is not a multiple of 4 — is that a problem?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'না। শেষে খালি পাতা যোগ হয়ে সংখ্যাটি চারের গুণিতক হয়ে যায় — যেমন ১০ পাতার ফাইলে ২টি খালি পাতা যোগ হয়। মাঝখানে ইচ্ছে করে খালি পাতা রাখতে চাইলে আগে PDF Blank Page Inserter ব্যবহার করুন।', en: 'No. Blank pages are added at the end to reach a multiple of 4 — a 10-page file gets 2 blank pages. To put a deliberate blank elsewhere first, use PDF Blank Page Inserter.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'কত পাতা পর্যন্ত বুকলেট ভালো হয়?', en: 'How long can a booklet be?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: '৪০–৬০ পাতা পর্যন্ত ভালো হয়। এর বেশি হলে দুই ভাগে বুকলেট বানান — মোটা বুকলেট ভাঁজ করা কঠিন হয় আর ভেতরের পাতা কিনারা থেকে বেরিয়ে আসে।', en: 'It works well to about 40–60 pages. For longer documents, split them and make two booklets — a thick booklet is hard to fold and its inner pages push out at the edge.' })}</p>
        </details>
      </div>
      <p style={noteStyle}>{t({ bn: 'আসল ফাইল অপরিবর্তিত থাকে।', en: 'Your original file stays unchanged.' })}</p>
    </section>
  );
}
