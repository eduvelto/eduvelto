// Eduvelto — URL Cleaner tool UI (Social batch, 6 Dec 2026,
// PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: cleanTextWithUrls() in src/lib/tools/urlCleaner.ts (utm tags,
// fbclid, gclid, msclkid, mc_eid, HubSpot and Matomo tags, plus share
// codes from YouTube, X, Amazon and TikTok; short codes such as si or
// ref only on the sites where they are known to be tracking). Paste
// one link, a list, or text containing links; the result states how
// many tracking parameters were removed from how many links. Short
// links are never expanded. 100% in-browser; links are never visited.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { cleanTextWithUrls } from '../../lib/tools/urlCleaner';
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

const EXAMPLE_TEXT = 'https://example.com/product?id=42&utm_source=newsletter&utm_medium=email\nhttps://www.youtube.com/watch?v=dQw4w9WgXcQ&si=abc123\nদেখুন এই লিংকটি: https://example.com/page?fbclid=IwAR0&id=5 — খুব ভালো।';

const EXAMPLE_TEXT_EN = 'https://example.com/product?id=42&utm_source=newsletter&utm_medium=email\nhttps://www.youtube.com/watch?v=dQw4w9WgXcQ&si=abc123\nSee this link: https://example.com/page?fbclid=IwAR0&id=5 — very good.';

