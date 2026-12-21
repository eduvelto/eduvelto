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
import { formatBytes } from '../../lib/tools/imageCanvas';
import { realImageDeps } from '../../lib/tools/imageConvert';
import { getSignaturePresetDims, renderSignatureExactBox, signatureDimsFromMm, type SignaturePresetName } from '../../lib/tools/resizeSignature';
import { resizeImage } from '../../lib/tools/imageResizer';
import { encodeUnderTarget, parseMaxKbInput } from '../../lib/tools/targetSize';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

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
  // Depth slice (17 Dec 2026): optional exact-KB target at the exact
  // pixel size, stale-result invalidation, result-format snapshot.
  const [targetKbInput, setTargetKbInput] = useState('');
  const [resultTarget, setResultTarget] = useState<{ kb: number; met: boolean } | null>(null);
  const [resultExt, setResultExt] = useState<'png' | 'jpg' | null>(null);
  const [autoJpgNotice, setAutoJpgNotice] = useState(false);
  const resultUrlRef = useRef<string | null>(null);

  function invalidateResult(): void {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    resultUrlRef.current = null;
    setResultUrl(null);
    setResultInfo(null);
    setResultTarget(null);
    setResultExt(null);
  }
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  function handleFile(next: File | null): void {
    invalidateResult();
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
    // A KB limit already typed forces JPG (PNG quality cannot shrink).
    if (targetKbInput.trim() !== '') {
      setFormat('image/jpeg');
      setAutoJpgNotice(next.type === 'image/png');
    } else {
      setFormat(next.type === 'image/png' ? 'image/png' : 'image/jpeg');
      setAutoJpgNotice(false);
    }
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
        ? signatureDimsFromMm(parseLocalizedNumber(customW) ?? NaN, parseLocalizedNumber(customH) ?? NaN, dpiNum)
        : getSignaturePresetDims(preset);
    } catch {
      setError('bad-size');
      return;
    }
    const parsed = parseMaxKbInput(targetKbInput);
    if (parsed.invalid) {
      setError('bad-target');
      return;
    }
    if (parsed.kb !== null && format === 'image/png') {
      // PNG has no quality to step down — say so instead of faking a fit.
      setError('target-needs-jpg');
      return;
    }
    setBusy(true);
    setError(null);
    invalidateResult();
    try {
      // Exact-box mode (18 Dec 2026): with aspect kept, the output is
      // always exactly the preset pixels — the signature fits inside
      // with padding (white for JPG, transparent for PNG) instead of
      // coming out smaller than the box a form checks for.
      const dims = target;
      const encode = async (quality: number): Promise<Blob> => {
        if (keepAspect) {
          const rendered = await renderSignatureExactBox(file, target.width, target.height, format, quality);
          return rendered.blob;
        }
        return resizeImage(
          file,
          { width: dims.width, height: dims.height, lockAspectRatio: false, outputType: format, quality },
          realImageDeps(),
        );
      };
      let blob: Blob;
      if (parsed.kb !== null) {
        const encoded = await encodeUnderTarget(encode, parsed.kb * 1024);
        blob = encoded.blob;
        setResultTarget({ kb: parsed.kb, met: encoded.met });
      } else {
        blob = await encode(0.92);
      }
      setResultInfo({ width: dims.width, height: dims.height, size: blob.size });
      setResultExt(format === 'image/png' ? 'png' : 'jpg');
      const url = URL.createObjectURL(blob);
      resultUrlRef.current = url;
      setResultUrl(url);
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
          <select id="sig-preset" style={inputStyle} value={preset} disabled={useCustom} onChange={(e) => { invalidateResult(); setPreset(e.target.value as SignaturePresetName); }}>
            {PRESETS.map((p) => (
              <option key={p.name} value={p.name}>{t({ bn: p.bn, en: p.en })}</option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 4 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44 }}>
            <input type="checkbox" checked={useCustom} onChange={(e) => { invalidateResult(); setUseCustom(e.target.checked); }} />
            {t({ bn: 'নিজের মাপ (মিমি) দিন', en: 'Use custom size (mm)' })}
          </label>
        </div>
        <div>
          <label style={labelStyle} htmlFor="sig-w">{t({ bn: 'প্রস্থ (মিমি)', en: 'Width (mm)' })}</label>
          <input id="sig-w" style={inputStyle} type="text" inputMode="decimal" disabled={!useCustom} value={customW} onChange={(e) => { invalidateResult(); setCustomW(e.target.value); }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="sig-h">{t({ bn: 'উচ্চতা (মিমি)', en: 'Height (mm)' })}</label>
          <input id="sig-h" style={inputStyle} type="text" inputMode="decimal" disabled={!useCustom} value={customH} onChange={(e) => { invalidateResult(); setCustomH(e.target.value); }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="sig-dpi">{t({ bn: 'DPI', en: 'DPI' })}</label>
          <select id="sig-dpi" style={inputStyle} value={dpi} onChange={(e) => { invalidateResult(); setDpi(e.target.value); }}>
            <option value="150">150</option>
            <option value="300">300</option>
            <option value="600">600</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="sig-format">{t({ bn: 'ফরম্যাট', en: 'Format' })}</label>
          <select id="sig-format" style={inputStyle} value={format} onChange={(e) => { invalidateResult(); setAutoJpgNotice(false); setFormat(e.target.value as 'image/png' | 'image/jpeg'); }}>
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPG</option>
          </select>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 4 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44 }}>
            <input type="checkbox" checked={keepAspect} onChange={(e) => { invalidateResult(); setKeepAspect(e.target.checked); }} />
            {t({ bn: 'অনুপাত ঠিক রেখে ঠিক মাপে (প্যাডিংসহ)', en: 'Keep aspect, exact size (padded)' })}
          </label>
        </div>
      </div>
      <p style={noteStyle}>{t({ bn: 'অনুপাত ঠিক রাখলে ফলাফল সবসময় ঠিক প্রিসেট মাপেরই হবে — স্বাক্ষর ভেতরে ফিট হয়ে চারপাশে ফাঁকা জায়গা (JPG-তে সাদা, PNG-তে স্বচ্ছ) থাকবে, টানা হবে না। বন্ধ করলে ঠিক মাপে টেনে বসানো হবে।', en: 'With aspect kept, the result is always exactly the preset size — the signature fits inside with padding around it (white for JPG, transparent for PNG) and is never stretched. Off, it is stretched to the exact size.' })}</p>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="sig-target-kb">
          {t({ bn: 'সর্বোচ্চ ফাইল আকার (KB) — ঐচ্ছিক', en: 'Maximum file size (KB) — optional' })}
        </label>
        <input id="sig-target-kb" style={inputStyle} type="text" inputMode="decimal" placeholder="60"
          value={targetKbInput}
          onChange={(e) => {
            invalidateResult();
            setTargetKbInput(e.target.value);
            // Auto-switch PNG -> JPG the moment a KB limit is entered,
            // instead of failing later with 'target-needs-jpg'.
            if (e.target.value.trim() !== '' && format === 'image/png') {
              setFormat('image/jpeg');
              setAutoJpgNotice(true);
            }
            if (e.target.value.trim() === '') setAutoJpgNotice(false);
          }} />
        <p style={noteStyle}>
          {t({
            bn: 'অনেক আবেদনে স্বাক্ষর যেমন ৬০ KB-এর নিচে চায় — পিক্সেল মাপ ঠিক রেখে JPG মান কমিয়ে আকার সীমার নিচে আনা হবে (PNG-তে এই সীমা দেওয়া যায় না)। ফাঁকা রাখলে কোনো সীমা থাকবে না।',
            en: 'Many applications ask for a signature under e.g. 60 KB — the pixel size stays exact and the JPG quality is lowered to fit (this limit cannot be applied to PNG). Leave blank for no limit.',
          })}
        </p>
        {autoJpgNotice ? (
          <p style={noteStyle} role="status">
            {t({ bn: 'KB সীমার জন্য ফরম্যাট নিজে থেকে JPG করা হয়েছে (PNG-তে সীমা দেওয়া যায় না)।', en: 'Format was switched to JPG automatically for the KB limit (PNG cannot take a size limit).' })}
          </p>
        ) : null}
      </div>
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
              : error === 'bad-target'
                ? t({ bn: 'সর্বোচ্চ আকার ঠিক নেই — ০-এর বেশি একটি সংখ্যা দিন (যেমন 60), অথবা ফাঁকা রাখুন।', en: 'The maximum size is not valid — enter a number above 0 (e.g. 60), or leave it blank.' })
                : error === 'target-needs-jpg'
                  ? t({ bn: 'KB সীমা দিলে ফরম্যাট JPG বাছুন — PNG-র মান কমিয়ে আকার ছোট করা যায় না।', en: 'Choose JPG format when setting a KB limit — a PNG cannot be shrunk by lowering quality.' })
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
          {resultTarget ? (
            <p style={{ margin: '0 0 6px', fontSize: 14, color: resultTarget.met ? undefined : '#b3261e' }}>
              {resultTarget.met
                ? t({ bn: `আকার ${resultTarget.kb} KB সীমার নিচে আছে।`, en: `The file is under the ${resultTarget.kb} KB limit.` })
                : t({ bn: `সতর্কতা: সর্বনিম্ন মানেও ফাইলটি ${resultTarget.kb} KB-এর নিচে আনা যায়নি — এটাই সবচেয়ে ছোট সংস্করণ।`, en: `Warning: even at the lowest quality the file could not be brought under ${resultTarget.kb} KB — this is the smallest version.` })}
            </p>
          ) : null}
          <img src={resultUrl} alt={t({ bn: 'স্বাক্ষরের প্রিভিউ', en: 'Signature preview' })} style={{ display: 'block', maxWidth: '100%', maxHeight: 200, marginTop: 12, borderRadius: 8, border: '1px solid var(--line)', background: '#fff' }} />
          <a ref={downloadRef} href={resultUrl} download={resultExt === 'png' ? 'signature.png' : 'signature.jpg'} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
      <PrivacyNote />
    </ToolSection>
  );
}
