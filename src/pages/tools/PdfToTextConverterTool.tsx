// Eduvelto — PDF to Text Converter tool UI (2 Dec 2026).
//
// Extracts text from a PDF with pdf.js, keeping line breaks; an
// optional page range extracts only the chosen pages. Honest limits: a
// scanned / image PDF has no text layer to extract, so the tool says
// so instead of delivering empty text; complex layouts extract as
// plain text and layout is not preserved. Max file size 20 MB.
import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, ToolSection, errorStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { PDF_TO_TEXT_MAX_MB, PDF_TO_TEXT_MAX_PAGES, PDF_TO_TEXT_MIN_TEXT_CHARS, extractPdfText, textFileName, validatePdfTextFile, type PdfTextResult } from '../../lib/tools/pdfToText';
import { normalizeBanglaDigits, parsePageSelection } from '../../lib/tools/pdfSplitter';
import { baseNameOf } from '../../lib/tools/pdfToJpg';

export function PdfToTextConverterTool() {
  const { t } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState('');
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<PdfTextResult | null>(null);
  const [pageRange, setPageRange] = useState('');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function pickFile(next: File | null) {
    setResult(null);
    setError('');
    if (!next) {
      setFile(null);
      setFileName('');
      return;
    }
    try {
      validatePdfTextFile(next);
    } catch (err) {
      setFile(null);
      setFileName('');
      setError(err instanceof Error ? err.message : 'error');
      return;
    }
    setFile(next);
    setFileName(next.name);
  }

  async function handleExtract() {
    if (!file || extracting) return;
    setExtracting(true);
    setError('');
    setResult(null);
    setProgress(null);
    try {
      let pages: number[] | undefined;
      if (pageRange.trim() !== '') {
        // A single range wider than the page cap can never extract;
        // reject it before parsing expands it page by page.
        const tooWide = normalizeBanglaDigits(pageRange)
          .split(',')
          .some((token) => {
            const m = /^\s*(\d+)\s*-\s*(\d+)\s*$/.exec(token);
            return m !== null && Number(m[2]) - Number(m[1]) + 1 > PDF_TO_TEXT_MAX_PAGES;
          });
        if (tooWide) {
          setError(`extracts up to ${PDF_TO_TEXT_MAX_PAGES} pages at a time`);
          return;
        }
        try {
          // Syntax + Bangla digits here; the real page-count bound is
          // checked inside extractPdfText once the PDF is open.
          pages = parsePageSelection(pageRange, Number.MAX_SAFE_INTEGER);
        } catch {
          setError('bad-range');
          return;
        }
      }
      const extracted = await extractPdfText(file, {
        pages,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      setResult(extracted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'error');
    } finally {
      setExtracting(false);
      setProgress(null);
    }
  }

  function handleDownload() {
    if (!result || !fileName) return;
    const blob = new Blob([result.text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = textFileName(baseNameOf(fileName));
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const hasNoText = result !== null && result.charCount < PDF_TO_TEXT_MIN_TEXT_CHARS;

  return (
    <ToolSection id="pdf-to-text-converter-title" titleBn="পিডিএফ থেকে টেক্সট" titleEn="PDF to Text Converter"
      descBn="পিডিএফ ফাইলের লেখা লাইন ঠিক রেখে বের করে টেক্সট হিসেবে কপি করুন"
      descEn="Extract text from a PDF, keeping line breaks, and copy it as plain text.">
      <p style={noteStyle}>
        {t({
          bn: `সর্বোচ্চ ফাইল সাইজ ${PDF_TO_TEXT_MAX_MB} MB। একবারে সর্বোচ্চ ${PDF_TO_TEXT_MAX_PAGES} পাতা — বড় পিডিএফের জন্য নিচে পাতার পরিসর বেছে নিন।`,
          en: `Maximum file size ${PDF_TO_TEXT_MAX_MB} MB. At most ${PDF_TO_TEXT_MAX_PAGES} pages at a time — for a longer PDF, choose a page range below.`,
        })}
      </p>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="pdf-to-text-file">
          {t({ bn: 'পিডিএফ ফাইল বেছে নিন', en: 'Choose a PDF file' })}
        </label>
        <input
          ref={inputRef}
          id="pdf-to-text-file"
          style={inputStyle}
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
        />
        {fileName !== '' && (
          <p style={noteStyle}>{fileName}</p>
        )}
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="pdf-to-text-range">
          {t({ bn: 'পাতার পরিসর (ঐচ্ছিক, যেমন 1,3-5 বা ১,৩-৫)', en: 'Page range (optional, e.g. 1,3-5)' })}
        </label>
        <input
          id="pdf-to-text-range"
          style={inputStyle}
          type="text"
          inputMode="numeric"
          value={pageRange}
          placeholder="1,3-5"
          onChange={(e) => { setPageRange(e.target.value); setResult(null); setError(''); }}
        />
        <p style={noteStyle}>
          {t({
            bn: 'খালি রাখলে সব পাতার লেখা বের হবে।',
            en: 'Leave it empty to extract every page.',
          })}
        </p>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <button type="button" className="ev-btn" style={{ minHeight: 44 }}
          disabled={!file || extracting}
          onClick={() => { void handleExtract(); }}>
          {extracting
            ? t({ bn: 'লেখা বের করা হচ্ছে…', en: 'Extracting text…' })
            : t({ bn: 'লেখা বের করুন', en: 'Extract text' })}
        </button>
        {file && (
          <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            onClick={() => {
              pickFile(null);
              if (inputRef.current) inputRef.current.value = '';
            }}>
            {t({ bn: 'ফাইল সরান', en: 'Remove file' })}
          </button>
        )}
      </div>

      {extracting && progress ? (
        <p style={noteStyle} role="status">
          {t({ bn: 'লেখা বের করা হচ্ছে… পাতা ', en: 'Extracting… page ' })}
          {progress.done}/{progress.total}
        </p>
      ) : null}

      {error !== '' && (
        <p style={errorStyle} role="alert">
          {error === 'bad-range'
            ? t({ bn: 'পাতার পরিসর ঠিক নেই — যেমন "1,3-5" বা "১,৩-৫" লিখুন, অথবা খালি রাখুন।', en: 'The page range is not valid — write e.g. "1,3-5", or leave it empty.' })
            : error.includes('out of range')
              ? t({ bn: 'পরিসরের কোনো পাতা এই পিডিএফে নেই — মোট পাতা অনুযায়ী পরিসর ঠিক করুন।', en: error })
              : error.includes('at a time')
                ? t({ bn: `একবারে সর্বোচ্চ ${PDF_TO_TEXT_MAX_PAGES} পাতা বের করা যায় — ওপরে পাতার পরিসর বেছে আবার চেষ্টা করুন।`, en: error })
                : t({ bn: 'ফাইলটি পড়া যায়নি — ফাইলটি সত্যিই পিডিএফ কি না, পাসওয়ার্ড দেওয়া কি না, আর সাইজ সীমার মধ্যে আছে কি না দেখুন।', en: 'Could not read this file — check that it is really a PDF, is not password-protected, and is within the size limit.' })}
        </p>
      )}

      {result && (
        <div style={resultStyle} role="status">
          {hasNoText ? (
            <p style={{ margin: 0 }}>
              {t({
                bn: 'এই পিডিএফে পড়ার মতো লেখা পাওয়া যায়নি — সম্ভবত এটি স্ক্যান করা বা ছবির পিডিএফ। ছবির পাতা থেকে লেখা বের করা যায় না।',
                en: 'No readable text was found in this PDF — it is probably a scanned or image PDF. Text cannot be extracted from pictures of pages.',
              })}
            </p>
          ) : (
            <>
              <p style={{ margin: '0 0 6px', fontSize: 16 }}>
                {t({ bn: 'বের করা লেখা', en: 'Extracted text' })}
              </p>
              <p style={{ ...noteStyle, margin: '0 0 8px' }}>
                {t({ bn: 'পাতা ', en: 'Pages ' })}
                {result.selectedPages.join(', ')}
                {t({ bn: ` (মোট ${result.pageCount} পাতার মধ্যে)`, en: ` (of ${result.pageCount} in the PDF)` })}
                {' · '}
                {result.wordCount}
                {t({ bn: 'টি শব্দ', en: ' words' })}
                {' · '}
                {result.charCount}
                {t({ bn: 'টি অক্ষর', en: ' characters' })}
              </p>
              {result.pagesWithText < result.selectedPages.length ? (
                <p style={{ ...noteStyle, margin: '0 0 8px' }}>
                  {t({
                    bn: 'কিছু বাছাই করা পাতায় লেখা পাওয়া যায়নি — সেগুলো সম্ভবত স্ক্যান করা বা ছবির পাতা। নিচে পাতা অনুযায়ী দেখুন।',
                    en: 'Some chosen pages had no readable text — they are probably scanned or image pages. See the per-page text below.',
                  })}
                </p>
              ) : null}
              <textarea
                style={{ ...inputStyle, minHeight: 220, resize: 'vertical', fontFamily: 'inherit' }}
                readOnly
                value={result.text}
                aria-label={t({ bn: 'বের করা লেখা', en: 'Extracted text' })}
              />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <CopyBtn text={result.text} labelBn="সব লেখা কপি করুন" labelEn="Copy all text" />
                <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 36, padding: '6px 12px', fontSize: 14 }}
                  onClick={handleDownload}>
                  {t({ bn: '.txt হিসেবে ডাউনলোড করুন', en: 'Download as .txt' })}
                </button>
              </div>
              {result.perPage.map((page) => (
                <div key={page.page} style={{ marginTop: 14 }}>
                  <p style={{ ...labelStyle, marginBottom: 4 }}>
                    {t({ bn: `পৃষ্ঠা ${page.page}`, en: `Page ${page.page}` })}
                  </p>
                  <pre style={{
                    margin: 0,
                    padding: '10px 12px',
                    borderRadius: 8,
                    border: '1px solid var(--line)',
                    background: 'var(--surface)',
                    color: 'var(--heading)',
                    fontSize: 14,
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                  }}>
                    {page.text === '' ? t({ bn: '(এই পৃষ্ঠায় লেখা নেই)', en: '(no text on this page)' }) : page.text}
                  </pre>
                </div>
              ))}
            </>
          )}
        </div>
      )}

      <p style={noteStyle}>
        {t({
          bn: 'জটিল লেআউট বা টেবিলের লেখা সাধারণ টেক্সট হিসেবে বের হয় — পাতার সাজানো রূপ থাকে না। স্ক্যান করা পিডিএফে লেখার স্তর থাকে না, তাই সেখান থেকে লেখা বের করা যায় না।',
          en: 'Complex layouts and tables come out as plain text — the page layout is not kept. Scanned PDFs have no text layer, so no text can be extracted from them.',
        })}
      </p>
    </ToolSection>
  );
}
