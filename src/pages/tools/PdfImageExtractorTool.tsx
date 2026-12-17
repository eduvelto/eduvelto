// Eduvelto — Extract Images from PDF tool UI (6 Dec 2026, PDF batch slice 2b).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: extractPdfImages() in src/lib/tools/pdfImageExtractor.ts
// (pdf-lib XObject walk; JPEG byte-for-byte, JP2 as-is, Flate unpacked
// to PNG). Fax-style scans, CMYK/indexed images and tiny icons are
// skipped and counted, never silently dropped.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import JSZip from 'jszip';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle, shortInputStyle, labelStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import {
  extractPdfImages,
  PDF_IMAGE_EXTRACTOR_DEFAULT_MIN_SIZE,
  type ExtractedImage,
} from '../../lib/tools/pdfImageExtractor';
import { downloadBlob, formatFileSize, pdfStem } from '../../lib/tools/pdfSample';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { localizePdfError } from '../../lib/tools/pdfErrorText';

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const thumbStyle: CSSProperties = {
  display: 'flex',
  gap: 12,
  alignItems: 'center',
  padding: '10px 0',
  borderTop: '1px solid var(--line)',
  flexWrap: 'wrap',
};

/** Paint a solid-colour PNG (for the sample PDF). */
function paintPng(width: number, height: number, colour: string): Promise<Uint8Array> {
  return new Promise<Uint8Array>((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      reject(new Error('Could not paint the sample image'));
      return;
    }
    ctx.fillStyle = colour;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('Eduvelto', 8, 30);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not paint the sample image'));
          return;
        }
        blob
          .arrayBuffer()
          .then((buf) => resolve(new Uint8Array(buf)))
          .catch(() => reject(new Error('Could not paint the sample image')));
      },
      'image/png',
    );
  });
}

/** Sample: one page with a 120×80 photo and a 10×10 icon (skipped at the default 32 px). */
async function makeImageSample(): Promise<File> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const photo = await doc.embedPng(await paintPng(120, 80, '#c0392b'));
  const icon = await doc.embedPng(await paintPng(10, 10, '#0a3d2c'));
  const page = doc.addPage([595, 842]);
  page.drawText('Sample with images', { x: 50, y: 752, size: 24, font, color: rgb(0, 0, 0) });
  page.drawImage(photo, { x: 50, y: 550, width: 240, height: 160 });
  page.drawImage(icon, { x: 50, y: 500, width: 10, height: 10 });
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'eduvelto-sample.pdf', { type: 'application/pdf' });
}

