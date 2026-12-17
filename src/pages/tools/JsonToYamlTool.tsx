// Eduvelto — JSON to YAML tool UI (Data batch, 6 Dec 2026, PrintxPDF
// replication). Renders inside ToolsDetailPage's PageShell (no own
// h1 / Breadcrumb). Engine: convertJsonToYaml() in
// src/lib/tools/jsonToYaml.ts. JSON becomes clean, readable YAML
// for config files — strings quoted only where YAML needs it, and
// multi-line text as a readable block. The YAML updates as you type;
// errors in the JSON are shown with their message.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { convertJsonToYaml } from '../../lib/tools/jsonToYaml';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { TextFileButton, localizeDataError } from './dataToolHelpers';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 180, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { background: '#ffffff', border: '1px solid var(--line)', borderRadius: 8, padding: '12px', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 420, overflowY: 'auto', margin: '8px 0 0' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_JSON = '{\n  "name": "eduvelto",\n  "version": "1.10",\n  "country": "NO",\n  "enabled": true,\n  "notes": "first line\\nsecond line",\n  "tags": ["web", "tools"]\n}';

export function JsonToYamlTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function convert(text: string): void {
    clearResults();
    if (text.trim().length === 0) {
      setError(t({ bn: 'আগে কিছু JSON বসান।', en: 'Paste some JSON first.' }));
      return;
    }
    try {
      const yaml = convertJsonToYaml(text);
      setResult(yaml);
      setDone(t({ bn: 'YAML তৈরি হয়েছে — নিচে দেখুন।', en: 'The YAML is ready — see below.' }));
    } catch (err) {
      setError(err instanceof Error ? localizeDataError(err.message, lang) : t({ bn: 'JSON ঠিক নয়।', en: 'The JSON is invalid.' }));
    }
  }

  function handleRun(): void {
    convert(input);
  }

  function loadExample(): void {
    setInput(EXAMPLE_JSON);
    convert(EXAMPLE_JSON);
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="JSON থেকে YAML" titleEn="JSON to YAML" descBn="JSON থেকে পরিষ্কার YAML বানান — কনফিগ ফাইলের জন্য, শুধু যেখানে YAML চায় সেখানেই কোটেশন, আর বহু লাইনের লেখা পড়ার মতো ব্লকে।" descEn="Convert JSON to clean YAML. Strings are quoted only where YAML needs it, and multi-line text becomes a readable block." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="YAML-এ বদলান"
        runLabelEn="Convert to YAML"
        busyLabelBn="বদলানো হচ্ছে…"
        busyLabelEn="Converting…"
        noteBn="YAML লেখার সঙ্গে সঙ্গে আপডেট হয়; JSON-এ ভুল থাকলে বার্তা দেখানো হয়।"
        noteEn="The YAML updates as you type; errors in the JSON are shown."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="json-input">
              {t({ bn: 'JSON লেখা', en: 'JSON text' })}
            </label>
            <textarea
              id="json-input"
              style={textareaStyle}
              value={input}
              placeholder={'{\n  "name": "eduvelto"\n}'}
              onChange={(e) => { setInput(e.target.value); convert(e.target.value); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
              <TextFileButton id="json-yaml-file" accept=".json,.txt,application/json" onText={(text) => { setInput(text); convert(text); }} onError={setError} />
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'বদলানোর নিয়ম', en: 'Conversion options' })}</legend>
            <p style={noteStyle}>{t({ bn: 'কিছু সাধারণ শব্দ YAML-এ অন্য মানে দেয় — yes, no, on, off সত্য-মিথ্যা হয়ে যেতে পারে, আর 012 সংখ্যা হয়ে যেতে পারে। সেসব স্ট্রিং কোটেশনে রাখা হয়, যাতে হুবহু ফিরে আসে।', en: 'Some plain words mean something else in YAML: yes, no, on and off can become true or false, and 012 can become a number. Those strings are quoted so they come back exactly as they were.' })}</p>
            <p style={noteStyle}>{t({ bn: 'বহু লাইনের লেখা | দিয়ে লেখা হয়, যাতে প্রতিটি লাইন ভাঙা থাকে। শেষে লাইন ভাঙা না থাকলে |- ব্যবহৃত হয়।', en: 'Multi-line text is written as a literal block starting with |, which keeps every line break. A string that ends without a line break uses |- so none is added.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{result}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} labelBn="YAML কপি করুন" labelEn="Copy YAML" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('data.yaml', new Blob([result], { type: 'text/yaml;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'JSON বসান — এক মান থেকে বড় ডকুমেন্ট, যেকোনো বৈধ JSON চলে।', en: 'Paste JSON into JSON to YAML. Any valid JSON works, from one value to a large document.' })}</li>
          <li>{t({ bn: 'YAML দেখুন — লেখার সঙ্গে সঙ্গে আপডেট হয়। JSON-এ ভুল থাকলে তার বার্তা দেখানো হয়।', en: 'Check the YAML. It updates as you type. Errors in the JSON are shown with their line and column.' })}</li>
          <li>{t({ bn: 'কপি বা ডাউনলোড করুন — data.yaml হিসেবে সেভ করুন বা ফাইলে বসান।', en: 'Copy or download. Save it as data.yaml or paste it into your file.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'YAML এমন এক ডেটা ফরম্যাট যা ব্রেসের বদলে ইন্ডেন্টেশন ব্যবহার করে। JSON-এর মতোই ম্যাপ, তালিকা আর মান ধরে, আর মানুষ সহজে পড়তে ও সম্পাদনা করতে পারে বলে Docker Compose, Kubernetes আর GitHub Actions-এর মতো কনফিগ ফাইলে জনপ্রিয়।', en: 'YAML is a data format that uses indentation instead of braces. It holds the same maps, lists and values as JSON and is popular for configuration because people can read and edit it easily.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'হাতে কনফিগ লেখা সহজ হয় — আগে থেকে থাকা JSON থেকে কনফিগ ফাইলে বসানোর মতো YAML পাওয়া যায়। দেশের কোড NO বা ভার্সন 1.10 আর কখনো অন্য কিছু হিসেবে পড়া হয় না।', en: 'Write config by hand more easily. Start from JSON you already have and get YAML that is ready to drop into a config file. A country code NO or a version 1.10 is never read back as something else.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আবার ফিরিয়ে নেওয়া যায়?', en: 'Can I convert it back?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — YAML to JSON দিয়ে। এই টুল যে YAML লেখে, তা পড়ে একই JSON ফিরে আসে।', en: 'Yes, with YAML to JSON. The YAML this tool writes reads back to the same JSON.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বহু লাইনের স্ট্রিং কীভাবে লেখা হয়?', en: 'How are multi-line strings written?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: '| দিয়ে শুরু হওয়া লিটারেল ব্লক হিসেবে, যাতে প্রতিটি লাইন ভাঙা থাকে। শেষে লাইন ভাঙা না থাকলে |- ব্যবহৃত হয়, যাতে বাড়তি লাইন ভাঙা না যোগ হয়।', en: 'As a literal block starting with |, which keeps every line break. A string that ends without a line break uses |- so none is added.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'অ্যাঙ্কর বা মন্তব্য কি যোগ হয়?', en: 'Does it add anchors or comments?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। JSON-এ এগুলো নেই, তাই YAML-এ শুধু ডেটাই থাকে।', en: 'No. JSON has neither, so the YAML holds just the data.' })}</p>
        </details>
      </div>
    </section>
  );
}
