// Eduvelto — Image to PDF tool UI (Batch 3, 27 Nov 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/textPdf.ts (jsPDF, lazy).
// JPG, PNG and WebP are accepted; WebP is converted through canvas
// first because jsPDF embeds JPEG/PNG only.
// Depth batch 17 Dec 2026: drag-and-drop / paste, per-image rotate
// (90° steps, applied through canvas at build time), sort by name,
// clear-all, output filename, build progress, Bangla-digit margin
// with honest validation, HEIC-specific error, and stale results
// invalidated whenever images or options change.

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildImagesPdf, type ImagePdfFit, type ImagePdfPageSize, type PdfImageInput } from '../../lib/tools/textPdf';
import { convertImage, fileToDataUrl, realImageDeps } from '../../lib/tools/imageConvert';
import { isHeicInput } from '../../lib/tools/imageFormatConverter';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import {
  cardStyle, errorStyle, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, PrivacyNote, resultStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';

interface PickedImage extends PdfImageInput {
  name: string;
  bytes: number;
  /** Clockwise rotation in degrees: 0 | 90 | 180 | 270. */
  rotation: number;
}

/** Rotate a data-URL image by quarter turns through canvas. */
async function rotateDataUrl(img: PickedImage): Promise<PdfImageInput> {
  if (img.rotation % 360 === 0) return { dataUrl: img.dataUrl, width: img.width, height: img.height };
  const el = new Image();
  await new Promise<void>((resolve, reject) => {
    el.onload = () => resolve();
    el.onerror = () => reject(new Error('unreadable'));
    el.src = img.dataUrl;
  });
  const swap = img.rotation % 180 !== 0;
  const canvas = document.createElement('canvas');
  canvas.width = swap ? img.height : img.width;
  canvas.height = swap ? img.width : img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no canvas context');
  const isPng = img.dataUrl.startsWith('data:image/png');
  if (!isPng) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((img.rotation * Math.PI) / 180);
  ctx.drawImage(el, -img.width / 2, -img.height / 2);
  return {
    dataUrl: canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.92),
    width: canvas.width,
    height: canvas.height,
  };
}

