// Eduvelto — XML to JSON tool UI (Data batch, 6 Dec 2026, PrintxPDF
// replication). Renders inside ToolsDetailPage's PageShell (no own
// h1 / Breadcrumb). Engine: convertXmlToJson() in
// src/lib/tools/xmlToJson.ts. XML becomes JSON: attributes go under
// "@attr", text under "#text", repeated elements become arrays.
// Badly formed XML is rejected with the parser's message. The JSON
// updates as you type.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { convertXmlToJson } from '../../lib/tools/xmlToJson';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { TextFileButton, localizeDataError } from './dataToolHelpers';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 180, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { background: '#ffffff', border: '1px solid var(--line)', borderRadius: 8, padding: '12px', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 420, overflowY: 'auto', margin: '8px 0 0' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_XML = '<catalog>\n  <book id="7" lang="en">\n    <title>Learning XML</title>\n    <author>Ana</author>\n    <author>Ben</author>\n  </book>\n</catalog>';

export function XmlToJsonTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [collapseWhitespace, setCollapseWhitespace] = useState(true);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function convert(text: string, collapse: boolean = collapseWhitespace): void {
    clearResults();
    if (text.trim().length === 0) {
      setError(t({ bn: 'আগে কিছু XML বসান।', en: 'Paste some XML first.' }));
      return;
    }
    try {
      const json = convertXmlToJson(text, { collapseWhitespace: collapse });
      setResult(json);
      setDone(t({ bn: 'JSON তৈরি হয়েছে — নিচে দেখুন।', en: 'The JSON is ready — see below.' }));
    } catch (err) {
      setError(err instanceof Error ? localizeDataError(err.message, lang) : t({ bn: 'XML ঠিক নয়।', en: 'The XML is invalid.' }));
    }
  }

  function handleRun(): void {
    convert(input);
  }

  function loadExample(): void {
    setInput(EXAMPLE_XML);
    convert(EXAMPLE_XML);
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="XML থেকে JSON" titleEn="XML to JSON" descBn="XML থেকে JSON বানান — অ্যাট্রিবিউট @attr-এ যায়, লেখা #text-এ যায়, আর পুনরাবৃত্ত এলিমেন্ট অ্যারে হয়।" descEn="Convert XML to JSON. Attributes go under &quot;@attr&quot;, text under &quot;#text&quot;, and repeated elements become arrays." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="JSON-এ বদলান"
        runLabelEn="Convert to JSON"
        busyLabelBn="বদলানো হচ্ছে…"
        busyLabelEn="Converting…"
        noteBn="JSON লেখার সঙ্গে সঙ্গে আপডেট হয়। ভাঙা XML আন্দাজে নয়, পার্সারের বার্তাসহ বাতিল হয়।"
        noteEn="It updates as you type. Badly formed XML is rejected with the parser's message instead of being guessed at."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="xml-input">
              {t({ bn: 'XML লেখা', en: 'XML text' })}
            </label>
            <textarea
              id="xml-input"
              style={textareaStyle}
              value={input}
              placeholder={'<catalog>\n  <book id="7">\n    <title>Learning XML</title>\n  </book>\n</catalog>'}
              onChange={(e) => { setInput(e.target.value); convert(e.target.value); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
              <TextFileButton id="xml-json-file" accept=".xml,.txt,text/xml" onText={(text) => { setInput(text); convert(text); }} onError={setError} />
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'বদলানোর নিয়ম', en: 'Conversion options' })}</legend>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={collapseWhitespace} onChange={() => { const next = !collapseWhitespace; setCollapseWhitespace(next); if (input.trim() !== '') convert(input, next); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'লেখার ভেতরের বাড়তি ফাঁকা জায়গা গুটিয়ে নিন (ডিফল্ট)', en: 'Collapse runs of spaces and line breaks in text (default)' })}</span>
            </label>
            <p style={noteStyle}>{t({ bn: 'শুধু লেখা থাকা এলিমেন্ট সাধারণ স্ট্রিং হয়; কয়েকবার আসা এলিমেন্ট মানের অ্যারে হয়। অ্যাট্রিবিউট বা চাইল্ডের পাশাপাশি লেখা থাকলে তা #text-এ যায়।', en: 'Each child element becomes a key. An element with only text becomes a plain string, and one that appears several times becomes an array of values. When an element has attributes or children as well as text, the text goes under "#text".' })}</p>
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
          <li>{t({ bn: 'XML বসান — উদাহরণে অ্যাট্রিবিউট আর পুনরাবৃত্ত এলিমেন্টসহ ছোট একটি বইয়ের তালিকা আছে।', en: 'Paste XML into XML to JSON. The example is a small book catalogue with attributes and repeated elements.' })}</li>
          <li>{t({ bn: 'ফাঁকা জায়গা ঠিক করুন — ডিফল্টে লেখার ভেতরের ফাঁকা জায়গা আর লাইন ভাঙা একক ফাঁকায় গুটিয়ে নেওয়া হয়।', en: 'Choose whitespace handling. By default runs of spaces and line breaks in text are collapsed to single spaces.' })}</li>
          <li>{t({ bn: 'JSON কপি বা ডাউনলোড করুন — লেখার সঙ্গে সঙ্গে আপডেট হয়।', en: 'Copy or download the JSON. It updates as you type.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'RSS ফিড, SOAP উত্তর বা এক্সপোর্ট করা XML আধুনিক কোডে ব্যবহার করুন — JavaScript আর বেশিরভাগ API সহজে JSON-ই নেয়। বন্ধ না হওয়া ট্যাগের মতো ভুল জানিয়ে দেওয়া হয়, তাই ভাঙা ইনপুট থেকে তৈরি JSON কখনো পাওয়া যায় না।', en: 'Use XML feeds in modern code. Turn RSS feeds, SOAP responses or exported XML into JSON that JavaScript and most APIs handle easily. Unclosed tags and other mistakes are reported, so you never get JSON built from broken input.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'মান কি সংখ্যায় বদলানো হয়?', en: 'Are values converted to numbers?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। XML-এর লেখার কোনো টাইপ নেই, তাই প্রতিটি মান স্ট্রিংই থাকে। এতে কোড আর শুরুর শূন্যগুলো ঠিক থাকে।', en: 'No. XML text has no types, so every value stays a string. This keeps codes and leading zeros intact.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'মন্তব্য আর CDATA কী হয়?', en: 'What about comments and CDATA?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'মন্তব্য আর প্রসেসিং নির্দেশনা বাদ দেওয়া হয়। CDATA অংশ সাধারণ লেখা হিসেবে পড়া হয়।', en: 'Comments and processing instructions are dropped. CDATA sections are read as normal text.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'নেমস্পেস কী হয়?', en: 'What happens to namespaces?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'dc:title-এর মতো প্রিফিক্সসহ নাম যেমন লেখা, তেমনই থাকে, আর xmlns ঘোষণা অন্য অ্যাট্রিবিউটের সঙ্গেই আসে।', en: 'Prefixed names such as dc:title are kept as written, and xmlns declarations appear with the other attributes.' })}</p>
        </details>
      </div>
    </section>
  );
}
