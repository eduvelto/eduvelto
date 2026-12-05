// Eduvelto — Interleave PDF tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: interleavePdfs() in src/lib/tools/pdfPageOps.ts (pdf-lib,
// dynamic import). Merges two PDFs page by page (front 1, back 1,
// front 2, back 2…). Pages copied whole — no quality change.
// 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import RewardedAdButton from '../../components/RewardedAdButton';
import { interleavePdfs, getPdfPageCount } from '../../lib/tools/pdfPageOps';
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

export function PdfInterleaverTool() {
  const { t, lang } = useLanguage();
  const [fronts, setFronts] = useState<File | null>(null);
  const [frontCount, setFrontCount] = useState(0);
  const [backs, setBacks] = useState<File | null>(null);
  const [backCount, setBackCount] = useState(0);
  const [backsReversed, setBacksReversed] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  async function handleFile(
    selected: File | null,
    slot: 'fronts' | 'backs',
  ): Promise<void> {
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
      if (slot === 'fronts') {
        setFronts(selected);
        setFrontCount(pages);
      } else {
        setBacks(selected);
        setBackCount(pages);
      }
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  async function makeSample(): Promise<void> {
    setError(null);
    try {
      const f = await makeSamplePdf(3, { labelPrefix: 'Front' });
      const b = await makeSamplePdf(3, { labelPrefix: 'Back' });
      setFronts(f);
      setFrontCount(3);
      setBacks(b);
      setBackCount(3);
      setDone(t({ bn: 'দুটি নমুনা PDF তৈরি হয়েছে — এবার একটার পর একটা সাজান।', en: 'Two sample PDFs created — now interleave them.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  async function handleInterleave(): Promise<void> {
    if (!fronts || !backs) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
    setBusy(true);
    try {
      const r = await interleavePdfs(fronts, backs, backsReversed);
      setResultBlob(r.blob);
      setDone(
        r.hadExtraPages
          ? t({ bn: `মোট ${r.pageCount} পাতা সাজানো হয়েছে। দুটি ফাইলের পাতা সমান ছিল না — লম্বা ফাইলের বাড়তি ${r.extraPages} পাতা শেষে যোগ করা হয়েছে (হয়তো কোনো পাতা স্ক্যান হয়নি)। নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `${r.pageCount} pages interleaved. The two files had different page counts — the longer file's extra ${r.extraPages} page(s) were added at the end (a sheet may have been skipped while scanning). Download free below.` })
          : t({ bn: `${r.pageCount} পাতা একটার পর একটা সাজানো হয়েছে। নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `${r.pageCount} pages interleaved. Download it free below.` }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'সাজানো যায়নি — ফাইলগুলো সঠিক PDF কি না দেখুন।', en: 'Could not interleave — check the files are valid PDFs.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="পিডিএফ একটার পর একটা সাজান" titleEn="Interleave PDF" descBn="দুই পাশের স্ক্যান আবার এক করুন: প্রথমে সব সামনের পাতা, তারপর উল্টে সব পেছনের পাতা স্ক্যান করুন — এই টুল পাতাগুলো একটার পর একটা সাজিয়ে আসল ডকুমেন্ট বানিয়ে দেবে।" descEn="Rebuild a double-sided document from a single-sided scanner: scan all fronts, flip the stack, scan all backs — this tool merges them page by page." />
      <div>
        <label style={labelStyle} htmlFor="pdf-int-fronts">{t({ bn: 'প্রথম ফাইল — সামনের পাতাগুলো (সর্বোচ্চ ৫০ MB)', en: 'First file — the front pages (at most 50 MB)' })}</label>
        <input id="pdf-int-fronts" style={inputStyle} type="file" accept="application/pdf,.pdf" onChange={(e) => void handleFile(e.target.files?.[0] ?? null, 'fronts')} />
      </div>
      <div>
        <label style={labelStyle} htmlFor="pdf-int-backs">{t({ bn: 'দ্বিতীয় ফাইল — পেছনের পাতাগুলো (সর্বোচ্চ ৫০ MB)', en: 'Second file — the back pages (at most 50 MB)' })}</label>
        <input id="pdf-int-backs" style={inputStyle} type="file" accept="application/pdf,.pdf" onChange={(e) => void handleFile(e.target.files?.[0] ?? null, 'backs')} />
      </div>
      <ButtonRow>
        <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
          {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with sample PDFs' })}
        </button>
      </ButtonRow>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {fronts && frontCount > 0 ? (
        <p style={noteStyle}>{t({ bn: `সামনের ফাইল: ${fronts.name} — ${frontCount} পাতা।`, en: `Front file: ${fronts.name} — ${frontCount} page(s).` })}</p>
      ) : null}
      {backs && backCount > 0 ? (
        <p style={noteStyle}>{t({ bn: `পেছনের ফাইল: ${backs.name} — ${backCount} পাতা।`, en: `Back file: ${backs.name} — ${backCount} page(s).` })}</p>
      ) : null}
      {fronts && backs ? (
        <>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, fontSize: 15, color: 'var(--heading)' }}>
            <input type="checkbox" checked={backsReversed} onChange={(e) => setBacksReversed(e.target.checked)} />
            {t({ bn: 'দ্বিতীয় ফাইলটি উল্টো ক্রমে আছে (গোছা উল্টে স্ক্যান করলে এমনই হয়)', en: 'The second file is in reverse order (that is how a flipped stack scans)' })}
          </label>
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'সামনের ১, পেছনের ১, সামনের ২, পেছনের ২ — এই ক্রমে সাজানো হবে।', en: 'Front 1, back 1, front 2, back 2 — in that order.' })}</strong></p>
          </div>
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleInterleave()} disabled={busy}>
              {busy ? t({ bn: 'সাজানো হচ্ছে…', en: 'Interleaving…' }) : t({ bn: 'একটার পর একটা সাজান', en: 'Interleave the pages' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {done && resultBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(pdfOutputName(fronts.name, 'interleaved'), resultBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'দুটি ফাইলের পাতা সমান না হলে লম্বা ফাইলের বাড়তি পাতাগুলো শেষে যোগ করা হয়। আসল ফাইলগুলো অপরিবর্তিত থাকে।', en: 'When the files have different page counts, the longer file’s extra pages are added at the end. Your original files stay unchanged.' })}</p>
    </section>
  );
}
