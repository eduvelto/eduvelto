// Eduvelto — CSS Clamp Generator tool UI (Design batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: buildClamp() in
// src/lib/tools/cssClamp.ts. Give a smallest and largest size and the
// screen widths between them, and get a fluid CSS clamp() value.
// 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildClamp, clampSizeAt, type ClampResult } from '../../lib/tools/cssClamp';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: '#0a3d2c' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { margin: '10px 0', padding: '12px', borderRadius: 8, background: '#ffffff', border: '1px solid var(--line)', fontSize: 13, lineHeight: 1.7, overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all' };

export function CssClampTool() {
  const { t, lang } = useLanguage();
  const [minPx, setMinPx] = useState(16);
  const [maxPx, setMaxPx] = useState(32);
  const [minVw, setMinVw] = useState(320);
  const [maxVw, setMaxVw] = useState(1280);
  const [rootPx, setRootPx] = useState(16);
  const [property, setProperty] = useState('font-size');
  const [previewWidth, setPreviewWidth] = useState(800);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  let result: ClampResult | null = null;
  let libError: string | null = null;
  try {
    result = buildClamp({ minPx, maxPx, minVw, maxVw, rootPx, property });
  } catch (err) {
    libError = err instanceof Error ? err.message : '';
  }
  const previewSize = result ? clampSizeAt(previewWidth, minPx, maxPx, minVw, maxVw) : minPx;

  function copyCss(): void {
    setError(null);
    setDone(null);
    if (libError || !result) {
      setError(libError ?? t({ bn: 'আগে সঠিক মান দিন।', en: 'Enter valid values first.' }));
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(result.css).then(() => {
        setDone(t({ bn: 'clamp() লাইন কপি হয়েছে।', en: 'The clamp() line is copied.' }));
      });
    }
  }

  function numberInput(id: string, labelBn: string, labelEn: string, value: number, setValue: (v: number) => void, min = 1) {
    return (
      <div>
        <label style={optionLabelStyle} htmlFor={id}>{t({ bn: labelBn, en: labelEn })}</label>
        <input
          id={id}
          type="number"
          min={min}
          value={value}
          onChange={(e) => { setValue(Number(e.target.value)); setError(null); setDone(null); }}
          style={inputStyle}
        />
      </div>
    );
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="CSS ক্ল্যাম্প জেনারেটর" titleEn="CSS Clamp Generator" descBn="সবচেয়ে ছোট ও সবচেয়ে বড় সাইজ আর তার মাঝের স্ক্রিন প্রস্থ দিন, আর ফ্লুইড CSS clamp() মান নিন।" descEn="Give a smallest and largest size and the screen widths between them, and get a fluid CSS clamp() value." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={copyCss}
        runDisabled={result === null}
        runLabelBn="CSS কপি করুন"
        runLabelEn="Copy CSS"
        busyLabelBn="কপি হচ্ছে…"
        busyLabelEn="Copying…"
        noteBn="একটি লাইন ব্রেকপয়েন্টের স্তূপ বদলে দেয় — কোনো মিডিয়া কোয়েরি লাগে না।"
        noteEn="One line replaces a stack of breakpoint font sizes — no media queries."
        dropZone={
          <div>
            <div style={{ borderRadius: 16, border: '1px solid var(--line)', background: '#ffffff', padding: '28px 18px', textAlign: 'center', overflow: 'hidden' }}>
              <p style={{ margin: 0, fontSize: previewSize, lineHeight: 1.3, fontWeight: 700, color: '#0a3d2c', wordBreak: 'break-word' }}>
                {t({ bn: 'ফ্লুইড লেখা', en: 'Fluid type' })}
              </p>
              <p style={{ margin: '10px 0 0', fontSize: 14, color: 'var(--muted)' }}>
                {t({ bn: `${previewWidth}px প্রস্থে সাইজ ${Number(previewSize.toFixed(1))}px`, en: `Size ${Number(previewSize.toFixed(1))}px at ${previewWidth}px wide` })}
              </p>
            </div>
            <label style={optionLabelStyle} htmlFor="clamp-preview">
              {t({ bn: 'প্রিভিউ প্রস্থ', en: 'Preview width' })} — {previewWidth}px
            </label>
            <input
              id="clamp-preview"
              type="range"
              min={320}
              max={1280}
              step={10}
              value={previewWidth}
              onChange={(e) => setPreviewWidth(Number(e.target.value))}
              style={{ width: '100%' }}
            />
            {libError ? <p style={errorStyle} role="alert">{libError}</p> : null}
            <pre style={preStyle}>{result ? result.css : t({ bn: 'সঠিক মান দিন।', en: 'Enter valid values.' })}</pre>
            {result ? (
              <p style={noteStyle}>
                {t({
                  bn: `মাঝের প্রস্থ ${result.midWidthPx}px-এ সাইজ ${Number(result.midSizePx.toFixed(1))}px — বক্ররেখাটি ঠিক মনে হচ্ছে কি না দেখে নিন।`,
                  en: `Size at the midpoint width ${result.midWidthPx}px is ${Number(result.midSizePx.toFixed(1))}px — check the curve feels right.`,
                })}
              </p>
            ) : null}
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'সাইজের নিয়ম', en: 'Size options' })}</legend>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
              {numberInput('clamp-minpx', 'সবচেয়ে ছোট সাইজ (px)', 'Smallest size (px)', minPx, setMinPx)}
              {numberInput('clamp-maxpx', 'সবচেয়ে বড় সাইজ (px)', 'Largest size (px)', maxPx, setMaxPx)}
              {numberInput('clamp-minvw', 'ছোট প্রস্থ (px)', 'Small viewport width (px)', minVw, setMinVw)}
              {numberInput('clamp-maxvw', 'বড় প্রস্থ (px)', 'Large viewport width (px)', maxVw, setMaxVw)}
            </div>
            {numberInput('clamp-root', 'রুট ফন্ট সাইজ (px)', 'Root font size (px)', rootPx, setRootPx)}
            <label style={optionLabelStyle} htmlFor="clamp-property">{t({ bn: 'CSS প্রপার্টি', en: 'CSS property' })}</label>
            <select id="clamp-property" value={property} onChange={(e) => setProperty(e.target.value)} style={inputStyle}>
              <option value="font-size">{t({ bn: 'font-size (লেখা)', en: 'font-size (text)' })}</option>
              <option value="padding">padding</option>
              <option value="gap">gap</option>
              <option value="margin">margin</option>
              <option value="width">width</option>
            </select>
            <p style={noteStyle}>{t({ bn: 'ফন্ট ছাড়াও ফাঁকা জায়গায় কাজ করে — প্রপার্টি বদলে padding, gap বা যেকোনো দৈর্ঘ্যের প্রপার্টি নিন।', en: 'It works for spacing as well as fonts — change the CSS property to padding, gap or any length property.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{result.css}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result.css} labelBn="CSS কপি করুন" labelEn="Copy CSS" />
              <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadBlob('clamp.css', new Blob([result.css], { type: 'text/css;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'সাইজ দিন — পিক্সেলে সবচেয়ে ছোট আর সবচেয়ে বড় সাইজ।', en: 'Enter the sizes in CSS Clamp Generator. The smallest and largest size in pixels.' })}</li>
          <li>{t({ bn: 'স্ক্রিন প্রস্থ দিন — প্রতিটি সাইজ কোন ভিউপোর্ট প্রস্থে প্রযোজ্য, আর আপনার রুট ফন্ট সাইজ।', en: 'Enter the screen widths. The viewport width where each size applies, and your root font size.' })}</li>
          <li>{t({ bn: 'CSS লাইন কপি করুন — CSS সারির Copy বোতাম ব্যবহার করুন। ফাঁকা জায়গা বা অন্য মানের জন্য প্রপার্টির নাম বদলান।', en: 'Copy the CSS line. Use the Copy button on the CSS row. Change the property name for spacing or other values.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'clamp() একটি CSS ফাংশন যার তিনটি অংশ: সর্বনিম্ন, পছন্দের মান আর সর্বোচ্চ। ব্রাউজার পছন্দের মানটি ব্যবহার করে, কিন্তু কখনো সর্বনিম্নের নিচে বা সর্বোচ্চের উপরে যায় না।', en: 'A CSS function with three parts: a minimum, a preferred value and a maximum. The browser uses the preferred value but never goes below the minimum or above the maximum.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'পছন্দের মান rem আর vw মেশালে লেখা ব্রেকপয়েন্টে লাফ না দিয়ে স্ক্রিনের প্রস্থের সঙ্গে মসৃণভাবে বাড়ে। টুলটি আপনার জন্য ঢাল আর শুরুর বিন্দু হিসাব করে দেয়। rem অংশ পাঠকের ব্রাউজারের লেখার সাইজ মেনে চলে, যা শুধু vw মানত না।', en: 'When the preferred value mixes rem and vw, text grows smoothly with the screen width instead of jumping at breakpoints. The tool works out the slope and starting point for you. The rem parts respect the reader\'s browser text size, which vw alone would ignore.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'স্ক্রিন বড় হলে সাইজ কি ছোট হতে পারে?', en: 'Can the size shrink as the screen grows?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। সবচেয়ে বড় সাইজ সবচেয়ে ছোটটির চেয়ে ছোট করুন, টুলটি প্রস্থের সঙ্গে কমে এমন একটি clamp() লিখে দেবে।', en: 'Yes. Make the largest size smaller than the smallest and the tool writes a clamp() that decreases with width.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফন্ট ছাড়াও কি ফাঁকা জায়গায় কাজ করে?', en: 'Does it work for spacing as well as fonts?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। CSS প্রপার্টি বদলে padding, gap বা যেকোনো দৈর্ঘ্যের প্রপার্টি নিন।', en: 'Yes. Change the CSS property to padding, gap or any length property.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন ব্রাউজারে clamp() চলে?', en: 'Which browsers support clamp()?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'Chrome, Edge, Firefox আর Safari-এর সব বর্তমান সংস্করণে।', en: 'All current versions of Chrome, Edge, Firefox and Safari.' })}</p>
        </details>
      </div>
    </section>
  );
}
