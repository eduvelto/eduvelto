// Eduvelto — Resize Image by Units tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1). Width/height in
// px/cm/mm/inch + DPI → pixels, resized on canvas in the browser.
import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { ToolSection } from './eduToolUi';
import { errorStyle, gridStyle, inputStyle, isOverLimit, labelStyle, noteStyle, PrivacyNote, resultStyle } from './toolShared';
import { formatBytes, loadImageFromFile, type LengthUnit } from '../../lib/tools/imageCanvas';
import { realImageDeps } from '../../lib/tools/imageConvert';
import { computeUnitsDimensions, RESIZE_UNITS_PRESETS, type ResizeUnitsPresetName } from '../../lib/tools/resizeImageUnits';
import { resizeImage } from '../../lib/tools/imageResizer';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

const PRESETS: { name: ResizeUnitsPresetName; bn: string; en: string }[] = [
  { name: 'photo35x45cm', bn: 'ছবি ৩.৫×৪.৫ সেমি', en: 'Photo 3.5×4.5 cm' },
  { name: 'photo2x2in', bn: 'ছবি ২×২ ইঞ্চি', en: 'Photo 2×2 inch' },
  { name: 'photo3x4in', bn: 'ছবি ৩×৪ ইঞ্চি', en: 'Photo 3×4 inch' },
  { name: 'photo4x6in', bn: 'ছবি ৪×৬ ইঞ্চি', en: 'Photo 4×6 inch' },
  { name: 'a4', bn: 'A4 (২১×২৯.৭ সেমি)', en: 'A4 (21×29.7 cm)' },
];

