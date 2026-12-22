// Eduvelto — Text Repeater tool UI (Text batch, 6 Dec 2026, PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: repeatText() in src/lib/tools/textRepeater.ts (pure —
// copies joined by new lines, spaces, commas, nothing, or a typed
// separator; \n in a custom separator gives a line break and \t
// gives a tab; the separator goes only between copies). Limits:
// at most 100,000 copies and at most 20 million characters in
// total, so the browser tab stays responsive. The result can be
// copied or downloaded as a text file; a very long result shows a
// preview and downloads in full. 100% in-browser; the typed text is
// never sent anywhere.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  repeatText,
  separatorFor,
  TEXT_REPEAT_MAX_CHARS,
  TEXT_REPEAT_MAX_COPIES,
  type TextRepeatSeparator,
} from '../../lib/tools/textRepeater';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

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

/** Long results are shown as a preview; the download always has the full text. */
const RESULT_PREVIEW_CHARS = 100000;

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const EXAMPLE_TEXT = 'শুভ সকাল';

const EXAMPLE_TEXT_EN = 'Good morning';

export function TextRepeaterTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [countRaw, setCountRaw] = useState('10');
  const [separator, setSeparator] = useState<TextRepeatSeparator>('newline');
  const [customSeparator, setCustomSeparator] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const separatorLabel: Record<TextRepeatSeparator, { bn: string; en: string }> = {
    newline: { bn: 'নতুন লাইন', en: 'New line' },
    space: { bn: 'ফাঁকা জায়গা', en: 'Space' },
    comma: { bn: 'কমা', en: 'Comma' },
    none: { bn: 'কিছুই না', en: 'Nothing' },
    custom: { bn: 'নিজের বিভাজক', en: 'Custom separator' },
  };

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function loadExample(): void {
    clearResults();
    setInput(lang === 'bn' ? EXAMPLE_TEXT : EXAMPLE_TEXT_EN);
    setCountRaw('5');
    setSeparator('newline');
    setCustomSeparator('');
  }

  function handleRun(): void {
    clearResults();
    if (input.length === 0) {
      setError(t({ bn: 'আগে লেখা লিখুন।', en: 'Type some text first.' }));
      return;
    }
    const count = parseLocalizedNumber(countRaw) ?? NaN;
    if (!Number.isInteger(count) || count < 1 || count > TEXT_REPEAT_MAX_COPIES) {
      setError(
        t({
          bn: `কপির সংখ্যা ১ থেকে ${TEXT_REPEAT_MAX_COPIES.toLocaleString('en-US')} এর মধ্যে হতে হবে।`,
          en: `Copy count must be between 1 and ${TEXT_REPEAT_MAX_COPIES.toLocaleString('en-US')}.`,
        }),
      );
      return;
    }
    try {
      const out = repeatText(input, count, separatorFor(separator, customSeparator));
      setResult(out);
      setDone(
        t({
          bn: `${count} বার লেখা হয়েছে — মোট ${out.length.toLocaleString('en-US')} অক্ষর।`,
          en: `Repeated ${count} times — ${out.length.toLocaleString('en-US')} characters in total.`,
        }),
      );
    } catch (e) {
      setError(
        e instanceof Error && e.message.includes('20,000,000')
          ? t({
              bn: `ফলাফল ${TEXT_REPEAT_MAX_CHARS.toLocaleString('en-US')} অক্ষরের বেশি হবে — কপির সংখ্যা কমান বা লেখা ছোট করুন।`,
              en: e.message,
            })
          : t({ bn: 'লেখা বারবার করা যায়নি — সংখ্যাটি ঠিক আছে কি না দেখুন।', en: 'Could not repeat the text — check the copy count.' }),
      );
    }
  }

  const preview = result !== null && result.length > RESULT_PREVIEW_CHARS ? result.slice(0, RESULT_PREVIEW_CHARS) : result;

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="লেখা বারবার করুন" titleEn="Text Repeater" descBn="একই লেখা যতবার চান ততবার লিখুন — নতুন লাইন, ফাঁকা জায়গা, কমা বা নিজের বিভাজক দিয়ে।" descEn="Repeat a word, line or paragraph as many times as you need, separated by new lines, spaces, commas or anything you type." />
      <PdfBatchLayout
        hasFile={input.length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.length === 0}
        runLabelBn="লেখা বারবার করুন"
        runLabelEn="Repeat text"
        busyLabelBn="লেখা হচ্ছে…"
        busyLabelEn="Repeating…"
        noteBn="সর্বোচ্চ ১,০০,০০০ কপি, মোট ২ কোটি অক্ষরের বেশি নয় — যাতে ট্যাবটি সচল থাকে।"
        noteEn="At most 100,000 copies and 20 million characters in total, so the tab stays responsive."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="text-repeater-input">
              {t({ bn: 'লেখা', en: 'Text' })}
            </label>
            <textarea
              id="text-repeater-input"
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical' }}
              value={input}
              placeholder={t({ bn: 'লেখা লিখুন…', en: 'Type text…' })}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'এক অক্ষর থেকে কয়েক অনুচ্ছেদ — যেকোনো কিছু চলবে।',
                en: 'Anything from one character to several paragraphs.',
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
            <label style={optionLabelStyle} htmlFor="text-repeater-count">
              {t({ bn: 'কপির সংখ্যা (সর্বোচ্চ ১,০০,০০০)', en: 'Number of copies (max 100,000)' })}
            </label>
            <input
              id="text-repeater-count"
              style={inputStyle}
              type="text"
              inputMode="numeric"
              value={countRaw}
              onChange={(e) => { setCountRaw(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="text-repeater-separator">
              {t({ bn: 'বিভাজক', en: 'Separator' })}
            </label>
            <select
              id="text-repeater-separator"
              style={inputStyle}
              value={separator}
              onChange={(e) => { setSeparator(e.target.value as TextRepeatSeparator); clearResults(); }}
            >
              {(['newline', 'space', 'comma', 'none', 'custom'] as TextRepeatSeparator[]).map((s) => (
                <option key={s} value={s}>{t(separatorLabel[s])}</option>
              ))}
            </select>
            {separator === 'custom' ? (
              <>
                <label style={optionLabelStyle} htmlFor="text-repeater-custom">
                  {t({ bn: 'নিজের বিভাজক', en: 'Custom separator' })}
                </label>
                <input
                  id="text-repeater-custom"
                  style={inputStyle}
                  type="text"
                  value={customSeparator}
                  placeholder="\\n"
                  onChange={(e) => { setCustomSeparator(e.target.value); clearResults(); }}
                />
                <p style={noteStyle}>
                  {t({
                    bn: '\\n লিখলে লাইন ভাঙা হয়, \\t লিখলে ট্যাব হয়।',
                    en: 'Type \\n for a line break and \\t for a tab.',
                  })}
                </p>
              </>
            ) : null}
            <p style={noteStyle}>
              {t({
                bn: 'বিভাজক শুধু কপিগুলোর মাঝে বসে — শেষ কপির পরে বসে না।',
                en: 'The separator goes only between copies — never after the last one.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result !== null && preview !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {result.length > RESULT_PREVIEW_CHARS ? (
              <p style={{ margin: '0 0 8px', fontSize: 14 }}>
                {t({
                  bn: 'প্রিভিউতে প্রথম ১,০০,০০০ অক্ষর দেখানো হচ্ছে — পুরো ফল ডাউনলোডে পাবেন।',
                  en: 'Showing the first 100,000 characters as a preview — the download has the full result.',
                })}
              </p>
            ) : null}
            <textarea
              aria-label={t({ bn: 'বারবার করা লেখা', en: 'Repeated text' })}
              readOnly
              value={preview}
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical', background: '#ffffff' }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('repeated-text.txt', new Blob([result], { type: 'text/plain;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লেখা লিখুন — এক অক্ষর থেকে কয়েক অনুচ্ছেদ।', en: 'Type your text — anything from one character to several paragraphs.' })}</li>
          <li>{t({ bn: 'কপির সংখ্যা ও বিভাজক ঠিক করুন — নতুন লাইন, ফাঁকা জায়গা, কমা, কিছুই না, বা নিজের বিভাজক।', en: 'Set the number of copies and the separator — new line, space, comma, nothing or your own.' })}</li>
          <li>{t({ bn: 'ফল কপি করুন বা ডাউনলোড করুন — বড় ফল ডাউনলোড করাই সহজ।', en: 'Copy or download the result — large results are easier to download than to copy.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'একই লেখা বারবার লিখে কপিগুলোর মাঝে পছন্দের বিভাজক বসায় এই টুল। ফর্ম ও লেআউট পরীক্ষায় লম্বা লেখা ভরতে, বা স্প্রেডশিটে বসানোর মতো একই মানের কলাম বানাতে কাজে আসে। নিজের বিভাজকে \\n লিখলে লাইন ভাঙা আর \\t লিখলে ট্যাব হয়। ফলাফল সর্বোচ্চ ২ কোটি অক্ষরের মধ্যে রাখা হয়, যাতে ব্রাউজারের ট্যাবটি সচল থাকে।', en: 'Text Repeater copies a word, a line or a whole paragraph as many times as you need, joined by new lines, spaces, commas, nothing, or a separator you type. The result can be copied or downloaded as a text file.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সর্বোচ্চ কত?', en: 'What is the maximum?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: '১,০০,০০০ কপি, আর মোট ২ কোটি অক্ষরের বেশি নয়।', en: '100,000 copies, and no more than 20 million characters in total.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'প্রতিটি কপিতে কি নম্বর দেওয়া যায়?', en: 'Can I add a number to each copy?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এখানে নয় — তবে ফলাফলটি Add Line Numbers টুলে চালাতে পারেন।', en: 'Not here, but you can run the result through Add Line Numbers.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'শেষ কপির পরেও কি বিভাজক থাকে?', en: 'Is there a separator after the last copy?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — বিভাজক শুধু কপিগুলোর মাঝে বসে।', en: 'No. The separator goes only between copies.' })}</p>
        </details>
      </div>
    </section>
  );
}
