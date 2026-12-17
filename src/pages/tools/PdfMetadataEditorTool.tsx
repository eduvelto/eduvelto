// Eduvelto — Edit PDF Metadata tool UI (5 Dec 2026, PDF batch slice 1).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: readPdfMetadata() + editPdfMetadata() in
// src/lib/tools/pdfMetadata.ts (pdf-lib, dynamic import). Writes the
// classic Info dict only — an XMP block, if present, is left as-is
// (some design programs may still show old values; the UI says so).
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, ButtonRow, inputStyle, labelStyle, cardStyle, noteStyle } from './toolUi';
import RewardedAdButton from '../../components/RewardedAdButton';
import { readPdfMetadata, editPdfMetadata } from '../../lib/tools/pdfMetadata';
import { getPdfPageCount } from '../../lib/tools/pdfPageOps';
import { downloadBlob, makeSamplePdf, pdfOutputName } from '../../lib/tools/pdfSample';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';
import { sanitizePdfFileName } from '../../lib/tools/pdfPageOps';
import { localizePdfError } from '../../lib/tools/pdfErrorText';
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

export function PdfMetadataEditorTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [hasXmp, setHasXmp] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [subject, setSubject] = useState('');
  const [keywords, setKeywords] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('');
  const [readOnly, setReadOnly] = useState<{ creator?: string; producer?: string; created?: string; modified?: string }>({});

  /** Editing any field makes a previous download stale. */
  function editField(setter: (v: string) => void) {
    return (v: string) => {
      setter(v);
      setDone(null);
      setResultBlob(null);
    };
  }
  function clearAll(): void {
    setFile(null); setPageCount(0); setHasXmp(false);
    setTitle(''); setAuthor(''); setSubject(''); setKeywords('');
    setDone(null); setResultBlob(null); setError(null); setOutputName(''); setReadOnly({});
  }

  async function handleFile(selected: File | null): Promise<void> {
    if (!selected) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
    if (selected.size > 50 * 1024 * 1024) {
      setFile(null);
      setPageCount(0);
      setError(t({ bn: 'ফাইলটি ৫০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 50 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(selected);
      const meta = await readPdfMetadata(selected);
      setFile(selected);
      setPageCount(pages);
      setHasXmp(meta.hasXmp);
      setTitle(meta.metadata.title ?? '');
      setAuthor(meta.metadata.author ?? '');
      setSubject(meta.metadata.subject ?? '');
      setKeywords(meta.metadata.keywords ?? '');
      setOutputName(pdfOutputName(selected.name, 'meta'));
      setReadOnly({
        creator: meta.metadata.creator,
        producer: meta.metadata.producer,
        created: meta.metadata.creationDate?.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB'),
        modified: meta.metadata.modificationDate?.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB'),
      });
    } catch {
      setError(t({ bn: 'ফাইলটি পড়া যায়নি — এটি সঠিক PDF কি না দেখুন। পাসওয়ার্ড দেওয়া ফাইল হলে আগে আনলক করুন।', en: 'Could not read the file — check it is a valid PDF. If it is password-protected, unlock it first.' }));
    }
  }

  async function makeSample(): Promise<void> {
    setError(null);
    setDone(null);
    setResultBlob(null);
    try {
      const sample = await makeSamplePdf(2);
      setFile(sample);
      setPageCount(2);
      setHasXmp(false);
      setTitle('');
      setAuthor('');
      setSubject('');
      setKeywords('');
      setOutputName(pdfOutputName(sample.name, 'meta'));
      setReadOnly({});
      setDone(t({ bn: 'নমুনা PDF তৈরি হয়েছে — এবার তথ্য বসিয়ে দেখুন।', en: 'Sample PDF created — now fill in the details.' }));
    } catch {
      setError(t({ bn: 'নমুনা PDF বানানো যায়নি।', en: 'Could not create the sample PDF.' }));
    }
  }

  async function handleSave(): Promise<void> {
    if (!file) return;
    setError(null);
    setDone(null);
    setResultBlob(null);
    setBusy(true);
    try {
      const blob = await editPdfMetadata(file, { title, author, subject, keywords });
      setResultBlob(blob);
      setDone(t({ bn: 'তথ্য বদলে গেছে — "শেষ বদল"-এর তারিখ আজকের তারিখ বসানো হয়েছে। নিচে বিনামূল্যে ডাউনলোড করুন।', en: 'Details updated — the "last changed" date is set to today. Download it free below.' }));
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle}>
      <ToolHero titleBn="PDF তথ্য বদলান" titleEn="Edit PDF Metadata" descBn="PDF-এর ভেতরে লুকানো তথ্য বদলান: শিরোনাম, লেখক, বিষয়, কীওয়ার্ড। ফাঁকা রাখলে সেই ঘরটি মুছে যাবে।" descEn="Change the hidden details saved inside a PDF: title, author, subject, keywords. Leave a field empty to clear it." />
      <PdfFilePicker
        id="pdf-me-file"
        labelBn="PDF ফাইল (সর্বোচ্চ ৫০ MB)"
        labelEn="PDF file (at most 50 MB)"
        file={file}
        pageCount={pageCount || null}
        maxMb={50}
        onFile={(f) => void handleFile(f)}
        onClear={clearAll}
      />
      <ButtonRow>
        <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
          {t({ bn: 'নমুনা PDF দিয়ে চেষ্টা করুন', en: 'Try with a sample PDF' })}
        </button>
      </ButtonRow>
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {file && pageCount > 0 ? (
        <>
          <p style={noteStyle}>{t({ bn: `ফাইল: ${file.name} — ${toBanglaDigits(pageCount)} পাতা।`, en: `File: ${file.name} — ${pageCount} page(s).` })}</p>
          <div>
            <label style={labelStyle} htmlFor="pdf-me-title">{t({ bn: 'শিরোনাম', en: 'Title' })}</label>
            <input id="pdf-me-title" style={inputStyle} type="text" value={title} onChange={(e) => editField(setTitle)(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="pdf-me-author">{t({ bn: 'লেখক', en: 'Author' })}</label>
            <input id="pdf-me-author" style={inputStyle} type="text" value={author} onChange={(e) => editField(setAuthor)(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="pdf-me-subject">{t({ bn: 'বিষয়', en: 'Subject' })}</label>
            <input id="pdf-me-subject" style={inputStyle} type="text" value={subject} onChange={(e) => editField(setSubject)(e.target.value)} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="pdf-me-keywords">{t({ bn: 'কীওয়ার্ড (কমা বা ফাঁক দিয়ে আলাদা করুন — প্রতিটি একটি শব্দ)', en: 'Keywords (separated by commas or spaces — one word each)' })}</label>
            <input id="pdf-me-keywords" style={inputStyle} type="text" value={keywords} onChange={(e) => editField(setKeywords)(e.target.value)} placeholder="report, 2026" />
          </div>
          {readOnly.creator || readOnly.producer || readOnly.created || readOnly.modified ? (
            <p style={noteStyle}>{t({
              bn: `শুধু পড়ার তথ্য — তৈরি করেছে: ${readOnly.creator ?? '—'}; প্রোগ্রাম: ${readOnly.producer ?? '—'}; তৈরি: ${readOnly.created ?? '—'}; শেষ বদল: ${readOnly.modified ?? '—'}।`,
              en: `Read-only details — creator: ${readOnly.creator ?? '—'}; producer: ${readOnly.producer ?? '—'}; created: ${readOnly.created ?? '—'}; last changed: ${readOnly.modified ?? '—'}.`,
            })}</p>
          ) : null}
          <PdfOutputNameField id="pdf-me-output" value={outputName} onChange={setOutputName} />
          {hasXmp ? (
            <p style={noteStyle}>{t({ bn: 'এই ফাইলে আরও একটি XMP তথ্য-ব্লক আছে — সেটি যেমন আছে তেমনই থাকবে; কিছু ডিজাইন প্রোগ্রাম সেখান থেকেই পুরোনো তথ্য দেখাতে পারে।', en: 'This file also carries a second XMP data block — it is left as-is; some design programs may still show the old values from there.' })}</p>
          ) : null}
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 16 }}><strong>{t({ bn: 'শুধু এই চারটি ঘর বদলানো যায় — বানিয়েছে কে, কবে বানানো হয়েছে — সেগুলো এখানে বদলায় না।', en: 'Only these four fields change here — who made it and when are not edited here.' })}</strong></p>
          </div>
          <ButtonRow>
            <button type="button" style={{ minHeight: 44, padding: '0 22px', borderRadius: 8, border: 'none', background: 'var(--teal)', color: '#fff', fontWeight: 700, cursor: 'pointer' }} onClick={() => void handleSave()} disabled={busy}>
              {busy ? t({ bn: 'বদলানো হচ্ছে…', en: 'Updating…' }) : t({ bn: 'তথ্য বদলে ডাউনলোড করুন', en: 'Save the details' })}
            </button>
          </ButtonRow>
          {done ? <p style={noteStyle} role="status">{done}</p> : null}
          {done && resultBlob ? (
            <div style={{ marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, pdfOutputName(file.name, 'meta')), resultBlob)} />
            </div>
          ) : null}
        </>
      ) : null}
      <p style={noteStyle}>{t({ bn: 'পাতার লেখা বা ছবিতে কিছু বদলায় না — শুধু ফাইলের ভেতরের তথ্যই বদলায়। আসল ফাইল অপরিবর্তিত থাকে।', en: 'Nothing on the pages changes — only the details stored inside the file. Your original file stays unchanged.' })}</p>
    </section>
  );
}
