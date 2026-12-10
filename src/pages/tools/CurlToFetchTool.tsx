// Eduvelto — Curl to Fetch tool UI (Developer batch, 6 Dec 2026,
// PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: curlToFetch() in src/lib/tools/curlToFetch.ts (shell-style
// tokeniser: single/double quotes, $'...' strings, backslash line
// breaks). Turns a curl command into JavaScript fetch code — method,
// headers, body, form fields, basic login, cookies, user agent. Notes
// at the end list any options fetch cannot copy. 100% in-browser; no
// request is made and nothing is sent anywhere.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { curlToFetch, type CurlNoteCode, type CurlToFetchResult } from '../../lib/tools/curlToFetch';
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

const codeStyle: CSSProperties = {
  margin: '8px 0 0',
  padding: 14,
  borderRadius: 10,
  background: 'var(--tool-primary, #0a3d2c)',
  color: 'var(--tool-cream, #f4f1e9)',
  fontSize: 13.5,
  lineHeight: 1.7,
  overflowX: 'auto',
  whiteSpace: 'pre',
  fontFamily: 'monospace',
};

const EXAMPLE_CURL = `curl -X POST https://api.example.com/users \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer abc123" \\
  -d '{"name": "Mizan", "email": "mizan@example.com"}'`;

const NOTE_BN: Record<CurlNoteCode, string> = {
  insecure: '--insecure-এর fetch-এ কোনো সমতুল্য নেই; ব্রাউজার সবসময় সার্টিফিকেট যাচাই করে।',
  'cookie-browser': 'Cookie হেডার ওয়েব পাতা থেকে দেওয়া যায় না; ব্রাউজার নিজের কুকি পাঠায়।',
  'user-agent-browser': 'User-Agent হেডার ওয়েব পাতা থেকে দেওয়া যায় না; Node.js-এ এভাবেই চলে।',
  'redirects-default': 'fetch ডিফল্টভাবে রিডাইরেক্ট অনুসরণ করে।',
  'timeout-abort': 'fetch-এ সময়সীমার অপশন নেই; setTimeout সহ AbortController ব্যবহার করুন।',
  'compressed-auto': 'কমপ্রেশন fetch নিজেই সামলায়।',
  'file-upload-formdata': 'ফাইল ফিল্ডে আসল File অবজেক্ট লাগে; ফাইল ইনপুট থেকে যুক্ত করুন।',
  'upload-file': '--upload-file-এর জন্য ফাইলটি পড়ে body হিসেবে পাঠাতে হয়।',
  'unknown-option': 'এই curl অপশনের fetch-এ কোনো সমতুল্য নেই।',
  'output-ignored': 'আউটপুট ফাইলের বদলে response মানেই যায়।',
  'verbose-ignored': 'silent/verbose শুধু curl-এর নিজের আউটপুট বদলায়।',
  'http-version-ignored': 'fetch দিয়ে HTTP সংস্করণ বাছা যায় না।',
  'fail-ignored': '--fail শুধু curl-এর exit code বদলায়।',
};

