// Eduvelto — Instagram Line Breaks tool UI (Social batch, 6 Dec 2026,
// PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: addInstagramLineBreaks() in src/lib/tools/instagramLineBreaks.ts
// (Braille blank U+2800 on every blank line by default, dot or full stop
// as a visible alternative; trailing spaces trimmed). Instagram's
// 2,200-character caption limit is shown as a live count — the filler
// counts one character per blank line.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  addInstagramLineBreaks,
  type LineBreakFiller,
} from '../../lib/tools/instagramLineBreaks';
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

const EXAMPLE_TEXT = 'আমার প্রথম লাইন\nএই লাইনটি দ্বিতীয় অনুচ্ছেদের শুরু\n\nএখানে একটি নতুন অনুচ্ছেদ\n\n#eduvelto #bangla';

const EXAMPLE_TEXT_EN = 'My first line\nThis line starts the second paragraph\n\nHere is a new paragraph\n\n#eduvelto #study';

export function InstagramLineBreaksTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [filler, setFiller] = useState<LineBreakFiller>('invisible');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  const fillerLabel: Record<LineBreakFiller, { bn: string; en: string }> = {
    invisible: { bn: 'অদৃশ্য অক্ষর (ব্রেইল ফাঁকা)', en: 'Invisible character (Braille blank)' },
    dot: { bn: 'ছোট ডট (·)', en: 'Small dot (·)' },
    fullstop: { bn: 'দাঁড়ি (.)', en: 'Full stop (.)' },
  };

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function loadExample(): void {
    clearResults();
    setInput(lang === 'bn' ? EXAMPLE_TEXT : EXAMPLE_TEXT_EN);
    setFiller('invisible');
  }

  function handleRun(): void {
    clearResults();
    if (input.length === 0) {
      setError(t({ bn: 'আগে ক্যাপশন লিখুন।', en: 'Type a caption first.' }));
      return;
    }
    const out = addInstagramLineBreaks(input, filler);
    setResult(out.output);
    setDone(
      t({
        bn: `${out.blankLines}টি ফাঁকা লাইনে অক্ষর বসানো হয়েছে — মোট ${out.charCount.toLocaleString('en-US')} অক্ষর।${out.overLimit ? ' সতর্কতা: এটি ইনস্টাগ্রামের ২,২০০ অক্ষরের ক্যাপশন সীমার বেশি — কিছু লেখা কমাতে হবে।' : ''}`,
        en: `${out.blankLines} blank line(s) filled — ${out.charCount.toLocaleString('en-US')} characters in total.${out.overLimit ? " Warning: this passes Instagram's 2,200-character caption limit — some text needs to be cut." : ''}`,
      }),
    );
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ইনস্টাগ্রাম লাইন ব্রেক" titleEn="Instagram Line Breaks" descBn="ক্যাপশন ও বায়োতে ফাঁকা লাইনের ফাঁক ধরে রাখুন: প্রতিটি খালি লাইনে একটি অদৃশ্য অক্ষর বসে, যাতে ইনস্টাগ্রাম অনুচ্ছেদগুলোকে একসাথে না মিশিয়ে দেয়।" descEn="Keep the blank lines in your Instagram captions and bios: each empty line gets an invisible character so Instagram does not squash the spacing." />
      <PdfBatchLayout
        hasFile={input.length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.length === 0}
        runLabelBn="লাইন ব্রেক বসান"
        runLabelEn="Add line breaks"
        busyLabelBn="বসানো হচ্ছে…"
        busyLabelEn="Adding…"
        noteBn="প্রতিটি ফাঁকা লাইনে একটি অক্ষর বসে — ইনস্টাগ্রামের ২,২০০ অক্ষরের সীমায় এটাও গোনা হয়।"
        noteEn="One character is added per blank line — it counts towards Instagram's 2,200 character limit."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="instagram-line-breaks-input">
              {t({ bn: 'ক্যাপশন', en: 'Caption' })}
            </label>
            <textarea
              id="instagram-line-breaks-input"
              style={{ ...inputStyle, minHeight: 180, resize: 'vertical' }}
              value={input}
              placeholder={t({ bn: 'ক্যাপশন লিখুন — ফাঁকা লাইন যেখানে চান সেখানে রাখুন…', en: 'Write your caption — put blank lines where you want them…' })}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'ফাঁকা লাইন যেখানে চান সেখানে রাখুন — অনুচ্ছেদের মাঝে ও হ্যাশট্যাগের আগে।',
                en: 'Leave blank lines wherever you want space — between paragraphs and before the hashtags.',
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
            <label style={optionLabelStyle} htmlFor="instagram-line-breaks-filler">
              {t({ bn: 'ফাঁকা লাইনে যা বসবে', en: 'What goes on a blank line' })}
            </label>
            <select
              id="instagram-line-breaks-filler"
              style={inputStyle}
              value={filler}
              onChange={(e) => { setFiller(e.target.value as LineBreakFiller); clearResults(); }}
            >
              {(['invisible', 'dot', 'fullstop'] as LineBreakFiller[]).map((f) => (
                <option key={f} value={f}>{t(fillerLabel[f])}</option>
              ))}
            </select>
            <p style={noteStyle}>
              {t({
                bn: 'অদৃশ্য অক্ষরটি দেখা যায় না — ফাঁকা লাইন শুধু ফাঁকাই দেখায়। দৃশ্যমান কিছু চাইলে ছোট ডট বা দাঁড়ি বেছে নিন।',
                en: 'The invisible character cannot be seen — the blank line just looks blank. Choose a small dot or a full stop if you prefer something visible.',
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
              aria-label={t({ bn: 'লাইন ব্রেকসহ ক্যাপশন', en: 'Caption with line breaks' })}
              readOnly
              value={result}
              style={{ ...inputStyle, minHeight: 180, resize: 'vertical', background: '#ffffff' }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('instagram-caption.txt', new Blob([result], { type: 'text/plain;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'ক্যাপশন লিখুন — ফাঁকা লাইন যেখানে চান সেখানে রাখুন।', en: 'Write your caption — leave blank lines wherever you want space.' })}</li>
          <li>{t({ bn: 'ফল কপি করুন — প্রতিটি ফাঁকা লাইনে এখন একটি অদৃশ্য অক্ষর আছে।', en: 'Copy the result — each blank line now carries an invisible character.' })}</li>
          <li>{t({ bn: 'ইনস্টাগ্রামে পেস্ট করুন — ক্যাপশন, বায়ো বা মন্তব্যে ফাঁকটি ঠিক যেমন লিখেছিলেন তেমনই দেখাবে।', en: 'Paste it into Instagram — the spacing appears in the caption, the bio or a comment just as you wrote it.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'ইনস্টাগ্রাম খালি লাইন বা শুধু ফাঁকা জায়গা আছে এমন লাইনকে খালি ধরে চেপে দেয়, ফলে আলাদা অনুচ্ছেদ একসাথে মিশে যায়। যে লাইনে একটি অক্ষর থাকে সেটা ইনস্টাগ্রাম মুছে না — এই টুল সেই জায়গায় ব্রেইল ফাঁকা (U+2800) বসায়, যা দেখতে একদম কিছুই নয়। প্রতিটি লাইনের শেষের অতিরিক্ত ফাঁকাও ছেঁটে দেওয়া হয়।', en: 'Instagram treats a line with nothing on it, or only spaces, as empty and squeezes it out, so separate paragraphs run together. A line holding a character Instagram does not strip survives. This tool uses the Braille blank, U+2800, which looks like nothing at all.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'অদৃশ্য অক্ষরটি কি কেউ দেখতে পাবে?', en: 'Will people see the invisible character?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — এটি ফাঁকা লাইন হিসেবেই দেখায়। দৃশ্যমান কিছু চাইলে ছোট ডট বা দাঁড়ি বেছে নিন।', en: 'No. It shows as an empty line. If you prefer something visible, choose a small dot or a full stop instead.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বায়ো ও মন্তব্যেও কি কাজ করে?', en: 'Does it work for bios and comments?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — ইনস্টাগ্রামের সব জায়গায় একই নিয়ম, তাই একই সমাধান কাজ করে।', en: 'Yes. The same rule applies everywhere in Instagram, so the same fix works.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এটি কি ২,২০০ অক্ষরের সীমায় গোনা হয়?', en: 'Does it count towards the 2,200 character limit?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — প্রতি ফাঁকা লাইনে একটি অক্ষর। ফলের উপরের সংখ্যাটি দেখে মোট অক্ষর মিলিয়ে নিন।', en: 'Yes, one character per blank line. Check the total shown above the result.' })}</p>
        </details>
      </div>
    </section>
  );
}
