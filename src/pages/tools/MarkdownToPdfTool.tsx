// Eduvelto — Markdown to PDF tool UI (PDF batch 4, 6 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: marked (markdownToHtml in src/lib/tools/markdownToPdf.ts)
// renders the Markdown into a styled preview for on-screen display;
// the PDF is built by the hybrid text builder (markdownToPdf in the
// same file): Latin text is real jsPDF text (selectable, searchable),
// Bangla lines are canvas PNG lines that look right but cannot be
// selected or copied.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { MARKDOWN_PREVIEW_CSS, SAMPLE_MARKDOWN, markdownPdfFileName, markdownToHtml, markdownToPdf, type MarkdownPdfPageSize } from '../../lib/tools/markdownToPdf';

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

const SAMPLE_MARKDOWN_EN = `# My notes

This is a sample Markdown text — with a heading, a list, a table and code.

## What I learned

- Remember the first point
- Remember the second point
- Remember the third point

## The steps

1. First, write the text
2. Then make the PDF
3. Finally, download it

## A table

| Subject | Marks |
| --- | --- |
| Bangla | 90 |
| English | 85 |

> Good notes mean half the studying is done.

\`\`\`
const hello = "Eduvelto";
console.log(hello);
\`\`\`

Learn more at [Eduvelto](https://eduvelto.com).
`;

export function MarkdownToPdfTool() {
  const { t, lang } = useLanguage();
  const [markdown, setMarkdown] = useState('');
  const [html, setHtml] = useState('');
  const [fileName, setFileName] = useState('document');
  const [pageSize, setPageSize] = useState<MarkdownPdfPageSize>('a4');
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
    setMarkdown(lang === 'bn' ? SAMPLE_MARKDOWN : SAMPLE_MARKDOWN_EN);
  }

  function loadMarkdownFile(f: File): void {
    void f.text().then((text) => {
      clearResults();
      setMarkdown(text);
      setFileName(f.name.replace(/\.(md|markdown|txt)$/i, ''));
    }).catch(() => setError(t({ bn: 'ফাইলটি পড়া যায়নি।', en: 'The file could not be read.' })));
  }

  function removeInput(): void {
    setMarkdown('');
    setHtml('');
    clearResults();
  }

  async function handleConvert(): Promise<void> {
    if (!hasInput) return;
    clearResults();
    setBusy(true);
    try {
      const blob = await markdownToPdf(markdown, { pageSize });
      setProgress('');
      setResultBlob(blob);
      setDone(
        t({
          bn: 'PDF তৈরি হয়েছে — লাতিন লেখা সিলেক্ট করা যায়; বাংলা লাইনগুলো ঠিকমতো দেখায়। বিনামূল্যে ডাউনলোড করুন।',
          en: 'Your PDF is ready — Latin text is selectable; Bangla lines render correctly. Download it free.',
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
        noteBn="লাতিন লেখা সিলেক্ট করা যায়; বাংলা লাইনগুলো দেখতে ঠিক থাকে কিন্তু সিলেক্ট বা কপি করা যায় না।"
        noteEn="Latin text is selectable; Bangla lines look right but cannot be selected or copied."
        dropZone={
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) loadMarkdownFile(f);
            }}
          >
            <textarea
              id="md-pdf-input"
              style={textareaStyle}
              value={markdown}
              onChange={(e) => {
                clearResults();
                setMarkdown(e.target.value);
              }}
              onPaste={(e) => {
                const f = e.clipboardData?.files?.[0];
                if (f) { e.preventDefault(); loadMarkdownFile(f); }
              }}
              placeholder={t({ bn: '# শিরোনাম\n\nএখানে Markdown লিখুন…\n\n- প্রথম পয়েন্ট\n- দ্বিতীয় পয়েন্ট', en: '# Heading\n\nWrite Markdown here…\n\n- First point\n- Second point' })}
              aria-label={t({ bn: 'Markdown লেখা', en: 'Markdown text' })}
            />
            <ButtonRow>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={loadSample}>
                {t({ bn: 'নমুনা Markdown দিয়ে চেষ্টা করুন', en: 'Try with sample Markdown' })}
              </button>
            </ButtonRow>
            <p style={noteStyle}>{t({ bn: '.md ফাইল এখানে ছেড়ে দিন বা আটকে দিন, অথবা লেখা সরাসরি লিখুন।', en: 'Drop or paste a .md file here, or type the Markdown directly.' })}</p>
          </div>
        }
        options={
          <div>
            <p style={{ ...optionGroupTitleStyle, marginTop: 0 }}>{t({ bn: 'পাতার আকার', en: 'Page size' })}</p>
            <div role="radiogroup" aria-label={t({ bn: 'পাতার আকার', en: 'Page size' })}>
              <label style={optionRowStyle}>
                <input type="radio" name="md-pdf-size" value="a4" checked={pageSize === 'a4'} onChange={() => { setPageSize('a4'); clearResults(); }} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
                <span>A4</span>
              </label>
              <label style={optionRowStyle}>
                <input type="radio" name="md-pdf-size" value="letter" checked={pageSize === 'letter'} onChange={() => { setPageSize('letter'); clearResults(); }} style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }} />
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
    </section>
  );
}
