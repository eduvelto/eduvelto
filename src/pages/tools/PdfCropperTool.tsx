// Eduvelto — Crop PDF tool UI (6 Dec 2026, PDF batch final edit quintet).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: cropPdf() in src/lib/tools/pdfCropper.ts (pdf-lib CropBox;
// auto-detect renders pages with the shared pdfRender.ts helper).
// The crop changes only the visible frame — trimmed content is
// HIDDEN, not deleted, so the crop can be undone and the file does
// not shrink (the UI says so; this is not a privacy control).
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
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
import { downloadBlob, formatFileSize, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';
import { localizePdfError } from '../../lib/tools/pdfErrorText';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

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
  color: 'var(--tool-primary, #0a3d2c)',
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
  const [topText, setTopText] = useState('10');
  const [rightText, setRightText] = useState('10');
  const [bottomText, setBottomText] = useState('10');
  const [leftText, setLeftText] = useState('10');
  const top = parseLocalizedNumber(topText) ?? Number.NaN;
  const right = parseLocalizedNumber(rightText) ?? Number.NaN;
  const bottom = parseLocalizedNumber(bottomText) ?? Number.NaN;
  const left = parseLocalizedNumber(leftText) ?? Number.NaN;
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
            const n = parseLocalizedNumber(first) ?? Number.NaN;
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
    if (mode !== 'auto' && [top, right, bottom, left].some((v) => !Number.isFinite(v) || v < 0)) {
      setError(t({ bn: 'কাটার পরিমাণ ০ বা তার বেশি লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Write each crop amount as 0 or more (Bangla digits work too).' }));
      return;
    }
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
          bn: cropped === 0
            ? `কোনো পাতার ফ্রেম বদলায়নি — পরিমাণ বাড়িয়ে আবার চেষ্টা করুন। আকার: ${formatFileSize(file.size)} থেকে ${formatFileSize(result.blob.size)}।`
            : `${cropped} পাতা ক্রপ হয়েছে — ${result.pageCount} পাতার মধ্যে। আকার: ${formatFileSize(file.size)} থেকে ${formatFileSize(result.blob.size)}। নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: cropped === 0
            ? `No page frame changed — increase the amounts and try again. Size: ${formatFileSize(file.size)} to ${formatFileSize(result.blob.size)}.`
            : `${cropped} of ${result.pageCount} page(s) cropped. Size: ${formatFileSize(file.size)} to ${formatFileSize(result.blob.size)}. Download it free below.`,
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
            hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB।"
            hintEn="Or click to choose a file — at most 50 MB."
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
                    onChange={() => { setMode(key); clearResults(); }}
                    style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }}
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
                  onChange={(e) => { setUnit(e.target.value as CropUnit); clearResults(); }}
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
                    <input id="crop-top" style={inputStyle} type="text" inputMode="decimal" value={topText} onChange={(e) => { setTopText(e.target.value); clearResults(); }} />
                  </div>
                  <div>
                    <label style={optionLabelStyle} htmlFor="crop-right">
                      {t({ bn: 'ডান', en: 'Right' })}
                    </label>
                    <input id="crop-right" style={inputStyle} type="text" inputMode="decimal" value={rightText} onChange={(e) => { setRightText(e.target.value); clearResults(); }} />
                  </div>
                  <div>
                    <label style={optionLabelStyle} htmlFor="crop-bottom">
                      {t({ bn: 'নিচ', en: 'Bottom' })}
                    </label>
                    <input id="crop-bottom" style={inputStyle} type="text" inputMode="decimal" value={bottomText} onChange={(e) => { setBottomText(e.target.value); clearResults(); }} />
                  </div>
                  <div>
                    <label style={optionLabelStyle} htmlFor="crop-left">
                      {t({ bn: 'বাম', en: 'Left' })}
                    </label>
                    <input id="crop-left" style={inputStyle} type="text" inputMode="decimal" value={leftText} onChange={(e) => { setLeftText(e.target.value); clearResults(); }} />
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
              onChange={(e) => { setPagesText(e.target.value); clearResults(); }}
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
    </section>
  );
}
