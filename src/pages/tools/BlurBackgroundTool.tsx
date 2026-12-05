// Eduvelto — Blur background tool UI (pi7 image-tools build, 5 Dec 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// The user marks the subject area with sliders; everything outside it
// is blurred via canvas — 100% in the browser, the photo never leaves
// the device.
//
// HONEST COPY (mandatory): this is NOT AI — the user marks the subject
// area themselves and everything outside it is blurred; the AI
// segmentation model file is not shipped on this site, so no AI option
// exists.

import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  renderBlurredBackground,
  BLUR_SUBJECT_PRESETS,
  type BlurSubjectPresetName,
  type FractionRect,
} from '../../lib/tools/blurBackground';
import { formatBytes } from '../../lib/tools/imageCanvas';
import { ToolSection } from './eduToolUi';
import {
  inputStyle, labelStyle, gridStyle, noteStyle, errorStyle, resultStyle,
  Tile, tileGridStyle, PrivacyNote, isOverLimit, previewStyle,
} from './toolShared';

const PRESETS: { value: BlurSubjectPresetName; bn: string; en: string }[] = [
  { value: 'centre', bn: 'মাঝখানে', en: 'Centre' },
  { value: 'upperTwoThirds', bn: 'উপরের দুই-তৃতীয়াংশ', en: 'Upper two-thirds' },
];

function baseName(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name || 'photo';
}

export function BlurBackgroundTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [subject, setSubject] = useState<FractionRect>({ ...BLUR_SUBJECT_PRESETS.centre });
  const [blurPx, setBlurPx] = useState(15);
  const [outputType, setOutputType] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  function handleFile(next: File | null): void {
    setResultUrl(null);
    setDims(null);
    setError(null);
    if (!next) {
      setFile(null);
      return;
    }
    if (!next.type.startsWith('image/')) {
      setFile(null);
      setError('not-image');
      return;
    }
    if (isOverLimit(next)) {
      setFile(null);
      setError('too-big');
      return;
    }
    setFile(next);
  }

  function setSubjectPart(key: keyof FractionRect, pct: number): void {
    setSubject((prev) => ({ ...prev, [key]: pct / 100 }));
  }

  async function handleBlur(): Promise<void> {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResultUrl(null);
    setDims(null);
    try {
      const result = await renderBlurredBackground(file, { subject, blurPx, outputType });
      setResultBytes(result.blob.size);
      setDims({ width: result.width, height: result.height });
      setResultUrl(URL.createObjectURL(result.blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const ext = outputType === 'image/png' ? 'png' : 'jpg';
  const downloadName = file ? `${baseName(file.name)}-blurred-bg.${ext}` : `photo-blurred-bg.${ext}`;
  const slider = (key: keyof FractionRect, id: string, labelBn: string, labelEn: string) => (
    <div>
      <label style={labelStyle} htmlFor={id}>
        {t({ bn: labelBn, en: labelEn })} — {Math.round(subject[key] * 100)}%
      </label>
      <input
        id={id}
        style={{ width: '100%' }}
        type="range"
        min={0}
        max={100}
        value={Math.round(subject[key] * 100)}
        onChange={(e) => setSubjectPart(key, Number(e.target.value))}
      />
    </div>
  );

  return (
    <ToolSection
      id="blur-background-title"
      titleBn="পেছন ঝাপসা করুন"
      titleEn="Blur background"
      descBn="ছবির মূল বিষয়টি স্লাইডার দিয়ে চিহ্নিত করুন — তার বাইরের সবকিছু ঝাপসা হবে। এটি AI নয়: বিষয়টি আপনিই চিহ্নিত করেন, AI দিয়ে চেনা হয় না; AI মডেলের ফাইল এই সাইটে দেওয়া নেই, তাই AI-এর কোনো অপশন নেই।"
      descEn="Mark the subject with the sliders — everything outside it is blurred. This is NOT AI: you mark the subject yourself, it is not detected by AI; the AI segmentation model file is not shipped on this site, so no AI option exists."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="blur-bg-file">{t({ bn: 'ছবির ফাইল', en: 'Photo file' })}</label>
          <input id="blur-bg-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="blur-bg-output">{t({ bn: 'ডাউনলোডের ধরন', en: 'Download format' })}</label>
          <select id="blur-bg-output" style={inputStyle} value={outputType} onChange={(e) => setOutputType(e.target.value as 'image/jpeg' | 'image/png')}>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        {PRESETS.map((p) => (
          <button
            key={p.value}
            type="button"
            style={{ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}
            onClick={() => setSubject({ ...BLUR_SUBJECT_PRESETS[p.value] })}
          >
            {t({ bn: p.bn, en: p.en })}
          </button>
        ))}
      </div>
      <div style={gridStyle}>
        {slider('x', 'blur-bg-x', 'বিষয়ের বাম দিক', 'Subject left')}
        {slider('y', 'blur-bg-y', 'বিষয়ের উপর দিক', 'Subject top')}
        {slider('w', 'blur-bg-w', 'বিষয়ের প্রস্থ', 'Subject width')}
        {slider('h', 'blur-bg-h', 'বিষয়ের উচ্চতা', 'Subject height')}
      </div>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="blur-bg-strength">
          {t({ bn: 'ঝাপসার মাত্রা', en: 'Blur strength' })} — {blurPx}px
        </label>
        <input id="blur-bg-strength" style={{ width: '100%' }} type="range" min={5} max={30} value={blurPx} onChange={(e) => setBlurPx(Number(e.target.value))} />
      </div>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleBlur()} loading={busy} disabled={!file}>
          {t({ bn: 'পেছন ঝাপসা করুন', en: 'Blur background' })}
        </Button>
      </div>
      <PrivacyNote />
      <p style={noteStyle}>
        {t({
          bn: 'সতর্কতা: এটি AI নয় — মূল বিষয়টি আপনিই স্লাইডার দিয়ে চিহ্নিত করেন; AI দিয়ে বিষয় চেনার কোনো অপশন এখানে নেই।',
          en: 'Note: this is not AI — you mark the subject yourself with the sliders; there is no AI subject-detection option here.',
        })}
      </p>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
            : error === 'too-big'
              ? t({ bn: 'ছবিটি ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'The photo is over 10 MB — choose a smaller photo.' })
              : t({ bn: 'ঝাপসা করা যায়নি — ফাইলটি নষ্ট হতে পারে, অথবা বিষয়ের জায়গাটি ছবির বাইরে চলে গেছে।', en: 'Could not blur — the file may be corrupt, or the subject area may fall outside the photo.' })}
        </p>
      ) : null}
      {resultUrl && dims ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'তৈরি হয়েছে: ', en: 'Ready: ' })}
              {dims.width}×{dims.height}
              {t({ bn: ' পিক্সেল', en: ' px' })}
            </strong>
          </p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'আগের আকার', en: 'Original size' })} value={file ? formatBytes(file.size) : '—'} />
            <Tile label={t({ bn: 'নতুন আকার', en: 'New size' })} value={formatBytes(resultBytes)} />
            <Tile label={t({ bn: 'আকার (পিক্সেল)', en: 'Dimensions (px)' })} value={`${dims.width}×${dims.height}`} />
          </div>
          <img src={resultUrl} alt={t({ bn: 'পেছন ঝাপসা করা ছবির প্রিভিউ', en: 'Preview of the photo with blurred background' })} style={previewStyle} />
          <a ref={downloadRef} href={resultUrl} download={downloadName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
