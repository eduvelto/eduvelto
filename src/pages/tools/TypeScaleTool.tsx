// Eduvelto — Type Scale Generator tool UI (Design batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: buildTypeScale() in
// src/lib/tools/typeScale.ts. Build a modular type scale from a base
// size and a ratio such as the major third or golden ratio, in px, rem
// and CSS variables. 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildTypeScale, typeScaleToCss, typeScaleToCsv, TYPE_RATIOS } from '../../lib/tools/typeScale';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: '#0a3d2c' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { margin: '10px 0', padding: '12px', borderRadius: 8, background: '#ffffff', border: '1px solid var(--line)', fontSize: 13, lineHeight: 1.7, overflowX: 'auto', whiteSpace: 'pre' };
const tableStyle: CSSProperties = { width: '100%', borderCollapse: 'collapse', fontSize: 14, background: '#ffffff' };
const thStyle: CSSProperties = { background: '#0a3d2c', color: '#ffffff', textAlign: 'left', padding: '8px 10px', fontWeight: 700 };
const tdStyle: CSSProperties = { padding: '7px 10px', borderTop: '1px solid var(--line)', verticalAlign: 'middle', lineHeight: 1.5 };

type OutputMode = 'table' | 'css';

export function TypeScaleTool() {
  const { t, lang } = useLanguage();
  const [basePx, setBasePx] = useState(16);
  const [ratio, setRatio] = useState(1.25);
  const [rootPx, setRootPx] = useState(16);
  const [output, setOutput] = useState<OutputMode>('table');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  let steps: ReturnType<typeof buildTypeScale> = [];
  let libError: string | null = null;
  try {
    steps = buildTypeScale(basePx, ratio, rootPx);
  } catch (err) {
    libError = err instanceof Error ? err.message : '';
  }
  const css = steps.length > 0 ? typeScaleToCss(steps) : '';
  const csv = steps.length > 0 ? typeScaleToCsv(steps) : '';
  const outputText = output === 'css' ? css : csv;

  function copyOutput(): void {
    setError(null);
    setDone(null);
    if (libError || !outputText) {
      setError(libError ?? t({ bn: 'আগে সঠিক মান দিন।', en: 'Enter valid values first.' }));
      return;
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(outputText).then(() => {
        setDone(t({ bn: output === 'css' ? 'CSS ভেরিয়েবল কপি হয়েছে।' : 'CSV টেবিল কপি হয়েছে।', en: output === 'css' ? 'The CSS variables are copied.' : 'The CSV table is copied.' }));
      });
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="টাইপ স্কেল জেনারেটর" titleEn="Type Scale Generator" descBn="বেজ সাইজ আর মেজর থার্ড বা গোল্ডেন রেশিওর মতো অনুপাত থেকে মডুলার টাইপ স্কেল বানান — px, rem আর CSS ভেরিয়েবলে।" descEn="Build a modular type scale from a base size and a ratio such as the major third or golden ratio, in px, rem and CSS variables." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={copyOutput}
        runDisabled={steps.length === 0}
        runLabelBn={output === 'css' ? 'CSS কপি করুন' : 'CSV কপি করুন'}
        runLabelEn={output === 'css' ? 'Copy CSS' : 'Copy CSV'}
        busyLabelBn="কপি হচ্ছে…"
        busyLabelEn="Copying…"
        noteBn="প্রতিটি ধাপ আগেরটির সঙ্গে একই অনুপাত — হেডিং, বডি আর ক্যাপশন একে অপরের সঙ্গে মিলে যায়।"
        noteEn="Each step relates to the one before by the same ratio, so headings, body and captions relate to each other."
        dropZone={
          <div>
            {libError ? <p style={errorStyle} role="alert">{libError}</p> : null}
            {steps.length > 0 ? (
              <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid var(--line)' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>{t({ bn: 'ধাপ', en: 'Step' })}</th>
                      <th style={thStyle}>{t({ bn: 'সাইজ (px)', en: 'Size (px)' })}</th>
                      <th style={thStyle}>rem</th>
                      <th style={thStyle}>{t({ bn: 'দেখতে', en: 'Preview' })}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {steps.map((s) => (
                      <tr key={s.step}>
                        <td style={{ ...tdStyle, fontWeight: 700, color: '#0a3d2c', fontFamily: 'monospace' }}>{s.name}</td>
                        <td style={tdStyle}>{s.px}</td>
                        <td style={tdStyle}>{s.rem}</td>
                        <td style={{ ...tdStyle, fontSize: Math.min(s.px, 40), lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 140 }}>
                          {t({ bn: 'টাইপ স্কেল', en: 'Type scale' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {output === 'css' && css ? <pre style={preStyle}>{css}</pre> : null}
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'স্কেলের নিয়ম', en: 'Scale options' })}</legend>
            <label style={optionLabelStyle} htmlFor="typescale-base">{t({ bn: 'বেজ সাইজ (px)', en: 'Base size (px)' })}</label>
            <input
              id="typescale-base"
              type="number"
              min={1}
              step={1}
              value={basePx}
              onChange={(e) => { setBasePx(Number(e.target.value)); setError(null); setDone(null); }}
              style={inputStyle}
            />
            <p style={noteStyle}>{t({ bn: 'সাধারণত বডি লেখার সাইজ, যেমন 16px।', en: 'Usually your body text size, such as 16px.' })}</p>
            <label style={optionLabelStyle} htmlFor="typescale-ratio">{t({ bn: 'অনুপাত', en: 'Ratio' })}</label>
            <select id="typescale-ratio" value={ratio} onChange={(e) => setRatio(Number(e.target.value))} style={inputStyle}>
              {TYPE_RATIOS.map((r) => (
                <option key={r.id} value={r.value}>{t({ bn: r.labelBn, en: r.labelEn })}</option>
              ))}
            </select>
            <label style={optionLabelStyle} htmlFor="typescale-root">{t({ bn: 'রুট ফন্ট সাইজ (px)', en: 'Root font size (px)' })}</label>
            <input
              id="typescale-root"
              type="number"
              min={1}
              step={1}
              value={rootPx}
              onChange={(e) => { setRootPx(Number(e.target.value)); setError(null); setDone(null); }}
              style={inputStyle}
            />
            <label style={optionLabelStyle} htmlFor="typescale-output">{t({ bn: 'আউটপুট', en: 'Output' })}</label>
            <select id="typescale-output" value={output} onChange={(e) => setOutput(e.target.value as OutputMode)} style={inputStyle}>
              <option value="table">{t({ bn: 'টেবিল (CSV)', en: 'Table (CSV)' })}</option>
              <option value="css">{t({ bn: 'CSS ভেরিয়েবল', en: 'CSS variables' })}</option>
            </select>
            <p style={noteStyle}>{t({ bn: 'নয়টি ধাপ: বেজের নিচে দুটি, উপরে ছয়টি।', en: 'Nine steps: two below the base and six above.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{outputText}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={outputText} labelBn={output === 'css' ? 'CSS কপি করুন' : 'CSV কপি করুন'} labelEn={output === 'css' ? 'Copy CSS' : 'Copy CSV'} />
              <RewardedAdButton
                lang={lang}
                durationSeconds={15}
                onFreeDownload={() => downloadBlob(output === 'css' ? 'type-scale.css' : 'type-scale.csv', new Blob([outputText], { type: output === 'css' ? 'text/css;charset=utf-8' : 'text/csv;charset=utf-8' }))}
              />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'বেজ সাইজ ঠিক করুন — সাধারণত বডি লেখার সাইজ, যেমন 16px।', en: 'Set the base size in Type Scale Generator. Usually your body text size, such as 16px.' })}</li>
          <li>{t({ bn: 'অনুপাত বেছে নিন — মাইনর সেকেন্ড (1.067) থেকে গোল্ডেন রেশিও (1.618) পর্যন্ত।', en: 'Pick a ratio. From minor second (1.067) to golden ratio (1.618).' })}</li>
          <li>{t({ bn: 'স্কেল কপি করুন — টেবিলটি CSV হিসেবে কপি করুন, বা CSS ভেরিয়েবলে বদলে সেগুলো কপি করুন।', en: 'Copy the scale. Copy the table as CSV, or switch to CSS variables and copy those.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'মডুলার স্কেল হলো ফন্ট সাইজের এমন একটি সেট যেখানে প্রতিটি সাইজ আগেরটির সঙ্গে একই অনুপাত গুণ করে হয়। 16px বেজ আর 1.25 অনুপাত হলে পরের সাইজগুলো হয় 20px, 25px আর 31.25px।', en: 'A set of font sizes where each is the one before multiplied by the same ratio. With a 16px base and a 1.25 ratio, the next sizes are 20px, 25px and 31.25px.' })}</p>
        <p style={infoTextStyle}>{t({ bn: '1.125-এর মতো ছোট অনুপাত ঘন ইন্টারফেসে মানায়। 1.5 বা গোল্ডেন রেশিও (1.618)-এর মতো বড় অনুপাত সম্পাদকীয় পেজের হেডিংয়ে নাটকীয় ভাব দেয়। প্রতিটি সাইজ আপনার রুট ফন্ট সাইজ দিয়ে rem-এও দেওয়া হয়।', en: 'Small ratios such as 1.125 suit dense interfaces. Larger ones such as 1.5 or the golden ratio (1.618) give dramatic headings for editorial pages. Each size is converted with your root font size.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন অনুপাত বেছে নেব?', en: 'Which ratio should I choose?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'অ্যাপ আর ড্যাশবোর্ডে 1.125 থেকে 1.2। ব্লগ আর মার্কেটিং পেজে 1.25 থেকে 1.333। বড় অনুপাত ফোনে বড় হেডিং আরও বড় করে দেয়।', en: 'For apps and dashboards, 1.125 to 1.2. For blogs and marketing pages, 1.25 to 1.333. Larger ratios make big headings very big on phones.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সাইজগুলো পূর্ণ সংখ্যা নয় কেন?', en: 'Why are the sizes not whole numbers?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'স্কেল হুবহু গুণ করে। চাইলে গোল করে নিন; rem মানগুলো চার দশমিক পর্যন্ত রাখা হয়।', en: 'A scale multiplies exactly. Round them if you prefer; the rem values are kept to four decimals.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ধাপগুলো কি ফ্লুইড করা যায়?', en: 'Can I make the steps fluid?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। স্কেল থেকে দুটি সাইজ নিয়ে CSS Clamp Generator দিয়ে সেগুলোর মাঝে বাড়ান।', en: 'Yes. Take two sizes from the scale and use the CSS Clamp Generator to grow between them.' })}</p>
        </details>
      </div>
    </section>
  );
}
