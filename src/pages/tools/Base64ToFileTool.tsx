// Eduvelto — Base64 to File tool UI (6 Dec 2026, Files batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: decodeBase64ToFile() in src/lib/tools/base64ToFile.ts
// (reuses decodeBase64ToBytes() from base64ToImage.ts and the
// magic-bytes detector in fileTypeDetector.ts). Paste Base64 or a
// data URL and get the original file back, with its real type
// detected so it gets the right extension. Images are previewed.
// 100% in-browser; decoding happens in this tab.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { decodeBase64ToFile, BASE64_TO_FILE_MAX_CHARS, type DecodedFile } from '../../lib/tools/base64ToFile';
import { downloadBlob, formatFileSize } from '../../lib/tools/pdfSample';

/** A 1x1 red PNG, for the "Try an example" button. */
const EXAMPLE_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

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
  color: '#0a3d2c',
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

interface DecodedResult extends DecodedFile {
  blob: Blob;
  url: string | null;
  width: number;
  height: number;
}

export function Base64ToFileTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [fileStem, setFileStem] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<DecodedResult | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    if (result?.url) URL.revokeObjectURL(result.url);
    setResult(null);
  }

  function loadExample(): void {
    clearResults();
    setInput(`data:image/png;base64,${EXAMPLE_BASE64}`);
    setFileStem('red-dot');
  }

  async function handleDecode(): Promise<void> {
    clearResults();
    const text = input.trim();
    if (text.length === 0) {
      setError(t({ bn: 'আগে Base64 লেখা বা data URL বসান।', en: 'Paste a Base64 string or data URL first.' }));
      return;
    }
    if (text.length > BASE64_TO_FILE_MAX_CHARS) {
      setError(t({ bn: 'লেখাটি অনেক বড় — ৫০ লাখ অক্ষরের মধ্যে রাখুন।', en: 'The text is too long — keep it under 5,000,000 characters.' }));
      return;
    }
    setBusy(true);
    try {
      const decoded = decodeBase64ToFile(text, fileStem);
      const mime = decoded.detected?.mime ?? decoded.mimeHint ?? 'application/octet-stream';
      const blob = new Blob([decoded.bytes.buffer as ArrayBuffer], { type: mime });
      let url: string | null = null;
      let width = 0;
      let height = 0;
      const isImage = decoded.detected?.category === 'image' && decoded.detected.id !== 'svg';
      if (isImage) {
        const objectUrl = URL.createObjectURL(blob);
        url = objectUrl;
        const img = new Image();
        const dims = await new Promise<{ width: number; height: number }>((resolve) => {
          img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
          img.onerror = () => resolve({ width: 0, height: 0 });
          img.src = objectUrl;
        });
        width = dims.width;
        height = dims.height;
      }
      setResult({ ...decoded, blob, url, width, height });
      setDone(
        t({
          bn: decoded.detected
            ? `${decoded.detected.label} পাওয়া গেছে — ${formatFileSize(decoded.bytes.length)}।`
            : `${formatFileSize(decoded.bytes.length)} ডিকোড হয়েছে — ধরন চেনা যায়নি, তাই .bin এক্সটেনশন দেওয়া হয়েছে।`,
          en: decoded.detected
            ? `${decoded.detected.label} decoded — ${formatFileSize(decoded.bytes.length)}.`
            : `${formatFileSize(decoded.bytes.length)} decoded — the type could not be detected, so it was saved with a .bin extension.`,
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'ডিকোড করা যায়নি — লেখাটি ঠিক আছে কি না দেখুন।', en: 'Could not decode — check the pasted text.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="Base64 থেকে ফাইল" titleEn="Base64 to File" descBn="Base64 লেখা বা data URL ডিকোড করে আসল ফাইলটি ফিরিয়ে নিন — বাইট থেকে চেনা আসল ধরন অনুযায়ী সঠিক এক্সটেনশনসহ।" descEn="Paste Base64 or a data URL and get the original file back, with its real type detected so it gets the right extension." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={() => void handleDecode()}
        runDisabled={input.trim().length === 0}
        busy={busy}
        runLabelBn="ফাইল তৈরি করুন"
        runLabelEn="Make the file"
        busyLabelBn="ডিকোড করা হচ্ছে…"
        busyLabelEn="Decoding…"
        noteBn="ডিকোড এই ট্যাবেই হয় — বসানো লেখা কোথাও পাঠানো হয় না।"
        noteEn="Decoding happens in this tab — the text you paste is never sent anywhere."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="base64-to-file-input">
              {t({ bn: 'Base64 লেখা বা data URL', en: 'Base64 text or data URL' })}
            </label>
            <textarea
              id="base64-to-file-input"
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical', fontFamily: 'monospace', fontSize: 13 }}
              value={input}
              placeholder="data:image/png;base64,iVBORw0KGgo…"
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'খালি Base64, পূর্ণ data URL, URL-safe Base64 — প্যাডিং থাকুক বা না থাকুক, লাইন ভাঙা থাকুক বা না থাকুক — সব চলবে। ;base64 ছাড়া data URL-এ শতাংশ-এনকোড করা লেখাও ডিকোড হয়।',
                en: 'Bare Base64, a full data URL, URL-safe Base64 — with or without padding and line breaks. Data URLs without ;base64 hold percent-encoded text and are decoded too.',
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
            <label style={optionLabelStyle} htmlFor="base64-to-file-stem">
              {t({ bn: 'ফাইলের নাম (ঐচ্ছিক)', en: 'File name (optional)' })}
            </label>
            <input
              id="base64-to-file-stem"
              style={inputStyle}
              type="text"
              value={fileStem}
              placeholder="decoded"
              onChange={(e) => setFileStem(e.target.value)}
            />
            <p style={noteStyle}>
              {t({
                bn: 'খালি রাখলে ফাইলটির নাম হবে decoded — ডিকোড করা বাইট থেকে চেনা সঠিক এক্সটেনশন যোগ করে দেওয়া হবে।',
                en: 'Leave it empty to call it decoded, with the detected extension added.',
              })}
            </p>
            <p style={noteStyle}>
              {t({
                bn: 'আপনি নামে সঠিক এক্সটেনশন লিখে দিলেও চলবে — ধরন চেনা না গেলে .bin এক্সটেনশন দেওয়া হয়।',
                en: 'Give it a name with the right extension if you know what it is — when the type cannot be detected the file is saved with a .bin extension.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && result ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <p style={{ margin: '0 0 8px', fontSize: 15 }}>
              <strong>{result.suggestedName}</strong>
              {result.width > 0 ? `, ${result.width}×${result.height} px` : ''}
              {result.mimeHint && result.detected && result.mimeHint !== result.detected.mime ? (
                <span> — {t({ bn: `লেবেলে ${result.mimeHint} লেখা ছিল, কিন্তু বাইট দেখে বোঝা গেছে এটি ${result.detected.label}`, en: `the label said ${result.mimeHint}, but the bytes show it is ${result.detected.label}` })}</span>
              ) : null}
            </p>
            {result.url ? (
              <img src={result.url} alt={result.suggestedName} style={{ width: '100%', maxWidth: 320, borderRadius: 8, display: 'block', marginBottom: 10 }} />
            ) : null}
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(result.suggestedName, result.blob)} />
          </div>
        ) : done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'লেখাটি বসান — অথবা “উদাহরণ দিয়ে চেষ্টা করুন” চাপুন, ছোট একটি লাল বৃত্ত দেখতে পাবেন।', en: 'Paste the text into Base64 to File. Try the example to decode a small PNG image.' })}</li>
          <li>{t({ bn: 'ইচ্ছে হলে ফাইলের নাম দিন — খালি রাখলে নাম হবে decoded, আর চেনা এক্সটেনশন যোগ করে দেওয়া হবে।', en: 'Name the file if you like. Leave it empty to call it decoded, with the detected extension added.' })}</li>
          <li>{t({ bn: '“ফাইল তৈরি করুন” চাপুন — নিচে আকার আর চেনা ধরন দেখে ফাইলটি সংরক্ষণ করুন।', en: 'Make the file and download it. The note shows the size and the detected type.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'API-এর উত্তর, লগ বা ইমেইলের ভেতরে অনেক সময় সংযুক্তি Base64 লেখা হিসেবে গুঁজে থাকে। এই টুল সেই লেখাটি ডিকোড করে আসল ফাইলটি ফিরিয়ে দেয় — যাতে সেটি খোলা যায়, সম্পাদনা করা যায়, বা সাধারণ ফাইল হিসেবে সংরক্ষণ করা যায়। আসল ধরন ডিকোড করা বাইটের সিগনেচার থেকে চেনা হয় — তাই লেখায় কোনো ইঙ্গিত না থাকলেও PDF .pdf হিসেবেই সংরক্ষণ হয়। ছবি হলে প্রিভিউও দেখা যায়। উল্টো কাজটি (ফাইল থেকে Base64) করে File to Base64 টুল।', en: 'Base64 to File decodes Base64 text or a data URL back into the original file and downloads it. The real type is detected from the decoded bytes, so the file gets the right extension even when the text gives no hint. Images are previewed. The reverse direction (file to Base64) is the File to Base64 tool.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '“এই অক্ষরটি Base64 নয়” বলছে কেন?', en: 'Why does it say a character is not Base64?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'লেখায় Base64 বর্ণমালার বাইরের কিছু আছে — অনেক সময় ভুল করে কপি করা উদ্ধৃতি চিহ্ন বা কমা। বার্তায় তার অবস্থান বলে দেওয়া হয়।', en: 'The text contains something outside the Base64 alphabet, often a quote or comma copied by accident. The message gives its position.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ধরন চেনা না গেলে কী হবে?', en: 'What if the type cannot be detected?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ফাইলটি .bin এক্সটেনশন দিয়ে সংরক্ষণ হয়। আপনি কী ধরনের ফাইল তা জানলে নামে সঠিক এক্সটেনশন লিখে দিন।', en: 'The file is saved with a .bin extension. Give it a name with the right extension if you know what it is.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কত বড় লেখা চলবে?', en: 'Is there a size limit?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'পাতায় অনেক লম্বা লেখা বসানোই আসল সীমা — ল্যাপটপে কয়েক কোটি বাইটের লেখাও সাধারণত চলে।', en: 'Pasting very long text into a page is the main limit; tens of megabytes usually work on a laptop.' })}</p>
        </details>
      </div>
    </section>
  );
}
