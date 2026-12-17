// Eduvelto — Pages per Sheet (N-Up) tool UI (6 Dec 2026, PDF batch slice 2a).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: nUpPdf() in src/lib/tools/pdfPrintLayout.ts (pdf-lib,
// dynamic import). Pages are scaled VECTOR copies — text stays crisp
// and selectable. Layout: drop zone left, options panel right on
// desktop, stacked on mobile (printToolLayout.tsx, Eduvelto brand
// only — gold Run button, no orange).
// Depth9 (17 Dec 2026): paste-to-load, editable output name,
// before/after sizes, bn/en errors, Bangla-digit margin/gap fields,
// stale-result clear on any option change.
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
import { nUpPdf, STANDARD_SIZE_LABELS, type NUpCount, type NUpDirection, type StandardSizeKey } from '../../lib/tools/pdfPrintLayout';
import { getPdfPageCount, sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { PdfOutputNameField } from './pdfSingleFileShared';
import { localizePdfError, looksLikePdf } from '../../lib/tools/pdfErrorText';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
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

const SHEET_KEYS: StandardSizeKey[] = ['a4', 'a3', 'a5', 'letter', 'legal', 'tabloid'];

export function PdfNUpTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [fileKey, setFileKey] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [per, setPer] = useState<NUpCount>(4);
  const [sheet, setSheet] = useState<StandardSizeKey>('a4');
  const [direction, setDirection] = useState<NUpDirection>('best');
  const [marginText, setMarginText] = useState('8');
  const [gapText, setGapText] = useState('4');
  const [outputName, setOutputName] = useState('');
  const [border, setBorder] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  function clearResult(): void {
    setDone(null);
    setResultBlob(null);
  }

  const handleFileRef = useRef<(selected: File | null) => Promise<void>>(async () => {});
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

  async function handleFile(selected: File | null): Promise<void> {
    if (!selected) return;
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
      setOutputName(pdfOutputName(selected.name, 'n-up'));
    } catch (e) {
      setFile(null);
      setPageCount(0);
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }
  handleFileRef.current = handleFile;

  async function makeSample(): Promise<void> {
    setError(null);
    clearResult();
    try {
      const sample = await makeSamplePdf(10);
      setFile(sample);
      setPageCount(10);
      setOutputName(pdfOutputName(sample.name, 'n-up'));
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার শিট বানান।', en: 'Sample PDF created — now make the sheets.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFile(): void {
    setFile(null);
    setPageCount(0);
    setOutputName('');
    clearResult();
    setError(null);
    setFileKey((k) => k + 1);
  }

  async function handleRun(): Promise<void> {
    if (!file) return;
    setError(null);
    clearResult();
    const marginMm = parseLocalizedNumber(marginText);
    const gapMm = parseLocalizedNumber(gapText);
    if (marginMm === null || gapMm === null || marginMm < 0 || marginMm > 50 || gapMm < 0 || gapMm > 50) {
      setError(t({ bn: 'ফাঁকের মাপ ০ থেকে ৫০ মিমি-এর মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Write the margin and gap between 0 and 50 mm (Bangla digits work too).' }));
      return;
    }
    setBusy(true);
    try {
      const r = await nUpPdf(file, { per, sheet, direction, marginMm, gapMm, border });
      setResultBlob(r.blob);
      setDone(
        t({
          bn: `${r.sheets}টি শিট তৈরি হয়েছে — ${r.sourcePages} পাতা থেকে।${r.emptySlots > 0 ? ` শেষ শিটে ${r.emptySlots}টি ঘর খালি রইল।` : ''} আকার: ${formatFileSize(file.size)} থেকে ${formatFileSize(r.blob.size)}। নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: `${r.sheets} sheet(s) made from ${r.sourcePages} page(s).${r.emptySlots > 0 ? ` ${r.emptySlots} slot(s) left empty on the last sheet.` : ''} Size: ${formatFileSize(file.size)} to ${formatFileSize(r.blob.size)}. Download it free below.`,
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
      <ToolHero titleBn="এক শিটে অনেক পাতা" titleEn="Pages per Sheet (N-Up)" descBn="২, ৪, ৬, ৮, ৯ বা ১৬টি পাতা এক শিটে সাজান — কাগজ ও কালি বাঁচবে। পাতাগুলো ভেক্টর কপি হিসেবে বসে, তাই লেখা ঝকঝকে থাকে ও সিলেক্ট করা যায়।" descEn="Print 2, 4, 6, 8, 9 or 16 PDF pages on one sheet to save paper and toner. Pages are placed as scaled vector copies, so text stays crisp and selectable." />
      <div style={printLayoutStyle}>
        <div style={printDropCellStyle}>
          <div
            style={dragOver ? printDropZoneActiveStyle : printDropZoneStyle}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); void handleFile(e.dataTransfer.files?.[0] ?? null); }}
          >
            <label style={labelStyle} htmlFor="pdf-nup-file">{t({ bn: 'PDF ফাইল (সর্বোচ্চ ৫০ MB)', en: 'PDF file (at most 50 MB)' })}</label>
            <input key={fileKey} id="pdf-nup-file" style={shortInputStyle} type="file" accept="application/pdf,.pdf" onChange={(e) => { const picked = e.target.files?.[0] ?? null; e.target.value = ''; void handleFile(picked); }} />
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
            <label style={labelStyle} htmlFor="pdf-nup-per">{t({ bn: 'প্রতি শিটে পাতা', en: 'Pages per sheet' })}</label>
            <select id="pdf-nup-per" style={shortInputStyle} value={per} onChange={(e) => { setPer(Number(e.target.value) as NUpCount); clearResult(); }}>
              {[2, 4, 6, 8, 9, 16].map((n) => (
                <option key={n} value={n}>{t({ bn: `${n}টি পাতা`, en: `${n} pages` })}</option>
              ))}
            </select>
          </div>
          <div style={printOptionRowStyle}>
            <label style={labelStyle} htmlFor="pdf-nup-sheet">{t({ bn: 'শিটের আকার', en: 'Sheet size' })}</label>
            <select id="pdf-nup-sheet" style={shortInputStyle} value={sheet} onChange={(e) => { setSheet(e.target.value as StandardSizeKey); clearResult(); }}>
              {SHEET_KEYS.map((k) => (
                <option key={k} value={k}>{STANDARD_SIZE_LABELS[k]}</option>
              ))}
            </select>
          </div>
          <div style={printOptionRowStyle}>
            <label style={labelStyle} htmlFor="pdf-nup-direction">{t({ bn: 'শিটের দিক', en: 'Sheet direction' })}</label>
            <select id="pdf-nup-direction" style={shortInputStyle} value={direction} onChange={(e) => { setDirection(e.target.value as NUpDirection); clearResult(); }}>
              <option value="best">{t({ bn: 'সেরা মাপ (নিজে থেকে)', en: 'Best fit (automatic)' })}</option>
              <option value="portrait">{t({ bn: 'লম্বা (Portrait)', en: 'Portrait' })}</option>
              <option value="landscape">{t({ bn: 'চওড়া (Landscape)', en: 'Landscape' })}</option>
            </select>
          </div>
          <div style={printOptionRowStyle}>
            <label style={labelStyle} htmlFor="pdf-nup-margin">{t({ bn: 'চারপাশের ফাঁকা জায়গা (মিমি)', en: 'Margin around the sheet (mm)' })}</label>
            <input id="pdf-nup-margin" style={shortInputStyle} type="text" inputMode="decimal" value={marginText} onChange={(e) => { setMarginText(e.target.value); clearResult(); }} />
          </div>
          <div style={printOptionRowStyle}>
            <label style={labelStyle} htmlFor="pdf-nup-gap">{t({ bn: 'পাতার মাঝের ফাঁক (মিমি)', en: 'Gap between pages (mm)' })}</label>
            <input id="pdf-nup-gap" style={shortInputStyle} type="text" inputMode="decimal" value={gapText} onChange={(e) => { setGapText(e.target.value); clearResult(); }} />
          </div>
          <label style={printCheckRowStyle}>
            <input type="checkbox" checked={border} onChange={(e) => { setBorder(e.target.checked); clearResult(); }} />
            {t({ bn: 'প্রতিটি পাতার চারপাশে হালকা বর্ডার দিন (কাটার সময় সুবিধা হবে)', en: 'Draw a thin border around each page (helps when cutting apart)' })}
          </label>
          <div>
            <button type="button" style={buttonStyle} onClick={removeFile} disabled={!file}>
              {t({ bn: 'ফাইল সরান', en: 'Remove files' })}
            </button>
          </div>
          <button type="button" style={!file || busy ? goldRunButtonDisabledStyle : goldRunButtonStyle} onClick={() => void handleRun()} disabled={!file || busy}>
            {busy ? t({ bn: 'বানানো হচ্ছে…', en: 'Making the sheets…' }) : t({ bn: 'শিট বানান', en: 'Make the sheets' })}
          </button>
          <p style={printRunNoteStyle}>{t({ bn: 'আসল আকারে ছাপুন — “Fit to page” নয়।', en: 'Print at actual size — not “Fit to page”.' })}</p>
        </div>
      </div>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {done ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: 0, fontSize: 16 }}><strong>{done}</strong></p>
        </div>
      ) : null}
      {file ? <PdfOutputNameField id="pdf-nup-name" value={outputName} onChange={setOutputName} /> : null}
      {done && resultBlob && file ? (
        <div style={{ marginTop: 12 }}>
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'n-up')), resultBlob)} />
        </div>
      ) : null}
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to use it' })}</h3>
        <ol style={printStepsStyle}>
          <li>{t({ bn: 'PDF ফাইলটি খুলুন।', en: 'Open a PDF.' })}</li>
          <li>{t({ bn: 'প্রতি শিটে কত পাতা বসবে, শিটের আকার ও দিক বাছুন।', en: 'Choose pages per sheet, the sheet size and the direction.' })}</li>
          <li>{t({ bn: 'শিট বানিয়ে ডাউনলোড করুন, তারপর আসল আকারে ছাপুন।', en: 'Create the sheets, download the new PDF, then print at actual size.' })}</li>
        </ol>
      </div>
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={printAboutTextStyle}>{t({ bn: 'এক শিটে অনেক পাতা বসানো কাগজ বাঁচানোর সবচেয়ে সহজ উপায় — হ্যান্ডআউট, রিভিশন প্যাক আর স্লাইডের জন্য। পাতা যত বেশি বসবে, লেখা তত ছোট হবে — তাই কী পড়া হবে ভেবে সংখ্যা বাছুন।', en: 'Putting several pages on one sheet is the quickest way to cut a print job down — for handouts, revision packs and slides. More pages per sheet means smaller text, so choose the number by how the pages will be read.' })}</p>
        <ul style={printAboutListStyle}>
          <li>{t({ bn: '২ পাতা — পড়ার মতো আরামদায়ক থাকে; রিপোর্ট আর লেখার পাতা ভালো পড়া যায়।', en: '2 pages — stays comfortable to read; reports and text pages read well.' })}</li>
          <li>{t({ bn: '৪ পাতা — ক্লাসিক হ্যান্ডআউট; স্লাইড ভালো দেখায়, ঘন লেখার পাতা ছোট হলেও কাজ চলে।', en: '4 pages — the classic handout; slides read well, dense text pages become small but usable.' })}</li>
          <li>{t({ bn: '৬ পাতা — বড় শিরোনাম আর ছোট পয়েন্টের স্লাইড রিভিশনের জন্য ভালো।', en: '6 pages — suits slide decks for revision, with large headings and short bullet points.' })}</li>
          <li>{t({ bn: '৮, ৯ বা ১৬ পাতা — শুধু দেখে নেওয়ার জন্য: পুরো ডেকের ধারা ঠিক আছে কি না, কোনো পাতা বাদ পড়েছে কি না। ছোট লেখা এতে পড়া কঠিন — আগে এক শিট ছেপে দেখে নিন।', en: '8, 9 or 16 pages — for overviews only: checking the flow of a deck or that no page is missing. Small print becomes hard to read, so print a test sheet first.' })}</li>
          <li>{t({ bn: 'দিক: “সেরা মাপ” নিজে থেকে বাছে — ২, ৬ বা ৮ পাতা চওড়া শিটে আর ৪, ৯ বা ১৬ পাতা লম্বা শিটে বড় দেখায়।', en: 'Direction: “Best fit” chooses by itself — 2, 6 or 8 pages come out larger on a landscape sheet, 4, 9 or 16 on a portrait sheet.' })}</li>
          <li>{t({ bn: 'ফাঁকা জায়গা আর বর্ডার: শিটের কিনারা থেকে দূরে রাখে — অনেক প্রিন্টার কিনারা ছাপতে পারে না। পাতার মাঝের ফাঁক পাশাপাশি পাতা আলাদা করে; সাদা পাতা পাশাপাশি বসলে হালকা বর্ডার দিলে আলাদা বোঝা যায়।', en: 'Margin and gap: the margin keeps pages away from the paper edge, where many printers cannot print. The gap separates neighbouring pages; turn on the thin border when white pages would otherwise run into each other.' })}</li>
          <li>{t({ bn: 'পাতা ভেক্টর হিসেবে বসে — লেখা ঝকঝকে থাকে, সিলেক্ট করা যায়, খোঁজা যায়। তবে লিংক, বুকমার্ক আর ফর্মের ঘর নতুন শিটে আসে না — স্ক্রিনে পড়ার জন্য আসল ফাইলটি রেখে দিন। ঘোরানো পাতা পাঠকে যেমন দেখায়, সেভাবেই বসে।', en: 'Pages are placed as vector content — text stays crisp, selectable and searchable. Links, bookmarks and form fields are not carried onto the new sheets, so keep the original file for reading on screen. Rotated pages appear the way a reader shows them.' })}</li>
          <li>{t({ bn: 'প্রিন্টারের “প্রতি শিটে পাতা” সেটিং শুধু একবারের ছাপায় কাজ করে। এখান থেকে বানানো PDF শেয়ার করলে, অন্য যন্ত্রে ছাপলেও বা প্রিন্ট শপে দিলেও লেআউট একই থাকে — আর আগে দেখে নেওয়া যায়।', en: 'A printer’s “pages per sheet” setting only affects that one print job. A saved N-up PDF keeps the same layout when shared, printed on another device or sent to a print shop — and you can check it first.' })}</li>
        </ul>
      </div>
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'সাধারণ প্রশ্ন', en: 'Frequently asked questions' })}</h3>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'কত পাতা বসালে লেখা পড়া যায়?', en: 'How many pages per sheet stay readable?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'সাধারণ স্লাইডের লেখায় ৪ পাতা A4 বা Letter শিটে আরামে পড়া যায়, ৬ পাতা রিভিশনের জন্য চলে। ৯ বা ১৬ পাতায় লেখা চার ভাগের এক ভাগের মতো ছোট হয়ে যায় — দেখে নেওয়া বা প্রুফ দেখার কাজে লাগে, লেখা পড়ার কাজে নয়।', en: 'For slides with normal presentation text, 4 per A4 or Letter sheet stays comfortable and 6 is fine for revision. At 9 or 16 the pages shrink to about a quarter of their size or less, which suits a visual overview or a proof check but not reading body text.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'পাতা কোন ক্রমে বসে?', en: 'In what order are the pages arranged?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'বাম থেকে ডানে, উপর থেকে নিচে — যেভাবে লেখা পড়া হয়। ৪ পাতার শিটে উপরের সারিতে ১ আর ২, নিচের সারিতে ৩ আর ৪ বসে।', en: 'Left to right, top to bottom — the way most languages are read. On a 4-up sheet, pages 1 and 2 sit on the top row and 3 and 4 below.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'লেখা কি সিলেক্ট করা যায়?', en: 'Is the text still selectable?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'হ্যাঁ। প্রতিটি পাতা ভেক্টর হিসেবে বসে, ছবি হয়ে যায় না — তাই লেখা সিলেক্ট, খোঁজা আর কপি করা যায়, আর যেকোনো আকারে ঝকঝকে ছাপে।', en: 'Yes. Each page is placed as vector content rather than a picture, so you can still select, search and copy its text, and it prints sharply at any size.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'শেষ শিট পুরো না হলে কী হয়?', en: 'What happens when the last sheet is not full?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'বাকি ঘরগুলো সাদা থাকে — যেমন ১০ পাতা ৪ করে বসালে ৩টি শিট হয়, শেষ শিটে ২টি ঘর খালি থাকে।', en: 'The remaining slots stay white — for example, 10 pages at 4-up make 3 sheets, with 2 slots left empty on the last sheet.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'দুই পাশে ছাপা যায়?', en: 'Can I print double-sided?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'হ্যাঁ — ছাপার সময় প্রিন্টারের সেটিংস থেকে দুই পাশে ছাপা বাছুন। ভাঁজ করা বুকলেট চাইলে এই টুল নয়, PDF Booklet Maker ব্যবহার করুন — সেখানে পাতার ক্রমই আলাদা।', en: 'Yes — set your printer to double-sided when printing. For a foldable booklet, use PDF Booklet Maker instead — its page order is different.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'পাসওয়ার্ড দেওয়া PDF কি খুলবে?', en: 'Will a password-protected PDF open?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'না — পাসওয়ার্ড দেওয়া ফাইল আগে আনলক করে নিতে হবে, তারপর এখানে খুলুন।', en: 'No — unlock a password-protected file first, then open it here.' })}</p>
        </details>
      </div>
      <p style={noteStyle}>{t({ bn: 'আসল ফাইল অপরিবর্তিত থাকে।', en: 'Your original file stays unchanged.' })}</p>
    </section>
  );
}
