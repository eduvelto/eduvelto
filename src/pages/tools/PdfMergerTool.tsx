// Eduvelto — PDF Merger tool UI (landed 27 Nov 2026, A-tools;
// restructured 6 Dec 2026 to the owner's PrintxPDF tool-page
// design (06:57 order): two cards side by side — (1) START WITH
// A FILE drop-zone card with the dark-green Browse files button,
// (2) Set your options card with the big gold "Run Merge PDF"
// button and the monospace privacy note. The 6 Dec 06:52
// gap-fix version (gold accents, own design) is superseded.
// Colours: Eduvelto brand per the 6 Dec 08:08 correction —
// the 06:57 orange/peach is gone, the gold Run pattern is back.
// Below the cards, the Short answer / What-it-does /
// carried-over / Why-in-browser / How-to (with screenshots) /
// FAQ / Related tools / guide sections live in toolPageShell.tsx
// + toolsMeta.ts (7 gap items, 6 Dec 05:33) — unchanged here.
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: mergePdfs() + getPdfPageCount() + parsePageSelection in src/lib/tools/pdfPageOps.ts (pdf-lib, dynamic import). 100% in-browser; nothing is uploaded.
import {useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {ToolHero, Tiles, inputStyle, cardStyle, noteStyle } from './toolUi';
import { PdfBatchDropZone, ToolStepHeader, COLUMNS_CSS, optionsCardStyle, goldRunButtonStyle, ghostButtonStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { mergePdfs, getPdfPageCount, parsePageSelection, sanitizePdfFileName, selectedPageCount, type MergeFileInput } from '../../lib/tools/pdfPageOps';
import { downloadBlob } from '../../lib/tools/pdfSample';


const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

// v0.2.7 (A1): downloadBlob is the canonical app-aware helper from
// pdfSample (native path: cache + share sheet) — no local copy.
function fmtBytes(n: number): string {
  if (n >= 1024 * 1024) return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  if (n >= 1024) return `${Math.round(n / 1024)} KB`;
  return `${n} B`;
}

interface MergeEntry {
  id: string;
  file: File;
  pages: number;
  range: string;
  rotation: number;
}

let idCounter = 0;
function nextId(): string {
  idCounter += 1;
  return `pdf-${Date.now()}-${idCounter}`;
}

export function PdfMergerTool() {
  const { t, lang } = useLanguage();
  const [entries, setEntries] = useState<MergeEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [outName, setOutName] = useState('');
  const [resultName, setResultName] = useState('eduvelto-merged.pdf');
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  // Any change to files/order/range/rotation/name makes a previous
  // merged result stale — it must never stay downloadable.
  function clearResult(): void {
    setDone(null);
    setResultBlob(null);
  }

  // Pages that will actually be merged (ranges honoured); null when
  // a range is invalid, so the total never misleads.
  const selectedCounts = entries.map((e) => selectedPageCount(e.range, e.pages));
  const hasBadRange = selectedCounts.some((c) => c === null);
  const totalPages = selectedCounts.reduce<number>((a, c) => a + (c ?? 0), 0);
  const totalBytes = entries.reduce((a, e) => a + e.file.size, 0);

  async function handleFiles(selected: FileList | null): Promise<void> {
    if (!selected) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
    const pdfs = Array.from(selected).filter((f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf'));
    if (pdfs.length < selected.length) {
      setError(t({ bn: 'শুধু PDF ফাইল যোগ করা হয়েছে; অন্য ফাইলগুলো বাদ দেওয়া হয়েছে।', en: 'Only PDF files were added; other files were skipped.' }));
    }
    if (entries.length + pdfs.length > 25) {
      setError(t({ bn: 'একসঙ্গে সর্বোচ্চ ২৫টি ফাইল মার্জ করা যায়।', en: 'At most 25 files can be merged at once.' }));
      return;
    }
    const oversize = pdfs.find((f) => f.size > 50 * 1024 * 1024);
    if (oversize) {
      setError(t({ bn: `"${oversize.name}" ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।`, en: `"${oversize.name}" is over 50 MB — choose a smaller file.` }));
      return;
    }
    // Total cap (phase2 fix): 25 files x 50 MB could ask the tab
    // for over a gigabyte of copies and crash it mid-merge.
    const totalBytes =
      entries.reduce((sum, e) => sum + e.file.size, 0) +
      pdfs.reduce((sum, f) => sum + f.size, 0);
    if (totalBytes > 200 * 1024 * 1024) {
      setError(t({ bn: 'সব ফাইল মিলিয়ে ২০০ MB-এর বেশি — কম ফাইল বেছে ধাপে ধাপে মার্জ করুন।', en: 'The files add up to over 200 MB — merge fewer files at a time, in steps.' }));
      return;
    }
    const added: MergeEntry[] = [];
    for (const file of pdfs) {
      try {
        const pages = await getPdfPageCount(file);
        added.push({ id: nextId(), file, pages, range: '', rotation: 0 });
      } catch {
        setError(t({ bn: `"${file.name}" পড়া যায়নি — এটি সঠিক PDF কি না দেখুন (পাসওয়ার্ড দেওয়া PDF মার্জ হয় না)।`, en: `"${file.name}" could not be read — check it is a valid PDF (password-protected PDFs cannot be merged).` }));
        return;
      }
    }
    setEntries((prev) => [...prev, ...added]);
  }

  function move(id: string, dir: -1 | 1): void {
    clearResult();
    setEntries((prev) => {
      const i = prev.findIndex((e) => e.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  function update(id: string, patch: Partial<MergeEntry>): void {
    clearResult();
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  }

  function clearAll(): void {
    setEntries([]);
    setDone(null);
    setResultBlob(null);
    setError(null);
  }

  async function handleMerge(): Promise<void> {
    setError(null);
    setDone(null);
    setResultBlob(null);
    if (entries.length < 2) {
      setError(t({ bn: 'মার্জ করতে অন্তত ২টি PDF ফাইল লাগবে।', en: 'Merging needs at least 2 PDF files.' }));
      return;
    }
    if (hasBadRange) {
      setError(t({ bn: 'একটি পাতার পরিসর ঠিক নয় — “1,3-5” ধরনে লিখুন, পাতার নম্বর ফাইলের পাতার মধ্যে রাখুন।', en: 'One page range is not valid — write it like “1,3-5” with page numbers inside the file.' }));
      return;
    }
    setBusy(true);
    setProgress({ done: 0, total: entries.length });
    try {
      const inputs: MergeFileInput[] = [];
      for (const e of entries) {
        let pages: number[] | undefined;
        if (e.range.trim() !== '') {
          pages = parsePageSelection(e.range, e.pages);
        }
        const rotations: Record<number, number> = {};
        if (e.rotation !== 0) {
          const wanted = pages ?? Array.from({ length: e.pages }, (_, i) => i + 1);
          wanted.forEach((p) => { rotations[p] = e.rotation; });
        }
        inputs.push({ blob: e.file, name: e.file.name, pages, rotations });
      }
      const result = await mergePdfs(inputs, (done, total) => setProgress({ done, total }));
      setResultName(sanitizePdfFileName(outName));
      setResultBlob(result.blob);
      setDone(t({ bn: `${entries.length}টি PDF একত্র হয়েছে — মোট ${result.totalPages} পাতা। নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `${entries.length} PDFs merged — ${result.totalPages} pages in total. Download it free below.` }));
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'মার্জ করা যায়নি — ফাইলগুলো সঠিক PDF কি না দেখুন।', en: 'Could not merge — check the files are valid PDFs.' }));
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="পিডিএফ মার্জার" titleEn="PDF Merger" descBn="একাধিক PDF একত্র করে একটি PDF বানান — ক্রম বদলে, পাতা বেছে ও ঘুরিয়ে।" descEn="Combine several PDFs into one — reorder, pick pages and rotate." />
      {/* Two step cards side by side (stacked ≤860px via the shared
          .ev-pdf2b-cols CSS): (1) START WITH A FILE drop zone,
          (2) Set your options. */}
      <style>{COLUMNS_CSS}</style>
      <div className="ev-pdf2b-cols" style={{ marginTop: 16 }}>
        {/* Big drop zone — LEFT (shared PdfBatchDropZone: upload
            icon, "Drop files here", file-type chip, dark-green
            Browse files button; drag-and-drop + click). */}
        <div className="ev-pdf2b-drop">
          <PdfBatchDropZone
            inputId="pm-files"
            multiple
            typeChip="PDF"
            labelBn="ফাইল এখানে ছাড়ুন"
            labelEn="Drop files here"
            hintBn="অথবা ক্লিক করে আপনার কম্পিউটার থেকে ফাইল বাছুন"
            hintEn="or click to choose a file from your computer"
            onFiles={(files) => void handleFiles(files)}
            below={
              entries.length > 0 ? (
                <div style={{ marginTop: 14 }}>
                  {entries.map((e, i) => (
                    <div key={e.id} style={{ border: '1px solid var(--line)', borderRadius: 12, padding: '12px', marginBottom: 10, background: 'var(--card)' }}>
                      <p style={{ margin: '0 0 6px', fontSize: 15, fontWeight: 700 }}>
                        {i + 1}. {e.file.name} <span style={{ color: 'var(--muted)', fontWeight: 400 }}>({e.pages} {t({ bn: 'পাতা', en: 'pages' })}, {fmtBytes(e.file.size)})</span>
                      </p>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <button type="button" style={{ minHeight: 36, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', cursor: 'pointer' }} onClick={() => move(e.id, -1)} disabled={i === 0} aria-label={t({ bn: 'উপরে নিন', en: 'Move up' })}>↑</button>
                        <button type="button" style={{ minHeight: 36, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', cursor: 'pointer' }} onClick={() => move(e.id, 1)} disabled={i === entries.length - 1} aria-label={t({ bn: 'নিচে নিন', en: 'Move down' })}>↓</button>
                        <input style={{ ...inputStyle, maxWidth: 150 }} type="text" value={e.range} onChange={(ev) => update(e.id, { range: ev.target.value })} placeholder={t({ bn: 'পাতা: 1,3-5', en: 'Pages: 1,3-5' })} aria-label={t({ bn: 'পাতার পরিসর', en: 'Page range' })} />
                        <select style={{ ...inputStyle, maxWidth: 150 }} value={e.rotation} onChange={(ev) => update(e.id, { rotation: Number(ev.target.value) })} aria-label={t({ bn: 'ঘোরান', en: 'Rotate' })}>
                          <option value={0}>{t({ bn: 'ঘোরাবেন না', en: 'No rotation' })}</option>
                          <option value={90}>90°</option>
                          <option value={180}>180°</option>
                          <option value={270}>270°</option>
                        </select>
                        <button type="button" style={{ minHeight: 36, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', cursor: 'pointer', color: '#b3261e' }} onClick={() => { clearResult(); setEntries((prev) => prev.filter((x) => x.id !== e.id)); }}>{t({ bn: 'সরান', en: 'Remove' })}</button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : null
            }
          />
        </div>
        {/* Options panel — RIGHT */}
        <div className="ev-pdf2b-opts" style={optionsCardStyle}>
          <ToolStepHeader step="2" titleBn="সেটিংস ঠিক করুন" titleEn="Set your options" />
          <p style={{ ...noteStyle, margin: '0 0 14px' }}>{t({ bn: 'ফাইলের ক্রমই চূড়ান্ত PDF-এর ক্রম। দুই বা ততোধিক PDF — একসাথে সর্বোচ্চ ২৫টি, প্রতিটি সর্বোচ্চ ৫০ MB, সব মিলিয়ে সর্বোচ্চ ২০০ MB।', en: 'The order you set is the order in the final PDF. Two or more PDFs — up to 25 at once, each up to 50 MB, 200 MB in total.' })}</p>
          {entries.length > 0 ? (
            <>
              <Tiles items={[
                { labelBn: 'ফাইল', labelEn: 'Files', value: String(entries.length) },
                { labelBn: 'মার্জ হবে এমন পাতা', labelEn: 'Pages to merge', value: hasBadRange ? '—' : String(totalPages) },
                { labelBn: 'আনুমানিক আকার', labelEn: 'Estimated size', value: fmtBytes(totalBytes) },
              ]} />
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                <button type="button" style={ghostButtonStyle} onClick={() => { clearResult(); setEntries((prev) => [...prev].sort((a, b) => a.file.name.localeCompare(b.file.name))); }}>
                  {t({ bn: 'নাম অনুযায়ী সাজান (A–Z)', en: 'Sort by name (A–Z)' })}
                </button>
              </div>
            </>
          ) : (
            <p style={noteStyle}>{t({ bn: 'এখনো কোনো ফাইল যোগ হয়নি — বাম দিক থেকে PDF বাছুন।', en: 'No files added yet — choose PDFs from the left.' })}</p>
          )}
          {hasBadRange ? (
            <p style={{ ...noteStyle, margin: '10px 0 0', color: '#b3261e' }} role="alert">
              {t({ bn: 'একটি পাতার পরিসর ঠিক নয় — “1,3-5” ধরনে লিখুন।', en: 'One page range is not valid — write it like “1,3-5”.' })}
            </p>
          ) : null}
          <div style={{ marginTop: 14 }}>
            <label style={noteStyle} htmlFor="pm-out-name">{t({ bn: 'মার্জ করা PDF-এর নাম', en: 'Merged PDF name' })}</label>
            <input id="pm-out-name" style={{ ...inputStyle, marginTop: 6 }} type="text" value={outName} placeholder="eduvelto-merged" onChange={(ev) => { setOutName(ev.target.value); clearResult(); }} />
          </div>
          {progress ? (
            <p style={{ ...noteStyle, margin: '10px 0 0' }} role="status">
              {t({ bn: `মার্জ হচ্ছে: ফাইল ${progress.done}/${progress.total}`, en: `Merging: file ${progress.done}/${progress.total}` })}
            </p>
          ) : null}
          {/* Remove files sits beside the big Run button (6 Dec 2026,
              owner video gap-fix) — always visible, disabled when
              there is nothing to remove. */}
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button
              type="button"
              style={{ ...ghostButtonStyle, opacity: entries.length > 0 ? 1 : 0.55 }}
              onClick={() => clearAll()}
              disabled={entries.length === 0}
            >
              {t({ bn: 'সব ফাইল সরান', en: 'Remove files' })}
            </button>
            <button type="button" style={{ ...goldRunButtonStyle, flex: 1, opacity: busy || entries.length < 2 ? 0.55 : 1 }} onClick={() => void handleMerge()} disabled={busy || entries.length < 2}>
              {busy ? t({ bn: 'মার্জ হচ্ছে…', en: 'Merging…' }) : 'Run Merge PDF'}
            </button>
          </div>
          <p style={{ ...noteStyle, margin: '10px 0 0' }}>{t({ bn: 'মার্জ করতে অন্তত ২টি PDF ফাইল লাগবে। পাসওয়ার্ড দেওয়া PDF মার্জ হয় না।', en: 'Merging needs at least 2 PDF files. Password-protected PDFs cannot be merged.' })}</p>
        </div>
      </div>
      {done ? <p style={noteStyle} role="status">{done}</p> : null}
      {done && resultBlob ? (
        <div style={{ marginTop: 12 }}>
          {/* Ads rollout B2 (27 Nov 2026): this download goes through RewardedAdButton — Free Download is live, the 30s Unlock stays disabled until AdSense approval (never a fake timer). */}
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(resultName, resultBlob)} />
        </div>
      ) : null}
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
    </section>
  );
}
