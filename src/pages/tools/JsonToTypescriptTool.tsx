// Eduvelto — JSON to TypeScript tool UI (Data batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: convertJsonToTypescript() in
// src/lib/tools/jsonToTypescript.ts. Generate TypeScript interfaces
// from a JSON example: array items are merged, and fields missing
// from some items are marked optional.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { convertJsonToTypescript } from '../../lib/tools/jsonToTypescript';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { TextFileButton, localizeDataError } from './dataToolHelpers';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 180, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { background: '#ffffff', border: '1px solid var(--line)', borderRadius: 8, padding: '12px', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 420, overflowY: 'auto', margin: '8px 0 0' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_JSON = '{\n  "users": [\n    { "id": 1, "name": "Ana", "email": "ana@example.com" },\n    { "id": 2, "name": "Ben", "nickname": "Benny" }\n  ],\n  "total": 2\n}';

export function JsonToTypescriptTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [rootName, setRootName] = useState('Root');
  const [addExport, setAddExport] = useState(true);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function run(text: string): void {
    clearResults();
    if (text.trim().length === 0) {
      setError(t({ bn: 'আগে কিছু JSON বসান।', en: 'Paste some JSON first.' }));
      return;
    }
    try {
      const ts = convertJsonToTypescript(text, { rootName, addExport });
      setResult(ts);
      setDone(t({ bn: 'TypeScript ইন্টারফেস তৈরি হয়েছে — নিচে দেখুন।', en: 'The TypeScript interfaces are ready — see below.' }));
    } catch (err) {
      setError(err instanceof Error ? localizeDataError(err.message, lang) : t({ bn: 'JSON ঠিক নয়।', en: 'The JSON is invalid.' }));
    }
  }

  function handleRun(): void {
    run(input);
  }

  function loadExample(): void {
    setInput(EXAMPLE_JSON);
    run(EXAMPLE_JSON);
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="JSON থেকে TypeScript" titleEn="JSON to TypeScript" descBn="JSON নমুনা থেকে TypeScript ইন্টারফেস বানান — অ্যারের আইটেম একসাথে মিলিয়ে নেওয়া হয়, আর কিছু আইটেমে অনুপস্থিত ফিল্ড optional হিসেবে চিহ্নিত হয়।" descEn="Generate TypeScript interfaces from a JSON example. Array items are merged, and fields missing from some items are marked optional." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="ইন্টারফেস বানান"
        runLabelEn="Generate interfaces"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Generating…"
        noteBn=""
        noteEn=""
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="json-input">
              {t({ bn: 'JSON নমুনা', en: 'JSON sample' })}
            </label>
            <textarea
              id="json-input"
              style={textareaStyle}
              value={input}
              placeholder={'{\n  "users": [{ "id": 1, "name": "Ana" }]\n}'}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
              <TextFileButton id="json-ts-file" accept=".json,.txt,application/json" onText={(text) => { setInput(text); clearResults(); }} onError={setError} />
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'টাইপের নিয়ম', en: 'Type options' })}</legend>
            <label style={optionLabelStyle} htmlFor="ts-root">{t({ bn: 'রুট টাইপের নাম', en: 'Root type name' })}</label>
            <input id="ts-root" style={inputStyle} value={rootName} placeholder="Root" onChange={(e) => { setRootName(e.target.value); clearResults(); }} />
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={addExport} onChange={() => { setAddExport(!addExport); clearResults(); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'export যোগ করুন', en: 'Add export' })}</span>
            </label>
            <p style={noteStyle}>{t({ bn: 'ইন্টারফেসগুলোর নাম তাদের কি থেকে নেওয়া হয় — PascalCase-এ, আর অ্যারের ক্ষেত্রে একবচন করে, তাই "users": [...] থেকে interface User হয়। নাম মিলে গেলে নম্বর যোগ হয়।', en: 'Interfaces are named after their key, in PascalCase and made singular for arrays, so "users": [...] gives interface User. Clashing names get a number.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{result}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} labelBn="কোড কপি করুন" labelEn="Copy code" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('types.ts', new Blob([result], { type: 'text/plain;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'JSON নমুনা বসান — নমুনা যত বৈচিত্র্যময়, টাইপ তত নির্ভুল।', en: 'Paste a JSON sample into JSON to TypeScript. The more varied the sample, the more accurate the types.' })}</li>
          <li>{t({ bn: 'রুট টাইপের নাম দিন — export যোগ করবেন কি না, তাও বেছে নিন।', en: 'Name the root type. Choose whether to add export.' })}</li>
          <li>{t({ bn: 'ইন্টারফেস কপি করুন — .ts ফাইলে বসিয়ে নাম বা ইউনিয়ন দরকার মতো ঠিক করে নিন।', en: 'Copy the interfaces. Paste them into a .ts file and refine names or unions as needed.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'অ্যারের প্রতিটি অবজেক্ট দেখা হয়, শুধু প্রথমটি নয়। কিছু আইটেমে থাকা আর কিছুতে না থাকা ফিল্ড optional হয় (name?: string), আর মিশ্র মানের ফিল্ড ইউনিয়ন হয় — যেমন string | null। নেস্টেড অবজেক্টের নিজস্ব নামের ইন্টারফেস হয়।', en: 'Every object in an array is looked at, not just the first. Fields that appear in some items but not others become optional (name?: string), and a field with mixed values becomes a union such as string | null. Nested objects get their own named interfaces.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'API-তে কয়েক সেকেন্ডে টাইপ বসান — আসল উত্তর বসিয়ে ক্লায়েন্ট কোডের শুরুটা পাওয়া যায়। সব আইটেম মিলিয়ে নেওয়া হয় বলে বিরল ফিল্ডও বাদ পড়ে না, আর সঠিকভাবে optional হয়।', en: 'Type an API in seconds. Paste a real response and get a starting point for your client code. Because all items are merged, rare fields are not missed and are correctly marked optional.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোনো ফিল্ড null টাইপ হলো কেন?', en: 'Why is a field typed null?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'তার প্রতিটি মানই null ছিল, তাই নমুনা থেকে তার আসল টাইপ জানা যায় না। null-এর জায়গায় আপনার ধারণা করা টাইপ বসান, যেমন string | null।', en: 'Every value seen for it was null, so its real type cannot be known from the sample. Replace null with the type you expect, such as string | null.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'unknown[] মানে কী?', en: 'What does unknown[] mean?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'প্রতিটি নমুনায় অ্যারেটি খালি ছিল, তাই ধারণা করার মতো কিছু ছিল না।', en: 'The array was empty in every sample, so there was nothing to infer from.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'তারিখের স্ট্রিং কি Date টাইপ হয়?', en: 'Are date strings typed as Date?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। JSON-এ তারিখের টাইপ নেই, তাই সেগুলো string-ই থাকে — পার্স করা JSON-এ আসলে এটাই থাকে।', en: 'No. JSON has no date type, so they are typed string, which is what the parsed JSON actually contains.' })}</p>
        </details>
      </div>
    </section>
  );
}
