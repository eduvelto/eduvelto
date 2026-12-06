// Eduvelto — Border Radius Generator tool UI (Design batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: buildBorderRadius() in
// src/lib/tools/borderRadius.ts. Set each corner in px, % or rem,
// preview the shape and copy the shortest border-radius CSS.
// 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildBorderRadius, borderRadiusCss, type RadiusUnit } from '../../lib/tools/borderRadius';
import { downloadBlob } from '../../lib/tools/pdfSample';

const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: '#0a3d2c' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { margin: '10px 0', padding: '12px', borderRadius: 8, background: '#ffffff', border: '1px solid var(--line)', fontSize: 13, lineHeight: 1.7, overflowX: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-all' };

export function BorderRadiusTool() {
  const { t, lang } = useLanguage();
  const [topLeft, setTopLeft] = useState(16);
  const [topRight, setTopRight] = useState(16);
  const [bottomRight, setBottomRight] = useState(16);
  const [bottomLeft, setBottomLeft] = useState(16);
  const [unit, setUnit] = useState<RadiusUnit>('px');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const corners = { topLeft, topRight, bottomRight, bottomLeft };
  const css = borderRadiusCss(corners, unit);
  const previewRadius = buildBorderRadius(corners, unit);

  function copyCss(): void {
    setError(null);
    setDone(null);
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(css).then(() => {
        setDone(t({ bn: 'border-radius CSS কপি হয়েছে।', en: 'The border-radius CSS is copied.' }));
      });
    }
  }

  function cornerInput(id: string, labelBn: string, labelEn: string, value: number, setValue: (v: number) => void) {
    return (
      <div>
        <label style={optionLabelStyle} htmlFor={id}>{t({ bn: labelBn, en: labelEn })}</label>
        <input
          id={id}
          type="number"
          min={0}
          step={unit === 'rem' ? 0.25 : 1}
          value={value}
          onChange={(e) => { setValue(Number(e.target.value)); setError(null); setDone(null); }}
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
        runDisabled={false}
        runLabelBn="CSS কপি করুন"
        runLabelEn="Copy CSS"
        busyLabelBn="কপি হচ্ছে…"
        busyLabelEn="Copying…"
        noteBn="কোণাগুলো মিলে গেলে CSS নিজে ছোট হয়ে যায় — চারটি সমান মান একটি মানে লেখা হয়।"
        noteEn="Equal corners collapse to one value — when pairs match, CSS lets you write fewer values."
        dropZone={
          <div>
            <div style={{ borderRadius: 16, border: '1px solid var(--line)', background: '#f4f1e9', padding: 40, display: 'flex', justifyContent: 'center' }}>
              <div
                style={{
                  width: 180,
                  height: 120,
                  background: '#0a3d2c',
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
            <pre style={preStyle}>{css}</pre>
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
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'একক বেছে নিন — পিক্সেল, শতাংশ বা রেম।', en: 'Choose a unit in Border Radius Generator. Pixels, percent or rem.' })}</li>
          <li>{t({ bn: 'চারটি কোণা ঠিক করুন — উপরে বাম, উপরে ডান, নিচে ডান, নিচে বাম।', en: 'Set the four corners. Type a value for top left, top right, bottom right and bottom left.' })}</li>
          <li>{t({ bn: 'CSS কপি করুন — Copy বোতামে border-radius লাইনটি নিন।', en: 'Copy the CSS. Press Copy to take the border-radius line.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'border-radius হলো সেই CSS প্রপার্টি যা বাক্সের কোণাগুলো গোল করে। মানগুলো ঘড়ির কাঁটার দিকে যায়: উপরে বাম, উপরে ডান, নিচে ডান, নিচে বাম। কোণাগুলো মিলে গেলে CSS কম মান লিখতে দেয় — চারটি সমান হলে একটি, জোড়া মিললে দুটি বা তিনটি।', en: 'The CSS property that rounds the corners of a box. Values go clockwise from the top left: top left, top right, bottom right, bottom left. When pairs match, CSS lets you write fewer values.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'পিক্সেলের ব্যাসার্ধ যেকোনো বাক্সে একই থাকে। শতাংশের ব্যাসার্ধ বাক্সের সঙ্গে বদলায় — বর্গক্ষেত্রে ৫০% দিলে বৃত্ত হয়, আয়তক্ষেত্রে উপবৃত্ত। শুধু কিছু কোণা গোল করে ট্যাব, কথার বুদবুদ বা পাতার আকার বানানো যায়।', en: 'A pixel radius stays the same size on any box. A percent radius scales with the box, so 50% on a square makes a circle and on a rectangle makes an ellipse. Make tabs, speech bubbles or leaf shapes by rounding only some corners.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বৃত্ত বানাবো কীভাবে?', en: 'How do I make a circle?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'বর্গাকার এলিমেন্টে চারটি কোণাই ৫০ শতাংশ করুন।', en: 'Set all four corners to 50 percent on a square element.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'স্ল্যাশ দিয়ে উপবৃত্তাকার কোণা কি হয়?', en: 'Does it support elliptical corners with a slash?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। এখানে প্রতিটি কোণার একটি ব্যাসার্ধ। উপবৃত্তাকার কোণার জন্য স্ল্যাশের রূপটি, যেমন 40px / 20px, নিজে লিখুন।', en: 'No. Each corner here has one radius. For elliptical corners, write the slash form, such as 40px / 20px, by hand.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'খুব বড় পিক্সেল মান আর বাড়ে না কেন?', en: 'Why does a huge pixel radius stop growing?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'বাক্সে যতটা ধরে তার চেয়ে বড় হলে ব্রাউজার ব্যাসার্ধ কমিয়ে দেয়, তাই খুব বড় মান শেষে পিল বা বৃত্তের আকার নেয়।', en: 'Browsers scale radii down when they are bigger than the box can fit, so a very large value ends up as a pill or circle shape.' })}</p>
        </details>
      </div>
    </section>
  );
}
