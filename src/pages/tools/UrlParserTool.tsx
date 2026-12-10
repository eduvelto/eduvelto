// Eduvelto — URL Parser tool UI (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: parseUrl() in src/lib/tools/urlParser.ts (the browser's own
// URL rules — the result is what a browser would actually request).
// Breaks a URL into protocol, host, port, path, query parameters and
// fragment, with every parameter decoded in a table. 100% in-browser;
// the pasted link is never opened or sent anywhere.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { parseUrl, urlPartsToCsv, type ParsedUrl } from '../../lib/tools/urlParser';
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

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 14,
  background: '#ffffff',
};

const thStyle: CSSProperties = {
  background: 'var(--tool-primary, #0a3d2c)',
  color: '#ffffff',
  textAlign: 'left',
  padding: '9px 12px',
  fontWeight: 700,
};

const tdStyle: CSSProperties = {
  padding: '8px 12px',
  borderTop: '1px solid var(--line)',
  verticalAlign: 'top',
  lineHeight: 1.6,
  wordBreak: 'break-all',
};

const EXAMPLE_URL = 'https://user@shop.example.com:8443/shoes?size=42&color=%C3%A9#reviews';

export function UrlParserTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<ParsedUrl | null>(null);
  const [decodeValues, setDecodeValues] = useState(true);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function loadExample(): void {
    clearResults();
    setInput(EXAMPLE_URL);
    setResult(parseUrl(EXAMPLE_URL));
    setDone(t({ bn: 'উদাহরণের লিংক ভাগ করা হয়েছে — নিচে টেবিল দেখুন।', en: 'The example link was split — see the table below.' }));
  }

  function handleRun(): void {
    clearResults();
    if (input.trim().length === 0) {
      setError(t({ bn: 'আগে একটি লিংক বসান।', en: 'Paste a link first.' }));
      return;
    }
    const parsed = parseUrl(input);
    if (!parsed) {
      setError(t({ bn: 'এটি সঠিক লিংক নয় — https:// সহ পুরো ঠিকানা বসান।', en: 'That is not a valid link — paste the full address, with https://.' }));
      return;
    }
    setResult(parsed);
    setDone(
      parsed.assumedScheme
        ? t({ bn: 'লিংক ভাগ করা হয়েছে — https:// লেখা ছিল না, তাই ধরে নেওয়া হয়েছে।', en: 'Link split — it had no https://, so that was assumed.' })
        : t({ bn: 'লিংক ভাগ করা হয়েছে — নিচে টেবিল দেখুন।', en: 'Link split — see the table below.' }),
    );
  }

  const csv = result ? urlPartsToCsv(result) : '';

  function partRows(): Array<{ label: string; value: string }> {
    if (!result) return [];
    const port = result.port === '' ? (result.defaultPort === '' ? '' : `${result.defaultPort} (${t({ bn: 'ডিফল্ট', en: 'default' })})`) : result.port;
    const rows: Array<{ label: string; value: string }> = [
      { label: t({ bn: 'প্রোটোকল', en: 'Protocol' }), value: result.protocol },
      { label: t({ bn: 'হোস্ট', en: 'Host' }), value: result.host },
      { label: t({ bn: 'পোর্ট', en: 'Port' }), value: port },
      { label: t({ bn: 'পাথ', en: 'Path' }), value: result.pathname },
      { label: t({ bn: 'কোয়েরি', en: 'Query' }), value: result.search },
      { label: t({ bn: 'ফ্র্যাগমেন্ট', en: 'Fragment' }), value: result.fragment },
    ];
    if (result.username !== '') rows.splice(1, 0, { label: t({ bn: 'ব্যবহারকারী', en: 'Username' }), value: result.username });
    return rows.filter((r) => r.value !== '');
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="URL পার্সার" titleEn="URL Parser" descBn="একটি লিংককে ভাগ করে তার প্রোটোকল, হোস্ট, পোর্ট, পাথ, কোয়েরি প্যারামিটার আর ফ্র্যাগমেন্ট দেখুন — প্রতিটি প্যারামিটার ডিকোড করে টেবিলে সাজানো হয়।" descEn="Break a URL into its protocol, host, port, path, query parameters and fragment, with every parameter decoded in a table." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="লিংক ভাগ করুন"
        runLabelEn="Parse URL"
        busyLabelBn="ভাগ করা হচ্ছে…"
        busyLabelEn="Parsing…"
        noteBn="https:// না লিখলে ধরে নেওয়া হয় — আর তা জানিয়ে দেওয়া হয়। লিংকটি কখনো খোলা হয় না।"
        noteEn="If it has no https://, that is assumed and noted. The link is never opened."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="url-input">
              {t({ bn: 'লিংক', en: 'URL' })}
            </label>
            <input
              id="url-input"
              style={{ ...inputStyle, fontFamily: 'monospace' }}
              value={input}
              placeholder="https://example.com/shoes?size=42#reviews"
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'যেমন: https://user@shop.example.com:8443/shoes?size=42#reviews — প্রোটোকল https, হোস্ট shop.example.com, পোর্ট 8443, পাথ /shoes, কোয়েরিতে size=42, ফ্র্যাগমেন্ট reviews।',
                en: 'For example: https://user@shop.example.com:8443/shoes?size=42#reviews — the protocol is https, the host is shop.example.com, the port is 8443, the path is /shoes, the query holds size=42 and the fragment is reviews.',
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
              <input type="checkbox" checked={decodeValues} onChange={() => setDecodeValues(!decodeValues)} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'ডিকোড করা মান দেখান (%20 → ফাঁকা জায়গা)', en: 'Show decoded values (%20 → space)' })}</span>
            </label>
            <p style={noteStyle}>
              {t({
                bn: 'পার্সেন্ট-এনকোড করা লেখা — যেমন %20 আর %C3%A9 — পড়ার মতো অক্ষরে দেখানো হয়। ফ্র্যাগমেন্ট সার্ভারে কখনো পাঠানো হয় না।',
                en: 'Percent-encoded text such as %20 and %C3%A9 is shown as readable characters. The fragment is never sent to the server.',
              })}
            </p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid var(--line)' }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    <th style={thStyle}>{t({ bn: 'অংশ', en: 'Part' })}</th>
                    <th style={thStyle}>{t({ bn: 'মান', en: 'Value' })}</th>
                  </tr>
                </thead>
                <tbody>
                  {partRows().map((row) => (
                    <tr key={row.label}>
                      <td style={{ ...tdStyle, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)', whiteSpace: 'nowrap' }}>{row.label}</td>
                      <td style={tdStyle}>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {result.params.length > 0 ? (
              <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid var(--line)', marginTop: 12 }}>
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>{t({ bn: 'প্যারামিটার', en: 'Parameter' })}</th>
                      <th style={thStyle}>{t({ bn: 'মান', en: 'Value' })}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.params.map((p, idx) => (
                      <tr key={`${idx}-${p.name}`}>
                        <td style={{ ...tdStyle, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)' }}>{p.name}</td>
                        <td style={tdStyle}>{decodeValues ? p.value : encodeURIComponent(p.value)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ margin: '12px 0 0', fontSize: 15 }}>{t({ bn: 'এই লিংকে কোনো কোয়েরি প্যারামিটার নেই।', en: 'This link has no query parameters.' })}</p>
            )}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={csv} labelBn="CSV কপি করুন" labelEn="Copy CSV" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('url-parts.csv', new Blob([csv], { type: 'text/csv;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লিংক বসান — https:// না থাকলে ধরে নেওয়া হয়, আর তা জানিয়ে দেওয়া হয়।', en: 'Paste a link into URL Parser. If it has no https://, that is assumed and noted.' })}</li>
          <li>{t({ bn: 'টেবিল পড়ুন — প্রতিটি কোয়েরি প্যারামিটার আলাদা সারিতে, ক্রমানুসারে, পুনরাবৃত্তিসহ।', en: 'Read the table. Each query parameter appears on its own row, in order, including repeats.' })}</li>
          <li>{t({ bn: 'কপি বা ডাউনলোড করুন — টেবিলটি CSV হিসেবে নেওয়া যায়।', en: 'Copy or download. Export the table as CSV.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'একটি লিংকের কয়েকটি অংশ থাকে — প্রোটোকল, হোস্ট, পোর্ট, পাথ, কোয়েরি আর ফ্র্যাগমেন্ট। লম্বা মার্কেটিং লিংকের ভেতরের প্রতিটি utm_ আর ক্লিক-আইডি প্যারামিটার এক সারিতে একট করে দেখা যায়। এটি ব্রাউজারের নিজের URL নিয়ম ব্যবহার করে, তাই ফলটাই ব্রাউজার আসলে যা চাইবে।', en: 'A URL has several parts — protocol, host, port, path, query and fragment. You can see every utm_ and click-ID parameter in a long marketing link, one per row. It uses the same parser as the browser, so the result is what a browser would actually request.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পোর্টে ডিফল্ট লেখা থাকে কেন?', en: 'Why does the port say default?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'লিংকে পোর্ট না থাকলে প্রোটোকলের ডিফল্ট ব্যবহৃত হয় — https-এ 443, http-এ 80।', en: 'When a URL has no port, the protocol default is used: 443 for https and 80 for http.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পুনরাবৃত্ত প্যারামিটার কি দেখায়?', en: 'Are repeated parameters shown?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — ?tag=a&tag=b লিংকে দুটো সারিই দেখায়।', en: 'Yes. A link with ?tag=a&tag=b shows both rows.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'লিংক সম্পাদনা করে আবার বানানো যায়?', en: 'Can I edit and rebuild the URL?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এখানে নয় — নতুন মান এনকোড করে লিংক বানাতে URL Encode and Decode ব্যবহার করুন।', en: 'Not here. To encode a new value for a link, use URL Encode and Decode.' })}</p>
        </details>
      </div>
    </section>
  );
}
