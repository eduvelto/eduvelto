// Eduvelto — Repair PDF tool UI (6 Dec 2026, PDF batch step 5).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: repairPdf() in src/lib/tools/pdfRepairer.ts — pdf-lib
// re-save first (rebuilds the index + footer), pdf.js render-to-
// picture recovery when pdf-lib cannot load the file at all.
import { useEffect, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { repairPdf } from '../../lib/tools/pdfRepairer';
import { downloadBlob, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';
import { sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { PdfOutputNameField } from './pdfSingleFileShared';
import { toBanglaDigits } from '../../lib/tools/banglaDigits';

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

export function PdfRepairerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [lostPages, setLostPages] = useState<number[]>([]);
  const [renderedNote, setRenderedNote] = useState(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('');
  const num = (n: number) => (lang === 'bn' ? toBanglaDigits(n) : String(n));

  function clearResults(): void {
    setError(null);
    setDone(null);
    setLostPages([]);
    setRenderedNote(false);
    setResultBlob(null);
    setProgress('');
  }

  async function handleFiles(files: FileList | null): Promise<void> {
    const selected = files?.[0];
    if (!selected) return;
    clearResults();
    setOutputName('');
    if (selected.size > 50 * 1024 * 1024) {
      setFile(null);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    if (!/\.pdf$/i.test(selected.name) && selected.type !== 'application/pdf') {
      setFile(null);
      setError(t({ bn: 'শুধু PDF ফাইল মেরামত করা যায়।', en: 'Only PDF files can be repaired.' }));
      return;
    }
    setFile(selected);
  }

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
    try {
      const sample = await makeSamplePdf(3);
      setFile(sample);
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার মেরামত চালান।', en: 'Sample PDF created — now run the repair.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  function removeFiles(): void {
    setFile(null);
    clearResults();
  }

  async function handleRepair(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const result = await repairPdf(file, {
        onProgress: (doneCount, total) =>
          setProgress(
            t({
              bn: `মেরামত হচ্ছে… ${num(doneCount)} / ${num(total)}`,
              en: `Repairing… ${doneCount} / ${total}`,
            }),
          ),
      });
      setProgress('');
      setResultBlob(result.blob);
      setLostPages(result.lostPages);
      setRenderedNote(result.method === 'rendered');
      if (result.method === 'resave') {
        setDone(
          t({
            bn: `মেরামত হয়েছে — ফাইলের ইনডেক্স ও ফুটার নতুন করে বানানো হয়েছে। ${result.pageCount} পাতা আগের মতোই আছে — লেখা, ছবি ও লিংক কিছুই বদলায়নি।`,
            en: `Repaired — the file's index and footer were rebuilt. All ${result.pageCount} pages are as they were — text, images and links unchanged.`,
          }),
        );
      } else {
        setDone(
          t({
            bn: `ফাইলটির ইনডেক্স পড়া যায়নি বলে পাতাগুলো ছবি হিসেবে উদ্ধার করা হয়েছে — ${result.pageCount} পাতা ফিরে পাওয়া গেছে।`,
            en: `The file's index could not be read, so the pages were recovered as pictures — ${result.pageCount} pages recovered.`,
          }),
        );
      }
    } catch (e) {
      setProgress('');
      setError(t({ bn: 'ফাইলটি মেরামত করা যায়নি — এটি খুব বেশি নষ্ট হতে পারে, PDF নাও হতে পারে, অথবা পাসওয়ার্ড দেওয়া থাকতে পারে (আগে আনলক করুন)। একবারে সর্বোচ্চ ৫০ পাতা মেরামত হয়।', en: 'Could not repair the file — it may be too damaged, not a PDF, or password-protected (unlock it first). Up to 50 pages are repaired at a time.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="PDF মেরামত করুন" titleEn="Repair PDF" descBn="নষ্ট বা খুলতে না পারা PDF ফাইল ঠিক করুন — ভাঙা ইনডেক্স, নষ্ট ফুটার বা হারানো শেষাংশ সারিয়ে পাতাগুলো ফিরিয়ে আনা হয়।" descEn="Fix a damaged PDF that will not open — a broken index, a bad footer or a lost ending is rebuilt and the pages are brought back." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleRepair()}
        runDisabled={!file}
        busy={busy}
        runLabelBn="মেরামত করুন"
        runLabelEn="Run repair"
        busyLabelBn="মেরামত হচ্ছে…"
        busyLabelEn="Repairing…"
        noteBn="মেরামত সর্বোচ্চ চেষ্টা — ফাইলে যা নেই, তা ফেরানো যায় না।"
        noteEn="Repair is best-effort — what is not in the file cannot be brought back."
        dropZone={
          <PdfBatchDropZone
            inputId="pdf-repair-file"
            labelBn="নষ্ট PDF ফাইল এখানে ছাড়ুন"
            labelEn="Drop your damaged PDF here"
            hintBn="অথবা ক্লিক করে ফাইল বাছুন — সর্বোচ্চ ৫০ MB।"
            hintEn="Or click to choose a file — at most 50 MB."
            onFiles={(files) => void handleFiles(files)}
            below={
              <>
                <ButtonRow>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                    {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
                  </button>
                </ButtonRow>
                {file ? (
                  <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name}।`, en: `File: ${file.name}.` })}</p>
                ) : null}
              </>
            }
          />
        }
        options={
          <div>
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>
              {t({ bn: 'কোনো সেটিংস নেই — ফাইলটি একটু একটু করে পড়ে যা যা পাওয়া যায়, তা দিয়ে নতুন ফাইল বানানো হয়।', en: 'There are no settings — the file is read piece by piece and a new file is built from whatever can be found.' })}
            </p>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: 'var(--muted)' }}>
              {t({ bn: 'পাসওয়ার্ড দেওয়া ফাইল আগে আনলক করুন — পাসওয়ার্ড ছাড়া ভেতরের লেখা পড়া যায় না।', en: 'Unlock a password-protected file first — without the password its contents cannot be read.' })}
            </p>
          </div>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {renderedNote ? (
              <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.7 }}>
                {t({ bn: 'উদ্ধার হওয়া পাতাগুলো ছবি — লেখা দেখা যাবে, কিন্তু সিলেক্ট বা খোঁজা যাবে না। ডাউনলোডের পর PDF Reader-এ খুলে প্রতিটি পাতা দেখে নিন।', en: 'The recovered pages are pictures — the words are visible but cannot be selected or searched. After downloading, open the file in the PDF Reader and check every page.' })}
              </p>
            ) : null}
            {lostPages.length > 0 ? (
              <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.7 }}>
                {t({ bn: `যে পাতাগুলো পড়া যায়নি: ${lostPages.map(num).join(', ')} — সেগুলোর তথ্য ফাইলে ছিল না।`, en: `Pages that could not be read: ${lostPages.join(', ')} — their content was not in the file.` })}
              </p>
            ) : null}
          </div>
        ) : null}
        {file ? <PdfOutputNameField id="pdf-repair-output" value={outputName} onChange={setOutputName} /> : null}
        {done && resultBlob && file ? (
          <div style={{ marginTop: 12 }}>
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'repaired')), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'নষ্ট PDF ফাইলটি ছাড়ুন বা বেছে নিন।', en: 'Drop your damaged PDF file or choose it.' })}</li>
          <li>{t({ bn: 'মেরামত চালান — কত পাতা ফিরে পাওয়া গেল, তা দেখে নিন।', en: 'Run the repair — check how many pages were recovered.' })}</li>
          <li>{t({ bn: 'মেরামত করা ফাইলটি ডাউনলোড করুন।', en: 'Download the repaired file.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'নষ্ট PDF ফাইল একটু একটু করে পড়ে নতুন করে বানানো হয় — ভুল বা হারানো ইনডেক্স, ভাঙা ফুটার আর হারানো শেষাংশ ঠিক করা যায়। ইনডেক্স একদমই পড়া না গেলে প্রতিটি পাতা ছবি হিসেবে উদ্ধার করা হয়, যাতে অন্তত লেখাটা দেখা যায়। আসল ফাইল অপরিবর্তিত থাকে।', en: 'A damaged PDF is read piece by piece and rebuilt — a wrong or missing index, a broken footer and a lost ending can all be fixed. When the index cannot be read at all, each page is recovered as a picture so at least the words stay visible. Your original file stays unchanged.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কী কী ঠিক করা যায়, আর কী যায় না?', en: 'What can be fixed, and what cannot?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ভুল বা হারানো ইনডেক্স, ভাঙা ফুটার আর হারানো শেষাংশ ঠিক করা যায়। কিন্তু ফাইলে যা নেই — কাটা পড়া পাতা, নষ্ট ছবি, হারানো পাতা — তা ফেরানো যায় না।', en: 'A wrong or missing index, a broken footer and a lost ending can be fixed. But what is not in the file — a cut-off page, a corrupt image, a lost page — cannot be brought back.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'মেরামত করা পাতা ছবি হলে কী হবে?', en: 'What if the repaired pages are pictures?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'লেখা দেখা যাবে, কিন্তু সিলেক্ট করা বা খোঁজা যাবে না। লেখা হিসেবে পেতে চাইলে মেরামত করা ফাইলটিতে OCR চালান।', en: 'The words stay visible but cannot be selected or searched. To get them as text, run OCR on the repaired file.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ফাইলটি একদমই খুলছে না — তবু কি চেষ্টা করব?', en: 'The file does not open at all — is it still worth trying?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — চেষ্টা করতে ক্ষতি নেই। একদমই পড়া না গেলে পরিষ্কার বার্তা আসবে, খালি ফাইল দেওয়া হবে না।', en: 'Yes — trying costs nothing. If nothing can be read at all, you will get a clear message, never an empty file.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'মেরামত করা ফাইলের আকার কি বাড়তে পারে?', en: 'Can the repaired file grow larger?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'হ্যাঁ — পাতা ছবি হিসেবে উদ্ধার হলে ফাইল কিছুটা বড় হতে পারে। ছোট করতে চাইলে পরে Compress PDF ব্যবহার করুন।', en: 'Yes — when pages are recovered as pictures the file can grow a little. Use Compress PDF afterwards if you want it smaller.' })}</p>
        </details>
      </div>
    </section>
  );
}
