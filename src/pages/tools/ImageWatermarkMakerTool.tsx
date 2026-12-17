// Eduvelto — Image Watermark Maker tool UI (Batch 3, 27 Nov 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Geometry in src/lib/tools/imageWatermark.ts; canvas drawing here.
// Text watermark only — the UI and guide say so plainly (no logo
// upload promise).
// Depth-4 (17 Dec 2026): font-size slider (the guide already
// promised one), long text shrinks to fit instead of running off
// the sides, one shared draw path for preview + full-size export,
// drag/drop + paste, clear/reset, stale-result invalidation,
// WebP + quality, empty-MIME acceptance, honest HEIC error,
// before/after sizes.

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import type { ImageMime } from '../../lib/tools/imageConvert';
import {
  watermarkAnchor, watermarkFontSize, type WatermarkPosition,
} from '../../lib/tools/imageWatermark';
import {
  cardStyle, fmtBytes, gridStyle, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, previewStyle, PrivacyNote, resultStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';
import {
  ClearButton, DropArea, ImageErrorText, isAcceptedImage, isHeicLike,
  imageOutputName, localNum, QualityField, usePasteFiles, type ImageToolError,
} from './imageToolShared';

const POSITIONS: { value: WatermarkPosition; bn: string; en: string }[] = [
  { value: 'bottom-right', bn: 'নিচে ডানে', en: 'Bottom right' },
  { value: 'bottom-left', bn: 'নিচে বামে', en: 'Bottom left' },
  { value: 'top-left', bn: 'ওপরে বামে', en: 'Top left' },
  { value: 'top-right', bn: 'ওপরে ডানে', en: 'Top right' },
  { value: 'center', bn: 'মাঝখানে (তির্যক)', en: 'Centre (diagonal)' },
];

/**
 * Draw the image + watermark on `canvas`. `maxDim` caps the longer
 * side for the preview; null renders at full resolution for export.
 */
function drawWatermarked(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  text: string,
  opacity: number,
  position: WatermarkPosition,
  sizeScale: number,
  maxDim: number | null,
): void {
  const scale = maxDim === null
    ? 1
    : Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const clean = text.trim();
  if (!clean) return;
  ctx.font = 'bold 100px sans-serif';
  const widthAt100 = ctx.measureText(clean).width;
  const fontSize = watermarkFontSize(canvas.width, sizeScale, widthAt100);
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.globalAlpha = opacity;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = Math.max(2, fontSize / 12);
  const w = ctx.measureText(clean).width;
  if (position === 'center') {
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.rotate(-Math.PI / 4);
    ctx.strokeText(clean, -w / 2, 0);
    ctx.fillText(clean, -w / 2, 0);
    ctx.restore();
  } else {
    const pad = Math.max(12, Math.round(canvas.width / 40));
    const { x, y } = watermarkAnchor(position, canvas.width, canvas.height, w, fontSize, pad);
    ctx.strokeText(clean, x, y);
    ctx.fillText(clean, x, y);
  }
  ctx.globalAlpha = 1;
}

interface ResultInfo { bytes: number; text: string; opacityPct: number; }

export function ImageWatermarkMakerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [text, setText] = useState('');
  const [opacity, setOpacity] = useState('0.6');
  const [sizeScale, setSizeScale] = useState(1);
  const [position, setPosition] = useState<WatermarkPosition>('bottom-right');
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
    setText('');
    setOpacity('0.6');
    setSizeScale(1);
    setPosition('bottom-right');
    setFormat('image/jpeg');
    setQuality(0.92);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  // Live preview (plain image while there is no text yet).
  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    drawWatermarked(canvasRef.current, imgEl, text, Number(opacity), position, sizeScale, 640);
  }, [imgEl, text, opacity, position, sizeScale]);

  async function handleDownload(): Promise<void> {
    if (!imgEl || !text.trim()) return;
    setBusy(true); setError(null); invalidate();
    try {
      const canvas = document.createElement('canvas');
      drawWatermarked(canvas, imgEl, text, Number(opacity), position, sizeScale, null);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('export-failed'))), format, quality);
      });
      setResult({
        bytes: blob.size,
        text: text.trim(),
        opacityPct: Math.round(Number(opacity) * 100),
      });
      setResultUrl(URL.createObjectURL(blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
  const opacityPct = Math.round(Number(opacity) * 100);

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="image-watermark-title">
      <div style={heroStyle}>
        <h2 id="image-watermark-title" style={heroTitleStyle}>{t({ bn: 'ছবিতে ওয়াটারমার্ক', en: 'Image Watermark Maker' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'ছবিতে নিজের নাম বা লেখা ওয়াটারমার্ক হিসেবে বসান।', en: 'Add your name or text as a watermark on an image.' })}</p>
        <span style={trustChipStyle}>{t({ bn: 'লাইভ প্রিভিউ', en: 'Live preview' })}</span>
      </div>
      <div style={gridStyle}>
        <DropArea onFiles={(files) => handleFile(files[0] ?? null)}>
          <label style={labelStyle} htmlFor="img-wm-file">{t({ bn: 'ছবির ফাইল', en: 'Image file' })}</label>
          <input id="img-wm-file" ref={fileInputRef} style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
          {file ? (
            <p style={noteStyle} role="status">
              {file.name} — {fmtBytes(file.size)}
              {imgEl ? ` · ${localNum(lang, imgEl.naturalWidth)}×${localNum(lang, imgEl.naturalHeight)}` : ''}
            </p>
          ) : null}
        </DropArea>
        <div>
          <label style={labelStyle} htmlFor="img-wm-text">{t({ bn: 'ওয়াটারমার্কের লেখা', en: 'Watermark text' })}</label>
          <input
            id="img-wm-text"
            style={inputStyle}
            type="text"
            value={text}
            maxLength={40}
            onChange={(e) => { invalidate(); setText(e.target.value); }}
            placeholder="Eduvelto"
            aria-describedby="img-wm-text-hint"
          />
          <p id="img-wm-text-hint" style={noteStyle}>
            {t({
              bn: `সর্বোচ্চ ${localNum(lang, 40)} অক্ষর। লম্বা লেখা ছবির প্রস্থে মানিয়ে ছোট হয়ে বসে।`,
              en: 'Up to 40 characters. Long text shrinks to fit the image width.',
            })}
          </p>
        </div>
        <div>
          <label style={labelStyle} htmlFor="img-wm-position">{t({ bn: 'অবস্থান', en: 'Position' })}</label>
          <select id="img-wm-position" style={inputStyle} value={position} onChange={(e) => { invalidate(); setPosition(e.target.value as WatermarkPosition); }}>
            {POSITIONS.map((p) => (
              <option key={p.value} value={p.value}>{t({ bn: p.bn, en: p.en })}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="img-wm-opacity">
            {t({ bn: 'অস্বচ্ছতা (opacity): ', en: 'Opacity: ' })}{localNum(lang, opacityPct)}%
          </label>
          <input id="img-wm-opacity" style={{ ...inputStyle, padding: 0 }} type="range" min="0.1" max="1" step="0.05" value={opacity} onChange={(e) => { invalidate(); setOpacity(e.target.value); }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="img-wm-size">
            {t({ bn: 'অক্ষরের আকার: ', en: 'Text size: ' })}{localNum(lang, Math.round(sizeScale * 100))}%
          </label>
          <input
            id="img-wm-size"
            style={{ ...inputStyle, padding: 0 }}
            type="range"
            min="50"
            max="200"
            step="5"
            value={Math.round(sizeScale * 100)}
            onChange={(e) => { invalidate(); setSizeScale(Number(e.target.value) / 100); }}
          />
        </div>
      </div>
      {imgEl ? (
        <>
          <canvas ref={canvasRef} style={previewStyle} role="img" aria-label={t({ bn: 'ওয়াটারমার্কের প্রিভিউ', en: 'Watermark preview' })} />
          <p style={noteStyle}>{t({ bn: 'লেখা বাংলা হলেও ছবিতে ঠিকই দেখাবে — এটি ছবি হিসেবে আঁকা হয়, PDF ফন্ট নয়।', en: 'Bangla text draws fine here — it is painted as pixels, not a PDF font.' })}</p>
          <div style={{ marginTop: 12 }}>
            <label style={labelStyle} htmlFor="img-wm-format">{t({ bn: 'আউটপুট ফরম্যাট', en: 'Output format' })}</label>
            <select id="img-wm-format" style={inputStyle} value={format} onChange={(e) => { invalidate(); setFormat(e.target.value as ImageMime); }}>
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>
          {format !== 'image/png' ? (
            <QualityField id="img-wm-quality" quality={quality} onChange={(q) => { invalidate(); setQuality(q); }} />
          ) : null}
        </>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleDownload()} loading={busy} disabled={!file || !text.trim()}>
          {t({ bn: 'ওয়াটারমার্কসহ ছবি তৈরি করুন', en: 'Make watermarked image' })}
        </Button>
        <Button onClick={() => { invalidate(); setText('Eduvelto'); }}>{t({ bn: 'উদাহরণ লোড করুন', en: 'Load example' })}</Button>
        {file || text ? <ClearButton onClear={handleClear} /> : null}
      </div>
      <PrivacyNote />
      <ImageErrorText error={error} failedBn="ওয়াটারমার্ক বসানো যায়নি — আবার চেষ্টা করুন।" failedEn="Could not add the watermark — please try again." />
      {resultUrl && result && imgEl ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'ওয়াটারমার্ক', en: 'Watermark' })}</p>
          <p style={headlineStyle}>{result.text}</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'ছবির আকার', en: 'Image size' })} value={`${localNum(lang, imgEl.naturalWidth)}×${localNum(lang, imgEl.naturalHeight)}`} />
            <Tile label={t({ bn: 'অস্বচ্ছতা', en: 'Opacity' })} value={`${localNum(lang, result.opacityPct)}%`} />
            <Tile label={t({ bn: 'আগের ফাইলের আকার', en: 'Original file size' })} value={file ? fmtBytes(file.size) : '—'} />
            <Tile label={t({ bn: 'নতুন ফাইলের আকার', en: 'New file size' })} value={fmtBytes(result.bytes)} />
          </div>
          <a ref={downloadRef} href={resultUrl} download={file ? imageOutputName(file.name, '-watermarked', ext) : `watermarked.${ext}`} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </section>
  );
}
