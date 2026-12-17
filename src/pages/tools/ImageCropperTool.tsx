// Eduvelto — Image Cropper tool UI (Batch 3, 27 Nov 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/imageConvert.ts (canvas).
// Crop is chosen with sliders (fractions of the image) + ratio presets;
// the preview canvas redraws live as the sliders move.
// Depth-4 (17 Dec 2026): presets use the photo's real aspect ratio
// (cropForAspectRatio), drag/drop + paste, clear/reset, stale-result
// invalidation on any option change, WebP + quality choice, empty-MIME
// acceptance, honest HEIC error, before/after size + dimensions.

import { useEffect, useRef, useState, type ReactElement } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  computeCropRect, convertImage, cropForAspectRatio, realImageDeps, type ImageMime,
} from '../../lib/tools/imageConvert';
import {
  cardStyle, fmtBytes, gridStyle, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, previewStyle, PrivacyNote, resultStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';
import {
  ClearButton, DropArea, ImageErrorText, isAcceptedImage, isHeicLike,
  imageOutputName, localNum, QualityField, usePasteFiles, type ImageToolError,
} from './imageToolShared';

interface Crop { x: number; y: number; w: number; h: number; }

const DEFAULT_CROP: Crop = { x: 0.1, y: 0.1, w: 0.8, h: 0.8 };

const PRESETS: { id: string; bn: string; en: string; ratio: number | null }[] = [
  { id: 'square', bn: 'বর্গ (১:১)', en: 'Square (1:1)', ratio: 1 },
  { id: 'wide', bn: 'চওড়া (১৬:৯)', en: 'Wide (16:9)', ratio: 16 / 9 },
  { id: 'tall', bn: 'লম্বা (৯:১৬)', en: 'Tall (9:16)', ratio: 9 / 16 },
  { id: 'photo', bn: 'ছবি (৪:৩)', en: 'Photo (4:3)', ratio: 4 / 3 },
  { id: 'center', bn: 'মাঝের অংশ', en: 'Centre', ratio: null },
];

export function ImageCropperTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [crop, setCrop] = useState<Crop>(DEFAULT_CROP);
  const [format, setFormat] = useState<ImageMime>('image/jpeg');
  const [quality, setQuality] = useState(0.92);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ImageToolError>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [result, setResult] = useState<{ width: number; height: number; bytes: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  /** Any option change makes a previous result stale — drop it. */
  function invalidate(): void {
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setResult(null);
  }

  function handleFile(next: File | null): void {
    invalidate();
    setError(null);
    setImgEl(null);
    if (!next) { setFile(null); return; }
    if (isHeicLike(next)) { setFile(null); setError('heic'); return; }
    if (!isAcceptedImage(next)) { setFile(null); setError('not-image'); return; }
    if (isOverLimit(next)) { setFile(null); setError('too-big'); return; }
    setFile(next);
    const url = URL.createObjectURL(next);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); setImgEl(img); };
    img.onerror = () => { URL.revokeObjectURL(url); setFile(null); setError('unreadable'); };
    img.src = url;
  }

  usePasteFiles((files) => handleFile(files[0] ?? null));

  function handleClear(): void {
    handleFile(null);
    setCrop(DEFAULT_CROP);
    setFormat('image/jpeg');
    setQuality(0.92);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function applyPreset(ratio: number | null): void {
    invalidate();
    if (ratio === null || !imgEl) {
      setCrop({ x: 0.25, y: 0.25, w: 0.5, h: 0.5 });
      return;
    }
    setCrop(cropForAspectRatio(imgEl.naturalWidth, imgEl.naturalHeight, ratio));
  }

  function updateCrop(next: Crop): void {
    invalidate();
    setCrop(next);
  }

  // Live preview: draw the cropped region on the canvas.
  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    try {
      const rect = computeCropRect(imgEl.naturalWidth, imgEl.naturalHeight, crop);
      const canvas = canvasRef.current;
      const scale = Math.min(1, 480 / rect.w);
      canvas.width = Math.max(1, Math.round(rect.w * scale));
      canvas.height = Math.max(1, Math.round(rect.h * scale));
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.drawImage(imgEl, rect.x, rect.y, rect.w, rect.h, 0, 0, canvas.width, canvas.height);
    } catch {
      // Invalid crop while sliders move — the convert step validates.
    }
  }, [imgEl, crop]);

  async function handleCrop(): Promise<void> {
    if (!file) return;
    setBusy(true); setError(null); invalidate();
    try {
      const out = await convertImage(file, { format, quality, crop }, realImageDeps());
      setResult({ width: out.width, height: out.height, bytes: out.blob.size });
      setResultUrl(URL.createObjectURL(out.blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  function slider(id: string, labelBn: string, labelEn: string, value: number, onChange: (v: number) => void): ReactElement {
    return (
      <div>
        <label style={labelStyle} htmlFor={id}>
          {t({ bn: labelBn, en: labelEn })}: {localNum(lang, Math.round(value * 100))}%
        </label>
        <input id={id} style={{ ...inputStyle, padding: 0 }} type="range" min="0" max="1" step="0.01" value={value} onChange={(e) => onChange(Number(e.target.value))} />
      </div>
    );
  }

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
  const dims = (w: number, h: number) => `${localNum(lang, w)}×${localNum(lang, h)}`;

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="image-cropper-title">
      <div style={heroStyle}>
        <h2 id="image-cropper-title" style={heroTitleStyle}>{t({ bn: 'ছবি ক্রপার', en: 'Image Cropper' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'ছবির অপ্রয়োজনীয় অংশ কেটে নির্দিষ্ট অংশটুকু রাখুন।', en: 'Cut away unwanted parts of an image and keep only the part you need.' })}</p>
        <span style={trustChipStyle}>{t({ bn: 'লাইভ প্রিভিউ', en: 'Live preview' })}</span>
      </div>
      <DropArea onFiles={(files) => handleFile(files[0] ?? null)}>
        <label style={labelStyle} htmlFor="crop-file">{t({ bn: 'ছবির ফাইল', en: 'Image file' })}</label>
        <input id="crop-file" ref={fileInputRef} style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
        {file ? (
          <p style={noteStyle} role="status">
            {file.name} — {fmtBytes(file.size)}
            {imgEl ? ` · ${dims(imgEl.naturalWidth, imgEl.naturalHeight)}` : ''}
          </p>
        ) : null}
      </DropArea>
      {imgEl ? (
        <>
          <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label={t({ bn: 'আকারের অনুপাত', en: 'Aspect ratio presets' })}>
            {PRESETS.map((p) => (
              <button key={p.id} type="button" onClick={() => applyPreset(p.ratio)} style={{ minHeight: 44, padding: '8px 14px', borderRadius: 999, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontWeight: 600, cursor: 'pointer' }}>
                {t({ bn: p.bn, en: p.en })}
              </button>
            ))}
          </div>
          <div style={gridStyle}>
            {slider('crop-x', 'বাম থেকে', 'From left', crop.x, (v) => updateCrop({ ...crop, x: Math.min(v, 1 - crop.w) }))}
            {slider('crop-y', 'ওপর থেকে', 'From top', crop.y, (v) => updateCrop({ ...crop, y: Math.min(v, 1 - crop.h) }))}
            {slider('crop-w', 'প্রস্থ', 'Width', crop.w, (v) => updateCrop({ ...crop, w: Math.max(0.05, Math.min(v, 1 - crop.x)) }))}
            {slider('crop-h', 'উচ্চতা', 'Height', crop.h, (v) => updateCrop({ ...crop, h: Math.max(0.05, Math.min(v, 1 - crop.y)) }))}
          </div>
          <canvas ref={canvasRef} style={previewStyle} role="img" aria-label={t({ bn: 'ক্রপের প্রিভিউ', en: 'Crop preview' })} />
          <p style={noteStyle} role="status">
            {t({ bn: 'মূল ছবি: ', en: 'Original: ' })}{dims(imgEl.naturalWidth, imgEl.naturalHeight)}
            {' · '}
            {t({ bn: 'ক্রপের পর: ', en: 'After crop: ' })}
            {(() => { try { const r = computeCropRect(imgEl.naturalWidth, imgEl.naturalHeight, crop); return dims(r.w, r.h); } catch { return '—'; } })()}
          </p>
          <div style={{ marginTop: 12 }}>
            <label style={labelStyle} htmlFor="crop-format">{t({ bn: 'আউটপুট ফরম্যাট', en: 'Output format' })}</label>
            <select id="crop-format" style={inputStyle} value={format} onChange={(e) => { invalidate(); setFormat(e.target.value as ImageMime); }}>
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>
          {format !== 'image/png' ? (
            <QualityField id="crop-quality" quality={quality} onChange={(q) => { invalidate(); setQuality(q); }} />
          ) : null}
        </>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleCrop()} loading={busy} disabled={!file}>
          {t({ bn: 'ক্রপ করুন', en: 'Crop image' })}
        </Button>
        {file ? <ClearButton onClear={handleClear} /> : null}
      </div>
      <PrivacyNote />
      <ImageErrorText error={error} failedBn="ক্রপ করা যায়নি — আবার চেষ্টা করুন।" failedEn="Could not crop — please try again." />
      {resultUrl && result ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'ক্রপ করা ছবি', en: 'Cropped image' })}</p>
          <p style={headlineStyle}>{dims(result.width, result.height)}</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'মূল আকার', en: 'Original' })} value={imgEl ? dims(imgEl.naturalWidth, imgEl.naturalHeight) : '—'} />
            <Tile label={t({ bn: 'নতুন আকার', en: 'New size' })} value={dims(result.width, result.height)} />
            <Tile label={t({ bn: 'আগের ফাইলের আকার', en: 'Original file size' })} value={file ? fmtBytes(file.size) : '—'} />
            <Tile label={t({ bn: 'নতুন ফাইলের আকার', en: 'New file size' })} value={fmtBytes(result.bytes)} />
          </div>
          <a ref={downloadRef} href={resultUrl} download={file ? imageOutputName(file.name, '-cropped', ext) : `cropped.${ext}`} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </section>
  );
}
