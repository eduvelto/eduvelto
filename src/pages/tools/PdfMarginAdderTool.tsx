// Eduvelto — Add Margins to PDF tool UI (6 Dec 2026, PDF batch slice 2a).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: addPdfMargins() in src/lib/tools/pdfPrintLayout.ts (pdf-lib,
// dynamic import). Pages GROW to make room — nothing is shrunk or
// cut, text keeps its exact size and stays selectable. Layout: drop
// zone left, options panel right on desktop, stacked on mobile
// (printToolLayout.tsx, Eduvelto brand only — gold Run button, no
// orange).
import { useEffect, useState, type CSSProperties } from 'react';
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
  printOptionPairStyle,
  printOptionPairCellStyle,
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
import { addPdfMargins } from '../../lib/tools/pdfPrintLayout';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import { downloadBlob, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';
import { PdfOutputNameField } from './pdfSingleFileShared';
import { sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { localizePdfError } from '../../lib/tools/pdfErrorText';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';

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

export function PdfMarginAdderTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [fileKey, setFileKey] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [topMm, setTopMm] = useState('10');
  const [rightMm, setRightMm] = useState('10');
  const [bottomMm, setBottomMm] = useState('10');
  const [leftMm, setLeftMm] = useState('20');
  const [outputName, setOutputName] = useState('');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  function optionChanged(): void {
    setDone(null);
    setResultBlob(null);
  }
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const picked = e.clipboardData?.files?.[0];
      if (picked) { e.preventDefault(); void handleFile(picked); }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [mirror, setMirror] = useState(false);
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
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
      setOutputName(pdfOutputName(selected.name, 'margins'));
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  async function makeSample(): Promise<void> {
    setError(null);
    setDone(null);
    setResultBlob(null);
    try {
      const sample = await makeSamplePdf(4);
      setFile(sample);
      setOutputName(pdfOutputName(sample.name, 'margins'));
      setPageCount(4);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার মার্জিন যোগ করুন।', en: 'Sample PDF created — now add the margins.' }));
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
    setBusy(true);
    try {
      setProgress({ done: 0, total: pageCount });
      const r = await addPdfMargins(file, {
        topMm: parseLocalizedNumber(topMm) ?? Number.NaN,
        rightMm: parseLocalizedNumber(rightMm) ?? Number.NaN,
        bottomMm: parseLocalizedNumber(bottomMm) ?? Number.NaN,
        leftMm: parseLocalizedNumber(leftMm) ?? Number.NaN,
        mirror,
      }, (done, total) => setProgress({ done, total }));
      setResultBlob(r.blob);
      setDone(
        t({
          bn: `${toBanglaDigits(r.pageCount)}টি পাতায় মার্জিন যোগ হয়েছে — ${r.mixedPageSizes ? 'প্রথম পাতার ' : ''}নতুন আকার ${toBanglaDigits(Math.round(r.newWidthMm))} × ${toBanglaDigits(Math.round(r.newHeightMm))} মিমি${r.mixedPageSizes ? ' (পাতাগুলোর আকার ভিন্ন, তাই বাকি পাতার আকারও ভিন্ন হবে)' : ''}। লেখার আকার একই আছে। নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: `Margins added to ${r.pageCount} page(s) — ${r.mixedPageSizes ? 'first page ' : ''}new size ${Math.round(r.newWidthMm)} × ${Math.round(r.newHeightMm)} mm${r.mixedPageSizes ? ' (pages differ in size, so other pages end at different sizes)' : ''}. Text size is unchanged. Download it free below.`,
        }),
      );
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="পাতায় মার্জিন যোগ করুন" titleEn="Add Margins to PDF" descBn="প্রতিটি পাতার চারপাশে সাদা জায়গা বাড়ান — বাঁধাই বা হোল-পাঞ্চের জন্য। পাতা বড় হবে, লেখা একটুও ছোট হবে না, আর সিলেক্ট করা যাবে।" descEn="Add white space around every page, with a wider edge for binding or hole-punching. Pages grow to make room — nothing is shrunk or cut, text keeps its exact size and stays selectable." />
      <div style={printLayoutStyle}>
        <div style={printDropCellStyle}>
          <div
            style={dragOver ? printDropZoneActiveStyle : printDropZoneStyle}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); void handleFile(e.dataTransfer.files?.[0] ?? null); }}
          >
            <label style={labelStyle} htmlFor="pdf-margin-file">{t({ bn: 'PDF ফাইল (সর্বোচ্চ ৫০ MB)', en: 'PDF file (at most 50 MB)' })}</label>
            <input key={fileKey} id="pdf-margin-file" style={shortInputStyle} type="file" accept="application/pdf,.pdf" onChange={(e) => void handleFile(e.target.files?.[0] ?? null)} />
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
            <div style={printOptionPairStyle}>
              <div style={printOptionPairCellStyle}>
                <label style={labelStyle} htmlFor="pdf-margin-top">{t({ bn: 'উপরে (মিমি)', en: 'Top (mm)' })}</label>
                <input id="pdf-margin-top" style={shortInputStyle} type="text" inputMode="decimal" value={topMm} onChange={(e) => { setTopMm(e.target.value); optionChanged(); }} />
              </div>
              <div style={printOptionPairCellStyle}>
                <label style={labelStyle} htmlFor="pdf-margin-bottom">{t({ bn: 'নিচে (মিমি)', en: 'Bottom (mm)' })}</label>
                <input id="pdf-margin-bottom" style={shortInputStyle} type="text" inputMode="decimal" value={bottomMm} onChange={(e) => { setBottomMm(e.target.value); optionChanged(); }} />
              </div>
            </div>
          </div>
          <div style={printOptionRowStyle}>
            <div style={printOptionPairStyle}>
              <div style={printOptionPairCellStyle}>
                <label style={labelStyle} htmlFor="pdf-margin-left">{t({ bn: 'বামে (মিমি)', en: 'Left (mm)' })}</label>
                <input id="pdf-margin-left" style={shortInputStyle} type="text" inputMode="decimal" value={leftMm} onChange={(e) => { setLeftMm(e.target.value); optionChanged(); }} />
              </div>
              <div style={printOptionPairCellStyle}>
                <label style={labelStyle} htmlFor="pdf-margin-right">{t({ bn: 'ডানে (মিমি)', en: 'Right (mm)' })}</label>
                <input id="pdf-margin-right" style={shortInputStyle} type="text" inputMode="decimal" value={rightMm} onChange={(e) => { setRightMm(e.target.value); optionChanged(); }} />
              </div>
            </div>
            <p style={noteStyle}>{t({ bn: 'বামে ২০ মিমি আগে থেকে দেওয়া — বাঁধাইয়ের দিকটা চওড়া থাকে।', en: 'Left starts at 20 mm — the binding side is wider by default.' })}</p>
          </div>
          <label style={printCheckRowStyle}>
            <input type="checkbox" checked={mirror} onChange={(e) => { setMirror(e.target.checked); optionChanged(); }} />
            {t({ bn: 'জোড় পাতায় উল্টিয়ে দিন (দুই পাশে ছাপার বইয়ের জন্য — চওড়া মার্জিন সবসময় বাঁধাইয়ের দিকে থাকবে)', en: 'Mirror on even pages (for double-sided documents — the wide margin stays on the spine side)' })}
          </label>
          <PdfOutputNameField id="pdf-margin-output" value={outputName} onChange={setOutputName} />
          {progress ? <p style={noteStyle} role="status">{t({ bn: `মার্জিন যোগ করা হচ্ছে… ${toBanglaDigits(progress.done)}/${toBanglaDigits(progress.total)} পাতা`, en: `Adding margins… page ${progress.done} of ${progress.total}` })}</p> : null}
          <div>
            <button type="button" style={buttonStyle} onClick={removeFile} disabled={!file}>
              {t({ bn: 'ফাইল সরান', en: 'Remove files' })}
            </button>
          </div>
          <button type="button" style={!file || busy ? goldRunButtonDisabledStyle : goldRunButtonStyle} onClick={() => void handleRun()} disabled={!file || busy}>
            {busy ? t({ bn: 'মার্জিন যোগ করা হচ্ছে…', en: 'Adding the margins…' }) : t({ bn: 'মার্জিন যোগ করুন', en: 'Add the margins' })}
          </button>
          <p style={printRunNoteStyle}>{t({ bn: 'পাতা এখন A4-এর চেয়ে বড় হতে পারে — A4-এ ফেরাতে PDF Page Resizer ব্যবহার করুন, মার্জিন ঠিক থাকবে।', en: 'Pages may now be larger than A4 — use PDF Page Resizer to scale back to A4 with the margins kept.' })}</p>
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
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'margins')), resultBlob)} />
        </div>
      ) : null}
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to use it' })}</h3>
        <ol style={printStepsStyle}>
          <li>{t({ bn: 'PDF ফাইলটি খুলুন।', en: 'Open a PDF.' })}</li>
          <li>{t({ bn: 'চার দিকের মার্জিন মিমি-তে লিখুন — বামে আগে থেকে ২০ মিমি দেওয়া থাকে।', en: 'Type the margins in mm for all four sides — left starts at 20 mm.' })}</li>
          <li>{t({ bn: 'দুই পাশে ছাপার বই হলে “জোড় পাতায় উল্টিয়ে দিন” টিক দিন — চওড়া মার্জিন সবসময় বাঁধাইয়ের দিকে থাকবে।', en: 'For a double-sided book, tick “Mirror on even pages” so the wide margin always stays on the spine side.' })}</li>
          <li>{t({ bn: 'মার্জিন যোগ করে ডাউনলোড করুন।', en: 'Add the margins and download the file.' })}</li>
        </ol>
      </div>
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={printAboutTextStyle}>{t({ bn: 'পাতার চারপাশে সাদা জায়গা যোগ করলে লেখা কিনারা থেকে সরে আসে — ছাপতে, বাঁধতে আর পাশে নোট লিখতে সুবিধা হয়। এই টুল পাতা বড় করে জায়গা বানায়: লেখা ১০০% থাকে, একটুও ছোট হয় না।', en: 'Adding white space around every page moves the text away from the edges — easier to print, bind and write notes beside. This tool grows the page to make the room: the content stays at 100% and is never shrunk.' })}</p>
        <ul style={printAboutListStyle}>
          <li>{t({ bn: 'বাঁধাই: বাঁধাইয়ের দিকে চওড়া জায়গা রাখলে লেখা সেলাই বা আঠায় ঢাকা পড়ে না। বামে ২০ মিমি আগে থেকে দেওয়া — বাঁধাইয়ের দিকটা চওড়া থাকে।', en: 'Binding: a wider inside margin keeps text clear of staples or glue. Left starts at 20 mm, so the binding side is wider by default.' })}</li>
          <li>{t({ bn: 'হোল-পাঞ্চ: রিং বাইন্ডারের ছিদ্র লেখা ছোঁবে না — বাঁধাইয়ের দিকে ২৫ মিমি রাখুন।', en: 'Hole-punching: the holes of a ring binder miss the text — leave about 25 mm on the binding side.' })}</li>
          <li>{t({ bn: 'নোটের জায়গা: এক দিকে বড় মার্জিন দিন — যেমন ডানে ৬০ মিমি — আর বাকি দিক ০ রাখুন; হাতে নোট লেখার চওড়া জায়গা হবে।', en: 'Notes: give one side a large margin — for example 60 mm on the right — and leave the other sides at 0, for a wide column to write in by hand.' })}</li>
          <li>{t({ bn: 'মিরর: দুই পাশে ছাপা বইয়ে বাঁধাইয়ের দিক বদলায় — সামনের (বিজোড়) পাতায় বামে, পেছনের (জোড়) পাতায় ডানে। মিরর টিক দিলে জোড় পাতায় বাম-ডান বদলে যায়, তাই চওড়া মার্জিন সবসময় বাঁধাইয়ের দিকে থাকে।', en: 'Mirror: in a double-sided book the bound edge switches sides — on the left of the front (odd) pages and on the right of the back (even) pages. With mirroring on, the left and right margins swap on every even page, so the wide margin always lands on the spine side.' })}</li>
          <li>{t({ bn: 'পাতা বড় হয়: A4 পাতায় ২০ মিমি বামে আর ১০ মিমি ডানে যোগ করলে চওড়া হয় ২৪০ মিমি — A4-এ ফেরাতে PDF Page Resizer দিয়ে মানানসই করে নিন, মার্জিন ঠিক থাকবে।', en: 'Pages grow: an A4 page with 20 mm on the left and 10 mm on the right becomes 240 mm wide. Use PDF Page Resizer to scale back to A4 with the margins kept.' })}</li>
          <li>{t({ bn: 'লেখা ভেক্টর হিসেবে থাকে — সিলেক্ট, খোঁজা আর কপি করা যায়। তবে লিংক আর ফর্মের ঘর নতুন পাতায় আসে না। ঘোরানো বা চওড়া পাতাতেও মার্জিন দেখা যায় সেভাবেই বসে।', en: 'Pages are placed as vector copies, so text stays selectable, searchable and sharp. Links and form fields do not carry over. Rotated and landscape pages get their margins as displayed.' })}</li>
          <li>{t({ bn: 'মার্জিন কমানো যায় না — কমাতে চাইলে PDF Cropper ব্যবহার করুন।', en: 'Margins cannot be removed here — use PDF Cropper to trim them.' })}</li>
        </ul>
      </div>
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'সাধারণ প্রশ্ন', en: 'Frequently asked questions' })}</h3>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'পাশে নোট লেখার জায়গা চাই — কী করব?', en: 'How do I leave room for notes beside the text?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'যে দিকে নোট লিখবেন সেখানে বড় মার্জিন দিন — যেমন ডানে ৬০ মিমি — আর বাকি দিক ০ রাখুন। লেখার আকার একই থাকে, পাতা শুধু চওড়া হয়।', en: 'Give a large margin on the side where you want the note space — for example 60 mm on the right — and leave the other sides at 0. The page content keeps its size; only the page grows.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'লেখা কি সিলেক্ট করা যাবে?', en: 'Will my PDF text still be selectable?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'হ্যাঁ। পাতাগুলো ভেক্টর হিসেবে বসে, ছবি হয়ে যায় না — তাই লেখা সিলেক্ট, খোঁজা আর কপি করা যায়।', en: 'Yes. The pages are copied as vector content rather than turned into pictures, so text can still be selected, searched and copied.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'মিরর মার্জিন মানে কী?', en: 'What does mirroring the margins mean?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'জোড় পাতায় বাম আর ডান মার্জিন বদলে যায়। দুই পাশে ছাপলে চওড়া মার্জিন তখন সবসময় বাঁধাইয়ের দিকে থাকে — সামনের পাতায় বামে, পেছনের পাতায় ডানে।', en: 'On even pages the left and right margins are swapped. With double-sided printing the wide margin then always lands on the binding side — on the left of odd pages and on the right of even pages.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'পাতা কি A4-ই থাকবে?', en: 'Will the pages stay A4?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'না — পাতা বড় হয়, কারণ জায়গাটা পাতা বাড়িয়ে বানানো হয়। A4-এ ফেরাতে PDF Page Resizer ব্যবহার করুন — “মানানসই” মোডে মার্জিন ঠিক থাকবে।', en: 'No — the page grows, because the room is made by enlarging the page. Use PDF Page Resizer to scale back to A4; in “Scale to fit” mode the margins are kept.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'একদিকে ০ রাখা যায়?', en: 'Can I leave one side at 0?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'হ্যাঁ — যে দিকে জায়গা লাগবে না সেখানে ০ দিন। তবে অন্তত এক দিকে কিছু মার্জিন দিতে হবে; চার দিকেই ০ দিলে কিছুই বদলাবে না।', en: 'Yes — use 0 for a side that needs no room. At least one side must have a margin, though; with 0 on all four sides nothing changes.' })}</p>
        </details>
      </div>
      <p style={noteStyle}>{t({ bn: 'আসল ফাইল অপরিবর্তিত থাকে।', en: 'Your original file stays unchanged.' })}</p>
    </section>
  );
}
