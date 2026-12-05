// Eduvelto — Markdown to PDF tool UI (PDF batch 4, 6 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: marked (markdownToHtml in src/lib/tools/markdownToPdf.ts)
// renders the Markdown into a styled preview; the preview element is
// captured to PDF with htmlElementToPdf() (html2canvas + jsPDF).
// Output pages are pictures — text is NOT selectable and links are NOT
// clickable — but Bangla and emoji render correctly, which is this
// tool's advantage over the text-based text-to-pdf. 100% in-browser;
// nothing is uploaded.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { htmlElementToPdf, type HtmlPdfPageSize } from '../../lib/tools/htmlCanvasToPdf';
import { MARKDOWN_PREVIEW_CSS, SAMPLE_MARKDOWN, markdownPdfFileName, markdownToHtml } from '../../lib/tools/markdownToPdf';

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
  minHeight: 260,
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

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '0 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
  boxSizing: 'border-box',
};

const previewStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  border: '1px solid var(--line)',
  background: '#ffffff',
};

export function MarkdownToPdfTool() {
  const { t, lang } = useLanguage();
  const [markdown, setMarkdown] = useState('');
  const [html, setHtml] = useState('');
  const [fileName, setFileName] = useState('document');
  const [pageSize, setPageSize] = useState<HtmlPdfPageSize>('a4');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  // Render the Markdown to HTML (debounced by the input itself — the
  // preview updates as you type, and the same element is captured).
  useEffect(() => {
    let live = true;
    if (markdown.trim() === '') {
      setHtml('');
      return;
    }
    void markdownToHtml(markdown).then((rendered) => {
      if (live) setHtml(rendered);
    });
    return () => {
      live = false;
    };
  }, [markdown]);

  const hasInput = markdown.trim() !== '';

  function clearResults(): void {
    setError(null);
    setDone(null);
    setProgress('');
    setResultBlob(null);
  }

  function loadSample(): void {
    clearResults();
    setMarkdown(SAMPLE_MARKDOWN);
  }

  function removeInput(): void {
    setMarkdown('');
    setHtml('');
    clearResults();
  }

  async function handleConvert(): Promise<void> {
    if (!hasInput || !previewRef.current) return;
    clearResults();
    setBusy(true);
    try {
      const blob = await htmlElementToPdf(previewRef.current, {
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
      setResultBlob(blob);
      setDone(
        t({
          bn: 'PDF তৈরি হয়েছে — নিচের প্রিভিউটিই পাতায় পাতায় গেছে। বিনামূল্যে ডাউনলোড করুন।',
          en: 'Your PDF is ready — the preview below is what went onto the pages. Download it free.',
        }),
      );
    } catch {
      setProgress('');
      setError(t({ bn: 'PDF বানানো যায়নি — লেখাটি ঠিক আছে কি না দেখে আবার চেষ্টা করুন।', en: 'Could not make the PDF — check the text and try again.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <style>{MARKDOWN_PREVIEW_CSS}</style>
      <ToolHero titleBn="Markdown থেকে PDF" titleEn="Markdown to PDF" descBn="Markdown লেখা থেকে পরিষ্কার, সুন্দর PDF বানান — শিরোনাম, তালিকা, টেবিল, উদ্ধৃতি, লিংক আর কোডসহ।" descEn="Turn Markdown into a clean, styled PDF — with headings, lists, tables, quotes, links and code blocks." />
      <PdfBatchLayout
        hasFile={hasInput}
        onRemoveFiles={removeInput}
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
            <textarea
              id="md-pdf-input"
              style={textareaStyle}
              value={markdown}
              onChange={(e) => {
                clearResults();
                setMarkdown(e.target.value);
              }}
              placeholder={'# শিরোনাম\n\nএখানে Markdown লিখুন…\n\n- প্রথম পয়েন্ট\n- দ্বিতীয় পয়েন্ট'}
              aria-label={t({ bn: 'Markdown লেখা', en: 'Markdown text' })}
            />
            <ButtonRow>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={loadSample}>
                {t({ bn: 'নমুনা Markdown দিয়ে চেষ্টা করুন', en: 'Try with sample Markdown' })}
              </button>
            </ButtonRow>
            <p style={noteStyle}>{t({ bn: '.md ফাইল থাকলে যেকোনো এডিটরে খুলে এখানে আটকে দিন — ফাইল সরাসরি নেওয়া হয় না।', en: 'If you have a .md file, open it in any editor and paste it here — files are not taken directly.' })}</p>
          </div>
        }
        options={
          <div>
            <p style={{ ...optionGroupTitleStyle, marginTop: 0 }}>{t({ bn: 'পাতার আকার', en: 'Page size' })}</p>
            <div role="radiogroup" aria-label={t({ bn: 'পাতার আকার', en: 'Page size' })}>
              <label style={optionRowStyle}>
                <input type="radio" name="md-pdf-size" value="a4" checked={pageSize === 'a4'} onChange={() => setPageSize('a4')} style={{ accentColor: '#0a3d2c', marginTop: 5 }} />
                <span>A4</span>
              </label>
              <label style={optionRowStyle}>
                <input type="radio" name="md-pdf-size" value="letter" checked={pageSize === 'letter'} onChange={() => setPageSize('letter')} style={{ accentColor: '#0a3d2c', marginTop: 5 }} />
                <span>Letter</span>
              </label>
            </div>
            <p style={optionGroupTitleStyle}>{t({ bn: 'ফাইলের নাম', en: 'File name' })}</p>
            <input
              id="md-pdf-name"
              style={inputStyle}
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              placeholder="document"
            />
            <p style={noteStyle}>{t({ bn: 'ডাউনলোড হওয়া ফাইলের নাম — .pdf নিজে থেকেই যোগ হবে।', en: 'The name of the downloaded file — .pdf is added automatically.' })}</p>
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {html ? (
          <div style={previewStyle}>
            <p style={{ ...optionGroupTitleStyle, marginTop: 0 }}>{t({ bn: 'প্রিভিউ — এটিই PDF হবে', en: 'Preview — this is what the PDF will look like' })}</p>
            <div ref={previewRef} className="ev-md-preview" dangerouslySetInnerHTML={{ __html: html }} />
          </div>
        ) : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {resultBlob ? (
              <div style={{ marginTop: 12 }}>
                <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(markdownPdfFileName(fileName), resultBlob)} />
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'Markdown লেখা বাক্সে লিখুন বা আটকে দিন — .md ফাইল থাকলে এডিটরে খুলে আটকান।', en: 'Write or paste your Markdown in the box — if you have a .md file, open it in an editor and paste it.' })}</li>
          <li>{t({ bn: 'পাতার আকার (A4/Letter) আর ফাইলের নাম ঠিক করুন — নিচের প্রিভিউতেই দেখা যাবে PDF কেমন হবে।', en: 'Set the page size (A4/Letter) and the file name — the preview below shows what the PDF will look like.' })}</li>
          <li>{t({ bn: 'চালান — লম্বা লেখা নিজে থেকেই পাতায় পাতায় ভাগ হয়ে যাবে। তারপর ডাউনলোড করুন।', en: 'Run it — long text splits into pages on its own. Then download it.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'লেখা Markdown (শিরোনাম, তালিকা, টেবিল, উদ্ধৃতি, লিংক, কোড ব্লক) থেকে পরিষ্কার, সুন্দর PDF বানায় — A4 বা Letter পাতায়। PDF-এর পাতাগুলো ছবি হিসেবে থাকে, তাই যেকোনো ভাষা ও ইমোজি ঠিকমতো দেখায়। আসল লেখা অপরিবর্তিত থাকে।', en: 'Turns pasted Markdown (headings, lists, tables, quotes, links, code blocks) into a clean, styled PDF on A4 or Letter pages. The PDF pages are pictures, so any language and emoji render correctly. Your original text stays unchanged.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'PDF-এর লেখা কি সিলেক্ট করা যাবে?', en: 'Can the PDF text be selected?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — পাতাগুলো ছবি হিসেবে থাকে। তবে বাংলা ও ইমোজি ঠিকমতো দেখায়, যা লেখা-ভিত্তিক PDF-এ হয় না। সিলেক্ট করা যায় এমন লেখা চাইলে Text to PDF টুলটি ব্যবহার করুন।', en: 'No — the pages are pictures. But Bangla and emoji render correctly, which text-based PDFs cannot do. If you need selectable text, use the Text to PDF tool.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন Markdown জিনিসগুলো কাজ করে?', en: 'Which Markdown features work?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'শিরোনাম (#, ##, ###), মোটা/বাঁকা লেখা, বুলেট ও নম্বর তালিকা, টেবিল, উদ্ধৃতি (>), লিংক, ইনলাইন কোড আর কোড ব্লক (```) — সবই দেখায়।', en: 'Headings (#, ##, ###), bold/italic, bullet and numbered lists, tables, quotes (>), links, inline code and code blocks (```) — all render.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '.md ফাইল কি সরাসরি দেওয়া যায়?', en: 'Can I give a .md file directly?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — ফাইল সরাসরি নেওয়া হয় না। যেকোনো এডিটরে খুলে লেখাটি এখানে আটকে দিন।', en: 'No — files are not taken directly. Open it in any editor and paste the text here.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'খুব লম্বা লেখা কী হবে?', en: 'What happens with very long text?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'লেখা নিজে থেকেই পাতায় পাতায় ভাগ হয়ে যায়। খালি বাক্স থাকলে চালানোর বোতামটি বন্ধ থাকে।', en: 'The text splits into pages on its own. If the box is empty, the run button stays disabled.' })}</p>
        </details>
      </div>
    </section>
  );
}
