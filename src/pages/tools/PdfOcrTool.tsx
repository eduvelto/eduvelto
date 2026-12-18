// Eduvelto — OCR PDF tool UI (6 Dec 2026, PDF batch step 5).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: ocrPdf() in src/lib/tools/pdfOcr.ts — pages WITH a text
// layer keep their text; pages WITHOUT one are rendered with pdf.js
// and read with the client-side tesseract.js engine (same engine as
// the image-to-text OCR tool; language data downloads on demand the
// first time, never bundled). 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, CopyButton, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { ocrPdf, ocrTextFileName, OCR_LANGUAGES, type OcrLanguage, type OcrPdfResult } from '../../lib/tools/pdfOcr';
import { downloadBlob } from '../../lib/tools/pdfSample';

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

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '0 12px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
  boxSizing: 'border-box',
};

const optionLabelStyle: CSSProperties = {
  display: 'block',
  fontSize: 15,
  fontWeight: 600,
  color: 'var(--tool-primary, #0a3d2c)',
  margin: '4px 0 6px',
};

const badgeStyle: CSSProperties = {
  display: 'inline-block',
  padding: '2px 10px',
  borderRadius: 999,
  background: 'var(--tool-accent, #d9a441)',
  color: 'var(--tool-primary, #0a3d2c)',
  fontSize: 13,
  fontWeight: 700,
  marginLeft: 8,
};

/** Build a genuine scan-like sample: a page that is ONLY a picture
 *  (text drawn on a canvas, embedded as a PNG — no text layer). */
async function makeScannedSample(): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get a 2d canvas context for the sample');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000000';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('Eduvelto OCR sample', 60, 140);
  ctx.font = '30px sans-serif';
  ctx.fillText('This page is only a picture.', 60, 220);
  ctx.fillText('There is no text layer here,', 60, 270);
  ctx.fillText('so the words must be read', 60, 320);
  ctx.fillText('from the image itself.', 60, 370);
  const pngBytes = await new Promise<Uint8Array>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Could not encode the sample image'));
        return;
      }
      blob
        .arrayBuffer()
        .then((buf) => resolve(new Uint8Array(buf)))
        .catch(() => reject(new Error('Could not read the sample image')));
    }, 'image/png');
  });
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const image = await doc.embedPng(pngBytes);
  const page = doc.addPage([595, 742]);
  page.drawImage(image, { x: 0, y: 0, width: 595, height: 742 });
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'eduvelto-scan-sample.pdf', { type: 'application/pdf' });
}

