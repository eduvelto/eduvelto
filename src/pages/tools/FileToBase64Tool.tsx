// Eduvelto — File to Base64 tool UI (6 Dec 2026, Files batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: bytesToBase64() + formatBase64Output() in
// src/lib/tools/fileToBase64.ts; the MIME type comes from the
// browser's report for the file, or from the file's first bytes
// (fileTypeDetector.ts) when the browser does not know. Turn any
// file into Base64 text, a data URL, a CSS url() or an HTML img
// tag, ready to paste into code or email. Files up to 25 MB are
// encoded in your browser. Nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle, CopyButton } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  base64OutputSize, bytesToBase64, formatBase64Output, FILE_TO_BASE64_MAX_MB,
  type Base64OutputFormat,
} from '../../lib/tools/fileToBase64';
import { detectFileType } from '../../lib/tools/fileTypeDetector';
import { downloadBlob, formatFileSize } from '../../lib/tools/pdfSample';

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

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const outputStyle: CSSProperties = {
  width: '100%',
  minHeight: 160,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 13,
  fontFamily: 'monospace',
  resize: 'vertical',
};

const radioRowStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  marginTop: 8,
  fontSize: 15,
};

const FORMAT_LABELS: Record<Base64OutputFormat, { bn: string; en: string }> = {
  plain: { bn: 'শুধু Base64 লেখা', en: 'Plain Base64' },
  'data-url': { bn: 'Data URL', en: 'Data URL' },
  css: { bn: 'CSS url()', en: 'CSS url()' },
  html: { bn: 'HTML img ট্যাগ', en: 'HTML img tag' },
};

