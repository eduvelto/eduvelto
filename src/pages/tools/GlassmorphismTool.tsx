// Eduvelto — Glassmorphism Generator tool UI (Design batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: buildGlassCss() in
// src/lib/tools/glassmorphism.ts. Make a frosted glass card with
// backdrop blur, transparency and a light border, preview it and copy
// the CSS. 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildGlassCss, glassStyle } from '../../lib/tools/glassmorphism';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: '#0a3d2c' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { margin: '10px 0', padding: '12px', borderRadius: 8, background: '#ffffff', border: '1px solid var(--line)', fontSize: 13, lineHeight: 1.7, overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all' };

// The demo scene behind the glass card — a colourful backdrop so the
// blur is obvious (the tool's own preview, not the page chrome).
const sceneStyle: CSSProperties = {
  borderRadius: 16,
  border: '1px solid var(--line)',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 45%, #f093fb 100%)',
  padding: '48px 20px',
  display: 'flex',
  justifyContent: 'center',
};

function SliderRow(props: { id: string; labelBn: string; labelEn: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void }) {
  const { t } = useLanguage();
  return (
    <div>
      <label style={optionLabelStyle} htmlFor={props.id}>
        {t({ bn: props.labelBn, en: props.labelEn })} — {props.value}
        {props.unit}
      </label>
      <input
        id={props.id}
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        style={{ width: '100%' }}
      />
    </div>
  );
}

