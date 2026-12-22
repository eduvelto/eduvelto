// Eduvelto — Extract Numbers tool UI (Text batch, 6 Dec 2026, PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: extractNumbers() in src/lib/tools/extractNumbers.ts (pure
// regex — decimals, negatives, exponents and thousands separators
// such as 1,250.50; a hyphen inside a word, as in COVID-19, is not
// read as a minus sign). Paste text, list one number per line.
// Options: remove duplicates, sort by value, drop thousands
// separators so the list pastes cleanly into a spreadsheet. 100%
// in-browser; the pasted text is never sent anywhere.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { extractNumbers } from '../../lib/tools/extractNumbers';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const optionLabelStyle: CSSProperties = {
  display: 'block',
  margin: '12px 0 4px',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--tool-primary, #0a3d2c)',
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const listStyle: CSSProperties = {
  maxHeight: 320,
  overflow: 'auto',
  margin: '10px 0',
  padding: '10px 12px',
  borderRadius: 8,
  background: '#ffffff',
  border: '1px solid var(--line)',
  fontFamily: 'monospace',
  fontSize: 14,
  lineHeight: 1.9,
  wordBreak: 'break-all',
};

const EXAMPLE_TEXT =
  'Invoice total 1,250.50, discount -300, tax rate 3e2, and COVID-19 cases 42.';

