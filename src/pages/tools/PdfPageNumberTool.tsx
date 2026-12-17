// Eduvelto — PDF Page Number Adder tool UI (landed 27 Nov 2026, A-tools).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: stampPdfPageNumbers() + latinSafeText() in src/lib/tools/pdfPageOps.ts (Helvetica Latin font only in phase 1 — Bangla digits need an embedded font, phase 2).
import {useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {ToolHero, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import RewardedAdButton from '../../components/RewardedAdButton';
import { stampPdfPageNumbers, getPdfPageCount, latinSafeText, sanitizePdfFileName, type PageNumberPosition, type PageNumberFormat } from '../../lib/tools/pdfPageOps';
import { downloadBlob, formatFileSize, pdfOutputName } from '../../lib/tools/pdfSample';
import { localizePdfError, looksLikePdf } from '../../lib/tools/pdfErrorText';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';


const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};



// v0.2.7 (A1): downloadBlob is the canonical app-aware helper from
// pdfSample (native path: cache + share sheet) — no local copy.

const POSITIONS: readonly { id: PageNumberPosition; bn: string; en: string }[] = [
  { id: 'top-left', bn: 'উপরে বামে', en: 'Top left' },
  { id: 'top-center', bn: 'উপরে মাঝখানে', en: 'Top centre' },
  { id: 'top-right', bn: 'উপরে ডানে', en: 'Top right' },
  { id: 'bottom-left', bn: 'নিচে বামে', en: 'Bottom left' },
  { id: 'bottom-center', bn: 'নিচে মাঝখানে', en: 'Bottom centre' },
  { id: 'bottom-right', bn: 'নিচে ডানে', en: 'Bottom right' },
];

const FORMATS: readonly { id: PageNumberFormat; bn: string; en: string }[] = [
  { id: 'n', bn: 'শুধু নম্বর (১)', en: 'Number only (1)' },
  { id: 'page-n', bn: 'Page ১', en: 'Page 1' },
  { id: 'page-n-of-p', bn: 'Page ১ of ১২', en: 'Page 1 of 12' },
  { id: 'n-of-p', bn: '১/১২', en: '1/12' },
  { id: 'custom', bn: 'নিজের মতো', en: 'Custom' },
];

export function PdfPageNumberTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [position, setPosition] = useState<PageNumberPosition>('bottom-center');
  const [format, setFormat] = useState<PageNumberFormat>('n');
  const [customFormat, setCustomFormat] = useState('— {n} —');
  const [startAt, setStartAt] = useState('1');
  const [skipFirst, setSkipFirst] = useState(false);
  const [facing, setFacing] = useState(false);
  const [fontSize, setFontSize] = useState('14');
  const [margin, setMargin] = useState('36');
  const [headerText, setHeaderText] = useState('');
  const [footerText, setFooterText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('');

  // Any option change makes a finished result stale.
  function invalidate(): void { setDone(null); setResultBlob(null); }

  const headerHasBangla = headerText !== '' && latinSafeText(headerText) !== headerText;
  const footerHasBangla = footerText !== '' && latinSafeText(footerText) !== footerText;

  function clearFile(): void {
    setFile(null); setPageCount(0); setError(null); invalidate(); setOutputName('');
  }

  async function handleFile(selected: File): Promise<void> {
    setError(null);
    invalidate();
    if (!looksLikePdf(selected)) {
      setFile(null); setPageCount(0);
      setError(t({ bn: 'শুধু PDF ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' }));
      return;
    }
    if (selected.size > 50 * 1024 * 1024) {
      setFile(null); setPageCount(0);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
      setOutputName(pdfOutputName(selected.name, 'numbered'));
    } catch (e) {
      setFile(null); setPageCount(0);
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }

  async function handleStamp(): Promise<void> {
    if (!file) return;
    setError(null);
    invalidate();
    // Numeric fields accept Bangla digits; invalid values get an
    // honest message instead of silently falling back to a default.
    const start = parseLocalizedNumber(startAt);
    if (start === null || !Number.isInteger(start) || start < 1) {
      setError(t({ bn: 'শুরুর নম্বর ১ বা তার বেশি পূর্ণ সংখ্যা লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Write a starting number that is a whole number of 1 or more (Bangla digits work too).' }));
      return;
    }
    const size = parseLocalizedNumber(fontSize);
    if (size === null || size < 8 || size > 24) {
      setError(t({ bn: 'অক্ষরের আকার ৮ থেকে ২৪-এর মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Write a font size between 8 and 24 (Bangla digits work too).' }));
      return;
    }
    const edge = parseLocalizedNumber(margin);
    if (edge === null || edge < 0 || edge > 200) {
      setError(t({ bn: 'কিনারা থেকে দূরত্ব ০ থেকে ২০০ পয়েন্টের মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Write a margin between 0 and 200 points (Bangla digits work too).' }));
      return;
    }
    if (skipFirst && pageCount <= 1) {
      setError(t({ bn: 'এই PDF-এ মাত্র একটি পাতা — প্রথম পাতা বাদ দিলে কোনো পাতাতেই নম্বর বসবে না। বাদ দেওয়ার টিক তুলে দিন।', en: 'This PDF has only one page — skipping the first page would leave no page numbered. Untick the skip option.' }));
      return;
    }
    if (format === 'custom' && !customFormat.includes('{n}')) {
      setError(t({ bn: 'নিজের ধরনে {n} থাকতেই হবে — যেমন — {n} —।', en: 'The custom format must contain {n} — for example — {n} —.' }));
      return;
    }
    setBusy(true);
    try {
      const blob = await stampPdfPageNumbers(file, {
        position,
        format,
        customFormat: format === 'custom' ? customFormat : undefined,
        startAt: start,
        skipFirstPage: skipFirst,
        facingPages: facing,
        fontSize: size,
        margin: edge,
        headerText: headerText || undefined,
        footerText: footerText || undefined,
      });
      setResultBlob(blob);
      const numbered = skipFirst ? pageCount - 1 : pageCount;
      setDone(t({ bn: `${numbered}টি পাতায় নম্বর বসানো হয়েছে। মূল ফাইল ${formatFileSize(file.size)} (${pageCount} পাতা), নতুন ফাইল ${formatFileSize(blob.size)}। নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `Page numbers added to ${numbered} page(s). Original ${formatFileSize(file.size)} (${pageCount} pages), new file ${formatFileSize(blob.size)}. Download it free below.` }));
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="PDF পাতায় নম্বর বসান" titleEn="PDF Page Number Adder" descBn="PDF-এর প্রতিটি পাতায় নম্বর বসান — অবস্থান, ধরন ও শুরুর নম্বর বেছে নিন।" descEn="Add page numbers to every page of a PDF — choose the position, format and starting number." chipBn="নম্বর লেখা হিসেবে বসে — ফাইলের আকার প্রায় বাড়ে না" chipEn="Numbers are stamped as text — file size barely changes" />
      <PdfFilePicker id="pn-file" labelBn="PDF ফাইল (সর্বোচ্চ ৫০ MB)" labelEn="PDF file (at most 50 MB)" file={file} pageCount={pageCount || null} maxMb={50} onFile={(f) => void handleFile(f)} onClear={clearFile} />
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {file && pageCount > 0 ? (
        <>
          <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
            <div>
              <label style={labelStyle} htmlFor="pn-position">{t({ bn: 'নম্বরের অবস্থান', en: 'Number position' })}</label>
              <select id="pn-position" style={inputStyle} value={position} onChange={(e) => { setPosition(e.target.value as PageNumberPosition); invalidate(); }}>
                {POSITIONS.map((p) => (<option key={p.id} value={p.id}>{t({ bn: p.bn, en: p.en })}</option>))}
              </select>
            </div>
            <div>
              <label style={labelStyle} htmlFor="pn-format">{t({ bn: 'নম্বরের ধরন', en: 'Number format' })}</label>
              <select id="pn-format" style={inputStyle} value={format} onChange={(e) => { setFormat(e.target.value as PageNumberFormat); invalidate(); }}>
                {FORMATS.map((f) => (<option key={f.id} value={f.id}>{t({ bn: f.bn, en: f.en })}</option>))}
              </select>
            </div>
            {format === 'custom' ? (
              <div>
                <label style={labelStyle} htmlFor="pn-custom">{t({ bn: 'নিজের ধরন — {n} থাকতেই হবে', en: 'Custom format — must contain {n}' })}</label>
                <input id="pn-custom" style={inputStyle} type="text" value={customFormat} onChange={(e) => { setCustomFormat(e.target.value); invalidate(); }} placeholder="— {n} —" />
              </div>
            ) : null}
            <div>
              <label style={labelStyle} htmlFor="pn-start">{t({ bn: 'শুরুর নম্বর (বাংলা সংখ্যাও চলবে)', en: 'Starting number (Bangla digits work)' })}</label>
              <input id="pn-start" style={inputStyle} type="text" inputMode="numeric" value={startAt} onChange={(e) => { setStartAt(e.target.value); invalidate(); }} />
            </div>
            <div>
              <label style={labelStyle} htmlFor="pn-font">{t({ bn: 'অক্ষরের আকার (৮–২৪, বাংলা সংখ্যাও চলবে)', en: 'Font size (8–24, Bangla digits work)' })}</label>
              <input id="pn-font" style={inputStyle} type="text" inputMode="numeric" value={fontSize} onChange={(e) => { setFontSize(e.target.value); invalidate(); }} />
            </div>
            <div>
              <label style={labelStyle} htmlFor="pn-margin">{t({ bn: 'কিনারা থেকে দূরত্ব (পয়েন্ট, ০–২০০)', en: 'Margin from edge (points, 0–200)' })}</label>
              <input id="pn-margin" style={inputStyle} type="text" inputMode="numeric" value={margin} onChange={(e) => { setMargin(e.target.value); invalidate(); }} />
            </div>
            <div>
              <label style={labelStyle} htmlFor="pn-header">{t({ bn: 'উপরের লেখা (ঐচ্ছিক, ইংরেজি অক্ষর)', en: 'Header text (optional, Latin letters)' })}</label>
              <input id="pn-header" style={inputStyle} type="text" value={headerText} onChange={(e) => { setHeaderText(e.target.value); invalidate(); }} placeholder="My Document" />
            </div>
            <div>
              <label style={labelStyle} htmlFor="pn-footer">{t({ bn: 'নিচের লেখা (ঐচ্ছিক, ইংরেজি অক্ষর)', en: 'Footer text (optional, Latin letters)' })}</label>
              <input id="pn-footer" style={inputStyle} type="text" value={footerText} onChange={(e) => { setFooterText(e.target.value); invalidate(); }} placeholder="Confidential" />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 12 }}>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15 }}>
              <input type="checkbox" checked={skipFirst} onChange={(e) => { setSkipFirst(e.target.checked); invalidate(); }} />
              {t({ bn: 'প্রথম পাতা (কভার) বাদ দিন — কভার নম্বর খরচ করে না', en: 'Skip the first page (cover) — the cover does not consume a number' })}
            </label>
            <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 15 }}>
              <input type="checkbox" checked={facing} onChange={(e) => { setFacing(e.target.checked); invalidate(); }} />
              {t({ bn: 'বইয়ের মতো মুখোমুখি পাতা (বাইরের কিনারায় নম্বর)', en: 'Facing pages, like a book (numbers on outer edges)' })}
            </label>
          </div>
          {headerHasBangla || footerHasBangla ? (
            <p style={errorStyle} role="alert">{t({ bn: 'বাংলা লেখা PDF-এ “?” হয়ে যাবে — উপরের/নিচের লেখায় ইংরেজি অক্ষর ব্যবহার করুন। বাংলা সংখ্যাও আপাতত সমর্থিত নয়।', en: 'Bangla text will show as “?” in the PDF — use Latin letters for header/footer text. Bangla digits are not supported yet.' })}</p>
          ) : null}
          <PdfOutputNameField id="pn-output-name" value={outputName} onChange={setOutputName} />
          <ButtonRow>
            <button type="button" aria-busy={busy || undefined} style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleStamp()} disabled={busy}>
              {busy ? t({ bn: 'নম্বর বসানো হচ্ছে…', en: 'Adding numbers…' }) : t({ bn: 'নম্বর বসান', en: 'Add numbers' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {done && resultBlob ? (
            <div style={{ marginTop: 12 }}>
              {/* Ads rollout B2 (27 Nov 2026): this download goes through RewardedAdButton — Free Download is live, the 30s Unlock stays disabled until AdSense approval (never a fake timer). */}
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, 'eduvelto-numbered.pdf'), resultBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'নম্বর বসে ল্যাটিন সংখ্যায় (1, 2, 3)। প্রথম পাতা বাদ দিলে দ্বিতীয় পাতায় শুরুর নম্বর বসে। নিচের দিকে নম্বর বসালে আগে থেকে নিচে লেখা থাকলে ঢেকে যেতে পারে।', en: 'Numbers are stamped in Latin digits (1, 2, 3). When the first page is skipped, the second page shows the starting number. A bottom number can overlap text already at the bottom of a page.' })}</p>
    </section>
  );
}
