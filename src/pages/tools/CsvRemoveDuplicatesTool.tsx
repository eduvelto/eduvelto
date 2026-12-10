// Eduvelto — CSV Remove Duplicates tool UI (Data batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: removeDuplicateCsvRows() in
// src/lib/tools/csvRemoveDuplicates.ts. Remove duplicate rows from
// a CSV, comparing whole rows or one column such as email. The first
// copy is kept, in the order of the file. 100% in-browser.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { removeDuplicateCsvRows, type RemoveDuplicatesResult } from '../../lib/tools/csvRemoveDuplicates';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 180, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { background: '#ffffff', border: '1px solid var(--line)', borderRadius: 8, padding: '12px', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 420, overflowY: 'auto', margin: '8px 0 0' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_CSV = 'name,email,age\nAna,ana@example.com,31\nBen,ben@example.com,27\nAna,ANA@example.com ,31';

export function CsvRemoveDuplicatesTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<RemoveDuplicatesResult | null>(null);
  const [hasHeader, setHasHeader] = useState(true);
  const [mode, setMode] = useState<'row' | 'column'>('row');
  const [column, setColumn] = useState('email');
  const [ignoreCase, setIgnoreCase] = useState(true);
  const [ignoreSpaces, setIgnoreSpaces] = useState(true);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function run(text: string): void {
    clearResults();
    if (text.trim().length === 0) {
      setError(t({ bn: 'আগে কিছু CSV বসান।', en: 'Paste some CSV first.' }));
      return;
    }
    try {
      const out = removeDuplicateCsvRows(text, { hasHeader, mode, column, ignoreCase, ignoreSpaces });
      setResult(out);
      setDone(
        t({
          bn: `${out.removed}টি ডুপ্লিকেট সারি সরানো হয়েছে — ${out.kept}টি সারি আছে।`,
          en: `${out.removed} duplicate rows removed — ${out.kept} rows remain.`,
        }),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t({ bn: 'CSV পড়া যায়নি।', en: 'The CSV could not be read.' }));
    }
  }

  function handleRun(): void {
    run(input);
  }

  function loadExample(): void {
    setInput(EXAMPLE_CSV);
    run(EXAMPLE_CSV);
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="CSV থেকে ডুপ্লিকেট সরান" titleEn="CSV Remove Duplicates" descBn="CSV থেকে ডুপ্লিকেট সারি সরান — পুরো সারি মিলিয়ে, বা ইমেইলের মতো একটি কলাম মিলিয়ে। বড়-ছোট হাতের অক্ষর আর বাড়তি ফাঁকা জায়গা উপেক্ষা করা যায়।" descEn="Remove duplicate rows from a CSV, comparing whole rows or one column such as email. Optionally ignore case and stray spaces." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="ডুপ্লিকেট সরান"
        runLabelEn="Remove duplicates"
        busyLabelBn="সরানো হচ্ছে…"
        busyLabelEn="Removing…"
        noteBn="প্রথম কপিটিই থাকে, ফাইলের ক্রমে। যোগাযোগের তালিকা এই ট্যাবেই প্রসেস হয়, কোথাও আপলোড হয় না।"
        noteEn="The first copy is kept, in the order of the file. Contact lists are processed in this tab and never uploaded."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="csv-input">
              {t({ bn: 'CSV লেখা', en: 'CSV text' })}
            </label>
            <textarea
              id="csv-input"
              style={textareaStyle}
              value={input}
              placeholder={'name,email\nAna,ana@example.com'}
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
            <legend style={optionLabelStyle}>{t({ bn: 'মেলানোর নিয়ম', en: 'Comparison options' })}</legend>
            <label style={optionLabelStyle} htmlFor="dup-mode">{t({ bn: 'কী মেলাবেন', en: 'Compare by' })}</label>
            <select id="dup-mode" value={mode} onChange={(e) => setMode(e.target.value as 'row' | 'column')} style={{ width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 }}>
              <option value="row">{t({ bn: 'পুরো সারি', en: 'Whole row' })}</option>
              <option value="column">{t({ bn: 'একটি কলাম', en: 'One column' })}</option>
            </select>
            {mode === 'column' ? (
              <div>
                <label style={optionLabelStyle} htmlFor="dup-column">{t({ bn: 'কলামের নাম বা নম্বর', en: 'Column name or number' })}</label>
                <input id="dup-column" style={inputStyle} value={column} placeholder="email" onChange={(e) => setColumn(e.target.value)} />
                <p style={noteStyle}>{t({ bn: 'কলামের বাক্স খালি রাখলে পুরো সারি মেলানো হয়। নাম বা নম্বর লিখুন — যেমন email বা 2।', en: 'Leave the column box empty for whole rows, or type a column name or number.' })}</p>
              </div>
            ) : null}
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={ignoreCase} onChange={() => setIgnoreCase(!ignoreCase)} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'বড়-ছোট হাতের অক্ষর উপেক্ষা করুন', en: 'Ignore letter case' })}</span>
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={ignoreSpaces} onChange={() => setIgnoreSpaces(!ignoreSpaces)} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'বাড়তি ফাঁকা জায়গা উপেক্ষা করুন', en: 'Ignore stray spaces' })}</span>
            </label>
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
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('clean.csv', new Blob([result.csv], { type: 'text/csv;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'CSV বসান — উদাহরণে একটি পুনরাবৃত্ত সারি আছে।', en: 'Paste the CSV into Remove Duplicate CSV Rows. The example contains one repeated row.' })}</li>
          <li>{t({ bn: 'কীভাবে মেলাবেন বেছে নিন — পুরো সারি, বা একটি কলামের নাম/নম্বর। বড়-ছোট হাতের অক্ষর আর ফাঁকা জায়গা উপেক্ষা করার অপশনে টিক দিন।', en: 'Choose how to compare. Leave the column box empty for whole rows, or type a column name or number. Tick the option to ignore case and spaces.' })}</li>
          <li>{t({ bn: 'পরিষ্কার CSV ডাউনলোড করুন — হেডার আর মূল ক্রম ঠিক থাকে।', en: 'Download the clean CSV. The result keeps your header and the original order.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'পুরো সারি মেলালে প্রতিটি ঘর মিললেই ডুপ্লিকেট — যেমন দুবার এক্সপোর্ট হওয়া একই রেকর্ড। একটি কলাম মেলালে সেই কলাম মিললেই ডুপ্লিকেট — যেমন নামের বানান আলাদা হলেও একই ইমেইল ঠিকানা। প্রথম দেখা সারিটিই থাকে।', en: 'Two rows are duplicates when every cell matches. This removes exact repeats, such as a record exported twice. By column, two rows are duplicates when one chosen column matches, such as the same email address with a different name spelling. The first row seen is kept.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'মেইলিং তালিকা পরিষ্কার করুন — একই ব্যক্তিকে দুবার ইমেইল পাঠানো এড়ান। কয়েকটি এক্সপোর্ট জোড়া দেওয়ার পর ওভারল্যাপ করা সারিগুলো এক ধাপে ফেলে দিন।', en: 'Clean a mailing list. Avoid sending the same person two emails by removing repeated addresses. After joining several exports, drop the overlapping rows in one step.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন কপিটি থাকে?', en: 'Which copy is kept?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'প্রথমটি, ফাইলের ক্রমে। পরের কপিগুলো সরানো হয়।', en: 'The first one, in the order of the file. Later copies are removed.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বাকি সারিগুলো কি বদলে যায়?', en: 'Does it change the remaining rows?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। বড়-ছোট হাতের অক্ষর আর ফাঁকা জায়গা উপেক্ষা করা শুধু মেলানোর কাজে লাগে; থাকা সারিগুলো হুবহু যেমন ছিল তেমনই লেখা হয়।', en: 'No. Ignoring case and spaces only affects the comparison; the kept rows are written exactly as they were.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফাইলে হেডার না থাকলে কী হবে?', en: 'What if my file has no header?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হেডারের অপশনটি তুলে দিন আর কলাম নম্বর দিয়ে বলুন। ফলের ডিলিমিটার আগের মতোই থাকে।', en: 'Untick the header option and refer to columns by number. The result keeps your original delimiter.' })}</p>
        </details>
      </div>
    </section>
  );
}
