// Eduvelto — Crop PDF tool UI (6 Dec 2026, PDF batch final edit quintet).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: cropPdf() in src/lib/tools/pdfCropper.ts (pdf-lib CropBox;
// auto-detect renders pages with the shared pdfRender.ts helper).
// The crop changes only the visible frame — trimmed content is
// HIDDEN, not deleted, so the crop can be undone and the file does
// not shrink (the UI says so; this is not a privacy control).
// 100% in-browser; nothing is uploaded.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import {
  cropPdf,
  detectContentRect,
  rectForEdges,
  renderPagePreview,
  type CropMode,
  type CropUnit,
  type VisualRect,
} from '../../lib/tools/pdfCropper';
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

const optionRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
  padding: '8px 0',
  fontSize: 15,
  lineHeight: 1.6,
  cursor: 'pointer',
};

const optionLabelStyle: CSSProperties = {
  display: 'block',
  margin: '12px 0 4px',
  fontSize: 14,
  fontWeight: 600,
  color: '#0a3d2c',
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
};

const edgeGridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 8,
};

const previewWrapStyle: CSSProperties = {
  position: 'relative',
  marginTop: 12,
  border: '1px solid var(--line)',
  borderRadius: 12,
  overflow: 'hidden',
  background: '#ffffff',
};

const MODE_LABELS: Record<CropMode, { bn: string; en: string }> = {
  auto: { bn: 'নিজে থেকে শনাক্ত করুন — লেখা/ছবির চারপাশের সাদা অংশ কেটে ফেলুন', en: 'Auto-detect content — trim the white space around the text and pictures' },
  margins: { bn: 'কিনারা কাটুন — প্রতিটি দিক থেকে নির্দিষ্ট পরিমাণ কাটুন', en: 'Margins — cut a set amount off each side' },
  region: { bn: 'অঞ্চল রাখুন — একটি আয়তক্ষেত্র বেছে রাখুন, বাকিটা কাটুন', en: 'Region — keep one rectangle, cut the rest' },
};

const UNIT_LABELS: Record<CropUnit, { bn: string; en: string }> = {
  mm: { bn: 'মিলিমিটার', en: 'Millimetres' },
  pt: { bn: 'পয়েন্ট (৭২/ইঞ্চি)', en: 'Points (72/inch)' },
  percent: { bn: 'শতাংশ', en: 'Percent of page' },
};

interface PreviewState {
  dataUrl: string;
  displayWidth: number;
  displayHeight: number;
  rect: VisualRect | null;
  pageNo: number;
}