export function ImageToPdfTool() {
  const { t, lang } = useLanguage();
  const [images, setImages] = useState<PickedImage[]>([]);
  const [pageSize, setPageSize] = useState<ImagePdfPageSize>('a4');
  const [fit, setFit] = useState<ImagePdfFit>('fit');
  const [marginMm, setMarginMm] = useState('13');
  const [outName, setOutName] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  const [resultPages, setResultPages] = useState(0);
  const [resultName, setResultName] = useState('images.pdf');
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const resultUrlRef = useRef<string | null>(null);

  function clearResult(): void {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = null;
    setResultUrl(null);
    setResultPages(0);
  }
  useEffect(() => () => {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
  }, []);

  async function handleFiles(list: FileList | File[] | null): Promise<void> {
    setError(null);
    if (!list || list.length === 0) return;
    clearResult();
    const picked: PickedImage[] = [...images];
    for (const file of Array.from(list)) {
      if (isHeicInput(file)) { setError('heic'); continue; }
      if (!file.type.startsWith('image/')) { setError('not-image'); continue; }
      if (isOverLimit(file)) { setError('too-big'); continue; }
      try {
        let dataUrl: string;
        let dims: { width: number; height: number };
        if (file.type === 'image/jpeg' || file.type === 'image/png') {
          dataUrl = await fileToDataUrl(file);
          const img = new Image();
          dims = await new Promise((resolve, reject) => {
            img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
            img.onerror = () => reject(new Error('unreadable'));
            img.src = dataUrl;
          });
        } else {
          const converted = await convertImage(file, { format: 'image/jpeg', quality: 0.92 }, realImageDeps());
          dataUrl = await fileToDataUrl(converted.blob);
          dims = { width: converted.width, height: converted.height };
        }
        picked.push({ dataUrl, width: dims.width, height: dims.height, name: file.name, bytes: file.size, rotation: 0 });
      } catch {
        setError('unreadable');
      }
    }
    setImages(picked);
  }

  function move(index: number, dir: -1 | 1): void {
    clearResult();
    setImages((prev) => {
      const next = [...prev];
      const j = index + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  }

  async function handleBuild(): Promise<void> {
    if (images.length === 0) return;
    const margin = parseLocalizedNumber(marginMm);
    if (pageSize !== 'same' && (margin === null || margin < 0 || margin > 50)) {
      setError('bad-margin');
      return;
    }
    setBusy(true); setError(null); clearResult();
    setProgress({ done: 0, total: images.length });
    try {
      const inputs: PdfImageInput[] = [];
      for (const img of images) inputs.push(await rotateDataUrl(img));
      const blob = await buildImagesPdf(inputs, {
        pageSize,
        fit,
        marginMm: pageSize === 'same' ? undefined : (margin ?? undefined),
        onProgress: (done, total) => setProgress({ done, total }),
      });
      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setResultBytes(blob.size);
      setResultPages(images.length);
      setResultName(sanitizePdfFileName(outName, 'images.pdf'));
      setResultUrl(url);
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  const totalBytes = images.reduce((sum, img) => sum + img.bytes, 0);
  const smallBtn = { minHeight: 36, minWidth: 36, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', cursor: 'pointer' } as const;

  return (
    <section
      className="ev-card"
      style={cardStyle}
      aria-labelledby="image-to-pdf-title"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); void handleFiles(e.dataTransfer.files); }}
      onPaste={(e) => { if (e.clipboardData.files.length > 0) void handleFiles(e.clipboardData.files); }}
    >
      <div style={heroStyle}>
        <h2 id="image-to-pdf-title" style={heroTitleStyle}>{t({ bn: 'ছবি থেকে পিডিএফ', en: 'Image to PDF' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'এক বা একাধিক ছবি থেকে PDF ফাইল তৈরি করুন।', en: 'Turn one or more images into a PDF file.' })}</p>
        <span style={trustChipStyle}>{t({ bn: 'JPG / PNG / WebP', en: 'JPG / PNG / WebP' })}</span>
      </div>
      <div>
        <label style={labelStyle} htmlFor="img-pdf-files">{t({ bn: 'ছবি (একাধিক বাছা যায়)', en: 'Images (you can pick several)' })}</label>
        <input id="img-pdf-files" style={inputStyle} type="file" accept="image/*" multiple onChange={(e) => void handleFiles(e.target.files)} />
        <p style={noteStyle}>{t({ bn: 'ছবি টেনে এখানে ছাড়া বা পেস্টও করা যায়।', en: 'You can also drag images here or paste them.' })}</p>
      </div>
      {images.length > 0 ? (
        <div style={{ marginTop: 14 }}>
          <p style={noteStyle}>{t({ bn: 'প্রতিটি ছবি PDF-এর এক পাতা হবে। তীর চিহ্ন দিয়ে ক্রম বদলান, ⟳ দিয়ে ছবি ঘোরান। চওড়া ছবি হলে পাতা নিজে থেকেই আড়াআড়ি (landscape) হয়।', en: 'Each image becomes one PDF page. Use the arrows to change the order and ⟳ to rotate an image. A wide image gets a landscape page automatically.' })}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
            <button type="button" style={{ ...smallBtn, padding: '0 12px' }} onClick={() => { clearResult(); setImages((prev) => [...prev].sort((a, b) => a.name.localeCompare(b.name))); }}>
              {t({ bn: 'নাম অনুযায়ী সাজান (A–Z)', en: 'Sort by name (A–Z)' })}
            </button>
            <button type="button" style={{ ...smallBtn, padding: '0 12px' }} onClick={() => { clearResult(); setImages([]); setError(null); }}>
              {t({ bn: 'সব সরান', en: 'Clear all' })}
            </button>
          </div>
          <ol style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 8 }}>
            {images.map((img, i) => (
              <li key={`${img.name}-${i}`} style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid var(--line)', borderRadius: 8, padding: '8px 10px', background: 'var(--surface)', flexWrap: 'wrap' }}>
                <img src={img.dataUrl} alt={img.name} style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 6, transform: `rotate(${img.rotation}deg)` }} />
                <span style={{ fontSize: 14, flex: 1, minWidth: 120, wordBreak: 'break-word' }}>
                  {img.name} · {img.rotation % 180 !== 0 ? `${img.height}×${img.width}` : `${img.width}×${img.height}`}
                  {img.rotation !== 0 ? ` · ${img.rotation}°` : ''}
                </span>
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t({ bn: 'ওপরে নিন', en: 'Move up' })} style={smallBtn}>↑</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === images.length - 1} aria-label={t({ bn: 'নিচে নিন', en: 'Move down' })} style={smallBtn}>↓</button>
                <button
                  type="button"
                  onClick={() => { clearResult(); setImages((prev) => prev.map((p, j) => (j === i ? { ...p, rotation: (p.rotation + 90) % 360 } : p))); }}
                  aria-label={t({ bn: 'ছবি ঘোরান', en: 'Rotate image' })}
                  style={smallBtn}
                >⟳</button>
                <button type="button" onClick={() => { clearResult(); setImages((prev) => prev.filter((_, j) => j !== i)); }} aria-label={t({ bn: 'সরান', en: 'Remove' })} style={smallBtn}>✕</button>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 14 }}>
        <div>
          <label style={labelStyle} htmlFor="img-pdf-size">{t({ bn: 'পাতার আকার', en: 'Page size' })}</label>
          <select id="img-pdf-size" style={inputStyle} value={pageSize} onChange={(e) => { setPageSize(e.target.value as ImagePdfPageSize); clearResult(); }}>
            <option value="a4">A4</option>
            <option value="letter">Letter</option>
            <option value="same">{t({ bn: 'ছবির আকারের মতো', en: 'Same as image' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="img-pdf-fit">{t({ bn: 'ছবি বসানো', en: 'Fit' })}</label>
          <select id="img-pdf-fit" style={inputStyle} value={fit} onChange={(e) => { setFit(e.target.value as ImagePdfFit); clearResult(); }}>
            <option value="fit">{t({ bn: 'ভেতরে ফিট করুন', en: 'Fit inside margins' })}</option>
            <option value="fill">{t({ bn: 'পাতা ভরে দিন', en: 'Fill the page' })}</option>
            <option value="original">{t({ bn: 'আসল আকারে', en: 'Original size' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="img-pdf-margin">{t({ bn: 'মার্জিন (মিমি)', en: 'Margin (mm)' })}</label>
          <input id="img-pdf-margin" style={inputStyle} type="text" inputMode="decimal" value={marginMm} onChange={(e) => { setMarginMm(e.target.value); clearResult(); }} disabled={pageSize === 'same'} />
          <p style={noteStyle}>
            {pageSize === 'same'
              ? t({ bn: 'ছবির আকারের মতো পাতায় মার্জিন থাকে না।', en: 'Same-as-image pages have no margin.' })
              : t({ bn: 'পাতার চারপাশে ফাঁকা জায়গা — ০ থেকে ৫০ মিমি, ডিফল্ট ১৩ মিমি। বাংলা সংখ্যাও চলবে।', en: 'Blank space around the page — 0 to 50 mm, default 13 mm. Bangla digits work too.' })}
          </p>
        </div>
        <div>
          <label style={labelStyle} htmlFor="img-pdf-name">{t({ bn: 'PDF-এর নাম', en: 'PDF name' })}</label>
          <input id="img-pdf-name" style={inputStyle} type="text" value={outName} placeholder="images" onChange={(e) => { setOutName(e.target.value); clearResult(); }} />
          <p style={noteStyle}>{t({ bn: 'ফাঁকা রাখলে নাম হবে images.pdf।', en: 'Leave blank for images.pdf.' })}</p>
        </div>
      </div>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleBuild()} loading={busy} disabled={images.length === 0}>
          {t({ bn: 'পিডিএফ বানান', en: 'Make PDF' })}
        </Button>
        {progress ? (
          <p style={noteStyle} role="status">
            {t({ bn: `পিডিএফ হচ্ছে: পাতা ${progress.done}/${progress.total}`, en: `Building PDF: page ${progress.done}/${progress.total}` })}
          </p>
        ) : null}
      </div>
      <PrivacyNote />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image' ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
            : error === 'heic' ? t({ bn: 'HEIC/HEIF ছবি এখানে খোলে না — আগে HEIC থেকে JPG টুলে JPG বানিয়ে নিন।', en: 'HEIC/HEIF photos do not open here — convert them to JPG with the HEIC to JPG tool first.' })
            : error === 'too-big' ? t({ bn: 'একটি ছবি ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'One image is over 10 MB — choose a smaller image.' })
            : error === 'bad-margin' ? t({ bn: 'মার্জিন ০ থেকে ৫০ মিমির মধ্যে একটি সংখ্যা লিখুন।', en: 'Enter a margin number between 0 and 50 mm.' })
            : error === 'unreadable' ? t({ bn: 'একটি ছবি পড়া যায়নি — ফাইলটি নষ্ট বা অসমর্থিত হতে পারে।', en: 'One image could not be read — it may be corrupt or unsupported.' })
            : t({ bn: 'পিডিএফ বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the PDF — please try again.' })}
        </p>
      ) : null}
      {resultUrl ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'পিডিএফের পাতা', en: 'PDF pages' })}</p>
          <p style={headlineStyle}>{resultPages}</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'ছবির সংখ্যা', en: 'Images' })} value={resultPages} />
            <Tile label={t({ bn: 'ছবির মোট আকার', en: 'Total image size' })} value={`${(totalBytes / 1024 / 1024).toFixed(2)} MB`} />
            <Tile label={t({ bn: 'পিডিএফের আকার', en: 'PDF size' })} value={`${(resultBytes / 1024).toFixed(1)} KB`} />
          </div>
          <p style={noteStyle}>{resultName}</p>
          <a ref={downloadRef} href={resultUrl} download={resultName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </section>
  );
}