export function ResizeImageUnitsTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState('3.5');
  const [height, setHeight] = useState('4.5');
  const [unit, setUnit] = useState<LengthUnit>('cm');
  const [dpi, setDpi] = useState('300');
  const [customDpi, setCustomDpi] = useState('300');
  const [format, setFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
  const [quality, setQuality] = useState('0.9');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<{ width: number; height: number; size: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  function handleFile(next: File | null): void {
    setResultUrl(null);
    setResultInfo(null);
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

  function applyPreset(name: ResizeUnitsPresetName): void {
    const preset = RESIZE_UNITS_PRESETS[name];
    setWidth(String(preset.width));
    setHeight(String(preset.height));
    setUnit(preset.unit);
    setDpi(String(preset.dpi));
    setCustomDpi(String(preset.dpi));
  }

  async function handleResize(): Promise<void> {
    if (!file) return;
    const dpiNum = dpi === 'custom' ? (parseLocalizedNumber(customDpi) ?? NaN) : Number(dpi);
    if (!Number.isFinite(dpiNum) || dpiNum <= 0) {
      setError('bad-dpi');
      return;
    }
    const q = parseLocalizedNumber(quality) ?? NaN;
    if (!Number.isFinite(q) || q <= 0 || q > 1) {
      setError('bad-quality');
      return;
    }
    let dims: { width: number; height: number };
    try {
      dims = computeUnitsDimensions(parseLocalizedNumber(width) ?? NaN, parseLocalizedNumber(height) ?? NaN, unit, dpiNum);
    } catch {
      setError('bad-size');
      return;
    }
    setBusy(true);
    setError(null);
    setResultUrl(null);
    setResultInfo(null);
    try {
      const img = await loadImageFromFile(file);
      void img;
      const blob = await resizeImage(
        file,
        { width: dims.width, height: dims.height, lockAspectRatio: false, outputType: format, quality: q },
        realImageDeps(),
      );
      setResultInfo({ width: dims.width, height: dims.height, size: blob.size });
      setResultUrl(URL.createObjectURL(blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolSection
      id="resize-units-title"
      titleBn="এককে ছবির আকার বদলান"
      titleEn="Resize Image by Units"
      descBn="পিক্সেল, সেমি, মিমি বা ইঞ্চিতে মাপ দিন — DPI অনুযায়ী পিক্সেলে বদলে ছবি বানান।"
      descEn="Give the size in pixels, cm, mm or inches — converted to pixels at your DPI."
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        {PRESETS.map((p) => (
          <button key={p.name} type="button" style={{ minHeight: 44, padding: '8px 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 14, fontWeight: 600, cursor: 'pointer' }} onClick={() => applyPreset(p.name)}>
            {t({ bn: p.bn, en: p.en })}
          </button>
        ))}
      </div>
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="units-file">{t({ bn: 'ছবির ফাইল', en: 'Image file' })}</label>
          <input id="units-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="units-width">{t({ bn: 'প্রস্থ', en: 'Width' })}</label>
          <input id="units-width" style={inputStyle} type="text" inputMode="decimal" value={width} onChange={(e) => setWidth(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="units-height">{t({ bn: 'উচ্চতা', en: 'Height' })}</label>
          <input id="units-height" style={inputStyle} type="text" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="units-unit">{t({ bn: 'একক', en: 'Unit' })}</label>
          <select id="units-unit" style={inputStyle} value={unit} onChange={(e) => setUnit(e.target.value as LengthUnit)}>
            <option value="px">{t({ bn: 'পিক্সেল', en: 'Pixels' })}</option>
            <option value="cm">{t({ bn: 'সেমি', en: 'cm' })}</option>
            <option value="mm">{t({ bn: 'মিমি', en: 'mm' })}</option>
            <option value="in">{t({ bn: 'ইঞ্চি', en: 'inch' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="units-dpi">{t({ bn: 'DPI', en: 'DPI' })}</label>
          <select id="units-dpi" style={inputStyle} value={dpi} onChange={(e) => setDpi(e.target.value)}>
            <option value="72">72</option>
            <option value="96">96</option>
            <option value="150">150</option>
            <option value="300">300</option>
            <option value="custom">{t({ bn: 'নিজের DPI', en: 'Custom DPI' })}</option>
          </select>
        </div>
        {dpi === 'custom' ? (
          <div>
            <label style={labelStyle} htmlFor="units-custom-dpi">{t({ bn: 'নিজের DPI', en: 'Custom DPI' })}</label>
            <input id="units-custom-dpi" style={inputStyle} type="text" inputMode="numeric" value={customDpi} onChange={(e) => setCustomDpi(e.target.value)} />
          </div>
        ) : null}
        <div>
          <label style={labelStyle} htmlFor="units-format">{t({ bn: 'ফরম্যাট', en: 'Format' })}</label>
          <select id="units-format" style={inputStyle} value={format} onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/png' | 'image/webp')}>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
            <option value="image/webp">WebP</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="units-quality">{t({ bn: 'কোয়ালিটি (০–১)', en: 'Quality (0–1)' })}</label>
          <input id="units-quality" style={inputStyle} type="text" inputMode="decimal" value={quality} onChange={(e) => setQuality(e.target.value)} />
        </div>
      </div>
      <p style={noteStyle}>{t({ bn: 'উদাহরণ: ৩.৫×৪.৫ সেমি @৩০০ DPI মানে ৪১৩×৫৩১ পিক্সেল।', en: 'Example: 3.5×4.5 cm at 300 DPI means 413×531 pixels.' })}</p>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleResize()} loading={busy} disabled={!file}>
          {t({ bn: 'আকার বদলান', en: 'Resize image' })}
        </Button>
      </div>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
            : error === 'too-big'
              ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' })
              : error === 'bad-dpi'
                ? t({ bn: 'সঠিক DPI দিন।', en: 'Enter a valid DPI.' })
                : error === 'bad-quality'
                  ? t({ bn: 'কোয়ালিটি ০–১ এর মধ্যে দিন।', en: 'Quality must be between 0 and 1.' })
                  : error === 'bad-size'
                    ? t({ bn: 'সঠিক প্রস্থ ও উচ্চতা দিন — দুটোই ০-এর বেশি হতে হবে।', en: 'Enter a valid width and height — both must be above 0.' })
                    : t({ bn: 'ছবির আকার বদলানো যায়নি — ফাইলটি নষ্ট বা অসমর্থিত হতে পারে।', en: 'Could not resize the image — it may be corrupt or unsupported.' })}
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
          <img src={resultUrl} alt={t({ bn: 'আকার বদলানো ছবির প্রিভিউ', en: 'Preview of the resized image' })} style={{ display: 'block', maxWidth: '100%', maxHeight: 320, marginTop: 12, borderRadius: 8, border: '1px solid var(--line)' }} />
          <a ref={downloadRef} href={resultUrl} download={format === 'image/png' ? 'resized.png' : format === 'image/webp' ? 'resized.webp' : 'resized.jpg'} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
      <PrivacyNote />
    </ToolSection>
  );
}
