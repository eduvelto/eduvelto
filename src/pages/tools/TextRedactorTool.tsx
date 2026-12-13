// Eduvelto — Text Redactor tool UI (Privacy batch, 6 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: redactText() in src/lib/tools/textRedactor.ts. Hides email
// addresses, phone numbers, card numbers, IP addresses and links in
// text before sharing, as labels, [REDACTED], or solid blocks.
// Result updates as you type; the Run button re-applies it.
// 100% in-browser; the text never leaves this tab.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, Tiles, ToolHero } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { redactText, type RedactKind, type RedactResult, type RedactStyle } from '../../lib/tools/textRedactor';
import { downloadBlob } from '../../lib/tools/pdfSample';

const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--brand-green)' };
const textareaStyle: CSSProperties = { width: '100%', minHeight: 150, padding: '10px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 14, fontFamily: 'monospace', lineHeight: 1.6, resize: 'vertical' };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };
const checkRowStyle: CSSProperties = { display: 'flex', alignItems: 'center', gap: 10, minHeight: 44, fontSize: 15, color: 'var(--heading)', cursor: 'pointer' };
// 20px box/radio with a mid-green accent: the native 13px control was
// hard to tap and its tick vanished on the dark card (13 Dec 2026 QA).
const checkInputStyle: CSSProperties = { width: 20, height: 20, flex: '0 0 auto', accentColor: '#1a7f64', cursor: 'pointer' };
const buttonStyle: CSSProperties = { minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 };
const hintStyle: CSSProperties = { margin: '8px 0', fontSize: 15, lineHeight: 1.7, color: 'var(--heading)' };

const EXAMPLE_TEXT =
  'Hi Ana, please call me at +44 20 7946 0958 or mail ana@example.com. My card is 4111 1111 1111 1111 and the server is 192.168.1.10 — see https://example.com/help for details. Order 1234567 was placed on 2026-12-06.';

const KIND_LABELS: Array<{ kind: RedactKind; bn: string; en: string }> = [
  { kind: 'email', bn: 'ইমেইল ঠিকানা', en: 'Email addresses' },
  { kind: 'phone', bn: 'ফোন নম্বর', en: 'Phone numbers' },
  { kind: 'card', bn: 'কার্ড নম্বর', en: 'Card numbers' },
  { kind: 'ip', bn: 'আইপি ঠিকানা', en: 'IP addresses' },
  { kind: 'url', bn: 'লিংক', en: 'Links' },
];

export function TextRedactorTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [enabled, setEnabled] = useState<Record<RedactKind, boolean>>({
    email: true,
    phone: true,
    card: true,
    ip: true,
    url: true,
  });
  const [style, setStyle] = useState<RedactStyle>('label');
  const [result, setResult] = useState<RedactResult | null>(null);

  function run(text: string, kinds: Record<RedactKind, boolean>, redactStyle: RedactStyle): void {
    if (text.trim().length === 0) {
      setResult(null);
      return;
    }
    setResult(redactText(text, { ...kinds, style: redactStyle }));
  }

  function toggleKind(kind: RedactKind): void {
    const next = { ...enabled, [kind]: !enabled[kind] };
    setEnabled(next);
    run(input, next, style);
  }

  function changeStyle(next: RedactStyle): void {
    setStyle(next);
    run(input, enabled, next);
  }

  function loadExample(): void {
    setInput(EXAMPLE_TEXT);
    run(EXAMPLE_TEXT, enabled, style);
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="টেক্সট রিডাক্টর" titleEn="Text Redactor" descBn="শেয়ার করার আগে লেখা থেকে ইমেইল, ফোন, কার্ড নম্বর, আইপি আর লিংক লুকিয়ে ফেলুন — লেবেল বা কালো ব্লক দিয়ে।" descEn="Hide email addresses, phone numbers, card numbers, IP addresses and links in text before you share it, as labels or black blocks." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); setResult(null); }}
        removeLabelBn="মুছুন"
        removeLabelEn="Clear"
        onRun={() => run(input, enabled, style)}
        runDisabled={input.trim().length === 0}
        runLabelBn="লুকান"
        runLabelEn="Redact"
        busyLabelBn="লুকানো হচ্ছে…"
        busyLabelEn="Redacting…"
        noteBn="লেখাটি আপনার ব্রাউজার ছাড়ে না — ব্যক্তিগত তথ্যসহ লেখা কখনো আপলোড হয় না।"
        noteEn="The text never leaves your browser — nothing with personal data in it is uploaded."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="redactor-input">
              {t({ bn: 'আপনার লেখা', en: 'Your text' })}
            </label>
            <textarea
              id="redactor-input"
              style={textareaStyle}
              value={input}
              placeholder={t({ bn: 'ইমেইল, লগ, চ্যাট বা নোট এখানে বসান…', en: 'Paste emails, logs, transcripts or notes here…' })}
              onChange={(e) => { setInput(e.target.value); run(e.target.value, enabled, style); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={buttonStyle} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <>
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'কী লুকাবেন', en: 'What to hide' })}</legend>
            {KIND_LABELS.map((item) => (
              <label key={item.kind} style={checkRowStyle}>
                <input type="checkbox" style={checkInputStyle} checked={enabled[item.kind]} onChange={() => toggleKind(item.kind)} />
                {t({ bn: item.bn, en: item.en })}
              </label>
            ))}
          </fieldset>
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={{ ...optionLabelStyle, marginTop: 16 }}>{t({ bn: 'কীভাবে লুকাবেন', en: 'How to hide it' })}</legend>
            <label style={checkRowStyle}>
              <input type="radio" style={checkInputStyle} name="redact-style" checked={style === 'label'} onChange={() => changeStyle('label')} />
              {t({ bn: 'লেবেল — [EMAIL], [PHONE] (লেখা পড়া যায়)', en: 'Labels — [EMAIL], [PHONE] (text stays readable)' })}
            </label>
            <label style={checkRowStyle}>
              <input type="radio" style={checkInputStyle} name="redact-style" checked={style === 'redacted'} onChange={() => changeStyle('redacted')} />
              {t({ bn: '[REDACTED] — সবকিছু এক লেবেলে', en: '[REDACTED] — one label for everything' })}
            </label>
            <label style={checkRowStyle}>
              <input type="radio" style={checkInputStyle} name="redact-style" checked={style === 'block'} onChange={() => changeStyle('block')} />
              {t({ bn: 'কালো ব্লক — আসল দৈর্ঘ্য একই থাকে', en: 'Solid blocks — original length is kept' })}
            </label>
          </fieldset>
          </>
        }
      >
        {result ? (
          <div style={resultStyle} role="status">
            <Tiles
              items={[
                { labelBn: 'ইমেইল', labelEn: 'Emails', value: String(result.counts.email) },
                { labelBn: 'ফোন', labelEn: 'Phones', value: String(result.counts.phone) },
                { labelBn: 'কার্ড', labelEn: 'Cards', value: String(result.counts.card) },
                { labelBn: 'আইপি', labelEn: 'IPs', value: String(result.counts.ip) },
                { labelBn: 'লিংক', labelEn: 'Links', value: String(result.counts.url) },
              ]}
            />
            <label style={optionLabelStyle} htmlFor="redactor-output">
              {t({ bn: 'লুকানো লেখা', en: 'Redacted text' })}
            </label>
            <textarea id="redactor-output" style={textareaStyle} value={result.text} readOnly />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result.text} labelBn="কপি করুন" labelEn="Copy" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('redacted-text.txt', new Blob([result.text], { type: 'text/plain;charset=utf-8' }))} />
            </div>
            <p style={hintStyle}>{t({ bn: 'পাঠানোর আগে পুরোটা পড়ে নিন — নাম বা ঠিকানা কোনো প্যাটার্ন খুঁজে পায় না, সেগুলো নিজে দেখে নিতে হবে।', en: 'Read it through before sharing — no pattern can find names and addresses, so check those yourself.' })}</p>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লেখাটি বসান — ইমেইল, লগ, ট্রান্সক্রিপ্ট বা নোট।', en: 'Paste your text into Text Redactor. Emails, logs, transcripts or notes.' })}</li>
          <li>{t({ bn: 'কী লুকাবেন টিক দিন — প্রতিটি ধরনের নিজের বাক্স আছে, ফলাফল সাথে সাথে বদলায়।', en: 'Tick what to hide. Each kind of data has its own box, and the result updates straight away.' })}</li>
          <li>{t({ bn: 'পুরোটা পড়ে তারপর কপি করুন — নাম আর ঠিকানা নিজে দেখে নিন, যা কোনো প্যাটার্ন খুঁজে পায় না।', en: 'Read it through, then copy. Check for names and addresses yourself, which no pattern can find.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'এটি তথ্যের আকার মেলায়, অর্থ নয়: something@domain হলে ইমেইল, ১৩ থেকে ১৯ অঙ্ক হলে কার্ড নম্বর, ০ থেকে ২৫৫-এর মধ্যে চারটি সংখ্যা হলে IPv4, আর ৭ থেকে ১৫ অঙ্কের সাজানো নম্বর হলে ফোন। নাম, রাস্তার ঠিকানা বা নির্দিষ্ট আকার ছাড়া কিছুই এটি চেনে না। সাপোর্ট টিকিট, লগ বা চ্যাট শেয়ার করার আগে গ্রাহকের যোগাযোগের তথ্য সরিয়ে ফেলুন।', en: 'It matches the shape of the data: something@domain for emails, 13 to 19 digits for card numbers, four numbers from 0 to 255 for IPv4, and formatted numbers of 7 to 15 digits for phones. It does not recognise names, street addresses or anything without a fixed pattern. Remove customer contact details before posting a support ticket, a log or a chat transcript.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সব ফোন নম্বর কি ধরা পড়বে?', en: 'Will it catch every phone number?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'বেশিরভাগ সাজানো নম্বর, যেমন +44 20 7946 0958 বা (555) 123-4567। স্পেস বা + ছাড়া ১০ অঙ্কের কম লম্বা নম্বর ছেড়ে দেওয়া হয়, যাতে অর্ডার নম্বর আর তারিখ লুকিয়ে না যায়।', en: 'Most formatted numbers, such as +44 20 7946 0958 or (555) 123-4567. Plain runs of fewer than 10 digits without spaces or a + are left alone so that order numbers and dates are not hidden.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কার্ড নম্বর বৈধ কি না যাচাই করে কি?', en: 'Does it check card numbers are valid?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। বৈধ হোক বা না হোক, ১৩ থেকে ১৯ অঙ্কের যেকোনো রান লুকিয়ে ফেলা হয় — লুকানোর দিকেই ভুল করা হয়।', en: 'No. It hides any run of 13 to 19 digits, valid or not, which errs on the side of hiding.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'PDF কি লুকানো যাবে?', en: 'Can I redact a PDF?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'PDF-এর জন্য Redact PDF টুল ব্যবহার করুন — সেটি লেখা পাতা থেকেই সরিয়ে দেয়।', en: 'For a PDF, use the Redact PDF tool, which removes the text from the page itself.' })}</p>
        </details>
      </div>
    </section>
  );
}
