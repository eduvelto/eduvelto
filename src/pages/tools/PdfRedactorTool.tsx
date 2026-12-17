// Eduvelto — Redact PDF tool UI (6 Dec 2026, PDF batch slice 3: canvas editors).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: PdfCanvasEditor in redact mode (shared canvas editor) +
// redactPdf in src/lib/tools/pdfRedactor.ts.
//
// TRUE redaction, not a cover-up: boxes are drawn over private
// text/pictures; on export the marked pages are rendered at 2x, the
// boxes are painted black onto the picture, and the page is saved back
// as a JPEG page — so the words underneath no longer exist in the
// file. Untouched pages are copied whole (text, links and structure
// intact). Marked pages become pictures: text is no longer selectable
// or searchable there, and the file grows — the UI says so plainly.
//
// Honest scope: no search-and-redact (manual boxes only); metadata,
// bookmarks and attachments survive — the result note tells the user
// to run pdf-metadata-remover on the result before sending.
import { useEffect, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import { PdfCanvasEditor } from './PdfCanvasEditor';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount, sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { PdfOutputNameField } from './pdfSingleFileShared';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';
import {
  countItems,
  emptyItems,
  type ItemsByPage,
} from '../../lib/tools/pdfCanvasEditor';
import { redactPdf } from '../../lib/tools/pdfRedactor';
import { downloadBlob, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';
import type { CSSProperties } from 'react';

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

export function PdfRedactorTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [items, setItems] = useState<ItemsByPage>(emptyItems());
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [redactedPages, setRedactedPages] = useState<number[]>([]);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('');
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));

  const itemCount = countItems(items);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setRedactedPages([]);
    setResultBlob(null);
    setProgress('');
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
    setItems(emptyItems());
    setOutputName('');
    if (selected.size > 50 * 1024 * 1024) {
      setFile(null); setPageCount(0);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      setFile(selected);
      setPageCount(pages);
    } catch {
      setFile(null); setPageCount(0);
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  // Paste a copied PDF file anywhere on the tool page.
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const picked = e.clipboardData?.files?.[0];
      if (picked) { e.preventDefault(); void handleFiles([picked] as unknown as FileList); }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function makeSample(): Promise<void> {
    clearResults();
    setItems(emptyItems());
    try {
      const sample = await makeSamplePdf(3);
      setFile(sample);
      setPageCount(3);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — ৩ পাতা। প্রথম পাতার লেখার ওপর বাক্স টেনে দেখুন।', en: 'Sample PDF created — 3 pages. Drag a box over the text on the first page to try it.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    setItems(emptyItems());
    clearResults();
  }

  async function handleRedact(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const result = await redactPdf(file, items, {
        onProgress: (doneCount, total) =>
          setProgress(
            t({
              bn: `পাতা তৈরি হচ্ছে… ${num(doneCount)} / ${num(total)}`,
              en: `Processing pages… ${doneCount} / ${total}`,
            }),
          ),
      });
      setProgress('');
      setRedactedPages(result.redactedPages);
      setResultBlob(result.blob);
      setDone(
        t({
          bn: `${result.redactedPages.join(', ')} নম্বর পাতা মুছে ছবি করা হয়েছে — নিচের লেখা আর ফাইলে নেই। চিহ্ন না দেওয়া পাতা হুবহু একই আছে। নিচে বিনামূল্যে ডাউনলোড করুন।`,
          en: `Page(s) ${result.redactedPages.join(', ')} were redacted and turned into pictures — the words underneath no longer exist in the file. Unmarked pages are exactly as they were. Download it free below.`,
        }),
      );
    } catch (e) {
      setProgress('');
      setError(t({ bn: 'মোছা যায়নি — ফাইলটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন, আর অন্তত একটি বাক্স চিহ্নিত করুন।', en: 'Could not redact — check the file is a valid PDF. Unlock it first if it is password-protected, and mark at least one box.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF থেকে গোপন তথ্য মুছুন" titleEn="Redact PDF" descBn="গোপন লেখা বা ছবির ওপর বাক্স টানুন — ডাউনলোডের সময় সেই পাতা ছবি হয়ে যাবে, নিচের লেখা আর ফাইলে থাকবে না।" descEn="Drag boxes over private text or pictures — on export the marked pages become pictures, so the words underneath no longer exist in the file." />
      {!file ? (
        <PdfBatchDropZone
          inputId="pdf-redact-file"
          labelBn="PDF ফাইল এখানে ছাড়ুন"
          labelEn="Drop your PDF here"
          hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB।"
          hintEn="Or click to choose a file — at most 50 MB."
          onFiles={(files) => void handleFiles(files)}
          below={
            <ButtonRow>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
              </button>
            </ButtonRow>
          }
        />
      ) : (
        <div>
          <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
          <ButtonRow>
            <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={removeFiles}>
              {t({ bn: 'ফাইল সরান', en: 'Remove file' })}
            </button>
          </ButtonRow>
          <div style={{ marginTop: 16 }}>
            <PdfCanvasEditor
              file={file}
              pageCount={pageCount}
              mode="redact"
              items={items}
              onItemsChange={(next) => {
                // Any box change invalidates the built download.
                if (resultBlob) { setResultBlob(null); setDone(null); setRedactedPages([]); }
                setItems(next);
              }}
            />
          </div>
          <PdfOutputNameField id="pdf-redact-output" value={outputName} onChange={setOutputName} />
          <div style={{ marginTop: 16 }}>
            <button
              type="button"
              style={{ minHeight: 48, padding: '0 18px', borderRadius: 10, border: 'none', background: 'var(--tool-accent, #d9a441)', color: 'var(--tool-primary, #0a3d2c)', fontSize: 16, fontWeight: 700, cursor: itemCount === 0 || busy ? 'not-allowed' : 'pointer', opacity: itemCount === 0 || busy ? 0.55 : 1, width: '100%' }}
              disabled={itemCount === 0 || busy}
              onClick={() => void handleRedact()}
            >
              {busy
                ? t({ bn: 'মোছা হচ্ছে…', en: 'Redacting…' })
                : t({ bn: `মুছে ডাউনলোড — ${itemCount}টি বাক্স চিহ্নিত`, en: `Redact & download — ${itemCount} box(es) marked` })}
            </button>
            <p style={noteStyle}>{t({ bn: 'চিহ্নিত পাতা ছবি হয়ে যাবে — সেখানকার লেখা আর খোঁজা বা সিলেক্ট করা যাবে না।', en: 'Marked pages become pictures — their text can no longer be searched or selected.' })}</p>
          </div>
        </div>
      )}
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
      {done ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
          {redactedPages.length > 0 ? (
            <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.7 }}>
              {t({ bn: `মোছা পাতা: ${redactedPages.join(', ')}। পাঠানোর আগে ফলাফলটিতে মেটাডেটা সরানোর টুল চালান — লুকানো তথ্য, বুকমার্ক ও সংযুক্তি এই টুল মুছে না।`, en: `Redacted pages: ${redactedPages.join(', ')}. Before sending, run the metadata remover on the result — this tool does not remove hidden details, bookmarks or attachments.` })}
            </p>
          ) : null}
        </div>
      ) : null}
      {done && resultBlob && file ? (
        <div style={{ marginTop: 12 }}>
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'redacted')), resultBlob)} />
        </div>
      ) : null}
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'PDF ফাইলটি ছাড়ুন — প্রথম পাতা দেখা যাবে, তীর চিহ্নে পাতা বদলান।', en: 'Drop your PDF — the first page appears; use the arrows to move between pages.' })}</li>
          <li>{t({ bn: 'প্রতিটি গোপন জায়গার ওপর বাক্স টানুন — যত খুশি বাক্স দেওয়া যায়; বাক্সে ক্লিক করে পাশের প্যানেল থেকে মুছে ফেলা যায়। পুরো পাতা মুছতে "পুরো পাতা মুছুন" চাপুন, এই পাতার বাক্স সরাতে "এই পাতা পরিষ্কার"।', en: 'Drag a box over each private spot — as many as you need; click a box to remove it from the side panel. Press "Redact whole page" for a full page, "Clear page" to remove that page’s boxes.' })}</li>
          <li>{t({ bn: 'পাশের প্যানেলে কয়টি বাক্স চিহ্নিত হলো দেখে নিন; ভুল হলে "সব মুছুন" দিয়ে আবার শুরু করুন।', en: 'Check the side panel for how many boxes are marked; press "Clear all" to start over.' })}</li>
          <li>{t({ bn: 'মুছে ডাউনলোড চাপুন — চিহ্নিত পাতা ছবি হয়ে যাবে, চিহ্ন না দেওয়া পাতা হুবহু একই থাকবে।', en: 'Press Redact & download — marked pages become pictures; unmarked pages stay exactly as they were.' })}</li>
          <li>{t({ bn: 'পাঠানোর আগে ফলাফলটিতে মেটাডেটা সরানোর টুল চালান।', en: 'Before sending, run the metadata remover on the result.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'এটি সত্যিকারের মোছা — শুধু কালো বাক্স আঁকা নয়। চিহ্নিত পাতা ২ গুণ বড় করে ছবি করা হয়, বাক্স কালো রং করা হয়, আর পাতাটি ছবি হিসেবে ফাইলে ফেরত যায় — তাই নিচের লেখা আর ফাইলে থাকে না। চিহ্ন না দেওয়া পাতা হুবহু কপি করা হয় — লেখা, লিংক ও গঠন অপরিবর্তিত থাকে। মোছা পাতা ছবি বলে সেখানকার লেখা আর সিলেক্ট বা খোঁজা যায় না, আর ফাইল বড় হয়। লুকানো তথ্য, বুকমার্ক ও সংযুক্তি এই টুল মুছে না।', en: 'This is true redaction — not just a black box drawn over the text. Marked pages are rendered at 2×, the boxes are painted black onto the picture, and the page goes back into the file as a picture — so the words underneath no longer exist in the file. Unmarked pages are copied whole — text, links and structure stay intact. Because redacted pages are pictures, their text can no longer be selected or searched, and the file grows. Hidden details, bookmarks and attachments are not removed by this tool.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কালো বাক্স আঁকলেই কি যথেষ্ট?', en: 'Is drawing a black box enough?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — শুধু বাক্স আঁকলে নিচের লেখা ফাইলে থেকেই যায়, সিলেক্ট করা যায়। এই টুল ডাউনলোডের সময় চিহ্নিত পাতা ছবি বানিয়ে দেয়, তাই লেখা আর থাকে না।', en: 'No — a drawn box alone leaves the text in the file, still selectable. This tool turns marked pages into pictures on download, so the text is gone.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'একটি শব্দ খুঁজে সব জায়গা থেকে মুছে দেবে?', en: 'Will it find a word and remove it everywhere?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — খুঁজে মোছার সুবিধা নেই। প্রতিটি জায়গা নিজে বাক্স টেনে চিহ্নিত করতে হয়; খোঁজা হলে বানান ভিন্নতা বা ছবির ভেতরের লেখা ধরা পড়ত না।', en: 'No — there is no search-and-redact. Every spot must be boxed by hand; a search would miss spelling variants and text inside pictures.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'মোছা পাতার লেখা কি আর খোঁজা যাবে?', en: 'Can the redacted page’s text still be searched?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — মোছা পাতা ছবি হয়ে যায়, তাই সেখানকার লেখা আর সিলেক্ট বা খোঁজা যায় না। চিহ্ন না দেওয়া পাতার লেখা আগের মতোই খোঁজা যায়।', en: 'No — a redacted page becomes a picture, so its text can no longer be selected or searched. Unmarked pages stay searchable as before.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফাইলের আকার কি বাড়বে?', en: 'Will the file grow?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — মোছা পাতা ছবি হয়ে যায় (২ গুণ বড় করে), তাই ফাইল বড় হয়। পরে কম্প্রেস টুল চালাতে পারেন।', en: 'Yes — redacted pages become pictures (rendered at 2×), so the file grows. You can run the compress tool afterwards.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'মেটাডেটা কি মুছে যায়?', en: 'Is the metadata removed?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — লুকানো তথ্য, বুকমার্ক ও সংযুক্তি থেকেই যায়। পাঠানোর আগে ফলাফলটিতে মেটাডেটা সরানোর টুল চালান।', en: 'No — hidden details, bookmarks and attachments stay. Run the metadata remover on the result before sending it.' })}</p>
        </details>
      </div>
    </section>
  );
}
