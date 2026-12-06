// Eduvelto — Color Shades Generator tool UI (Design batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: generateShades() in
// src/lib/tools/colorShades.ts. Turn one colour into an eleven-step
// scale from 50 to 950, like a Tailwind palette, ready to paste as
// CSS variables. 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { generateShades, shadesToCss, SHADE_STEPS, type ShadeStep } from '../../lib/tools/colorShades';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: '#0a3d2c' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { margin: '10px 0', padding: '12px', borderRadius: 8, background: '#ffffff', border: '1px solid var(--line)', fontSize: 13, lineHeight: 1.7, overflowX: 'auto', whiteSpace: 'pre' };

export function ColorShadesTool() {
  const { t, lang } = useLanguage();
  const [baseHex, setBaseHex] = useState('#2563eb');
  const [baseStep, setBaseStep] = useState(500);
  const [varName, setVarName] = useState('brand');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  let shades: ShadeStep[] = [];
  let libError: string | null = null;
  try {
    shades = generateShades(baseHex, baseStep);
  } catch (err) {
    libError = err instanceof Error ? err.message : '';
  }

  const css = shades.length > 0 ? shadesToCss(varName, shades) : '';

  function copyCss(): void {
    setError(null);
    setDone(null);
    if (libError || !css) {
      setError(libError ?? t({ bn: 'আগে সঠিক রং দিন।', en: 'Enter a valid colour first.' }));
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(css).then(() => {
        setDone(t({ bn: 'CSS ভেরিয়েবল কপি হয়েছে।', en: 'The CSS variables are copied.' }));
      });
    }
  }

  function copySwatch(hex: string): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(hex).then(() => setCopiedHex(hex));
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="কালার শেডস জেনারেটর" titleEn="Color Shades Generator" descBn="একটি রং থেকে ৫০ থেকে ৯৫০ পর্যন্ত এগারো ধাপের স্কেল বানান — Tailwind প্যালেটের মতো, CSS ভেরিয়েবল হিসেবে বসানোর জন্য তৈরি।" descEn="Turn one colour into an eleven-step scale from 50 to 950, like the Tailwind palette, ready to paste as CSS variables." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => { setBaseHex('#2563eb'); setBaseStep(500); setVarName('brand'); setError(null); setDone(null); }}
        onRun={copyCss}
        runDisabled={shades.length === 0}
        runLabelBn="CSS কপি করুন"
        runLabelEn="Copy CSS"
        busyLabelBn="কপি হচ্ছে…"
        busyLabelEn="Copying…"
        noteBn="বেজ রং ঠিক যেমন আছে, বেছে নেওয়া ধাপে তেমনই থাকে; হালকা ও গাঢ় ধাপগুলো OKLCH-এ সমান দূরত্বে সাজানো হয়।"
        noteEn="Your colour stays exactly as it is at the step you choose; the lighter and darker steps are spaced evenly in OKLCH."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="shades-base">
              {t({ bn: 'বেজ রং', en: 'Base colour' })}
            </label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                id="shades-base"
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(baseHex) ? baseHex : '#2563eb'}
                onChange={(e) => { setBaseHex(e.target.value); setError(null); setDone(null); }}
                style={{ width: 48, height: 40, padding: 2, borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', cursor: 'pointer' }}
              />
              <input
                type="text"
                value={baseHex}
                onChange={(e) => { setBaseHex(e.target.value); setError(null); setDone(null); }}
                placeholder="#2563eb"
                aria-label={t({ bn: 'হেক্স কোড', en: 'Hex code' })}
                style={inputStyle}
              />
            </div>
            {libError ? <p style={errorStyle} role="alert">{libError}</p> : null}
            {shades.length > 0 ? (
              <div style={{ marginTop: 16 }}>
                <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 600, color: '#0a3d2c' }}>
                  {t({ bn: 'স্কেল — যেকোনো সোয়াচে চাপ দিলে তার হেক্স কপি হয়', en: 'Scale — tap any swatch to copy its hex' })}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(11, 1fr)', gap: 4 }}>
                  {shades.map((s) => (
                    <button
                      key={s.step}
                      type="button"
                      onClick={() => copySwatch(s.hex)}
                      title={s.hex}
                      aria-label={`${s.step}: ${s.hex}`}
                      style={{ height: 56, borderRadius: 8, border: copiedHex === s.hex ? '2px solid #0a3d2c' : '1px solid var(--line)', background: s.hex, cursor: 'pointer', padding: 0 }}
                    />
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(11, 1fr)', gap: 4, marginTop: 4 }}>
                  {shades.map((s) => (
                    <span key={s.step} style={{ fontSize: 11, textAlign: 'center', color: 'var(--muted)' }}>{s.step}</span>
                  ))}
                </div>
                {copiedHex ? (
                  <p style={{ margin: '8px 0 0', fontSize: 13, color: '#0a3d2c' }}>
                    {t({ bn: `${copiedHex} কপি হয়েছে।`, en: `${copiedHex} copied.` })}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'স্কেলের নিয়ম', en: 'Scale options' })}</legend>
            <label style={optionLabelStyle} htmlFor="shades-step">{t({ bn: 'বেজ রং কোন ধাপে থাকবে', en: 'Where the base colour sits' })}</label>
            <select id="shades-step" value={baseStep} onChange={(e) => setBaseStep(Number(e.target.value))} style={inputStyle}>
              {SHADE_STEPS.map((step) => (
                <option key={step} value={step}>{step}</option>
              ))}
            </select>
            <p style={noteStyle}>{t({ bn: 'সাধারণত ৫০০। হালকা রং নিচের ধাপে, গাঢ় রং উপরের ধাপে রাখলে স্কেল ছড়িয়ে যায়।', en: 'Usually 500. Put a pale colour on a lower step and a deep one higher so the scale spreads out.' })}</p>
            <label style={optionLabelStyle} htmlFor="shades-name">{t({ bn: 'ভেরিয়েবলের নাম', en: 'Variable name' })}</label>
            <input id="shades-name" type="text" value={varName} onChange={(e) => setVarName(e.target.value)} placeholder="brand" style={inputStyle} />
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
              <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadBlob('shades.css', new Blob([css], { type: 'text/css;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'বেজ রং বেছে নিন — পিকার থেকে নিন বা হেক্স কোড বসান।', en: 'Pick a base colour in Color Shades Generator. Use the picker or paste a hex code.' })}</li>
          <li>{t({ bn: 'বেজ রং কোন ধাপে থাকবে তা ঠিক করুন — ৫০০-এ রাখুন, বা হালকা রং হলে নিচে, গাঢ় রং হলে উপরে নিন। ভেরিয়েবলের নাম দিন।', en: 'Choose where it sits. Keep it at 500, or move it lower for a light colour and higher for a dark one. Give the scale a name for the variables.' })}</li>
          <li>{t({ bn: 'স্কেল কপি করুন — যেকোনো সোয়াচে চাপ দিলে তার হেক্স কপি হয়, বা Copy as CSS দিয়ে এগারোটি ধাপ একসাথে নিন।', en: 'Copy the scale. Click any swatch for its hex code, or press Copy CSS for all eleven.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'টিন্ট হলো সাদার দিকে মেশানো রং, শেড হলো কালোর দিকে মেশানো রং। ডিজাইন সিস্টেমে সাধারণত দুটোরই নম্বর দেওয়া সেট থাকে — ৫০ (প্রায় সাদা) থেকে ৯৫০ (প্রায় কালো)।', en: 'A tint is a colour mixed toward white and a shade is mixed toward black. A design system usually keeps a numbered set of both, from 50 (almost white) to 950 (almost black).' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'OKLCH হালকা-গাঢ় মাপে চোখ যেভাবে দেখে সেভাবে, তাই ধাপগুলো সমান দূরত্বের মনে হয়। টুলটি রংটির আভা (hue) ধরে রাখে, সাদা ও কালোর কাছে রঙিন ভাব কমিয়ে দেয়, আর পর্দায় দেখানো যায় না এমন রংকে সীমার ভেতরে টেনে আনে। বেজ রং বেছে নেওয়া ধাপে হুবহু থাকে, তাই স্কেলে আপনার ব্র্যান্ডের আসল রংটিই থাকে।', en: 'OKLCH measures lightness the way eyes see it, so the steps look evenly spaced. The tool keeps the hue, eases off the colourfulness near white and black, and pulls any colour a screen cannot show back into range. The base sits unchanged at the step you pick, so the brand colour in your scale is the real one.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এগুলো কি Tailwind-এর রংগুলোর মতোই?', en: 'Are these the same as the Tailwind colours?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: '৫০ থেকে ৯৫০ নম্বর আর হালকা-গাঢ়র ধারা একই রকম, কিন্তু এগুলো আপনার রং থেকে বানানো, তাই Tailwind-এর তৈরি প্যালেটের সঙ্গে হুবহু মিলবে না।', en: 'They follow the same 50 to 950 numbering and a similar lightness curve, but they are generated from your colour, so they will not match the built-in Tailwind palette exactly.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সবচেয়ে হালকা ধাপগুলো ধূসর দেখায় কেন?', en: 'Why do the lightest steps look greyer?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'খুব হালকা আর খুব গাঢ় রং পর্দায় ততটা রঙিন হতে পারে না, তাই টুলটি আভা না বদলে রঙিন ভাব কমিয়ে sRGB সীমার ভেতরে রাখে।', en: 'Very light and very dark colours cannot be as vivid on a screen, so the tool lowers colourfulness there to stay inside the sRGB range rather than shifting the hue.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'Tailwind কনফিগে কি ব্যবহার করা যায়?', en: 'Can I use it for Tailwind config?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। হেক্স কোডগুলো থিমের colours অংশে বসান, বা CSS ভেরিয়েবলগুলো Tailwind 4-এর সঙ্গে সরাসরি ব্যবহার করুন।', en: 'Yes. Copy the hex codes into the colours section of your theme, or use the CSS variables directly with Tailwind 4.' })}</p>
        </details>
      </div>
    </section>
  );
}
