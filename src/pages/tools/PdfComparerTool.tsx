// Eduvelto — Compare PDFs tool UI (6 Dec 2026, PDF batch step 5).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: comparePdfs() in src/lib/tools/pdfComparer.ts — both files
// rendered at the same scale, pixels diffed, changed parts painted
// red, unchanged parts faded to light grey.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { comparePdfs, type ComparePdfsResult } from '../../lib/tools/pdfComparer';
import { downloadBlob, formatFileSize, makeSamplePdf } from '../../lib/tools/pdfSample';
import { sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { localizePdfError } from '../../lib/tools/pdfErrorText';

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

const optionRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 8,
  padding: '8px 0',
  fontSize: 15,
  lineHeight: 1.6,
  cursor: 'pointer',
};

const navButtonStyle: CSSProperties = {
  minHeight: 44,
  padding: '0 16px',
  borderRadius: 10,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--tool-primary, #0a3d2c)',
  fontSize: 15,
  fontWeight: 600,
  cursor: 'pointer',
};

const badgeStyle: CSSProperties = {
  display: 'inline-block',
  padding: '4px 12px',
  borderRadius: 999,
  background: 'var(--tool-accent, #d9a441)',
  color: 'var(--tool-primary, #0a3d2c)',
  fontSize: 14,
  fontWeight: 700,
};

type CompareView = 'diff' | 'a' | 'b';

const VIEW_LABELS: Record<CompareView, { bn: string; en: string }> = {
  diff: { bn: 'পার্থক্য', en: 'Diff' },
  a: { bn: 'পুরনো (A)', en: 'Old (A)' },
  b: { bn: 'নতুন (B)', en: 'New (B)' },
};