export function UrlCleanerTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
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
    setInput(lang === 'bn' ? EXAMPLE_TEXT : EXAMPLE_TEXT_EN);
  }

  function handleRun(): void {
    clearResults();
    if (input.trim().length === 0) {
      setError(t({ bn: 'আগে লিংক লিখুন।', en: 'Paste a link first.' }));
      return;
    }
    const out = cleanTextWithUrls(input);
    setResult(out.output);
    setDone(
      out.linksFound === 0
        ? t({ bn: 'কোনো লিংক পাওয়া যায়নি — লিংকটি https:// দিয়ে শুরু করুন।', en: 'No link was found — start the link with https://.' })
        : t({
            bn: `${out.linksFound}টি লিংকের মধ্যে ${out.linksCleaned}টি থেকে ${out.paramsRemoved}টি ট্র্যাকিং প্যারামিটার সরানো হয়েছে।`,
            en: `${out.paramsRemoved} tracking parameter(s) removed from ${out.linksCleaned} of ${out.linksFound} link(s).`,
          }),
    );
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ইউআরএল ক্লিনার" titleEn="URL Cleaner" descBn="লিংক থেকে utm, fbclid, gclid-সহ ট্র্যাকিং কোড সরান — একটি লিংক, পুরো তালিকা বা লিংকসহ লেখা থেকে; লিংকের বাকি অংশ ঠিক যেমন ছিল তেমনই থাকে।" descEn="Remove tracking parameters such as utm_source, fbclid, gclid and mc_eid from one link or a whole list, leaving the rest of the address untouched." />
      <PdfBatchLayout
        hasFile={input.length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.length === 0}
        runLabelBn="লিংক পরিষ্কার করুন"
        runLabelEn="Clean links"
        busyLabelBn="পরিষ্কার হচ্ছে…"
        busyLabelEn="Cleaning…"
        noteBn="শুধু পরিচিত ট্র্যাকিং নাম সরানো হয় — পণ্যের আইডি বা খোঁজার শব্দের মতো প্যারামিটার থেকে যায়।"
        noteEn="Only known tracking names are removed. Parameters the page needs, such as a product id or a search term, are kept."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="url-cleaner-input">
              {t({ bn: 'লিংক বা লেখা', en: 'Links or text' })}
            </label>
            <textarea
              id="url-cleaner-input"
              style={{ ...inputStyle, minHeight: 180, resize: 'vertical' }}
              value={input}
              placeholder={t({ bn: 'লিংক পেস্ট করুন — প্রতি লাইনে একটি, বা লিংকসহ পুরো বার্তা…', en: 'Paste links — one per line, or a whole message with links…' })}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'প্রতি লাইনে একটি লিংক, বা লিংকসহ পুরো বার্তা — আশপাশের লেখা অপরিবর্তিত থাকে, শুধু লিংক বদলায়।',
                en: 'One link per line, or a whole message with links inside it. The surrounding text is kept, only the links change.',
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
            <p style={noteStyle}>
              {t({
                bn: 'যা সরানো হয়: সব utm ট্যাগ, fbclid, gclid, msclkid, mc_eid, HubSpot ও Matomo ট্যাগ, আর YouTube, X, Amazon ও TikTok-এর শেয়ার কোড। si বা ref-এর মতো ছোট কোড শুধু সেই সাইটেই সরানো হয় যেখানে সেটি ট্র্যাকিং বলে জানা।',
                en: 'Removed: all utm tags, fbclid, gclid, msclkid, mc_eid, HubSpot and Matomo tags, and share codes from YouTube, X, Amazon and TikTok. Short codes such as si or ref are removed only on sites where they are known to be tracking.',
              })}
            </p>
            <p style={noteStyle}>
              {t({
                bn: 'যা থেকে যায়: পথ, পণ্যের আইডি, খোঁজার শব্দ ও #অংশ — লিংকটি আগের মতোই কাজ করে।',
                en: 'Kept: the path, product ids, search terms and the #section — the link works as before.',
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
              aria-label={t({ bn: 'পরিষ্কার লিংক', en: 'Clean links' })}
              readOnly
              value={result}
              style={{ ...inputStyle, minHeight: 180, resize: 'vertical', background: '#ffffff' }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('clean-links.txt', new Blob([result], { type: 'text/plain;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লিংক পেস্ট করুন — প্রতি লাইনে একটি, বা লিংকসহ পুরো বার্তা।', en: 'Paste links into URL Cleaner. One per line, or a whole message with links inside it.' })}</li>
          <li>{t({ bn: 'সংখ্যাটি দেখুন — কতটি লিংক থেকে কতটি ট্র্যাকিং প্যারামিটার সরানো হয়েছে।', en: 'Read the count. It says how many tracking parameters were removed from how many links.' })}</li>
          <li>{t({ bn: 'পরিষ্কার লেখা কপি করুন — আশপাশের লেখা থেকে যায়, শুধু লিংক বদলায়।', en: 'Copy the clean text. The surrounding text is kept, only the links change.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'লিংকের ?-এর পরে বাড়তি অংশ — যেমন utm_source=newsletter বা fbclid=IwAR0… — সাইটকে বলে দর্শক কোথা থেকে এসেছে। এগুলো দেখতে পাওয়া পাতাটা বদলায় না, তাই সরিয়ে দিলে ছোট ও পরিষ্কার লিংক পাওয়া যায়, যা আগের মতোই কাজ করে। কিছু শেয়ার কোড লিংকটিকে শেয়ার করা অ্যাকাউন্টের সঙ্গে জুড়ে দেয় — পরিষ্কার করলে সেটাও সরে যায়।', en: 'Extra pieces added after the ? in a link, such as utm_source=newsletter or fbclid=IwAR0..., tell the site where a visitor came from. They do not change the page you see, so removing them gives a shorter, cleaner link that still works.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পরিষ্কার করলে কি লিংক ভেঙে যেতে পারে?', en: 'Could cleaning break a link?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'খুব কমই — শুধু পরিচিত ট্র্যাকিং নাম সরানো হয়। si বা ref-এর মতো ছোট কোড শুধু সেই সাইটেই সরানো হয় যেখানে সেগুলো ট্র্যাকিং বলে জানা, যেমন YouTube ও Amazon।', en: 'Rarely. Only known tracking names are removed. Short codes such as si or ref are removed only on sites where they are known to be tracking, like YouTube and Amazon.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'bit.ly-এর মতো ছোট লিংক কি বড় করে দেয়?', en: 'Does it expand short links such as bit.ly?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — তাতে লিংকটিতে যেতে হতো। শুধু ঠিকানার লেখাটাই বদলানো হয়।', en: 'No. That would mean visiting the link. Only the text of the address is changed.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'নিজের ক্যাম্পেইন ট্যাগ কি বসাতে পারব?', en: 'Can I add my own campaign tags instead?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — UTM Builder দিয়ে লিংকে ক্যাম্পেইন ট্যাগ বসান।', en: 'Yes, with the UTM Builder.' })}</p>
        </details>
      </div>
    </section>
  );
}
