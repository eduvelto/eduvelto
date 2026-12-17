// Eduvelto — JSON Diff tool UI (Data batch, 6 Dec 2026, PrintxPDF
// replication). Renders inside ToolsDetailPage's PageShell (no own
// h1 / Breadcrumb). Engine: diffJsonDocuments() in
// src/lib/tools/jsonDiff.ts. Compare two JSON documents by structure
// and list every added, removed and changed value with its path.
//
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { diffJsonDocuments, jsonDiffToCsv, type DiffJsonResult } from '../../lib/tools/jsonDiff';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { TextFileButton, localizeDataError } from './dataToolHelpers';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 150, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const tableStyle: CSSProperties = { width: '100%', borderCollapse: 'collapse', fontSize: 13, background: '#ffffff' };
const thStyle: CSSProperties = { background: 'var(--tool-primary, #0a3d2c)', color: '#ffffff', textAlign: 'left', padding: '8px 10px', fontWeight: 700, whiteSpace: 'nowrap' };
const tdStyle: CSSProperties = { padding: '7px 10px', borderTop: '1px solid var(--line)', verticalAlign: 'top', lineHeight: 1.5, wordBreak: 'break-word' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_OLD = '{\n  "name": "Ana",\n  "age": 31,\n  "address": { "city": "Dhaka", "zip": "1200" },\n  "items": [{ "price": 10 }, { "price": 20 }]\n}';
const EXAMPLE_NEW = '{\n  "name": "Ana",\n  "age": 32,\n  "address": { "city": "Chittagong" },\n  "items": [{ "price": 10 }, { "price": 25 }],\n  "email": "ana@example.com"\n}';

function valueText(value: unknown): string {
  if (value === undefined) return '—';
  return JSON.stringify(value) ?? String(value);
}

export function JsonDiffTool() {
  const { t, lang } = useLanguage();
  const [oldInput, setOldInput] = useState('');
  const [newInput, setNewInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<DiffJsonResult | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function run(oldText: string, newText: string): void {
    clearResults();
    if (oldText.trim().length === 0) {
      setError(t({ bn: 'আগে মূল JSON বসান।', en: 'Paste the original JSON first.' }));
      return;
    }
    if (newText.trim().length === 0) {
      setError(t({ bn: 'বদলানো JSON বসান।', en: 'Paste the changed JSON.' }));
      return;
    }
    try {
      const out = diffJsonDocuments(oldText, newText);
      setResult(out);
      setDone(
        out.entries.length === 0
          ? t({ bn: 'কোনো পরিবর্তন নেই — দুটি ডকুমেন্ট একই।', en: 'No changes — the two documents are identical.' })
          : t({ bn: `${out.entries.length}টি পরিবর্তন পাওয়া গেছে — নিচে দেখুন।`, en: `${out.entries.length} changes found — see below.` }),
      );
    } catch (err) {
      setError(err instanceof Error ? localizeDataError(err.message, lang) : t({ bn: 'JSON ঠিক নয়।', en: 'The JSON is invalid.' }));
    }
  }

  function handleRun(): void {
    run(oldInput, newInput);
  }

  function loadExample(): void {
    setOldInput(EXAMPLE_OLD);
    setNewInput(EXAMPLE_NEW);
    run(EXAMPLE_OLD, EXAMPLE_NEW);
  }

  const csv = result ? jsonDiffToCsv(result) : '';

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="JSON ডিফ" titleEn="JSON Diff" descBn="দুটো JSON ডকুমেন্ট গঠন দিয়ে মেলান — যোগ, বাদ আর বদলানো প্রতিটি মান পাথসহ তালিকায় দেখুন।" descEn="Compare two JSON documents by structure and list every added, removed and changed value with its path." />
      <PdfBatchLayout
        hasFile={oldInput.trim().length > 0 || newInput.trim().length > 0}
        onRemoveFiles={() => { setOldInput(''); setNewInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={oldInput.trim().length === 0 || newInput.trim().length === 0}
        runLabelBn="তুলনা করুন"
        runLabelEn="Compare JSON"
        busyLabelBn="মেলানো হচ্ছে…"
        busyLabelEn="Comparing…"
        noteBn="কি-এর ক্রম আর সাজানোর পার্থক্য উপেক্ষা করা হয় — শুধু ডেটার আসল পরিবর্তনই জানানো হয়। দুটি ডকুমেন্টই ব্রাউজারে থাকে।"
        noteEn="Key order and formatting differences are ignored."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="json-old">
              {t({ bn: 'মূল JSON', en: 'Original JSON' })}
            </label>
            <textarea
              id="json-old"
              style={textareaStyle}
              value={oldInput}
              placeholder={'{\n  "name": "Ana"\n}'}
              onChange={(e) => { setOldInput(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="json-new">
              {t({ bn: 'বদলানো JSON', en: 'Changed JSON' })}
            </label>
            <textarea
              id="json-new"
              style={textareaStyle}
              value={newInput}
              placeholder={'{\n  "name": "Ana",\n  "age": 32\n}'}
              onChange={(e) => { setNewInput(e.target.value); clearResults(); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
              <span style={{ alignSelf: 'center', fontSize: 14 }}>{t({ bn: 'মূল ফাইল:', en: 'Original file:' })}</span>
              <TextFileButton id="json-diff-old-file" accept=".json,.txt,application/json" onText={(text) => { setOldInput(text); clearResults(); }} onError={setError} />
              <span style={{ alignSelf: 'center', fontSize: 14 }}>{t({ bn: 'বদলানো ফাইল:', en: 'Changed file:' })}</span>
              <TextFileButton id="json-diff-new-file" accept=".json,.txt,application/json" onText={(text) => { setNewInput(text); clearResults(); }} onError={setError} />
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'তুলনার নিয়ম', en: 'Comparison rules' })}</legend>
            <p style={{ margin: '8px 0', fontSize: 15, lineHeight: 1.7 }}>{t({ bn: 'দুটো ডকুমেন্টই আগে পার্স করা হয়, তারপর মান ধরে ধরে মেলানো হয়। কি সাজানো বদলালে বা ইন্ডেন্টেশন বদলালে কিছু জানানো হয় না — শুধু ডেটার আসল পরিবর্তনই আসে।', en: 'Both documents are parsed first, then compared value by value. Reordered keys or different indentation are not reported, only real changes in the data.' })}</p>
            <p style={{ margin: '8px 0', fontSize: 15, lineHeight: 1.7 }}>{t({ bn: 'প্রতিটি পরিবর্তনের অবস্থান পাথ দিয়ে দেখানো হয় — যেমন $.items[2].price, যেখানে $ মানে শুরু, .name মানে কি, আর [2] মানে অ্যারের তৃতীয় আইটেম।', en: 'Each change is located with a path like $.items[2].price, where $ is the top, .name is a key and [2] is the third item of an array.' })}</p>
            <p style={{ margin: '8px 0', fontSize: 15, lineHeight: 1.7 }}>{t({ bn: 'অ্যারে অবস্থান ধরে মেলানো হয় — শুরুতে একটি আইটেম ঢুকলে পরের আইটেমগুলো বদলানো হিসেবে জানানো হয়, কারণ তাদের অবস্থান সরে গেছে।', en: 'Arrays are compared item by item, by position. If an item is inserted at the start, the items after it are reported as changed, because their positions moved.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {result.entries.length > 0 ? (
              <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid var(--line)' }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>{t({ bn: 'পাথ', en: 'Path' })}</th>
                      <th style={thStyle}>{t({ bn: 'পরিবর্তন', en: 'Change' })}</th>
                      <th style={thStyle}>{t({ bn: 'আগের মান', en: 'Old value' })}</th>
                      <th style={thStyle}>{t({ bn: 'নতুন মান', en: 'New value' })}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.entries.map((entry, i) => (
                      <tr key={i}>
                        <td style={{ ...tdStyle, fontFamily: 'monospace' }}>{entry.path}</td>
                        <td style={tdStyle}>{entry.kind === 'added' ? t({ bn: 'যোগ হয়েছে', en: 'Added' }) : entry.kind === 'removed' ? t({ bn: 'বাদ গেছে', en: 'Removed' }) : t({ bn: 'বদলেছে', en: 'Changed' })}</td>
                        <td style={{ ...tdStyle, fontFamily: 'monospace' }}>{entry.kind === 'added' ? '—' : valueText(entry.oldValue)}</td>
                        <td style={{ ...tdStyle, fontFamily: 'monospace' }}>{entry.kind === 'removed' ? '—' : valueText(entry.newValue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {result.entries.length > 0 ? (
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <CopyButton text={csv} labelBn="CSV কপি করুন" labelEn="Copy CSV" />
                <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('json-diff.csv', new Blob([csv], { type: 'text/csv;charset=utf-8' }))} />
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'দুটো ডকুমেন্টই বসান — বামে মূলটি, ডানে বদলানোটা।', en: 'Paste both documents into JSON Diff. The original on the left, the changed one on the right.' })}</li>
          <li>{t({ bn: 'পরিবর্তনের তালিকা পড়ুন — প্রতিটি সারিতে যোগ, বাদ না বদল, পাথ আর মানগুলো আছে।', en: 'Read the list of changes. Each row says added, removed or changed, with the path and the values.' })}</li>
          <li>{t({ bn: 'রিপোর্ট ডাউনলোড করুন — তালিকাটি CSV হিসেবে সেভ করে শেয়ার বা সংরক্ষণ করুন।', en: 'Download the report. Save the list as a CSV to share or keep.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'API কী বদলেছে, তা দেখুন — গতকালের উত্তর আর আজকের উত্তর মিলিয়ে ঠিক কোন ফিল্ডটি সরে গেছে, তা খুঁজে বের করুন। দুই পরিবেশের কনফিগ সম্পাদনা মিলিয়ে দেখুন — কোন সেটিংগুলো আসলেই আলাদা।', en: 'See what an API changed. Compare yesterday\'s response with today\'s and find the one field that moved. Check exactly which settings differ between two environments.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'অ্যারে কীভাবে মেলানো হয়?', en: 'How are arrays compared?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'আইটেম ধরে ধরে, অবস্থান অনুযায়ী। শুরুতে একটি আইটেম ঢুকলে পরের আইটেমগুলো বদলানো হিসেবে জানানো হয়, কারণ তাদের অবস্থান সরে গেছে।', en: 'Item by item, by position. If an item is inserted at the start, the items after it are reported as changed, because their positions moved.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '১ আর ১.০ কি এক?', en: 'Is 1 the same as 1.0?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। দুটোই একই সংখ্যা হিসেবে পার্স হয়, তাই কোনো পরিবর্তন জানানো হয় না।', en: 'Yes. Both parse to the same number, so no change is reported.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'একটি ডকুমেন্ট ভুল হলে কী হবে?', en: 'What if one document is invalid?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'বার্তায় বলা হয় কোনটি ভুল, আর সমস্যার লাইন ও কলামও দেওয়া থাকে।', en: 'The message says which one, and the line and column of the problem.' })}</p>
        </details>
      </div>
    </section>
  );
}
