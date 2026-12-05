// Eduvelto — Base64 to Image tool UI (6 Dec 2026, Images batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: extractDataUrl() + decodeBase64ToBytes() +
// detectImageFormat() in src/lib/tools/base64ToImage.ts (pure — the
// real format is read from the file signature, not from the data URL
// label). Paste bare Base64, a full data URL, URL-safe Base64, or a
// snippet of HTML/CSS containing a data URL. 100% in-browser; the
// pasted text is never sent anywhere. The reverse direction is the
// Image to Base64 tool.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  BASE64_MAX_CHARS, decodeBase64ToBytes, detectImageFormat, extractDataUrl, imageFileName,
  type DetectedImageFormat,
} from '../../lib/tools/base64ToImage';
import { downloadBlob } from '../../lib/tools/pdfSample';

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

interface DecodedImage {
  name: string;
  blob: Blob;
  url: string;
  bytes: number;
  format: DetectedImageFormat;
  width: number;
  height: number;
}

export function Base64ToImageTool() {
  const { t, lang } = useLanguage();
  const [input, setInput] = useState('');
  const [fileStem, setFileStem] = useState('image');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<DecodedImage | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    if (result) URL.revokeObjectURL(result.url);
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
    if (text.length > BASE64_MAX_CHARS) {
      setError(t({ bn: 'লেখাটি অনেক বড় — ৫০ লাখ অক্ষরের মধ্যে রাখুন।', en: 'The text is too long — keep it under 5,000,000 characters.' }));
      return;
    }
    setBusy(true);
    try {
      const extracted = extractDataUrl(text);
      if (!extracted) {
        setError(t({ bn: 'এতে Base64 খুঁজে পাওয়া যায়নি — লেখাটি ঠিক আছে কি না দেখুন।', en: 'No Base64 found in this text — check the pasted text.' }));
        return;
      }
      const bytes = decodeBase64ToBytes(extracted.base64);
      const format = detectImageFormat(bytes);
      if (!format) {
        setError(t({ bn: 'লেখাটি ডিকোড হয়েছে, কিন্তু ফলটি চেনা কোনো ছবির ফরম্যাট নয় — এটি PDF, ফন্ট বা সাধারণ লেখা হতে পারে।', en: 'The text decoded correctly but the result is not a recognised image format. It may be a PDF, a font or plain text that was Base64 encoded.' }));
        return;
      }
      if (extracted.mimeHint && extracted.mimeHint !== format.mime) {
        setDone(
          t({
            bn: `লেবেলে ${extracted.mimeHint} লেখা থাকলেও বাইট দেখে বোঝা গেছে এটি ${format.format.toUpperCase()} — সঠিক এক্সটেনশন দিয়েই সংরক্ষণ করা হবে।`,
            en: `The label said ${extracted.mimeHint}, but the bytes show it is ${format.format.toUpperCase()} — it will be saved with the right extension.`,
          }),
        );
      }
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: format.mime });
      const url = URL.createObjectURL(blob);
      // Read the real dimensions for the result tiles.
      const img = new Image();
      const dims = await new Promise<{ width: number; height: number }>((resolve) => {
        img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
        img.onerror = () => resolve({ width: 0, height: 0 });
        img.src = url;
      });
      setResult({
        name: imageFileName(fileStem, format),
        blob,
        url,
        bytes: bytes.length,
        format,
        width: dims.width,
        height: dims.height,
      });
      if (!extracted.mimeHint || extracted.mimeHint === format.mime) {
        setDone(
          t({
            bn: `${format.format.toUpperCase()} ছবি ডিকোড হয়েছে — নিচে প্রিভিউ দেখে ডাউনলোড করুন।`,
            en: `${format.format.toUpperCase()} image decoded — preview it below and download.`,
          }),
        );
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'ডিকোড করা যায়নি — লেখাটি ঠিক আছে কি না দেখুন।', en: 'Could not decode — check the pasted text.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="Base64 থেকে ছবি" titleEn="Base64 to Image" descBn="Base64 লেখা বা data URL ডিকোড করে আসল ছবির ফাইল ফিরিয়ে নিন — প্রিভিউ দেখে ডাউনলোড করুন।" descEn="Decode a Base64 string or data URL back into an image file you can preview and download." />
      <PdfBatchLayout
        hasFile={input.trim().length > 0}
        onRemoveFiles={() => { setInput(''); clearResults(); }}
        onRun={() => void handleDecode()}
        runDisabled={input.trim().length === 0}
        busy={busy}
        runLabelBn="ছবি ডিকোড করুন"
        runLabelEn="Decode image"
        busyLabelBn="ডিকোড করা হচ্ছে…"
        busyLabelEn="Decoding…"
        noteBn="ফরম্যাট বাইট থেকে চেনা হয় — লেবেল ভুল থাকলেও সঠিক ফরম্যাটেই সংরক্ষণ হবে।"
        noteEn="The format is read from the bytes — even a wrong label still saves in the right format."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="base64-input">
              {t({ bn: 'Base64 লেখা বা data URL', en: 'Base64 text or data URL' })}
            </label>
            <textarea
              id="base64-input"
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical', fontFamily: 'monospace', fontSize: 13 }}
              value={input}
              placeholder="data:image/png;base64,iVBORw0KGgo…"
              onChange={(e) => { setInput(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'খালি Base64, পূর্ণ data URL, URL-safe Base64, এমনকি <img> ট্যাগ বা CSS নিয়মের ভেতরে থাকা data URL-ও চলবে। লাইনের ফাঁকা জায়গা উপেক্ষা করা হয়।',
                en: 'Bare Base64, a full data URL, URL-safe Base64, or a data URL still inside an <img> tag or CSS rule all work. Line breaks inside the text are ignored.',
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
            <label style={optionLabelStyle} htmlFor="base64-stem">
              {t({ bn: 'ফাইলের নাম (ঐচ্ছিক)', en: 'File name (optional)' })}
            </label>
            <input
              id="base64-stem"
              style={inputStyle}
              type="text"
              value={fileStem}
              onChange={(e) => setFileStem(e.target.value)}
            />
            <p style={noteStyle}>
              {t({
                bn: 'সঠিক এক্সটেনশন আপনার জন্য যোগ করে দেওয়া হবে — নামে এক্সটেনশন লেখার দরকার নেই।',
                en: 'The right extension is added for you — no need to write one in the name.',
              })}
            </p>
            <p style={noteStyle}>
              {t({
                bn: 'চেনা ফরম্যাট: PNG, JPEG, GIF, WebP, BMP, ICO, TIFF, AVIF, HEIC ও SVG — ফাইলের সিগনেচার থেকে চেনা হয়।',
                en: 'Recognised formats: PNG, JPEG, GIF, WebP, BMP, ICO, TIFF, AVIF, HEIC and SVG — identified from the file signature.',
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
              <strong>{result.name}</strong> — {result.format.format.toUpperCase()}
              {result.width > 0 ? `, ${result.width}×${result.height} px` : ''}, {(result.bytes / 1024).toFixed(1)} KB
            </p>
            {result.format.format === 'svg' ? (
              <p style={{ margin: '0 0 8px', fontSize: 14 }}>{t({ bn: 'SVG-এর প্রিভিউ দেখানো হয় না — সরাসরি ডাউনলোড করুন।', en: 'SVG files are not previewed — download the file directly.' })}</p>
            ) : (
              <img src={result.url} alt={result.name} style={{ width: '100%', maxWidth: 320, borderRadius: 8, display: 'block', marginBottom: 10 }} />
            )}
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(result.name, result.blob)} />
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
          <li>{t({ bn: 'লেখাটি বসান — অথবা “উদাহরণ দিয়ে চেষ্টা করুন” চাপুন, ছোট একটি লাল বৃত্ত দেখতে পাবেন।', en: 'Paste the text — or press Try an example to see a small red circle.' })}</li>
          <li>{t({ bn: 'ইচ্ছে হলে ফাইলের নাম দিন — সঠিক এক্সটেনশন আপনার জন্য যোগ করে দেওয়া হবে।', en: 'Name the file if you like — the right extension is added for you.' })}</li>
          <li>{t({ bn: 'ছবি ডিকোড করুন চাপুন — প্রিভিউ দেখে ফাইলটি সংরক্ষণ করুন।', en: 'Press Decode image to preview it, then save the file.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'স্টাইলশিট, ইমেইল বা API উত্তরে ছবি অনেক সময় Base64 লেখা হিসেবে গুঁজে রাখা হয়। এই টুল সেই লেখাটি ডিকোড করে আসল ছবির ফাইলটি ফিরিয়ে দেয় — যাতে প্রিভিউ দেখা যায়, সম্পাদনা করা যায়, বা সাধারণ ফাইল হিসেবে সংরক্ষণ করা যায়। data URL-এর লেবেল নয়, ফাইলের বাইটই আসল ফরম্যাট বলে দেয়। ডিকোড এই ট্যাবেই হয় — বসানো লেখা কোথাও পাঠানো হয় না। উল্টো কাজটি (ছবি থেকে Base64) করে Image to Base64 টুল।', en: 'Images are often embedded as Base64 text in a stylesheet, an email or an API response. This tool decodes that text back into the image file, so you can preview it, edit it, or save it as a normal file. The real format is read from the bytes, not from the label in the data URL. Decoding happens in this tab — the text you paste is never sent anywhere. The reverse direction (image to Base64) is the Image to Base64 tool.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '“বাইটগুলো ছবি নয়” বলছে কেন?', en: 'Why does it say the bytes are not an image?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'লেখাটি ঠিকভাবে ডিকোড হয়েছে, কিন্তু ফলটি চেনা কোনো ছবির ফরম্যাট নয়। এটি PDF, ফন্ট বা সাধারণ লেখা হতে পারে, যা Base64-এ মোড়ানো হয়েছিল।', en: 'The text decoded correctly but the result is not a recognised image format. It may be a PDF, a font or plain text that was Base64 encoded.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'data URL-এ JPEG লেখা, কিন্তু আসলে PNG হলে কী হবে?', en: 'What if the data URL says JPEG but it is a PNG?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এই টুল বাইটের কথাই শোনে — PNG হিসেবেই সংরক্ষণ হবে, সঠিক এক্সটেনশনসহ।', en: 'The tool trusts the bytes and saves it as PNG with the right extension.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'উল্টোদিকে যাওয়া যায়?', en: 'Can I go the other way?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — Image to Base64 টুল ছবিকে data URL হিসেবে এনকোড করে।', en: 'Yes, the Image to Base64 tool encodes a picture as a data URL.' })}</p>
        </details>
      </div>
    </section>
  );
}
