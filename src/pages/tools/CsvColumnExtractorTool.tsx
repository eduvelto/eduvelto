// Eduvelto — CSV Column Extractor tool UI (Data batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: extractCsvColumns() in
// src/lib/tools/csvColumnExtractor.ts. Keep only the columns listed,
// in the order listed — by header name or by number. 100% in-browser.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { extractCsvColumns, type ExtractColumnsResult } from '../../lib/tools/csvColumnExtractor';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 180, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { background: '#ffffff', border: '1px solid var(--line)', borderRadius: 8, padding: '12px', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 420, overflowY: 'auto', margin: '8px 0 0' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_CSV = 'name,email,phone,age\nAna,ana@example.com,555-0101,31\nBen,ben@example.com,555-0102,27';

export function CsvColumnExtractorTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<ExtractColumnsResult | null>(null);
  const [hasHeader, setHasHeader] = useState(true);
  const [spec, setSpec] = useState('');

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function run(text: string, specOverride?: string): void {
    const useSpec = specOverride ?? spec;
    clearResults();
    if (text.trim().length === 0) {
      setError(t({ bn: 'আগে কিছু CSV বসান।', en: 'Paste some CSV first.' }));
      return;
    }
    if (useSpec.trim().length === 0) {
      setError(t({ bn: 'রাখবেন যেসব কলাম, সেগুলোর নাম বা নম্বর কমা দিয়ে লিখুন — যেমন name, city।', en: 'List the columns to keep, separated by commas — for example name, city.' }));
      return;
    }
    try {
      const out = extractCsvColumns(text, useSpec, { hasHeader });
      setResult(out);
      setDone(t({ bn: 'কলামগুলো নেওয়া হয়েছে — নিচে দেখুন।', en: 'The columns are ready — see below.' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : t({ bn: 'CSV পড়া যায়নি।', en: 'The CSV could not be read.' }));
    }
  }

  function handleRun(): void {
    run(input);
  }

  function loadExample(): void {
    setInput(EXAMPLE_CSV);
    setSpec('email, name');
    run(EXAMPLE_CSV, 'email, name');
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="CSV কলাম এক্সট্রাক্টর" titleEn="CSV Column Extractor" descBn="CSV থেকে শুধু দরকারি কলামগুলো নিন — হেডারের নাম বা নম্বর দিয়ে, যে ক্রমে লিখবেন সেই ক্রমে। স্প্রেডশিট খোলা ছাড়াই কলাম ফেলা, বাছা আর সাজানো যায়।" descEn="Pull chosen columns out of a CSV by name or number, in the order you list them." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="কলাম নিন"
        runLabelEn="Extract columns"
        busyLabelBn="নেওয়া হচ্ছে…"
        busyLabelEn="Extracting…"
        noteBn="ডিলিমিটার নিজে ধরা হয়। কিছুই ব্রাউজারের বাইরে যায় না।"
        noteEn="The delimiter is detected for you. Nothing leaves your browser."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="csv-input">
              {t({ bn: 'CSV লেখা', en: 'CSV text' })}
            </label>
            <textarea
              id="csv-input"
              style={textareaStyle}
              value={input}
              placeholder={'name,email,phone\nAna,ana@example.com,555-0101'}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'কলাম বাছাই', en: 'Choose columns' })}</legend>
            <label style={optionLabelStyle} htmlFor="csv-columns">{t({ bn: 'রাখবেন যেসব কলাম (কমা দিয়ে)', en: 'Columns to keep (comma separated)' })}</label>
            <input id="csv-columns" style={inputStyle} value={spec} placeholder="email, name" onChange={(e) => setSpec(e.target.value)} />
            <p style={noteStyle}>{t({ bn: 'নাম দিয়ে লিখুন — যেমন email, name। ঠিক মিল না পেলে বড়-ছোট হাতের অক্ষর উপেক্ষা করে মেলানো হয়। নম্বর দিয়েও চলে — যেমন 3, 1, যেখানে 1 মানে প্রথম কলাম।', en: 'Type header names separated by commas, such as email, name. Matching ignores letter case if there is no exact match. Or type positions such as 3, 1, where 1 is the first column.' })}</p>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={hasHeader} onChange={() => setHasHeader(!hasHeader)} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'প্রথম সারি হেডার (কলামের নাম)', en: 'First row is the header (column names)' })}</span>
            </label>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{result.csv}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result.csv} labelBn="CSV কপি করুন" labelEn="Copy CSV" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('columns.csv', new Blob([result.csv], { type: 'text/csv;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'CSV বসান — ডিলিমিটার নিজে ধরা হয়।', en: 'Paste the CSV into CSV Column Extractor. The delimiter is detected for you.' })}</li>
          <li>{t({ bn: 'রাখবেন যেসব কলাম, তা লিখুন — নাম বা নম্বর, কমা দিয়ে, যে ক্রমে চান সেই ক্রমে।', en: 'List the columns to keep. Names or numbers, separated by commas, in the order you want them.' })}</li>
          <li>{t({ bn: 'ফল ডাউনলোড করুন — লেখার সঙ্গে সঙ্গে টেবিল আপডেট হয়।', en: 'Download the result. The table updates as you type.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'নাম দিয়ে বাছুন — কমা দিয়ে হেডারের নাম লিখুন, যেমন email, name। ঠিক মিল না পেলে বড়-ছোট হাতের অক্ষর উপেক্ষা করে মেলানো হয়। নম্বর দিয়ে বাছুন — 3, 1-এর মতো অবস্থান লিখুন, যেখানে 1 মানে প্রথম কলাম; হেডার না থাকলে এটাই কাজে লাগে।', en: 'Type header names separated by commas, such as email, name. Matching ignores letter case if there is no exact match. Type positions such as 3, 1, where 1 is the first column. Useful when the file has no header row.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'শুধু দরকারি তথ্যটুকু শেয়ার করুন — সরবরাহকারীকে অর্ডার নম্বর আর ঠিকানা দিন, গ্রাহকের ফোন নম্বর নয়। অন্য সিস্টেম যে ক্রম চায়, কলামগুলো ঠিক সেই ক্রমে সাজান।', en: 'Share only what is needed. Send a supplier the order numbers and addresses, not your customers\' phone numbers. Rearrange columns into the exact order another system expects.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এক কলাম দুবার কি নেওয়া যায়?', en: 'Can I include a column twice?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। দুবার লিখলে দুবারই আসে।', en: 'Yes. List it twice and it appears twice.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোনো নাম কোনো কলামের সঙ্গে না মিললে কী হবে?', en: 'What if a name matches no column?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'নম্বরসহ প্রতিটি কলামের তালিকা দেওয়া বার্তা দেখা যায়, যাতে নামটি শুধরে নেওয়া যায়।', en: 'You see a message listing every column with its number, so you can correct the name.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'হেডার নিজেই সংখ্যা হলে কী হবে?', en: 'What if a header is itself a number?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'নাম আগে মেলানো হয়, তাই 2024 নামের কলাম অবস্থান হিসেবে পড়ার আগেই তার নামে পাওয়া যায়।', en: 'Names are matched first, so a column headed 2024 is found by its name before the number is read as a position.' })}</p>
        </details>
      </div>
    </section>
  );
}