export function ExtractNumbersTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [dedupe, setDedupe] = useState(false);
  const [sortByValue, setSortByValue] = useState(false);
  const [stripSeparators, setStripSeparators] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [items, setItems] = useState<string[] | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setItems(null);
  }

  function loadExample(): void {
    clearResults();
    setInput(EXAMPLE_TEXT);
  }

  function handleRun(): void {
    clearResults();
    if (input.trim().length === 0) {
      setError(t({ bn: 'আগে লেখা বসান।', en: 'Paste some text first.' }));
      return;
    }
    const r = extractNumbers(input, { dedupe, sortByValue, stripSeparators });
    setItems(r.items);
    if (r.items.length === 0) {
      setDone(t({ bn: 'এই লেখায় কোনো সংখ্যা পাওয়া যায়নি।', en: 'No numbers were found in this text.' }));
    } else {
      setDone(
        t({
          bn: `${r.items.length}টি সংখ্যা পাওয়া গেছে${r.duplicatesRemoved > 0 ? ` — ডুপ্লিকেট ${r.duplicatesRemoved}টি সরানো হয়েছে` : ''}।`,
          en: `${r.items.length} number${r.items.length === 1 ? '' : 's'} found${r.duplicatesRemoved > 0 ? ` — ${r.duplicatesRemoved} duplicate${r.duplicatesRemoved === 1 ? '' : 's'} removed` : ''}.`,
        }),
      );
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="সংখ্যা বের করুন" titleEn="Extract Numbers" descBn="লেখার ভেতর থেকে সব সংখ্যা খুঁজে এক লাইনে একটি করে সাজিয়ে নিন — দশমিক, ঋণাত্মক ও হাজার বিভাজকসহ।" descEn="Find every number in a block of text, including decimals, negatives and thousands separators, and list them one per line." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="সংখ্যা বের করুন"
        runLabelEn="Extract numbers"
        busyLabelBn="খোঁজা হচ্ছে…"
        busyLabelEn="Extracting…"
        noteBn="সংখ্যাগুলো যোগ করা হয় না — যোগ করতে তালিকাটি স্প্রেডশিটে বসান।"
        noteEn="The numbers are not added up — paste the list into a spreadsheet to total them."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="extract-numbers-input">
              {t({ bn: 'লেখা', en: 'Text' })}
            </label>
            <textarea
              id="extract-numbers-input"
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical' }}
              value={input}
              placeholder={t({ bn: 'লেখা বসান…', en: 'Paste text…' })}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'ইনভয়েস, লগ, নোট — যেকোনো লেখা চলবে। ফোন নম্বরের মতো ফাঁকা জায়গায় ভাগ করা সংখ্যা আলাদা আলাদা অংশ হিসেবে আসে।',
                en: 'Invoices, logs, notes, anything. A phone number with spaces comes out in parts.',
              })}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={dedupe} onChange={(e) => { setDedupe(e.target.checked); clearResults(); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'ডুপ্লিকেট সরান', en: 'Remove duplicates' })}</span>
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={sortByValue} onChange={(e) => { setSortByValue(e.target.checked); clearResults(); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'মান অনুযায়ী সাজান (বর্ণানুক্রমে নয়)', en: 'Sort by value (not alphabetically)' })}</span>
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={stripSeparators} onChange={(e) => { setStripSeparators(e.target.checked); clearResults(); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'হাজার বিভাজক (কমা) সরান', en: 'Drop thousands separators (commas)' })}</span>
            </label>
            <p style={noteStyle}>
              {t({
                bn: 'পূর্ণ সংখ্যা, দশমিক, সামনে মাইনাস বা প্লাস চিহ্ন, 3e2-এর মতো সূচক, আর 1,250.50-এর মতো হাজার বিভাজক — সবই চেনা হয়। শব্দের ভেতরের হাইফেন (যেমন COVID-19) মাইনাস ধরা হয় না।',
                en: 'Whole numbers, decimals with a full stop, a leading minus or plus sign, exponents such as 3e2 and commas grouping thousands are all recognised. A hyphen inside a word, as in COVID-19, is not read as a minus sign.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && items !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {items.length > 0 ? (
              <>
                <ol style={listStyle}>
                  {items.map((item, idx) => (
                    <li key={`${idx}-${item}`}>{item}</li>
                  ))}
                </ol>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <CopyButton text={items.join('\n')} />
                  <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('numbers.txt', new Blob([items.join('\n')], { type: 'text/plain;charset=utf-8' }))} />
                </div>
              </>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লেখা বসান — ইনভয়েস, লগ, নোট, যেকোনো কিছু।', en: 'Paste your text — invoices, logs, notes, anything.' })}</li>
          <li>{t({ bn: 'সেটিংস ঠিক করুন — ডুপ্লিকেট সরান, মান অনুযায়ী সাজান, বা হাজার বিভাজক ফেলে দিন।', en: 'Set the options — remove duplicates, sort by value, or drop thousands separators.' })}</li>
          <li>{t({ bn: 'তালিকা কপি করুন — এক লাইনে একটি সংখ্যা।', en: 'Copy the list — one number per line.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'অনুচ্ছেদের ভেতর থেকে দাম, মোট বা পরিমাপ আবার টাইপ না করে বের করে নেয় এই টুল। এক লাইনে একটি সংখ্যা সাজিয়ে দেয়, যাতে স্প্রেডশিটের এক কলামে বসানো যায়; কমা ফেলে দিলে স্প্রেডশিট সেগুলোকে সংখ্যা হিসেবে ধরে। মান অনুযায়ী সাজালে সংখ্যাগুলো আকারের ক্রমে আসে, বর্ণানুক্রমে নয়।', en: 'Extract Numbers finds every number in a block of text and lists them one per line. It understands decimals, negative numbers, scientific notation and thousands separators such as 1,250.50, and can strip the separators so the list pastes cleanly into a spreadsheet.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '3,5-এর মতো দশমিক কমা থাকলে কী হয়?', en: 'What about numbers with a decimal comma, like 3,5?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'কমাকে হাজার বিভাজক ধরা হয়, তাই 3,5 দুটি সংখ্যা হিসেবে আসে। দশমিক কমায় লেখা সংখ্যা ঠিকভাবে আসবে না।', en: 'A comma is read as a thousands separator, so 3,5 is found as two numbers. Text written with decimal commas will not come out right.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফোন নম্বর কি পাওয়া যায়?', en: 'Are phone numbers found?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'অঙ্কের প্রতিটি দল আলাদা সংখ্যা হিসেবে আসে, তাই ফাঁকা জায়গাসহ ফোন নম্বর ভাগ ভাগ হয়ে আসে।', en: 'Each group of digits is found as a separate number, so a phone number with spaces comes out in parts.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সংখ্যাগুলো কি যোগ করে দেওয়া যায়?', en: 'Can it add the numbers up?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এখানে নয় — তালিকাটি স্প্রেডশিটে বসান, বা সাইটের ক্যালকুলেটরগুলোর একটি ব্যবহার করুন।', en: 'Not here. Paste the list into a spreadsheet, or use one of the calculators on this site.' })}</p>
        </details>
      </div>
    </section>
  );
}
