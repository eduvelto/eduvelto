// Eduvelto — Resize Signature tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1). Transparent PNG
// input stays PNG by default; JPG input can output JPG or PNG. All work is
// in the browser — nothing is uploaded.
import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { ToolSection } from './eduToolUi';
import { errorStyle, gridStyle, inputStyle, isOverLimit, labelStyle, noteStyle, PrivacyNote, resultStyle } from './toolShared';
import { formatBytes, loadImageFromFile } from '../../lib/tools/imageCanvas';
import { realImageDeps } from '../../lib/tools/imageConvert';
import { computeSignatureDims, getSignaturePresetDims, signatureDimsFromMm, type SignaturePresetName } from '../../lib/tools/resizeSignature';
import { resizeImage } from '../../lib/tools/imageResizer';

const PRESETS: { name: SignaturePresetName; bn: string; en: string }[] = [
  { name: 'sixCmTwoCm', bn: '৬ সেমি × ২ সেমি @৩০০ DPI (৭০৯×২৩৬)', en: '6cm × 2cm @300 DPI (709×236)' },
  { name: 'fiftyMmTwentyMm', bn: '৫০ মিমি × ২০ মিমি @৩০০ DPI (৫৯১×২৩৬)', en: '50mm × 20mm @300 DPI (591×236)' },
  { name: 'teletalk300x80', bn: 'টেলিটক স্বাক্ষর (৩০০×৮০)', en: 'Teletalk signature (300×80)' },
];

export function ResizeSignatureTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [preset, setPreset] = useState<SignaturePresetName>('sixCmTwoCm');
  const [customW, setCustomW] = useState('60');
  const [customH, setCustomH] = useState('20');
  const [dpi, setDpi] = useState('300');
  const [useCustom, setUseCustom] = useState(false);
  const [keepAspect, setKeepAspect] = useState(true);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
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
    setFormat(next.type === 'image/png' ? 'image/png' : 'image/jpeg');
  }

  async function handleResize(): Promise<void> {
    if (!file) return;
    const dpiNum = Number(dpi);
    if (!Number.isFinite(dpiNum) || dpiNum <= 0) {
      setError('bad-dpi');
      return;
    }
    let target: { width: number; height: number };
    try {
      target = useCustom
        ? signatureDimsFromMm(Number(customW), Number(customH), dpiNum)
        : getSignaturePresetDims(preset);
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
      const dims = computeSignatureDims(img.naturalWidth, img.naturalHeight, target.width, target.height, keepAspect);
      const blob = await resizeImage(
        file,
        { width: dims.width, height: dims.height, lockAspectRatio: false, outputType: format, quality: 0.92 },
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
      id="resize-signature-title"
      titleBn="স্বাক্ষরের আকার বদলান"
      titleEn="Resize Signature"
      descBn="আবেদনের স্বাক্ষর ঠিক মাপে বানান — ৬×২ সেমি, ৫০×২০ মিমি বা টেলিটক ৩০০×৮০। স্বচ্ছ PNG স্বচ্ছই থাকে।"
      descEn="Make your signature the exact size for applications — 6×2cm, 50×20mm or Teletalk 300×80. A transparent PNG stays transparent."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="sig-file">{t({ bn: 'স্বাক্ষরের ছবি', en: 'Signature image' })}</label>
          <input id="sig-file" style={inputStyle} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="sig-preset">{t({ bn: 'প্রিসেট', en: 'Preset' })}</label>
          <select id="sig-preset" style={inputStyle} value={preset} disabled={useCustom} onChange={(e) => setPreset(e.target.value as SignaturePresetName)}>
            {PRESETS.map((p) => (
              <option key={p.name} value={p.name}>{t({ bn: p.bn, en: p.en })}</option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 4 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44 }}>
            <input type="checkbox" checked={useCustom} onChange={(e) => setUseCustom(e.target.checked)} />
            {t({ bn: 'নিজের মাপ (মিমি) দিন', en: 'Use custom size (mm)' })}
          </label>
        </div>
        <div>
          <label style={labelStyle} htmlFor="sig-w">{t({ bn: 'প্রস্থ (মিমি)', en: 'Width (mm)' })}</label>
          <input id="sig-w" style={inputStyle} type="number" min="1" disabled={!useCustom} value={customW} onChange={(e) => setCustomW(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="sig-h">{t({ bn: 'উচ্চতা (মিমি)', en: 'Height (mm)' })}</label>
          <input id="sig-h" style={inputStyle} type="number" min="1" disabled={!useCustom} value={customH} onChange={(e) => setCustomH(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="sig-dpi">{t({ bn: 'DPI', en: 'DPI' })}</label>
          <select id="sig-dpi" style={inputStyle} value={dpi} onChange={(e) => setDpi(e.target.value)}>
            <option value="150">150</option>
            <option value="300">300</option>
            <option value="600">600</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="sig-format">{t({ bn: 'ফরম্যাট', en: 'Format' })}</label>
          <select id="sig-format" style={inputStyle} value={format} onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')}>
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPG</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 4 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44 }}>
            <input type="checkbox" checked={keepAspect} onChange={(e) => setKeepAspect(e.target.checked)} />
            {t({ bn: 'অনুপাত ঠিক রাখুন (ফিট)', en: 'Keep aspect ratio (fit)' })}
          </label>
        </div>
      </div>
      <p style={noteStyle}>{t({ bn: 'অনুপাত ঠিক রাখলে ছবিটি বাক্সের ভেতরে ফিট হবে; বন্ধ করলে ঠিক মাপে টেনে বসানো হবে।', en: 'With aspect kept, the image fits inside the box; off, it is stretched to the exact size.' })}</p>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleResize()} loading={busy} disabled={!file}>
          {t({ bn: 'আকার বদলান', en: 'Resize signature' })}
        </Button>
      </div>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-image'
            ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG or similar).' })
            : error === 'too-big'
              ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' })
              : error === 'bad-dpi'
                ? t({ bn: 'সঠিক DPI দিন।', en: 'Enter a valid DPI.' })
                : error === 'bad-size'
                  ? t({ bn: 'সঠিক প্রস্থ ও উচ্চতা (মিমি) দিন — দুটোই ০-এর বেশি হতে হবে।', en: 'Enter a valid width and height in mm — both must be above 0.' })
                  : t({ bn: 'স্বাক্ষরের আকার বদলানো যায়নি — ফাইলটি নষ্ট বা অসমর্থিত হতে পারে।', en: 'Could not resize the signature — the file may be corrupt or unsupported.' })}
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
          <img src={resultUrl} alt={t({ bn: 'স্বাক্ষরের প্রিভিউ', en: 'Signature preview' })} style={{ display: 'block', maxWidth: '100%', maxHeight: 200, marginTop: 12, borderRadius: 8, border: '1px solid var(--line)', background: '#fff' }} />
          <a ref={downloadRef} href={resultUrl} download={format === 'image/png' ? 'signature.png' : 'signature.jpg'} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
      <PrivacyNote />
    </ToolSection>
  );
}
