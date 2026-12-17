// Eduvelto — Flatten PDF tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: peekPdfForm() + flattenPdfForm() in
// src/lib/tools/pdfFlattener.ts (pdf-lib, dynamic import). Bakes
// filled-in form answers into the pages so they cannot be changed
// and every viewer shows them the same way. Fields only — sticky
// notes / highlights are left as they are. One-way: keep the
// fillable original.
// Depth9 (17 Dec 2026): shared drag/drop/paste/clear picker, editable
// output name, before/after sizes, bn/en errors, stale-result clear.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, cardStyle, noteStyle } from './toolUi';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';
import RewardedAdButton from '../../components/RewardedAdButton';
import { flattenPdfForm, peekPdfForm } from '../../lib/tools/pdfFlattener';
import { sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { localizePdfError, looksLikePdf } from '../../lib/tools/pdfErrorText';
import { downloadBlob, formatFileSize, pdfOutputName } from '../../lib/tools/pdfSample';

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

const warnStyle: CSSProperties = {
  marginTop: 14,
  padding: '12px 14px',
  borderRadius: 10,
  border: '1px solid var(--amber)',
  background: 'var(--amber-soft)',
  fontSize: 14,
  lineHeight: 1.6,
};

export function PdfFlattenerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [fieldCount, setFieldCount] = useState(0);
  const [hadSignatureField, setHadSignatureField] = useState(false);
  const [outputName, setOutputName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);

  function clearResult(): void {
    setDone(null);
    setResultBlob(null);
  }

  function clearFile(): void {
    setFile(null);
    setPageCount(0);
    setFieldCount(0);
    setHadSignatureField(false);
    setOutputName('');
    setError(null);
    clearResult();
  }

  async function handleFile(selected: File): Promise<void> {
    setError(null);
    clearResult();
    setHadSignatureField(false);
    if (!looksLikePdf(selected) || selected.size === 0) {
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'শুধু PDF ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' }));
      return;
    }
    if (selected.size > 50 * 1024 * 1024) {
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const peek = await peekPdfForm(selected);
      setFile(selected);
      setPageCount(peek.pageCount);
      setFieldCount(peek.fieldCount);
      setHadSignatureField(peek.hadSignatureField);
      setOutputName(pdfOutputName(selected.name, 'flat'));
    } catch (e) {
      setFile(null);
      setPageCount(0);
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }

  async function makeSample(): Promise<void> {
    setError(null);
    clearResult();
    try {
      // A sample with a real fillable field, so flattening has
      // something to bake in.
      const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const page = doc.addPage([595, 842]);
      page.drawText('Sample form - flatten me', { x: 50, y: 750, size: 24, font, color: rgb(0, 0, 0) });
      const form = doc.getForm();
      const name = form.createTextField('fullName');
      name.addToPage(page, { x: 50, y: 650, width: 300, height: 24 });
      name.setText('Eduvelto User');
      form.updateFieldAppearances(font);
      const bytes = await doc.save();
      const sample = new File([bytes as BlobPart], 'eduvelto-sample-form.pdf', { type: 'application/pdf' });
      setFile(sample);
      setPageCount(1);
      setFieldCount(1);
      setHadSignatureField(false);
      setOutputName(pdfOutputName(sample.name, 'flat'));
      setDone(t({ bn: 'পূরণ করা নমুনা ফর্ম তৈরি হয়েছে — এবার ফ্ল্যাট করুন।', en: 'Sample filled form created — now flatten it.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  async function handleFlatten(): Promise<void> {
    if (!file) return;
    setError(null);
    clearResult();
    setBusy(true);
    try {
      const r = await flattenPdfForm(file);
      setResultBlob(r.blob);
      const sizes = t({
        bn: `আকার: ${formatFileSize(file.size)} থেকে ${formatFileSize(r.blob.size)}।`,
        en: `Size: ${formatFileSize(file.size)} to ${formatFileSize(r.blob.size)}.`,
      });
      setDone(
        r.flattenedCount > 0
          ? t({ bn: `${r.flattenedCount}টি ঘর ফ্ল্যাট করা হয়েছে — উত্তরগুলো এখন পাতারই অংশ, আর বদলানো যাবে না। ${sizes} নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `${r.flattenedCount} field(s) flattened — the answers are now part of the page and cannot be changed. ${sizes} Download free below.` })
          : t({ bn: `এই ফাইলে পূরণ করার মতো কোনো ঘর নেই — ফাইলটি আবার সংরক্ষণ করা হয়েছে। ${sizes} নিচে বিনামূল্যে ডাউনলোড করুন।`, en: `This file has no fillable fields — it was simply saved again. ${sizes} Download free below.` }),
      );
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="PDF ফ্ল্যাট করুন" titleEn="Flatten PDF" descBn="পূরণ করা ফর্মের উত্তরগুলো পাতায় বসিয়ে দিন — যাতে আর বদলানো না যায় এবং সব রিডারে একই রকম দেখায়।" descEn="Bake filled-in form answers into the page so they cannot be changed, and every viewer shows them the same way." />
      <PdfFilePicker
        id="pdf-fl-file"
        labelBn="PDF ফাইল — পূরণ করা ফর্ম (সর্বোচ্চ ৫০ MB)"
        labelEn="PDF file — a filled form (at most 50 MB)"
        file={file}
        pageCount={pageCount || null}
        maxMb={50}
        onFile={(f) => void handleFile(f)}
        onClear={clearFile}
      />
      <ButtonRow>
        <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
          {t({ bn: 'নমুনা ফর্ম দিয়ে চেষ্টা করুন', en: 'Try with a sample form' })}
        </button>
      </ButtonRow>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {file && pageCount > 0 ? (
        <>
          <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${pageCount} পাতা, ${fieldCount}টি পূরণ করার ঘর।`, en: `File: ${file.name} — ${pageCount} page(s), ${fieldCount} fillable field(s).` })}</p>
          {hadSignatureField ? (
            <p style={warnStyle} role="alert">{t({ bn: 'সতর্কতা: এই ফাইলে একটি ডিজিটাল স্বাক্ষরের ঘর আছে — ফ্ল্যাট করলে সেই স্বাক্ষরটি আর বৈধ থাকবে না, কারণ ফাইলটি বদলে যাবে।', en: 'Warning: this file has a digital signature field — flattening will make that signature invalid, because the file changes.' })}</p>
          ) : null}
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'শুধু পূরণ করার ঘরগুলোই ফ্ল্যাট হবে — নোট বা হাইলাইট যেমন আছে তেমনই থাকবে।', en: 'Only the fillable fields are flattened — notes and highlights stay as they are.' })}</strong></p>
          </div>
          <PdfOutputNameField id="pdf-fl-name" value={outputName} onChange={setOutputName} />
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleFlatten()} disabled={busy}>
              {busy ? t({ bn: 'ফ্ল্যাট করা হচ্ছে…', en: 'Flattening…' }) : t({ bn: 'ফ্ল্যাট করুন', en: 'Run Flatten' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {resultBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'flat')), resultBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'এটি একমুখী — ফ্ল্যাট করার পর ঘরগুলো আর সম্পাদনা করা যায় না, তাই পূরণ করার মতো আসল ফাইলটি রেখে দিন।', en: 'This is one-way — after flattening the fields can no longer be edited, so keep the fillable original.' })}</p>
    </section>
  );
}
