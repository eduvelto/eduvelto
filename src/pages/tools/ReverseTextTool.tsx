// Eduvelto — Reverse Text tool UI (Text batch, 6 Dec 2026, PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: reverseTextFull() in src/lib/tools/textReverse.ts (pure —
// four modes: characters, words, each-word, lines; emoji stay whole
// via grapheme clusters). Paste text, choose what to reverse, copy
// the result. 100% in-browser; the pasted text is never sent
// anywhere. The older Reverse Text Generator tool covers three of
// these modes live as you type; this page mirrors the PrintxPDF
// Reverse Text page, including the fourth mode (letters inside each
// word) and the download.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { reverseTextFull, TEXT_REVERSE_MODES, type TextReverseMode } from '../../lib/tools/textReverse';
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

const EXAMPLE_TEXT = 'হ্যালো বিশ্ব\nHello world 👋';

export function ReverseTextTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<TextReverseMode>('characters');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const modeLabel: Record<TextReverseMode, { bn: string; en: string }> = {
    characters: { bn: 'অক্ষর উল্টো — পুরো লেখা আয়নার মতো', en: 'Characters — mirror the whole text' },
    words: { bn: 'শব্দের ক্রম উল্টো — প্রতিটি শব্দ আস্ত থাকে', en: 'Words — reverse word order, keep each word whole' },
    'each-word': { bn: 'প্রতিটি শব্দের অক্ষর উল্টো — শব্দের ক্রম একই', en: 'Letters in each word — keep word order' },
    lines: { bn: 'লাইনের ক্রম উল্টো — শেষ লাইন আগে', en: 'Lines — last line first' },
  };

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function loadExample(): void {
    clearResults();
    setMode('characters');
    setInput(EXAMPLE_TEXT);
  }

  function handleRun(): void {
    clearResults();
    if (input.trim().length === 0) {
      setError(t({ bn: 'আগে লেখা বসান।', en: 'Paste some text first.' }));
      return;
    }
    setResult(reverseTextFull(input, mode));
    setDone(t({ bn: 'লেখা উল্টে গেছে — নিচে দেখে কপি বা ডাউনলোড করুন।', en: 'Text reversed — copy or download it below.' }));
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="লেখা উল্টো করুন" titleEn="Reverse Text" descBn="লেখা উল্টো করে সাজান — অক্ষর, শব্দ বা লাইনের ক্রম বদলে দিন। ইমোজি ভাঙে না।" descEn="Flip text backwards — by characters, words or lines. Emoji stay whole." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="লেখা উল্টান"
        runLabelEn="Reverse text"
        busyLabelBn="উল্টানো হচ্ছে…"
        busyLabelEn="Reversing…"
        noteBn="ফাঁকা জায়গা ও যতিচিহ্ন সরানো হয় না — লেখার সঙ্গেই উল্টে যায়।"
        noteEn="Spaces and punctuation are never removed — they move along with the text."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="reverse-input">
              {t({ bn: 'লেখা', en: 'Text' })}
            </label>
            <textarea
              id="reverse-input"
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical' }}
              value={input}
              placeholder="লেখা বসান…"
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'যেকোনো দৈর্ঘ্য, যেকোনো ভাষা — একাধিক অংশের ইমোজি (যেমন পতাকা) আস্ত থাকে।',
                en: 'Any length, any language — multi-part emoji such as flags stay whole.',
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
            <legend style={optionLabelStyle}>{t({ bn: 'কী উল্টাবেন', en: 'What to reverse' })}</legend>
            {TEXT_REVERSE_MODES.map((m) => (
              <label key={m} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
                <input
                  type="radio"
                  name="reverse-mode"
                  value={m}
                  checked={mode === m}
                  onChange={() => { setMode(m); clearResults(); }}
                  style={{ marginTop: 4 }}
                />
                <span>{t(modeLabel[m])}</span>
              </label>
            ))}
            <p style={noteStyle}>
              {t({
                bn: 'অক্ষর: "abc def" হয় "fed cba"। শব্দ: শব্দের ক্রম বদলায়। প্রতিটি শব্দ: প্রতিটি শব্দের ভেতরের অক্ষর বদলায়। লাইন: তালিকা উল্টে যায়।',
                en: 'Characters: "abc def" becomes "fed cba". Words: the order changes. Each word: the letters inside each word change. Lines: a list turns upside down.',
              })}
            </p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <textarea
              aria-label={t({ bn: 'উল্টানো লেখা', en: 'Reversed text' })}
              readOnly
              value={result}
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical', background: '#ffffff' }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('reversed-text.txt', new Blob([result], { type: 'text/plain;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লেখা বসান — যেকোনো দৈর্ঘ্য, যেকোনো ভাষা।', en: 'Paste your text — any length, any language.' })}</li>
          <li>{t({ bn: 'কী উল্টাবেন তা বেছে নিন — অক্ষর, শব্দ, প্রতিটি শব্দের অক্ষর, বা লাইন।', en: 'Choose what to reverse — characters, words, the letters in each word, or lines.' })}</li>
          <li>{t({ bn: 'ফল কপি করুন বা টেক্সট ফাইল হিসেবে ডাউনলোড করুন। উল্টো অক্ষরের জন্য Fancy Text Generator দেখুন।', en: 'Copy the result or download it as a text file. For upside-down letters, try the Fancy Text Generator.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'লেখা উল্টানো মানে অক্ষরগুলোর ক্রম বদলে দেওয়া। অক্ষর উল্টো করলে পুরো লেখা আয়নার মতো উল্টে যায়; শব্দ উল্টো করলে প্রতিটি শব্দ আস্ত থেকে তাদের ক্রম বদলায়; প্রতিটি শব্দের অক্ষর উল্টো করলে শব্দের ক্রম একই থেকে প্রতিটি শব্দের ভেতরের অক্ষর উল্টে যায়; লাইন উল্টো করলে তালিকা উল্টে যায় — শেষ লাইন আগে আসে। পতাকা বা ত্বকের রঙসহ ইমোজির মতো একাধিক অংশের অক্ষর একসঙ্গেই উল্টে যায়, ভেঙে যায় না। এই কাজ এই ট্যাবেই হয় — বসানো লেখা কোথাও পাঠানো হয় না।', en: 'Reversing text means changing the order of the characters. Characters mirrors the whole text; words keeps each word but reverses their order; each word keeps the order but spells every word backwards; lines turns a list upside down, last line first. Characters made of several parts, such as flags and skin tones, are reversed as one, so they do not break. It runs in your browser — nothing is uploaded.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'উল্টো লেখা আর আয়নার লেখা কি এক?', en: 'Is reversed text the same as mirror writing?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ঠিক এক নয় — অক্ষরগুলোর ক্রম বদলায়, কিন্তু প্রতিটি অক্ষর আগের মতোই সোজা থাকে।', en: 'Not quite. It changes the order of the characters, but each letter still faces the normal way.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ডান-থেকে-বাম লেখায় (যেমন আরবি) কি কাজ করে?', en: 'Does it work with right-to-left scripts?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — সংরক্ষিত ক্রমটাই উল্টে যায়, তবে ফল কীভাবে দেখাবে তা আপনার অ্যাপের ওপর নির্ভর করে।', en: 'Yes, it reverses the stored order of the characters, though how the result displays depends on your app.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফাঁকা জায়গা ও যতিচিহ্ন কি থাকে?', en: 'Are spaces and punctuation kept?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — এগুলো লেখার সঙ্গেই উল্টে যায়, কখনো মোছা হয় না।', en: 'Yes. They are moved along with the text, never removed.' })}</p>
        </details>
      </div>
    </section>
  );
}
