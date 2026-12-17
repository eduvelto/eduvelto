// Eduvelto — PDF Resizer tool UI (live as slug pdf-page-resizer;
// restructured 6 Dec 2026 to the owner's PrintxPDF tool-page
// design (06:57 order): two cards side by side — (1) START WITH
// A FILE drop-zone card with the dark-green Browse files button,
// (2) Set your options card with the big gold "Resize" button
// and the monospace privacy note. The 6 Dec printToolLayout
// version (gold accents, own design) is superseded.
// Colours: Eduvelto brand per the 6 Dec 08:08 correction —
// the 06:57 orange/peach is gone, the gold Run pattern is back.
// Below the cards, the Short answer / What-it-does /
// carried-over / Why-in-browser / How-to (with screenshot) /
// FAQ / Related tools / guide sections live in toolPageShell.tsx
// + toolsMeta.ts — this file is the interactive tool only.
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: resizePdfPages() in src/lib/tools/pdfPrintLayout.ts (pdf-lib,
// dynamic import). Content is a scaled VECTOR copy — text stays sharp
// and selectable. Warns BEFORE running when "keep size" would cut a
// page's edges on a smaller target.
// Alias: /bn/tools/pdf-resizer redirects here (TOOL_SLUG_ALIASES).
import { useEffect, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, labelStyle, cardStyle, noteStyle, shortInputStyle, buttonStyle } from './toolUi';
import { PdfBatchDropZone, ToolStepHeader, COLUMNS_CSS, optionsCardStyle, goldRunButtonStyle, ghostButtonStyle } from './PdfBatchLayout';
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

const optionRowStyle: CSSProperties = {
  marginBottom: 14,
};

const optionPairStyle: CSSProperties = {
  display: 'flex',
  gap: 12,
};

const optionPairCellStyle: CSSProperties = {
  flex: 1,
  minWidth: 0,
};

const SHEET_KEYS: StandardSizeKey[] = ['a4', 'a3', 'a5', 'letter', 'legal', 'tabloid'];

type SizeChoice = StandardSizeKey | 'custom';

export function PdfPageResizerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageSizes, setPageSizes] = useState<Array<{ widthPt: number; heightPt: number }>>([]);
  const [fileKey, setFileKey] = useState(0);
  const [size, setSize] = useState<SizeChoice>('a4');
  const [customW, setCustomW] = useState('200');
  const [customH, setCustomH] = useState('200');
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
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      const sizes = await getPdfPageSizes(selected);
      setFile(selected);
      setPageCount(pages);
      setPageSizes(sizes);
      setOutputName(pdfOutputName(selected.name, 'resized'));
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  async function makeSample(): Promise<void> {
    setError(null);
    setDone(null);
    setResultBlob(null);
    try {
      const sample = await makeSamplePdf(3);
      setFile(sample);
      setOutputName(pdfOutputName(sample.name, 'resized'));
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
      return resizeTargetSize({ size, customWidthMm: parseLocalizedNumber(customW) ?? Number.NaN, customHeightMm: parseLocalizedNumber(customH) ?? Number.NaN });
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
      setProgress({ done: 0, total: pageCount });
      const r = await resizePdfPages(file, {
        size,
        customWidthMm: parseLocalizedNumber(customW) ?? Number.NaN,
        customHeightMm: parseLocalizedNumber(customH) ?? Number.NaN,
        direction,
        content,
      }, (done, total) => setProgress({ done, total }));
      setResultBlob(r.blob);
      setDone(
        t({
          bn: `${toBanglaDigits(r.pageCount)}টি পাতার আকার বদলানো হয়েছে।${r.croppedAny ? ' কিছু পাতার কিনারা কেটে গেছে — “মানানসই” মোডে আবার করুন।' : ''} নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: `${r.pageCount} page(s) resized.${r.croppedAny ? ' Some pages had their edges cut off — run again in “Scale to fit” mode.' : ''} Download it free below.`,
        }),
      );
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  const showWarning = smallerTargetWarning();

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="পিডিএফ পাতার আকার বদলান" titleEn="PDF Resizer" descBn="সব পাতা A4, Letter, A3, A5, Legal বা নিজের মাপে বদলান। লেখা মানানসই করে বসে, আর কিছুই ছবি হয়ে যায় না বলে লেখা ঝকঝকে থাকে।" descEn="Change every page to A4, Letter, A3, A5, Legal or a custom size. Content is scaled to fit and stays sharp because nothing is turned into a picture." />
      {/* Two step cards side by side (stacked ≤860px via the shared
          .ev-pdf2b-cols CSS): (1) START WITH A FILE drop zone,
          (2) Set your options. */}
      <style>{COLUMNS_CSS}</style>
      <div className="ev-pdf2b-cols" style={{ marginTop: 16 }}>
        {/* Big drop zone — LEFT (shared PdfBatchDropZone: upload
            icon, "Drop files here", file-type chip, dark-green
            Browse files button; drag-and-drop + click). The key
            remounts the zone when the file is removed, so picking
            the same file again still fires onChange. */}
        <div className="ev-pdf2b-drop">
          <PdfBatchDropZone
            key={fileKey}
            inputId="pdf-resize-file"
            typeChip="PDF"
            labelBn="ফাইল এখানে ছাড়ুন"
            labelEn="Drop files here"
            hintBn="অথবা ক্লিক করে আপনার কম্পিউটার থেকে ফাইল বাছুন"
            hintEn="or click to choose a file from your computer"
            onFiles={(files) => void handleFile(files?.[0] ?? null)}
            below={
              <>
                {file && pageCount > 0 ? (
                  <p style={{ ...noteStyle, margin: '14px 0 0' }}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
                ) : null}
                <div style={{ marginTop: 14 }}>
                  <button type="button" style={buttonStyle} onClick={() => void makeSample()}>
                    {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
                  </button>
                </div>
              </>
            }
          />
        </div>
        {/* Options panel — RIGHT */}
        <div className="ev-pdf2b-opts" style={optionsCardStyle}>
          <ToolStepHeader step="2" titleBn="সেটিংস ঠিক করুন" titleEn="Set your options" />
          <p style={{ ...noteStyle, margin: '0 0 14px' }}>{t({ bn: 'একটি PDF — সর্বোচ্চ ৫০ MB। সব পাতার আকার বদলাবে; শুধু কিছু পাতা বদলাতে চাইলে আগে পাতা আলাদা করে নিন।', en: 'One PDF — at most 50 MB. Every page will be resized; to resize only some pages, extract them first.' })}</p>
          <div style={optionRowStyle}>
            <label style={labelStyle} htmlFor="pdf-resize-size">{t({ bn: 'নতুন পাতার আকার', en: 'New page size' })}</label>
            <select id="pdf-resize-size" style={shortInputStyle} value={size} onChange={(e) => { setSize(e.target.value as SizeChoice); optionChanged(); }}>
              {SHEET_KEYS.map((k) => (
                <option key={k} value={k}>{STANDARD_SIZE_LABELS[k]}</option>
              ))}
              <option value="custom">{t({ bn: 'নিজের মাপ (মিমি)', en: 'Custom size (mm)' })}</option>
            </select>
          </div>
          {size === 'custom' ? (
            <div style={optionRowStyle}>
              <div style={optionPairStyle}>
                <div style={optionPairCellStyle}>
                  <label style={labelStyle} htmlFor="pdf-resize-w">{t({ bn: 'প্রস্থ (মিমি)', en: 'Width (mm)' })}</label>
                  <input id="pdf-resize-w" style={shortInputStyle} type="text" inputMode="decimal" value={customW} onChange={(e) => { setCustomW(e.target.value); optionChanged(); }} />
                </div>
                <div style={optionPairCellStyle}>
                  <label style={labelStyle} htmlFor="pdf-resize-h">{t({ bn: 'উচ্চতা (মিমি)', en: 'Height (mm)' })}</label>
                  <input id="pdf-resize-h" style={shortInputStyle} type="text" inputMode="decimal" value={customH} onChange={(e) => { setCustomH(e.target.value); optionChanged(); }} />
                </div>
              </div>
            </div>
          ) : null}
          <div style={optionRowStyle}>
            <label style={labelStyle} htmlFor="pdf-resize-direction">{t({ bn: 'পাতার দিক', en: 'Page direction' })}</label>
            <select id="pdf-resize-direction" style={shortInputStyle} value={direction} onChange={(e) => { setDirection(e.target.value as ResizeDirection); optionChanged(); }}>
              <option value="match">{t({ bn: 'প্রতিটি পাতার মতো (লম্বা লম্বাই থাকবে)', en: 'Match each page (landscape stays landscape)' })}</option>
              <option value="portrait">{t({ bn: 'সবসময় লম্বা (Portrait)', en: 'Always portrait' })}</option>
              <option value="landscape">{t({ bn: 'সবসময় চওড়া (Landscape)', en: 'Always landscape' })}</option>
            </select>
          </div>
          <div style={optionRowStyle}>
            <label style={labelStyle} htmlFor="pdf-resize-content">{t({ bn: 'লেখার আকার', en: 'Content size' })}</label>
            <select id="pdf-resize-content" style={shortInputStyle} value={content} onChange={(e) => { setContent(e.target.value as ResizeContentMode); optionChanged(); }}>
              <option value="fit">{t({ bn: 'মানানসই করে ছোট/বড় করুন (অনুপাত ঠিক থাকবে)', en: 'Scale to fit, keep proportions' })}</option>
              <option value="keep">{t({ bn: 'আসল আকারেই রাখুন, মাঝখানে বসান', en: 'Keep its size, centre it' })}</option>
            </select>
          </div>
          <PdfOutputNameField id="pdf-resize-output" value={outputName} onChange={setOutputName} />
          {progress ? <p style={noteStyle} role="status">{t({ bn: `আকার বদলানো হচ্ছে… ${toBanglaDigits(progress.done)}/${toBanglaDigits(progress.total)} পাতা`, en: `Resizing… page ${progress.done} of ${progress.total}` })}</p> : null}
          {showWarning ? (
            <p style={warnStyle} role="alert">{t({ bn: 'সতর্কতা: নতুন আকার কিছু পাতার চেয়ে ছোট — “আসল আকার” মোডে সেই পাতার কিনারা কেটে যাবে। কাটা এড়াতে “মানানসই” মোড বাছুন।', en: 'Warning: the new size is smaller than some pages — in “Keep its size” mode those pages will have their edges cut off. Choose “Scale to fit” to avoid cutting.' })}</p>
          ) : null}
          {/* Remove files sits beside the big Run button (6 Dec 2026,
              owner video gap-fix) — always visible, disabled when
              there is nothing to remove. */}
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button
              type="button"
              style={{ ...ghostButtonStyle, opacity: file ? 1 : 0.55 }}
              onClick={removeFile}
              disabled={!file}
            >
              {t({ bn: 'ফাইল সরান', en: 'Remove files' })}
            </button>
            <button type="button" style={{ ...goldRunButtonStyle, flex: 1, opacity: !file || busy ? 0.55 : 1 }} onClick={() => void handleRun()} disabled={!file || busy}>
              {busy ? t({ bn: 'আকার বদলানো হচ্ছে…', en: 'Resizing…' }) : t({ bn: 'আকার বদলান', en: 'Resize the pages' })}
            </button>
          </div>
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
          {/* Ads rollout B2 (27 Nov 2026): this download goes through RewardedAdButton — Free Download is live, the 30s Unlock stays disabled until AdSense approval (never a fake timer). */}
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'resized')), resultBlob)} />
        </div>
      ) : null}
    </section>
  );
}
