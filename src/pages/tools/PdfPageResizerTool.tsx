// Eduvelto — Resize PDF Pages tool UI (6 Dec 2026, PDF batch slice 2a).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: resizePdfPages() in src/lib/tools/pdfPrintLayout.ts (pdf-lib,
// dynamic import). Content is a scaled VECTOR copy — text stays sharp
// and selectable. Layout: drop zone left, options panel right on
// desktop, stacked on mobile (printToolLayout.tsx, Eduvelto brand
// only — gold Run button, no orange).
// Warns BEFORE running when "keep size" would cut a page's edges on
// a smaller target. 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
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
import {
  resizePdfPages,
  resizeTargetSize,
  getPdfPageSizes,
  STANDARD_SIZE_LABELS,
  type ResizeContentMode,
  type ResizeDirection,
  type StandardSizeKey,
} from '../../lib/tools/pdfPrintLayout';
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

const warnStyle: CSSProperties = {
  marginTop: 12,
  padding: '10px 12px',
  borderLeft: '4px solid #d9a441',
  background: '#fdf8ec',
  borderRadius: 8,
  fontSize: 14,
  lineHeight: 1.6,
  color: 'var(--heading)',
};

const SHEET_KEYS: StandardSizeKey[] = ['a4', 'a3', 'a5', 'letter', 'legal', 'tabloid'];

type SizeChoice = StandardSizeKey | 'custom';

