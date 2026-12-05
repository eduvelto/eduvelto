// Eduvelto — Insert Blank Pages tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: insertBlankPages() in src/lib/tools/pdfPageOps.ts (pdf-lib,
// dynamic import). Each blank matches the size and rotation of its
// neighbour page. Page numbers refer to the ORIGINAL file.
// 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import RewardedAdButton from '../../components/RewardedAdButton';
import { insertBlankPages, getPdfPageCount, type BlankPageWhere } from '../../lib/tools/pdfPageOps';
import { parsePageSelection } from '../../lib/tools/pdfSplitter';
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

export function PdfBlankPageInserterTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [where, setWhere] = useState<BlankPageWhere>('after-every');
  const [listed, setListed] = useState('1');
  const [countEachTime, setCountEachTime] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  async function handleFile(selected: File | null): Promise<void> {
    if (!selected) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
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
    setError(null);
    try {
      const sample = await makeSamplePdf(5);
      setFile(sample);
      setPageCount(5);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার ফাঁকা পাতা যোগ করুন।', en: 'Sample PDF created — now add blank pages.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  async function handleInsert(): Promise<void> {
    if (!file) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
    let afterPages: number[] | undefined;
    if (where === 'after-listed') {
      try {
        afterPages = parsePageSelection(listed, pageCount);
      } catch (e) {
        setError(e instanceof Error ? e.message : t({ bn: 'পাতার তালিকাটি ঠিক নয় — যেমন: 1, 4।', en: 'The page list is not valid — e.g. 1, 4.' }));
        return;
      }
    }
    setBusy(true);
    try {
      const r = await insertBlankPages(file, { where, afterPages, countEachTime });
      setResultBlob(r.blob);
      setDone(
        r.added === 0
          ? t({ bn: `কোনো ফাঁকা পাতা যোগ করা হয়নি — ফাইলে ${pageCount} পাতা, জোড় সংখ্যা, তাই শেষে যোগ করার দরকার নেই।`, en: `No blank page was added — the file has ${pageCount} pages, an even count, so nothing needed adding at the end.` })
          : t({ bn: `${r.added}টি ফাঁকা পাতা যোগ করা হয়েছে — এখন মোট ${r.totalPages} পাতা। নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `${r.added} blank page(s) added — ${r.totalPages} pages now. Download free below.` }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'ফাঁকা পাতা যোগ করা যায়নি — ফাইলটি সঠিক PDF কি না দেখুন।', en: 'Could not add blank pages — check the file is a valid PDF.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="ফাঁকা পাতা যোগ করুন" titleEn="Insert Blank Pages" descBn="PDF-এ ফাঁকা পাতা যোগ করুন — প্রতিটি পাতার পরে, বেছে নেওয়া পাতার পরে, শুরুতে, শেষে, অথবা পাতা বিজোড় হলে শেষে একটি। দুই পাশে ছাপার সময় কাজে লাগে।" descEn="Add blank pages to a PDF: after every page, after listed pages, at the start, at the end, or at the end only when the count is odd." />
      <div>
        <label style={labelStyle} htmlFor="pdf-ib-file">{t({ bn: 'PDF ফাইল (সর্বোচ্চ ৫০ MB)', en: 'PDF file (at most 50 MB)' })}</label>
        <input id="pdf-ib-file" style={inputStyle} type="file" accept="application/pdf,.pdf" onChange={(e) => void handleFile(e.target.files?.[0] ?? null)} />
      </div>
      <ButtonRow>
        <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
          {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
        </button>
      </ButtonRow>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {file && pageCount > 0 ? (
        <>
          <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
          <div>
            <label style={labelStyle} htmlFor="pdf-ib-where">{t({ bn: 'কোথায় যোগ করবেন', en: 'Where to add' })}</label>
            <select id="pdf-ib-where" style={inputStyle} value={where} onChange={(e) => setWhere(e.target.value as BlankPageWhere)}>
              <option value="after-every">{t({ bn: 'প্রতিটি পাতার পরে', en: 'After every page' })}</option>
              <option value="after-listed">{t({ bn: 'আমি যে পাতাগুলো লিখব, সেগুলোর পরে', en: 'After the pages I list' })}</option>
              <option value="at-start">{t({ bn: 'শুরুতে', en: 'At the start' })}</option>
              <option value="at-end">{t({ bn: 'শেষে', en: 'At the end' })}</option>
              <option value="at-end-if-odd">{t({ bn: 'শেষে, শুধু পাতা বিজোড় হলে', en: 'At the end, only if the count is odd' })}</option>
            </select>
          </div>
          {where === 'after-listed' ? (
            <div>
              <label style={labelStyle} htmlFor="pdf-ib-listed">{t({ bn: 'পাতার নম্বর (আসল ফাইলের হিসেবে, যেমন: 1, 4)', en: 'Page numbers (of the original file, e.g. 1, 4)' })}</label>
              <input id="pdf-ib-listed" style={inputStyle} type="text" value={listed} onChange={(e) => setListed(e.target.value)} placeholder="1, 4" />
            </div>
          ) : null}
          {where !== 'at-end-if-odd' ? (
            <div>
              <label style={labelStyle} htmlFor="pdf-ib-count">{t({ bn: 'প্রতিবার কতটি ফাঁকা পাতা (১–১০)', en: 'Blank pages each time (1–10)' })}</label>
              <input id="pdf-ib-count" style={inputStyle} type="number" min={1} max={10} value={countEachTime} onChange={(e) => setCountEachTime(Number(e.target.value))} />
            </div>
          ) : null}
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'প্রতিটি ফাঁকা পাতা পাশের পাতার মাপ ও দিকের মতোই হবে।', en: 'Each blank page matches the size and direction of its neighbour.' })}</strong></p>
          </div>
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleInsert()} disabled={busy}>
              {busy ? t({ bn: 'যোগ করা হচ্ছে…', en: 'Adding…' }) : t({ bn: 'ফাঁকা পাতা যোগ করুন', en: 'Insert blank pages' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {done && resultBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(file.name, 'blank-added'), resultBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'পাতার নম্বর সবসময় আসল ফাইলের হিসেবে — প্রথম ফাঁকা পাতা যোগ হওয়ার পর নম্বর বদলে গেলেও তালিকাটি আসল নম্বরেই থাকে। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Page numbers always refer to the original file — even after the first blank shifts later pages. Your original file stays unchanged.' })}</p>
    </section>
  );
}