export function FileToBase64Tool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<Base64OutputFormat>('plain');
  const [wrap, setWrap] = useState(false);
  const [output, setOutput] = useState<string | null>(null);
  const [mime, setMime] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setOutput(null);
    setMime('');
  }

  function addFile(list: FileList | null): void {
    const picked = list?.[0];
    if (!picked) return;
    clearResults();
    setFile(picked);
  }

  function makeSample(): void {
    clearResults();
    const text = 'Hello, Eduvelto!\nThis is a sample file for the Base64 encoder.\n';
    setFile(new File([text], 'eduvelto-sample.txt', { type: 'text/plain' }));
  }

  async function handleEncode(): Promise<void> {
    clearResults();
    if (!file) return;
    if (file.size > FILE_TO_BASE64_MAX_MB * 1024 * 1024) {
      setError(t({ bn: `ফাইলটি ${FILE_TO_BASE64_MAX_MB} MB-এর বেশি — ছোট ফাইল বেছে নিন।`, en: `This file is larger than ${FILE_TO_BASE64_MAX_MB} MB — choose a smaller file.` }));
      return;
    }
    setBusy(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const detected = detectFileType(bytes);
      const mimeType = file.type || detected.detected?.mime || 'application/octet-stream';
      const base64 = bytesToBase64(bytes);
      setMime(mimeType);
      setOutput(formatBase64Output(base64, mimeType, format, file.name, wrap));
      setDone(
        t({
          bn: `${formatFileSize(file.size)} ফাইল এনকোড হয়েছে — Base64 লেখাটি ${formatFileSize(base64OutputSize(file.size))}।`,
          en: `Encoded a ${formatFileSize(file.size)} file — the Base64 text is ${formatFileSize(base64OutputSize(file.size))}.`,
        }),
      );
    } catch {
      setError(t({ bn: 'ফাইলটি এনকোড করা যায়নি — আবার চেষ্টা করুন।', en: 'The file could not be encoded — try again.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ফাইল থেকে Base64" titleEn="File to Base64" descBn="যেকোনো ফাইলকে Base64 লেখায় বদলান — data URL, CSS url() বা HTML img ট্যাগ হিসেবেও নিতে পারেন, কোড বা ইমেইলে বসানোর জন্য তৈরি।" descEn="Turn any file into Base64 text, a data URL, a CSS url() or an HTML img tag, ready to paste into code or email." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={() => { setFile(null); clearResults(); }}
        onRun={() => void handleEncode()}
        runDisabled={file === null}
        busy={busy}
        runLabelBn="Base64-এ রূপান্তর করুন"
        runLabelEn="Encode to Base64"
        busyLabelBn="এনকোড করা হচ্ছে…"
        busyLabelEn="Encoding…"
        noteBn="ফাইলটি আপনার কম্পিউটারেই এনকোড হয়, কোথাও আপলোড হয় না।"
        noteEn="The file is encoded on your computer and never uploaded."
        dropZone={
          <PdfBatchDropZone
            inputId="file-to-base64-file"
            labelBn="ফাইল এখানে ছাড়ুন"
            labelEn="Drop a file here"
            hintBn="যেকোনো ধরনের ফাইল চলবে — সর্বোচ্চ ২৫ MB।"
            hintEn="Any type works — up to 25 MB."
            accept="*/*"
            onFiles={(list) => addFile(list)}
            below={
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={makeSample}>
                  {t({ bn: 'নমুনা ফাইল দিয়ে চেষ্টা করুন', en: 'Try with a sample file' })}
                </button>
              </div>
            }
          />
        }
        options={
          <>
            <span style={optionLabelStyle}>{t({ bn: 'আউটপুটের ধরন', en: 'Output format' })}</span>
            <div style={radioRowStyle} role="radiogroup" aria-label={t({ bn: 'আউটপুটের ধরন', en: 'Output format' })}>
              {(Object.keys(FORMAT_LABELS) as Base64OutputFormat[]).map((key) => (
                <label key={key}>
                  <input
                    type="radio"
                    name="base64-format"
                    checked={format === key}
                    onChange={() => { setFormat(key); clearResults(); }}
                    style={{ marginRight: 8 }}
                  />
                  {t(FORMAT_LABELS[key])}
                </label>
              ))}
            </div>
            {format === 'plain' ? (
              <label style={{ ...optionLabelStyle, marginTop: 14 }}>
                <input
                  type="checkbox"
                  checked={wrap}
                  onChange={(e) => { setWrap(e.target.checked); clearResults(); }}
                  style={{ marginRight: 8 }}
                />
                {t({ bn: 'প্রতি ৭৬ অক্ষরে লাইন ভাঙুন (ইমেইলের নিয়ম)', en: 'Wrap at 76 characters (as email expects)' })}
              </label>
            ) : null}
            <p style={noteStyle}>
              {t({
                bn: 'Data URL-এ যে MIME ধরন বসে, সেটি ব্রাউজার যেটি জানায় সেটিই — ব্রাউজার না জানলে ফাইলের প্রথম বাইট থেকে চেনা ধরন বসে।',
                en: 'The MIME type in the data URL is the one your browser reports for the file, or the type detected from its first bytes if the browser does not know.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {output !== null ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {mime ? <p style={{ margin: '0 0 8px', fontSize: 14 }}>MIME: {mime}</p> : null}
            <textarea style={outputStyle} readOnly value={output} aria-label={t({ bn: 'Base64 আউটপুট', en: 'Base64 output' })} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={output} labelBn="কপি করুন" labelEn="Copy" />
            </div>
            <div style={{ marginTop: 14 }}>
              <RewardedAdButton
                lang={lang}
                onFreeDownload={() => downloadBlob(`${file?.name ?? 'file'}.base64.txt`, new Blob([output], { type: 'text/plain' }))}
              />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'ফাইলটি ড্রপ জোনে ছাড়ুন — যেকোনো ধরন চলবে।', en: 'Drop a file into File to Base64. Any type works.' })}</li>
          <li>{t({ bn: 'আউটপুট বেছে নিন — শুধু Base64, data URL, CSS url() বা HTML img ট্যাগ। শুধু Base64 চাইলে ৭৬ অক্ষরে লাইন ভাঙা যায়, যেমনটা ইমেইল চায়।', en: 'Choose the output. Plain Base64, a data URL, a CSS url() or an HTML img tag. Plain Base64 can be wrapped at 76 characters, as email expects.' })}</li>
          <li>{t({ bn: '“Base64-এ রূপান্তর করুন” চাপুন — তারপর কপি করুন বা টেক্সট ফাইল হিসেবে ডাউনলোড করুন।', en: 'Press Encode to Base64, then copy or download the text.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'Base64 হলো বাইনারি ডেটা লেখার একটি উপায় — শুধু ৬৪টি নিরাপদ অক্ষর (A থেকে Z, a থেকে z, 0 থেকে 9, + আর /) দিয়ে। এতে ডেটা প্রায় এক-তৃতীয়াংশ বড় হয়, কিন্তু শুধু লেখা চলে এমন পথে — যেমন JSON, CSS বা ইমেইল — ফাইল পাঠানো যায়। Data URL হলো Base64-এর সামনে data:image/png;base64,-এর মতো একটি উপসর্গ, যা ব্রাউজারকে বলে দেয় ডেটাটি কী — তাই ফাইলের লিংকের জায়গায় এটি বসানো যায়। ছোট ছবি সরাসরি CSS বা HTML-এ গুঁজে দিলে আলাদা অনুরোধ বাঁচে, আর অনেক API সংযুক্তি শুধু JSON-এর ভেতরে Base64 লেখা হিসেবেই নেয়।', en: 'Base64 is a way of writing binary data using only 64 safe characters (A to Z, a to z, 0 to 9, + and /). It makes data about a third larger but lets it travel through text-only channels. A data URL is Base64 with a prefix such as data:image/png;base64, that tells a browser what the data is, so it can be used anywhere a link to a file would go. Embedding a small image straight into CSS or HTML saves a separate request, and many APIs accept attachments only as Base64 strings inside JSON.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফলাফল ফাইলের চেয়ে বড় কেন?', en: 'Why is the result bigger than the file?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'Base64 প্রতি তিন বাইটে চারটি অক্ষর ব্যবহার করে — তাই লেখাটি প্রায় ৩৩ শতাংশ বড় হয়।', en: 'Base64 uses four characters for every three bytes, so the text is about 33 percent larger.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'Data URL-এ কোন MIME ধরন বসে?', en: 'Which MIME type goes in the data URL?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ব্রাউজার ফাইলটির জন্য যেটি জানায় সেটি — ব্রাউজার না জানলে ফাইলের প্রথম বাইট থেকে চেনা ধরনটি বসে।', en: 'The type your browser reports for the file, or the type detected from its first bytes if the browser does not know.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আবার ফাইলে ফেরত নেওয়া যায়?', en: 'How do I turn it back into a file?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'Base64 to File টুল ব্যবহার করুন।', en: 'Use Base64 to File.' })}</p>
        </details>
      </div>
    </section>
  );
}
