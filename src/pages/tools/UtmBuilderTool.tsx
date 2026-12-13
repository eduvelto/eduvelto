// Eduvelto — UTM Builder tool UI (Social batch, 6 Dec 2026,
// PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: buildUtmUrl() in src/lib/tools/utmBuilder.ts (five standard
// tags; existing utm tags replaced, other parameters and the #section
// kept; values lowercased with underscores by default). The tagged
// link updates as you type, and the Run button re-applies it. To
// remove tags later, use the URL Cleaner. 100% in-browser; the link
// is never opened or sent anywhere.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildUtmUrl, type BuildUtmResult } from '../../lib/tools/utmBuilder';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: 'var(--error)',
  fontSize: 14,
};

const optionLabelStyle: CSSProperties = {
  display: 'block',
  margin: '12px 0 4px',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--brand-green)',
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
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

const checkboxRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 10,
  marginTop: 14,
  minHeight: 44,
  fontSize: 14,
  lineHeight: 1.6,
  color: 'var(--heading)',
  cursor: 'pointer',
};

// 20px box with a mid-green accent: the native 13px box was hard to
// tap and its tick vanished against the dark card (13 Dec 2026 QA).
const checkboxStyle: CSSProperties = {
  width: 20,
  height: 20,
  flex: '0 0 auto',
  marginTop: 2,
  accentColor: '#1a7f64',
  cursor: 'pointer',
};

