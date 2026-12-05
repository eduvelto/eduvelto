// Eduvelto — Image Circle Crop tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Crop a region with sliders, then output it as a circle, with rounded
// corners, or as a plain square. Circle / rounded outputs are
// transparent PNGs (corners cut away, not painted over). Live preview
// canvas redraws as the sliders move. File never leaves the device.

import { useEffect, useRef, useState, type ReactElement } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { circleCropImage, computeCircleCropOutputSize, type CircleCropMode } from '../../lib/tools/imageCircleCrop';
import { computeCropRect } from '../../lib/tools/imageConvert';
import { ToolSection } from './eduToolUi';
import {
  errorStyle, gridStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, previewStyle, PrivacyNote, resultStyle,
} from './toolShared';

interface Crop { x: number; y: number; w: number; h: number; }

export function ImageCircleCropTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [crop, setCrop] = useState<Crop>({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
  const [mode, setMode] = useState<CircleCropMode>('circle');
  const [radius, setRadius] = useState('25');
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/png');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const [result, setResult] = useState<{ width: number; height: number; bytes: number } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  function handleFile(next: File | null): void {
    setResultUrl(null); setResult(null); setError(null); setImgEl(null);
    if (!next) { setFile(null); return; }
    if (!next.type.startsWith('image/')) { setFile(null); setError('not-image'); return; }
    if (isOverLimit(next)) { setFile(null); setError('too-big'); return; }
    setFile(next);
    const url = URL.createObjectURL(next);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); setImgEl(img); };
    img.onerror = () => { URL.revokeObjectURL(url); setFile(null); setError('unreadable'); };
    img.src = url;
  }

  // Live preview: draw the shaped crop on the canvas.
  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    try {
      const rect = computeCropRect(imgEl.naturalWidth, imgEl.naturalHeight, crop);
      const out = computeCircleCropOutputSize(rect, mode);
      const canvas = canvasRef.current;
      const scale = Math.min(1, 480 / Math.max(out.width, out.height));
      canvas.width = Math.max(1, Math.round(out.width * scale));
      canvas.height = Math.max(1, Math.round(out.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      if (mode === 'circle') {
        ctx.beginPath();
        ctx.arc(canvas.width / 2, canvas.height / 2, canvas.width / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        const side = Math.min(rect.w, rect.h);
        const sx = rect.x + Math.round((rect.w - side) / 2);
        const sy = rect.y + Math.round((rect.h - side) / 2);
        ctx.drawImage(imgEl, sx, sy, side, side, 0, 0, canvas.width, canvas.height);
      } else if (mode === 'rounded') {
        const r = Math.round((Math.min(canvas.width, canvas.height) / 2) * (Number(radius) / 100));
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.arcTo(canvas.width, 0, canvas.width, canvas.height, r);
        ctx.arcTo(canvas.width, canvas.height, 0, canvas.height, r);
        ctx.arcTo(0, canvas.height, 0, 0, r);
        ctx.arcTo(0, 0, canvas.width, 0, r);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(imgEl, rect.x, rect.y, rect.w, rect.h, 0, 0, canvas.width, canvas.height);
      } else {
        ctx.drawImage(imgEl, rect.x, rect.y, rect.w, rect.h, 0, 0, canvas.width, canvas.height);
      }
      ctx.restore();
    } catch {
      // Invalid crop while sliders move — the convert step validates.
    }
  }, [imgEl, crop, mode, radius]);

  async function handleCrop(): Promise<void> {
    if (!file) return;
    setBusy(true); setError(null); setResultUrl(null);
    try {
      const out = await circleCropImage(file, {
        crop,
        mode,
        radiusPercent: Number(radius),
        format: mode === 'square' ? format : 'image/png',
      });
      setResult({ width: out.width, height: out.height, bytes: out.blob.size });
      setResultUrl(URL.createObjectURL(out.blob));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'failed');
    } finally {
      setBusy(false);
    }
  }

  function slider(id: string, labelBn: string, labelEn: string, value: number, onChange: (v: number) => void): ReactElement {
    return (
      <div>
        <label style={labelStyle} htmlFor={id}>{t({ bn: labelBn, en: labelEn })}: {Math.round(value * 100)}%</label>
        <input id={id} style={inputStyle} type="range" min="0" max="1" step="0.01" value={value} onChange={(e) => onChange(Number(e.target.value))} />
      </div>
    );
  }

  const downloadName = mode === 'square' && format === 'image/jpeg' ? 'circle-crop.jpg' : 'circle-crop.png';

  return (
    <ToolSection
      id="image-circle-crop-title"
      titleBn="গোল করে ছবি কাটুন"
      titleEn="Circle Crop Image"
      descBn="ছবির একটি অংশ গোল করে বা গোল কোণা করে কাটুন — প্রোফাইল ছবির জন্য। গোল ও গোল-কোণা ছবি স্বচ্ছ PNG হয় (কোণা কেটে যায়, রং দিয়ে ঢাকা হয় না)।"
      descEn="Crop part of an image into a circle or with rounded corners — for profile photos. Circle and rounded outputs are transparent PNGs (corners are cut away, not painted over)."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="circle-crop-file">{t({ bn: 'ছবির ফাইল', en: 'Image file' })}</label>
          <input id="circle-crop-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="circle-crop-mode">{t({ bn: 'আকৃতি', en: 'Shape' })}</label>
          <select id="circle-crop-mode" style={inputStyle} value={mode} onChange={(e) => setMode(e.target.value as CircleCropMode)}>
            <option value="circle">{t({ bn: 'গোল (বৃত্ত)', en: 'Circle' })}</option>
            <option value="rounded">{t({ bn: 'গোল কোণা', en: 'Rounded corners' })}</option>
            <option value="square">{t({ bn: 'বর্গ (সাধারণ ক্রপ)', en: 'Square (plain crop)' })}</option>
          </select>
        </div>
        {mode === 'rounded' ? (
          <div>
            <label style={labelStyle} htmlFor="circle-crop-radius">{t({ bn: 'কোণার গোলভাব', en: 'Corner roundness' })}: {radius}%</label>
            <input id="circle-crop-radius" style={inputStyle} type="range" min="0" max="50" step="1" value={radius} onChange={(e) => setRadius(e.target.value)} />
          </div>
        ) : null}
        {mode === 'square' ? (
          <div>
            <label style={labelStyle} htmlFor="circle-crop-format">{t({ bn: 'আউটপুট ফরম্যাট', en: 'Output format' })}</label>
            <select id="circle-crop-format" style={inputStyle} value={format} onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/png')}>
              <option value="image/jpeg">JPG</option>
              <option value="image/png">PNG</option>
            </select>
          </div>
        ) : null}
      </div>
      {imgEl ? (
        <>
          <div style={{ ...gridStyle, marginTop: 14 }}>
            {slider('circle-crop-x', 'বাম থেকে', 'From left', crop.x, (v) => setCrop((c) => ({ ...c, x: Math.min(v, 1 - c.w) })))}
            {slider('circle-crop-y', 'ওপর থেকে', 'From top', crop.y, (v) => setCrop((c) => ({ ...c, y: Math.min(v, 1 - c.h) })))}
            {slider('circle-crop-w', 'প্রস্থ', 'Width', crop.w, (v) => setCrop((c) => ({ ...c, w: Math.max(0.05, Math.min(v, 1 - c.x)) })))}
            {slider('circle-crop-h', 'উচ্চতা', 'Height', crop.h, (v) => setCrop((c) => ({ ...c, h: Math.max(0.05, Math.min(v, 1 - c.y)) })))}
          </div>
          <canvas ref={canvasRef} style={previewStyle} aria-label={t({ bn: 'গোল ক্রপের প্রিভিউ', en: 'Circle crop preview' })} />
          <p style={noteStyle}>
            {t({ bn: 'মূল ছবি: ', en: 'Original: ' })}{imgEl.naturalWidth}×{imgEl.naturalHeight}
            {' · '}
            {t({ bn: 'ফলাফল: ', en: 'Result: ' })}
            {(() => { try { const r = computeCropRect(imgEl.naturalWidth, imgEl.naturalHeight, crop); const o = computeCircleCropOutputSize(r, mode); return `${o.width}×${o.height}`; } catch { return '—'; } })()}
            {mode !== 'square' ? ` · PNG (${t({ bn: 'স্বচ্ছ', en: 'transparent' })})` : ''}
          </p>
        </>
      ) : null}
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleCrop()} loading={busy} disabled={!file}>
          {t({ bn: 'কেটে নিন', en: 'Crop it' })}
        </Button>
      </div>
      <PrivacyNote />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image' ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
            : error === 'too-big' ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' })
            : error === 'unreadable' ? t({ bn: 'ছবিটি পড়া যায়নি — ফাইলটি নষ্ট বা অসমর্থিত হতে পারে।', en: 'The image could not be read — it may be corrupt or unsupported.' })
            : t({ bn: 'কাটা যায়নি — আবার চেষ্টা করুন।', en: 'Could not crop — please try again.' })}
        </p>
      ) : null}
      {resultUrl && result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'ফলাফলের আকার: ', en: 'Result size: ' })}
              {result.width}×{result.height}
              {t({ bn: ' পিক্সেল', en: ' px' })} · {(result.bytes / 1024).toFixed(1)} KB
            </strong>
          </p>
          <a ref={downloadRef} href={resultUrl} download={downloadName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
