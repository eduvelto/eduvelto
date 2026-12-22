// Eduvelto — Strip HTML Tags tool UI (Text batch, 6 Dec 2026, PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: stripHtmlTags() in src/lib/tools/stripHtmlTags.ts (pure
// parser — scripts, styles and the head go with their contents;
// block elements become line breaks; entities such as &amp; are
// decoded; "3 < 4" stays as it is). Paste markup, get plain text —
// NOT Markdown; for Markdown use HTML to Markdown. 100% in-browser;
// the pasted markup is never sent anywhere, and scripts in it are
// removed, never executed.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { stripHtmlTags } from '../../lib/tools/stripHtmlTags';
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

const EXAMPLE_HTML =
  '<h1>শিরোনাম</h1><p>প্রথম অনুচ্ছেদ &amp; দ্বিতীয় লাইন।</p><ul><li>এক</li><li>দুই</li></ul><script>alert("x")</script>';

const EXAMPLE_HTML_EN =
  '<h1>Heading</h1><p>First paragraph &amp; second line.</p><ul><li>One</li><li>Two</li></ul><script>alert("x")</script>';

export function StripHtmlTagsTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [keepLineBreaks, setKeepLineBreaks] = useState(true);
  const [decodeEntities, setDecodeEntities] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function loadExample(): void {
    clearResults();
    setInput(lang === 'bn' ? EXAMPLE_HTML : EXAMPLE_HTML_EN);
  }

  function handleRun(): void {
    clearResults();
    if (input.trim().length === 0) {
      setError(t({ bn: 'আগে HTML বসান।', en: 'Paste some HTML first.' }));
      return;
    }
    setResult(stripHtmlTags(input, { keepLineBreaks, decodeEntities }));
    setDone(t({ bn: 'ট্যাগ সরানো হয়েছে — নিচে শুধু পড়ার মতো লেখাটুকু দেখুন।', en: 'Tags stripped — the plain text is below.' }));
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="HTML ট্যাগ সরান" titleEn="Strip HTML Tags" descBn="HTML থেকে সব ট্যাগ সরিয়ে শুধু পড়ার মতো লেখাটুকু রাখুন — অনুচ্ছেদ লাইন ভাঙা হিসেবে থাকে।" descEn="Remove every HTML tag and keep only the readable text, with paragraphs kept as line breaks and entities such as &amp; decoded." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="ট্যাগ সরান"
        runLabelEn="Strip tags"
        busyLabelBn="সরানো হচ্ছে…"
        busyLabelEn="Stripping…"
        noteBn="মার্কডাউন নয়, শুধু সাধারণ লেখা — মার্কডাউন চাইলে HTML to Markdown ব্যবহার করুন।"
        noteEn="Plain text, not Markdown — for Markdown use HTML to Markdown."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="strip-html-input">
              {t({ bn: 'HTML', en: 'HTML' })}
            </label>
            <textarea
              id="strip-html-input"
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical', fontFamily: 'monospace', fontSize: 13 }}
              value={input}
              placeholder={t({ bn: '<p>লেখা বসান…</p>', en: '<p>Paste text…</p>' })}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'ছোট অংশ বা পুরো পাতা — দুটোই চলবে। ভেতরের স্ক্রিপ্ট কখনো চালানো হয় না, সরিয়ে ফেলা হয়।',
                en: 'A fragment or a whole page — both work. Scripts inside are removed, never run.',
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
              <input type="checkbox" checked={keepLineBreaks} onChange={(e) => { setKeepLineBreaks(e.target.checked); clearResults(); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'লাইন ভাঙা রাখুন (অনুচ্ছেদ ও তালিকা আলাদা লাইনে)', en: 'Keep line breaks (paragraphs and lists on separate lines)' })}</span>
            </label>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={decodeEntities} onChange={(e) => { setDecodeEntities(e.target.checked); clearResults(); }} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'এনটিটি ডিকোড করুন (&amp; → &)', en: 'Decode entities (&amp; → &)' })}</span>
            </label>
            <p style={noteStyle}>
              {t({
                bn: 'ট্যাগ মানে কোণ বন্ধনীর ভেতরের অংশ — যেমন <p> বা <a href> — যা ব্রাউজারকে বলে লেখা কীভাবে দেখাবে। এনটিটি মানে &amp; বা &nbsp;-এর মতো কোড, যা অক্ষরের বদলে দাঁড়ায়।',
                en: 'Tags are the parts in angle brackets, such as <p> and <a href>, that tell a browser how to show text. Entities are codes such as &amp; and &nbsp; that stand for characters.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <textarea
              aria-label={t({ bn: 'সাধারণ লেখা', en: 'Plain text' })}
              readOnly
              value={result}
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical', background: '#ffffff' }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('plain-text.txt', new Blob([result], { type: 'text/plain;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'HTML বসান — ছোট অংশ বা পুরো পাতা।', en: 'Paste HTML — a fragment or a whole page.' })}</li>
          <li>{t({ bn: 'সেটিংস ঠিক করুন — লাইন ভাঙা রাখবেন কি না, আর এনটিটি ডিকোড করবেন কি না।', en: 'Choose the options — keep or drop line breaks, and decode entities or leave them as they are.' })}</li>
          <li>{t({ bn: 'সাধারণ লেখা কপি করুন — মার্কডাউন চাইলে HTML to Markdown ব্যবহার করুন।', en: 'Copy the plain text — for Markdown instead of plain text, use HTML to Markdown.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'HTML ইমেইল, CMS এক্সপোর্ট বা সংরক্ষিত পাতা থেকে মার্কআপ ছাড়া শুধু লেখাটুকু নিতে এই টুল। অনুচ্ছেদ, শিরোনাম ও তালিকার আইটেম লাইন ভাঙা হয়ে থাকে, তাই অনুচ্ছেদগুলো একসঙ্গে জড়িয়ে যায় না; &amp;-এর মতো এনটিটি আবার অক্ষরে ফিরে আসে; আর স্ক্রিপ্ট, স্টাইল ও পাতার head তাদের ভেতরের লেখাসহ পুরোপুরি সরিয়ে ফেলা হয়, কারণ সেগুলো পড়ার মতো লেখা নয়।', en: 'Strip HTML Tags removes every tag from HTML and leaves the readable text. Paragraphs, headings and list items become line breaks, entities such as &amp; turn back into characters, and scripts and styles are removed entirely along with their contents.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'লিংকের কী হয়?', en: 'What happens to links?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'লিংকের লেখাটুকু থাকে, ঠিকানাটি বাদ যায়। ঠিকানা রাখতে চাইলে মার্কডাউনে রূপান্তর করুন।', en: 'The link text is kept and the address is dropped. To keep the addresses, convert to Markdown instead.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'script ও style ট্যাগের ভেতরের লেখা কি থাকে?', en: 'Is the content of script and style tags kept?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — স্ক্রিপ্ট, স্টাইল ও পাতার head তাদের ভেতরের লেখাসহ সরিয়ে ফেলা হয়, কারণ সেগুলো পড়ার মতো লেখা নয়।', en: 'No. Scripts, styles and the page head are removed with their contents, since they are not readable text.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সাধারণ লেখার "ছোট" চিহ্ন (<) কি সরিয়ে ফেলা হয়?', en: 'Will a less-than sign in normal text be removed?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — ট্যাগের আকারের জিনিসই শুধু সরানো হয়, অর্থাৎ < এর পরে অক্ষর বা স্ল্যাশ। "3 < 4" আগের মতোই থাকে।', en: 'No. Only something shaped like a tag, a < followed by a letter or a slash, is removed. "3 < 4" stays as it is.' })}</p>
        </details>
      </div>
    </section>
  );
}