export function PdfCropperTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [mode, setMode] = useState<CropMode>('auto');
  const [unit, setUnit] = useState<CropUnit>('mm');
  const [top, setTop] = useState(10);
  const [right, setRight] = useState(10);
  const [bottom, setBottom] = useState(10);
  const [left, setLeft] = useState(10);
  const [pagesText, setPagesText] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [skippedBlank, setSkippedBlank] = useState<number[]>([]);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const previewSeq = useRef(0);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setSkippedBlank([]);
    setResultBlob(null);
    setProgress('');
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
    setPreview(null);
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
    clearResults();
    setPreview(null);
    try {
      const sample = await makeSamplePdf(3);
      setFile(sample);
      setPageCount(3);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — ৩ পাতা। এবার ক্রপ করে দেখুন।', en: 'Sample PDF created — 3 pages. Now try cropping it.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    setPreview(null);
    clearResults();
  }

  // Live preview: render the first chosen page and draw the crop
  // frame over it (debounced so typing in the edge fields does not
  // re-render on every keystroke).
  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const seq = ++previewSeq.current;
    const timer = setTimeout(() => {
      void (async () => {
        try {
          let firstPage = 1;
          if (pagesText.trim() !== '') {
            const first = pagesText.split(/[,-]/)[0].trim();
            const n = Number(first);
            if (Number.isInteger(n) && n >= 1 && n <= pageCount) firstPage = n;
          }
          const rendered = await renderPagePreview(file, firstPage, 1);
          let rect: VisualRect | null = null;
          if (mode === 'auto') {
            const detected = await detectContentRect(file, firstPage, 10);
            rect = detected.rect;
          } else {
            rect = rectForEdges(
              mode,
              unit,
              { top, right, bottom, left },
              rendered.displayWidth,
              rendered.displayHeight,
            );
          }
          if (previewSeq.current !== seq) return;
          setPreview({
            dataUrl: rendered.dataUrl,
            displayWidth: rendered.displayWidth,
            displayHeight: rendered.displayHeight,
            rect,
            pageNo: firstPage,
          });
        } catch {
          if (previewSeq.current === seq) setPreview(null);
        }
      })();
    }, 350);
    return () => clearTimeout(timer);
  }, [file, mode, unit, top, right, bottom, left, pagesText, pageCount]);

  async function handleCrop(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const result = await cropPdf(file, {
        mode,
        unit,
        top,
        right,
        bottom,
        left,
        pages: pagesText,
        onProgress: (doneCount, total) =>
          setProgress(
            t({
              bn: `ক্রপ হচ্ছে… ${doneCount} / ${total}`,
              en: `Cropping… ${doneCount} / ${total}`,
            }),
          ),
      });
      setProgress('');
      setSkippedBlank(result.skippedBlankPages);
      setResultBlob(result.blob);
      const cropped = result.croppedPages.length;
      setDone(
        t({
          bn: `${cropped} পাতা ক্রপ হয়েছে — ${result.pageCount} পাতার মধ্যে। নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: `${cropped} of ${result.pageCount} page(s) cropped. Download it free below.`,
        }),
      );
    } catch (e) {
      setProgress('');
      setError(e instanceof Error ? e.message : t({ bn: 'ক্রপ করা যায়নি — ফাইলটি সঠিক PDF কি না দেখুন।', en: 'Could not crop — check the file is a valid PDF.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF ক্রপ করুন" titleEn="Crop PDF" descBn="প্রতিটি পাতার সাদা কিনারা ছেঁটে ফেলুন, অথবা একটি অংশ বেছে রাখুন — আসল লেখা ও ছবি একটুও বদলায় না।" descEn="Trim the white edges off every page, or keep just one part of it — the original text and pictures never change." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleCrop()}
        runDisabled={!file}
        busy={busy}
        runLabelBn="ক্রপ করুন"
        runLabelEn="Crop the PDF"
        busyLabelBn="ক্রপ হচ্ছে…"
        busyLabelEn="Cropping…"
        noteBn="ক্রপ করলে শুধু দেখা যাওয়া ফ্রেম বদলায় — কাটা অংশ মুছে যায় না, তাই পরে আবার ফিরিয়ে আনা যায়।"
        noteEn="Cropping only changes the visible frame — the trimmed part is not deleted, so it can be brought back later."
        dropZone={
          <PdfBatchDropZone
            inputId="pdf-crop-file"
            labelBn="PDF ফাইল এখানে ছাড়ুন"
            labelEn="Drop your PDF here"
            hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB। ফাইল আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
            hintEn="Or click to choose a file — at most 50 MB. The file stays on your device; nothing is uploaded."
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
                {preview && preview.dataUrl ? (
                  <div style={previewWrapStyle}>
                    <img src={preview.dataUrl} alt="" style={{ display: 'block', width: '100%', height: 'auto' }} />
                    {preview.rect ? (
                      <div
                        style={{
                          position: 'absolute',
                          left: `${(preview.rect.left / preview.displayWidth) * 100}%`,
                          top: `${(preview.rect.top / preview.displayHeight) * 100}%`,
                          width: `${((preview.rect.right - preview.rect.left) / preview.displayWidth) * 100}%`,
                          height: `${((preview.rect.bottom - preview.rect.top) / preview.displayHeight) * 100}%`,
                          border: '2px solid #d9a441',
                          background: 'rgba(217, 164, 65, 0.08)',
                          boxSizing: 'border-box',
                        }}
                      />
                    ) : null}
                    <p style={{ margin: '8px 10px', fontSize: 13, color: 'var(--muted)' }}>
                      {t({
                        bn: `প্রিভিউ — ${preview.pageNo} নম্বর পাতা। সোনালি ফ্রেমের ভেতরের অংশটুকুই থাকবে।`,
                        en: `Preview — page ${preview.pageNo}. Only the part inside the gold frame will remain.`,
                      })}
                    </p>
                  </div>
                ) : null}
              </>
            }
          />
        }
        options={
          <>
            <div role="radiogroup" aria-label={t({ bn: 'ক্রপের ধরন', en: 'Crop by' })}>
              {(Object.keys(MODE_LABELS) as CropMode[]).map((key) => (
                <label key={key} style={optionRowStyle}>
                  <input
                    type="radio"
                    name="crop-mode"
                    value={key}
                    checked={mode === key}
                    onChange={() => setMode(key)}
                    style={{ accentColor: '#0a3d2c', marginTop: 5 }}
                  />
                  <span>{t(MODE_LABELS[key])}</span>
                </label>
              ))}
            </div>
            {mode !== 'auto' ? (
              <>
                <label style={optionLabelStyle} htmlFor="crop-unit">
                  {t({ bn: 'একক', en: 'Unit' })}
                </label>
                <select
                  id="crop-unit"
                  style={inputStyle}
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as CropUnit)}
                >
                  {(Object.keys(UNIT_LABELS) as CropUnit[]).map((key) => (
                    <option key={key} value={key}>
                      {t(UNIT_LABELS[key])}
                    </option>
                  ))}
                </select>
                <div style={edgeGridStyle}>
                  <div>
                    <label style={optionLabelStyle} htmlFor="crop-top">
                      {t({ bn: 'উপর', en: 'Top' })}
                    </label>
                    <input id="crop-top" style={inputStyle} type="number" min={0} step="any" value={top} onChange={(e) => setTop(Number(e.target.value))} />
                  </div>
                  <div>
                    <label style={optionLabelStyle} htmlFor="crop-right">
                      {t({ bn: 'ডান', en: 'Right' })}
                    </label>
                    <input id="crop-right" style={inputStyle} type="number" min={0} step="any" value={right} onChange={(e) => setRight(Number(e.target.value))} />
                  </div>
                  <div>
                    <label style={optionLabelStyle} htmlFor="crop-bottom">
                      {t({ bn: 'নিচ', en: 'Bottom' })}
                    </label>
                    <input id="crop-bottom" style={inputStyle} type="number" min={0} step="any" value={bottom} onChange={(e) => setBottom(Number(e.target.value))} />
                  </div>
                  <div>
                    <label style={optionLabelStyle} htmlFor="crop-left">
                      {t({ bn: 'বাম', en: 'Left' })}
                    </label>
                    <input id="crop-left" style={inputStyle} type="number" min={0} step="any" value={left} onChange={(e) => setLeft(Number(e.target.value))} />
                  </div>
                </div>
                <p style={noteStyle}>
                  {mode === 'margins'
                    ? t({ bn: 'প্রতিটি দিক থেকে এই পরিমাণ কেটে ফেলা হবে।', en: 'This much will be cut off each side.' })
                    : t({ bn: 'অঞ্চলের চারটি কিনারা উপরের-বাম কোণা থেকে মাপা হয় — ডান মান বামের চেয়ে বড় আর নিচের মান উপরের চেয়ে বড় হতে হবে।', en: 'The four region edges are measured from the top-left corner — Right must be greater than Left and Bottom greater than Top.' })}
                </p>
              </>
            ) : (
              <p style={noteStyle}>
                {t({ bn: 'প্রতিটি পাতায় লেখা ও ছবি কোথায় আছে তা দেখে সাদা কিনারা কাটা হয় — চারপাশে একটু জায়গা রাখা হয়। খালি পাতা ছোঁয়া হয় না।', en: 'Each page is checked for where the text and pictures are, and the white edges are cut — leaving a little breathing room. Blank pages are left alone.' })}
              </p>
            )}
            <label style={optionLabelStyle} htmlFor="crop-pages">
              {t({ bn: 'পাতা (খালি রাখলে সব পাতা)', en: 'Pages (empty = every page)' })}
            </label>
            <input
              id="crop-pages"
              style={inputStyle}
              type="text"
              inputMode="text"
              placeholder="1, 3-5"
              value={pagesText}
              onChange={(e) => setPagesText(e.target.value)}
            />
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {skippedBlank.length > 0 ? (
              <p style={{ margin: '8px 0 0', fontSize: 14 }}>
                {t({ bn: `খালি পাতা ছোঁয়া হয়নি: ${skippedBlank.join(', ')}`, en: `Blank pages left alone: ${skippedBlank.join(', ')}` })}
              </p>
            ) : null}
          </div>
        ) : null}
        {done && resultBlob && file ? (
          <div style={{ marginTop: 12 }}>
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(file.name, 'cropped'), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'PDF ফাইলটি ছাড়ুন বা বেছে নিন।', en: 'Drop your PDF file or choose it.' })}</li>
          <li>{t({ bn: 'ক্রপের ধরন বাছুন — নিজে থেকে শনাক্ত, কিনারা, নাকি অঞ্চল।', en: 'Choose how to crop — auto-detect, margins, or a region.' })}</li>
          <li>{t({ bn: 'প্রিভিউতে সোনালি ফ্রেম দেখে নিন — ফ্রেমের ভেতরের অংশটুকুই থাকবে।', en: 'Check the gold frame in the preview — only the part inside the frame will remain.' })}</li>
          <li>{t({ bn: 'চালান — কোন পাতা ক্রপ হলো আর কোন খালি পাতা ছোঁয়া হয়নি, তা দেখে ডাউনলোড করুন।', en: 'Run it — check which pages were cropped and which blank pages were left alone, then download.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'প্রতিটি পাতার সাদা কিনারা ছেঁটে ফেলে, অথবা শুধু একটি আয়তক্ষেত্র বেছে রাখে। ক্রপ করলে পাতার দেখা যাওয়া ফ্রেমটুকুই বদলায় — কাটা অংশ মুছে যায় না, ফাইলও ছোট হয় না, আর ক্রপ পরে আবার ফিরিয়ে আনা যায়। পাতা ঘোরানো থাকলেও (৯০° বা ২৭০°) কিনারা পর্দায় যেমন দেখায়, তেমনই কাটা হয়। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Trims the white edges off every page, or keeps just one rectangle of it. Cropping only changes the page’s visible frame — the trimmed part is not deleted, the file does not shrink, and the crop can be undone later. Even on rotated pages (90° or 270°), the edges are cut as they appear on screen. Your original file stays unchanged.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ক্রপ করলে ফাইলের আকার ছোট হয়?', en: 'Does cropping make the file smaller?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — কাটা অংশ লুকানো থাকে, মুছে যায় না, তাই ফাইলের আকার একই থাকে। ছোট ফাইল চাইলে কমপ্রেস টুল ব্যবহার করুন।', en: 'No — the trimmed part is only hidden, not deleted, so the file stays the same size. Use the compress tool if you want a smaller file.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ক্রপ কি গোপন লেখা লুকাতে কাজ করে?', en: 'Does cropping hide private text?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — লুকানো অংশ ফ্রেম ফিরিয়ে আনলেই আবার দেখা যায়। গোপন কিছু সত্যিই মুছতে রিডাক্ট টুল ব্যবহার করুন।', en: 'No — the hidden part comes back as soon as the frame is reset. To truly remove private text, use the redact tool.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পুরো পাতাজুড়ে রং বা বর্ডার থাকলে কী হবে?', en: 'What if the whole page has a background or border?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'তখন নিজে থেকে শনাক্ত করার মতো কিছু থাকে না — পুরো পাতাটাই লেখা/ছবি মনে হয়। সে ক্ষেত্রে কিনারা মোডে হাতে পরিমাণ দিয়ে কাটুন।', en: 'Then auto-detect has nothing to trim — the whole page looks like content. Use the margins mode and set the amounts by hand instead.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'খালি পাতা কি ক্রপ হয়?', en: 'Are blank pages cropped?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — নিজে থেকে শনাক্ত মোডে খালি পাতা ছোঁয়া হয় না, আর ফলাফলে কোন পাতাগুলো খালি ছিল তা জানিয়ে দেওয়া হয়।', en: 'No — in auto-detect mode blank pages are left alone, and the result tells you which pages were blank.' })}</p>
        </details>
      </div>
    </section>
  );
}
