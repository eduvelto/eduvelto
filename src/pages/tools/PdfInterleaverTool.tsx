// Eduvelto — Interleave PDF tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: interleavePdfs() in src/lib/tools/pdfPageOps.ts (pdf-lib,
// dynamic import). Merges two PDFs page by page (front 1, back 1,
// front 2, back 2…). Pages copied whole — no quality change.
// Depth9 (17 Dec 2026): shared drag/drop/clear pickers (paste fills
// the fronts slot only, so one paste cannot fill both), editable
// output name, before/after sizes, bn/en errors, stale-result clear.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, cardStyle, noteStyle } from './toolUi';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';
import RewardedAdButton from '../../components/RewardedAdButton';
import { interleavePdfs, getPdfPageCount, sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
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

export function PdfInterleaverTool() {
  const { t, lang } = useLanguage();
  const [fronts, setFronts] = useState<File | null>(null);
  const [frontCount, setFrontCount] = useState(0);
  const [backs, setBacks] = useState<File | null>(null);
  const [backCount, setBackCount] = useState(0);
  const [backsReversed, setBacksReversed] = useState(true);
  const [outputName, setOutputName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  function clearResult(): void {
    setDone(null);
    setResultBlob(null);
  }

  async function handleFile(selected: File, slot: 'fronts' | 'backs'): Promise<void> {
    setError(null);
    clearResult();
    const clearSlot = (): void => {
      if (slot === 'fronts') {
        setFronts(null);
        setFrontCount(0);
      } else {
        setBacks(null);
        setBackCount(0);
      }
    };
    if (!looksLikePdf(selected) || selected.size === 0) {
      clearSlot();
      setError(t({ bn: 'শুধু PDF ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' }));
      return;
    }
    if (selected.size > 50 * 1024 * 1024) {
      clearSlot();
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      if (slot === 'fronts') {
        setFronts(selected);
        setFrontCount(pages);
        setOutputName(pdfOutputName(selected.name, 'interleaved'));
      } else {
        setBacks(selected);
        setBackCount(pages);
      }
    } catch (e) {
      clearSlot();
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }

  async function makeSample(): Promise<void> {
    setError(null);
    clearResult();
    try {
      const f = await makeSamplePdf(3, { labelPrefix: 'Front' });
      const b = await makeSamplePdf(3, { labelPrefix: 'Back' });
      setFronts(f);
      setFrontCount(3);
      setBacks(b);
      setBackCount(3);
      setOutputName(pdfOutputName(f.name, 'interleaved'));
      setDone(t({ bn: 'দুটি নমুনা PDF তৈরি হয়েছে — এবার একটার পর একটা সাজান।', en: 'Two sample PDFs created — now interleave them.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  async function handleInterleave(): Promise<void> {
    if (!fronts || !backs) return;
    setError(null);
    clearResult();
    setBusy(true);
    try {
      const r = await interleavePdfs(fronts, backs, backsReversed);
      setResultBlob(r.blob);
      const sizes = t({
        bn: `আকার: ${formatFileSize(fronts.size + backs.size)} থেকে ${formatFileSize(r.blob.size)}।`,
        en: `Size: ${formatFileSize(fronts.size + backs.size)} to ${formatFileSize(r.blob.size)}.`,
      });
      setDone(
        r.hadExtraPages
          ? t({ bn: `মোট ${r.pageCount} পাতা সাজানো হয়েছে। দুটি ফাইলের পাতা সমান ছিল না — লম্বা ফাইলের বাড়তি ${r.extraPages} পাতা শেষে যোগ করা হয়েছে (হয়তো কোনো পাতা স্ক্যান হয়নি)। ${sizes} নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `${r.pageCount} pages interleaved. The two files had different page counts — the longer file's extra ${r.extraPages} page(s) were added at the end (a sheet may have been skipped while scanning). ${sizes} Download free below.` })
          : t({ bn: `${r.pageCount} পাতা একটার পর একটা সাজানো হয়েছে। ${sizes} নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `${r.pageCount} pages interleaved. ${sizes} Download it free below.` }),
      );
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="পিডিএফ একটার পর একটা সাজান" titleEn="Interleave PDF" descBn="দুই পাশের স্ক্যান আবার এক করুন: প্রথমে সব সামনের পাতা, তারপর উল্টে সব পেছনের পাতা স্ক্যান করুন — এই টুল পাতাগুলো একটার পর একটা সাজিয়ে আসল ডকুমেন্ট বানিয়ে দেবে।" descEn="Rebuild a double-sided document from a single-sided scanner: scan all fronts, flip the stack, scan all backs — this tool merges them page by page." />
      <PdfFilePicker
        id="pdf-int-fronts"
        labelBn="প্রথম ফাইল — সামনের পাতাগুলো (সর্বোচ্চ ৫০ MB)"
        labelEn="First file — the front pages (at most 50 MB)"
        file={fronts}
        pageCount={frontCount || null}
        maxMb={50}
        onFile={(f) => void handleFile(f, 'fronts')}
        onClear={() => { setFronts(null); setFrontCount(0); setError(null); clearResult(); }}
      />
      <PdfFilePicker
        id="pdf-int-backs"
        labelBn="দ্বিতীয় ফাইল — পেছনের পাতাগুলো (সর্বোচ্চ ৫০ MB)"
        labelEn="Second file — the back pages (at most 50 MB)"
        file={backs}
        pageCount={backCount || null}
        maxMb={50}
        disablePaste
        onFile={(f) => void handleFile(f, 'backs')}
        onClear={() => { setBacks(null); setBackCount(0); setError(null); clearResult(); }}
      />
      <ButtonRow>
        <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
          {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with sample PDFs' })}
        </button>
      </ButtonRow>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {fronts && backs ? (
        <>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44, fontSize: 15, color: 'var(--heading)' }}>
            <input type="checkbox" checked={backsReversed} onChange={(e) => { setBacksReversed(e.target.checked); clearResult(); }} />
            {t({ bn: 'দ্বিতীয় ফাইলটি উল্টো ক্রমে আছে (গোছা উল্টে স্ক্যান করলে এমনই হয়)', en: 'The second file is in reverse order (that is how a flipped stack scans)' })}
          </label>
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'সামনের ১, পেছনের ১, সামনের ২, পেছনের ২ — এই ক্রমে সাজানো হবে।', en: 'Front 1, back 1, front 2, back 2 — in that order.' })}</strong></p>
          </div>
          <PdfOutputNameField id="pdf-int-name" value={outputName} onChange={setOutputName} />
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleInterleave()} disabled={busy}>
              {busy ? t({ bn: 'সাজানো হচ্ছে…', en: 'Interleaving…' }) : t({ bn: 'একটার পর একটা সাজান', en: 'Interleave the pages' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {resultBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(fronts.name, 'interleaved')), resultBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'দুটি ফাইলের পাতা সমান না হলে লম্বা ফাইলের বাড়তি পাতাগুলো শেষে যোগ করা হয়। আসল ফাইলগুলো অপরিবর্তিত থাকে।', en: 'When the files have different page counts, the longer file’s extra pages are added at the end. Your original files stay unchanged.' })}</p>
    </section>
  );
}