export function CurlToFetchTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<CurlToFetchResult | null>(null);
  const [prettyJson, setPrettyJson] = useState(true);
  const [style, setStyle] = useState<'async' | 'then'>('async');

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
  }

  function loadExample(): void {
    clearResults();
    setInput(EXAMPLE_CURL);
    const converted = curlToFetch(EXAMPLE_CURL, { prettyJson, style });
    if (converted) {
      setResult(converted);
      setDone(t({ bn: 'উদাহরণের curl কমান্ড থেকে fetch কোড বানানো হয়েছে।', en: 'Fetch code was built from the example curl command.' }));
    }
  }

  function handleRun(): void {
    clearResults();
    if (input.trim().length === 0) {
      setError(t({ bn: 'আগে একটি curl কমান্ড বসান — curl দিয়ে শুরু হতে হবে।', en: 'Paste a curl command first — it must start with curl.' }));
      return;
    }
    const converted = curlToFetch(input, { prettyJson, style });
    if (!converted) {
      setError(t({ bn: 'কমান্ডটি পড়া যায়নি — curl দিয়ে শুরু হচ্ছে কি না আর লিংক আছে কি না দেখুন।', en: 'The command could not be read — check that it starts with curl and has a link.' }));
      return;
    }
    setResult(converted);
    setDone(t({ bn: 'fetch কোড তৈরি — প্রজেক্টে কপি করে নিন, বা .js ফাইল হিসেবে ডাউনলোড করুন।', en: 'Fetch code ready — copy it into your project, or download it as a .js file.' }));
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="Curl থেকে Fetch" titleEn="Curl to Fetch" descBn="curl কমান্ডকে JavaScript fetch কোডে বদলান — মেথড, হেডার, বডি আর বেসিক লগিনসহ। শেলের মতো করে কোট আর লাইন-ভাঙন পড়া হয়।" descEn="Turn a curl command into JavaScript fetch code, including the method, headers, body and basic login, with quotes handled the way a shell would." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={input.trim().length === 0}
        runLabelBn="Fetch কোড বানান"
        runLabelEn="Convert to fetch"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Converting…"
        noteBn="কোনো অনুরোধ পাঠানো হয় না — শুধু কোড বানানো হয়, আপনার ব্রাউজারেই।"
        noteEn="No request is made — only code is built, in your browser."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="curl-input">
              {t({ bn: 'curl কমান্ড', en: 'curl command' })}
            </label>
            <textarea
              id="curl-input"
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical', fontFamily: 'monospace' }}
              value={input}
              placeholder={'curl https://api.example.com/users \\ \n  -H "Authorization: Bearer abc123"'}
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'পুরো কমান্ড বসান — curl দিয়ে শুরু। API ডকুমেন্টেশন আর ব্রাউজারের “Copy as cURL” থেকে এমন কমান্ড পাওয়া যায়।',
                en: 'Paste the whole command, starting with curl. API documentation and the browser’s "Copy as cURL" option both produce curl commands.',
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
            <legend style={optionLabelStyle}>{t({ bn: 'কোডের ধরন', en: 'Code style' })}</legend>
            {([
              { key: 'async', bn: 'async / await', en: 'async / await' },
              { key: 'then', bn: '.then() চেইন', en: '.then() chain' },
            ] as const).map((opt) => (
              <label key={opt.key} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
                <input type="radio" name="fetch-style" value={opt.key} checked={style === opt.key} onChange={() => setStyle(opt.key)} style={{ marginTop: 4 }} />
                <span>{t({ bn: opt.bn, en: opt.en })}</span>
              </label>
            ))}
            <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 15, lineHeight: 1.6, margin: '8px 0', cursor: 'pointer' }}>
              <input type="checkbox" checked={prettyJson} onChange={() => setPrettyJson(!prettyJson)} style={{ marginTop: 4 }} />
              <span>{t({ bn: 'JSON বডি সুন্দর করে সাজান', en: 'Pretty-print a JSON body' })}</span>
            </label>
            <p style={noteStyle}>
              {t({
                bn: 'JSON বডি হলে সেটি সম্পাদনাযোগ্য আসল অবজেক্টের JSON.stringify আকারে দেওয়া হয়।',
                en: 'A JSON body is turned into JSON.stringify of a real object you can edit.',
              })}
            </p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <pre style={codeStyle}>{result.code}</pre>
            {result.notes.length > 0 ? (
              <ul style={{ margin: '12px 0 0', paddingLeft: 20, fontSize: 14, lineHeight: 1.8 }}>
                {result.notes.map((note, idx) => (
                  <li key={`${note.code}-${idx}`}>
                    {NOTE_BN[note.code]}
                    {note.option ? ` (${note.option})` : ''}
                  </li>
                ))}
              </ul>
            ) : null}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={result.code} labelBn="কোড কপি করুন" labelEn="Copy code" />
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob('fetch-request.js', new Blob([`${result.code}\n`], { type: 'text/javascript;charset=utf-8' }))} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'কমান্ড বসান — পুরোটা, curl দিয়ে শুরু।', en: 'Paste the command into Curl to Fetch. The whole thing, starting with curl.' })}</li>
          <li>{t({ bn: 'তৈরি কোড পড়ুন — শেষের নোটগুলোতে লেখা থাকে fetch যা নকল করতে পারে না, যেমন --insecure।', en: 'Read the generated code. Notes at the end list any options that fetch cannot copy, such as --insecure.' })}</li>
          <li>{t({ bn: 'প্রজেক্টে কপি করুন — বা .js ফাইল হিসেবে ডাউনলোড করুন।', en: 'Copy it into your project. Or download it as a .js file.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'curl হলো HTTP অনুরোধ করার কমান্ড-লাইন টুল। fetch হলো ব্রাউজার, Node.js, Deno আর Bun-এ HTTP অনুরোধের স্ট্যান্ডার্ড JavaScript ফাংশন — লিংক আর মেথড, হেডার ও বডিসহ একটি অপশন অবজেক্ট নেয়। এই টুল মেথড, হেডার, অনুরোধের বডি, ফরম ফিল্ড, বেসিক লগিন, কুকি আর user agent পড়ে, আর সিঙ্গেল কোট, ডাবল কোট, $\'...\' স্ট্রিং ও ব্যাকস্ল্যাশ লাইন-ভাঙন শেলের মতো করে ভাঙে।', en: 'curl is a command-line tool for making HTTP requests. fetch is the standard JavaScript function for HTTP requests in browsers, Node.js, Deno and Bun. It takes a URL and an options object with method, headers and body. This tool reads the method, headers, request body, form fields, basic login, cookies and user agent, and it splits quotes and line continuations the way a shell does.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন curl অপশনগুলো সমর্থিত?', en: 'Which curl options are supported?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: '-X, -H, -d, --data-raw, --data-binary, --data-urlencode, --json, -F, -u, -A, -b, -e, -G আর -I। fetch-এ সমতুল্য নেই এমন অপশন নোট হিসেবে জানিয়ে দেওয়া হয়।', en: '-X, -H, -d, --data-raw, --data-binary, --data-urlencode, --json, -F, -u, -A, -b, -e, -G and -I. Options with no fetch equivalent are listed as notes.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ব্রাউজার থেকে অনুরোধটি কি চলবে?', en: 'Will the request work from a browser?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'কোডটি ঠিক, তবে ব্রাউজার CORS নিয়ম প্রয়োগ করে, আর Cookie ও User-Agent-এর মতো কিছু হেডার ওয়েব পাতা থেকে দেওয়া যায় না। Node.js 18 ও পরের সংস্করণে এভাবেই চলে।', en: 'The code is correct, but the browser applies CORS rules, and some headers, such as Cookie and User-Agent, cannot be set from a web page. It works as is in Node.js 18 and later.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আমার API কি কোথাও পাঠানো হয়?', en: 'Is my API key sent anywhere?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — রূপান্তর আপনার ব্রাউজারেই হয়, কোনো অনুরোধ পাঠানো হয় না।', en: 'No. The conversion happens in your browser and no request is made.' })}</p>
        </details>
      </div>
    </section>
  );
}