export function PdfPageResizerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageSizes, setPageSizes] = useState<Array<{ widthPt: number; heightPt: number }>>([]);
  const [fileKey, setFileKey] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [size, setSize] = useState<SizeChoice>('a4');
  const [customW, setCustomW] = useState(200);
  const [customH, setCustomH] = useState(200);
  const [direction, setDirection] = useState<ResizeDirection>('match');
  const [content, setContent] = useState<ResizeContentMode>('fit');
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
      const sizes = await getPdfPageSizes(selected);
      setFile(selected);
      setPageCount(pages);
      setPageSizes(sizes);
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  async function makeSample(): Promise<void> {
    setError(null);
    try {
      const sample = await makeSamplePdf(3);
      setFile(sample);
      setPageCount(3);
      setPageSizes(await getPdfPageSizes(sample));
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার আকার বদলান।', en: 'Sample PDF created — now resize its pages.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFile(): void {
    setFile(null);
    setPageCount(0);
    setPageSizes([]);
    setDone(null);
    setResultBlob(null);
    setError(null);
    setFileKey((k) => k + 1);
  }

  /** Target size in points, or null while the custom size is invalid. */
  function targetSize(): [number, number] | null {
    try {
      return resizeTargetSize({ size, customWidthMm: customW, customHeightMm: customH });
    } catch {
      return null;
    }
  }

  /** True when "keep size" would cut some page's edges on this target. */
  function smallerTargetWarning(): boolean {
    if (content !== 'keep' || pageSizes.length === 0) return false;
    const target = targetSize();
    if (!target) return false;
    const [tw, th] = target;
    return pageSizes.some(({ widthPt, heightPt }) => {
      let w = tw;
      let h = th;
      if (direction === 'match') {
        const srcLandscape = widthPt > heightPt;
        if (srcLandscape !== tw > th) [w, h] = [th, tw];
      } else if (direction === 'landscape') {
        [w, h] = [Math.max(tw, th), Math.min(tw, th)];
      } else {
        [w, h] = [Math.min(tw, th), Math.max(tw, th)];
      }
      return widthPt > w || heightPt > h;
    });
  }

  async function handleRun(): Promise<void> {
    if (!file) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
    setBusy(true);
    try {
      const r = await resizePdfPages(file, {
        size,
        customWidthMm: customW,
        customHeightMm: customH,
        direction,
        content,
      });
      setResultBlob(r.blob);
      setDone(
        t({
          bn: `${r.pageCount}টি পাতার আকার বদলানো হয়েছে।${r.croppedAny ? ' কিছু পাতার কিনারা কেটে গেছে — “মানানসই” মোডে আবার করুন।' : ''} নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: `${r.pageCount} page(s) resized.${r.croppedAny ? ' Some pages had their edges cut off — run again in “Scale to fit” mode.' : ''} Download it free below.`,
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'আকার বদলানো যায়নি — ফাইলটি সঠিক PDF কি না দেখুন।', en: 'Could not resize — check the file is a valid PDF.' }));
    } finally {
      setBusy(false);
    }
  }

  const showWarning = smallerTargetWarning();

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="পাতার আকার বদলান" titleEn="Resize PDF Pages" descBn="সব পাতা এক আকারে আনুন — A4, Letter, A3, A5 বা নিজের মাপ। লেখা ঝকঝকে থাকে ও সিলেক্ট করা যায় — কিছুই ছবি হয়ে যায় না।" descEn="Change every page to A4, Letter, A3, A5 or a custom size in mm. Content is scaled to fit with proportions kept, and text stays sharp and selectable (vector copies, nothing rasterised)." />
      <div style={printLayoutStyle}>
        <div style={printDropCellStyle}>
          <div
            style={dragOver ? printDropZoneActiveStyle : printDropZoneStyle}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); void handleFile(e.dataTransfer.files?.[0] ?? null); }}
          >
            <label style={labelStyle} htmlFor="pdf-resize-file">{t({ bn: 'PDF ফাইল (সর্বোচ্চ ৫০ MB)', en: 'PDF file (at most 50 MB)' })}</label>
            <input key={fileKey} id="pdf-resize-file" style={shortInputStyle} type="file" accept="application/pdf,.pdf" onChange={(e) => void handleFile(e.target.files?.[0] ?? null)} />
            <p style={noteStyle}>{t({ bn: 'ফাইলটি এখানে টেনে ছাড়ুন, অথবা উপরে বেছে নিন। ফাইল আপনার ব্রাউজারেই থাকে — কোথাও আপলোড হয় না।', en: 'Drag your file here, or choose it above. The file stays in your browser — nothing is uploaded.' })}</p>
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
            <label style={labelStyle} htmlFor="pdf-resize-size">{t({ bn: 'নতুন পাতার আকার', en: 'New page size' })}</label>
            <select id="pdf-resize-size" style={shortInputStyle} value={size} onChange={(e) => setSize(e.target.value as SizeChoice)}>
              {SHEET_KEYS.map((k) => (
                <option key={k} value={k}>{STANDARD_SIZE_LABELS[k]}</option>
              ))}
              <option value="custom">{t({ bn: 'নিজের মাপ (মিমি)', en: 'Custom size (mm)' })}</option>
            </select>
          </div>
          {size === 'custom' ? (
            <div style={printOptionRowStyle}>
              <div style={printOptionPairStyle}>
                <div style={printOptionPairCellStyle}>
                  <label style={labelStyle} htmlFor="pdf-resize-w">{t({ bn: 'প্রস্থ (মিমি)', en: 'Width (mm)' })}</label>
                  <input id="pdf-resize-w" style={shortInputStyle} type="number" min={20} max={5000} step={1} value={customW} onChange={(e) => setCustomW(Number(e.target.value))} />
                </div>
                <div style={printOptionPairCellStyle}>
                  <label style={labelStyle} htmlFor="pdf-resize-h">{t({ bn: 'উচ্চতা (মিমি)', en: 'Height (mm)' })}</label>
                  <input id="pdf-resize-h" style={shortInputStyle} type="number" min={20} max={5000} step={1} value={customH} onChange={(e) => setCustomH(Number(e.target.value))} />
                </div>
              </div>
            </div>
          ) : null}
          <div style={printOptionRowStyle}>
            <label style={labelStyle} htmlFor="pdf-resize-direction">{t({ bn: 'পাতার দিক', en: 'Page direction' })}</label>
            <select id="pdf-resize-direction" style={shortInputStyle} value={direction} onChange={(e) => setDirection(e.target.value as ResizeDirection)}>
              <option value="match">{t({ bn: 'প্রতিটি পাতার মতো (লম্বা লম্বাই থাকবে)', en: 'Match each page (landscape stays landscape)' })}</option>
              <option value="portrait">{t({ bn: 'সবসময় লম্বা (Portrait)', en: 'Always portrait' })}</option>
              <option value="landscape">{t({ bn: 'সবসময় চওড়া (Landscape)', en: 'Always landscape' })}</option>
            </select>
          </div>
          <div style={printOptionRowStyle}>
            <label style={labelStyle} htmlFor="pdf-resize-content">{t({ bn: 'লেখার আকার', en: 'Content size' })}</label>
            <select id="pdf-resize-content" style={shortInputStyle} value={content} onChange={(e) => setContent(e.target.value as ResizeContentMode)}>
              <option value="fit">{t({ bn: 'মানানসই করে ছোট/বড় করুন (অনুপাত ঠিক থাকবে)', en: 'Scale to fit, keep proportions' })}</option>
              <option value="keep">{t({ bn: 'আসল আকারেই রাখুন, মাঝখানে বসান', en: 'Keep its size, centre it' })}</option>
            </select>
          </div>
          {showWarning ? (
            <p style={warnStyle} role="alert">{t({ bn: 'সতর্কতা: নতুন আকার কিছু পাতার চেয়ে ছোট — “আসল আকার” মোডে সেই পাতার কিনারা কেটে যাবে। কাটা এড়াতে “মানানসই” মোড বাছুন।', en: 'Warning: the new size is smaller than some pages — in “Keep its size” mode those pages will have their edges cut off. Choose “Scale to fit” to avoid cutting.' })}</p>
          ) : null}
          <div>
            <button type="button" style={buttonStyle} onClick={removeFile} disabled={!file}>
              {t({ bn: 'ফাইল সরান', en: 'Remove files' })}
            </button>
          </div>
          <button type="button" style={!file || busy ? goldRunButtonDisabledStyle : goldRunButtonStyle} onClick={() => void handleRun()} disabled={!file || busy}>
            {busy ? t({ bn: 'আকার বদলানো হচ্ছে…', en: 'Resizing…' }) : t({ bn: 'আকার বদলান', en: 'Resize the pages' })}
          </button>
          <p style={printRunNoteStyle}>{t({ bn: 'সব পাতার আকার বদলাবে — শুধু কিছু পাতা বদলাতে চাইলে আগে পাতা আলাদা করে নিন।', en: 'Every page will be resized — to resize only some pages, extract them first.' })}</p>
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
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(file.name, 'resized'), resultBlob)} />
        </div>
      ) : null}
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to use it' })}</h3>
        <ol style={printStepsStyle}>
          <li>{t({ bn: 'PDF খুলুন — ফাইলের বর্তমান পাতার আকার দেখা যাবে।', en: 'Open a PDF and see its current page sizes.' })}</li>
          <li>{t({ bn: 'নতুন আকার, দিক আর লেখা কীভাবে বসবে তা বাছুন।', en: 'Choose the new size, orientation and how the content fits.' })}</li>
          <li>{t({ bn: 'আকার বদলে ডাউনলোড করুন — তারপর আসল আকারে (১০০%) ছাপুন, কিছুই কাটা যাবে না।', en: 'Resize and download the PDF — then print at 100% and nothing will be cut off.' })}</li>
        </ol>
      </div>
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={printAboutTextStyle}>{t({ bn: 'পিডিএফ পাতার আকার নির্দিষ্ট থাকে। আকার বদলানো মানে নতুন আকারের পাতা বানিয়ে আসল লেখা তার উপর বসানো — লেখা নতুন করে সাজানো হয় না, লাইনের ভাঙন একই থাকে। তাই চুক্তিপত্র আর ফরমের মতো ফাইলের জন্য নিরাপদ, যেখানে লেআউট বদলানো চলবে না।', en: 'A PDF page has a fixed size. Resizing creates a new page of the chosen size and places the original content on it. Text is not re-flowed: lines keep their breaks, and a page stays a page — which makes resizing safe for contracts and forms, where the layout must not change.' })}</p>
        <ul style={printAboutListStyle}>
          <li>{t({ bn: 'মানানসই করে (Scale to fit): দুই দিকেই একই হারে ছোট বা বড় করে মাঝখানে বসায় — টানা হয় না, কাটা হয় না। কাগজের অনুপাত আলাদা হলে দুই পাশে হালকা সাদা ব্যান্ড থাকে।', en: 'Scale to fit, keep proportions: shrinks or enlarges the content by the same amount in both directions until it fits, and centres it. Nothing is stretched or cut; when the paper shapes differ, a thin white band appears on two sides.' })}</li>
          <li>{t({ bn: 'আসল আকারে (Keep its size): লেখা ১০০% থাকে, শুধু কাগজ বদলায়। নতুন পাতায় না আঁটলে কিনারা কেটে যায় — তাই ছোট আকার বাছার আগে সতর্কবার্তা দেখে নিন।', en: 'Keep its size, centred: leaves the content at 100% and only changes the paper around it. Content larger than the new page is cut off at the edges — so check the warning before choosing a smaller size.' })}</li>
          <li>{t({ bn: 'সাধারণ বদল: Letter → A4-এ লেখা প্রায় ৩% ছোট হয়, উপর-নিচে হালকা ব্যান্ড থাকে; A4 → Letter-এ প্রায় ৬% ছোট হয়, দুই পাশে ব্যান্ড থাকে; A3-এর আঁকা A4 করলে সব প্রায় ৭১% হয় — ছোট লেখা পড়া যায় কি না দেখে নিন।', en: 'Common conversions: Letter to A4 shrinks the content by about 3% with a thin band at the top and bottom; A4 to Letter shrinks it by about 6% with thin bands at the sides; A3 drawings to A4 become about 71% of their size — check that small labels are still legible.' })}</li>
          <li>{t({ bn: 'দিক: “প্রতিটি পাতার মতো” রাখুন বেশিরভাগ ফাইলে — চওড়া হিসাবের পাতা চওড়া A4-ই থাকে, লম্বা পাতায় চাপা পড়ে না। সব পাতা এক দিকে চাইলে (বাঁধাইয়ের জন্য) সবসময় লম্বা বা চওড়া বাছুন।', en: 'Orientation: leave it on “Match each page” for most documents — a landscape spreadsheet page becomes a landscape A4 page instead of being squeezed into portrait. Force all portrait only when the pages will be bound and must all face the same way.' })}</li>
          <li>{t({ bn: 'মিশ্র আকারের ফাইল: সব পাতা এক আকারে আসে — মার্জ করার আগে এতে সুবিধা হয়।', en: 'Scans with uneven sizes: choose A4 or Letter and the whole file becomes uniform, which also helps before merging.' })}</li>
          <li>{t({ bn: 'লেখা ভেক্টর হিসেবে বসে — ঝকঝকে থাকে, সিলেক্ট করা যায়। ঘোরানো পাতা পাঠকে যেমন দেখায়, সেভাবেই বসে। তবে লিংক, বুকমার্ক আর ফর্মের ঘর নতুন পাতায় আসে না — দরকার হলে আসল ফাইলটি রেখে দিন।', en: 'Pages are placed as vector content, so text stays sharp and selectable and the file stays small. Rotated pages are handled as a reader shows them. Clickable links, the bookmark sidebar and fillable fields belong to the old pages and are not carried over; keep the original if you need them.' })}</li>
          <li>{t({ bn: 'চারপাশে সাদা জায়গা চাইলে এই টুলে আলাদা মার্জিন অপশন নেই — মার্জিনের জন্য Add Margins টুল ব্যবহার করুন; আর আগের সাদা জায়গা কাটতে Crop PDF।', en: 'There is no separate margin option in this tool — for white space on chosen sides, use Add Margins; to trim existing white space first, use Crop PDF.' })}</li>
        </ul>
      </div>
      <div style={printInfoSectionStyle}>
        <h3 style={printInfoTitleStyle}>{t({ bn: 'সাধারণ প্রশ্ন', en: 'Frequently asked questions' })}</h3>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'Letter PDF A4 করব কীভাবে?', en: 'How do I convert a Letter PDF to A4?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'ফাইলটি খুলে নতুন আকার A4 বাছুন আর “মানানসই” রাখুন। Letter পাতা A4-এর চেয়ে একটু চওড়া আর ছোট, তাই লেখা প্রায় ৩% ছোট হয়ে উপর-নিচে হালকা সাদা ব্যান্ড নিয়ে বসে।', en: 'Open it, choose A4 as the new page size and keep “Scale to fit, keep proportions”. Letter pages are slightly wider and shorter than A4, so the content is reduced by about 3% and a thin white band appears at the top and bottom.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'আকার বদলের পর সাদা ব্যান্ড কেন থাকে?', en: 'Why are there white bands after resizing?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'আগের আর নতুন কাগজের অনুপাত আলাদা। টানা বা কাটা ছাড়া মানাতে গেলে দুই পাশে একটু ফাঁকা থাকে — এটাই ঠিক আচরণ; ভরাট করতে গেলে লেখা টানতে বা কাটতে হতো।', en: 'The old and new paper have different proportions. Fitting without distortion leaves spare space on two sides. To fill the page instead, the content would have to be stretched or cropped, which changes the document.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'মিশ্র আকারের সব পাতা এক আকার করা যায়?', en: 'Can I make all pages of a mixed PDF the same size?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'হ্যাঁ। একটাই লক্ষ্য আকার বাছুন — প্রতিটি পাতা তাতে মানিয়ে বসবে। দিক “প্রতিটি পাতার মতো” রাখলে চওড়া পাতা চওড়াই থাকে; বাঁধাইয়ের জন্য সব পাতা লম্বা করতে চাইলে সবসময় লম্বা বাছুন।', en: 'Yes. Choose one target size; every page is fitted onto it. Keep “Match each page” for orientation so landscape tables stay landscape, or force all pages to portrait for binding.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: '“আসল আকারে রাখুন” মোড কী করে?', en: 'What does “Keep its size, centred” do?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'এটি কাগজ বদলায়, লেখার আকার বদলায় না — পাতার চারপাশে জায়গা বেশি থাকলে কাজে লাগে। নতুন পাতায় না আঁটলে কিনারা কেটে যায়, তাই চালানোর আগেই সতর্কবার্তা দেখে নিন।', en: 'It changes the paper without scaling the content, which is useful when a page has generous margins. Anything that does not fit on the new paper is cut off at the edges — the warning appears before you run it.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'লেখা কি ঝাপসা হবে?', en: 'Will the text get blurry?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'না। পাতা ভেক্টর হিসেবে বসে, ছবি হয়ে যায় না — লেখা আর আঁকা যেকোনো জুমে ঝকঝকে থাকে। স্ক্যান করা পাতা ছবিই থাকে, তাই ছোট করলে লেখা ছোট দেখায় কিন্তু আর ঝাপসা হয় না।', en: 'No. Pages are placed on the new size as vector content, so text and drawings stay sharp. Scanned pages are still images, so shrinking makes their text smaller on the page but does not blur it further.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'শুধু কিছু পাতার আকার বদলানো যায়?', en: 'Can I resize only some pages?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'না — এই টুলে সব পাতার আকারই বদলায়। শুধু কিছু পাতা চাইলে আগে সেই পাতাগুলো আলাদা করে নিন, আকার বদলে, আবার সঠিক ক্রমে জোড়া দিন।', en: 'No — every page gets the new size. To resize only some pages, extract them first, resize them, and merge the pages again in the right order.' })}</p>
        </details>
        <details style={printFaqStyle}>
          <summary style={printFaqSummaryStyle}>{t({ bn: 'লিংক আর ফর্মের ঘর কি থাকে?', en: 'Are links and form fields kept?' })}</summary>
          <p style={printFaqBodyStyle}>{t({ bn: 'না। নতুন পাতায় লেখা আর ছবি হুবহু থাকে, কিন্তু ক্লিক করা যায় এমন লিংক, মন্তব্য আর ফর্মের ঘর আসে না। ফরম আগে পূরণ করে নিন, তারপর আকার বদলান।', en: 'No. Page content, text and images are kept. Clickable links, comments and fillable form fields are not carried over to the resized pages — fill in forms first, then resize.' })}</p>
        </details>
      </div>
      <p style={noteStyle}>{t({ bn: 'আকার বদলালে ফাইলের আকার ছোট হয় না — ছোট করতে Compress PDF ব্যবহার করুন। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Resizing does not make the file smaller — use Compress PDF for that. Your original file stays unchanged.' })}</p>
    </section>
  );
}
