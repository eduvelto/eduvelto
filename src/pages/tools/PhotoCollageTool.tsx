// Eduvelto — Photo Collage Maker tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1). 2–6 photos are
// composed on a canvas in the browser — nothing is uploaded.
import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { ToolSection } from './eduToolUi';
import { errorStyle, gridStyle, inputStyle, isOverLimit, labelStyle, noteStyle, PrivacyNote, resultStyle } from './toolShared';
import { canvasToBlob, formatBytes, loadImageFromFile } from '../../lib/tools/imageCanvas';
import { computeCollageLayout, type CollageLayoutName } from '../../lib/tools/photoCollage';

const LAYOUTS: { name: CollageLayoutName; bn: string; en: string; w: number; h: number }[] = [
  { name: 'grid2x2', bn: 'গ্রিড ২×২', en: 'Grid 2×2', w: 1000, h: 1000 },
  { name: 'grid3x2', bn: 'গ্রিড ৩×২', en: 'Grid 3×2', w: 1200, h: 800 },
  { name: 'grid2x3', bn: 'গ্রিড ২×৩', en: 'Grid 2×3', w: 800, h: 1200 },
  { name: 'sideBySide', bn: 'পাশাপাশি', en: 'Side by side', w: 1200, h: 400 },
  { name: 'verticalStrip', bn: 'উল্লম্ব সারি', en: 'Vertical strip', w: 400, h: 1200 },
  { name: 'bigPlus2', bn: '১ বড় + ২ ছোট', en: '1 big + 2 small', w: 1200, h: 800 },
];

/** Draw an image cover-fitting a rect (centre-cropped, no stretch). */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number): void {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

export function PhotoCollageTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [layout, setLayout] = useState<CollageLayoutName>('grid2x2');
  const [gap, setGap] = useState('10');
  const [bg, setBg] = useState('#ffffff');
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<{ width: number; height: number; size: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  function handleFiles(list: FileList | null): void {
    setResultUrl(null);
    setResultInfo(null);
    setError(null);
    if (!list) {
      setFiles([]);
      return;
    }
    const next = Array.from(list).slice(0, 6);
    if (next.some((f) => !f.type.startsWith('image/'))) {
      setFiles([]);
      setError('not-image');
      return;
    }
    if (next.some((f) => isOverLimit(f))) {
      setFiles([]);
      setError('too-big');
      return;
    }
    setFiles(next);
  }

  async function handleMake(): Promise<void> {
    if (files.length < 2) {
      setError('need-two');
      return;
    }
    const gapPx = Number(gap);
    if (!Number.isFinite(gapPx) || gapPx < 0 || gapPx > 100) {
      setError('bad-gap');
      return;
    }
    const spec = LAYOUTS.find((l) => l.name === layout) ?? LAYOUTS[0];
    setBusy(true);
    setError(null);
    setResultUrl(null);
    setResultInfo(null);
    try {
      const { rects } = computeCollageLayout(files.length, layout, spec.w, spec.h, gapPx);
      const canvas = document.createElement('canvas');
      canvas.width = spec.w;
      canvas.height = spec.h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no context');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, spec.w, spec.h);
      const images = await Promise.all(files.map((f) => loadImageFromFile(f)));
      images.forEach((img, i) => {
        const r = rects[i];
        if (r) drawCover(ctx, img, r.x, r.y, r.width, r.height);
      });
      const blob = await canvasToBlob(canvas, format, 0.92);
      setResultInfo({ width: spec.w, height: spec.h, size: blob.size });
      setResultUrl(URL.createObjectURL(blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolSection
      id="photo-collage-title"
      titleBn="ছবির কোলাজ বানান"
      titleEn="Photo Collage Maker"
      descBn="২–৬টি ছবি বেছে লেআউট দিন — একটাই কোলাজ ছবি বানান। ছবি আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
      descEn="Pick 2–6 photos and a layout to make one collage image. Photos stay on your device and are never uploaded."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="collage-files">{t({ bn: 'ছবিগুলো (২–৬টি)', en: 'Photos (2–6)' })}</label>
          <input id="collage-files" style={inputStyle} type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} />
          {files.length > 0 ? (
            <p style={noteStyle}>{t({ bn: `${files.length}টি ছবি বাছা হয়েছে`, en: `${files.length} photo(s) selected` })}</p>
          ) : null}
        </div>
        <div>
          <label style={labelStyle} htmlFor="collage-layout">{t({ bn: 'লেআউট', en: 'Layout' })}</label>
          <select id="collage-layout" style={inputStyle} value={layout} onChange={(e) => setLayout(e.target.value as CollageLayoutName)}>
            {LAYOUTS.map((l) => (
              <option key={l.name} value={l.name}>{t({ bn: l.bn, en: l.en })}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="collage-gap">{t({ bn: 'ফাঁক (পিক্সেল)', en: 'Gap (pixels)' })}</label>
          <input id="collage-gap" style={inputStyle} type="number" min="0" max="100" value={gap} onChange={(e) => setGap(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="collage-bg">{t({ bn: 'পেছনের রং', en: 'Background colour' })}</label>
          <input id="collage-bg" style={{ ...inputStyle, padding: 4 }} type="color" value={bg} onChange={(e) => setBg(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="collage-format">{t({ bn: 'ফরম্যাট', en: 'Format' })}</label>
          <select id="collage-format" style={inputStyle} value={format} onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/png')}>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleMake()} loading={busy} disabled={files.length < 2}>
          {t({ bn: 'কোলাজ বানান', en: 'Make collage' })}
        </Button>
      </div>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'শুধু ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose image files only (JPG, PNG, WebP or similar).' })
            : error === 'too-big'
              ? t({ bn: 'একটি ফাইল ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'A file is over 10 MB — choose a smaller file.' })
              : error === 'need-two'
                ? t({ bn: 'কোলাজের জন্য অন্তত ২টি ছবি লাগবে।', en: 'A collage needs at least 2 photos.' })
                : error === 'bad-gap'
                  ? t({ bn: 'ফাঁক ০–১০০ পিক্সেলের মধ্যে দিন।', en: 'Gap must be between 0 and 100 pixels.' })
                  : t({ bn: 'কোলাজ বানানো যায়নি — ফাইলগুলো নষ্ট বা অসমর্থিত হতে পারে।', en: 'Could not make the collage — the files may be corrupt or unsupported.' })}
        </p>
      ) : null}
      {resultUrl && resultInfo ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'ফলাফল: ', en: 'Result: ' })}
              {resultInfo.width}×{resultInfo.height}
              {t({ bn: ' পিক্সেল • ', en: ' px • ' })}
              {formatBytes(resultInfo.size)}
            </strong>
          </p>
          <img src={resultUrl} alt={t({ bn: 'কোলাজের প্রিভিউ', en: 'Collage preview' })} style={{ display: 'block', maxWidth: '100%', marginTop: 12, borderRadius: 8, border: '1px solid var(--line)' }} />
          <a ref={downloadRef} href={resultUrl} download={format === 'image/png' ? 'collage.png' : 'collage.jpg'} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
      <PrivacyNote />
    </ToolSection>
  );
}
