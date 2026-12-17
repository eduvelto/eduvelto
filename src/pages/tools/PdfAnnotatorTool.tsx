// Eduvelto — Annotate PDF tool UI (6 Dec 2026, PDF batch slice 3:
// canvas editors).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: PdfCanvasEditor (shared canvas editor) + applyEditorItemsToPdf
// in src/lib/tools/pdfCanvasEditor.ts — the SAME engine as pdf-editor.
// PrintxPDF's own annotate page is a copy of its edit-pdf page, so
// the two tools share the engine exactly; only the title and the
// annotation framing differ.
//
// The "notes" here are drawn text items, not PDF annotation objects —
// no sticky notes or comments are created. Items are drawn INTO the
// page on save, so every reader shows them and they cannot be
// switched off.
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import { PdfCanvasEditor } from './PdfCanvasEditor';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount, removePdfPages } from '../../lib/tools/pdfPageOps';
import {
  applyEditorItemsToPdf,
  countItems,
  emptyItems,
  shiftItemsAfterPageDelete,
  type ItemsByPage,
} from '../../lib/tools/pdfCanvasEditor';
import { downloadBlob, formatFileSize, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';
import { sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { localizePdfError } from '../../lib/tools/pdfErrorText';
import { PdfOutputNameField } from './pdfSingleFileShared';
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

export function PdfAnnotatorTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [items, setItems] = useState<ItemsByPage>(emptyItems());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('');

  const itemCount = countItems(items);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResultBlob(null);
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    if (selected.size > 50 * 1024 * 1024) {
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      clearResults();
      setItems(emptyItems());
      setFile(selected);
      setPageCount(pages);
      setOutputName(pdfOutputName(selected.name, 'annotated'));
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  async function makeSample(): Promise<void> {
    clearResults();
    setItems(emptyItems());
    try {
      const sample = await makeSamplePdf(3);
      setFile(sample);
      setPageCount(3);
      setOutputName(pdfOutputName(sample.name, 'annotated'));
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — ৩ পাতা। নোট, হাইলাইট বা দাগ বসিয়ে দেখুন।', en: 'Sample PDF created — 3 pages. Try adding a note, a highlight, or a mark.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  const handleFilesRef = useRef(handleFiles);
  handleFilesRef.current = handleFiles;
  const hasFileRef = useRef(false);
  hasFileRef.current = file !== null;
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const files = e.clipboardData?.files;
      if (!hasFileRef.current && files && files.length > 0) {
        e.preventDefault();
        void handleFilesRef.current(files);
      }
    }
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  function handleItemsChange(next: ItemsByPage): void {
    setItems(next);
    setDone(null);
    setResultBlob(null);
  }

  function removeFiles(): void {
    setFile(null);
    setPageCount(0);
    setItems(emptyItems());
    clearResults();
  }

  async function handleDeletePage(pageNumber: number): Promise<void> {
    if (!file) return;
    if (pageCount <= 1) {
      setError(t({ bn: 'শেষ পাতাটি মোছা যাবে না — অন্তত একটি পাতা থাকতে হবে।', en: 'The last page cannot be deleted — at least one page must remain.' }));
      return;
    }
    try {
      const blob = await removePdfPages(file, [pageNumber]);
      const nextFile = new File([blob], file.name, { type: 'application/pdf' });
      setFile(nextFile);
      setPageCount(pageCount - 1);
      setItems(shiftItemsAfterPageDelete(items, pageNumber));
      clearResults();
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }

  async function handleSave(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const result = await applyEditorItemsToPdf(file, items);
      setResultBlob(result.blob);
      setDone(
        t({
          bn: `আকার: ${formatFileSize(file.size)} → ${formatFileSize(result.blob.size)}। ${result.itemCount}টি নোট ও চিহ্ন পাতায় বসানো হয়েছে — ${result.pageCount} পাতার ফাইলটি নিচে বিনামূল্যে ডাউনলোড করুন।${result.replacedChars > 0 ? ` ${result.replacedChars}টি অক্ষর ? হয়ে গেছে — বাংলা বা অন্য ভাষার অক্ষর এই ফন্টে বসে না।` : ''}`,
          en: `Size: ${formatFileSize(file.size)} → ${formatFileSize(result.blob.size)}. ${result.itemCount} note(s) and mark(s) written into the pages — download the ${result.pageCount}-page file free below.${result.replacedChars > 0 ? ` ${result.replacedChars} character(s) became ? — this font cannot draw Bangla or other scripts.` : ''}`,
        }),
      );
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF-এ নোট ও চিহ্ন যোগ করুন" titleEn="Annotate PDF" descBn="PDF-এ নোট, লেখা, আকৃতি, ছবি ও হাতের দাগ যোগ করুন — পড়ার সময় যা মনে রাখতে চান, পাতার ওপরেই লিখে রাখুন।" descEn="Annotate a PDF with notes, text, shapes, pictures and freehand drawing — write what you want to remember right on the page as you read." />
      {!file ? (
        <PdfBatchDropZone
          inputId="pdf-annotate-file"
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
              mode="annotate"
              items={items}
              onItemsChange={handleItemsChange}
              onDeletePage={(page) => void handleDeletePage(page)}
            />
          </div>
          <PdfOutputNameField id="pdf-editor-out" value={outputName} onChange={setOutputName} />
          <div style={{ marginTop: 16 }}>
            <button
              type="button"
              style={{ minHeight: 48, padding: '0 18px', borderRadius: 10, border: 'none', background: 'var(--tool-accent, #d9a441)', color: 'var(--tool-primary, #0a3d2c)', fontSize: 16, fontWeight: 700, cursor: itemCount === 0 || busy ? 'not-allowed' : 'pointer', opacity: itemCount === 0 || busy ? 0.55 : 1, width: '100%' }}
              disabled={itemCount === 0 || busy}
              onClick={() => void handleSave()}
            >
              {busy
                ? t({ bn: 'সংরক্ষণ হচ্ছে…', en: 'Saving…' })
                : t({ bn: `সংরক্ষণ ও ডাউনলোড — ${itemCount}টি নোট ও চিহ্ন বসানো হবে`, en: `Save & download — ${itemCount} note(s) and mark(s) will be written` })}
            </button>
            <p style={noteStyle}>{t({ bn: 'নোট ও চিহ্নগুলো পাতার ভেতরে বসে যাবে — সব রিডারে দেখা যাবে, আর বন্ধ করা যাবে না।', en: 'The notes and marks are drawn into the page — they show in every reader and cannot be switched off.' })}</p>
          </div>
        </div>
      )}
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {done ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
        </div>
      ) : null}
      {done && resultBlob && file ? (
        <div style={{ marginTop: 12 }}>
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'annotated')), resultBlob)} />
        </div>
      ) : null}
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'PDF ফাইলটি ছাড়ুন — প্রথম পাতা এডিটরে আসবে, তীর চিহ্নে পাতা বদলান।', en: 'Drop your PDF — the first page opens in the editor; use the arrows to move between pages.' })}</li>
          <li>{t({ bn: 'টুলবার থেকে বাছুন: নোট লেখা, ছবি বসান, আয়তক্ষেত্র, হাইলাইট, হাতে আঁকা, বা মোছা। পাশের প্যানেলে নতুন জিনিসের আকার, রং ও মোটা ভাব ঠিক করুন।', en: 'Pick from the toolbar: write a note, place an image, rectangle, highlight, freehand ink, or erase. Set the size, colour and line width of new items in the side panel.' })}</li>
          <li>{t({ bn: 'পাতায় ক্লিক করে নোট বসান, টেনে জায়গা চিহ্নিত করুন। কোনো জিনিসে ক্লিক করলে তা বাছাই হয় — টেনে সরান, কোণের হাতলে ছোট-বড় করুন।', en: 'Click the page to place a note, drag to mark an area. Clicking an item selects it — drag to move, pull the corner handle to resize.' })}</li>
          <li>{t({ bn: 'ভুল হলে পূর্বাবস্থা চাপুন, আর পাতা মুছতে "এই পাতা মুছুন" ব্যবহার করুন।', en: 'If you make a mistake, press Undo, and use "Delete page" to remove a page.' })}</li>
          <li>{t({ bn: 'সংরক্ষণ ও ডাউনলোড চাপুন — নোট ও চিহ্ন পাতায় বসে যাবে।', en: 'Press Save & download — the notes and marks are drawn into the page.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'নোট, হাইলাইট ও দাগ পাতার ওপরে বসে — আগের লেখা আবার টাইপ করা বা সরানো হয় না। এখানে নোট মানে পাতায় আঁকা লেখা, আলাদা মন্তব্য (স্টিকি নোট) নয় — তাই সংরক্ষণের পর নোট সব রিডারে দেখা যায়, আর বন্ধ করা যায় না। নোটের লেখা একটি সাধারণ ফন্টে (Helvetica, ৬–৭২ পয়েন্ট) বসে — ফাইলের নিজের ফন্টের সঙ্গে মিলবে না। ভরাট বাক্স দিয়ে লেখা ঢাকলে পর্দায় ও ছাপায় তা লুকায়, কিন্তু আসল লেখা ফাইলে থেকেই যায় — গোপন কিছু ঢাকতে এই টুল নয়, রিডাক্ট টুল ব্যবহার করুন।', en: 'Notes, highlights and marks sit on top of the page — the original text is never retyped or moved. A note here means text drawn onto the page, not a separate comment (sticky note) — so after saving, notes show in every reader and cannot be switched off. Note text uses one standard typeface (Helvetica, 6–72 pt) — it will not match the document’s own fonts. A filled box over text hides it on screen and in print, but the original text stays in the file — for anything sensitive, use the redact tool, not this one.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'নোট কি আলাদা মন্তব্য হিসেবে থাকবে?', en: 'Will notes stay as separate comments?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — নোট পাতায় আঁকা লেখা হিসেবে বসে। সব রিডারে দেখা যায়, কিন্তু মন্তব্যের মতো আলাদা করে বন্ধ করা যায় না।', en: 'No — notes are drawn onto the page as text. They show in every reader, but cannot be switched off like comments.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আগের লেখা কি বদলানো বা সরানো যাবে?', en: 'Can the existing text be changed or moved?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — এই টুল শুধু নতুন জিনিস ওপরে বসায়। আগের লেখা যেমন আছে তেমনই থাকে।', en: 'No — this tool only adds new things on top. The existing text stays exactly as it is.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'বাংলায় নোট লেখা যাবে?', en: 'Can I write notes in Bangla?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — নোটের লেখা শুধু ইংরেজি অক্ষরে বসে; বাংলা বা অন্য ভাষার অক্ষর ? হয়ে যাবে।', en: 'No — note text is drawn in English letters only; Bangla or other scripts become ?.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'সংরক্ষণের পর কি আবার বদলানো যাবে?', en: 'Can it be changed again after saving?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — নোট ও চিহ্ন পাতার ভেতরে বসে যায়, আর আলাদা করা যায় না। আসল ফাইল অপরিবর্তিত থাকে, তাই প্রয়োজনে আবার শুরু করতে পারেন।', en: 'No — notes and marks are drawn into the page and cannot be separated again. Your original file stays unchanged, so you can start over from it.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ঘোরানো পাতায় কি ঠিক জায়গায় বসবে?', en: 'Will marks land in the right place on a rotated page?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — পাতা যেমন দেখা যায়, সেই হিসেবে জায়গা মাপা হয়; ঘোরানো পাতাতেও চিহ্ন ঠিক জায়গায় বসে।', en: 'Yes — positions are measured against the page as you see it, so marks land in the right place even on rotated pages.' })}</p>
        </details>
      </div>
    </section>
  );
}
