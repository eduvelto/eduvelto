// Eduvelto — Thread Splitter tool UI (Social batch, 6 Dec 2026,
// PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: splitThread() in src/lib/tools/threadSplitter.ts (sentence
// by sentence, paragraph breaks once half full, words only when a
// sentence overflows, words cut only when longer than a post; the
// "1/5" label is counted, and on X links count as 23 and emoji as 2).
// Each post has its own copy button, and the whole thread downloads
// as one text file. 100% in-browser; the typed text is never sent
// anywhere, and nothing is posted for the user.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  PLATFORM_LIMITS,
  splitThread,
  type NumberingStyle,
  type ThreadPlatform,
  type ThreadPost,
} from '../../lib/tools/threadSplitter';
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

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const postStyle: CSSProperties = {
  marginTop: 12,
  padding: '12px',
  borderRadius: 10,
  background: 'var(--surface)',
  border: '1px solid var(--line)',
};

const EXAMPLE_TEXT = 'আজ সকালে একটা ছোট ঘটনা ঘটল। আমি বাজারে গিয়েছিলাম তাজা সবজি কিনতে, আর সেখানে একজন বৃদ্ধ বিক্রেতার সঙ্গে কথা হলো।\n\nতিনি বললেন, চল্লিশ বছর ধরে একই জায়গায় বসে সবজি বিক্রি করছেন। প্রতিদিন ভোরে উঠে নিজের ক্ষেত থেকে সবজি তোলেন। তাঁর কথায় এত সরল আনন্দ ছিল যে আমি অনেকক্ষণ দাঁড়িয়ে শুনলাম।\n\nমাঝে মাঝে সবচেয়ে সাধারণ মানুষের গল্পই সবচেয়ে বেশি কিছু শেখায়। আপনাদের এমন অভিজ্ঞতা আছে কি?';

const EXAMPLE_TEXT_EN = 'A small thing happened this morning. I went to the market to buy fresh vegetables, and there I spoke with an elderly seller.\n\nHe said he has sold vegetables in the same place for forty years. Every day he wakes at dawn and picks vegetables from his own field. There was such simple joy in his words that I stood and listened for a long time.\n\nSometimes the stories of the most ordinary people teach us the most. Have you had an experience like this?';

