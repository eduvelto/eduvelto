// Eduvelto — Barcode Generator tool UI (landed 27 Nov 2026, A-tools).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: validateBarcodeValue() + ean13CheckDigit() + renderBarcode() in src/lib/tools/qrBarcode.ts; JsBarcode loads via dynamic import() only.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import RewardedAdButton from '../../components/RewardedAdButton';
import { ToolHero, CopyButton, ButtonRow, ClearButton, ExampleButton, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { validateBarcodeValue, ean13CheckDigit, upcCheckDigit, normalizeBarcodeValue, renderBarcode, type BarcodeFormat } from '../../lib/tools/qrBarcode';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';


const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};



function downloadText(filename: string, text: string, type = 'text/plain'): void {
  const blob = new Blob([text], { type: `${type};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// v0.2.7 (A1): downloadBlob is the canonical app-aware helper from
// pdfSample (native path: cache + share sheet) — no local copy.
const FORMATS: readonly { id: BarcodeFormat; bn: string; en: string }[] = [
  { id: 'CODE128', bn: 'CODE128 (সাধারণ)', en: 'CODE128 (general)' },
  { id: 'EAN13', bn: 'EAN-13 (পণ্য/বই)', en: 'EAN-13 (products/books)' },
  { id: 'CODE39', bn: 'CODE39', en: 'CODE39' },
  { id: 'UPC', bn: 'UPC-A', en: 'UPC-A' },
];

export function BarcodeGeneratorTool() {
  const { t, lang } = useLanguage();
  const [format, setFormat] = useState<BarcodeFormat>('CODE128');
  const [value, setValue] = useState('HELLO123');
  const [height, setHeight] = useState('100');
  const [showValue, setShowValue] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkHint, setCheckHint] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const renderSeq = useRef(0);

  // The value actually encoded: Bangla digits normalised, CODE39
  // upper-cased, and the computed check digit appended for 12-digit
  // EAN-13 / 11-digit UPC-A — so copy and download match the bars.
  const normalized = normalizeBarcodeValue(format, value);
  let effectiveValue = normalized;
  try {
    if (format === 'EAN13' && /^\d{12}$/.test(normalized)) effectiveValue = normalized + ean13CheckDigit(normalized);
    if (format === 'UPC' && /^\d{11}$/.test(normalized)) effectiveValue = normalized + upcCheckDigit(normalized);
  } catch { /* validation below reports it */ }

  function localizeError(e: unknown): string {
    const msg = e instanceof Error ? e.message : '';
    if (lang !== 'bn') return msg || 'Invalid barcode value';
    if (/check digit is wrong/.test(msg)) return `চেক ডিজিট ভুল — শেষের অঙ্কটি হওয়া উচিত ${msg.slice(-1)}।`;
    if (/EAN-13 needs/.test(msg)) return 'EAN-13-এর জন্য ১২ অঙ্ক (চেক ডিজিট হিসাব করা হবে) বা ১৩ অঙ্ক দিন।';
    if (/UPC-A needs/.test(msg)) return 'UPC-A-এর জন্য ১১ অঙ্ক (চেক ডিজিট হিসাব করা হবে) বা ১২ অঙ্ক দিন।';
    if (/CODE39 only/.test(msg)) return 'CODE39-এ শুধু A-Z, 0-9 আর - . স্পেস $ / + % চলে।';
    if (/CODE128 only/.test(msg)) return 'CODE128-এ শুধু সাধারণ ASCII অক্ষর, সংখ্যা ও চিহ্ন চলে — বাংলা বা ইমোজি চলবে না।';
    if (/too long/.test(msg)) return 'মানটি খুব লম্বা — ৮০ অক্ষরের মধ্যে রাখুন।';
    if (/Type the barcode/.test(msg)) return 'আগে বারকোডের মান লিখুন।';
    return 'বারকোডের মানটি ঠিক নয়।';
  }

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const seq = renderSeq.current + 1;
    renderSeq.current = seq;
    try {
      validateBarcodeValue(format, value);
      setError(null);
      const clampedHeight = Math.min(200, Math.max(40, parseLocalizedNumber(height) ?? 100));
      void renderBarcode(svg, value, format, { height: clampedHeight, displayValue: showValue }).catch((e: unknown) => {
        if (renderSeq.current === seq) setError(localizeError(e));
      });
    } catch (e) {
      setError(localizeError(e));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [format, value, height, showValue, lang]);

  function computeCheckDigit(): void {
    if (format !== 'EAN13' && format !== 'UPC') return;
    try {
      const base = normalizeBarcodeValue(format, value);
      const d = format === 'EAN13' ? ean13CheckDigit(base) : upcCheckDigit(base);
      setValue(`${base}${d}`);
      setCheckHint(t({ bn: `চেক ডিজিট ${d} যোগ করা হয়েছে।`, en: `Check digit ${d} added.` }));
    } catch (e) {
      setError(localizeError(e));
    }
  }

  function downloadSvg(): void {
    const svg = svgRef.current;
    if (!svg) return;
    const text = new XMLSerializer().serializeToString(svg);
    downloadText('eduvelto-barcode.svg', text, 'image/svg+xml');
  }

  function downloadPng(): void {
    const svg = svgRef.current;
    if (!svg) return;
    const text = new XMLSerializer().serializeToString(svg);
    const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width || 400;
      canvas.height = img.height || 140;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((blob) => {
        if (blob) downloadBlob('eduvelto-barcode.png', blob);
        URL.revokeObjectURL(url);
      }, 'image/png');
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="বারকোড জেনারেটর" titleEn="Barcode Generator" descBn="দোকানের লেবেল, লাইব্রেরির বই বা পরীক্ষার প্রবেশপত্রের জন্য বারকোড বানান।" descEn="Make barcodes for shop price labels, library books or exam admit cards." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="bc-format">{t({ bn: 'বারকোডের ধরন', en: 'Barcode type' })}</label>
          <select id="bc-format" style={inputStyle} value={format} onChange={(e) => { setFormat(e.target.value as BarcodeFormat); setCheckHint(null); }}>
            {FORMATS.map((f) => (<option key={f.id} value={f.id}>{t({ bn: f.bn, en: f.en })}</option>))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="bc-value">{t({ bn: 'বারকোডের মান', en: 'Barcode value' })}</label>
          <input id="bc-value" style={inputStyle} type="text" value={value} onChange={(e) => { setValue(e.target.value); setCheckHint(null); }} placeholder={format === 'EAN13' ? '890103089523' : 'HELLO123'} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="bc-height">{t({ bn: 'উচ্চতা (পিক্সেল)', en: 'Height (pixels)' })}</label>
          <input id="bc-height" style={inputStyle} type="text" inputMode="numeric" value={height} onChange={(e) => setHeight(e.target.value)} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 12, alignItems: 'center' }}>
        <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15 }}>
          <input type="checkbox" checked={showValue} onChange={(e) => setShowValue(e.target.checked)} />
          {t({ bn: 'নিচে মানটি দেখান', en: 'Show the value below' })}
        </label>
        {format === 'EAN13' || format === 'UPC' ? (
          <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={computeCheckDigit}>
            {t({ bn: 'চেক ডিজিট হিসাব করুন', en: 'Compute check digit' })}
          </button>
        ) : null}
        <ExampleButton onLoad={() => { setFormat('CODE128'); setValue('HELLO123'); setCheckHint(null); }} />
        <ClearButton onClear={() => { setValue(''); setCheckHint(null); }} disabled={value === ''} />
      </div>
      {checkHint ? <p style={noteStyle} role="status">{checkHint}</p> : null}
      {error ? <p style={errorStyle} role="alert">{error}</p> : (
        <>
          <div style={{ marginTop: 16, textAlign: 'center', background: '#fff', border: '1px solid var(--line)', borderRadius: 12, padding: 16 }}>
            <svg ref={svgRef} style={{ maxWidth: '100%' }} role="img" aria-label={t({ bn: 'তৈরি করা বারকোড', en: 'Generated barcode' })} />
          </div>
          <ButtonRow>
            {/* Ads rollout B3 (27 Nov 2026): this download goes through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). */}
            <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={downloadPng} />
            {/* Ads rollout B3 (27 Nov 2026): this download goes through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). */}
            <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={downloadSvg} />
            <CopyButton text={effectiveValue} labelBn="মানটি কপি করুন" labelEn="Copy the value" />
          </ButtonRow>
        </>
      )}
      <p style={noteStyle}>{t({ bn: 'EAN-13-এ ১২ অঙ্ক বা UPC-A-তে ১১ অঙ্ক দিলে চেক ডিজিট হিসাব করে দেওয়া হয়; ভুল চেক ডিজিট থাকলে কোন অঙ্কটি হওয়া উচিত তা জানানো হয়। CODE128-এ শুধু ASCII অক্ষর চলে, বাংলা নয়। বইয়ের ISBN-13 আসলে ৯৭৮/৯৭৯ দিয়ে শুরু হওয়া EAN-13। CODE39-এ ছোট হাতের অক্ষর আপনা থেকে বড় হাতে বদলে যায়।', en: 'For EAN-13 enter 12 digits, or 11 for UPC-A, and the check digit is computed; a wrong check digit tells you which digit it should be. CODE128 encodes ASCII only, not Bangla. A book ISBN-13 is EAN-13 starting with 978/979. CODE39 upper-cases lowercase letters automatically.' })}</p>
    </section>
  );
}
