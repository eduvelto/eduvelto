// Eduvelto — PDF to Markdown tool UI (6 Dec 2026, PDF batch slice 2b).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: pdfToMarkdown() in src/lib/tools/pdfToMarkdown.ts (pdf.js
// text layer + font-size heading detection). A scanned PDF has no
// text layer — the UI says so instead of offering an empty download.
import { useEffect, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, CopyButton, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import {
  markdownFileName,
  pdfToMarkdown,
  type MarkdownHeadingsMode,
  type MarkdownPageBreakMode,
} from '../../lib/tools/pdfToMarkdown';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';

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

const optionGroupTitleStyle: CSSProperties = {
  margin: '12px 0 2px',
  fontSize: 14,
  fontWeight: 700,
  color: 'var(--tool-primary, #0a3d2c)',
};

const previewStyle: CSSProperties = {
  width: '100%',
  minHeight: 220,
  marginTop: 12,
  padding: '12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 14,
  fontFamily: 'ui-monospace, monospace',
  lineHeight: 1.6,
  boxSizing: 'border-box',
  resize: 'vertical',
};

/** Sample: H1 + H2 + body lines + bullets, so headings and lists show up in the output. */
async function makeMarkdownSample(): Promise<File> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const page = doc.addPage([595, 842]);
  const black = rgb(0, 0, 0);
  page.drawText('My Notes', { x: 50, y: 752, size: 24, font, color: black });
  page.drawText('Chapter One', { x: 50, y: 712, size: 18, font, color: black });
  page.drawText('This is the first paragraph of the notes.', { x: 50, y: 682, size: 12, font, color: black });
  page.drawText('It continues on the next line, as one paragraph.', { x: 50, y: 664, size: 12, font, color: black });
  page.drawText('• First point to remember', { x: 50, y: 634, size: 12, font, color: black });
  page.drawText('• Second point to remember', { x: 50, y: 616, size: 12, font, color: black });
  page.drawText('1. Numbered step one', { x: 50, y: 586, size: 12, font, color: black });
  page.drawText('2. Numbered step two', { x: 50, y: 568, size: 12, font, color: black });
  const bytes = await doc.save();
  return new File([bytes as BlobPart], 'eduvelto-sample.pdf', { type: 'application/pdf' });
}

