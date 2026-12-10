// Eduvelto — Unicode Character Inspector tool UI (Developer batch,
// 6 Dec 2026, PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: inspectUnicode() in src/lib/tools/unicodeInspector.ts (one
// row per code point: code point, kind, UTF-8 bytes, UTF-16 code units,
// HTML code). Invisible characters are named instead of looking like
// nothing. The table shows the first 2,000 characters. 100% in-browser;
// the pasted text is never sent anywhere.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { inspectUnicode, unicodeToCsv, UNICODE_INSPECT_LIMIT, type InspectUnicodeResult } from '../../lib/tools/unicodeInspector';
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

const tableWrapStyle: CSSProperties = {
  marginTop: 12,
  maxHeight: 480,
  overflow: 'auto',
  border: '1px solid var(--line)',
  borderRadius: 12,
  background: '#ffffff',
};

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 14,
};

const thStyle: CSSProperties = {
  position: 'sticky',
  top: 0,
  background: 'var(--tool-primary, #0a3d2c)',
  color: '#ffffff',
  textAlign: 'left',
  padding: '9px 12px',
  fontWeight: 700,
  whiteSpace: 'nowrap',
};

const tdStyle: CSSProperties = {
  padding: '8px 12px',
  borderTop: '1px solid var(--line)',
  verticalAlign: 'top',
  lineHeight: 1.6,
  whiteSpace: 'nowrap',
};

const KIND_LABEL: Record<string, { bn: string; en: string }> = {
  Lu: { bn: 'বড় হাতের অক্ষর', en: 'Uppercase letter' },
  Ll: { bn: 'ছোট হাতের অক্ষর', en: 'Lowercase letter' },
  Lt: { bn: 'শিরোনাম অক্ষর', en: 'Titlecase letter' },
  Lm: { bn: 'পরিবর্তনকারী অক্ষর', en: 'Modifier letter' },
  Lo: { bn: 'অন্য অক্ষর', en: 'Other letter' },
  Mn: { bn: 'চিহ্ন (সংযুক্ত)', en: 'Nonspacing mark' },
  Mc: { bn: 'চিহ্ন (ফাঁকাসহ)', en: 'Spacing mark' },
  Me: { bn: 'চিহ্ন (ঘিরে)', en: 'Enclosing mark' },
  Nd: { bn: 'দশমিক সংখ্যা', en: 'Decimal number' },
  Nl: { bn: 'অক্ষর-সংখ্যা', en: 'Letter number' },
  No: { bn: 'অন্য সংখ্যা', en: 'Other number' },
  Pc: { bn: 'যতিচিহ্ন (সংযোগ)', en: 'Connector punctuation' },
  Pd: { bn: 'যতিচিহ্ন (ড্যাশ)', en: 'Dash punctuation' },
  Ps: { bn: 'যতিচিহ্ন (খোলে)', en: 'Open punctuation' },
  Pe: { bn: 'যতিচিহ্ন (বন্ধ করে)', en: 'Close punctuation' },
  Pi: { bn: 'যতিচিহ্ন (শুরুর উদ্ধৃতি)', en: 'Initial punctuation' },
  Pf: { bn: 'যতিচিহ্ন (শেষের উদ্ধৃতি)', en: 'Final punctuation' },
  Po: { bn: 'অন্য যতিচিহ্ন', en: 'Other punctuation' },
  Sm: { bn: 'গাণিতিক চিহ্ন', en: 'Math symbol' },
  Sc: { bn: 'মুদ্রা চিহ্ন', en: 'Currency symbol' },
  Sk: { bn: 'পরিবর্তনকারী চিহ্ন', en: 'Modifier symbol' },
  So: { bn: 'অন্য চিহ্ন', en: 'Other symbol' },
  Zs: { bn: 'ফাঁকা জায়গা', en: 'Space separator' },
  Zl: { bn: 'লাইন বিভাজক', en: 'Line separator' },
  Zp: { bn: 'অনুচ্ছেদ বিভাজক', en: 'Paragraph separator' },
  Cc: { bn: 'নিয়ন্ত্রণ অক্ষর', en: 'Control character' },
  Cf: { bn: 'বিন্যাস অক্ষর', en: 'Format character' },
  Cs: { bn: 'সারোগেট', en: 'Surrogate' },
  Co: { bn: 'ব্যক্তিগত ব্যবহার', en: 'Private use' },
  Cn: { bn: 'নির্ধারিত নয়', en: 'Not assigned' },
};

// "A" + zero-width space + "é" + space + thumbs-up with skin tone.
const EXAMPLE_TEXT = 'A\u200Bé 👍🏽';

