// Eduvelto — Image Pad (No Crop) tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Fits the whole photo inside a target aspect (Instagram 1:1, 4:5, 16:9,
// 9:16, 3:2) by adding padding — nothing is cropped. Padding style:
// white, black, blurred photo background, or a custom colour. Extra
// padding ("zoom out") grows the canvas 0–50%. Live preview canvas.

import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { computePadLayout, padImage, PAD_ASPECTS, type PadAspectName, type PadStyle } from '../../lib/tools/imagePadNoCrop';
import { ToolSection } from './eduToolUi';
import {
  gridStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, previewStyle, PrivacyNote, resultStyle,
} from './toolShared';
import {
  ClearButton, DropArea, ImageErrorText, isAcceptedImage, isHeicLike, usePasteFiles,
  type ImageToolError,
} from './imageToolShared';

const ASPECTS: { id: PadAspectName; bn: string; en: string }[] = [
  { id: '1:1', bn: 'বর্গ ১:১ (ইনস্টাগ্রাম)', en: 'Square 1:1 (Instagram)' },
  { id: '4:5', bn: '৪:৫ (ইনস্টাগ্রাম পোর্ট্রেট)', en: '4:5 (Instagram portrait)' },
  { id: '16:9', bn: '১৬:৯ (চওড়া)', en: '16:9 (wide)' },
  { id: '9:16', bn: '৯:১৬ (স্টোরি/রিল)', en: '9:16 (story/reel)' },
  { id: '3:2', bn: '৩:২ (ছবি)', en: '3:2 (photo)' },
];

