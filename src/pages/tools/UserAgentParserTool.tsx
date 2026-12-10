// Eduvelto — User Agent Parser tool UI (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: parseUserAgent() in src/lib/tools/userAgentParser.ts (pure —
// browser, version, engine, OS, device type; self-naming crawlers are
// flagged as bots). Paste a string, or read your own browser. 100%
// in-browser; the pasted string is never sent anywhere.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import { parseUserAgent, type DeviceType, type ParsedUserAgent } from '../../lib/tools/userAgentParser';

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

const rowStyle: CSSProperties = {
  display: 'flex',
  gap: 10,
  alignItems: 'center',
  flexWrap: 'wrap',
  padding: '8px 0',
  borderTop: '1px solid var(--line)',
  fontSize: 15,
  lineHeight: 1.6,
};

const EXAMPLE_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

const deviceLabel: Record<DeviceType, { bn: string; en: string }> = {
  desktop: { bn: 'ডেস্কটপ', en: 'Desktop' },
  mobile: { bn: 'মোবাইল', en: 'Mobile' },
  tablet: { bn: 'ট্যাবলেট', en: 'Tablet' },
  bot: { bn: 'বট / ক্রলার', en: 'Bot / crawler' },
};

export function UserAgentParserTool() {
  const { t } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<ParsedUserAgent | null>(null);
  const [showEngine, setShowEngine] = useState(true);
  const [showOsVersion, setShowOsVersion] = useState(true);
  const [showRaw, setShowRaw] = useState(true);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function loadOwnBrowser(): void {
    clearResults();
    const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
    if (ua.length === 0) {
      setError(t({ bn: 'এই ব্রাউজার থেকে user agent পড়া যায়নি — নিজে বসান।', en: 'The user agent could not be read from this browser — paste it yourself.' }));
      return;
    }
    setInput(ua);
    setResult(parseUserAgent(ua));
    setDone(t({ bn: 'আপনার ব্রাউজার পড়া হয়েছে — নিচে ফল দেখুন।', en: 'Your browser was read — see the result below.' }));
  }

  function loadExample(): void {
    clearResults();
    setInput(EXAMPLE_UA);
    setResult(parseUserAgent(EXAMPLE_UA));
    setDone(t({ bn: 'উদাহরণের user agent পড়া হয়েছে — নিচে ফল দেখুন।', en: 'The example user agent was read — see the result below.' }));
  }

  function handleRun(): void {
    clearResults();
    if (input.trim().length === 0) {
      setError(t({ bn: 'আগে একটি user agent বসান, বা ‘আমার ব্রাউজার’ চাপুন।', en: 'Paste a user agent first, or press “My browser”.' }));
      return;
    }
    setResult(parseUserAgent(input));
    setDone(t({ bn: 'পড়া হয়েছে — প্রতিটি মানের পাশে আলাদা কপি বোতাম আছে।', en: 'Read — each value has its own Copy button.' }));
  }

  function field(labelBn: string, labelEn: string, value: string): { label: string; value: string } | null {
    if (value.length === 0) return null;
    return { label: t({ bn: labelBn, en: labelEn }), value };
  }

  const fields: Array<{ label: string; value: string }> = [];
  if (result) {
    const push = (f: { label: string; value: string } | null): void => {
      if (f) fields.push(f);
    };
    push(field('ব্রাউজার', 'Browser', result.browser));
    push(field('সংস্করণ', 'Version', result.browserVersion));
    if (showEngine) push(field('ইঞ্জিন', 'Engine', result.engine));
    push(field('অপারেটিং সিস্টেম', 'Operating system', result.os));
    if (showOsVersion) push(field('OS সংস্করণ', 'OS version', result.osVersion));
    push({ label: t({ bn: 'ডিভাইসের ধরন', en: 'Device type' }), value: t(deviceLabel[result.deviceType]) });
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="User Agent পার্সার" titleEn="User Agent Parser" descBn="একটি user agent স্ট্রিং পড়ে ব্রাউজার, সংস্করণ, ইঞ্জিন, অপারেটিং সিস্টেম আর ডিভাইসের ধরন বের করুন। আপনার নিজের ব্রাউজার দিয়েই শুরু হয়।" descEn="Read a user agent string to find the browser, version, engine, operating system and device type. It starts with your own browser." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="পড়ুন"
        runLabelEn="Parse"
        busyLabelBn="পড়া হচ্ছে…"
        busyLabelEn="Parsing…"
        noteBn="ব্রাউজার এখন গোপনীয়তার জন্য স্ট্রিংয়ের কিছু অংশ জমাট রাখে — তাই কোনো কোনো মান শুধুই আভাস।"
        noteEn="Browsers now freeze parts of the string for privacy, so some values are only a hint."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="ua-input">
              {t({ bn: 'User agent স্ট্রিং', en: 'User agent string' })}
            </label>
            <textarea
              id="ua-input"
              style={{ ...inputStyle, minHeight: 120, resize: 'vertical', fontFamily: 'monospace' }}
              value={input}
              placeholder="Mozilla/5.0 (Windows NT 10.0; Win64; x64) …"
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'প্রতিটি ব্রাউজার প্রতিটি অনুরোধের সঙ্গে এই লাইনটি পাঠায় — নিজেকে কী বলে পরিচয় দেয় তা জানাতে।',
                en: 'A line of text every browser sends with each request to say what it is.',
              })}
            </p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={loadOwnBrowser}>
                {t({ bn: 'আমার ব্রাউজার', en: 'My browser' })}
              </button>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'যা দেখাবে', en: 'What to show' })}</legend>
            {([
              { key: 'engine', value: showEngine, set: setShowEngine, bn: 'ইঞ্জিন দেখান', en: 'Show the engine' },
              { key: 'osVersion', value: showOsVersion, set: setShowOsVersion, bn: 'OS সংস্করণ দেখান', en: 'Show the OS version' },
              { key: 'raw', value: showRaw, set: setShowRaw, bn: 'মূল স্ট্রিং দেখান', en: 'Show the raw string' },
            ] as const).map((opt) => (
              <label key={opt.key} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
                <input type="checkbox" checked={opt.value} onChange={() => opt.set(!opt.value)} style={{ marginTop: 4 }} />
                <span>{t({ bn: opt.bn, en: opt.en })}</span>
              </label>
            ))}
            <p style={noteStyle}>
              {t({
                bn: 'সার্ভার লগ বা ভুলের রিপোর্ট থেকে বসানো স্ট্রিং দিয়ে বোঝা যায় সেটি কোন ব্রাউজার আর ডিভাইস থেকে এসেছে। নিজের নাম জানানো ক্রলার — যেমন Googlebot — বট হিসেবে চিহ্নিত হয়।',
                en: 'Paste a string from a log or an error report to see which browser and device it came from. Crawlers that name themselves, such as Googlebot, are flagged as bots.',
              })}
            </p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {result.isBot ? (
              <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)' }}>
                {t({ bn: `এটি একটি বট — ${result.botName ?? ''}।`, en: `This is a bot — ${result.botName ?? ''}.` })}
              </p>
            ) : null}
            {fields.map((f) => (
              <div key={f.label} style={rowStyle}>
                <span style={{ minWidth: 140, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)' }}>{f.label}</span>
                <span style={{ flex: 1, wordBreak: 'break-all' }}>{f.value}</span>
                <CopyButton text={f.value} />
              </div>
            ))}
            {showRaw ? (
              <p style={{ margin: '12px 0 0', fontSize: 13, lineHeight: 1.7, wordBreak: 'break-all', color: 'var(--muted)' }}>{result.raw}</p>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'টুলটি খুললেই আপনার নিজের ব্রাউজার পড়া হয় — ‘আমার ব্রাউজার’ চাপুন।', en: 'Open User Agent Parser. Your own browser is read straight away — press “My browser”.' })}</li>
          <li>{t({ bn: 'অন্য স্ট্রিং বসাতে চাইলে ডানদিকের বাক্সের লেখা পাল্টে দিন।', en: 'Paste another string if you like. Replace the text in the box.' })}</li>
          <li>{t({ bn: 'ফল পড়ুন — প্রতিটি মানের নিজের কপি বোতাম আছে।', en: 'Read the results. Each value has its own Copy button.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'User agent হলো একটি লেখার লাইন — প্রতিটি ব্রাউজার প্রতিটি অনুরোধের সঙ্গে তা পাঠায়, নিজেকে কী বলে পরিচয় দিতে। যেমন Mozilla/5.0 (Windows NT 10.0; Win64; x64)-এর পর ইঞ্জিন আর ব্রাউজারের নাম থাকে। সার্ভার আর অ্যানালিটিকস টুল এটি পড়ে ব্রাউজার আর ডিভাইস আলাদা করে।', en: 'A user agent string is a line of text every browser sends with each request to say what it is, such as Mozilla/5.0 (Windows NT 10.0; Win64; x64) followed by engine and browser names. Servers and analytics tools read it to tell browsers and devices apart.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'ব্রাউজার এখন গোপনীয়তার জন্য স্ট্রিংয়ের কিছু অংশ জমাট রাখে — তাই কোনো কোনো মান শুধুই আভাস, নিশ্চিত তথ্য নয়।', en: 'Browsers now freeze parts of the string for privacy, and the result says where that makes a value only a hint.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'Windows 10 নাকি 11 লেখা থাকে কেন?', en: 'Why does it say Windows 10 or 11?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'Windows 11-এর ব্রাউজারও এখনো “Windows NT 10.0” পাঠায়, তাই শুধু স্ট্রিং দিয়ে 10 আর 11 আলাদা করা যায় না।', en: 'Windows 11 browsers still send "Windows NT 10.0", so the string alone cannot tell them apart.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আমার Mac-এর সংস্করণ ভুল দেখায় কেন?', en: 'Why is my Mac version wrong?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'Safari আর Chrome ট্র্যাকিং কমাতে নতুন macOS-এও 10.15.7 লেখে।', en: 'Safari and Chrome report macOS 10.15.7 on newer versions of macOS to reduce tracking.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'User agent কি জাল করা যায়?', en: 'Can a user agent be faked?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ, সহজেই। নিরাপত্তার সিদ্ধান্তে কখনো এর ওপর ভরসা করবেন না।', en: 'Yes, easily. Never rely on it for security decisions.' })}</p>
        </details>
      </div>
    </section>
  );
}
