// Eduvelto — Image format converter tool UI (pi7 image-tools build, 5 Dec 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Converts any image the browser can decode (JPG/PNG/WebP/AVIF/JFIF/
// BMP/GIF) to JPG, PNG, WebP or ICO via canvas — 100% in the browser,
// the image never leaves the device. A file the browser cannot decode
// gets an honest error. No AI involved.

import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  convertImageFormat, OUTPUT_FORMATS, outputFileName, type ConvertOutputFormat,
} from '../../lib/tools/imageFormatConverter';
import { formatBytes } from '../../lib/tools/imageCanvas';
import { ToolSection } from './eduToolUi';
import {
  inputStyle, labelStyle, gridStyle, errorStyle, resultStyle,
  Tile, tileGridStyle, PrivacyNote, isOverLimit, previewStyle,
} from './toolShared';

const FORMATS: { value: ConvertOutputFormat; bn: string; en: string }[] = [
  { value: 'jpg', bn: 'JPG', en: 'JPG' },
  { value: 'png', bn: 'PNG', en: 'PNG' },
  { value: 'webp', bn: 'WebP', en: 'WebP' },
  { value: 'ico', bn: 'ICO (আইকন)', en: 'ICO (icon)' },
];

export function ImageFormatConverterTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<ConvertOutputFormat>('png');
  const [quality, setQuality] = useState(92);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  // Snapshot of the format the result was actually made in, so
  // changing the select afterwards cannot relabel a PNG blob as .jpg.
  const [resultFormat, setResultFormat] = useState<ConvertOutputFormat | null>(null);
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  function handleFile(next: File | null): void {
    setResultUrl(null);
    setResultFormat(null);
    setDims(null);
    setError(null);
    if (!next) {
      setFile(null);
      return;
    }
    if (!next.type.startsWith('image/') && !/\.(jpe?g|png|webp|avif|jfif|bmp|gif)$/i.test(next.name)) {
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

  async function handleConvert(): Promise<void> {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResultUrl(null);
    setDims(null);
    try {
      const result = await convertImageFormat(file, { format, quality: quality / 100 });
      setResultFormat(format);
      setResultBytes(result.blob.size);
      setDims({ width: result.width, height: result.height });
      setResultUrl(URL.createObjectURL(result.blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const downloadName = file && resultFormat ? outputFileName(file.name, resultFormat) : `image.${OUTPUT_FORMATS[resultFormat ?? format].ext}`;
  const showsQuality = OUTPUT_FORMATS[format].supportsQuality;

  return (
    <ToolSection
      id="image-format-converter-title"
      titleBn="ছবির ধরন বদলান"
      titleEn="Convert image format"
      descBn="যেকোনো ছবি JPG, PNG, WebP বা ICO-তে রূপান্তর করুন — ব্রাউজার যে ছবি খুলতে পারে, সেটাই চলবে।"
      descEn="Convert any image to JPG, PNG, WebP or ICO — anything the browser can open works."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="format-converter-file">{t({ bn: 'ছবির ফাইল', en: 'Image file' })}</label>
          <input id="format-converter-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="format-converter-output">{t({ bn: 'নতুন ধরন', en: 'New format' })}</label>
          <select id="format-converter-output" style={inputStyle} value={format} onChange={(e) => setFormat(e.target.value as ConvertOutputFormat)}>
            {FORMATS.map((f) => (
              <option key={f.value} value={f.value}>{t({ bn: f.bn, en: f.en })}</option>
            ))}
          </select>
        </div>
      </div>
      {showsQuality ? (
        <div style={{ marginTop: 12 }}>
          <label style={labelStyle} htmlFor="format-converter-quality">
            {t({ bn: 'কোয়ালিটি', en: 'Quality' })} — {quality}%
          </label>
          <input id="format-converter-quality" style={{ width: '100%' }} type="range" min={10} max={100} value={quality} onChange={(e) => setQuality(Number(e.target.value))} />
        </div>
      ) : null}
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleConvert()} loading={busy} disabled={!file}>
          {t({ bn: 'রূপান্তর করুন', en: 'Convert' })}
        </Button>
      </div>
      <PrivacyNote />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP, AVIF, BMP বা GIF)।', en: 'Choose an image file (JPG, PNG, WebP, AVIF, BMP or GIF).' })
            : error === 'too-big'
              ? t({ bn: 'ছবিটি ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'The photo is over 10 MB — choose a smaller photo.' })
              : t({ bn: 'রূপান্তর করা যায়নি — ছবিটি নষ্ট হতে পারে বা ব্রাউজার এই ধরন খুলতে পারে না।', en: 'Could not convert — the image may be corrupt or in a format this browser cannot open.' })}
        </p>
      ) : null}
      {resultUrl && dims ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'তৈরি হয়েছে: ', en: 'Ready: ' })}
              {OUTPUT_FORMATS[resultFormat ?? format].ext.toUpperCase()} — {dims.width}×{dims.height}
              {t({ bn: ' পিক্সেল', en: ' px' })}
            </strong>
          </p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'আগের আকার', en: 'Original size' })} value={file ? formatBytes(file.size) : '—'} />
            <Tile label={t({ bn: 'নতুন আকার', en: 'New size' })} value={formatBytes(resultBytes)} />
            <Tile label={t({ bn: 'আকার (পিক্সেল)', en: 'Dimensions (px)' })} value={`${dims.width}×${dims.height}`} />
          </div>
          {(resultFormat ?? format) !== 'ico' ? (
            <img src={resultUrl} alt={t({ bn: 'রূপান্তর করা ছবির প্রিভিউ', en: 'Preview of the converted image' })} style={previewStyle} />
          ) : null}
          <a ref={downloadRef} href={resultUrl} download={downloadName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
