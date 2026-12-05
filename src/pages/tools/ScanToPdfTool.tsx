// Eduvelto — Scan to PDF tool UI (PDF batch 4, 6 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Camera capture via getUserMedia (rear camera on phones) and/or
// dropped photos (JPG/PNG/WebP/HEIC), per-page greyscale + auto-
// contrast cleanup, reorder/delete, then assembly with buildImagesPdf()
// from textPdf.ts (image-to-pdf's engine — page size, fit and margin
// are reused, not duplicated). No perspective/straightening correction
// and no OCR: output pages are pictures, text is not searchable.
// The camera is switched off on Stop and on leaving the page.
// 100% in-browser; nothing is uploaded.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { buildImagesPdf, type ImagePdfFit, type ImagePdfPageSize, type PdfImageInput } from '../../lib/tools/textPdf';
import { convertImage, fileToDataUrl, realImageDeps } from '../../lib/tools/imageConvert';
import { convertHeicToJpg, isHeicFile } from '../../lib/tools/heicToJpg';
import { capCaptureSize, processScanImage, SCAN_MAX_EDGE, type ScanCleanupOptions } from '../../lib/tools/scanToPdf';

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

const optionGroupTitleStyle: CSSProperties = {
  margin: '12px 0 2px',
  fontSize: 14,
  fontWeight: 700,
  color: '#0a3d2c',
};

const smallButtonStyle: CSSProperties = {
  minHeight: 40,
  padding: '0 14px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  cursor: 'pointer',
  fontWeight: 600,
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '0 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
  boxSizing: 'border-box',
};

interface ScanPage extends PdfImageInput {
  id: string;
  name: string;
  grayscale: boolean;
  autoContrast: boolean;
}

let pageSeq = 0;

