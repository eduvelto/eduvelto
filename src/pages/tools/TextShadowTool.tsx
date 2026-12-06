// Eduvelto — Text Shadow Generator tool UI (Design batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: buildTextShadow() in
// src/lib/tools/textShadow.ts. Set the offset, blur, colour and
// opacity of a text shadow, see it on your own words and copy the CSS.
// 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildTextShadow, textShadowCss } from '../../lib/tools/textShadow';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: '#0a3d2c' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { margin: '10px 0', padding: '12px', borderRadius: 8, background: '#ffffff', border: '1px solid var(--line)', fontSize: 13, lineHeight: 1.7, overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all' };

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

export function TextShadowTool() {
  const { t, lang } = useLanguage();
  const [text, setText] = useState('Eduvelto');
  const [offsetX, setOffsetX] = useState(2);
  const [offsetY, setOffsetY] = useState(2);
  const [blur, setBlur] = useState(4);
  const [color, setColor] = useState('#000000');
  const [opacity, setOpacity] = useState(0.5);
  const [textColor, setTextColor] = useState('#0a3d2c');
  const [bgColor, setBgColor] = useState('#f4f1e9');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  let css = '';
  let libError: string | null = null;
  try {
    css = textShadowCss({ offsetX, offsetY, blur, color, opacity });
  } catch (err) {
    libError = err instanceof Error ? err.message : '';
  }
  const shadowValue = libError ? 'none' : buildTextShadow({ offsetX, offsetY, blur, color, opacity });

  function copyCss(): void {
    setError(null);
    setDone(null);
    if (libError || !css) {
      setError(libError ?? t({ bn: 'আগে সঠিক রং দিন।', en: 'Enter a valid colour first.' }));
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(css).then(() => {
        setDone(t({ bn: 'text-shadow CSS কপি হয়েছে।', en: 'The text-shadow CSS is copied.' }));
      });
    }
  }

  function colorRow(id: string, labelBn: string, labelEn: string, value: string, setValue: (v: string) => void) {
    return (
      <div>
        <label style={optionLabelStyle} htmlFor={id}>{t({ bn: labelBn, en: labelEn })}</label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            id={id}
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000'}
            onChange={(e) => setValue(e.target.value)}
            style={{ width: 48, height: 40, padding: 2, borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', cursor: 'pointer' }}
          />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="#000000"
            aria-label={t({ bn: labelBn, en: labelEn })}
            style={inputStyle}
          />
        </div>
      </div>
    );
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="টেক্সট শ্যাডো জেনারেটর" titleEn="Text Shadow Generator" descBn="লেখার ছায়ার অফসেট, ব্লার, রং আর স্বচ্ছতা ঠিক করুন, আপনার নিজের লেখায় দেখুন, আর CSS কপি করুন।" descEn="Set the offset, blur, colour and opacity of a text shadow, see it on your own words and copy the CSS." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={copyCss}
        runDisabled={css.length === 0}
        runLabelBn="CSS কপি করুন"
        runLabelEn="Copy CSS"
        busyLabelBn="কপি হচ্ছে…"
        busyLabelEn="Copying…"
        noteBn="রং আর স্বচ্ছতা মিলে একটি rgba() মান হয়, যা সরাসরি বসানো যায়।"
        noteEn="Colour and opacity become one rgba() value in the CSS."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="textshadow-text">{t({ bn: 'আপনার লেখা', en: 'Your text' })}</label>
            <input
              id="textshadow-text"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Eduvelto"
              style={inputStyle}
            />
            <div style={{ marginTop: 12, borderRadius: 16, border: '1px solid var(--line)', background: bgColor, padding: '36px 18px', textAlign: 'center', overflow: 'hidden' }}>
              <span style={{ fontSize: 40, fontWeight: 800, color: textColor, textShadow: shadowValue, lineHeight: 1.3, wordBreak: 'break-word' }}>
                {text.trim().length > 0 ? text : 'Eduvelto'}
              </span>
            </div>
            {libError ? <p style={errorStyle} role="alert">{libError}</p> : null}
            <pre style={preStyle}>{css || t({ bn: 'সঠিক রং দিন।', en: 'Enter a valid colour.' })}</pre>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'ছায়ার নিয়ম', en: 'Shadow options' })}</legend>
            <SliderRow id="textshadow-x" labelBn="ডানে-বামে অফসেট" labelEn="Horizontal offset" value={offsetX} min={-20} max={20} step={1} unit="px" onChange={setOffsetX} />
            <SliderRow id="textshadow-y" labelBn="উপরে-নিচে অফসেট" labelEn="Vertical offset" value={offsetY} min={-20} max={20} step={1} unit="px" onChange={setOffsetY} />
            <SliderRow id="textshadow-blur" labelBn="ব্লার" labelEn="Blur" value={blur} min={0} max={40} step={1} unit="px" onChange={setBlur} />
            <SliderRow id="textshadow-opacity" labelBn="স্বচ্ছতা" labelEn="Opacity" value={opacity} min={0} max={1} step={0.05} unit="" onChange={setOpacity} />
            {colorRow('textshadow-color', 'ছায়ার রং', 'Shadow colour', color, (v) => { setColor(v); setError(null); setDone(null); })}
            {colorRow('textshadow-textcolor', 'লেখার রং', 'Text colour', textColor, setTextColor)}
            {colorRow('textshadow-bgcolor', 'পটভূমির রং', 'Background colour', bgColor, setBgColor)}
            <p style={noteStyle}>{t({ bn: 'আপনার পেজের সঙ্গে মিলিয়ে প্রিভিউর লেখা, লেখার রং আর পটভূমি বদলান।', en: 'Change the preview text, text colour and background to match your page.' })}</p>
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
              <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadBlob('text-shadow.css', new Blob([css], { type: 'text/css;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'অফসেট আর ব্লার ঠিক করুন — ডান পাশের স্লাইডার ব্যবহার করুন।', en: 'Open Text Shadow Generator and set the offsets and blur. Use the sliders on the right.' })}</li>
          <li>{t({ bn: 'ছায়ার রং আর স্বচ্ছতা বেছে নিন — প্রিভিউর লেখা, লেখার রং আর পটভূমি আপনার পেজের সঙ্গে মিলিয়ে বদলান।', en: 'Pick a shadow colour and opacity. Change the preview text, text colour and background to match your page.' })}</li>
          <li>{t({ bn: 'CSS কপি করুন — Copy বোতামে text-shadow লাইনটি নিন।', en: 'Copy the CSS. Press Copy to take the text-shadow line.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'text-shadow হলো এমন CSS প্রপার্টি যা লেখার পেছনে তার একটি নকল আঁকে — অফসেট দিয়ে সরানো, ব্লার দিয়ে নরম করা। box-shadow-এর মতো এর কোনো স্প্রেড মান নেই।', en: 'A CSS property that draws a copy of the text behind it, moved by an offset and softened by a blur. Unlike box-shadow it has no spread value.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'শূন্য অফসেটে ব্লার দিলে আভা (glow) হয়। অল্প অফসেটে কম ব্লার দিলে পরিষ্কার ড্রপ শ্যাডো হয়, যা ব্যস্ত পটভূমির উপর লেখাকে ভাসিয়ে তোলে।', en: 'Zero offsets with a blur make a glow. A small offset with little blur gives a crisp drop shadow that lifts text off a busy background.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'একাধিক ছায়া কি স্তরে সাজানো যায়?', en: 'Can I stack several shadows?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এই টুল একটি ছায়া বানায়। মেলাতে প্রতিটি মান কপি করে একটি text-shadow প্রপার্টিতে কমা দিয়ে আলাদা করে লিখুন।', en: 'This tool makes one shadow. To combine, copy each value and separate them with commas in one text-shadow property.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ছায়া কি পড়া সহজ করে?', en: 'Does a shadow help readability?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ছবি আর ব্যস্ত পটভূমিতে পারে। তবে এটি WCAG কনট্রাস্ট হিসাবে গোনা হয় না, তাই লেখা আর পটভূমি কনট্রাস্ট চেকার দিয়ে যাচাই করুন।', en: 'It can on photos and busy backgrounds. It does not count toward the WCAG contrast ratio, so still check the text and background with a contrast checker.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'প্রিভিউতে কোন ফন্ট ব্যবহার হয়?', en: 'Which fonts does the preview use?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'আপনার সিস্টেম ফন্ট, বোল্ডে। ছায়ার মান যেকোনো ফন্টেই একইভাবে কাজ করে।', en: 'Your system font, in bold. The shadow values work the same with any font.' })}</p>
        </details>
      </div>
    </section>
  );
}
