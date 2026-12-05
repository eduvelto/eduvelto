// Eduvelto — HEIC to WebP tool UI (6 Dec 2026, Images batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: convertHeicToWebp() in src/lib/tools/heicConvert.ts
// (heic2any 0.0.4, libheif WebAssembly, lazy). WebP is the compact
// web format: smaller files than PNG/JPG for websites and apps, keeps
// transparency, and takes a quality slider (40–100 on this page).
// The photo never leaves the device. Real conversion is verified in
// a live browser (Playwright) — heic2any needs `window` at import
// time and cannot run in Node.
import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { HEIC_CONVERT_MAX_MB, convertHeicToWebp, heicOutputFileName } from '../../lib/tools/heicConvert';
import { isHeicFile } from '../../lib/tools/heicToJpg';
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
  color: '#0a3d2c',
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

export function HeicToWebpTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.85);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const urlRef = useRef<string | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setDims(null);
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setResultUrl(null);
    setResultBlob(null);
  }

  function handleFile(next: File | null): void {
    clearResults();
    if (!next) {
      setFile(null);
      return;
    }
    if (!isHeicFile(next, next.name)) {
      setFile(null);
      setError(t({ bn: 'শুধু HEIC/HEIF ছবি চলবে — .heic বা .heif ফাইল বাছুন।', en: 'Only HEIC/HEIF photos work — choose a .heic or .heif file.' }));
      return;
    }
    if (next.size > HEIC_CONVERT_MAX_MB * 1024 * 1024) {
      setFile(null);
      setError(t({ bn: 'ছবিটি ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'The photo is over 10 MB — choose a smaller photo.' }));
      return;
    }
    setFile(next);
  }

  function removeFiles(): void {
    setFile(null);
    clearResults();
  }

  async function handleConvert(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const blob = await convertHeicToWebp(file, quality);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setResultUrl(url);
      setResultBlob(blob);
      setResultBytes(blob.size);
      const img = new Image();
      const size = await new Promise<{ width: number; height: number }>((resolve, reject) => {
        img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
        img.onerror = () => reject(new Error('unreadable'));
        img.src = url;
      });
      setDims(size);
      setDone(
        t({
          bn: `WebP তৈরি হয়েছে — আসল ছবির তুলনায় ফাইল ছোট হয়েছে।`,
          en: `WebP created — a smaller file than the original photo.`,
        }),
      );
    } catch {
      setError(t({ bn: 'রূপান্তর করা যায়নি — ছবিটি নষ্ট হতে পারে বা HEIC নয়। আবার চেষ্টা করুন।', en: 'Could not convert — the photo may be corrupt or not a HEIC file. Please try again.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="এইচইআইসি থেকে ওয়েবপি" titleEn="HEIC to WebP" descBn="আইফোনের HEIC ছবিকে ছোট WebP ছবিতে রূপান্তর করুন — ওয়েবসাইট ও অ্যাপের জন্য, কোয়ালিটি নিজের মতো করে।" descEn="Convert iPhone HEIC photos to smaller WebP images for websites and apps. Choose the quality, and never upload the originals." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleConvert()}
        runDisabled={file === null}
        busy={busy}
        runLabelBn="WebP-তে রূপান্তর করুন"
        runLabelEn="Convert to WebP"
        busyLabelBn="রূপান্তর করা হচ্ছে…"
        busyLabelEn="Converting…"
        noteBn="বেশি কোয়ালিটিতে বেশি বিস্তারিত থাকে, ফাইলও বড় হয়।"
        noteEn="Higher values keep more detail and create larger files."
        dropZone={
          <PdfBatchDropZone
            inputId="heic-webp-file"
            labelBn="HEIC ছবি এখানে ছাড়ুন"
            labelEn="Drop your HEIC photo here"
            hintBn="একটি .heic বা .heif ফাইল, সর্বোচ্চ ১০ MB। ছবি আপনার ডিভাইসেই ডিকোড হয় — কোথাও আপলোড হয় না।"
            hintEn="One .heic or .heif file, at most 10 MB. The photo is decoded on your device — nothing is uploaded."
            accept=".heic,.heif,image/heic,image/heif"
            onFiles={(list) => handleFile(list[0] ?? null)}
            below={
              file ? (
                <p style={{ ...noteStyle, marginTop: 12 }}>{t({ bn: 'ফাইল: ', en: 'File: ' })}{file.name} — {(file.size / 1024).toFixed(1)} KB</p>
              ) : null
            }
          />
        }
        options={
          <>
            <label style={optionLabelStyle} htmlFor="heic-webp-quality">
              {t({ bn: 'WebP কোয়ালিটি', en: 'WebP quality' })} — {Math.round(quality * 100)}%
            </label>
            <input
              id="heic-webp-quality"
              style={{ width: '100%' }}
              type="range"
              min={40}
              max={100}
              value={Math.round(quality * 100)}
              onChange={(e) => setQuality(Number(e.target.value) / 100)}
            />
            <p style={noteStyle}>
              {t({
                bn: 'WebP ছোট ওয়েব ফরম্যাট — স্বচ্ছতা ধরে রাখতে পারে, আবার কোয়ালিটিও বেছে নেওয়া যায়। ৪০–১০০-এর মধ্যে স্লাইডার ঘোরান।',
                en: 'WebP is a compact web format that can keep transparency and lets you choose the quality. Move the quality slider between 40 and 100.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && resultUrl && resultBlob && file ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <p style={{ margin: '0 0 8px', fontSize: 15 }}>
              <strong>{heicOutputFileName(file.name, 'webp')}</strong> — {(resultBytes / 1024).toFixed(1)} KB
              {dims ? `, ${dims.width}×${dims.height} px` : ''}
            </p>
            <img src={resultUrl} alt={heicOutputFileName(file.name, 'webp')} style={{ width: '100%', maxWidth: 320, borderRadius: 8, display: 'block', marginBottom: 10 }} />
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(heicOutputFileName(file.name, 'webp'), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'HEIC ছবিটি ছাড়ুন — .heic বা .heif ফাইল।', en: 'Drop your HEIC file — a .heic or .heif photo.' })}</li>
          <li>{t({ bn: 'WebP আউটপুট ঠিক আছে কি না দেখুন — এই পাতায় WebP-ই নির্ধারিত।', en: 'Check the WebP output — WebP is the selected output for this page.' })}</li>
          <li>{t({ bn: 'কোয়ালিটি স্লাইডার ৪০–১০০-এর মধ্যে ঘোরান — বেশি মান মানে বেশি বিস্তারিত, বড় ফাইল।', en: 'Set quality if available — move the quality slider between 40 and 100. Higher values keep more detail and create larger files.' })}</li>
          <li>{t({ bn: 'WebP-তে রূপান্তর করুন চাপুন — প্রিভিউ দেখে ফাইলটি ডাউনলোড করুন।', en: 'Click Convert to WebP. The preview shows the result, then download the file.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'HEIC হলো আইফোনের ছবির ফরম্যাট — ছোট ফাইল, ভালো মান। কিন্তু অনেক ফর্ম, অ্যাপ ও ওয়েবসাইট এটি গ্রহণ করে না। WebP হলো ওয়েবের ছোট ফরম্যাট — JPG-এর চেয়ে ছোট ফাইল, আবার স্বচ্ছতাও ধরে রাখতে পারে, আর কোয়ালিটি নিজের মতো করে বেছে নেওয়া যায়। রূপান্তর আপনার ব্রাউজারেই হয় — ছবি কোনো সার্ভারে পাঠানো হয় না, কোনো অ্যাকাউন্টও লাগে না।', en: 'HEIC is the iPhone photo format — small files, good quality. But many forms, apps and websites do not accept it. WebP is a compact web format — smaller files than JPG, it can keep transparency, and you can choose the quality. The conversion runs in your browser — the photo is not sent to a server, and no account is needed.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আমার HEIC ফাইল কি আপলোড হয়?', en: 'Are my HEIC files uploaded?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — রূপান্তর আপনার ব্রাউজারেই হয়। ফাইল আপনার ডিভাইসেই থাকে, কোথাও পাঠানো হয় না।', en: 'No. This conversion runs in your browser. The files stay on your device and are not sent anywhere.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'একসাথে একাধিক HEIC ফাইল রূপান্তর করা যায়?', en: 'Can I convert more than one HEIC file?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এই পাতায় একটি করে ফাইল রূপান্তর হয় — প্রতিটি ফাইল আলাদা করে ছাড়ুন ও ডাউনলোড করুন।', en: 'This page converts one file at a time — drop and download each file separately.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'স্বচ্ছতা WebP-তে থাকবে তো?', en: 'What happens to transparency when converting to WebP?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'PNG ও WebP স্বচ্ছতা ধরে রাখতে পারে — উৎস ছবিতে স্বচ্ছতা থাকলে তা WebP-তেও থাকবে।', en: 'PNG and WebP can preserve transparency when the source contains it.' })}</p>
        </details>
      </div>
    </section>
  );
}
