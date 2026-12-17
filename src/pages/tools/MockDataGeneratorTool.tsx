// Eduvelto — Mock Data Generator tool UI (Data batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: generateMockData() in
// src/lib/tools/mockDataGenerator.ts. Realistic fake rows for
// testing: names, emails, phones, cities, companies, dates, prices
// and UUIDs, as CSV or JSON. Up to 10,000 rows, repeatable from a
// seed.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { generateMockData, MOCK_DATA_COLUMNS, MOCK_DATA_MAX_ROWS, type MockDataColumn, type MockDataResult } from '../../lib/tools/mockDataGenerator';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const selectStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { background: '#ffffff', border: '1px solid var(--line)', borderRadius: 8, padding: '12px', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 420, overflowY: 'auto', margin: '8px 0 0' };

const COLUMN_LABELS: Record<MockDataColumn, { bn: string; en: string }> = {
  id: { bn: 'আইডি', en: 'ID' },
  name: { bn: 'নাম', en: 'Name' },
  email: { bn: 'ইমেইল', en: 'Email' },
  phone: { bn: 'ফোন', en: 'Phone' },
  city: { bn: 'শহর', en: 'City' },
  country: { bn: 'দেশ', en: 'Country' },
  company: { bn: 'কোম্পানি', en: 'Company' },
  jobTitle: { bn: 'পদের নাম', en: 'Job title' },
  date: { bn: 'তারিখ', en: 'Date' },
  price: { bn: 'দাম', en: 'Price' },
  active: { bn: 'সক্রিয়', en: 'Active' },
  uuid: { bn: 'UUID', en: 'UUID' },
};

