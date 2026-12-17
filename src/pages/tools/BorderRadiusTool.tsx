// Eduvelto — Border Radius Generator tool UI (Design batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: buildBorderRadius() in
// src/lib/tools/borderRadius.ts. Set each corner in px, % or rem,
// preview the shape and copy the shortest border-radius CSS.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildBorderRadius, borderRadiusCss, type RadiusUnit } from '../../lib/tools/borderRadius';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { downloadBlob } from '../../lib/tools/pdfSample';

const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { margin: '10px 0', padding: '12px', borderRadius: 8, background: '#ffffff', border: '1px solid var(--line)', fontSize: 13, lineHeight: 1.7, overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all' };

export function BorderRadiusTool() {
  const { t, lang } = useLanguage();
  const [topLeft, setTopLeft] = useState('16');
  const [topRight, setTopRight] = useState('16');
  const [bottomRight, setBottomRight] = useState('16');
  const [bottomLeft, setBottomLeft] = useState('16');
  const [unit, setUnit] = useState<RadiusUnit>('px');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  // Blank is not 0, Bangla digits work, and a negative value is an
  // honest error instead of silently becoming 0 in the CSS.
  const parsed = [topLeft, topRight, bottomRight, bottomLeft].map(parseLocalizedNumber);
  const valid = parsed.every((v) => v !== null && v >= 0);
  const corners = {
    topLeft: parsed[0] ?? 0, topRight: parsed[1] ?? 0,
    bottomRight: parsed[2] ?? 0, bottomLeft: parsed[3] ?? 0,
  };
  let css = '';
  let previewRadius = '0px';
  if (valid) {
    try {
      css = borderRadiusCss(corners, unit);
      previewRadius = buildBorderRadius(corners, unit);
    } catch {
      css = '';
    }
  }
  const inputError = valid && css !== '' ? null : t({
    bn: 'প্রতিটি কোণায় শূন্য বা তার বেশি সঠিক সংখ্যা দিন।',
    en: 'Enter a correct number, zero or more, for every corner.',
  });

  function copyCss(): void {
    setError(null);
    setDone(null);
    if (!css) {
      setError(inputError);
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(css).then(
        () => setDone(t({ bn: 'border-radius CSS কপি হয়েছে।', en: 'The border-radius CSS is copied.' })),
        () => setError(t({ bn: 'কপি করা যায়নি — CSS লাইনটি নিজে বেছে কপি করুন।', en: 'Copy failed — select the CSS line and copy it manually.' })),
      );
    } else {
      setError(t({ bn: 'কপি করা যায়নি — CSS লাইনটি নিজে বেছে কপি করুন।', en: 'Copy failed — select the CSS line and copy it manually.' }));
    }
  }

  function cornerInput(id: string, labelBn: string, labelEn: string, value: string, setValue: (v: string) => void) {
    return (
      <div>
        <label style={optionLabelStyle} htmlFor={id}>{t({ bn: labelBn, en: labelEn })}</label>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(null); setDone(null); }}
          style={inputStyle}
        />
      </div>
    );
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="বর্ডার রেডিয়াস জেনারেটর" titleEn="Border Radius Generator" descBn="প্রতিটি কোণা px, % বা rem-এ ঠিক করুন, আকারটি লাইভ দেখুন, আর সবচেয়ে ছোট border-radius CSS কপি করুন।" descEn="Set each corner in px, % or rem, preview the shape and copy the shortest border-radius CSS." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={copyCss}
        runDisabled={!css}
        runLabelBn="CSS কপি করুন"
        runLabelEn="Copy CSS"
        busyLabelBn="কপি হচ্ছে…"
        busyLabelEn="Copying…"
        noteBn="কোণাগুলো মিলে গেলে CSS নিজে ছোট হয়ে যায় — চারটি সমান মান একটি মানে লেখা হয়।"
        noteEn="Equal corners collapse to one value — when pairs match, CSS lets you write fewer values."
        dropZone={
          <div>
            <div style={{ borderRadius: 16, border: '1px solid var(--line)', background: 'var(--tool-cream, #f4f1e9)', padding: 40, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  width: 180,
                  height: 120,
                  background: 'var(--tool-primary, #0a3d2c)',
                  borderRadius: previewRadius,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14,
                  fontWeight: 700,
                  color: '#ffffff',
                }}
              >
                {t({ bn: 'প্রিভিউ', en: 'Preview' })}
              </div>
            </div>
            <pre style={preStyle}>{css || inputError}</pre>
            <p style={noteStyle}>{t({ bn: 'প্রিভিউ টাইপ করার সঙ্গে সঙ্গে বদলায়, তাই বসানোর আগেই ফলাফল জানা যায়।', en: 'The preview updates as you type, so you know the result before you paste it.' })}</p>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'কোণার নিয়ম', en: 'Corner options' })}</legend>
            <label style={optionLabelStyle} htmlFor="radius-unit">{t({ bn: 'একক', en: 'Unit' })}</label>
            <select id="radius-unit" value={unit} onChange={(e) => setUnit(e.target.value as RadiusUnit)} style={inputStyle}>
              <option value="px">{t({ bn: 'পিক্সেল (px)', en: 'Pixels (px)' })}</option>
              <option value="%">{t({ bn: 'শতাংশ (%)', en: 'Percent (%)' })}</option>
              <option value="rem">{t({ bn: 'রেম (rem)', en: 'Rem (rem)' })}</option>
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
              {cornerInput('radius-tl', 'উপরে বাম', 'Top left', topLeft, setTopLeft)}
              {cornerInput('radius-tr', 'উপরে ডান', 'Top right', topRight, setTopRight)}
              {cornerInput('radius-br', 'নিচে ডান', 'Bottom right', bottomRight, setBottomRight)}
              {cornerInput('radius-bl', 'নিচে বাম', 'Bottom left', bottomLeft, setBottomLeft)}
            </div>
            <p style={noteStyle}>{t({ bn: 'মানগুলো ঘড়ির কাঁটার দিকে যায়: উপরে বাম, উপরে ডান, নিচে ডান, নিচে বাম।', en: 'Values go clockwise from the top left: top left, top right, bottom right, bottom left.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{css}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={css} labelBn="CSS কপি করুন" labelEn="Copy CSS" />
              <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadBlob('border-radius.css', new Blob([css], { type: 'text/css;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