export function ImagePadNoCropTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [aspect, setAspect] = useState<PadAspectName>('1:1');
  const [style, setStyle] = useState<PadStyle>('white');
  const [customColor, setCustomColor] = useState('#f4f1e9');
  const [extraPadding, setExtraPadding] = useState('0');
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

  // Live preview: draw the padded photo on the canvas.
  useEffect(() => {
    if (!imgEl || !canvasRef.current) return;
    try {
      const layout = computePadLayout(imgEl.naturalWidth, imgEl.naturalHeight, aspect, Number(extraPadding));
      const canvas = canvasRef.current;
      const scale = Math.min(1, 480 / Math.max(layout.canvasWidth, layout.canvasHeight));
      canvas.width = Math.max(1, Math.round(layout.canvasWidth * scale));
      canvas.height = Math.max(1, Math.round(layout.canvasHeight * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (style === 'blur') {
        const coverScale = Math.max(canvas.width / imgEl.naturalWidth, canvas.height / imgEl.naturalHeight);
        const bw = imgEl.naturalWidth * coverScale;
        const bh = imgEl.naturalHeight * coverScale;
        ctx.save();
        ctx.filter = 'blur(24px)';
        ctx.drawImage(imgEl, (canvas.width - bw) / 2 - 24, (canvas.height - bh) / 2 - 24, bw + 48, bh + 48);
        ctx.restore();
        ctx.filter = 'none';
      } else {
        ctx.fillStyle = style === 'black' ? '#000000' : style === 'custom' ? customColor : '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(
        imgEl,
        layout.drawX * scale,
        layout.drawY * scale,
        layout.drawWidth * scale,
        layout.drawHeight * scale,
      );
    } catch {
      // Invalid values while controls move — the convert step validates.
    }
  }, [imgEl, aspect, style, customColor, extraPadding]);

  async function handlePad(): Promise<void> {
    if (!file) return;
    setBusy(true); setError(null); setResultUrl(null);
    try {
      const out = await padImage(file, {
        aspect,
        style,
        extraPaddingPercent: Number(extraPadding),
        customColor,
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

  const previewLayout = (() => {
    if (!imgEl) return null;
    try {
      return computePadLayout(imgEl.naturalWidth, imgEl.naturalHeight, aspect, Number(extraPadding));
    } catch {
      return null;
    }
  })();

  return (
    <ToolSection
      id="image-pad-no-crop-title"
      titleBn="ছবিতে প্যাডিং দিন (কাটা ছাড়া)"
      titleEn="Pad Image (No Crop)"
      descBn="ছবির কোনো অংশ না কেটে ইনস্টাগ্রাম বা স্টোরির মাপে বসান — চারপাশে সাদা, কালো, ঝাপসা ছবি বা নিজের রঙের প্যাডিং যোগ হবে। পুরো ছবিটাই থাকবে।"
      descEn="Fit a photo to Instagram or story sizes without cutting anything — padding is added around it in white, black, a blurred copy of the photo, or your own colour. The whole photo stays."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="pad-file">{t({ bn: 'ছবির ফাইল', en: 'Image file' })}</label>
          <DropArea onFiles={(files) => handleFile(files[0] ?? null)}>
            <input id="pad-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => { handleFile(e.target.files?.[0] ?? null); e.target.value = ''; }} />
          </DropArea>
          {file ? <ClearButton onClear={() => handleFile(null)} /> : null}
        </div>
        <div>
          <label style={labelStyle} htmlFor="pad-aspect">{t({ bn: 'লক্ষ্য অনুপাত', en: 'Target aspect' })}</label>
          <select id="pad-aspect" style={inputStyle} value={aspect} onChange={(e) => { invalidate(); setAspect(e.target.value as PadAspectName); }}>
            {ASPECTS.map((a) => (
              <option key={a.id} value={a.id}>{t({ bn: a.bn, en: a.en })}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="pad-style">{t({ bn: 'প্যাডিংয়ের ধরন', en: 'Padding style' })}</label>
          <select id="pad-style" style={inputStyle} value={style} onChange={(e) => { invalidate(); setStyle(e.target.value as PadStyle); }}>
            <option value="white">{t({ bn: 'সাদা', en: 'White' })}</option>
            <option value="black">{t({ bn: 'কালো', en: 'Black' })}</option>
            <option value="blur">{t({ bn: 'ঝাপসা ছবি (ব্যাকগ্রাউন্ড)', en: 'Blurred photo background' })}</option>
            <option value="custom">{t({ bn: 'নিজের রং', en: 'Custom colour' })}</option>
          </select>
        </div>
        {style === 'custom' ? (
          <div>
            <label style={labelStyle} htmlFor="pad-color">{t({ bn: 'প্যাডিংয়ের রং', en: 'Padding colour' })}</label>
            <input id="pad-color" style={{ ...inputStyle, padding: 4, height: 44 }} type="color" value={customColor} onChange={(e) => { invalidate(); setCustomColor(e.target.value); }} />
          </div>
        ) : null}
        <div>
          <label style={labelStyle} htmlFor="pad-extra">{t({ bn: 'অতিরিক্ত প্যাডিং (জুম আউট)', en: 'Extra padding (zoom out)' })}: {extraPadding}%</label>
          <input id="pad-extra" style={inputStyle} type="range" min="0" max="50" step="1" value={extraPadding} onChange={(e) => { invalidate(); setExtraPadding(e.target.value); }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="pad-format">{t({ bn: 'আউটপুট ফরম্যাট', en: 'Output format' })}</label>
          <select id="pad-format" style={inputStyle} value={format} onChange={(e) => { invalidate(); setFormat(e.target.value as 'image/jpeg' | 'image/png'); }}>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>
      {imgEl && previewLayout ? (
        <>
          <canvas ref={canvasRef} style={previewStyle} aria-label={t({ bn: 'প্যাডিংয়ের প্রিভিউ', en: 'Padding preview' })} />
          <p style={noteStyle}>
            {t({ bn: 'মূল ছবি: ', en: 'Original: ' })}{imgEl.naturalWidth}×{imgEl.naturalHeight}
            {' · '}
            {t({ bn: 'প্যাডিংসহ: ', en: 'With padding: ' })}
            {previewLayout.canvasWidth}×{previewLayout.canvasHeight}
            {' · '}
            {t({ bn: 'অনুপাত ', en: 'Aspect ' })}
            {PAD_ASPECTS[aspect].toFixed(2)}
          </p>
        </>
      ) : null}
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handlePad()} loading={busy} disabled={!file}>
          {t({ bn: 'প্যাডিং দিন', en: 'Add padding' })}
        </Button>
      </div>
      <PrivacyNote />
      <ImageErrorText error={error} failedBn="প্যাডিং দেওয়া যায়নি — আবার চেষ্টা করুন।" failedEn="Could not add padding — please try again." />
      {resultUrl && result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'ফলাফলের আকার: ', en: 'Result size: ' })}
              {result.width}×{result.height}
              {t({ bn: ' পিক্সেল', en: ' px' })} · {(result.bytes / 1024).toFixed(1)} KB
            </strong>
          </p>
          <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--muted)' }}>
            {t({ bn: 'ছবির কোনো অংশ কাটা হয়নি — পুরো ছবিটাই প্যাডিংয়ের ভেতরে আছে।', en: 'Nothing was cropped — the whole photo is inside the padding.' })}
          </p>
          <a ref={downloadRef} href={resultUrl} download={result.format === 'image/png' ? 'padded.png' : 'padded.jpg'} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
