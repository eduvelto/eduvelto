// Eduvelto — HTML to PDF tool UI (PDF batch 4, 6 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: htmlElementToPdf() in src/lib/tools/htmlCanvasToPdf.ts
// (html2canvas + jsPDF; output pages are pictures, so text is NOT
// selectable and links are NOT clickable — the same trade-off as
// PrintxPDF). Pasted/uploaded HTML is sanitised before rendering:
// scripts, iframes, linked/internal stylesheets and event handlers
// are stripped; inline style attributes are kept.
import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { downloadBlob, pdfStem } from '../../lib/tools/pdfSample';
import { downloadBlobInApp } from '../../lib/nativeFileDownload';
import { isNativeApp } from '../../lib/isNativeApp';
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
  color: 'var(--tool-primary, #0a3d2c)',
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

const SAMPLE_HTML_EN = `<!DOCTYPE html>
<html>
<head><title>Sample page</title></head>
<body>
<h1 style="color:#0a3d2c;">My first page</h1>
<p>This is a sample HTML page — with a heading, a paragraph and a list.</p>
<h2>What is inside</h2>
<ul>
<li>First item</li>
<li>Second item</li>
<li>Third item</li>
</ul>
<p><b>Bold text</b> and <i>italic text</i> — both are kept.</p>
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
    if (selected.size === 0 || !/\.(html?|xhtml)$/i.test(selected.name)) {
      setError(t({ bn: 'একটি .html বা .htm ফাইল বাছুন।', en: 'Choose an .html or .htm file.' }));
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' }));
      return;
    }
    try {
      const text = await selected.text();
      if (text.trim() === '') {
        setError(t({ bn: 'ফাইলটি খালি — HTML লেখা আছে এমন ফাইল বাছুন।', en: 'The file is empty — choose a file that contains HTML.' }));
        return;
      }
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
    setPastedHtml(lang === 'bn' ? SAMPLE_HTML : SAMPLE_HTML_EN);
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
      <ToolHero titleBn="HTML থেকে PDF" titleEn="HTML to PDF" descBn="HTML ফাইল বা লেখা কোড থেকে PDF বানান, লেখা কোডের inline স্টাইল থাকে, স্ক্রিপ্ট আর বাইরের স্টাইলশিট বাদ যায়।" descEn="Turn an HTML file or pasted code into a PDF. Inline styles are kept; scripts and outside stylesheets are left out." />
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
                <input type="radio" name="html-pdf-size" value="a4" checked={pageSize === 'a4'} onChange={() => { setPageSize('a4'); clearResults(); }} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
                <span>A4</span>
              </label>
              <label style={optionRowStyle}>
                <input type="radio" name="html-pdf-size" value="letter" checked={pageSize === 'letter'} onChange={() => { setPageSize('letter'); clearResults(); }} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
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
                  style={{ minHeight: 44, padding: '0 16px', borderRadius: 10, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--tool-primary, #0a3d2c)', fontSize: 15, fontWeight: 600, cursor: 'pointer' }}
                  // v0.2.7 (A1): window.open(blob:) does nothing in the
                  // app WebView — open the PDF through the native share
                  // sheet instead (the user picks a PDF viewer). The
                  // browser keeps opening a new tab.
                  onClick={() => {
                    if (isNativeApp()) {
                      void downloadBlobInApp(resultBlob, resultName);
                    } else {
                      const url = URL.createObjectURL(resultBlob);
                      window.open(url, '_blank');
                      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
                    }
                  }}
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
    </section>
  );
}