export function ScanToPdfTool() {
  const { t, lang } = useLanguage();
  const [pages, setPages] = useState<ScanPage[]>([]);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState<ImagePdfPageSize>('a4');
  const [fit, setFit] = useState<ImagePdfFit>('fit');
  const [marginMm, setMarginMm] = useState('13');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  function stopCamera(): void {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraOn(false);
  }

  // Privacy: always release the camera when the page is left.
  useEffect(() => () => stopCamera(), []);

  async function startCamera(): Promise<void> {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(t({ bn: 'এই ব্রাউজারে ক্যামেরা চালু করা যায় না — ছবি ছেড়ে দিন।', en: 'This browser cannot start a camera — drop photos instead.' }));
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraOn(true);
    } catch {
      setCameraError(t({ bn: 'ক্যামেরা চালু হয়নি — অনুমতি দেওয়া হয়নি বা ক্যামেরা ব্যস্ত আছে। ছবি ছেড়ে PDF বানাতে পারবেন।', en: 'The camera did not start — permission was not given or the camera is busy. You can still make a PDF from photos.' }));
    }
  }

  function capturePage(): void {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const size = capCaptureSize(video.videoWidth, video.videoHeight);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, size.width, size.height);
    pageSeq += 1;
    setPages((prev) => [
      ...prev,
      {
        id: `capture-${pageSeq}`,
        dataUrl: canvas.toDataURL('image/jpeg', 0.92),
        width: size.width,
        height: size.height,
        name: t({ bn: `ক্যাপচার ${prev.length + 1}`, en: `Capture ${prev.length + 1}` }),
        grayscale: false,
        autoContrast: false,
      },
    ]);
    setDone(null);
    setResultBlob(null);
  }

  /** Read one dropped photo into a ScanPage (HEIC converted, other non-JPEG/PNG re-encoded, capped at 2400 px). */
  async function readPhoto(file: File): Promise<ScanPage | null> {
    let dataUrl: string;
    let dims: { width: number; height: number };
    let blob: Blob = file;
    if (isHeicFile(file, file.name)) {
      blob = await convertHeicToJpg(file);
    }
    if (blob.type === 'image/jpeg' || blob.type === 'image/png') {
      dataUrl = await fileToDataUrl(blob);
      const img = new Image();
      dims = await new Promise((resolve, reject) => {
        img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
        img.onerror = () => reject(new Error('unreadable'));
        img.src = dataUrl;
      });
    } else {
      const converted = await convertImage(blob, { format: 'image/jpeg', quality: 0.92 }, realImageDeps());
      dataUrl = await fileToDataUrl(converted.blob);
      dims = { width: converted.width, height: converted.height };
    }
    // Cap long edges at 2400 px through a canvas pass.
    const capped = capCaptureSize(dims.width, dims.height);
    if (capped.width !== dims.width || capped.height !== dims.height) {
      const processed = await processScanImage(dataUrl, {});
      dataUrl = processed.dataUrl;
      dims = { width: processed.width, height: processed.height };
    }
    pageSeq += 1;
    return {
      id: `photo-${pageSeq}`,
      dataUrl,
      width: dims.width,
      height: dims.height,
      name: file.name,
      grayscale: false,
      autoContrast: false,
    };
  }

  async function handleFiles(list: FileList | null): Promise<void> {
    if (!list || list.length === 0) return;
    setError(null);
    const added: ScanPage[] = [];
    for (const file of Array.from(list)) {
      if (!file.type.startsWith('image/') && !isHeicFile(file, file.name)) {
        setError(t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা HEIC)।', en: 'Choose an image file (JPG, PNG, WebP or HEIC).' }));
        continue;
      }
      try {
        const page = await readPhoto(file);
        if (page) added.push(page);
      } catch {
        setError(t({ bn: 'একটি ছবি পড়া যায়নি — ফাইলটি নষ্ট বা অসমর্থিত হতে পারে।', en: 'One image could not be read — it may be corrupt or unsupported.' }));
      }
    }
    if (added.length > 0) {
      setPages((prev) => [...prev, ...added]);
      setDone(null);
      setResultBlob(null);
    }
  }

  function move(index: number, dir: -1 | 1): void {
    setPages((prev) => {
      const next = [...prev];
      const j = index + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  }

  function setCleanup(index: number, patch: Partial<ScanCleanupOptions>): void {
    setPages((prev) => prev.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  }

  function setAllCleanup(patch: Partial<ScanCleanupOptions>): void {
    setPages((prev) => prev.map((p) => ({ ...p, ...patch })));
  }

  function removeFiles(): void {
    setPages([]);
    setError(null);
    setDone(null);
    setProgress('');
    setResultBlob(null);
  }

  async function handleBuild(): Promise<void> {
    if (pages.length === 0) return;
    setBusy(true);
    setError(null);
    setDone(null);
    setResultBlob(null);
    try {
      const margin = Number(marginMm);
      const inputs: PdfImageInput[] = [];
      for (let i = 0; i < pages.length; i += 1) {
        const page = pages[i];
        setProgress(
          t({
            bn: `পাতা তৈরি হচ্ছে… ${i + 1} / ${pages.length}`,
            en: `Preparing pages… ${i + 1} / ${pages.length}`,
          }),
        );
        if (page.grayscale || page.autoContrast) {
          inputs.push(await processScanImage(page.dataUrl, { grayscale: page.grayscale, autoContrast: page.autoContrast }));
        } else {
          inputs.push({ dataUrl: page.dataUrl, width: page.width, height: page.height });
        }
      }
      setProgress('');
      const blob = await buildImagesPdf(inputs, {
        pageSize,
        fit,
        marginMm: Number.isFinite(margin) ? margin : undefined,
      });
      setResultBlob(blob);
      setDone(
        t({
          bn: `${pages.length} পাতার PDF তৈরি হয়েছে — বিনামূল্যে ডাউনলোড করুন।`,
          en: `Your ${pages.length}-page PDF is ready — download it free.`,
        }),
      );
    } catch {
      setProgress('');
      setError(t({ bn: 'PDF বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the PDF — please try again.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="স্ক্যান থেকে PDF" titleEn="Scan to PDF" descBn="ফোনের ক্যামেরা বা ওয়েবক্যাম দিয়ে পাতার পর পাতা ছবি তুলুন, অথবা ছবি ছেড়ে দিন — সাজিয়ে, পরিষ্কার করে একটাই PDF বানান।" descEn="Turn your phone camera or webcam into a scanner: capture page after page, or drop photos — arrange them, clean them up, save one PDF." />
      <PdfBatchLayout
        hasFile={pages.length > 0}
        onRemoveFiles={removeFiles}
        onRun={() => void handleBuild()}
        runDisabled={pages.length === 0}
        busy={busy}
        runLabelBn="PDF হিসেবে সংরক্ষণ করুন"
        runLabelEn="Save as PDF"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Making…"
        noteBn={`সবচেয়ে লম্বা দিক সর্বোচ্চ ${SCAN_MAX_EDGE} পিক্সেল রাখা হয়। ক্যামেরা বন্ধ করলে বা পাতা ছাড়লে ক্যামেরা বন্ধ হয়ে যায়।`}
        noteEn={`Captures are capped at ${SCAN_MAX_EDGE} px on the longest edge. The camera switches off when you stop it or leave the page.`}
        dropZone={
          <div>
            <div style={{ border: '1px solid var(--line)', borderRadius: 12, overflow: 'hidden', background: '#000000' }}>
              {cameraOn ? (
                <video ref={videoRef} autoPlay playsInline muted style={{ display: 'block', width: '100%', maxHeight: 360, objectFit: 'contain' }} />
              ) : (
                <div style={{ padding: '30px 18px', textAlign: 'center', color: '#ffffff', fontSize: 15, lineHeight: 1.7 }}>
                  {t({ bn: 'ক্যামেরা বন্ধ আছে — শুরু করলে এখানে পাতা দেখা যাবে।', en: 'Camera is off — start it to see your page here.' })}
                </div>
              )}
            </div>
            <ButtonRow>
              {cameraOn ? (
                <>
                  <button type="button" style={smallButtonStyle} onClick={capturePage}>
                    {t({ bn: 'পাতা ক্যাপচার করুন', en: 'Capture page' })}
                  </button>
                  <button type="button" style={smallButtonStyle} onClick={stopCamera}>
                    {t({ bn: 'ক্যামেরা বন্ধ করুন', en: 'Stop camera' })}
                  </button>
                </>
              ) : (
                <button type="button" style={smallButtonStyle} onClick={() => void startCamera()}>
                  {t({ bn: 'ক্যামেরা শুরু করুন', en: 'Start camera' })}
                </button>
              )}
            </ButtonRow>
            {cameraError ? <p style={errorStyle} role="alert">{cameraError}</p> : null}
            <div style={{ marginTop: 14 }}>
              <PdfBatchDropZone
                inputId="scan-pdf-files"
                labelBn="অথবা পাতার ছবি এখানে ছাড়ুন"
                labelEn="Or drop photos of your pages here"
                hintBn="JPG / PNG / WebP / HEIC — একাধিক ছবি বাছা যায়। ক্যামেরা না থাকলেও ছবি দিয়ে PDF বানানো যায়।"
                hintEn="JPG / PNG / WebP / HEIC — you can pick several. Photos work even without a camera."
                accept="image/*,.heic,.heif"
                onFiles={(files) => void handleFiles(files)}
              />
            </div>
          </div>
        }
        options={
          <div>
            <p style={{ ...optionGroupTitleStyle, marginTop: 0 }}>{t({ bn: 'পাতার আকার', en: 'Page size' })}</p>
            <div role="radiogroup" aria-label={t({ bn: 'পাতার আকার', en: 'Page size' })}>
              <label style={optionRowStyle}>
                <input type="radio" name="scan-pdf-size" value="a4" checked={pageSize === 'a4'} onChange={() => setPageSize('a4')} style={{ accentColor: '#0a3d2c', marginTop: 5 }} />
                <span>A4</span>
              </label>
              <label style={optionRowStyle}>
                <input type="radio" name="scan-pdf-size" value="letter" checked={pageSize === 'letter'} onChange={() => setPageSize('letter')} style={{ accentColor: '#0a3d2c', marginTop: 5 }} />
                <span>Letter</span>
              </label>
              <label style={optionRowStyle}>
                <input type="radio" name="scan-pdf-size" value="same" checked={pageSize === 'same'} onChange={() => setPageSize('same')} style={{ accentColor: '#0a3d2c', marginTop: 5 }} />
                <span>{t({ bn: 'ছবির আকারের মতো', en: 'Fit image' })}</span>
              </label>
            </div>
            <p style={optionGroupTitleStyle}>{t({ bn: 'ছবি বসানো', en: 'Fit' })}</p>
            <select id="scan-pdf-fit" style={inputStyle} value={fit} onChange={(e) => setFit(e.target.value as ImagePdfFit)} disabled={pageSize === 'same'}>
              <option value="fit">{t({ bn: 'ভেতরে ফিট করুন', en: 'Fit inside margins' })}</option>
              <option value="fill">{t({ bn: 'পাতা ভরে দিন', en: 'Fill the page' })}</option>
              <option value="original">{t({ bn: 'আসল আকারে', en: 'Original size' })}</option>
            </select>
            <p style={optionGroupTitleStyle}>{t({ bn: 'মার্জিন (মিমি)', en: 'Margin (mm)' })}</p>
            <input id="scan-pdf-margin" style={inputStyle} type="number" min="0" max="50" value={marginMm} onChange={(e) => setMarginMm(e.target.value)} disabled={pageSize === 'same'} />
            <p style={optionGroupTitleStyle}>{t({ bn: 'সব পাতায় একসাথে', en: 'Apply to all pages' })}</p>
            <ButtonRow>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0} onClick={() => setAllCleanup({ grayscale: true })}>
                {t({ bn: 'সবগুলো সাদা-কালো', en: 'All greyscale' })}
              </button>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0} onClick={() => setAllCleanup({ autoContrast: true })}>
                {t({ bn: 'সবগুলো অটো-কনট্রাস্ট', en: 'All auto-contrast' })}
              </button>
              <button type="button" style={smallButtonStyle} disabled={pages.length === 0} onClick={() => setAllCleanup({ grayscale: false, autoContrast: false })}>
                {t({ bn: 'রিসেট', en: 'Reset' })}
              </button>
            </ButtonRow>
            <p style={noteStyle}>{t({ bn: 'বাঁকা পাতা সোজা করা যায় না — পাতা যতটা সম্ভব সোজা করে ছবি তুলুন।', en: 'Pages cannot be straightened — hold each page as straight as you can when capturing.' })}</p>
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {pages.length > 0 ? (
          <div style={{ marginTop: 14 }}>
            <p style={noteStyle}>{t({ bn: 'প্রতিটি ছবি PDF-এর এক পাতা হবে। তীর চিহ্ন দিয়ে ক্রম বদলান, প্রতিটি পাতায় সাদা-কালো বা অটো-কনট্রাস্ট দিতে পারেন।', en: 'Each photo becomes one PDF page. Use the arrows to change the order; set greyscale or auto-contrast per page.' })}</p>
            <ol style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 8 }}>
              {pages.map((page, i) => (
                <li key={page.id} style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px', background: 'var(--surface)', flexWrap: 'wrap' }}>
                  <img src={page.dataUrl} alt={page.name} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, filter: page.grayscale ? 'grayscale(1)' : undefined }} />
                  <span style={{ fontSize: 14, flex: 1, minWidth: 120, wordBreak: 'break-word' }}>{t({ bn: `পাতা ${i + 1}`, en: `Page ${i + 1}` })} · {page.name} · {page.width}×{page.height}</span>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, cursor: 'pointer' }}>
                    <input type="checkbox" checked={page.grayscale} onChange={(e) => setCleanup(i, { grayscale: e.target.checked })} style={{ accentColor: '#0a3d2c' }} />
                    {t({ bn: 'সাদা-কালো', en: 'Greyscale' })}
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, cursor: 'pointer' }}>
                    <input type="checkbox" checked={page.autoContrast} onChange={(e) => setCleanup(i, { autoContrast: e.target.checked })} style={{ accentColor: '#0a3d2c' }} />
                    {t({ bn: 'অটো-কনট্রাস্ট', en: 'Auto-contrast' })}
                  </label>
                  <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t({ bn: 'ওপরে নিন', en: 'Move up' })} style={{ minHeight: 36, minWidth: 36, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)' }}>↑</button>
                  <button type="button" onClick={() => move(i, 1)} disabled={i === pages.length - 1} aria-label={t({ bn: 'নিচে নিন', en: 'Move down' })} style={{ minHeight: 36, minWidth: 36, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)' }}>↓</button>
                  <button type="button" onClick={() => setPages((prev) => prev.filter((_, j) => j !== i))} aria-label={t({ bn: 'সরান', en: 'Remove' })} style={{ minHeight: 36, minWidth: 36, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)' }}>✕</button>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {resultBlob ? (
              <div style={{ marginTop: 12 }}>
                <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('scan.pdf', resultBlob)} />
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'ক্যামেরা শুরু করুন (ফোনে পেছনের ক্যামেরা ব্যবহৃত হয়) অথবা পাতার ছবি ছেড়ে দিন — JPG, PNG, WebP বা HEIC।', en: 'Start the camera (the rear camera is used on phones) or drop photos of your pages — JPG, PNG, WebP or HEIC.' })}</li>
          <li>{t({ bn: 'প্রতিটি পাতা ক্যাপচার করুন — নিচের তালিকায় পাতার নম্বরসহ দেখা যাবে। প্রয়োজনে সাদা-কালো বা অটো-কনট্রাস্ট দিন, তীর চিহ্নে ক্রম বদলান, ভুল পাতা সরান।', en: 'Capture each page — they appear in the list below with page numbers. Add greyscale or auto-contrast if needed, change the order with the arrows, remove a wrong page.' })}</li>
          <li>{t({ bn: 'পাতার আকার, বসানো আর মার্জিন ঠিক করে "PDF হিসেবে সংরক্ষণ করুন" চাপুন।', en: 'Set the page size, fit and margin, then press "Save as PDF".' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'ফোনের ক্যামেরা বা ওয়েবক্যামকে ডকুমেন্ট স্ক্যানার বানায়: একের পর এক পাতা ক্যাপচার করুন বা আগের তোলা ছবি ছেড়ে দিন, সাজান, পরিষ্কার করুন, একটাই PDF সংরক্ষণ করুন। ছবি থেকে PDF বানানোর কাজটাই এর ভিত্তি — ক্যামেরা আর প্রতিটি পাতা পরিষ্কার করার সুবিধাটুকু নতুন। ক্যামেরা বন্ধ করলে বা পাতা ছাড়লে ক্যামেরা বন্ধ হয়ে যায়। আসল ছবি অপরিবর্তিত থাকে।', en: 'Turns your phone camera or webcam into a document scanner: capture page after page or drop photos you already took, arrange them, clean them up, save one PDF. It builds on the image-to-PDF work — the camera and per-page cleanup are what is new. The camera switches off when you stop it or leave the page. Your original photos stay unchanged.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ক্যামেরার অনুমতি না দিলে কী হবে?', en: 'What if camera permission is denied?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'কিছুই ভাঙে না — পরিষ্কার বার্তা দেখিয়ে ছবি ছাড়ার জায়গাটিই থাকে। ছবি দিয়ে PDF বানানো যায়, ক্যামেরা ছাড়াই।', en: 'Nothing breaks — a clear message is shown and the photo drop zone stays. You can make the PDF from photos, without a camera.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বাঁকা বা কোণাকুণি পাতা কি সোজা হবে?', en: 'Will a tilted or angled page be straightened?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — পাতা সোজা করার (perspective correction) সুবিধা এই টুলে নেই। পাতা যতটা সম্ভব সোজা করে, উপর থেকে ছবি তুলুন।', en: 'No — perspective correction is not in this tool. Hold the page as straight as you can and capture from above.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'PDF-এর লেখা কি খোঁজা যাবে?', en: 'Can the PDF text be searched?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — পাতাগুলো ছবি হিসেবে থাকে, তাই লেখা খোঁজা যায় না। লেখা পড়ার জন্য OCR লাগে, যা এই টুলে নেই।', en: 'No — the pages are pictures, so text cannot be searched. Reading the text needs OCR, which this tool does not have.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'অটো-কনট্রাস্ট কী করে?', en: 'What does auto-contrast do?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'পাতার সবচেয়ে গাঢ় ১% আর সবচেয়ে হালকা ১% বাদ দিয়ে বাকি আলো-অন্ধকার পুরো পরিসরে ছড়িয়ে দেয় — ফ্যাকাশে স্ক্যান অনেক সময় পরিষ্কার দেখায়।', en: 'It spreads the light and dark of the page across the full range, ignoring the darkest 1% and lightest 1% — a pale scan often looks clearer.' })}</p>
        </details>
      </div>
    </section>
  );
}