export function PdfOcrTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [language, setLanguage] = useState<OcrLanguage>('eng');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<OcrPdfResult | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
    setProgress('');
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
    if (selected.size > 50 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    setFile(selected);
  }

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const sample = await makeScannedSample();
      setFile(sample);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এটি শুধু ছবির পাতা, লেখার স্তর নেই। এবার OCR চালান।', en: 'Sample PDF created — it is a picture-only page with no text layer. Now run the OCR.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    clearResults();
  }

  async function handleOcr(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const out = await ocrPdf(file, {
        language,
        onProgress: (doneCount, total) =>
          setProgress(
            t({
              bn: `লেখা পড়া হচ্ছে… ${doneCount} / ${total}`,
              en: `Reading text… ${doneCount} / ${total}`,
            }),
          ),
      });
      setProgress('');
      setResult(out);
      const noText = out.pages.filter((p) => p.text.trim() === '');
      if (out.ocrPages.length === 0) {
        setDone(t({ bn: `সব পাতায় লেখার স্তর ছিল — ${out.pageCount} পাতার লেখা সরাসরি নেওয়া হয়েছে, OCR লাগেনি।`, en: `Every page had a text layer — the text of all ${out.pageCount} page(s) was taken directly, no OCR needed.` }));
      } else if (noText.length > 0) {
        setDone(t({ bn: `${out.ocrPages.length} পাতায় OCR চালানো হয়েছে, তবে ${noText.map((p) => p.page).join(', ')} নম্বর পাতায় পড়ার মতো লেখা পাওয়া যায়নি।`, en: `OCR ran on ${out.ocrPages.length} page(s), but no readable text was found on page(s) ${noText.map((p) => p.page).join(', ')}.` }));
      } else {
        setDone(t({ bn: `${out.pageCount} পাতার লেখা তৈরি — ${out.ocrPages.length} পাতা ছবি থেকে পড়া হয়েছে, ${out.textPages.length} পাতার লেখা সরাসরি নেওয়া হয়েছে।`, en: `Text for ${out.pageCount} page(s) is ready — ${out.ocrPages.length} page(s) were read from pictures, ${out.textPages.length} page(s) taken directly.` }));
      }
    } catch (e) {
      setProgress('');
      const msg = e instanceof Error ? e.message : '';
      setError(
        /pages — this tool|up to \d+ pages/i.test(msg)
          ? t({ bn: 'ফাইলটিতে অনেক পাতা — একবারে সর্বোচ্চ ৫০ পাতা পড়া যায়। ফাইলটি ভাগ করে আবার চেষ্টা করুন।', en: 'This file has too many pages — at most 50 pages can be read at a time. Split the file and try again.' })
          : /password-protected/i.test(msg)
            ? t({ bn: 'এই PDF-এ পাসওয়ার্ড দেওয়া আছে — আগে PDF Unlocker দিয়ে লক খুলুন।', en: 'This PDF is password-protected — unlock it with the PDF Unlocker first.' })
            : t({ bn: 'লেখা বের করা যায়নি — ফাইলটি সঠিক PDF কি না দেখুন।', en: 'Could not extract the text — check the file is a valid PDF.' }),
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF থেকে লেখা (OCR)" titleEn="OCR PDF" descBn="স্ক্যান করা PDF-এর ছবির পাতা থেকে লেখা পড়ুন — লেখার স্তর থাকা পাতার লেখা সরাসরি নেওয়া হয়, না থাকা পাতা ছবি থেকে পড়া হয়।" descEn="Read the text out of a scanned PDF — pages with a text layer keep their text, pages without one are read from the picture." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleOcr()}
        runDisabled={!file}
        busy={busy}
        runLabelBn="লেখা বের করুন"
        runLabelEn="Extract the text"
        busyLabelBn="লেখা পড়া হচ্ছে…"
        busyLabelEn="Reading text…"
        noteBn="প্রথমবার ভাষার ডেটা নামাতে ইন্টারনেট লাগবে।"
        noteEn="The first run needs internet to download the language data."
        dropZone={
          <PdfBatchDropZone
            inputId="pdf-ocr-file"
            labelBn="PDF ফাইল এখানে ছাড়ুন"
            labelEn="Drop your PDF here"
            hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB।"
            hintEn="Or click to choose a file — at most 50 MB."
            onFiles={(files) => void handleFiles(files)}
            below={
              <>
                <ButtonRow>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                    {t({ bn: 'স্ক্যান করা নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a scanned sample PDF' })}
                  </button>
                </ButtonRow>
                {file ? (
                  <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name}।`, en: `File: ${file.name}.` })}</p>
                ) : null}
              </>
            }
          />
        }
        options={
          <div>
            <label style={optionLabelStyle} htmlFor="pdf-ocr-language">
              {t({ bn: 'পাতার লেখার ভাষা', en: 'Language of the text' })}
            </label>
            <select
              id="pdf-ocr-language"
              style={inputStyle}
              value={language}
              onChange={(e) => setLanguage(e.target.value as OcrLanguage)}
            >
              {(Object.keys(OCR_LANGUAGES) as OcrLanguage[]).map((code) => (
                <option key={code} value={code}>
                  {lang === 'bn' ? OCR_LANGUAGES[code].bn : OCR_LANGUAGES[code].en}
                </option>
              ))}
            </select>
            <p style={noteStyle}>
              {t({ bn: 'ভুল ভাষা বাছলে পড়ায় ভুল বেশি হবে — ফাইলের লেখার ভাষাই বাছুন। বাংলা ও ইংরেজি মেশানো ফাইলে "ইংরেজি + বাংলা" বাছুন।', en: 'The wrong language gives more errors — choose the language the file is actually written in. For files mixing Bangla and English, choose "English + Bangla".' })}
            </p>
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {result ? (
              <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.8 }}>
                {result.pages.map((p) => (
                  <span key={p.page} style={{ display: 'inline-block', marginRight: 12 }}>
                    {t({ bn: `পাতা ${p.page}`, en: `Page ${p.page}` })}
                    <span style={badgeStyle}>
                      {p.source === 'text'
                        ? t({ bn: 'লেখার স্তর', en: 'Text layer' })
                        : t({ bn: 'OCR', en: 'OCR' })}
                    </span>
                  </span>
                ))}
              </p>
            ) : null}
          </div>
        ) : null}
        {result && file ? (
          <div style={{ marginTop: 12 }}>
            <label style={optionLabelStyle} htmlFor="pdf-ocr-result">
              {t({ bn: 'পাওয়া লেখা', en: 'Extracted text' })}
            </label>
            <textarea
              id="pdf-ocr-result"
              readOnly
              value={result.text}
              rows={10}
              style={{ ...inputStyle, minHeight: 160, resize: 'vertical', fontFamily: 'inherit', padding: '10px 12px', lineHeight: 1.7 }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
              <CopyButton text={result.text} labelBn="কপি করুন" labelEn="Copy text" />
              <RewardedAdButton
                lang={lang}
                onFreeDownload={() =>
                  downloadBlob(
                    ocrTextFileName(file.name),
                    new Blob([result.text], { type: 'text/plain;charset=utf-8' }),
                  )
                }
              />
            </div>
            <p style={noteStyle}>
              {t({ bn: 'সীমা: হাতের লেখা, ঝাপসা ছবি বা বাঁকা লেখায় ভুল হতে পারে — ফলাফল মিলিয়ে নিন।', en: 'Limits: handwriting, blurry photos or skewed text can give errors — check the result.' })}
            </p>
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