export function GlassmorphismTool() {
  const { t, lang } = useLanguage();
  const [color, setColor] = useState('#ffffff');
  const [opacity, setOpacity] = useState(0.2);
  const [blurPx, setBlurPx] = useState(12);
  const [borderOpacity, setBorderOpacity] = useState(0.3);
  const [borderWidthPx, setBorderWidthPx] = useState(1);
  const [radiusPx, setRadiusPx] = useState(16);
  const [shadow, setShadow] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const opts = { color, opacity, blurPx, borderOpacity, borderWidthPx, radiusPx, shadow };
  let css = '';
  let libError: string | null = null;
  let style: CSSProperties = {};
  try {
    css = buildGlassCss(opts);
    style = glassStyle(opts);
  } catch (err) {
    libError = err instanceof Error ? err.message : '';
  }

  function copyCss(): void {
    setError(null);
    setDone(null);
    if (libError || !css) {
      setError(libError ?? t({ bn: 'আগে সঠিক রং দিন।', en: 'Enter a valid colour first.' }));
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(css).then(() => {
        setDone(t({ bn: 'গ্লাস CSS কপি হয়েছে।', en: 'The glass CSS is copied.' }));
      });
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="গ্লাসমরফিজম জেনারেটর" titleEn="Glassmorphism Generator" descBn="ব্যাকড্রপ ব্লার, স্বচ্ছতা আর হালকা বর্ডার দিয়ে ফ্রস্টেড গ্লাস কার্ড বানান, প্রিভিউ দেখুন, আর CSS কপি করুন।" descEn="Make a frosted glass card with backdrop blur, transparency and a light border, preview it and copy the CSS." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={copyCss}
        runDisabled={css.length === 0}
        runLabelBn="CSS কপি করুন"
        runLabelEn="Copy CSS"
        busyLabelBn="কপি হচ্ছে…"
        busyLabelEn="Copying…"
        noteBn="ব্লার তখনই দেখা যায় যখন কার্ডের পেছনে রঙিন কিছু থাকে — সমতল পটভূমিতে ফ্রস্টেড গ্লাস শুধু হালকা রঙের মতো দেখায়।"
        noteEn="The blur only shows when something colourful sits behind the card — on a plain background it looks like a flat tint."
        dropZone={
          <div>
            <div style={sceneStyle}>
              <div style={{ ...style, padding: '28px 24px', maxWidth: 260, textAlign: 'center' }}>
                <p style={{ margin: '0 0 6px', fontSize: 18, fontWeight: 700, color: '#0a3d2c' }}>
                  {t({ bn: 'ফ্রস্টেড গ্লাস কার্ড', en: 'Frosted glass card' })}
                </p>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: '#0a3d2c' }}>
                  {t({ bn: 'পেছনের রং ঝাপসা হয়ে ভেসে ওঠে।', en: 'The colours behind blur into view.' })}
                </p>
              </div>
            </div>
            {libError ? <p style={errorStyle} role="alert">{libError}</p> : null}
            <pre style={preStyle}>{css || t({ bn: 'সঠিক রং দিন।', en: 'Enter a valid colour.' })}</pre>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'গ্লাসের নিয়ম', en: 'Glass options' })}</legend>
            <label style={optionLabelStyle} htmlFor="glass-color">{t({ bn: 'গ্লাসের রং', en: 'Glass colour' })}</label>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <input
                id="glass-color"
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(color) ? color : '#ffffff'}
                onChange={(e) => { setColor(e.target.value); setError(null); setDone(null); }}
                style={{ width: 48, height: 40, padding: 2, borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', cursor: 'pointer' }}
              />
              <input
                type="text"
                value={color}
                onChange={(e) => { setColor(e.target.value); setError(null); setDone(null); }}
                placeholder="#ffffff"
                aria-label={t({ bn: 'হেক্স কোড', en: 'Hex code' })}
                style={inputStyle}
              />
            </div>
            <p style={noteStyle}>{t({ bn: 'সাদা হলো ক্লাসিক পছন্দ; গাঢ় ডিজাইনে রঙিন গ্লাসও মানায়।', en: 'White is the classic choice; tinted glass works on dark designs.' })}</p>
            <SliderRow id="glass-opacity" labelBn="স্বচ্ছতা" labelEn="Transparency" value={opacity} min={0} max={1} step={0.05} unit="" onChange={setOpacity} />
            <SliderRow id="glass-blur" labelBn="ব্লার" labelEn="Blur" value={blurPx} min={0} max={40} step={1} unit="px" onChange={setBlurPx} />
            <SliderRow id="glass-border-opacity" labelBn="বর্ডারের স্বচ্ছতা" labelEn="Border opacity" value={borderOpacity} min={0} max={1} step={0.05} unit="" onChange={setBorderOpacity} />
            <SliderRow id="glass-border-width" labelBn="বর্ডারের পুরুত্ব" labelEn="Border width" value={borderWidthPx} min={0} max={5} step={1} unit="px" onChange={setBorderWidthPx} />
            <SliderRow id="glass-radius" labelBn="কোণার গোল" labelEn="Corner radius" value={radiusPx} min={0} max={40} step={1} unit="px" onChange={setRadiusPx} />
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '12px 0 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={shadow} onChange={() => setShadow(!shadow)} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'নরম ছায়া', en: 'Soft shadow' })}</span>
            </label>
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
              <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadBlob('glassmorphism.css', new Blob([css], { type: 'text/css;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'গ্লাসের রং বেছে নিন — সাদা ক্লাসিক পছন্দ; গাঢ় ডিজাইনে রঙিন গ্লাসও মানায়।', en: 'Pick a glass colour in Glassmorphism Generator. White is the classic choice; tinted glass works on dark designs.' })}</li>
          <li>{t({ bn: 'স্বচ্ছতা, ব্লার আর বর্ডার ঠিক করুন — বেশি ব্লার ব্যস্ত পটভূমি লুকায়; হালকা বর্ডার কিনারায় আলো ধরে।', en: 'Adjust transparency, blur and border. More blur hides busy backgrounds; a faint border catches the light at the edges.' })}</li>
          <li>{t({ bn: 'CSS কপি করুন — Copy বোতামে পুরো ব্লকটি নিয়ে কার্ডের স্টাইলে বসান।', en: 'Copy the CSS. Press Copy and paste the block into your card style.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'গ্লাসমরফিজম এমন একটি স্টাইল যেখানে কার্ড দেখতে রঙিন পটভূমির উপর রাখা ফ্রস্টেড গ্লাসের মতো লাগে। এর ভিত্তি আধা-স্বচ্ছ ভরাট আর CSS backdrop-filter ব্লার।', en: 'A style where cards look like frosted glass laid over a colourful background. It relies on a semi-transparent fill and the CSS backdrop-filter blur.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'backdrop-filter এলিমেন্টটিকে নয়, তার পেছনে যা আছে সেটিকে ঝাপসা করে। টুলটি পুরোনো Safari-এর জন্য -webkit- প্রিফিক্সসহ লাইনটিও লেখে। পটভূমি, ব্লার, বর্ডার, গোল আর ছায়া — সব এক ব্লকে পাওয়া যায়।', en: 'A CSS property that blurs what is behind an element, not the element itself. The tool also writes the -webkit- prefixed line for older Safari. Background, blur, prefixed blur, border, radius and shadow come in one block.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আমার পেজে ব্লার দেখা যায় না কেন?', en: 'Why does the blur not show on my page?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'কার্ডের পেছনে রঙিন কিছু থাকতে হবে। সমতল পটভূমিতে ফ্রস্টেড গ্লাস শুধু হালকা রঙের মতো দেখায়।', en: 'There must be something colourful behind the card. On a plain background, frosted glass looks like a flat tint.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এটি কি সবার জন্য ব্যবহারযোগ্য?', en: 'Is it accessible?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'তখনই, যখন কার্ডের লেখার সঙ্গে তার পেছনের ঝাপসা পটভূমির যথেষ্ট কনট্রাস্ট থাকে। কনট্রাস্ট চেকার দিয়ে যাচাই করুন।', en: 'Only if the text on it has enough contrast against the blurred background behind it. Check with a contrast checker.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'backdrop-filter কি সব জায়গায় চলে?', en: 'Does backdrop-filter work everywhere?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'Chrome, Edge, Firefox আর Safari-এর বর্তমান সংস্করণে চলে। পুরোনো ব্রাউজারে শুধু আধা-স্বচ্ছ রংটুকু দেখায়।', en: 'It works in current versions of Chrome, Edge, Firefox and Safari. Older browsers simply show the semi-transparent colour.' })}</p>
        </details>
      </div>
    </section>
  );
}
