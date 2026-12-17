// Eduvelto — YAML to JSON tool UI (Data batch, 6 Dec 2026, PrintxPDF
// replication). Renders inside ToolsDetailPage's PageShell (no own
// h1 / Breadcrumb). Engine: convertYamlToJson() in
// src/lib/tools/yamlToJson.ts. YAML config files become JSON: maps,
// lists, nesting, comments, quoted strings, block text and inline
// [lists] and {maps}. Problems are reported by line. The JSON updates
// as you type.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { convertYamlToJson, type YamlToJsonIndent } from '../../lib/tools/yamlToJson';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { TextFileButton, localizeDataError } from './dataToolHelpers';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 180, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { background: '#ffffff', border: '1px solid var(--line)', borderRadius: 8, padding: '12px', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 420, overflowY: 'auto', margin: '8px 0 0' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_YAML = '# App config\nname: eduvelto\nversion: 1.10\nenabled: true\ntags:\n  - web\n  - tools\nnotes: |\n  first line\n  second line';

export function YamlToJsonTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [indent, setIndent] = useState<YamlToJsonIndent>(2);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function convert(text: string, useIndent: YamlToJsonIndent = indent): void {
    clearResults();
    if (text.trim().length === 0) {
      setError(t({ bn: 'আগে কিছু YAML বসান।', en: 'Paste some YAML first.' }));
      return;
    }
    try {
      const json = convertYamlToJson(text, useIndent);
      setResult(json);
      setDone(t({ bn: 'JSON তৈরি হয়েছে — নিচে দেখুন।', en: 'The JSON is ready — see below.' }));
    } catch (err) {
      setError(err instanceof Error ? localizeDataError(err.message, lang) : t({ bn: 'YAML ঠিক নয়।', en: 'The YAML is invalid.' }));
    }
  }

  function handleRun(): void {
    convert(input);
  }

  function loadExample(): void {
    setInput(EXAMPLE_YAML);
    convert(EXAMPLE_YAML);
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="YAML থেকে JSON" titleEn="YAML to JSON" descBn="YAML কনফিগ JSON-এ বদলান — ম্যাপ, তালিকা, নেস্টিং, মন্তব্য, কোটেশন, ব্লক লেখা আর ইনলাইন [তালিকা] ও {ম্যাপ}। সমস্যা হলে লাইন নম্বরসহ জানানো হয়।" descEn="Convert YAML to JSON: maps, lists, nesting, comments, quoted strings, block text and inline [lists] and {maps}. Problems are reported by line." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="JSON-এ বদলান"
        runLabelEn="Convert to JSON"
        busyLabelBn="বদলানো হচ্ছে…"
        busyLabelEn="Converting…"
        noteBn="JSON লেখার সঙ্গে সঙ্গে আপডেট হয়।"
        noteEn="The JSON updates as you type."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="yaml-input">
              {t({ bn: 'YAML লেখা', en: 'YAML text' })}
            </label>
            <textarea
              id="yaml-input"
              style={textareaStyle}
              value={input}
              placeholder={'name: eduvelto\nversion: 1.10'}
              onChange={(e) => { setInput(e.target.value); convert(e.target.value); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
              <TextFileButton id="yaml-json-file" accept=".yaml,.yml,.txt" onText={(text) => { setInput(text); convert(text); }} onError={setError} />
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'বদলানোর নিয়ম', en: 'Conversion options' })}</legend>
            <label style={optionLabelStyle} htmlFor="yaml-indent">{t({ bn: 'JSON সাজানো', en: 'JSON indent' })}</label>
            <select id="yaml-indent" value={String(indent)} onChange={(e) => { const next = Number(e.target.value) as YamlToJsonIndent; setIndent(next); if (input.trim() !== '') convert(input, next); }} style={{ width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 }}>
              <option value="2">{t({ bn: '২ স্পেস', en: '2 spaces' })}</option>
              <option value="4">{t({ bn: '৪ স্পেস', en: '4 spaces' })}</option>
              <option value="0">{t({ bn: 'এক লাইনে (মিনিফাই)', en: 'Minified' })}</option>
            </select>
            <p style={noteStyle}>{t({ bn: 'যেসব YAML পড়া হয়: key: value ম্যাপ, - তালিকা, ইন্ডেন্টেশন, মন্তব্য, এক ও দুই কোটেশন, | আর > ব্লক, আর ইনলাইন [তালিকা] ও {ম্যাপ}। মানগুলো YAML 1.2-এর নিয়ম মেনে পড়া হয়।', en: 'The common subset is read: key: value maps, - lists, indentation, comments, single and double quotes, block scalars and flow collections. Values follow the YAML 1.2 core rules.' })}</p>
            <p style={noteStyle}>{t({ bn: 'যা চলে না: অ্যাঙ্কর (&), এলিয়াস (*), মার্জ কি (<<), ট্যাগ (!!) আর এক ফাইলে একাধিক ডকুমেন্ট। এগুলো ভুল JSON বানানোর বদলে লাইন নম্বরসহ থেমে যায়।', en: 'Not supported: anchors (&), aliases (*), merge keys (<<), tags (!!) and files holding several documents. These stop with a clear message naming the line, rather than producing wrong JSON.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{result}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} labelBn="JSON কপি করুন" labelEn="Copy JSON" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('data.json', new Blob([result], { type: 'application/json;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'YAML বসান — মন্তব্য, তালিকা আর ব্লক লেখাসহ উদাহরণ দিয়ে দেখে নিন।', en: 'Paste YAML into YAML to JSON. Try the example to see comments, lists and a block of text converted.' })}</li>
          <li>{t({ bn: 'JSON পড়ুন — লেখার সঙ্গে সঙ্গে আপডেট হয়। ২ স্পেস, ৪ স্পেস বা মিনিফাই বেছে নিন।', en: 'Read the JSON. It updates as you type. Choose 2 spaces, 4 spaces or minified.' })}</li>
          <li>{t({ bn: 'কপি বা ডাউনলোড করুন — data.json হিসেবে সেভ করুন বা যেখানে দরকার বসান।', en: 'Copy or download. Save it as data.json or paste it where you need it.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'কনফিগ আসলে কী বলছে, তা যাচাই করুন — YAML পড়ার পর কোন মান স্ট্রিং, কোনটা সংখ্যা, কোনটা সত্য-মিথ্যা, তা স্পষ্ট দেখা যায়। ট্যাব দিয়ে ইন্ডেন্ট করা, দুবার আসা কি, বা বন্ধ না হওয়া কোটেশনের মতো ভুল লাইন নম্বরসহ জানানো হয়।', en: 'Check what a config really says. See exactly which values are strings, numbers or booleans after YAML has read them. Tabs in indentation, duplicate keys and unclosed quotes are reported with the line to fix.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'yes কি true হয়ে যায়?', en: 'Is yes converted to true?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। YAML 1.2-এর নিয়মে, যা আধুনিক টুলগুলো মানে, শুধু true আর false (যেকোনো সাধারণ বড়-ছোট হাতের লেখায়) বুলিয়ান। yes আর no স্ট্রিংই থাকে।', en: 'No. Under YAML 1.2, which modern tools follow, only true and false (in any common capitalisation) are booleans. yes and no stay strings.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আমার ফাইল কেন বাতিল হয়?', en: 'Why is my file rejected?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'সাধারণত ইন্ডেন্টেশনে ট্যাব ব্যবহার, দুবার আসা কি, বা অ্যাঙ্কর/এলিয়াসের কারণে। বার্তায় ঠিক করার লাইনটি দেওয়া থাকে।', en: 'Usually because of tabs used for indentation, a key that appears twice, or an anchor or alias. The message gives the line.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '--- দিয়ে আলাদা একাধিক ডকুমেন্ট কি চলে?', en: 'Does it support multiple documents separated by ---?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'একবারে একটি ডকুমেন্ট। শুরুর --- ঠিক আছে; দ্বিতীয়টি জানিয়ে দেওয়া হয়, যাতে প্রতিটি অংশ আলাদা করে বদলানো যায়।', en: 'One document per conversion. A leading --- is fine; a second one is reported so you can convert each part separately.' })}</p>
        </details>
      </div>
    </section>
  );
}