export function UnicodeInspectorTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<InspectUnicodeResult | null>(null);
  const [onlyInvisible, setOnlyInvisible] = useState(false);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function loadExample(): void {
    clearResults();
    setInput(EXAMPLE_TEXT);
    setResult(inspectUnicode(EXAMPLE_TEXT));
    setDone(t({ bn: 'উদাহরণের লেখা পরীক্ষা করা হয়েছে — লুকানো অক্ষরটিও ধরা পড়েছে।', en: 'The example text was inspected — the hidden character was caught too.' }));
  }

  function handleRun(): void {
    clearResults();
    if (input.length === 0) {
      setError(t({ bn: 'আগে লেখা বসান।', en: 'Paste some text first.' }));
      return;
    }
    setResult(inspectUnicode(input));
    setDone(t({ bn: 'প্রতিটি অক্ষর পরীক্ষা করা হয়েছে — নিচে টেবিল দেখুন।', en: 'Every character was inspected — see the table below.' }));
  }

  const rows = result ? (onlyInvisible ? result.chars.filter((c) => c.isInvisible) : result.chars) : [];
  const csv = result ? unicodeToCsv(rows) : '';

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="Unicode অক্ষর পরীক্ষক" titleEn="Unicode Character Inspector" descBn="লেখার প্রতিটি অক্ষরের Unicode কোড পয়েন্ট, ধরন, UTF-8 বাইট আর HTML কোড দেখুন। লুকানো আর দেখতে একরকম অক্ষর ধরা পড়ে।" descEn="See each character in your text with its Unicode code point, kind, UTF-8 bytes and HTML code. Finds hidden and look-alike characters." />
      <PdfBatchLayout
        hasFile={input.length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.length === 0}
        runLabelBn="পরীক্ষা করুন"
        runLabelEn="Inspect"
        busyLabelBn="পরীক্ষা হচ্ছে…"
        busyLabelEn="Inspecting…"
        noteBn={`টেবিলে প্রথম ${UNICODE_INSPECT_LIMIT}টি অক্ষর দেখানো হয়।`}
        noteEn={`The table shows the first ${UNICODE_INSPECT_LIMIT} characters.`}
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="unicode-input">
              {t({ bn: 'লেখা', en: 'Text' })}
            </label>
            <textarea
              id="unicode-input"
              style={{ ...inputStyle, minHeight: 140, resize: 'vertical' }}
              value={input}
              placeholder={t({ bn: 'লেখা বসান…', en: 'Paste text…' })}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'একটি শব্দ, কাজ না-করা পাসওয়ার্ড, বা ফাইলের একটি লাইন — যা-ই হোক।',
                en: 'A word, a password that will not work, or a line from a file.',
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
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'দেখানোর নিয়ম', en: 'Display options' })}</legend>
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={onlyInvisible} onChange={() => setOnlyInvisible(!onlyInvisible)} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'শুধু লুকানো অক্ষর দেখান', en: 'Show only hidden characters' })}</span>
            </label>
            <p style={noteStyle}>
              {t({
                bn: 'জিরো-উইডথ স্পেস, নন-ব্রেকিং স্পেস, বাইট অর্ডার মার্ক আর দিক-নির্দেশক চিহ্নের নাম দেখানো হয় — দেখতে কিছু না মনে হলেও।',
                en: 'Zero-width spaces, non-breaking spaces, byte order marks and direction marks are named instead of looking like nothing.',
              })}
            </p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>
              {t({
                bn: `${result.total}টি কোড পয়েন্ট, ${result.totalUtf8Bytes}টি UTF-8 বাইট, JavaScript-এ দৈর্ঘ্য ${result.jsLength}।`,
                en: `${result.total} code points, ${result.totalUtf8Bytes} UTF-8 bytes, JavaScript length ${result.jsLength}.`,
              })}
              {result.truncated ? t({ bn: ` টেবিলে প্রথম ${UNICODE_INSPECT_LIMIT}টি দেখানো হয়েছে।`, en: ` The table shows the first ${UNICODE_INSPECT_LIMIT}.` }) : ''}
            </p>
            <div style={tableWrapStyle}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>#</th>
                    <th style={thStyle}>{t({ bn: 'অক্ষর', en: 'Character' })}</th>
                    <th style={thStyle}>{t({ bn: 'কোড পয়েন্ট', en: 'Code point' })}</th>
                    <th style={thStyle}>{t({ bn: 'ধরন', en: 'Kind' })}</th>
                    <th style={thStyle}>UTF-8</th>
                    <th style={thStyle}>UTF-16</th>
                    <th style={thStyle}>HTML</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.index}>
                      <td style={tdStyle}>{c.index + 1}</td>
                      <td style={{ ...tdStyle, fontSize: 18, textAlign: 'center' }}>{c.isInvisible ? '·' : c.char}</td>
                      <td style={{ ...tdStyle, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)' }}>{c.codePointHex}</td>
                      <td style={tdStyle}>
                        {t(KIND_LABEL[c.kind] ?? { bn: c.kind, en: c.kind })}
                        {c.name ? ` — ${c.name}` : ''}
                      </td>
                      <td style={tdStyle}>{c.utf8Hex}</td>
                      <td style={tdStyle}>{c.utf16Units.map((u) => `U+${u.toString(16).toUpperCase().padStart(4, '0')}`).join(' ')}</td>
                      <td style={tdStyle}>{c.htmlEntity}</td>
                    </tr>
                  ))}
                  {rows.length === 0 ? (
                    <tr>
                      <td style={tdStyle} colSpan={7}>
                        {t({ bn: 'কোনো লুকানো অক্ষর পাওয়া যায়নি।', en: 'No hidden characters were found.' })}
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={csv} labelBn="CSV কপি করুন" labelEn="Copy CSV" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('unicode-characters.csv', new Blob([csv], { type: 'text/csv;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লেখা বসান — একটি শব্দ, কাজ না-করা পাসওয়ার্ড, বা ফাইলের একটি লাইন।', en: 'Paste text into Unicode Character Inspector. A word, a password that will not work, or a line from a file.' })}</li>
          <li>{t({ bn: 'টেবিল পড়ুন — প্রতি কোড পয়েন্টে একটি সারি, ক্রমানুসারে।', en: 'Read the table. One row per code point, in order.' })}</li>
          <li>{t({ bn: 'দরকার হলে এক্সপোর্ট করুন — টেবিলটি CSV হিসেবে কপি বা ডাউনলোড করুন।', en: 'Export if needed. Copy or download the table as CSV.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'Unicode কোড পয়েন্ট হলো প্রতিটি অক্ষরকে দেওয়া সংখ্যা — U+ আর হেক্স অঙ্কে লেখা হয়: U+0041 হলো A, U+1F44D হলো থাম্বস-আপ। UTF-8-এ একটি কোড পয়েন্ট এক থেকে চার বাইট নেয়; JavaScript-এর UTF-16-এ এক বা দুই কোড ইউনিট নেয়।', en: 'A Unicode code point is the number Unicode gives each character, written U+ and hex digits: U+0041 is A and U+1F44D is a thumbs-up. Stored as UTF-8, a code point takes one to four bytes; in UTF-16, used by JavaScript, it takes one or two code units.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'লুকানো অক্ষর খুঁজে পাওয়া যায় — জিরো-উইডথ স্পেস, নন-ব্রেকিং স্পেস, বাইট অর্ডার মার্ক আর দিক-নির্দেশক চিহ্নের নাম দেখানো হয়, দেখতে কিছু না মনে হলেও। আর বোঝা যায় কেন একটি ইমোজি JavaScript-এ দুটি অক্ষর গোনায়, বা ত্বকের রঙসহ ইমোজি আসলে দুটি কোড পয়েন্ট।', en: 'It reveals invisible characters and look-alikes that cause hard-to-find bugs — zero-width spaces, non-breaking spaces, byte order marks and direction marks are named instead of looking like nothing. And it explains why an emoji counts as two characters in JavaScript, or why a skin-tone emoji is really two code points.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এটি কি অফিসিয়াল Unicode নাম দেখায়?', en: 'Does it show official Unicode names?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'সাধারণ লুকানো ও ফাঁকা অক্ষরের নাম দেখায়; বাকি প্রতিটি অক্ষরের ধরন দেয় — যেমন বড় হাতের অক্ষর বা মুদ্রা চিহ্ন — পুরো অফিসিয়াল নাম নয়।', en: 'It names common invisible and space characters, and gives every other character its kind, such as uppercase letter or currency symbol, rather than the full official name.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'একটি ইমোজি কয়েকটি সারি নেয় কেন?', en: 'Why does one emoji take several rows?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'অনেক ইমোজি কয়েকটি কোড পয়েন্ট জোড়া দিয়ে তৈরি — যেমন মূল ইমোজি আর ত্বকের রঙের পরিবর্তনকারী।', en: 'Many emoji are built from several code points joined together, such as a base emoji plus a skin-tone modifier.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'দৈর্ঘ্যের সীমা আছে কি?', en: 'Is there a length limit?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: `হ্যাঁ — টেবিলে প্রথম ${UNICODE_INSPECT_LIMIT}টি অক্ষর দেখানো হয়।`, en: `The table shows the first ${UNICODE_INSPECT_LIMIT} characters.` })}</p>
        </details>
      </div>
    </section>
  );
}
