// Eduvelto — JSON to XML tool UI (Data batch, 6 Dec 2026, PrintxPDF
// replication). Renders inside ToolsDetailPage's PageShell (no own
// h1 / Breadcrumb). Engine: convertJsonToXml() in
// src/lib/tools/jsonToXml.ts. JSON becomes indented, well-formed
// XML: object keys become elements, arrays become repeated elements,
// keys under "@attr" become attributes and "#text" becomes the
// element text.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { convertJsonToXml } from '../../lib/tools/jsonToXml';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { TextFileButton, localizeDataError } from './dataToolHelpers';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 180, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 44, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const preStyle: CSSProperties = { background: '#ffffff', border: '1px solid var(--line)', borderRadius: 8, padding: '12px', fontSize: 13, fontFamily: 'monospace', lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 420, overflowY: 'auto', margin: '8px 0 0' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };

const EXAMPLE_JSON = '{\n  "book": {\n    "@attr": { "id": "7" },\n    "title": "A & B",\n    "author": ["Ana", "Ben"],\n    "#text": ""\n  }\n}';

export function JsonToXmlTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [rootName, setRootName] = useState('root');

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
      const xml = convertJsonToXml(text, { rootName });
      setResult(xml);
      setDone(t({ bn: 'XML তৈরি হয়েছে — নিচে দেখুন।', en: 'The XML is ready — see below.' }));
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
      <ToolHero titleBn="JSON থেকে XML" titleEn="JSON to XML" descBn="JSON থেকে সাজানো XML বানান — @attr-এর নিচের কি অ্যাট্রিবিউট হয়, #text ভেতরের লেখা হয়, অ্যারে একই এলিমেন্ট বারবার হয়।" descEn="Convert JSON to indented XML. Keys under &quot;@attr&quot; become attributes and &quot;#text&quot; becomes element text." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="XML-এ বদলান"
        runLabelEn="Convert to XML"
        busyLabelBn="বদলানো হচ্ছে…"
        busyLabelEn="Converting…"
        noteBn="বিশেষ অক্ষর এস্কেপ করা হয়, ভুল নাম নিরাপদ করা হয় — ফল সবসময় ঠিকঠাক XML।"
        noteEn="Special characters are escaped and invalid names are made safe, so the output is always well-formed."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="json-input">
              {t({ bn: 'JSON লেখা', en: 'JSON text' })}
            </label>
            <textarea
              id="json-input"
              style={textareaStyle}
              value={input}
              placeholder={'{\n  "book": { "title": "A & B" }\n}'}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
              <TextFileButton id="json-xml-file" accept=".json,.txt,application/json" onText={(text) => { setInput(text); clearResults(); }} onError={setError} />
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'বদলানোর নিয়ম', en: 'Conversion options' })}</legend>
            <label style={optionLabelStyle} htmlFor="xml-root">{t({ bn: 'রুট এলিমেন্টের নাম', en: 'Root element name' })}</label>
            <input id="xml-root" style={inputStyle} value={rootName} placeholder="root" onChange={(e) => { setRootName(e.target.value); clearResults(); }} />
            <p style={noteStyle}>{t({ bn: 'XML-এ একটি রুট এলিমেন্ট লাগে। একটি কি-ওয়ালা JSON অবজেক্ট সেই কিটাই রুট হিসেবে ব্যবহার করে; তা না হলে এখানে দেওয়া নাম সবকিছুকে মুড়ে দেয়।', en: 'XML needs one root element. A JSON object with a single key uses that key; otherwise the root name you set wraps everything.' })}</p>
            <p style={noteStyle}>{t({ bn: '{"@attr": {"id": "7"}} লিখলে id="7" অ্যাট্রিবিউট হয়; "#text" লিখলে তা অ্যাট্রিবিউট বা চাইল্ডসহ এলিমেন্টের ভেতরের লেখা হয়।', en: 'An "@attr" object, such as {"@attr": {"id": "7"}}, becomes id="7" on the element. A "#text" value becomes the text inside an element that also has attributes or children.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={preStyle}>{result}</pre>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} labelBn="XML কপি করুন" labelEn="Copy XML" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('data.xml', new Blob([result], { type: 'text/xml;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'JSON বসান — উদাহরণে অ্যাট্রিবিউট, পুনরাবৃত্ত এলিমেন্ট আর লেখা একসাথে আছে।', en: 'Paste JSON into JSON to XML. The example shows attributes, repeated elements and text together.' })}</li>
          <li>{t({ bn: 'দরকার হলে রুটের নাম বদলান — XML-এ একটি রুট এলিমেন্ট লাগে।', en: 'Set the root name if needed. XML needs one root element.' })}</li>
          <li>{t({ bn: 'XML কপি বা ডাউনলোড করুন — data.xml হিসেবে সেভ করুন।', en: 'Copy or download the XML. Save it as data.xml.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'প্রতিটি কি একটি এলিমেন্ট হয়, যার ভেতরে তার মান থাকে। "author": ["A", "B"]-এর মতো অ্যারে পাশাপাশি দুটি author এলিমেন্ট হয় — XML সাধারণত এভাবেই তালিকা লেখে।', en: 'Each key becomes an element holding its value. An array such as "author": ["A", "B"] becomes two author elements side by side, which is how XML usually lists things.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'অনেক ব্যাংকিং, প্রকাশনা আর সরকারি সেবা এখনো শুধু XML নেয়। এটি XML to JSON-এর মতোই "@attr" আর "#text" নিয়ম ব্যবহার করে, তাই ডেটা এদিক-ওদিক ফেরত নেওয়া যায়।', en: 'Many banking, publishing and government services still accept only XML. It uses the same "@attr" and "#text" convention as XML to JSON, so data can go back and forth.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বৈধ XML নাম নয় এমন কি কী হয়?', en: 'What happens to keys that are not valid XML names?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'XML-এ চলে না এমন অক্ষর আন্ডারস্কোর হয়ে যায়, আর সংখ্যা দিয়ে শুরু হওয়া নামের সামনে আন্ডারস্কোর বসে — তাই ফল সবসময় ঠিকঠাক XML হয়।', en: 'Characters XML does not allow become underscores, and a name starting with a digit gets an underscore in front, so the output is always well-formed.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'null আর খালি মান কীভাবে লেখা হয়?', en: 'How are null and empty values written?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'খালি এলিমেন্ট হিসেবে, যেমন &lt;middleName/&gt;।', en: 'As an empty element such as <middleName/>.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বিশেষ অক্ষর কি এস্কেপ করা হয়?', en: 'Are special characters escaped?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ। &, &lt;, &gt; আর কোটেশন এনটিটি হিসেবে লেখা হয়, তাই "A & B"-এর মতো লেখা নিরাপদ থাকে।', en: 'Yes. &, <, > and quotes are written as entities, so text such as "A & B" is safe.' })}</p>
        </details>
      </div>
    </section>
  );
}
