// Eduvelto — Add Image to PDF tool UI (6 Dec 2026, PDF batch final edit quintet).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: stampImageOnPdf() in src/lib/tools/pdfImageStamper.ts
// (pdf-lib embedPng/embedJpg + drawImage). A simple stamp —
// positions only, no free drag placement (pdf-editor covers free
// placement). Transparent PNGs stay transparent; JPGs always carry
// a solid (usually white) rectangle. Width in millimetres; height
// follows width, never stretched.
import { useEffect, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import { visuallyHiddenStyle } from './toolPageShell';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import {
  stampImageOnPdf,
  type ImageStampPosition,
} from '../../lib/tools/pdfImageStamper';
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

const POSITION_LABELS: Record<ImageStampPosition, { bn: string; en: string }> = {
  'top-left': { bn: 'উপরে বামে', en: 'Top left' },
  'top-center': { bn: 'উপরে মাঝখানে', en: 'Top centre' },
  'top-right': { bn: 'উপরে ডানে', en: 'Top right' },
  'bottom-left': { bn: 'নিচে বামে', en: 'Bottom left' },
  'bottom-center': { bn: 'নিচে মাঝখানে', en: 'Bottom centre' },
  'bottom-right': { bn: 'নিচে ডানে', en: 'Bottom right' },
  center: { bn: 'মাঝখানে', en: 'Centre' },
};

/** Small gold sample logo (canvas-drawn PNG) for the sample button. */
async function makeSampleLogo(): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context');
  ctx.fillStyle = '#0a3d2c';
  ctx.fillRect(0, 0, 400, 160);
  ctx.fillStyle = '#d9a441';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Eduvelto', 200, 80);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not build the sample logo');
  return new File([blob], 'eduvelto-logo.png', { type: 'image/png' });
}