export function PdfImageExtractorTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [minSizeText, setMinSizeText] = useState(String(PDF_IMAGE_EXTRACTOR_DEFAULT_MIN_SIZE));
  const minSize = parseLocalizedNumber(minSizeText);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [images, setImages] = useState<ExtractedImage[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [skippedSmall, setSkippedSmall] = useState(0);
  const [skippedUnsupported, setSkippedUnsupported] = useState(0);
  const [zipping, setZipping] = useState(false);

  function revokePreviews(urls: string[]): void {
    urls.forEach((u) => URL.revokeObjectURL(u));
  }

  function clearResults(): void {
    setError(null);
    setDone(null);
    setImages([]);
    setSkippedSmall(0);
    setSkippedUnsupported(0);
    revokePreviews(previewUrls);
    setPreviewUrls([]);
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
    if (selected.size > 50 * 1024 * 1024) {
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
    } catch {
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  const handleFilesRef = useRef(handleFiles);
  handleFilesRef.current = handleFiles;
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        e.preventDefault();
        void handleFilesRef.current(files);
      }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const sample = await makeImageSample();
      setFile(sample);
      setPageCount(1);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এতে একটি ছবি ও একটি ছোট আইকন আছে। এবার ছবি বের করুন।', en: 'Sample PDF created — it holds one photo and one small icon. Now extract the images.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    clearResults();
  }

  async function handleExtract(): Promise<void> {
    if (!file) return;
    clearResults();
    if (minSize === null || !Number.isInteger(minSize) || minSize < 0 || minSize > 10000) {
      setError(t({ bn: 'ছোট ছবি বাদ দেওয়ার মাপ ০ থেকে ১০০০০-এর মধ্যে পুরো সংখ্যায় লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Write the minimum size as a whole number between 0 and 10000 (Bangla digits work too).' }));
      return;
    }
    setBusy(true);
    try {
      const result = await extractPdfImages(file, { minSize });
      setSkippedSmall(result.skippedSmall);
      setSkippedUnsupported(result.skippedUnsupported);
      if (result.images.length === 0) {
        setDone(
          result.skippedUnsupported > 0
            ? t({
                bn: 'এই ফাইলে বের করার মতো কোনো ছবি পাওয়া যায়নি — ফ্যাক্স-ধরনের স্ক্যান করা পাতা থেকে ছবি বের করা যায় না। পুরো পাতা ছবি হিসেবে পেতে PDF-to-JPG টুলটি ব্যবহার করুন।',
                en: 'No extractable images were found in this file — fax-style scanned pages cannot be extracted this way. Use the PDF-to-JPG tool to save whole pages as images.',
              })
            : t({
                bn: 'এই ফাইলে কোনো ছবি পাওয়া যায়নি — ছোট আইকন বাদ দেওয়ার সীমা ০ করে আবার চেষ্টা করতে পারেন।',
                en: 'No images were found in this file — you can try again with the minimum size set to 0 to keep small icons too.',
              }),
        );
        return;
      }
      setImages(result.images);
      setPreviewUrls(result.images.map((img) => URL.createObjectURL(img.bytes)));
      setDone(
        t({
          bn: `${result.images.length}টি ছবি পাওয়া গেছে — নিচে দেখে একটা একটা করে বা সবগুলো একসাথে ZIP হিসেবে ডাউনলোড করুন।`,
          en: `Found ${result.images.length} image(s) — preview them below and download one by one, or all together as a ZIP.`,
        }),
      );
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  async function handleDownloadZip(): Promise<void> {
    if (!file || images.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      images.forEach((img) => zip.file(img.name, img.bytes));
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(`${pdfStem(file.name).replace(/[\\/:*?"<>|]/g, '_').slice(0, 80)}-images.zip`, blob);
    } finally {
      setZipping(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF থেকে ছবি বের করুন" titleEn="Extract Images from PDF" descBn="PDF-এর ভেতরে থাকা ছবিগুলো আসল মানেই আলাদা ফাইল হিসেবে সংরক্ষণ করুন — JPEG হুবহু, বাকিগুলো PNG।" descEn="Save the photos stored inside a PDF as separate files at original resolution — JPEGs byte-for-byte, the rest as PNG." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleExtract()}
        runDisabled={!file}
        busy={busy}
        runLabelBn="ছবি বের করুন"
        runLabelEn="Extract images"
        busyLabelBn="ছবি খোঁজা হচ্ছে…"
        busyLabelEn="Finding images…"
        noteBn="ছবিগুলো ফাইলের ক্রমানুসারে নম্বর দেওয়া হয় — প্রথমে পাওয়া ছবিটি image-1।"
        noteEn="Images are numbered in file order — the first one found is image-1."
        dropZone={
          <PdfBatchDropZone
            inputId="pdf-img-file"
            labelBn="PDF ফাইল এখানে ছাড়ুন"
            labelEn="Drop your PDF here"
            hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB।"
            hintEn="Or click to choose a file — at most 50 MB."
            onFiles={(files) => void handleFiles(files)}
            below={
              <>
                <ButtonRow>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                    {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
                  </button>
                </ButtonRow>
                {file && pageCount > 0 ? (
                  <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
                ) : null}
              </>
            }
          />
        }
        options={
          <div>
            <label style={labelStyle} htmlFor="pdf-img-min">
              {t({ bn: 'এর চেয়ে ছোট ছবি বাদ দিন (পিক্সেল)', en: 'Skip images smaller than (pixels)' })}
            </label>
            <input
              id="pdf-img-min"
              style={shortInputStyle}
              type="text"
              inputMode="numeric"
              value={minSizeText}
              onChange={(e) => { setMinSizeText(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>{t({ bn: 'ডিফল্ট ৩২ — ছোট আইকন, বুলেট ও লাইন বাদ যায়। ০ দিলে সবকিছু থাকবে।', en: 'Default 32 — tiny icons, bullets and lines are dropped. Use 0 to keep everything.' })}</p>
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {skippedSmall > 0 || skippedUnsupported > 0 ? (
              <p style={{ margin: '8px 0 0', fontSize: 14 }}>
                {t({
                  bn: `বাদ গেছে: ছোট ছবি ${skippedSmall}টি, এইভাবে বের করা যায় না এমন ${skippedUnsupported}টি।`,
                  en: `Skipped: ${skippedSmall} small image(s), ${skippedUnsupported} in a format that cannot be extracted this way.`,
                })}
              </p>
            ) : null}
            {images.length > 0 ? (
              <div style={{ marginTop: 8 }}>
                {images.map((img, i) => (
                  <div key={img.name} style={thumbStyle}>
                    {previewUrls[i] && img.format !== 'jp2' ? (
                      <img src={previewUrls[i]} alt={img.name} style={{ maxWidth: 120, maxHeight: 90, borderRadius: 8, border: '1px solid var(--line)' }} />
                    ) : null}
                    <div style={{ flex: 1, minWidth: 160 }}>
                      <div style={{ fontWeight: 700 }}>{img.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                        {t({ bn: `পাতা ${img.page} — ${img.width} × ${img.height} পিক্সেল — ${formatFileSize(img.size)}`, en: `Page ${img.page} — ${img.width} × ${img.height} px — ${formatFileSize(img.size)}` })}
                      </div>
                    </div>
                    <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--tool-primary, #0a3d2c)', cursor: 'pointer', fontWeight: 600 }} onClick={() => downloadBlob(img.name, img.bytes)}>
                      {t({ bn: 'ডাউনলোড', en: 'Download' })}
                    </button>
                  </div>
                ))}
                <div style={{ marginTop: 12 }}>
                  <RewardedAdButton
                    lang={lang}
                    onFreeDownload={() => void handleDownloadZip()}
                  />
                  {zipping ? <p style={noteStyle}>{t({ bn: 'ZIP বানানো হচ্ছে…', en: 'Making the ZIP…' })}</p> : null}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'PDF ফাইলটি ছাড়ুন বা বেছে নিন।', en: 'Drop your PDF file or choose it.' })}</li>
          <li>{t({ bn: 'এর চেয়ে ছোট ছবি বাদ দিতে চাইলে সীমা ঠিক করুন — ডিফল্ট ৩২ পিক্সেল।', en: 'Set the minimum size if you want smaller images dropped — the default is 32 pixels.' })}</li>
          <li>{t({ bn: 'চালান — ছবিগুলো ফাইলের ক্রমে নম্বর দিয়ে দেখানো হবে, তারপর একটা একটা করে বা সবগুলো একসাথে ZIP হিসেবে ডাউনলোড করুন।', en: 'Run it — the images are shown numbered in file order, then download them one by one or all together as a ZIP.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'PDF-এর ভেতরে থাকা ছবিগুলো আসল মানেই আলাদা ফাইল হিসেবে সংরক্ষণ করে। JPEG হুবহু একই থাকে — মান একটুও কমে না; JPEG 2000 .jp2 হিসেবে সংরক্ষণ হয়; বাকি সাধারণ ছবিগুলো PNG হিসেবে খোলা হয়। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Saves the photos stored inside a PDF as separate files at original resolution. JPEGs stay byte-for-byte — no quality loss; JPEG 2000 is saved as .jp2; the other common images are unpacked to PNG. Your original file stays unchanged.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন ছবিগুলো বের করা যায়?', en: 'Which images can be extracted?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'JPEG হুবহু, JPEG 2000 .jp2 হিসেবে, আর সাধারণ চাপ দেওয়া ছবিগুলো PNG হিসেবে বের হয়।', en: 'JPEGs byte-for-byte, JPEG 2000 as .jp2, and commonly compressed images as PNG.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'স্ক্যান করা ফাইল থেকে ছবি বের হয় না কেন?', en: 'Why do no images come out of a scanned file?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ফ্যাক্স-ধরনের স্ক্যান করা পাতা থেকে ছবি বের করা যায় না। পুরো পাতা ছবি হিসেবে পেতে PDF-to-JPG টুলটি ব্যবহার করুন।', en: 'Fax-style scanned pages cannot be extracted this way. Use the PDF-to-JPG tool to save whole pages as images.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'চার্ট বা লোগো বের হয় না কেন?', en: 'Why do charts or logos not come out?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ভেক্টর চার্ট ও লোগো ছবি নয় — সেগুলো লাইন দিয়ে আঁকা, তাই বের করা যায় না।', en: 'Vector charts and logos are not images — they are drawn with lines, so they cannot be extracted.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বের করা ছবিতে পাতার চেয়ে বেশি অংশ দেখা যায় কেন?', en: 'Why does an extracted image show more than the page did?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'পাতায় ছবির যে অংশ কাটা ছিল, এখানে তা প্রযোজ্য নয় — পুরো ছবিটিই বের হয়।', en: 'The page crops do not apply here — the whole image comes out.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কিছু ছবি বাদ গেল কেন?', en: 'Why were some images skipped?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'খুব ছোট ছবি, বিশেষ রঙের ছবি ও কিছু বিশেষ ধরনের ছবি এইভাবে বের করা যায় না — কতগুলো বাদ গেছে, ফলাফলে তা জানানো হয়, চুপচাপ ফেলে দেওয়া হয় না।', en: 'Very small images, some colour types and some special formats cannot be extracted this way — the result says how many were skipped instead of dropping them silently.' })}</p>
        </details>
      </div>
    </section>
  );
}