export function ThreadSplitterTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [platform, setPlatform] = useState<ThreadPlatform>('x');
  const [customLimitRaw, setCustomLimitRaw] = useState('280');
  const [numbering, setNumbering] = useState<NumberingStyle>('start');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [posts, setPosts] = useState<ThreadPost[] | null>(null);

  const platformLabel: Record<ThreadPlatform, { bn: string; en: string }> = {
    x: { bn: 'X (২৮০ অক্ষর)', en: 'X (280 characters)' },
    threads: { bn: 'Threads (৫০০ অক্ষর)', en: 'Threads (500 characters)' },
    bluesky: { bn: 'Bluesky (৩০০ অক্ষর)', en: 'Bluesky (300 characters)' },
    mastodon: { bn: 'Mastodon (৫০০ অক্ষর)', en: 'Mastodon (500 characters)' },
    custom: { bn: 'নিজের সীমা', en: 'Custom length' },
  };

  const numberingLabel: Record<NumberingStyle, { bn: string; en: string }> = {
    start: { bn: 'শুরুতে — 1/5', en: 'At the start — 1/5' },
    'start-brackets': { bn: 'শুরুতে বন্ধনীতে — [1/5]', en: 'At the start in brackets — [1/5]' },
    end: { bn: 'শেষে — 1/5', en: 'At the end — 1/5' },
    'end-brackets': { bn: 'শেষে বন্ধনীতে — [1/5]', en: 'At the end in brackets — [1/5]' },
    none: { bn: 'নম্বর ছাড়া', en: 'No numbers' },
  };

  function clearResults(): void {
    setError(null);
    setDone(null);
    setPosts(null);
  }

  function loadExample(): void {
    clearResults();
    setInput(lang === 'bn' ? EXAMPLE_TEXT : EXAMPLE_TEXT_EN);
    setPlatform('x');
    setNumbering('start');
  }

  function handleRun(): void {
    clearResults();
    if (input.trim().length === 0) {
      setError(t({ bn: 'আগে লেখা লিখুন।', en: 'Type some text first.' }));
      return;
    }
    let customLimit: number | undefined;
    if (platform === 'custom') {
      const n = parseLocalizedNumber(customLimitRaw) ?? NaN;
      if (!Number.isInteger(n) || n < 10 || n > 5000) {
        setError(t({ bn: 'নিজের সীমা ১০ থেকে ৫,০০০ এর মধ্যে হতে হবে।', en: 'Custom length must be between 10 and 5,000.' }));
        return;
      }
      customLimit = n;
    }
    const out = splitThread(input, { platform, customLimit, numbering });
    setPosts(out);
    const limit = platform === 'custom' ? customLimit ?? 280 : PLATFORM_LIMITS[platform];
    setDone(
      t({
        bn: `${out.length}টি পোস্টে ভাগ হয়েছে — প্রতিটি ${limit} অক্ষরের সীমার মধ্যে, নম্বরসহ।`,
        en: `Split into ${out.length} post(s) — each within the ${limit} character limit, number label included.`,
      }),
    );
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="থ্রেড স্প্লিটার" titleEn="Thread Splitter" descBn="লম্বা লেখা নম্বর দেওয়া থ্রেডে ভাগ করুন — X, Threads, Bluesky বা Mastodon-এর জন্য, বাক্য ও শব্দের শেষে ভেঙে, যাতে কোনো পোস্টই সীমা ছাড়িয়ে না যায়।" descEn="Split a long post into a numbered thread for X, Threads, Bluesky or Mastodon, breaking at sentence and word ends so no post runs over." />
      <PdfBatchLayout
        hasFile={input.length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.length === 0}
        runLabelBn="থ্রেডে ভাগ করুন"
        runLabelEn="Split into a thread"
        busyLabelBn="ভাগ হচ্ছে…"
        busyLabelEn="Splitting…"
        noteBn="নম্বরের লেবেলটিও গোনা হয় — পোস্টের সংখ্যা বদলালে ভাগটি আবার করা হয়।"
        noteEn="The number label is counted too, and the split is redone if the number of posts changes."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="thread-splitter-input">
              {t({ bn: 'লেখা', en: 'Text' })}
            </label>
            <textarea
              id="thread-splitter-input"
              style={{ ...inputStyle, minHeight: 200, resize: 'vertical' }}
              value={input}
              placeholder={t({ bn: 'লম্বা লেখা লিখুন — অনুচ্ছেদগুলো রেখে দিন, সেগুলোই ভাঙার জায়গা ঠিক করে…', en: 'Write a long post — keep the paragraphs, they decide where it splits…' })}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'অনুচ্ছেদ রেখে দিন — সেগুলোই পোস্ট ভাঙার জায়গা ঠিক করে।',
                en: 'Keep your paragraphs; they guide where posts break.',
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
            <label style={optionLabelStyle} htmlFor="thread-splitter-platform">
              {t({ bn: 'প্ল্যাটফর্ম', en: 'Platform' })}
            </label>
            <select
              id="thread-splitter-platform"
              style={inputStyle}
              value={platform}
              onChange={(e) => { setPlatform(e.target.value as ThreadPlatform); clearResults(); }}
            >
              {(['x', 'threads', 'bluesky', 'mastodon', 'custom'] as ThreadPlatform[]).map((p) => (
                <option key={p} value={p}>{t(platformLabel[p])}</option>
              ))}
            </select>
            {platform === 'custom' ? (
              <>
                <label style={optionLabelStyle} htmlFor="thread-splitter-custom-limit">
                  {t({ bn: 'নিজের সীমা (অক্ষর)', en: 'Custom length (characters)' })}
                </label>
                <input
                  id="thread-splitter-custom-limit"
                  style={inputStyle}
                  type="text"
                  inputMode="numeric"
                  value={customLimitRaw}
                  onChange={(e) => { setCustomLimitRaw(e.target.value); clearResults(); }}
                />
              </>
            ) : null}
            <label style={optionLabelStyle} htmlFor="thread-splitter-numbering">
              {t({ bn: 'নম্বর দেওয়ার ধরন', en: 'Numbering style' })}
            </label>
            <select
              id="thread-splitter-numbering"
              style={inputStyle}
              value={numbering}
              onChange={(e) => { setNumbering(e.target.value as NumberingStyle); clearResults(); }}
            >
              {(['start', 'start-brackets', 'end', 'end-brackets', 'none'] as NumberingStyle[]).map((n) => (
                <option key={n} value={n}>{t(numberingLabel[n])}</option>
              ))}
            </select>
            {platform === 'x' ? (
              <p style={noteStyle}>
                {t({
                  bn: 'X-এর হিসাবে লিংক ২৩ অক্ষর আর ইমোজি ২ অক্ষর ধরা হয় — এখানেও ঠিক সেই হিসাবেই গোনা হয়।',
                  en: 'With the X setting, links count as 23 and emoji as 2, exactly as X counts them.',
                })}
              </p>
            ) : null}
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && posts !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {posts.map((post, i) => (
              <div key={i} style={postStyle}>
                <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 700, color: 'var(--heading)' }}>
                  {t({ bn: `পোস্ট ${i + 1} / ${posts.length} — ${post.length} / ${post.limit} অক্ষর`, en: `Post ${i + 1} of ${posts.length} — ${post.length} / ${post.limit} characters` })}
                </p>
                <textarea
                  aria-label={t({ bn: `পোস্ট ${i + 1}`, en: `Post ${i + 1}` })}
                  readOnly
                  value={post.text}
                  style={{ ...inputStyle, minHeight: 90, resize: 'vertical', background: '#ffffff' }}
                />
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                  <CopyButton text={post.text} />
                </div>
              </div>
            ))}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('thread.txt', new Blob([posts.map((p) => p.text).join('\n\n')], { type: 'text/plain;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লেখা পেস্ট করুন — অনুচ্ছেদগুলো রেখে দিন, সেগুলোই ভাঙার জায়গা ঠিক করে।', en: 'Paste your text into Thread Splitter. Keep your paragraphs; they guide where posts break.' })}</li>
          <li>{t({ bn: 'প্ল্যাটফর্ম ও নম্বর দেওয়ার ধরন বেছে নিন — X, Threads, Bluesky, Mastodon বা নিজের সীমা, আর নম্বর শুরুতে নাকি শেষে।', en: 'Pick the platform and numbering. X, Threads, Bluesky, Mastodon or a custom length, and a numbering style.' })}</li>
          <li>{t({ bn: 'প্রতিটি পোস্ট একে একে কপি করুন — প্রতিটির পাশে তার দৈর্ঘ্য লেখা থাকে।', en: 'Copy each post in turn. Every post shows its own length next to it.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'লম্বা লেখাকে বাক্য ধরে ধরে পোস্টে ভরা হয়। বর্তমান পোস্ট অর্ধেক ভরে গেলে অনুচ্ছেদের ভাঙনে নতুন পোস্ট শুরু হয়, যাতে ভাবনা একসাথে থাকে। একটি বাক্য পুরো পোস্টের চেয়ে লম্বা হলেই শুধু শব্দের মাঝে ভাঙা হয়, আর একটি শব্দ পুরো পোস্টের চেয়ে লম্বা হলেই শুধু কেটে ফেলা হয়। পোস্টের ভেতরের লাইন ভাঙা যেমন লিখেছিলেন তেমনই থাকে।', en: 'Posts are filled sentence by sentence. A new post starts at a paragraph break once the current one is half full, so ideas stay together. Only a sentence longer than a whole post is split between words, and only a word longer than a post is cut.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এটি কি আমার হয়ে থ্রেড পোস্ট করে দেবে?', en: 'Does it post the thread for me?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — এটি পোস্টগুলো তৈরি করে দেয়, যাতে আপনি একে একে অ্যাপে কপি করে পোস্ট করতে পারেন। এটি আপনার অ্যাকাউন্টের সঙ্গে যুক্ত হয় না।', en: 'No. It prepares the posts so you can copy them into the app one by one. It never connects to your accounts.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'শেষ পোস্টটি ছোট কেন?', en: 'Why is the last post short?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'পোস্টগুলো ক্রমে ভরা হয়, তাই যা বাকি থাকে তা শেষ পোস্টে যায়। অনুচ্ছেদের মাঝে বাক্য সরালে ভাঙার জায়গা বদলায়।', en: 'Posts are filled in order, so whatever is left goes in the last one. Moving a sentence between paragraphs changes where the breaks fall.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'লাইন ভাঙা কি থাকে?', en: 'Are line breaks kept?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — পোস্টের ভেতরে অনুচ্ছেদের ভাঙন ও একক লাইন ভাঙা যেমন লিখেছিলেন তেমনই থাকে।', en: 'Yes. Paragraph breaks and single line breaks inside a post are kept as you wrote them.' })}</p>
        </details>
      </div>
    </section>
  );
}