export function PdfImageStamperTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [image, setImage] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [position, setPosition] = useState<ImageStampPosition>('bottom-right');
  const [widthMm, setWidthMm] = useState('30');
  const [opacity, setOpacity] = useState(100);
  const [edgeMm, setEdgeMm] = useState('10');
  const [outputName, setOutputName] = useState('');
  const [pagesText, setPagesText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [scaledToFit, setScaledToFit] = useState(false);

  useEffect(() => {
    if (!image) {
      setImageUrl(null);
      return;
    }
    const url = URL.createObjectURL(image);
    setImageUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  /** Any option change makes a previous download stale. */
  function optionChanged(): void {
    setDone(null);
    setResultBlob(null);
    setScaledToFit(false);
  }

  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const picked = e.clipboardData?.files?.[0];
      if (!picked) return;
      e.preventDefault();
      if (picked.type.startsWith('image/')) handleImageFiles(e.clipboardData!.files);
      else void handlePdfFiles(e.clipboardData!.files);
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResultBlob(null);
    setScaledToFit(false);
  }

  async function handlePdfFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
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
      setOutputName(pdfOutputName(selected.name, 'stamped'));
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  function handleImageFiles(files: FileList | null): void {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
    if (!/^image\/(png|jpe?g)$/i.test(selected.type) && !/\.(png|jpe?g)$/i.test(selected.name)) {
      setImage(null);
      setError(t({ bn: 'ছবিটি PNG বা JPG হতে হবে।', en: 'The image must be a PNG or JPG file.' }));
      return;
    }
    if (selected.size > 20 * 1024 * 1024) {
      setError(t({ bn: 'ছবিটি ২০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'The image is over 20 MB — choose a smaller image.' }));
      return;
    }
    setImage(selected);
  }

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const sample = await makeSamplePdf(2);
      const logo = await makeSampleLogo();
      setFile(sample);
      setPageCount(2);
      setOutputName(pdfOutputName(sample.name, 'stamped'));
      setImage(logo);
      setDone(t({ bn: 'নমুনা PDF ও লোগো তৈরি হয়েছে — ছবি বসিয়ে দেখুন।', en: 'Sample PDF and logo created — try stamping the image.' }));
    } catch {
      setError(t({ bn: 'নমুনা বানানো যায়নি।', en: 'Could not create the sample.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    setImage(null);
    clearResults();
  }

  const isJpg = image?.type === 'image/jpeg' || image?.type === 'image/jpg';

  async function handleStamp(): Promise<void> {
    if (!file || !image) return;
    clearResults();
    setBusy(true);
    try {
      const result = await stampImageOnPdf(file, image, {
        position,
        widthMm: parseLocalizedNumber(widthMm) ?? Number.NaN,
        opacity: opacity / 100,
        edgeMm: parseLocalizedNumber(edgeMm) ?? Number.NaN,
        pages: pagesText.trim() !== '' ? pagesText : undefined,
      });
      setResultBlob(result.blob);
      setScaledToFit(result.scaledToFit);
      setDone(
        t({
          bn: `${toBanglaDigits(result.stampedPages.length)} পাতায় ছবি বসানো হয়েছে — ${toBanglaDigits(result.pageCount)} পাতার মধ্যে। নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: `Image stamped on ${result.stampedPages.length} of ${result.pageCount} page(s). Download it free below.`,
        }),
      );
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF-এ ছবি বসান" titleEn="Add Image to PDF" descBn="লোগো, সিল বা স্বাক্ষরের ছবি বেছে নেওয়া পাতায় বসান — কোণায় বা মাঝখানে, পছন্দের আকার ও স্বচ্ছতায়।" descEn="Place a logo, stamp or scanned signature on chosen pages — in a corner or the centre, at the size and opacity you choose." />
      <PdfBatchLayout
        hasFile={file !== null || image !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleStamp()}
        runDisabled={!file || !image}
        busy={busy}
        runLabelBn="ছবি বসান"
        runLabelEn="Add the image"
        busyLabelBn="বসানো হচ্ছে…"
        busyLabelEn="Stamping…"
        noteBn="ছবি শুধু নির্দিষ্ট জায়গায় বসানো যায় — নিজে টেনে বসাতে চাইলে PDF এডিটর ব্যবহার করুন।"
        noteEn="The image can only go in set positions — to drag it freely, use the PDF editor."
        dropZone={
          <div>
            <PdfBatchDropZone
              inputId="pdf-image-stamp-pdf"
              labelBn="PDF ফাইল এখানে ছাড়ুন"
              labelEn="Drop your PDF here"
              hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB।"
              hintEn="Or click to choose a file — at most 50 MB."
              onFiles={(files) => void handlePdfFiles(files)}
              below={
                file && pageCount > 0 ? (
                  <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
                ) : null
              }
            />
            <div style={{ marginTop: 12 }}>
              <label
                htmlFor="pdf-image-stamp-image"
                className="ev-pdf2b-zone"
                style={{ display: 'block' }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files.length > 0) handleImageFiles(e.dataTransfer.files);
                }}
              >
                <span style={{ display: 'block', fontSize: 17, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)', marginBottom: 6 }}>
                  {t({ bn: 'ছবি এখানে ছাড়ুন (PNG বা JPG)', en: 'Drop your image here (PNG or JPG)' })}
                </span>
                <span style={{ display: 'block', fontSize: 14, lineHeight: 1.6, color: 'var(--muted)' }}>
                  {t({ bn: 'অথবা ক্লিক করে ছবি বাছুন — সর্বোচ্চ ২০ MB। স্বচ্ছ PNG-এর স্বচ্ছতা বজায় থাকে।', en: 'Or click to choose an image — at most 20 MB. A transparent PNG keeps its transparency.' })}
                </span>
                <input
                  id="pdf-image-stamp-image"
                  style={visuallyHiddenStyle}
                  type="file"
                  accept="image/png,image/jpeg,.png,.jpg,.jpeg"
                  onChange={(e) => {
                    handleImageFiles(e.target.files);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
            <ButtonRow>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                {t({ bn: 'নমুনা PDF ও লোগো দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF and logo' })}
              </button>
            </ButtonRow>
            {image && imageUrl ? (
              <div style={{ marginTop: 12 }}>
                <img src={imageUrl} alt={image.name} style={{ maxWidth: 160, maxHeight: 120, border: '1px solid var(--line)', borderRadius: 8, background: '#ffffff' }} />
                <p style={noteStyle}>{t({ bn: `ছবি: ${image.name}`, en: `Image: ${image.name}` })}</p>
                {isJpg ? (
                  <p style={noteStyle}>{t({ bn: 'JPG ছবির পেছনে সবসময় সাদা আয়তক্ষেত্র থাকে — স্বচ্ছ পটভূমি চাইলে PNG ব্যবহার করুন।', en: 'A JPG always carries a solid (usually white) rectangle behind it — use a PNG if you need a transparent background.' })}</p>
                ) : null}
              </div>
            ) : null}
          </div>
        }
        options={
          <>
            <label style={optionLabelStyle} htmlFor="stamp-position">
              {t({ bn: 'অবস্থান', en: 'Position' })}
            </label>
            <select
              id="stamp-position"
              style={inputStyle}
              value={position}
              onChange={(e) => { setPosition(e.target.value as ImageStampPosition); optionChanged(); }}
            >
              {(Object.keys(POSITION_LABELS) as ImageStampPosition[]).map((key) => (
                <option key={key} value={key}>{t(POSITION_LABELS[key])}</option>
              ))}
            </select>
            <label style={optionLabelStyle} htmlFor="stamp-width">
              {t({ bn: 'প্রস্থ (মিলিমিটার — উচ্চতা নিজে থেকেই মিলবে)', en: 'Width in millimetres (height follows)' })}
            </label>
            <input
              id="stamp-width"
              style={inputStyle}
              type="text"
              inputMode="decimal"
              value={widthMm}
              onChange={(e) => { setWidthMm(e.target.value); optionChanged(); }}
            />
            <label style={optionLabelStyle} htmlFor="stamp-opacity">
              {t({ bn: `স্বচ্ছতা — ${opacity}%`, en: `Opacity — ${opacity}%` })}
            </label>
            <input
              id="stamp-opacity"
              style={{ width: '100%', accentColor: 'var(--tool-primary, #0a3d2c)' }}
              type="range"
              min={10}
              max={100}
              step={5}
              value={opacity}
              onChange={(e) => { setOpacity(Number(e.target.value)); optionChanged(); }}
            />
            <p style={noteStyle}>
              {t({ bn: 'লেটারহেডের লোগোর জন্য ১০০%, আর মাঝখানে হালকা চিহ্নের জন্য ২০–৩০% ভালো।', en: '100% suits a letterhead logo; 20–30% suits a faint mark in the centre.' })}
            </p>
            <label style={optionLabelStyle} htmlFor="stamp-edge">
              {t({ bn: 'কিনারা থেকে দূরত্ব (মিলিমিটার)', en: 'Distance from the edge (millimetres)' })}
            </label>
            <input
              id="stamp-edge"
              style={inputStyle}
              type="text"
              inputMode="decimal"
              value={edgeMm}
              onChange={(e) => { setEdgeMm(e.target.value); optionChanged(); }}
            />
            <label style={optionLabelStyle} htmlFor="stamp-pages">
              {t({ bn: 'পাতা (খালি রাখলে সব পাতা, যেমন 1 বা 2-5)', en: 'Pages (empty = every page, e.g. 1 or 2-5)' })}
            </label>
            <input
              id="stamp-pages"
              style={inputStyle}
              type="text"
              placeholder="1, 2-5"
              value={pagesText}
              onChange={(e) => { setPagesText(e.target.value); optionChanged(); }}
            />
            <PdfOutputNameField id="stamp-output" value={outputName} onChange={setOutputName} />
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {scaledToFit ? (
              <p style={{ margin: '8px 0 0', fontSize: 14 }}>
                {t({ bn: 'ছবিটি পাতার চেয়ে বড় ছিল বলে ছোট করে বসানো হয়েছে।', en: 'The image was larger than the page, so it was scaled down to fit.' })}
              </p>
            ) : null}
          </div>
        ) : null}
        {done && resultBlob && file ? (
          <div style={{ marginTop: 12 }}>
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'stamped')), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
