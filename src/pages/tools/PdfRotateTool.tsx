// Eduvelto — PDF Rotate tool UI (landed 27 Nov 2026, A-tools;
// restructured 7 Dec 2026 to the owner's PrintxPDF tool-page
// design: two cards side by side — (1) START WITH A FILE drop-zone
// card with the dark-green Browse files button, (2) Set your options
// card with the big gold "Rotate" button and the monospace privacy
// note. Follows the PDF Merger pattern (best-edited, verified live)
// via the shared <PdfBatchLayout> + <PdfBatchDropZone>.
// Colours: Eduvelto brand — dark green #0a3d2c, gold #d9a441, NO orange.
// Below the cards, the About / What-it-does / How-to / FAQ / Related
// tools / guide sections live in toolPageShell.tsx + toolsMetaDetails.ts
// (pdf-rotate has a guide-only record; the shell fallbacks render).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: rotatePdfPages() + getPdfPageCount() in src/lib/tools/pdfPageOps.ts (pdf-lib, dynamic import).
import {useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import {ToolHero, ButtonRow, inputStyle, cardStyle, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { rotatePdfPages, getPdfPageCount, sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { downloadBlob, formatFileSize, pdfOutputName } from '../../lib/tools/pdfSample';
import { localizePdfError, looksLikePdf } from '../../lib/tools/pdfErrorText';
import { PdfOutputNameField } from './pdfSingleFileShared';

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

const quickButtonStyle: CSSProperties = {
  minHeight: 40,
  padding: '0 14px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  cursor: 'pointer',
  fontWeight: 600,
};

// v0.2.7 (A1): downloadBlob is the canonical app-aware helper from
// pdfSample (native path: cache + share sheet) — no local copy.

export function PdfRotateTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rotations, setRotations] = useState<Record<number, number>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('');

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResultBlob(null);
  }

  async function handleFile(selected: File | null): Promise<void> {
    if (!selected) return;
    clearResults();
    setRotations({});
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
      setOutputName(pdfOutputName(selected.name, 'rotated'));
    } catch (e) {
      setFile(null); setPageCount(0);
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    await handleFile(files?.[0] ?? null);
  }

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const page = doc.addPage([595, 842]);
      page.drawText('Sample page - rotate me', { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
      const bytes = await doc.save();
      const sample = new File([bytes as BlobPart], 'eduvelto-sample.pdf', { type: 'application/pdf' });
      setFile(sample);
      setPageCount(1);
      setRotations({});
      setOutputName(pdfOutputName(sample.name, 'rotated'));
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার ঘোরান।', en: 'Sample PDF created — now rotate it.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    setRotations({});
    setOutputName('');
    clearResults();
  }

  function setRotation(page: number, deg: number): void {
    setDone(null); setResultBlob(null);
    setRotations((prev) => {
      const next = { ...prev };
      if (deg === 0) delete next[page];
      else next[page] = deg;
      return next;
    });
  }

  function rotateAll(deg: number): void {
    setDone(null); setResultBlob(null);
    const next: Record<number, number> = {};
    for (let p = 1; p <= pageCount; p += 1) next[p] = deg;
    setRotations(next);
  }

  function rotateOddEven(odd: boolean, deg: number): void {
    setDone(null); setResultBlob(null);
    setRotations((prev) => {
      const next = { ...prev };
      for (let p = 1; p <= pageCount; p += 1) {
        if ((p % 2 === 1) === odd) next[p] = deg;
      }
      return next;
    });
  }

  const rotatedCount = Object.keys(rotations).length;

  async function handleRotate(): Promise<void> {
    if (!file) return;
    clearResults();
    if (rotatedCount === 0) {
      setError(t({ bn: 'অন্তত একটি পাতা ও একটি ঘূর্ণন বাছুন।', en: 'Choose at least one page and a rotation.' }));
      return;
    }
    setBusy(true);
    try {
      const blob = await rotatePdfPages(file, rotations);
      setResultBlob(blob);
      setDone(t({ bn: `${rotatedCount}টি পাতা ঘোরানো হয়েছে। মূল ফাইল ${formatFileSize(file.size)} (${pageCount} পাতা), নতুন ফাইল ${formatFileSize(blob.size)}। নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `${rotatedCount} page(s) rotated. Original ${formatFileSize(file.size)} (${pageCount} pages), new file ${formatFileSize(blob.size)}. Download it free below.` }));
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="ev-card"
      style={cardStyle}
      onPaste={(e) => {
        const pasted = e.clipboardData?.files?.[0];
        if (pasted) { e.preventDefault(); void handleFile(pasted); }
      }}
    >
      <ToolHero titleBn="পিডিএফ ঘোরান" titleEn="PDF Rotate" descBn="PDF-এর সব পাতা বা বেছে নেওয়া পাতা ৯০°/১৮০°/২৭০° ঘোরান।" descEn="Rotate all pages of a PDF, or selected pages, by 90°/180°/270°." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleRotate()}
        runDisabled={!file || rotatedCount === 0}
        busy={busy}
        runLabelBn="ঘোরান"
        runLabelEn="Rotate"
        busyLabelBn="ঘোরানো হচ্ছে…"
        busyLabelEn="Rotating…"
        noteBn=""
        noteEn=""
        dropZone={
          <PdfBatchDropZone
            inputId="pr-file"
            typeChip="PDF"
            labelBn="PDF ফাইল এখানে ছাড়ুন"
            labelEn="Drop your PDF here"
            hintBn="অথবা ক্লিক করে ফাইল বাছুন, পেস্টও করা যায় — সর্বোচ্চ ৫০ MB।"
            hintEn="Or click to choose a file, or paste one — at most 50 MB."
            onFiles={(files) => void handleFiles(files)}
            below={
              <>
                <ButtonRow>
                  <button type="button" style={quickButtonStyle} onClick={() => void makeSample()}>
                    {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
                  </button>
                </ButtonRow>
                {file && pageCount > 0 ? (
                  <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
                ) : null}
                {file && pageCount > 0 ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 10, marginTop: 12 }}>
                    {Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
                      <div key={p} style={{ border: '1px solid var(--line)', borderRadius: 10, padding: '10px 8px', textAlign: 'center', background: rotations[p] ? 'var(--teal-soft)' : 'var(--card)' }}>
                        <p style={{ margin: '0 0 6px', fontSize: 14, fontWeight: 700 }}>{t({ bn: `পাতা ${p}`, en: `Page ${p}` })}</p>
                        <select style={{ ...inputStyle, minHeight: 36, fontSize: 14 }} value={rotations[p] ?? 0} onChange={(e) => setRotation(p, Number(e.target.value))} aria-label={`${t({ bn: 'পাতা', en: 'Page' })} ${p}`}>
                          <option value={0}>0°</option>
                          <option value={90}>90°</option>
                          <option value={180}>180°</option>
                          <option value={270}>270°</option>
                        </select>
                      </div>
                    ))}
                  </div>
                ) : null}
              </>
            }
          />
        }
        options={
          file && pageCount > 0 ? (
            <>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                <button type="button" style={quickButtonStyle} onClick={() => rotateAll(90)}>{t({ bn: 'সব পাতা ৯০°', en: 'All pages 90°' })}</button>
                <button type="button" style={quickButtonStyle} onClick={() => rotateAll(180)}>{t({ bn: 'সব পাতা ১৮০°', en: 'All pages 180°' })}</button>
                <button type="button" style={quickButtonStyle} onClick={() => rotateAll(270)}>{t({ bn: 'সব পাতা ২৭০°', en: 'All pages 270°' })}</button>
                <button type="button" style={quickButtonStyle} onClick={() => rotateOddEven(true, 90)}>{t({ bn: 'বিজোড় পাতা ৯০°', en: 'Odd pages 90°' })}</button>
                <button type="button" style={quickButtonStyle} onClick={() => rotateOddEven(false, 90)}>{t({ bn: 'জোড় পাতা ৯০°', en: 'Even pages 90°' })}</button>
                <button type="button" style={quickButtonStyle} onClick={() => { setRotations({}); setDone(null); setResultBlob(null); }}>{t({ bn: 'সব মুছুন', en: 'Clear all' })}</button>
              </div>
              <p style={{ margin: '0 0 10px', fontSize: 15, lineHeight: 1.7, color: 'var(--heading)' }}>
                <strong>{t({ bn: `${rotatedCount}টি পাতা ঘোরানো হবে`, en: `${rotatedCount} page(s) will be rotated` })}</strong>
              </p>
              <p style={noteStyle}>{t({ bn: 'ঘূর্ণন মূল ফাইলে নয়, নতুন ফাইলে লেখা হয় — আপনার আসল PDF অপরিবর্তিত থাকে। পাতা আগে থেকেই ঘোরানো থাকলে বাছা ঘূর্ণন তার সঙ্গে যোগ হয়।', en: 'Rotation is written to a new file — your original PDF stays unchanged. If a page is already rotated in the file, the chosen turn is added to it.' })}</p>
              <PdfOutputNameField id="pr-output-name" value={outputName} onChange={setOutputName} />
            </>
          ) : (
            <p style={noteStyle}>{t({ bn: 'এখনো কোনো ফাইল যোগ হয়নি — বাম দিক থেকে PDF বাছুন।', en: 'No files added yet — choose a PDF from the left.' })}</p>
          )
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
          </div>
        ) : null}
        {done && resultBlob ? (
          <div style={{ marginTop: 12 }}>
            {/* Ads rollout B2 (27 Nov 2026): this download goes through RewardedAdButton — Free Download is live, the 30s Unlock stays disabled until AdSense approval (never a fake timer). */}
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, 'eduvelto-rotated.pdf'), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