export function PdfComparerTool() {
  const { t, lang } = useLanguage();
  const [fileA, setFileA] = useState<File | null>(null);
  const [fileB, setFileB] = useState<File | null>(null);
  const [tolerance, setTolerance] = useState(10);
  const [view, setView] = useState<CompareView>('diff');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [result, setResult] = useState<ComparePdfsResult | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const hasFiles = fileA !== null && fileB !== null;
  const currentPage = result?.pages[pageIndex] ?? null;

  // Preview image for the current page + view (object URL, revoked on change).
  useEffect(() => {
    if (!currentPage) {
      setPreviewUrl(null);
      return;
    }
    const blob = view === 'a' ? currentPage.aJpeg : view === 'b' ? currentPage.bJpeg : currentPage.diffJpeg;
    const url = URL.createObjectURL(blob);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [currentPage, view]);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResult(null);
    setPageIndex(0);
    setProgress('');
  }

  function acceptFile(selected: File | undefined, slot: 'a' | 'b'): void {
    if (!selected) return;
    clearResults();
    if (selected.size > 50 * 1024 * 1024) {
      if (slot === 'a') setFileA(null);
      else setFileB(null);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    if (slot === 'a') setFileA(selected);
    else setFileB(selected);
  }

  const pasteRef = useRef({ fileA, fileB, acceptFile });
  pasteRef.current = { fileA, fileB, acceptFile };
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        e.preventDefault();
        const { fileA: a, fileB: b, acceptFile: accept } = pasteRef.current;
        accept(files[0], !a ? 'a' : !b ? 'b' : 'a');
      }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const a = await makeSamplePdf(3, { labelPrefix: 'Old version' });
      const b = await makeSamplePdf(3, { labelPrefix: 'New version' });
      setFileA(a);
      setFileB(b);
      setDone(t({ bn: 'নমুনা ফাইল তৈরি হয়েছে — A পুরনো সংস্করণ, B নতুন সংস্করণ। এবার তুলনা করুন।', en: 'Sample files created — A is the old version, B the new one. Now compare them.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDFs.' }));
    }
  }

  function removeFiles(): void {
    setFileA(null);
    setFileB(null);
    clearResults();
  }

  async function handleCompare(): Promise<void> {
    if (!fileA || !fileB) return;
    clearResults();
    setBusy(true);
    try {
      const compared = await comparePdfs(fileA, fileB, {
        tolerance,
        onProgress: (doneCount, total) =>
          setProgress(
            t({
              bn: `তুলনা হচ্ছে… ${doneCount} / ${total}`,
              en: `Comparing… ${doneCount} / ${total}`,
            }),
          ),
      });
      setProgress('');
      setResult(compared);
      setPageIndex(0);
      setView('diff');
      const changed = compared.pages.filter((p) => p.percentDifferent > 0).length;
      setDone(
        compared.pageCountA !== compared.pageCountB
          ? t({ bn: `তুলনা হয়েছে — A-তে ${compared.pageCountA} পাতা, B-তে ${compared.pageCountB} পাতা। ${changed} পাতায় পার্থক্য আছে; যে পাতা শুধু এক ফাইলে আছে, তা পুরো বদলানো ধরা হয়েছে।`, en: `Compared — A has ${compared.pageCountA} pages, B has ${compared.pageCountB}. ${changed} page(s) differ; a page that exists in only one file counts as entirely changed.` })
          : t({ bn: `তুলনা হয়েছে — ${compared.pageCount} পাতার মধ্যে ${changed} পাতায় পার্থক্য আছে।`, en: `Compared — ${changed} of ${compared.pageCount} page(s) differ.` }),
      );
    } catch (e) {
      setProgress('');
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF তুলনা করুন" titleEn="Compare PDFs" descBn="একই ফাইলের দুটি সংস্করণ পাশাপাশি মিলিয়ে দেখুন — বদলানো অংশ লাল রঙে দেখাবে, বাকিটা হালকা ধূসর হয়ে যাবে। স্ক্যান করা ফাইলেও কাজ করে।" descEn="Check two versions of the same document dot by dot — changed parts show in red, the rest fades to light grey. Works on scans too." />
      <PdfBatchLayout
        hasFile={hasFiles}
        onRemoveFiles={removeFiles}
        onRun={() => void handleCompare()}
        runDisabled={!hasFiles}
        busy={busy}
        runLabelBn="তুলনা করুন"
        runLabelEn="Compare the PDFs"
        busyLabelBn="তুলনা হচ্ছে…"
        busyLabelEn="Comparing…"
        noteBn="দুটি ফাইলই একই আকারে দেখা হয় — আকার বা ঘূর্ণন আলাদা হলে পুরো পাতা বদলানো দেখাবে।"
        noteEn="Both files are drawn at the same size — different sizes or rotations show the whole page as changed."
        dropZone={
          <div>
            <PdfBatchDropZone
              inputId="pdf-compare-file-a"
              labelBn="পুরনো ফাইল (A) এখানে ছাড়ুন"
              labelEn="Drop the old file (A) here"
              hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB।"
              hintEn="Or click to choose a file — at most 50 MB."
              onFiles={(files) => acceptFile(files?.[0], 'a')}
              below={
                fileA ? (
                  <p style={noteStyle}>{t({ bn: `A: ${fileA.name} — ${formatFileSize(fileA.size)}`, en: `A: ${fileA.name} — ${formatFileSize(fileA.size)}` })}</p>
                ) : null
              }
            />
            <div style={{ marginTop: 12 }}>
              <PdfBatchDropZone
                inputId="pdf-compare-file-b"
                labelBn="নতুন ফাইল (B) এখানে ছাড়ুন"
                labelEn="Drop the new file (B) here"
                hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB।"
                hintEn="Or click to choose a file — at most 50 MB."
                onFiles={(files) => acceptFile(files?.[0], 'b')}
                below={
                  fileB ? (
                    <p style={noteStyle}>{t({ bn: `B: ${fileB.name} — ${formatFileSize(fileB.size)}`, en: `B: ${fileB.name} — ${formatFileSize(fileB.size)}` })}</p>
                  ) : null
                }
              />
            </div>
            <ButtonRow>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                {t({ bn: 'নমুনা ফাইল দিয়ে চেষ্টা করুন', en: 'Try with sample files' })}
              </button>
            </ButtonRow>
          </div>
        }
        options={
          <div>
            <label style={{ display: 'block', fontSize: 15, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)', margin: '4px 0 6px' }} htmlFor="pdf-compare-tolerance">
              {t({ bn: `সহনশীলতা: ${tolerance}`, en: `Tolerance: ${tolerance}` })}
            </label>
            <input
              id="pdf-compare-tolerance"
              type="range"
              min={0}
              max={90}
              step={1}
              value={tolerance}
              onChange={(e) => { setTolerance(Number(e.target.value)); clearResults(); }}
              style={{ width: '100%', accentColor: 'var(--tool-primary, #0a3d2c)' }}
            />
            <p style={noteStyle}>
              {t({ bn: 'একটি বিন্দু কতটা আলাদা হলে বদলানো ধরা হবে। ঝাপসা প্রান্তের শব্দ এড়াতে বাড়ান, হালকা বদল ধরতে কমান।', en: 'How different a dot must be to count as changed. Raise it to ignore fuzzy-edge noise, lower it to catch faint changes.' })}
            </p>
            <div role="radiogroup" aria-label={t({ bn: 'দেখার ধরন', en: 'View' })}>
              {(Object.keys(VIEW_LABELS) as CompareView[]).map((key) => (
                <label key={key} style={optionRowStyle}>
                  <input
                    type="radio"
                    name="compare-view"
                    value={key}
                    checked={view === key}
                    onChange={() => setView(key)}
                    style={{ accentColor: 'var(--tool-primary, #0a3d2c)', marginTop: 5 }}
                  />
                  <span>{t(VIEW_LABELS[key])}</span>
                </label>
              ))}
            </div>
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
          </div>
        ) : null}
        {result && currentPage ? (
          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 10 }}>
              <button type="button" style={navButtonStyle} disabled={pageIndex === 0} onClick={() => setPageIndex((i) => Math.max(0, i - 1))}>
                {t({ bn: '← আগের পাতা', en: '← Previous page' })}
              </button>
              <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' }}>
                {t({ bn: `পাতা ${currentPage.pageNumber} / ${result.pageCount}`, en: `Page ${currentPage.pageNumber} of ${result.pageCount}` })}
              </span>
              <button type="button" style={navButtonStyle} disabled={pageIndex >= result.pageCount - 1} onClick={() => setPageIndex((i) => Math.min(result.pageCount - 1, i + 1))}>
                {t({ bn: 'পরের পাতা →', en: 'Next page →' })}
              </button>
              <span style={badgeStyle}>
                {currentPage.onlyIn
                  ? t({ bn: currentPage.onlyIn === 'a' ? 'শুধু A ফাইলে আছে' : 'শুধু B ফাইলে আছে', en: currentPage.onlyIn === 'a' ? 'Only in file A' : 'Only in file B' })
                  : t({ bn: `${currentPage.percentDifferent.toFixed(1)}% আলাদা`, en: `${currentPage.percentDifferent.toFixed(1)}% different` })}
              </span>
            </div>
            {previewUrl ? (
              <img src={previewUrl} alt={t({ bn: `পাতা ${currentPage.pageNumber}-এর তুলনা`, en: `Comparison of page ${currentPage.pageNumber}` })} style={{ width: '100%', borderRadius: 12, border: '1px solid var(--line)', background: '#ffffff' }} />
            ) : null}
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton
                lang={lang}
                onFreeDownload={() => {
                  if (fileA && fileB) {
                    downloadBlob(
                      sanitizePdfFileName(`${fileA.name.replace(/\.pdf$/i, '')}-vs-${fileB.name.replace(/\.pdf$/i, '')}-diff`, 'comparison-diff.pdf'),
                      result.diffPdf,
                    );
                  }
                }}
              />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'পুরনো ফাইলটি A-তে আর নতুন ফাইলটি B-তে ছাড়ুন।', en: 'Drop the old file in A and the new file in B.' })}</li>
          <li>{t({ bn: 'সহনশীলতা ঠিক করুন — বেশি হলে ছোট ছোট শব্দ ধরা পড়বে না, কম হলে হালকা বদলও ধরা পড়বে।', en: 'Set the tolerance — higher ignores tiny specks, lower catches faint changes.' })}</li>
          <li>{t({ bn: 'তুলনা করুন — তীর চিহ্নে পাতা বদলে পার্থক্য দেখুন, A / B / পার্থক্য ভিউ বদলে দেখুন, তারপর পার্থক্যের PDF ডাউনলোড করুন।', en: 'Compare — step through the pages with the arrows, switch between the A / B / Diff views, then download the diff PDF.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'একই ফাইলের দুটি সংস্করণের প্রতিটি পাতা একই আকারে দেখে বিন্দু বিন্দু মিলিয়ে দেখা হয়। বদলানো অংশ লাল রঙে আঁকা হয়, বাকিটা হালকা ধূসর হয়ে যায়, আর প্রতিটি পাতায় কত শতাংশ আলাদা তা দেখানো হয়। লেখার স্তর না থাকা স্ক্যান করা ফাইলেও কাজ করে — তবে কোন বাক্যটা বদলেছে, তা বলতে পারে না; শব্দের বদল দেখতে pdf-to-text দিয়ে লেখা বের করে মেলান।', en: 'Every page of two versions of a document is drawn at the same size and checked dot by dot. Changed parts are painted red, the rest fades to light grey, and each page shows how many percent differ. It works on scans with no text layer — but it cannot say which sentence changed; to see word changes, extract the text with pdf-to-text and compare that.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'একটি লাইন যোগ করলে নিচের সব লাইন লাল দেখায় কেন?', en: 'Why does adding one line turn everything below it red?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এটি বিন্দু-ভিত্তিক তুলনার স্বভাব — নতুন লাইনের জন্য নিচের সব লাইন একটু সরে যায়, তাই সেগুলোও আলাদা ধরা পড়ে।', en: 'That is inherent to pixel comparison — the new line shifts everything below it a little, so those lines count as different too.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'একই কাগজের দুটি স্ক্যানেও কিছু পার্থক্য দেখায় কেন?', en: 'Why do two scans of the same paper still show some difference?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'স্ক্যানের অবস্থান ও ছোট ছোট দাগ একদম এক হয় না — তাই কোনো বদল না থাকলেও সামান্য শতাংশ দেখা যায়। সহনশীলতা বাড়িয়ে দেখুন।', en: 'Scan position and tiny specks are never exactly the same — so a small percent shows even with no real change. Try raising the tolerance.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'দুটি ফাইলের পাতার সংখ্যা আলাদা হলে কী হবে?', en: 'What if the two files have different page counts?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ছোট ফাইলের পরে থাকা পাতাগুলো ফাঁকা পাতার সঙ্গে মেলানো হয় — পুরো বদলানো দেখাবে, আর কোন ফাইলে পাতাটি আছে তা জানানো হবে।', en: 'Pages past the shorter file are compared against a blank sheet — they show as entirely changed, and the note says which file the page exists in.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন বাক্যটা বদলেছে, তা কি জানা যাবে?', en: 'Can I see which sentence changed?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — এই টুল ছবির মতো করে মেলায়, শব্দ পড়ে না। শব্দের বদল দেখতে দুটি ফাইল থেকে লেখা বের করে মেলান।', en: 'No — this tool compares pictures, it does not read words. To see word changes, extract the text from both files and compare that.' })}</p>
        </details>
      </div>
    </section>
  );
}