export function MockDataGeneratorTool() {
  const { t, lang } = useLanguage();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<MockDataResult | null>(null);
  const [rowCount, setRowCount] = useState('10');
  const [format, setFormat] = useState<'csv' | 'json'>('csv');
  const [repeatable, setRepeatable] = useState(false);
  const [seed, setSeed] = useState('42');
  const [columns, setColumns] = useState<MockDataColumn[]>(['name', 'email', 'phone', 'city', 'country', 'company', 'date', 'price']);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function toggleColumn(col: MockDataColumn): void {
    setColumns((prev) => (prev.includes(col) ? prev.filter((c) => c !== col) : [...prev, col]));
  }

  function handleRun(): void {
    clearResults();
    const rows = Number(rowCount);
    if (!Number.isInteger(rows) || rows < 1 || rows > MOCK_DATA_MAX_ROWS) {
      setError(t({ bn: `সারির সংখ্যা ১ থেকে ${MOCK_DATA_MAX_ROWS}-এর মধ্যে দিন।`, en: `Choose from 1 to ${MOCK_DATA_MAX_ROWS} rows.` }));
      return;
    }
    if (columns.length === 0) {
      setError(t({ bn: 'অন্তত একটি কলাম বেছে নিন।', en: 'Tick at least one column.' }));
      return;
    }
    const seedNumber = seed.trim() === '' ? 42 : Number(seed);
    const out = generateMockData({ rows, columns, seed: Number.isFinite(seedNumber) ? seedNumber : 42, repeatable });
    setResult(out);
    setDone(t({ bn: `${rows}টি ভুয়া সারি তৈরি হয়েছে — নিচে দেখুন।`, en: `${rows} fake rows generated — see below.` }));
  }

  const outputText = result ? (format === 'csv' ? result.csv : result.json) : '';
  const fileName = format === 'csv' ? 'mock-data.csv' : 'mock-data.json';
  const mime = format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json;charset=utf-8';

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="মক ডেটা জেনারেটর" titleEn="Mock Data Generator" descBn="টেস্টের জন্য বাস্তবসম্মত ভুয়া সারি বানান — নাম, ইমেইল, ফোন, শহর, কোম্পানি, তারিখ, দাম আর UUID; CSV বা JSON হিসেবে। সিড দিলে একই ডেটা বারবার পাওয়া যায়।" descEn="Generate realistic fake rows for testing: names, emails, phones, cities, companies, dates, prices and UUIDs, as CSV or JSON. Can repeat exactly from a seed." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => clearResults()}
        onRun={handleRun}
        runDisabled={false}
        runLabelBn="ডেটা বানান"
        runLabelEn="Generate data"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Generating…"
        noteBn="ইমেইল example.com-এর মতো সংরক্ষিত ডোমেইনে আর ফোন 555-01xx পরিসরে হয় — কোনো আসল ব্যক্তির কাছে কিছু যায় না।"
        noteEn="Emails use the reserved example.com domains and phone numbers use the 555-01xx range set aside for fiction, so nothing reaches a real person."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="mock-rows">{t({ bn: 'কত সারি', en: 'Rows' })}</label>
            <input id="mock-rows" style={inputStyle} type="number" min={1} max={MOCK_DATA_MAX_ROWS} value={rowCount} onChange={(e) => setRowCount(e.target.value)} />
            <p style={noteStyle}>{t({ bn: '১ থেকে ১০,০০০ সারি পর্যন্ত। প্রতিটি সারি একজন মানুষ: ইমেইল নামের সঙ্গে মেলে, আর শহর দেশের সঙ্গে মেলে।', en: 'Choose from 1 to 10,000 rows. Each row is one person: the email matches the name, and the city matches the country.' })}</p>
            <label style={optionLabelStyle} htmlFor="mock-format">{t({ bn: 'ফরম্যাট', en: 'Format' })}</label>
            <select id="mock-format" value={format} onChange={(e) => setFormat(e.target.value as 'csv' | 'json')} style={selectStyle}>
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
            </select>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'কলাম বাছাই', en: 'Choose columns' })}</legend>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              {MOCK_DATA_COLUMNS.map((col) => (
                <label key={col} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 15, lineHeight: 1.6, margin: '4px 0', cursor: 'pointer' }}>
                  <input type="checkbox" checked={columns.includes(col)} onChange={() => toggleColumn(col)} />
                  <span>{t(COLUMN_LABELS[col])}</span>
                </label>
              ))}
            </div>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '12px 0 4px', cursor: 'pointer' }}>
              <input type="checkbox" checked={repeatable} onChange={() => setRepeatable(!repeatable)} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'পুনরাবৃত্তিযোগ্য (সিড দিয়ে)', en: 'Repeatable (with a seed)' })}</span>
            </label>
            {repeatable ? (
              <div>
                <label style={optionLabelStyle} htmlFor="mock-seed">{t({ bn: 'সিড', en: 'Seed' })}</label>
                <input id="mock-seed" style={inputStyle} type="number" value={seed} onChange={(e) => setSeed(e.target.value)} />
                <p style={noteStyle}>{t({ bn: 'একই সিড, সারির সংখ্যা আর কলাম দিলে সবসময় হুবহু একই সারি পাওয়া যায় — এতে টেস্ট পুনরাবৃত্তিযোগ্য থাকে।', en: 'The same seed, row count and columns always give exactly the same rows, which keeps tests repeatable.' })}</p>
              </div>
            ) : null}
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{outputText}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={outputText} labelBn="কপি করুন" labelEn="Copy" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(fileName, new Blob([outputText], { type: mime }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'সারির সংখ্যা ঠিক করুন — ১ থেকে ১০,০০০ পর্যন্ত।', en: 'Set the rows in Mock Data Generator. Choose from 1 to 10,000.' })}</li>
          <li>{t({ bn: 'দরকারি কলামগুলোতে টিক দিন — CSV না JSON বেছে নিন, আর পুনরাবৃত্তি চাইলে সিড দিন।', en: 'Tick the columns you need. Pick CSV or JSON, and tick Repeatable to set a seed.' })}</li>
          <li>{t({ bn: 'বানিয়ে ডাউনলোড করুন — ডেটা বানান চাপুন, তারপর CSV ডাউনলোড করুন বা JSON কপি করুন।', en: 'Generate and download. Press Generate data, then download the CSV or copy the JSON.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'মক ডেটা মানে আসলের মতো আকৃতির বানানো রেকর্ড — ডেটাবেজ ভরতে, ইমপোর্ট পরীক্ষা করতে বা আসল মানুষের তথ্য না দেখিয়ে ডিজাইন দেখাতে ব্যবহৃত হয়। সিড হলো একটি সংখ্যা, যা এলোমেলো ধারাটিকে স্থির করে দেয়।', en: 'Invented records shaped like real ones, used to fill a database, test an import or show a design without exposing real people\'s details. A seed is a number that fixes the random sequence.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'শেয়ার করা নিরাপদ — নামগুলো ছোট একটি ভেতরের তালিকা থেকে এলোমেলোভাবে জোড়া লাগানো হয়, আর প্রতিটি ইমেইল উদাহরণের জন্য সংরক্ষিত ডোমেইনে থাকে। ডেটা আপনার কম্পিউটারেই বানানো হয়; সাইন-আপ নেই, সার্ভার নেই।', en: 'Safe to share. Emails use the reserved example.com domains and phone numbers use the 555-01xx range set aside for fiction, so nothing reaches a real person. The data is generated on your computer. No sign-up and no server.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'নাম আর ইমেইল কি আসল?', en: 'Are the names and emails real?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। নামগুলো ভেতরের ছোট একটি তালিকা থেকে এলোমেলোভাবে জোড়া লাগানো হয়, আর প্রতিটি ইমেইল উদাহরণের জন্য সংরক্ষিত ডোমেইনে থাকে।', en: 'No. Names are combined at random from a small built-in list, and every email address is on a domain reserved for examples.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'একই ডেটা আবার কি পাওয়া যায়?', en: 'Can I get the same data again?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। পুনরাবৃত্তিযোগ্য-তে টিক দিয়ে একই সিড, সারির সংখ্যা আর কলাম ব্যবহার করুন।', en: 'Yes. Tick Repeatable and use the same seed, row count and columns.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'তারিখ আর দামের পরিসর কত?', en: 'What range do dates and prices use?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'তারিখ ১ জানুয়ারি ২০২০ থেকে ৩১ ডিসেম্বর ২০২৫-এর মধ্যে পড়ে। দাম ০.৯৯ থেকে ৯৯৯.৯৯-এর মধ্যে, দুই দশমিকসহ।', en: 'Dates fall between 1 January 2020 and 31 December 2025. Prices run from 0.99 to 999.99 with two decimals.' })}</p>
        </details>
      </div>
    </section>
  );
}
