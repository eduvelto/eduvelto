// Eduvelto — Color Converter tool UI.
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Pure logic lives in src/lib/tools — this file is presentation only.

import { useMemo, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, CopyButton, ButtonRow, ExampleButton, ClearButton, shortInputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { convertColor, rgbString, hslString, cmykString } from '../../lib/tools/colorConverter';


const errorStyle: CSSProperties = {
  marginTop: 12,
  padding: '10px 12px',
  borderRadius: 8,
  background: '#fef2f2',
  color: '#991b1b',
  fontSize: 14,
};

// WCAG relative luminance (same formula as the contrast-ratio-checker spec).
function luminance({ r, g, b }: { r: number; g: number; b: number }): number {
  const linear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
}

// Swatch label: white or deep forest #142b3b, whichever contrasts better
// against the swatch colour (white wins for the default #12766e at 5.47:1).
function swatchTextColor(rgb: { r: number; g: number; b: number }): string {
  const l = luminance(rgb);
  const whiteContrast = 1.05 / (l + 0.05);
  const darkL = luminance({ r: 0x14, g: 0x2b, b: 0x3b });
  const darkContrast = (l + 0.05) / (darkL + 0.05);
  return whiteContrast >= darkContrast ? '#ffffff' : '#142b3b';
}

export function ColorConverterTool() {
  const { t } = useLanguage();
  const [input, setInput] = useState('#12766e');
  const color = useMemo(() => convertColor(input), [input]);
  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="রং কনভার্টার" titleEn="Color Converter" descBn="HEX, RGB, HSL, CMYK ও নাম দেওয়া রংয়ের মধ্যে রূপান্তর করুন।" descEn="Convert colours between HEX, RGB, HSL, CMYK and named colours." />
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 220px' }}>
          <label style={labelStyle} htmlFor="cc-input">{t({ bn: 'রং লিখুন (HEX / rgb() / hsl() / cmyk() / নাম)', en: 'Enter a colour (HEX / rgb() / hsl() / cmyk() / name)' })}</label>
          <input id="cc-input" style={shortInputStyle} value={input} onChange={(e) => setInput(e.target.value)} placeholder="#12766e" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="cc-picker">{t({ bn: 'বেছে নিন', en: 'Pick' })}</label>
          <input id="cc-picker" type="color" style={{ width: 64, height: 44, padding: 4, borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)' }} value={color ? color.hex : '#000000'} onChange={(e) => setInput(e.target.value)} />
        </div>
      </div>
      {color ? (
        <>
          <div style={{ marginTop: 16, height: 90, borderRadius: 12, background: color.hex, border: '1px solid var(--line)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: swatchTextColor(color.rgb), fontWeight: 700 }}>
            {color.hex}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, marginTop: 12 }}>
            {[
              { label: 'HEX', value: color.hex },
              { label: 'RGB', value: rgbString(color.rgb) },
              { label: 'HSL', value: hslString(color.hsl) },
              { label: 'CMYK', value: cmykString(color.cmyk) },
              ...(color.name ? [{ label: t({ bn: 'নাম', en: 'Name' }), value: color.name }] : []),
              ...(color.alpha !== undefined
                ? [{ label: 'RGBA', value: `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.alpha})` }]
                : []),
            ].map((row) => (
              <div key={row.label} style={{ background: 'var(--card)', border: '1px solid var(--line)', borderRadius: 10, padding: '12px' }}>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{row.label}</div>
                <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'monospace', wordBreak: 'break-all' }}>{row.value}</div>
                <div style={{ marginTop: 8 }}><CopyButton text={row.value} /></div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div style={errorStyle} role="alert">{t({ bn: 'রংটি চেনা যায়নি। উদাহরণ: #12766e, rgb(18, 118, 110), hsl(175, 74%, 27%), cmyk(85%, 0%, 7%, 54%) বা red, teal, rebeccapurple-এর মতো রংয়ের নাম। RGB-র মান ০–২৫৫ ও শতকরা মান ০–১০০ হতে হবে।', en: 'Could not read that colour. Examples: #12766e, rgb(18, 118, 110), hsl(175, 74%, 27%), cmyk(85%, 0%, 7%, 54%) or a colour name like red, teal or rebeccapurple. RGB values must be 0–255 and percentages 0–100.' })}</div>
      )}
      <ButtonRow>
        <ExampleButton onLoad={() => setInput('#f59e0b')} />
        <ClearButton onClear={() => setInput('')} disabled={input === ''} />
      </ButtonRow>
      <p style={noteStyle}>{t({ bn: 'rgb(255 0 0), rgba(255, 0, 0, 0.5), #ff000080-এর মতো স্বচ্ছতাসহ রং, red/teal/rebeccapurple-এর মতো নাম (transparent-ও) এবং বাংলা সংখ্যাও চলবে। রংটির ঠিক নাম থাকলে নামটিও দেখানো হয়; স্বচ্ছতা থাকলে RGBA মান আলাদা করে দেখানো হয়।', en: 'Modern forms like rgb(255 0 0), rgba(255, 0, 0, 0.5) and #ff000080 work too, as do names like red, teal and rebeccapurple (and transparent) and Bangla digits. When the colour has an exact name it is shown too; when transparency is present, the RGBA value is shown separately.' })}</p>
    </section>
  );
}
