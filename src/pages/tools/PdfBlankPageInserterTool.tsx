// Eduvelto — Insert Blank Pages tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: insertBlankPages() in src/lib/tools/pdfPageOps.ts (pdf-lib,
// dynamic import). Each blank matches the size and rotation of its
// neighbour page. Page numbers refer to the ORIGINAL file.
// Depth9 (17 Dec 2026): shared drag/drop/paste/clear picker, editable
// output name, before/after sizes, bn/en errors, Bangla-digit count
// field, stale-result clear on any option change.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';
import RewardedAdButton from '../../components/RewardedAdButton';
import { insertBlankPages, getPdfPageCount, sanitizePdfFileName, type BlankPageWhere } from '../../lib/tools/pdfPageOps';
import { parsePageSelection } from '../../lib/tools/pdfSplitter';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { localizePdfError, looksLikePdf } from '../../lib/tools/pdfErrorText';
import { downloadBlob, formatFileSize, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';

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

export function PdfBlankPageInserterTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [where, setWhere] = useState<BlankPageWhere>('after-every');
  const [listed, setListed] = useState('1');
  const [countText, setCountText] = useState('1');
  const [outputName, setOutputName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  function clearResult(): void {
    setDone(null);
    setResultBlob(null);
  }

  function clearFile(): void {
    setFile(null);
    setPageCount(0);
    setOutputName('');
    setError(null);
    clearResult();
  }

  async function handleFile(selected: File): Promise<void> {
    setError(null);
    clearResult();
    if (!looksLikePdf(selected) || selected.size === 0) {
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'শুধু PDF ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' }));
      return;
    }
    if (selected.size > 50 * 1024 * 1024) {
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
      setOutputName(pdfOutputName(selected.name, 'blank-added'));
    } catch (e) {
      setFile(null);
      setPageCount(0);
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }

  async function makeSample(): Promise<void> {
    setError(null);
    clearResult();
    try {
      const sample = await makeSamplePdf(5);
      setFile(sample);
      setPageCount(5);
      setOutputName(pdfOutputName(sample.name, 'blank-added'));
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার ফাঁকা পাতা যোগ করুন।', en: 'Sample PDF created — now add blank pages.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  async function handleInsert(): Promise<void> {
    if (!file) return;
    setError(null);
    clearResult();
    let afterPages: number[] | undefined;
    if (where === 'after-listed') {
      try {
        afterPages = parsePageSelection(listed, pageCount);
      } catch (e) {
        setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
        return;
      }
    }
    const countEachTime = parseLocalizedNumber(countText);
    if (where !== 'at-end-if-odd' && (countEachTime === null || !Number.isInteger(countEachTime) || countEachTime < 1 || countEachTime > 10)) {
      setError(t({ bn: 'প্রতিবার ১ থেকে ১০টি ফাঁকা পাতা যোগ করা যায় (বাংলা সংখ্যাও চলবে)।', en: 'Blank pages each time must be between 1 and 10 (Bangla digits work too).' }));
      return;
    }
    setBusy(true);
    try {
      const r = await insertBlankPages(file, { where, afterPages, countEachTime: countEachTime ?? 1 });
      setResultBlob(r.blob);
      const sizes = t({
        bn: `আকার: ${formatFileSize(file.size)} থেকে ${formatFileSize(r.blob.size)}।`,
        en: `Size: ${formatFileSize(file.size)} to ${formatFileSize(r.blob.size)}.`,
      });
      setDone(
        r.added === 0
          ? t({ bn: `কোনো ফাঁকা পাতা যোগ করা হয়নি — ফাইলে ${pageCount} পাতা, জোড় সংখ্যা, তাই শেষে যোগ করার দরকার নেই। ${sizes}`, en: `No blank page was added — the file has ${pageCount} pages, an even count, so nothing needed adding at the end. ${sizes}` })
          : t({ bn: `${r.added}টি ফাঁকা পাতা যোগ করা হয়েছে — এখন মোট ${r.totalPages} পাতা। ${sizes} নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `${r.added} blank page(s) added — ${r.totalPages} pages now. ${sizes} Download free below.` }),
      );
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="ফাঁকা পাতা যোগ করুন" titleEn="Insert Blank Pages" descBn="PDF-এ ফাঁকা পাতা যোগ করুন — প্রতিটি পাতার পরে, বেছে নেওয়া পাতার পরে, শুরুতে, শেষে, অথবা পাতা বিজোড় হলে শেষে একটি। দুই পাশে ছাপার সময় কাজে লাগে।" descEn="Add blank pages to a PDF: after every page, after listed pages, at the start, at the end, or at the end only when the count is odd." />
      <PdfFilePicker
        id="pdf-ib-file"
        labelBn="PDF ফাইল (সর্বোচ্চ ৫০ MB)"
        labelEn="PDF file (at most 50 MB)"
        file={file}
        pageCount={pageCount || null}
        maxMb={50}
        onFile={(f) => void handleFile(f)}
        onClear={clearFile}
      />
      <ButtonRow>
        <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
          {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
        </button>
      </ButtonRow>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {file && pageCount > 0 ? (
        <>
          <div>
            <label style={labelStyle} htmlFor="pdf-ib-where">{t({ bn: 'কোথায় যোগ করবেন', en: 'Where to add' })}</label>
            <select id="pdf-ib-where" style={inputStyle} value={where} onChange={(e) => { setWhere(e.target.value as BlankPageWhere); clearResult(); }}>
              <option value="after-every">{t({ bn: 'প্রতিটি পাতার পরে', en: 'After every page' })}</option>
              <option value="after-listed">{t({ bn: 'আমি যে পাতাগুলো লিখব, সেগুলোর পরে', en: 'After the pages I list' })}</option>
              <option value="at-start">{t({ bn: 'শুরুতে', en: 'At the start' })}</option>
              <option value="at-end">{t({ bn: 'শেষে', en: 'At the end' })}</option>
              <option value="at-end-if-odd">{t({ bn: 'শেষে, শুধু পাতা বিজোড় হলে', en: 'At the end, only if the count is odd' })}</option>
            </select>
          </div>
          {where === 'after-listed' ? (
            <div>
              <label style={labelStyle} htmlFor="pdf-ib-listed">{t({ bn: 'পাতার নম্বর (আসল ফাইলের হিসেবে, যেমন: 1, 4 — বাংলা সংখ্যাও চলবে)', en: 'Page numbers (of the original file, e.g. 1, 4 — Bangla digits work too)' })}</label>
              <input id="pdf-ib-listed" style={inputStyle} type="text" inputMode="numeric" value={listed} onChange={(e) => { setListed(e.target.value); clearResult(); }} placeholder="1, 4" />
            </div>
          ) : null}
          {where !== 'at-end-if-odd' ? (
            <div>
              <label style={labelStyle} htmlFor="pdf-ib-count">{t({ bn: 'প্রতিবার কতটি ফাঁকা পাতা (১–১০)', en: 'Blank pages each time (1–10)' })}</label>
              <input id="pdf-ib-count" style={inputStyle} type="text" inputMode="numeric" value={countText} onChange={(e) => { setCountText(e.target.value); clearResult(); }} />
            </div>
          ) : null}
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'প্রতিটি ফাঁকা পাতা পাশের পাতার মাপ ও দিকের মতোই হবে।', en: 'Each blank page matches the size and direction of its neighbour.' })}</strong></p>
          </div>
          <PdfOutputNameField id="pdf-ib-name" value={outputName} onChange={setOutputName} />
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleInsert()} disabled={busy}>
              {busy ? t({ bn: 'যোগ করা হচ্ছে…', en: 'Adding…' }) : t({ bn: 'ফাঁকা পাতা যোগ করুন', en: 'Insert blank pages' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {resultBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'blank-added')), resultBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'পাতার নম্বর সবসময় আসল ফাইলের হিসেবে — প্রথম ফাঁকা পাতা যোগ হওয়ার পর নম্বর বদলে গেলেও তালিকাটি আসল নম্বরেই থাকে। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Page numbers always refer to the original file — even after the first blank shifts later pages. Your original file stays unchanged.' })}</p>
    </section>
  );
}
