// Eduvelto — Header and Footer tool UI (6 Dec 2026, PDF batch final edit quintet).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: stampPdfHeaderFooter() in src/lib/tools/pdfHeaderFooter.ts
// (pdf-lib, Helvetica — Latin letters only; non-Latin characters
// become '?' and the UI warns). Fill-in codes: {page} page number,
// {total} page count, {date} today's date, {file} file name.
// Footer defaults to "Page {page} of {total}". {page} is the file
// position (page 2 shows 2 even when the cover is skipped).
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import {
  stampPdfHeaderFooter,
  type HeaderFooterColor,
  type StampPosition,
} from '../../lib/tools/pdfHeaderFooter';
import { downloadBlob, formatFileSize, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';
import { localizePdfError } from '../../lib/tools/pdfErrorText';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { latinSafeText } from '../../lib/tools/pdfPageOps';
import { parsePageSelection } from '../../lib/tools/pdfSplitter';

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

const optionLabelStyle: CSSProperties = {
  display: 'block',
  margin: '12px 0 4px',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--tool-primary, #0a3d2c)',
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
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

const warningStyle: CSSProperties = {
  margin: '8px 0 0',
  fontSize: 14,
  lineHeight: 1.6,
  color: '#8a6d1b',
};

const POSITION_LABELS: Record<StampPosition, { bn: string; en: string }> = {
  'top-left': { bn: 'উপরে বামে', en: 'Top left' },
  'top-center': { bn: 'উপরে মাঝখানে', en: 'Top centre' },
  'top-right': { bn: 'উপরে ডানে', en: 'Top right' },
  'bottom-left': { bn: 'নিচে বামে', en: 'Bottom left' },
  'bottom-center': { bn: 'নিচে মাঝখানে', en: 'Bottom centre' },
  'bottom-right': { bn: 'নিচে ডানে', en: 'Bottom right' },
};

const COLOR_LABELS: Record<HeaderFooterColor, { bn: string; en: string }> = {
  black: { bn: 'কালো', en: 'Black' },
  grey: { bn: 'ধূসর', en: 'Grey' },
  'dark-green': { bn: 'গাঢ় সবুজ', en: 'Dark green' },
  red: { bn: 'লাল', en: 'Red' },
  blue: { bn: 'নীল', en: 'Blue' },
};

export function PdfHeaderFooterTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [headerText, setHeaderText] = useState('');
  const [footerText, setFooterText] = useState('Page {page} of {total}');
  const [headerPosition, setHeaderPosition] = useState<StampPosition>('top-center');
  const [footerPosition, setFooterPosition] = useState<StampPosition>('bottom-center');
  const [fontSizeText, setFontSizeText] = useState('12');
  const [color, setColor] = useState<HeaderFooterColor>('black');
  const [skipFirst, setSkipFirst] = useState(false);
  const [pagesText, setPagesText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResultBlob(null);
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
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — ৩ পাতা। এবার হেডার ও ফুটার বসিয়ে দেখুন।', en: 'Sample PDF created — 3 pages. Now try adding a header and footer.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    clearResults();
  }

  const headerHasNonLatin = latinSafeText(headerText) !== headerText;
  const footerHasNonLatin = latinSafeText(footerText) !== footerText;
  const runDisabled = !file || (headerText.trim() === '' && footerText.trim() === '');

  async function handleStamp(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const fontSize = parseLocalizedNumber(fontSizeText);
      if (fontSize === null || fontSize < 6 || fontSize > 24) {
        setError(t({ bn: 'অক্ষরের আকার ৬ থেকে ২৪ পয়েন্টের মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Write a text size between 6 and 24 pt (Bangla digits work too).' }));
        return;
      }
      const pages =
        pagesText.trim() !== '' ? parsePageSelection(pagesText, pageCount) : undefined;
      const result = await stampPdfHeaderFooter(file, {
        headerText,
        footerText,
        headerPosition,
        footerPosition,
        fontSize,
        color,
        skipFirstPage: skipFirst,
        pages,
        fileName: file.name,
      });
      setResultBlob(result.blob);
      setDone(
        t({
          bn: `${result.stampedPages.length} পাতায় হেডার/ফুটার বসানো হয়েছে — ${result.pageCount} পাতার মধ্যে। আকার: ${formatFileSize(file.size)} থেকে ${formatFileSize(result.blob.size)}। নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: `Header/footer stamped on ${result.stampedPages.length} of ${result.pageCount} page(s). Size: ${formatFileSize(file.size)} to ${formatFileSize(result.blob.size)}. Download it free below.`,
        }),
      );
      if (result.hadNonLatin) {
        setDone((prev) =>
          `${prev ?? ''} ${t({ bn: 'বাংলা বা অন্য ভাষার অক্ষর ? হয়ে গেছে — ছাপার অক্ষর শুধু ল্যাটিন অক্ষর লিখতে পারে।', en: 'Non-Latin letters became ? — the stamp font can only write Latin letters.' })}`,
        );
      }
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="হেডার ও ফুটার বসান" titleEn="Header and Footer" descBn="প্রতিটি পাতার উপরে ও নিচে লেখা বসান — পাতার নম্বর, মোট পাতা, আজকের তারিখ বা ফাইলের নামসহ।" descEn="Add a line of text to the top and bottom of every page — with page numbers, page counts, today's date or the file name." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleStamp()}
        runDisabled={runDisabled}
        busy={busy}
        runLabelBn="হেডার ও ফুটার বসান"
        runLabelEn="Add header and footer"
        busyLabelBn="বসানো হচ্ছে…"
        busyLabelEn="Stamping…"
        noteBn="হেডার বা ফুটার যেকোনো একটি খালি রাখলে সেটি বসানো হয় না। দুটোই খালি থাকলে চালানো যায় না।"
        noteEn="Leave the header or the footer empty to skip it. The run button stays off while both are empty."
        dropZone={
          <PdfBatchDropZone
            inputId="pdf-header-footer-file"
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
          <>
            <label style={optionLabelStyle} htmlFor="hf-header">
              {t({ bn: 'হেডার লেখা (খালি রাখলে বসবে না)', en: 'Header text (empty = skip)' })}
            </label>
            <input
              id="hf-header"
              style={inputStyle}
              type="text"
              placeholder="My Report"
              value={headerText}
              onChange={(e) => { setHeaderText(e.target.value); clearResults(); }}
            />
            {headerHasNonLatin ? (
              <p style={warningStyle}>{t({ bn: 'সতর্কতা: বাংলা বা অন্য ভাষার অক্ষর ছাপায় ? হয়ে যাবে — ছাপার অক্ষর শুধু ল্যাটিন অক্ষর লিখতে পারে।', en: 'Note: non-Latin letters will print as ? — the stamp font can only write Latin letters.' })}</p>
            ) : null}
            <label style={optionLabelStyle} htmlFor="hf-header-pos">
              {t({ bn: 'হেডারের অবস্থান', en: 'Header position' })}
            </label>
            <select
              id="hf-header-pos"
              style={inputStyle}
              value={headerPosition}
              onChange={(e) => { setHeaderPosition(e.target.value as StampPosition); clearResults(); }}
            >
              {(['top-left', 'top-center', 'top-right'] as StampPosition[]).map((key) => (
                <option key={key} value={key}>{t(POSITION_LABELS[key])}</option>
              ))}
            </select>
            <label style={optionLabelStyle} htmlFor="hf-footer">
              {t({ bn: 'ফুটার লেখা (খালি রাখলে বসবে না)', en: 'Footer text (empty = skip)' })}
            </label>
            <input
              id="hf-footer"
              style={inputStyle}
              type="text"
              value={footerText}
              onChange={(e) => { setFooterText(e.target.value); clearResults(); }}
            />
            {footerHasNonLatin ? (
              <p style={warningStyle}>{t({ bn: 'সতর্কতা: বাংলা বা অন্য ভাষার অক্ষর ছাপায় ? হয়ে যাবে — ছাপার অক্ষর শুধু ল্যাটিন অক্ষর লিখতে পারে।', en: 'Note: non-Latin letters will print as ? — the stamp font can only write Latin letters.' })}</p>
            ) : null}
            <label style={optionLabelStyle} htmlFor="hf-footer-pos">
              {t({ bn: 'ফুটারের অবস্থান', en: 'Footer position' })}
            </label>
            <select
              id="hf-footer-pos"
              style={inputStyle}
              value={footerPosition}
              onChange={(e) => { setFooterPosition(e.target.value as StampPosition); clearResults(); }}
            >
              {(['bottom-left', 'bottom-center', 'bottom-right'] as StampPosition[]).map((key) => (
                <option key={key} value={key}>{t(POSITION_LABELS[key])}</option>
              ))}
            </select>
            <label style={optionLabelStyle} htmlFor="hf-size">
              {t({ bn: 'অক্ষরের আকার (৬–২৪ পয়েন্ট)', en: 'Text size (6–24 pt)' })}
            </label>
            <input
              id="hf-size"
              style={inputStyle}
              type="text"
              inputMode="decimal"
              value={fontSizeText}
              onChange={(e) => { setFontSizeText(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="hf-color">
              {t({ bn: 'রং', en: 'Colour' })}
            </label>
            <select
              id="hf-color"
              style={inputStyle}
              value={color}
              onChange={(e) => { setColor(e.target.value as HeaderFooterColor); clearResults(); }}
            >
              {(Object.keys(COLOR_LABELS) as HeaderFooterColor[]).map((key) => (
                <option key={key} value={key}>{t(COLOR_LABELS[key])}</option>
              ))}
            </select>
            <label style={optionRowStyle}>
              <input
                type="checkbox"
                checked={skipFirst}
                onChange={(e) => { setSkipFirst(e.target.checked); clearResults(); }}
                style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }}
              />
              <span>{t({ bn: 'প্রথম পাতা পরিষ্কার রাখুন (প্রচ্ছদ)', en: 'Leave the first page clean (cover page)' })}</span>
            </label>
            <label style={optionLabelStyle} htmlFor="hf-pages">
              {t({ bn: 'পাতা (খালি রাখলে সব পাতা, যেমন 2-10)', en: 'Pages (empty = every page, e.g. 2-10)' })}
            </label>
            <input
              id="hf-pages"
              style={inputStyle}
              type="text"
              placeholder="2-10"
              value={pagesText}
              onChange={(e) => { setPagesText(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'কোড: {page} পাতার নম্বর, {total} মোট পাতা, {date} আজকের তারিখ, {file} ফাইলের নাম। ফুটারে সাধারণত লেখা হয়: Page {page} of {total}',
                en: 'Codes: {page} page number, {total} page count, {date} today’s date, {file} file name. The footer usually reads: Page {page} of {total}',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
          </div>
        ) : null}
        {done && resultBlob && file ? (
          <div style={{ marginTop: 12 }}>
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(file.name, 'header-footer'), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
