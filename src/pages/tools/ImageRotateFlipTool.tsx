// Eduvelto — Image Rotate & Flip tool UI (Batch 3, 27 Nov 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/imageConvert.ts (canvas).
// Live preview redraws on every rotate/flip change.
// Depth-4 (17 Dec 2026): drag/drop + paste, clear/reset orientation,
// stale-result invalidation (the result tile previously showed the
// live rotation next to an old download), quality choice, empty-MIME
// acceptance, honest HEIC error, before/after size + dimensions.

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  computeRotatedDimensions, convertImage, realImageDeps, type ImageMime,
} from '../../lib/tools/imageConvert';
import {
  cardStyle, fmtBytes, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, previewStyle, PrivacyNote, resultStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';
import {
  ClearButton, DropArea, ImageErrorText, isAcceptedImage, isHeicLike,
  imageOutputName, localNum, QualityField, usePasteFiles, type ImageToolError,
} from './imageToolShared';

interface ResultInfo {
  width: number;
  height: number;
  bytes: number;
  rotate: number;
  flipH: boolean;
  flipV: boolean;
  format: ImageMime;
}

export function ImageRotateFlipTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [rotate, setRotate] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [format, setFormat] = useState<ImageMime>('image/jpeg');
  const [quality, setQuality] = useState(0.92);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ImageToolError>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [result, setResult] = useState<ResultInfo | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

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
    setRotate(0); setFlipH(false); setFlipV(false);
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
    setFormat('image/jpeg');
    setQuality(0.92);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function resetOrientation(): void {
    invalidate();
    setRotate(0); setFlipH(false); setFlipV(false);
  }

  // Live preview with the same transform the download uses.
  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    const { width, height } = computeRotatedDimensions(imgEl.naturalWidth, imgEl.naturalHeight, rotate);
    const canvas = canvasRef.current;
    const scale = Math.min(1, 480 / Math.max(width, height));
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate((rotate * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(imgEl, -imgEl.naturalWidth * scale / 2, -imgEl.naturalHeight * scale / 2, imgEl.naturalWidth * scale, imgEl.naturalHeight * scale);
    ctx.restore();
  }, [imgEl, rotate, flipH, flipV]);

  async function handleApply(): Promise<void> {
    if (!file) return;
    setBusy(true); setError(null); invalidate();
    try {
      const out = await convertImage(file, { format, quality, rotateDeg: rotate, flipH, flipV }, realImageDeps());
      setResult({
        width: out.width, height: out.height, bytes: out.blob.size,
        rotate, flipH, flipV, format,
      });
      setResultUrl(URL.createObjectURL(out.blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
  const dims = (w: number, h: number) => `${localNum(lang, w)}×${localNum(lang, h)}`;
  const actionButton = (active: boolean) => ({
    minHeight: 44,
    padding: '8px 16px',
    borderRadius: 8,
    border: active ? '2px solid var(--brand-green, #0a3d2c)' : '1px solid var(--line)',
    background: 'var(--surface)',
    color: 'var(--heading)',
    fontWeight: 600,
    cursor: 'pointer',
  });

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="image-rotate-flip-title">
      <div style={heroStyle}>
        <h2 id="image-rotate-flip-title" style={heroTitleStyle}>{t({ bn: 'ছবি ঘোরানো ও উল্টানো', en: 'Image Rotate & Flip' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'ছবি ঘোরান বা আয়নার মতো উল্টে সোজা করুন।', en: 'Rotate an image or flip it like a mirror to fix its orientation.' })}</p>
        <span style={trustChipStyle}>{t({ bn: 'লাইভ প্রিভিউ', en: 'Live preview' })}</span>
      </div>
      <DropArea onFiles={(files) => handleFile(files[0] ?? null)}>
        <label style={labelStyle} htmlFor="rotate-file">{t({ bn: 'ছবির ফাইল', en: 'Image file' })}</label>
        <input id="rotate-file" ref={fileInputRef} style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
        {file ? (
          <p style={noteStyle} role="status">
            {file.name} — {fmtBytes(file.size)}
            {imgEl ? ` · ${dims(imgEl.naturalWidth, imgEl.naturalHeight)}` : ''}
          </p>
        ) : null}
      </DropArea>
      {imgEl ? (
        <>
          <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" onClick={() => { invalidate(); setRotate((r) => (r + 90) % 360); }} style={actionButton(false)}>{t({ bn: '↻ ৯০° ডানে ঘোরান', en: '↻ Rotate 90° right' })}</button>
            <button type="button" onClick={() => { invalidate(); setRotate((r) => (r + 270) % 360); }} style={actionButton(false)}>{t({ bn: '↺ ৯০° বামে ঘোরান', en: '↺ Rotate 90° left' })}</button>
            <button type="button" onClick={() => { invalidate(); setFlipH((v) => !v); }} aria-pressed={flipH} style={actionButton(flipH)}>{t({ bn: '↔ আড়াআড়ি উল্টান', en: '↔ Flip horizontal' })}</button>
            <button type="button" onClick={() => { invalidate(); setFlipV((v) => !v); }} aria-pressed={flipV} style={actionButton(flipV)}>{t({ bn: '↕ লম্বালম্বি উল্টান', en: '↕ Flip vertical' })}</button>
            <button type="button" onClick={resetOrientation} style={actionButton(false)}>{t({ bn: 'আগের অবস্থায় ফেরান', en: 'Reset orientation' })}</button>
          </div>
          <canvas ref={canvasRef} style={previewStyle} role="img" aria-label={t({ bn: 'ঘোরানো ছবির প্রিভিউ', en: 'Preview of the rotated image' })} />
          <p style={noteStyle} role="status">
            {t({ bn: 'ঘোরানো: ', en: 'Rotation: ' })}{localNum(lang, rotate)}°
            {' · '}
            {t({ bn: 'আড়াআড়ি: ', en: 'Flipped horizontal: ' })}{flipH ? t({ bn: 'হ্যাঁ', en: 'Yes' }) : t({ bn: 'না', en: 'No' })}
            {' · '}
            {t({ bn: 'লম্বালম্বি: ', en: 'Flipped vertical: ' })}{flipV ? t({ bn: 'হ্যাঁ', en: 'Yes' }) : t({ bn: 'না', en: 'No' })}
            {' · '}
            {t({ bn: 'নতুন আকার: ', en: 'New size: ' })}
            {(() => { const d = computeRotatedDimensions(imgEl.naturalWidth, imgEl.naturalHeight, rotate); return dims(d.width, d.height); })()}
          </p>
          <div style={{ marginTop: 12 }}>
            <label style={labelStyle} htmlFor="rotate-format">{t({ bn: 'আউটপুট ফরম্যাট', en: 'Output format' })}</label>
            <select id="rotate-format" style={inputStyle} value={format} onChange={(e) => { invalidate(); setFormat(e.target.value as ImageMime); }}>
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>
          {format !== 'image/png' ? (
            <QualityField id="rotate-quality" quality={quality} onChange={(q) => { invalidate(); setQuality(q); }} />
          ) : null}
        </>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleApply()} loading={busy} disabled={!file}>
          {t({ bn: 'প্রয়োগ করে ডাউনলোডের জন্য তৈরি করুন', en: 'Apply & prepare download' })}
        </Button>
        {file ? <ClearButton onClear={handleClear} /> : null}
      </div>
      <PrivacyNote />
      <ImageErrorText error={error} failedBn="ঘোরানো যায়নি — আবার চেষ্টা করুন।" failedEn="Could not rotate — please try again." />
      {resultUrl && result ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'নতুন ছবি', en: 'New image' })}</p>
          <p style={headlineStyle}>{dims(result.width, result.height)}</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'মূল আকার', en: 'Original' })} value={imgEl ? dims(imgEl.naturalWidth, imgEl.naturalHeight) : '—'} />
            <Tile label={t({ bn: 'ঘোরানো', en: 'Rotation' })} value={`${localNum(lang, result.rotate)}°`} />
            <Tile label={t({ bn: 'আগের ফাইলের আকার', en: 'Original file size' })} value={file ? fmtBytes(file.size) : '—'} />
            <Tile label={t({ bn: 'নতুন ফাইলের আকার', en: 'New file size' })} value={fmtBytes(result.bytes)} />
          </div>
          <a ref={downloadRef} href={resultUrl} download={file ? imageOutputName(file.name, '-rotated', ext) : `rotated.${ext}`} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </section>
  );
}
