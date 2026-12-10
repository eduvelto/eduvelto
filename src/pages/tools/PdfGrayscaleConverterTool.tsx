// Eduvelto — Grayscale PDF tool UI (6 Dec 2026, PDF batch slice 2b).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: grayscalePdf() in src/lib/tools/pdfGrayscale.ts (pdf.js
// render + luminance pixel pass, pdf-lib assembly). Output pages are
// pictures: text is no longer selectable, links stop working and form
// fields become flat — the UI states this plainly. 100% in-browser;
// nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import { GRAYSCALE_LABELS, grayscalePdf, type GrayscaleQuality } from '../../lib/tools/pdfGrayscale';
import { downloadBlob, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';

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

const optionRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
  padding: '8px 0',
  fontSize: 15,
  lineHeight: 1.6,
  cursor: 'pointer',
};

export function PdfGrayscaleConverterTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [quality, setQuality] = useState<GrayscaleQuality>('high');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResultBlob(null);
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
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const sample = await makeSamplePdf(3);
      setFile(sample);
      setPageCount(3);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার সাদা-কালো করুন।', en: 'Sample PDF created — now convert it to grayscale.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    clearResults();
  }

  async function handleConvert(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const result = await grayscalePdf(file, {
        quality,
        onProgress: (doneCount, total) =>
          setProgress(
            t({
              bn: `পাতা সাদা-কালো হচ্ছে… ${doneCount} / ${total}`,
              en: `Converting pages… ${doneCount} / ${total}`,
            }),
          ),
      });
      setProgress('');
      setResultBlob(result.blob);
      setDone(
        t({
          bn: `${result.pageCount} পাতার রঙিন PDF সাদা-কালো হয়েছে। নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: `All ${result.pageCount} pages are now grayscale. Download it free below.`,
        }),
      );
    } catch (e) {
      setProgress('');
      setError(e instanceof Error ? e.message : t({ bn: 'সাদা-কালো করা যায়নি — ফাইলটি সঠিক PDF কি না দেখুন।', en: 'Could not convert to grayscale — check the file is a valid PDF.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="সাদা-কালো PDF" titleEn="Grayscale PDF" descBn="রঙিন PDF-এর প্রতিটি পাতা সাদা-কালো করুন — রঙিন কালি বাঁচান বা সাদা-কালো জমার নিয়ম মানুন।" descEn="Turn every page of a colour PDF into shades of grey — save colour ink or meet a black-and-white filing rule." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleConvert()}
        runDisabled={!file}
        busy={busy}
        runLabelBn="সাদা-কালো করুন"
        runLabelEn="Convert to grayscale"
        busyLabelBn="সাদা-কালো হচ্ছে…"
        busyLabelEn="Converting…"
        noteBn="পাতাগুলো একে একে রূপান্তর হয় — লম্বা ফাইলে একটু সময় লাগতে পারে।"
        noteEn="Pages convert one by one — long files can take a little while."
        dropZone={
          <PdfBatchDropZone
            inputId="pdf-gray-file"
            labelBn="PDF ফাইল এখানে ছাড়ুন"
            labelEn="Drop your PDF here"
            hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB। ফাইল আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
            hintEn="Or click to choose a file — at most 50 MB. The file stays on your device; nothing is uploaded."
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
          <div role="radiogroup" aria-label={t({ bn: 'মান', en: 'Quality' })}>
            {(Object.keys(GRAYSCALE_LABELS) as GrayscaleQuality[]).map((key) => (
              <label key={key} style={optionRowStyle}>
                <input
                  type="radio"
                  name="gray-quality"
                  value={key}
                  checked={quality === key}
                  onChange={() => setQuality(key)}
                  style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }}
                />
                <span>{t(GRAYSCALE_LABELS[key])}</span>
              </label>
            ))}
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
          </div>
        ) : null}
        {done && resultBlob && file ? (
          <div style={{ marginTop: 12 }}>
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(file.name, 'grayscale'), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'PDF ফাইলটি ছাড়ুন বা বেছে নিন।', en: 'Drop your PDF file or choose it.' })}</li>
          <li>{t({ bn: 'মান বাছুন — সাধারণ, ভালো, নাকি প্রিন্ট।', en: 'Choose the quality — Standard, High, or Print.' })}</li>
          <li>{t({ bn: 'চালান — পাতাগুলো একে একে সাদা-কালো হবে, তারপর ডাউনলোড করুন।', en: 'Run it — the pages turn grayscale one by one, then download.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'রঙিন PDF-এর প্রতিটি পাতা ধূসর রঙের ছায়ায় বদলে দেয় — রঙিন কালি বাঁচাতে বা সাদা-কালো জমা দেওয়ার নিয়ম মানতে। পাতাগুলো নতুন করে সাদা-কালো ছবি হিসেবে আঁকা হয়। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Turns every page of a colour PDF into shades of grey — to save colour ink or to meet a black-and-white filing rule. The pages are redrawn as grayscale pictures. Your original file stays unchanged.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সাদা-কালো করার পর লেখা কি সিলেক্ট করা যাবে?', en: 'Can I still select the text after converting?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — পাতাগুলো ছবি হয়ে যায়, তাই লেখা আর সিলেক্ট করা যাবে না, লিংক কাজ করবে না, আর ফরমের ঘরগুলো স্থির হয়ে যাবে।', en: 'No — the pages become pictures, so text is no longer selectable, links stop working, and form fields become flat.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফাইল কি ছোট হবে?', en: 'Will the file get smaller?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'শুধু লেখা থাকা ফাইল সাধারণত বড় হয় — লেখা ছবি হয়ে যায়। ছবি বেশি থাকা ফাইল ছোট হতে পারে।', en: 'Text-only documents usually grow — the text becomes images. Photo-heavy files may shrink.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পরে লেখা খুঁজে পাওয়ার দরকার হলে কী করব?', en: 'What if I need searchable text afterwards?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'তখন OCR লাগবে — এই টুলে তা নেই, তাই সাদা-কালো করার আগে আসল ফাইলটি রেখে দিন।', en: 'You would need OCR — this tool does not have it, so keep the original file before converting.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন মানটি বাছব?', en: 'Which quality should I choose?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'সাধারণ সবচেয়ে ছোট ফাইল দেয়, ভালো বেশিরভাগ প্রিন্টের জন্য উপযুক্ত, আর প্রিন্ট সবচেয়ে ঝকঝকে — তবে ফাইলও সবচেয়ে বড় হয়।', en: 'Standard gives the smallest file, High suits most printing, and Print is the sharpest — but also the largest file.' })}</p>
        </details>
      </div>
    </section>
  );
}
