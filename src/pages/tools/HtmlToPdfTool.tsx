// Eduvelto — HTML to PDF tool UI (PDF batch 4, 6 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: htmlElementToPdf() in src/lib/tools/htmlCanvasToPdf.ts
// (html2canvas + jsPDF; output pages are pictures, so text is NOT
// selectable and links are NOT clickable — the same trade-off as
// PrintxPDF). Pasted/uploaded HTML is sanitised before rendering:
// scripts, iframes, linked/internal stylesheets and event handlers
// are stripped; inline style attributes are kept. 100% in-browser;
// nothing is uploaded.
import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { downloadBlob, pdfStem } from '../../lib/tools/pdfSample';
import { htmlElementToPdf, sanitizeHtml, type HtmlPdfPageSize } from '../../lib/tools/htmlCanvasToPdf';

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
  color: '#0a3d2c',
};

const textareaStyle: CSSProperties = {
  width: '100%',
  minHeight: 220,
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

const SAMPLE_HTML = `<!DOCTYPE html>
<html>
<head><title>নমুনা পাতা</title></head>
<body>
<h1 style="color:#0a3d2c;">আমার প্রথম পাতা</h1>
<p>এটি একটি নমুনা HTML পাতা — শিরোনাম, অনুচ্ছেদ ও তালিকাসহ।</p>
<h2>যা আছে</h2>
<ul>
<li>প্রথম জিনিসটি</li>
<li>দ্বিতীয় জিনিসটি</li>
<li>তৃতীয় জিনিসটি</li>
</ul>
<p><b>মোটা লেখা</b> আর <i>বাঁকা লেখা</i> — দুটোই থাকে।</p>
</body>
</html>`;

export function HtmlToPdfTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [fileHtml, setFileHtml] = useState('');
  const [pastedHtml, setPastedHtml] = useState('');
  const [pageSize, setPageSize] = useState<HtmlPdfPageSize>('a4');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultName, setResultName] = useState('document.pdf');
  const renderRef = useRef<HTMLDivElement | null>(null);

  /** The HTML that will be rendered: the uploaded file wins over pasted code. */
  const activeHtml = file ? fileHtml : pastedHtml;
  const hasInput = activeHtml.trim() !== '';

  function clearResults(): void {
    setError(null);
    setDone(null);
    setProgress('');
    setResultBlob(null);
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
    if (selected.size > 10 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' }));
      return;
    }
    try {
      const text = await selected.text();
      setFile(selected);
      setFileHtml(text);
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক HTML ফাইল কি না দেখুন।', en: 'Could not read the file — check it is a valid HTML file.' }));
    }
  }

  function loadSample(): void {
    clearResults();
    setFile(null);
    setFileHtml('');
    setPastedHtml(SAMPLE_HTML);
  }

  function removeFiles(): void {
    setFile(null);
    setFileHtml('');
    setPastedHtml('');
    clearResults();
  }

  async function handleConvert(): Promise<void> {
    if (!hasInput || !renderRef.current) return;
    clearResults();
    setBusy(true);
    try {
      const blob = await htmlElementToPdf(renderRef.current, {
        pageSize,
        onProgress: (doneCount, total) =>
          setProgress(
            t({
              bn: `পাতা বানানো হচ্ছে… ${doneCount} / ${total}`,
              en: `Making pages… ${doneCount} / ${total}`,
            }),
          ),
      });
      setProgress('');
      const name = file ? `${pdfStem(file.name)}.pdf` : 'document.pdf';
      setResultName(name);
      setResultBlob(blob);
      setDone(
        t({
          bn: 'PDF তৈরি হয়েছে — নতুন ট্যাবে খুলে পাতার ভাঙন দেখে নিন, তারপর বিনামূল্যে ডাউনলোড করুন।',
          en: 'Your PDF is ready — open it in a new tab to check the page breaks, then download it free.',
        }),
      );
    } catch {
      setProgress('');
      setError(t({ bn: 'PDF বানানো যায়নি — HTML-টি সঠিক কি না দেখে আবার চেষ্টা করুন।', en: 'Could not make the PDF — check the HTML is valid and try again.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="HTML থেকে PDF" titleEn="HTML to PDF" descBn="HTML ফাইল বা লেখা কোড থেকে PDF বানান — ব্রাউজারেই, কোনো আপলোড ছাড়া। লেখা কোডের inline স্টাইল থাকে, স্ক্রিপ্ট আর বাইরের স্টাইলশিট বাদ যায়।" descEn="Turn an HTML file or pasted code into a PDF — right in your browser, nothing uploaded. Inline styles are kept; scripts and outside stylesheets are left out." />
      <PdfBatchLayout
        hasFile={file !== null || pastedHtml.trim() !== ''}
        onRemoveFiles={removeFiles}
        onRun={() => void handleConvert()}
        runDisabled={!hasInput}
        busy={busy}
        runLabelBn="PDF বানান"
        runLabelEn="Make the PDF"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Making…"
        noteBn="PDF-এর পাতাগুলো ছবি হিসেবে থাকে — তাই লেখা সিলেক্ট করা যায় না, লিংকে ক্লিক করা যায় না। বাংলা ও ইমোজি ঠিকমতো দেখায়।"
        noteEn="PDF pages are pictures — so text cannot be selected and links cannot be clicked. Bangla and emoji render correctly."
        dropZone={
          <div>
            <PdfBatchDropZone
              inputId="html-pdf-file"
              labelBn="HTML ফাইল এখানে ছাড়ুন"
              labelEn="Drop your HTML file here"
              hintBn="অথবা ক্লিক করে .html / .htm ফাইল বাছুন — সর্বোচ্চ ১০ MB। ফাইল থাকলে সেটাই ব্যবহৃত হবে, লেখা কোড নয়।"
              hintEn="Or click to choose an .html / .htm file — at most 10 MB. If a file is given, it is used instead of pasted code."
              accept=".html,.htm,text/html"
              onFiles={(files) => void handleFiles(files)}
              below={
                <ButtonRow>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={loadSample}>
                    {t({ bn: 'নমুনা HTML দিয়ে চেষ্টা করুন', en: 'Try with sample HTML' })}
                  </button>
                </ButtonRow>
              }
            />
            <p style={{ ...optionGroupTitleStyle, marginTop: 16 }}>{t({ bn: 'অথবা HTML কোড লিখুন / আটকান', en: 'Or paste / write HTML code' })}</p>
            <textarea
              style={textareaStyle}
              value={pastedHtml}
              onChange={(e) => {
                clearResults();
                setPastedHtml(e.target.value);
              }}
              placeholder="<!DOCTYPE html><html>…"
              aria-label={t({ bn: 'HTML কোড', en: 'HTML code' })}
            />
            {file ? (
              <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — এই ফাইলটিই PDF হবে।`, en: `File: ${file.name} — this file will become the PDF.` })}</p>
            ) : null}
          </div>
        }
        options={
          <div>
            <p style={{ ...optionGroupTitleStyle, marginTop: 0 }}>{t({ bn: 'পাতার আকার', en: 'Page size' })}</p>
            <div role="radiogroup" aria-label={t({ bn: 'পাতার আকার', en: 'Page size' })}>
              <label style={optionRowStyle}>
                <input type="radio" name="html-pdf-size" value="a4" checked={pageSize === 'a4'} onChange={() => setPageSize('a4')} style={{ accentColor: '#0a3d2c', marginTop: 5 }} />
                <span>A4</span>
              </label>
              <label style={optionRowStyle}>
                <input type="radio" name="html-pdf-size" value="letter" checked={pageSize === 'letter'} onChange={() => setPageSize('letter')} style={{ accentColor: '#0a3d2c', marginTop: 5 }} />
                <span>Letter</span>
              </label>
            </div>
            <p style={noteStyle}>{t({ bn: 'স্ক্রিপ্ট, iframe আর বাইরের স্টাইলশিট নিরাপত্তার জন্য বাদ দেওয়া হয় — সেগুলো কখনোই চালানো হয় না।', en: 'Scripts, iframes and outside stylesheets are left out for safety — they are never run.' })}</p>
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              {resultBlob ? (
                <button
                  type="button"
                  style={{ minHeight: 44, padding: '0 16px', borderRadius: 10, border: '1px solid var(--line)', background: '#ffffff', color: '#0a3d2c', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}
                  onClick={() => window.open(URL.createObjectURL(resultBlob), '_blank')}
                >
                  {t({ bn: 'নতুন ট্যাবে খুলুন', en: 'Open in a new tab' })}
                </button>
              ) : null}
              {resultBlob ? (
                <RewardedAdButton
                  lang={lang}
                  onFreeDownload={() => downloadBlob(resultName, resultBlob)}
                />
              ) : null}
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      {/* Off-screen render surface: the sanitised HTML is drawn here and
          captured by html2canvas. Kept out of view, never shown. */}
      <div
        ref={renderRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: -10000,
          top: 0,
          width: 794,
          padding: 24,
          background: '#ffffff',
          color: '#111111',
          fontSize: 15,
          lineHeight: 1.7,
          boxSizing: 'border-box',
        }}
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(activeHtml) }}
      />
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'HTML ফাইলটি ছাড়ুন, অথবা নিচের বাক্সে HTML কোড লিখুন/আটকান। ফাইল থাকলে সেটাই ব্যবহৃত হবে।', en: 'Drop an HTML file, or paste/write HTML code in the box below. If a file is given, it is used.' })}</li>
          <li>{t({ bn: 'পাতার আকার বাছুন — A4 বা Letter।', en: 'Choose the page size — A4 or Letter.' })}</li>
          <li>{t({ bn: 'চালান — লম্বা পাতা নিজে থেকেই ভাগ হয়ে যাবে। তারপর নতুন ট্যাবে খুলে দেখুন বা ডাউনলোড করুন।', en: 'Run it — a long page splits into pages on its own. Then open it in a new tab to check, or download it.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'সংরক্ষিত ওয়েবপাতা (.html/.htm) বা লেখা HTML কোড থেকে ব্রাউজারেই PDF বানায়। লেখার ভেতরের inline স্টাইল থাকে; বাইরের বা ভেতরের স্টাইলশিট আর স্ক্রিপ্ট নিরাপত্তার জন্য বাদ যায়, আর টুলের নিজের সহজ ফন্ট ও ফাঁকা জায়গা ব্যবহৃত হয়। PDF-এর পাতাগুলো ছবি হিসেবে থাকে, তাই লেখা সিলেক্ট করা যায় না আর লিংকে ক্লিক করা যায় না। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Makes a PDF in the browser from a saved web page (.html/.htm) or pasted HTML code. Inline styles are kept; outside or internal stylesheets and scripts are left out for safety, and the tool applies its own simple fonts and spacing. PDF pages are pictures, so text cannot be selected and links cannot be clicked. Your original file stays unchanged.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'স্ক্রিপ্ট বা বাইরের স্টাইলশিট কি চলবে?', en: 'Will scripts or outside stylesheets work?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — নিরাপত্তার জন্য স্ক্রিপ্ট, iframe, লিংক করা বা ভেতরের স্টাইলশিট বাদ দেওয়া হয়; সেগুলো কখনোই চালানো হয় না। শুধু inline স্টাইল থাকে।', en: 'No — scripts, iframes, linked or internal stylesheets are left out for safety; they are never run. Only inline styles are kept.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ছবি কি আসবে?', en: 'Will images appear?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'data: ছবি সবসময় আসে। দূরের (https://) ছবি আসে শুধু সেই সাইট অনুমতি দিলে; আপেক্ষিক পথের (relative path) ছবি আসে না — কারণ ফাইলের পাশে কোনো ওয়েবসাইট নেই। ছবি না এলে বাকি PDF-টি তবুও তৈরি হয়।', en: 'data: images always appear. Remote (https://) images appear only if that site allows it; relative-path images cannot resolve — there is no website around the file. If an image is missing, the rest of the PDF is still made.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'PDF-এর লেখা কি সিলেক্ট করা যাবে?', en: 'Can the PDF text be selected?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — পাতাগুলো ছবি হিসেবে থাকে। তবে বাংলা ও অন্য ভাষার লেখা এবং ইমোজি ঠিকমতো দেখায়। সিলেক্ট করা যায় এমন লেখা চাইলে Text to PDF টুলটি ব্যবহার করুন।', en: 'No — the pages are pictures. But Bangla and other scripts, and emoji, render correctly. If you need selectable text, use the Text to PDF tool.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'খুব লম্বা পাতা কী হবে?', en: 'What happens with a very long page?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'পাতা নিজে থেকেই পাতায় পাতায় ভাগ হয়ে যায় — মাঝখানে কাটা লাইন এড়াতে যতটা সম্ভব ভালো জায়গায় ভাঙা হয়।', en: 'The page splits into pages on its own, breaking at as good a place as possible.' })}</p>
        </details>
      </div>
    </section>
  );
}