export function UtmBuilderTool() {
  const { t, lang } = useLanguage();
  const [url, setUrl] = useState('');
  const [source, setSource] = useState('');
  const [medium, setMedium] = useState('');
  const [campaign, setCampaign] = useState('');
  const [term, setTerm] = useState('');
  const [content, setContent] = useState('');
  const [normalize, setNormalize] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);

  function errorText(code: NonNullable<BuildUtmResult['error']>): string {
    if (code === 'url-required') return t({ bn: 'আগে পাতার ঠিকানা লিখুন।', en: 'Enter the page address first.' });
    if (code === 'url-invalid') return t({ bn: 'ঠিকানাটি ঠিক নয় — আবার দেখুন।', en: 'That address does not look right — check it again.' });
    return t({ bn: 'সোর্স লিখুন — অ্যানালিটিক্সের জন্য এটাই সবচেয়ে দরকারি।', en: 'Enter a source — that is the one analytics needs most.' });
  }

  function compute(): void {
    const out = buildUtmUrl({ url, source, medium, campaign, term, content }, normalize);
    if (out.url === null) {
      setError(errorText(out.error ?? 'url-invalid'));
      setResult(null);
    } else {
      setError(null);
      setResult(out.url);
    }
  }

  function clearResults(): void {
    setError(null);
    setResult(null);
  }

  function loadExample(): void {
    setUrl('https://example.com/offer');
    setSource('newsletter');
    setMedium('email');
    setCampaign('summer-sale');
    setTerm('');
    setContent('top-link');
    setNormalize(true);
    clearResults();
  }

  function handleRun(): void {
    compute();
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ইউটিএম বিল্ডার" titleEn="UTM Builder" descBn="ক্যাম্পেইন লিংক বানান — utm_source, utm_medium, utm_campaign, utm_term ও utm_content সহ, Google Analytics ও অন্যান্য টুলের জন্য তৈরি।" descEn="Build a campaign link with utm_source, utm_medium, utm_campaign, utm_term and utm_content, ready for Google Analytics and other tools." />
      <PdfBatchLayout
        hasFile={url.length > 0}
        onRemoveFiles={() => { setUrl(''); setSource(''); setMedium(''); setCampaign(''); setTerm(''); setContent(''); clearResults(); }}
        removeLabelBn="মুছুন"
        removeLabelEn="Clear"
        onRun={handleRun}
        runDisabled={url.length === 0}
        runLabelBn="ট্যাগ করা লিংক বানান"
        runLabelEn="Build tagged link"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Building…"
        noteBn="পুরোনো utm ট্যাগ বদলে যায়, পাতার নিজের প্যারামিটার ও #অংশ থেকে যায়।"
        noteEn="Old utm tags are replaced, while the page's own parameters and #section stay in place."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="utm-builder-url">
              {t({ bn: 'পাতার ঠিকানা', en: 'Page address' })}
            </label>
            <input
              id="utm-builder-url"
              style={inputStyle}
              type="text"
              inputMode="url"
              autoComplete="off"
              aria-invalid={error !== null}
              aria-describedby={error ? 'utm-builder-error' : undefined}
              value={url}
              placeholder="https://example.com/offer"
              onChange={(e) => { setUrl(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'https:// সহ বা ছাড়া — দুটোই চলবে।',
                en: 'With or without https://.',
              })}
            </p>
            <label style={optionLabelStyle} htmlFor="utm-builder-source">
              {t({ bn: 'সোর্স (utm_source) *', en: 'Source (utm_source) *' })}
            </label>
            <input
              id="utm-builder-source"
              style={inputStyle}
              type="text"
              autoComplete="off"
              required
              aria-describedby={error ? 'utm-builder-error' : undefined}
              value={source}
              placeholder="newsletter"
              onChange={(e) => { setSource(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="utm-builder-medium">
              {t({ bn: 'মাধ্যম (utm_medium)', en: 'Medium (utm_medium)' })}
            </label>
            <input
              id="utm-builder-medium"
              style={inputStyle}
              type="text"
              value={medium}
              placeholder="email"
              onChange={(e) => { setMedium(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="utm-builder-campaign">
              {t({ bn: 'ক্যাম্পেইন (utm_campaign)', en: 'Campaign (utm_campaign)' })}
            </label>
            <input
              id="utm-builder-campaign"
              style={inputStyle}
              type="text"
              value={campaign}
              placeholder="summer-sale"
              onChange={(e) => { setCampaign(e.target.value); clearResults(); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <>
            <label style={optionLabelStyle} htmlFor="utm-builder-term">
              {t({ bn: 'টার্ম (utm_term) — ঐচ্ছিক', en: 'Term (utm_term) — optional' })}
            </label>
            <input
              id="utm-builder-term"
              style={inputStyle}
              type="text"
              value={term}
              placeholder="paid keyword"
              onChange={(e) => { setTerm(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="utm-builder-content">
              {t({ bn: 'কনটেন্ট (utm_content) — ঐচ্ছিক', en: 'Content (utm_content) — optional' })}
            </label>
            <input
              id="utm-builder-content"
              style={inputStyle}
              type="text"
              value={content}
              placeholder="top-link"
              onChange={(e) => { setContent(e.target.value); clearResults(); }}
            />
            <label style={checkboxRowStyle}>
              <input
                type="checkbox"
                style={checkboxStyle}
                checked={normalize}
                onChange={(e) => { setNormalize(e.target.checked); clearResults(); }}
              />
              <span>
                {t({
                  bn: 'ছোট হাতের অক্ষর ও আন্ডারস্কোর ব্যবহার করুন — "Email" ও "email" রিপোর্টে আলাদা সোর্স হয়ে যাবে না।',
                  en: 'Lower case and underscores — so "Email" and "email" do not become two sources in your reports.',
                })}
              </span>
            </label>
            <p style={noteStyle}>
              {t({
                bn: 'সোর্সই অ্যানালিটিক্সের সবচেয়ে দরকারি ঘর। মাধ্যম ও ক্যাম্পেইন জোর দিয়ে সুপারিশ করা হয়। টার্ম ও কনটেন্ট ঐচ্ছিক।',
                en: 'Source is the one analytics needs most. Medium and campaign are strongly recommended. Term and content are optional.',
              })}
            </p>
          </>
        }
      >
        {error ? <p id="utm-builder-error" style={errorStyle} role="alert">{error}</p> : null}
        {result !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>
              {t({ bn: 'ট্যাগ করা লিংক তৈরি — কপি করে পেস্ট করুন।', en: 'Tagged link ready — copy and paste it.' })}
            </p>
            <textarea
              aria-label={t({ bn: 'ট্যাগ করা লিংক', en: 'Tagged link' })}
              readOnly
              value={result}
              style={{ ...inputStyle, minHeight: 90, resize: 'vertical' }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result} />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('utm-link.txt', new Blob([result], { type: 'text/plain;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'পাতার ঠিকানা লিখুন — https:// সহ বা ছাড়া।', en: 'Enter the page address in UTM Builder. With or without https://.' })}</li>
          <li>{t({ bn: 'সোর্স, মাধ্যম ও ক্যাম্পেইন পূরণ করুন — লিংক আলাদা করতে চাইলে টার্ম বা কনটেন্ট যোগ করুন।', en: 'Fill in source, medium and campaign. Add a term or content label if you need to tell links apart.' })}</li>
          <li>{t({ bn: 'ট্যাগ করা লিংক কপি করুন — লিখতে লিখতেই এটি আপডেট হয়। পরে ট্যাগ সরাতে URL Cleaner ব্যবহার করুন।', en: 'Copy the tagged link. It updates as you type. To remove tags later, use the URL Cleaner.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'লিংকে পাঁচটি মানক লেবেল বসে: utm_source (কোথা থেকে, যেমন newsletter), utm_medium (কী ধরনের, যেমন email), utm_campaign (কোন প্রচারণা), utm_term (পেইড কিওয়ার্ড) ও utm_content (বার্তার কোন লিংক)। Google Analytics ও বেশিরভাগ অ্যানালিটিক্স টুল এগুলো পড়ে। প্রতিটি লিংকে ট্যাগ দিলে রিপোর্টে প্রতিটি নিউজলেটার, পোস্ট বা বিজ্ঞাপন থেকে আসা ভিজিট আলাদা করে দেখা যায়।', en: 'Five standard labels are added to a link: utm_source (where, such as newsletter), utm_medium (what kind, such as email), utm_campaign (which promotion), utm_term (a paid keyword) and utm_content (which link in a message). Google Analytics and most other analytics tools read them.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন ঘরগুলো আবশ্যক?', en: 'Which fields are required?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'সোর্সই অ্যানালিটিক্সের সবচেয়ে দরকারি। মাধ্যম ও ক্যাম্পেইন জোর দিয়ে সুপারিশ করা হয়। টার্ম ও কনটেন্ট ঐচ্ছিক।', en: 'Source is the one analytics needs most. Medium and campaign are strongly recommended. Term and content are optional.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'নিজের সাইটের ভেতরের লিংকেও কি ট্যাগ দেব?', en: 'Should I tag links to my own site from my own site?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — ভেতরের লিংকে ট্যাগ দিলে অনেক অ্যানালিটিক্স টুলে নতুন সেশন শুরু হয়, আর দর্শক আসলে কোথা থেকে এসেছে তা লুকিয়ে যায়। বাইরে থেকে আসা লিংকে ট্যাগ দিন।', en: 'No. Tags on internal links start a new session in many analytics tools and hide where the visitor really came from. Use them on links from outside.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এতে কি লিংক ছোট হয়?', en: 'Does this shorten the link?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — এতে শুধু ট্যাগ যোগ হয়। ছোট সংস্করণ চাইলে পরে যেকোনো লিংক শর্টেনার ব্যবহার করুন।', en: 'No. It only adds the tags. Use any link shortener afterwards if you want a short version.' })}</p>
        </details>
      </div>
    </section>
  );
}
