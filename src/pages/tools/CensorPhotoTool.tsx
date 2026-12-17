// Eduvelto — Censor Photo tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pixelate or blur a hand-chosen region of a photo (sliders). HONEST
// COPY: the region is chosen by hand — this is NOT face detection and
// does not find faces automatically. Live preview canvas.

import { useEffect, useRef, useState, type ReactElement } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { censorImage, type CensorMode } from '../../lib/tools/censorPhoto';
import { computeCropRect } from '../../lib/tools/imageConvert';
import { pixelateImageData } from '../../lib/tools/imageCanvas';
import { ToolSection } from './eduToolUi';
import {
  gridStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, previewStyle, PrivacyNote, resultStyle,
} from './toolShared';
import {
  ClearButton, DropArea, ImageErrorText, isAcceptedImage, isHeicLike, localNum, usePasteFiles,
  type ImageToolError,
} from './imageToolShared';

interface Region { x: number; y: number; w: number; h: number; }

export function CensorPhotoTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [region, setRegion] = useState<Region>({ x: 0.35, y: 0.3, w: 0.3, h: 0.3 });
  const [mode, setMode] = useState<CensorMode>('pixelate');
  const [blockPx, setBlockPx] = useState('16');
  const [blurPx, setBlurPx] = useState('12');
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ImageToolError>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const [result, setResult] = useState<{ width: number; height: number; bytes: number; format: 'image/jpeg' | 'image/png' } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  function invalidate(): void {
    setResultUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return null; });
    setResult(null);
  }

  function handleFile(next: File | null): void {
    invalidate(); setError(null); setImgEl(null);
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

  // Live preview: draw the photo with the region censored.
  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    try {
      const rect = computeCropRect(imgEl.naturalWidth, imgEl.naturalHeight, region);
      const canvas = canvasRef.current;
      const scale = Math.min(1, 480 / imgEl.naturalWidth);
      canvas.width = Math.max(1, Math.round(imgEl.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(imgEl.naturalHeight * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(imgEl, 0, 0, canvas.width, canvas.height);
      const px = Math.round(rect.x * scale);
      const py = Math.round(rect.y * scale);
      const pw = Math.max(1, Math.round(rect.w * scale));
      const ph = Math.max(1, Math.round(rect.h * scale));
      if (mode === 'pixelate') {
        const data = ctx.getImageData(px, py, pw, ph);
        pixelateImageData(data.data, pw, ph, Math.max(2, Math.round(Number(blockPx) * scale)));
        ctx.putImageData(data, px, py);
      } else {
        ctx.save();
        ctx.beginPath();
        ctx.rect(px, py, pw, ph);
        ctx.clip();
        ctx.filter = `blur(${Math.max(1, Math.round(Number(blurPx) * scale))}px)`;
        for (let i = 0; i < 3; i += 1) ctx.drawImage(canvas, px, py, pw, ph, px, py, pw, ph);
        ctx.restore();
        ctx.filter = 'none';
      }
      // Outline the censored region so the user can see exactly what is covered.
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
    } catch {
      // Invalid region while sliders move — the convert step validates.
    }
  }, [imgEl, region, mode, blockPx, blurPx]);

  async function handleCensor(): Promise<void> {
    if (!file) return;
    setBusy(true); setError(null); setResultUrl(null);
    try {
      const out = await censorImage(file, {
        region,
        mode,
        blockPx: Number(blockPx),
        blurPx: Number(blurPx),
        format,
      });
      setResult({ width: out.width, height: out.height, bytes: out.blob.size, format });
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
        <label style={labelStyle} htmlFor={id}>{t({ bn: labelBn, en: labelEn })}: {localNum(lang, Math.round(value * 100))}%</label>
        <input id={id} style={inputStyle} type="range" min="0" max="1" step="0.01" value={value} onChange={(e) => { invalidate(); onChange(Number(e.target.value)); }} />
      </div>
    );
  }

  return (
    <ToolSection
      id="censor-photo-title"
      titleBn="ছবির অংশ ঢাকুন"
      titleEn="Censor Photo"
      descBn="ছবির একটি অংশ পিক্সেলেট বা ঝাপসা করে ঢাকুন — যেমন মুখ, নাম বা নম্বর প্লেট। জায়গাটি আপনি নিজে স্লাইডার দিয়ে বাছবেন — এটি মুখ শনাক্ত করে না, মুখ নিজে থেকে খুঁজে পায় না।"
      descEn="Pixelate or blur part of a photo — a face, a name, or a number plate. You choose the area yourself with sliders — this is not face detection and does not find faces automatically."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="censor-file">{t({ bn: 'ছবির ফাইল', en: 'Image file' })}</label>
          <DropArea onFiles={(files) => handleFile(files[0] ?? null)}>
            <input id="censor-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => { handleFile(e.target.files?.[0] ?? null); e.target.value = ''; }} />
          </DropArea>
          {file ? <ClearButton onClear={() => handleFile(null)} /> : null}
        </div>
        <div>
          <label style={labelStyle} htmlFor="censor-mode">{t({ bn: 'ঢাকার ধরন', en: 'Censor method' })}</label>
          <select id="censor-mode" style={inputStyle} value={mode} onChange={(e) => { invalidate(); setMode(e.target.value as CensorMode); }}>
            <option value="pixelate">{t({ bn: 'পিক্সেলেট (ব্লক)', en: 'Pixelate (blocks)' })}</option>
            <option value="blur">{t({ bn: 'ঝাপসা (ব্লার)', en: 'Blur' })}</option>
          </select>
        </div>
        {mode === 'pixelate' ? (
          <div>
            <label style={labelStyle} htmlFor="censor-block">{t({ bn: 'ব্লকের আকার (পিক্সেল)', en: 'Block size (pixels)' })}: {blockPx}</label>
            <input id="censor-block" style={inputStyle} type="range" min="8" max="40" step="1" value={blockPx} onChange={(e) => { invalidate(); setBlockPx(e.target.value); }} />
          </div>
        ) : (
          <div>
            <label style={labelStyle} htmlFor="censor-blur">{t({ bn: 'ঝাপসার মাত্রা (পিক্সেল)', en: 'Blur strength (pixels)' })}: {blurPx}</label>
            <input id="censor-blur" style={inputStyle} type="range" min="5" max="25" step="1" value={blurPx} onChange={(e) => { invalidate(); setBlurPx(e.target.value); }} />
          </div>
        )}
        <div>
          <label style={labelStyle} htmlFor="censor-format">{t({ bn: 'আউটপুট ফরম্যাট', en: 'Output format' })}</label>
          <select id="censor-format" style={inputStyle} value={format} onChange={(e) => { invalidate(); setFormat(e.target.value as 'image/jpeg' | 'image/png'); }}>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>
      {imgEl ? (
        <>
          <div style={{ ...gridStyle, marginTop: 14 }}>
            {slider('censor-x', 'বাম থেকে', 'From left', region.x, (v) => setRegion((r) => ({ ...r, x: Math.min(v, 1 - r.w) })))}
            {slider('censor-y', 'ওপর থেকে', 'From top', region.y, (v) => setRegion((r) => ({ ...r, y: Math.min(v, 1 - r.h) })))}
            {slider('censor-w', 'প্রস্থ', 'Width', region.w, (v) => setRegion((r) => ({ ...r, w: Math.max(0.05, Math.min(v, 1 - r.x)) })))}
            {slider('censor-h', 'উচ্চতা', 'Height', region.h, (v) => setRegion((r) => ({ ...r, h: Math.max(0.05, Math.min(v, 1 - r.y)) })))}
          </div>
          <canvas ref={canvasRef} style={previewStyle} aria-label={t({ bn: 'ঢাকা অংশের প্রিভিউ', en: 'Censored area preview' })} />
          <p style={noteStyle}>
            {t({
              bn: 'সোনালি বাক্সের ভেতরের অংশটুকুই ঢাকা হবে। জায়গাটি নিজে বাছুন — টুলটি মুখ শনাক্ত করে না।',
              en: 'Only the part inside the gold box will be covered. Choose the area yourself — the tool does not detect faces.',
            })}
          </p>
        </>
      ) : null}
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleCensor()} loading={busy} disabled={!file}>
          {t({ bn: 'ঢেকে দিন', en: 'Censor it' })}
        </Button>
      </div>
      <PrivacyNote />
      <ImageErrorText error={error} failedBn="ঢাকা যায়নি — আবার চেষ্টা করুন।" failedEn="Could not censor — please try again." />
      {resultUrl && result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'ফলাফলের আকার: ', en: 'Result size: ' })}
              {result.width}×{result.height}
              {t({ bn: ' পিক্সেল', en: ' px' })} · {(result.bytes / 1024).toFixed(1)} KB
            </strong>
          </p>
          <a ref={downloadRef} href={resultUrl} download={result.format === 'image/png' ? 'censored.png' : 'censored.jpg'} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