export function PdfToMarkdownTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [headings, setHeadings] = useState<MarkdownHeadingsMode>('detect');
  const [pageBreaks, setPageBreaks] = useState<MarkdownPageBreakMode>('continuous');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [markdown, setMarkdown] = useState('');
  const [outputName, setOutputName] = useState('');
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));

  function clearResults(): void {
    setError(null);
    setDone(null);
    setMarkdown('');
    setProgress('');
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
    setOutputName('');
    if (selected.size > 50 * 1024 * 1024) {
      setFile(null); setPageCount(0);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
    } catch {
      setFile(null); setPageCount(0);
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const picked = e.clipboardData?.files?.[0];
      if (picked) { e.preventDefault(); void handleFiles([picked] as unknown as FileList); }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const sample = await makeMarkdownSample();
      setFile(sample);
      setPageCount(1);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এতে শিরোনাম, অনুচ্ছেদ ও তালিকা আছে। এবার Markdown-এ রূপান্তর করুন।', en: 'Sample PDF created — it has headings, paragraphs and lists. Now convert it to Markdown.' }));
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
      const result = await pdfToMarkdown(file, {
        headings,
        pageBreaks,
        onProgress: (doneCount, total) =>
          setProgress(
            t({
              bn: `পাতা পড়া হচ্ছে… ${num(doneCount)} / ${num(total)}`,
              en: `Reading pages… ${doneCount} / ${total}`,
            }),
          ),
      });
      setProgress('');
      if (!result.hasText) {
        setDone(
          t({
            bn: 'এই PDF-এ পড়ার মতো কোনো লেখা পাওয়া যায়নি — সম্ভবত এটি স্ক্যান করা ফাইল। স্ক্যান করা ফাইলের লেখা পড়তে OCR লাগে, যা এই টুলে নেই।',
            en: 'No readable text was found in this PDF — it is probably a scanned file. Scanned files need OCR to read, which this tool does not have.',
          }),
        );
        return;
      }
      setMarkdown(result.markdown);
      setDone(
        t({
          bn: `${num(result.pageCount)} পাতার PDF Markdown হয়েছে — নিচে দেখে নিন, কপি করুন বা বিনামূল্যে ডাউনলোড করুন।`,
          en: `All ${result.pageCount} page(s) converted to Markdown — preview it below, copy it, or download it free.`,
        }),
      );
    } catch (e) {
      setProgress('');
      setError(t({ bn: 'Markdown করা যায়নি — ফাইলটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন। একবারে সর্বোচ্চ ৫০ পাতা রূপান্তর হয়।', en: 'Could not convert to Markdown — check the file is a valid PDF. Unlock it first if it is password-protected. Up to 50 pages are converted at a time.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF থেকে Markdown" titleEn="PDF to Markdown" descBn="PDF-কে পরিষ্কার Markdown ফাইলে বদলে নিন — বড় লেখা শিরোনাম হবে, বুলেট তালিকা হবে, ভাঙা লাইন জোড়া লেগে অনুচ্ছেদ হবে।" descEn="Turn a PDF into a clean Markdown file — bigger text becomes headings, bullets become lists, broken lines join into paragraphs." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleConvert()}
        runDisabled={!file}
        busy={busy}
        runLabelBn="Markdown বানান"
        runLabelEn="Convert to Markdown"
        busyLabelBn="পড়া হচ্ছে…"
        busyLabelEn="Reading…"
        noteBn="বিন্যাসের নিখুঁত অনুলিপি নয় — নোট, উইকি ও AI প্রম্পটের জন্য পরিষ্কার লেখাই এর কাজ।"
        noteEn="Not a pixel-perfect copy of the layout — clean text for notes, wikis and AI prompts is the point."
        dropZone={
          <PdfBatchDropZone
            inputId="pdf-md-file"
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
            <p style={{ ...optionGroupTitleStyle, marginTop: 0 }}>{t({ bn: 'শিরোনাম', en: 'Headings' })}</p>
            <div role="radiogroup" aria-label={t({ bn: 'শিরোনাম', en: 'Headings' })}>
              <label style={optionRowStyle}>
                <input type="radio" name="md-headings" value="detect" checked={headings === 'detect'} onChange={() => { setHeadings('detect'); clearResults(); }} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
                <span>{t({ bn: 'অক্ষরের আকার দেখে শিরোনাম বানান', en: 'Detect headings from font size' })}</span>
              </label>
              <label style={optionRowStyle}>
                <input type="radio" name="md-headings" value="plain" checked={headings === 'plain'} onChange={() => { setHeadings('plain'); clearResults(); }} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
                <span>{t({ bn: 'শুধু অনুচ্ছেদ (শিরোনাম নয়)', en: 'Plain paragraphs only' })}</span>
              </label>
            </div>
            <p style={optionGroupTitleStyle}>{t({ bn: 'পাতার বিরতি', en: 'Page breaks' })}</p>
            <div role="radiogroup" aria-label={t({ bn: 'পাতার বিরতি', en: 'Page breaks' })}>
              <label style={optionRowStyle}>
                <input type="radio" name="md-breaks" value="continuous" checked={pageBreaks === 'continuous'} onChange={() => { setPageBreaks('continuous'); clearResults(); }} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
                <span>{t({ bn: 'একটানা একটি ফাইল', en: 'One continuous document' })}</span>
              </label>
              <label style={optionRowStyle}>
                <input type="radio" name="md-breaks" value="rules" checked={pageBreaks === 'rules'} onChange={() => { setPageBreaks('rules'); clearResults(); }} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
                <span>{t({ bn: 'পাতার মাঝে --- লাইন', en: 'Rule (---) between pages' })}</span>
              </label>
            </div>
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {markdown ? (
              <>
                <textarea style={previewStyle} readOnly value={markdown} aria-label={t({ bn: 'Markdown ফলাফল', en: 'Markdown result' })} />
                <ButtonRow>
                  <CopyButton text={markdown} />
                </ButtonRow>
                <div style={{ marginTop: 12, maxWidth: 420 }}>
                  <label style={{ display: 'block', fontSize: 14, fontWeight: 600, marginBottom: 6 }} htmlFor="pdf-md-output">
                    {t({ bn: 'নতুন ফাইলের নাম', en: 'New file name' })}
                  </label>
                  <input id="pdf-md-output" type="text" value={outputName} maxLength={110}
                    onChange={(e) => setOutputName(e.target.value)} placeholder="document.md"
                    style={{ width: '100%', minHeight: 44, padding: '0 12px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15, boxSizing: 'border-box' }} />
                </div>
                {file ? (
                  <div style={{ marginTop: 12 }}>
                    <RewardedAdButton
                      lang={lang}
                      onFreeDownload={() =>
                        downloadBlob(
                          outputName.trim() ? markdownFileName(outputName) : markdownFileName(file.name),
                          new Blob([markdown], { type: 'text/markdown' }),
                        )
                      }
                    />
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'PDF ফাইলটি ছাড়ুন বা বেছে নিন।', en: 'Drop your PDF file or choose it.' })}</li>
          <li>{t({ bn: 'শিরোনাম ও পাতার বিরতি ঠিক করুন — অক্ষরের আকার দেখে শিরোনাম বানাবেন, নাকি শুধু অনুচ্ছেদ রাখবেন; পাতার মাঝে --- লাইন দেবেন কি না।', en: 'Set the headings and page breaks — detect headings from font size or keep plain paragraphs; put a --- line between pages or not.' })}</li>
          <li>{t({ bn: 'চালান — প্রতিটি পাতা পড়া হবে, তারপর ফলাফল দেখে কপি করুন বা ডাউনলোড করুন।', en: 'Run it — each page is read, then preview the result, copy it, or download it.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'PDF-কে পরিষ্কার Markdown ফাইলে বদলে দেয় — নোট অ্যাপ, উইকি ও AI প্রম্পটের জন্য। বড় লেখা শিরোনাম হয়, বুলেট তালিকা হয়, ভাঙা লাইন জোড়া লেগে অনুচ্ছেদ হয়। বিন্যাসের নিখুঁত অনুলিপি নয় — পরিষ্কার লেখাই এর কাজ। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Turns a PDF into a clean Markdown file — for notes apps, wikis and AI prompts. Bigger text becomes headings, bullets become lists, broken lines join into paragraphs. It is not a pixel-perfect copy of the layout — clean text is the point. Your original file stays unchanged.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'স্ক্যান করা PDF-এ কী হবে?', en: 'What happens with a scanned PDF?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'লেখার স্তর না থাকলে কিছুই পাওয়া যায় না — পরিষ্কার বার্তা দেওয়া হয়, খালি ফাইল ডাউনলোড হয় না। স্ক্যান করা ফাইলের লেখা পড়তে OCR লাগে, যা এই টুলে নেই।', en: 'Without a text layer nothing is found — a clear message is shown instead of an empty download. Scanned files need OCR to read, which this tool does not have.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'টেবিল কি Markdown টেবিল হবে?', en: 'Will tables become Markdown tables?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — টেবিল লাইন হিসেবে আসে, Markdown টেবিল হয় না।', en: 'No — tables come across as lines, not Markdown tables.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'মোটা/বাঁকা লেখা বা লিংক কি থাকবে?', en: 'Will bold, italic or links survive?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'মোটা/বাঁকা লেখা ধরা পড়ে না, আর লিংক রূপান্তর হয় না — সরাসরি লেখা URL থেকে যায়, কিন্তু লিংক করা লেখার ঠিকানা হারিয়ে যায়।', en: 'Bold and italic are not detected, and links are not converted — bare URLs survive as text, but linked text loses its address.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'শুধু মোটা অক্ষরে লেখা শিরোনাম কি শিরোনাম হবে?', en: 'Will a heading that is only bold become a heading?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — শিরোনাম চেনা হয় অক্ষরের আকার দেখে। শুধু মোটা অক্ষরে লেখা শিরোনাম সাধারণ অনুচ্ছেদ হয়ে আসে।', en: 'No — headings are detected from font size. A heading that is only bold at body size comes out as a plain paragraph.' })}</p>
        </details>
      </div>
    </section>
  );
}
