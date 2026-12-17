// Eduvelto — PDF Page Reorder / Organizer tool UI (Batch 3,
// 27 Nov 2026; organizer upgrade 16 Dec 2026, quality batch B).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/pdfPageOps.ts (pdf-lib, lazy): the plan may
// reorder, rotate, delete/restore and duplicate pages, then build.
// Thumbnails render from the picked file.

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  createOrganizePlan,
  duplicateOrganizeItem,
  getPdfPageCount,
  movePageInOrder,
  organizePdfPages,
  reverseOrganizePlan,
  rotateOrganizeItem,
  setOrganizeItemDeleted,
  summarizeOrganizePlan,
  type OrganizePageItem,
} from '../../lib/tools/pdfPageOps';
import { renderPdfThumbnails } from '../../lib/tools/pdfToJpg';
import { PdfOutputNameField } from './pdfSingleFileShared';
import { sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { pdfOutputName } from '../../lib/tools/pdfSample';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';
import {
  cardStyle, errorStyle, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, PrivacyNote, resultStyle, Tile, tileGridStyle,
} from './toolShared';

const smallBtnStyle = (disabled = false): CSSProperties => ({
  minHeight: 36,
  minWidth: 36,
  padding: '0 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  cursor: disabled ? 'default' : 'pointer',
  opacity: disabled ? 0.55 : 1,
  fontSize: 14,
});

let copyCounter = 0;

export function PdfPageReorderTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [plan, setPlan] = useState<OrganizePageItem[]>([]);
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [fileDragOver, setFileDragOver] = useState(false);
  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  const [outputName, setOutputName] = useState('');
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));

  /** Any plan change makes a built download stale — drop it (and
   *  revoke its object URL) so the old order cannot be downloaded
   *  under the new plan's tiles. */
  function invalidateResult(): void {
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setBuiltOrder([]);
    setResultBytes(0);
  }
  function changePlan(next: OrganizePageItem[] | ((prev: OrganizePageItem[]) => OrganizePageItem[])): void {
    invalidateResult();
    setPlan(next as never);
  }
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const picked = e.clipboardData?.files?.[0];
      if (picked) { e.preventDefault(); void handleFile(picked); }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [builtOrder, setBuiltOrder] = useState<number[]>([]);

  const summary = summarizeOrganizePlan(plan);

  function clearAll(): void {
    setFile(null);
    setPageCount(null);
    setPlan([]);
    setThumbs({});
    invalidateResult();
    setProgress(null);
    setError(null);
    setBuiltOrder([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleFile(next: File | null): Promise<void> {
    invalidateResult(); setPlan([]); setThumbs({}); setPageCount(null); setError(null);
    setProgress(null); setBuiltOrder([]);
    if (!next) { setFile(null); return; }
    if (next.type !== 'application/pdf' && !next.name.toLowerCase().endsWith('.pdf')) {
      setFile(null); setError('not-pdf'); return;
    }
    if (isOverLimit(next)) { setFile(null); setError('too-big'); return; }
    setFile(next);
    setOutputName(pdfOutputName(next.name, 'organized'));
    try {
      const count = await getPdfPageCount(next);
      setPageCount(count);
      setPlan(createOrganizePlan(count));
      // Small page previews.
      // A failure here must not block organizing — rows still work.
      setLoadingThumbs(true);
      try {
        const rendered = await renderPdfThumbnails(next);
        const map: Record<number, string> = {};
        rendered.forEach((thumb) => { if (thumb.dataUrl) map[thumb.pageNumber] = thumb.dataUrl; });
        setThumbs(map);
      } catch {
        // No previews; the list still works with arrows and drag.
      } finally {
        setLoadingThumbs(false);
      }
    } catch {
      setFile(null); setError('unreadable');
    }
  }

  function move(index: number, dir: -1 | 1): void {
    changePlan((prev) => {
      const j = index + dir;
      if (j < 0 || j >= prev.length) return prev;
      return movePageInOrder(prev, index, j);
    });
  }

  function handleDrop(targetIndex: number): void {
    if (dragIndex === null || dragIndex === targetIndex) return;
    changePlan((prev) => movePageInOrder(prev, dragIndex, targetIndex));
    setDragIndex(null);
  }

  function duplicate(index: number): void {
    copyCounter += 1;
    changePlan((prev) => duplicateOrganizeItem(prev, index, `copy-${Date.now()}-${copyCounter}`));
  }

  async function handleBuild(): Promise<void> {
    if (!file || summary.kept === 0) return;
    setBusy(true); setError(null); invalidateResult();
    setProgress({ done: 0, total: summary.kept });
    try {
      const blob = await organizePdfPages(file, plan, (done, total) => setProgress({ done, total }));
      setResultBytes(blob.size);
      setBuiltOrder(plan.filter((item) => !item.deleted).map((item) => item.sourcePage));
      setResultUrl(URL.createObjectURL(blob));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'failed');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="pdf-page-reorder-title">
      <div style={heroStyle}>
        <h2 id="pdf-page-reorder-title" style={heroTitleStyle}>{t({ bn: 'পিডিএফ পাতা সাজানো', en: 'PDF Page Reorder' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'PDF-এর পাতা টেনে সাজান, ঘোরান, মুছুন বা কপি করুন — তারপর নতুন PDF বানান। সর্বোচ্চ ১০ MB।', en: 'Drag PDF pages into a new order, rotate, delete or duplicate them — then build the new PDF. Up to 10 MB.' })}</p>
      </div>
      <div
        onDragOver={(e) => { e.preventDefault(); setFileDragOver(true); }}
        onDragLeave={() => setFileDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setFileDragOver(false);
          void handleFile(e.dataTransfer.files?.[0] ?? null);
        }}
        style={{
          border: `2px dashed ${fileDragOver ? 'var(--teal)' : 'var(--line)'}`,
          borderRadius: 12,
          padding: '14px 12px',
          background: fileDragOver ? 'var(--teal-soft)' : 'transparent',
        }}
      >
        <label style={labelStyle} htmlFor="pdf-reorder-file">{t({ bn: 'পিডিএফ ফাইল', en: 'PDF file' })}</label>
        <input
          ref={fileInputRef}
          id="pdf-reorder-file"
          style={inputStyle}
          type="file"
          accept="application/pdf,.pdf"
          onChange={(e) => { void handleFile(e.target.files?.[0] ?? null); e.target.value = ''; }}
        />
        <p style={{ ...noteStyle, margin: '8px 0 0' }}>
          {file
            ? `${file.name} · ${(file.size / 1024).toFixed(1)} KB`
            : t({ bn: 'অথবা PDF ফাইলটি এখানে টেনে ছাড়ুন।', en: 'Or drag and drop the PDF file here.' })}
        </p>
      </div>
      {pageCount !== null && file ? (
        <div style={{ marginTop: 14 }}>
          <p style={noteStyle}>
            {t({
              bn: 'পাতা টেনে ক্রম বদলান, বা তীর চিহ্ন ব্যবহার করুন। ঘোরানো, কপি করা ও মোছা পাতা বানানোর আগ পর্যন্ত ফেরত আনা যায়।',
              en: 'Drag pages to change the order, or use the arrows. Rotated, copied and deleted pages can be undone any time before you build.',
            })}
            {loadingThumbs ? ` ${t({ bn: 'ছোট ছবি তৈরি হচ্ছে…', en: 'Loading page previews…' })}` : ''}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }} role="group" aria-label={t({ bn: 'সাজানোর অপশন', en: 'Organizer options' })}>
            <button type="button" style={smallBtnStyle()} onClick={() => changePlan((prev) => reverseOrganizePlan(prev))}>
              {t({ bn: 'ক্রম উল্টান', en: 'Reverse order' })}
            </button>
            <button type="button" style={smallBtnStyle()} onClick={() => changePlan(createOrganizePlan(pageCount))}>
              {t({ bn: 'আগের অবস্থায় ফেরান', en: 'Reset to original' })}
            </button>
            <button type="button" style={{ ...smallBtnStyle(), color: '#b3261e' }} onClick={clearAll}>
              {t({ bn: 'ফাইল সরান', en: 'Remove file' })}
            </button>
            <span style={{ alignSelf: 'center', fontSize: 14, color: 'var(--muted)' }} role="status">
              {t({
                bn: `থাকবে ${num(summary.kept)} পাতা${summary.deleted > 0 ? `, মোছা ${num(summary.deleted)}` : ''}${summary.rotated > 0 ? `, ঘোরানো ${num(summary.rotated)}` : ''}`,
                en: `${summary.kept} page(s) kept${summary.deleted > 0 ? `, ${summary.deleted} deleted` : ''}${summary.rotated > 0 ? `, ${summary.rotated} rotated` : ''}`,
              })}
            </span>
          </div>
          <ol style={{ listStyle: 'none', padding: 0, margin: '12px 0 0', display: 'grid', gap: 8 }}>
            {plan.map((item, i) => (
              <li
                key={item.id}
                draggable={!item.deleted}
                onDragStart={(e) => { setDragIndex(i); e.dataTransfer.effectAllowed = 'move'; }}
                onDragOver={(e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; }}
                onDrop={(e) => { e.preventDefault(); handleDrop(i); }}
                onDragEnd={() => setDragIndex(null)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', border: '1px solid var(--line)', borderRadius: 8,
                  padding: '8px 10px',
                  background: dragIndex === i ? 'var(--teal-soft)' : 'var(--surface)',
                  cursor: item.deleted ? 'default' : 'grab',
                  opacity: item.deleted ? 0.55 : 1,
                }}
              >
                {thumbs[item.sourcePage] ? (
                  <img
                    src={thumbs[item.sourcePage]}
                    alt={t({ bn: `পাতা ${item.sourcePage}-এর ছোট ছবি`, en: `Thumbnail of page ${item.sourcePage}` })}
                    style={{
                      width: 48, height: 64, objectFit: 'contain', borderRadius: 4,
                      border: '1px solid var(--line)', background: '#fff', flexShrink: 0,
                      transform: item.rotation ? `rotate(${item.rotation}deg)` : undefined,
                    }}
                  />
                ) : null}
                <span style={{ fontWeight: 700, minWidth: 90, textDecoration: item.deleted ? 'line-through' : undefined }}>
                  {t({ bn: 'পাতা ', en: 'Page ' })}{item.sourcePage}
                </span>
                <span style={{ color: 'var(--muted)', fontSize: 13 }}>
                  {item.deleted
                    ? t({ bn: 'মোছা — নতুন PDF-এ থাকবে না', en: 'Deleted — left out of the new PDF' })
                    : `${t({ bn: 'নতুন অবস্থান ', en: 'New position ' })}${plan.slice(0, i + 1).filter((p) => !p.deleted).length}`}
                  {item.rotation !== 0 ? ` · ${item.rotation}°` : ''}
                </span>
                <span style={{ flex: 1 }} />
                <button
                  type="button"
                  style={smallBtnStyle(item.deleted)}
                  disabled={item.deleted}
                  onClick={() => changePlan((prev) => rotateOrganizeItem(prev, i, 90))}
                  aria-label={t({ bn: `পাতা ${item.sourcePage} ৯০° ঘোরান`, en: `Rotate page ${item.sourcePage} by 90 degrees` })}
                >
                  ⟳ 90°
                </button>
                <button
                  type="button"
                  style={smallBtnStyle(item.deleted)}
                  disabled={item.deleted}
                  onClick={() => duplicate(i)}
                  aria-label={t({ bn: `পাতা ${item.sourcePage} কপি করুন`, en: `Duplicate page ${item.sourcePage}` })}
                >
                  {t({ bn: 'কপি', en: 'Duplicate' })}
                </button>
                {item.deleted ? (
                  <button
                    type="button"
                    style={smallBtnStyle()}
                    onClick={() => changePlan((prev) => setOrganizeItemDeleted(prev, i, false))}
                    aria-label={t({ bn: `পাতা ${item.sourcePage} ফেরত আনুন`, en: `Restore page ${item.sourcePage}` })}
                  >
                    {t({ bn: 'ফেরত আনুন', en: 'Restore' })}
                  </button>
                ) : (
                  <button
                    type="button"
                    style={{ ...smallBtnStyle(), color: '#b3261e' }}
                    onClick={() => changePlan((prev) => setOrganizeItemDeleted(prev, i, true))}
                    aria-label={t({ bn: `পাতা ${item.sourcePage} মুছুন`, en: `Delete page ${item.sourcePage}` })}
                  >
                    {t({ bn: 'মুছুন', en: 'Delete' })}
                  </button>
                )}
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={t({ bn: 'ওপরে নিন', en: 'Move up' })} style={smallBtnStyle(i === 0)}>↑</button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === plan.length - 1} aria-label={t({ bn: 'নিচে নিন', en: 'Move down' })} style={smallBtnStyle(i === plan.length - 1)}>↓</button>
              </li>
            ))}
          </ol>
          {summary.kept === 0 ? (
            <p style={errorStyle} role="alert">
              {t({ bn: 'সব পাতা মোছা হয়েছে — PDF বানাতে অন্তত একটি পাতা ফেরত আনুন।', en: 'Every page is deleted — restore at least one page to build a PDF.' })}
            </p>
          ) : null}
          <PdfOutputNameField id="pdf-reorder-output" value={outputName} onChange={setOutputName} />
          <div style={{ marginTop: 14 }}>
            <Button onClick={() => void handleBuild()} loading={busy} disabled={summary.kept === 0}>
              {t({ bn: 'নতুন ক্রমে পিডিএফ বানান', en: 'Build PDF in new order' })}
            </Button>
          </div>
          {progress ? (
            <div style={{ marginTop: 12 }} role="status" aria-live="polite">
              <p style={{ ...noteStyle, margin: '0 0 6px' }}>
                {t({
                  bn: `PDF বানানো হচ্ছে… ${num(progress.done)}/${num(progress.total)} পাতা`,
                  en: `Building your PDF… ${progress.done}/${progress.total} pages`,
                })}
              </p>
              <div style={{ height: 10, borderRadius: 999, background: 'var(--teal-soft)', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0}%`,
                    background: 'var(--teal-deep)',
                    transition: 'width 150ms ease',
                  }}
                />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
      <PrivacyNote />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'not-pdf' ? t({ bn: 'শুধু পিডিএফ ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' })
            : error === 'too-big' ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' })
            : error === 'unreadable' ? t({ bn: 'এই ফাইলটি পিডিএফ হিসেবে পড়া যায়নি — ফাইলটি নষ্ট বা পিডিএফ নয়।', en: 'This file could not be read as a PDF — it may be corrupt or not a PDF.' })
            : error}
        </p>
      ) : null}
      {resultUrl ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'নতুন ক্রম', en: 'New order' })}</p>
          <p style={headlineStyle}>{builtOrder.join(' → ')}</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'পাতার সংখ্যা', en: 'Pages' })} value={builtOrder.length} />
            <Tile label={t({ bn: 'মোছা পাতা', en: 'Deleted pages' })} value={summary.deleted} />
            <Tile label={t({ bn: 'ঘোরানো পাতা', en: 'Rotated pages' })} value={summary.rotated} />
            <Tile label={t({ bn: 'নতুন ফাইলের আকার', en: 'New file size' })} value={`${(resultBytes / 1024).toFixed(1)} KB`} />
          </div>
          <a ref={downloadRef} href={resultUrl} download={sanitizePdfFileName(outputName, file ? pdfOutputName(file.name, 'organized') : 'organized.pdf')} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          {/* Ads rollout B2 (27 Nov 2026): this download goes through RewardedAdButton — Free Download is live, the 30s Unlock stays disabled until AdSense approval (never a fake timer). */}
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </section>
  );
}
