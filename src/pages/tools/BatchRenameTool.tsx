// Eduvelto — Batch Rename tool UI (6 Dec 2026, Files batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: renameFiles() in src/lib/tools/batchRename.ts (tokens
// {name} {n} {n:3} {date} {ext}, find/replace plain or regex, case
// changes, order by added/name/date, " (2)" dedupe, illegal
// characters to underscores). Preview every new name first, then
// download the renamed files as one ZIP. The renamed copies are
// packed in your browser — the originals are not touched or
// uploaded. Browsers cannot change files on your disk.
import { useMemo, useRef, useState, type CSSProperties } from 'react';
import JSZip from 'jszip';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import { MultiFileDropZone } from './MultiFileDropZone';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  DEFAULT_RENAME_OPTIONS, renameFiles,
  type CaseChange, type RenameOrder,
} from '../../lib/tools/batchRename';
import { downloadBlob, formatFileSize } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const optionLabelStyle: CSSProperties = {
  display: 'block',
  margin: '12px 0 4px',
  fontSize: 14,
  fontWeight: 600,
  color: '#0a3d2c',
};

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  fontSize: 15,
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const tableStyle: CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: 14,
  marginTop: 10,
};

const cellStyle: CSSProperties = {
  padding: '8px 6px',
  borderBottom: '1px solid var(--line)',
  textAlign: 'left',
  verticalAlign: 'top',
  wordBreak: 'break-all',
};

const smallButtonStyle: CSSProperties = {
  minHeight: 36,
  padding: '0 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: '#ffffff',
  color: 'var(--heading)',
  cursor: 'pointer',
  fontWeight: 600,
  fontSize: 14,
};

const ORDER_LABELS: Record<RenameOrder, { bn: string; en: string }> = {
  added: { bn: 'যোগ করার ক্রমে', en: 'Order added' },
  name: { bn: 'পুরনো নামের ক্রমে', en: 'Old names' },
  date: { bn: 'ফাইলের তারিখের ক্রমে', en: 'File dates' },
};

const CASE_LABELS: Record<CaseChange, { bn: string; en: string }> = {
  none: { bn: 'বদল নয়', en: 'No change' },
  lower: { bn: 'ছোট হাতের অক্ষর', en: 'lowercase' },
  upper: { bn: 'বড় হাতের অক্ষর', en: 'UPPERCASE' },
  title: { bn: 'প্রতিটি শব্দের প্রথম অক্ষর বড়', en: 'Title Case' },
  capitalize: { bn: 'শুধু প্রথম অক্ষর বড়', en: 'Capitalize' },
};

export function BatchRenameTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [pattern, setPattern] = useState(DEFAULT_RENAME_OPTIONS.pattern);
  const [order, setOrder] = useState<RenameOrder>('added');
  const [find, setFind] = useState('');
  const [replace, setReplace] = useState('');
  const [useRegex, setUseRegex] = useState(false);
  const [caseChange, setCaseChange] = useState<CaseChange>('none');
  const [startNumber, setStartNumber] = useState('1');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [zipReady, setZipReady] = useState(false);
  const zipBlobRef = useRef<Blob | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setZipReady(false);
    zipBlobRef.current = null;
  }

  function addFiles(list: FileList | null): void {
    const picked = list ? Array.from(list) : [];
    if (picked.length === 0) return;
    clearResults();
    setFiles((prev) => [...prev, ...picked]);
  }

  function removeFile(index: number): void {
    clearResults();
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  function makeSamples(): void {
    clearResults();
    setFiles([
      new File(['photo one'], 'IMG_4821.JPG', { type: 'image/jpeg', lastModified: Date.UTC(2025, 4, 10) }),
      new File(['photo two'], 'IMG_4822.JPG', { type: 'image/jpeg', lastModified: Date.UTC(2025, 4, 11) }),
      new File(['photo three'], 'IMG_4823.JPG', { type: 'image/jpeg', lastModified: Date.UTC(2025, 4, 12) }),
    ]);
    setPattern('paris-{n:3}');
  }

  const preview = useMemo(() => {
    if (files.length === 0) return null;
    try {
      const start = Number(startNumber);
      const renamed = renameFiles(
        files.map((f) => ({ name: f.name, lastModified: f.lastModified })),
        {
          pattern,
          order,
          find,
          replace,
          useRegex,
          caseChange,
          startNumber: Number.isInteger(start) ? start : 1,
        },
      );
      return { renamed, error: null as string | null };
    } catch (e) {
      return { renamed: [] as { oldName: string; newName: string }[], error: e instanceof Error ? e.message : 'Invalid settings' };
    }
  }, [files, pattern, order, find, replace, useRegex, caseChange, startNumber]);

  async function handleRename(): Promise<void> {
    clearResults();
    if (!preview || preview.error || preview.renamed.length === 0) {
      setError(
        preview?.error ??
          t({ bn: 'আগে ফাইল যোগ করুন আর একটি প্যাটার্ন লিখুন।', en: 'Add files and write a pattern first.' }),
      );
      return;
    }
    setBusy(true);
    try {
      const zip = new JSZip();
      for (let i = 0; i < files.length; i += 1) {
        zip.file(preview.renamed[i].newName, files[i]);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      zipBlobRef.current = blob;
      setZipReady(true);
      setDone(
        t({
          bn: `${files.length}টি ফাইল নতুন নামে সাজানো হয়েছে — ZIP হিসেবে ডাউনলোড করুন। আসল ফাইলগুলো ছোঁয়া হয়নি।`,
          en: `${files.length} file(s) renamed — download them as a ZIP. The originals were not touched.`,
        }),
      );
    } catch {
      setError(t({ bn: 'ZIP তৈরি করা যায়নি — আবার চেষ্টা করুন।', en: 'The ZIP could not be made — try again.' }));
    } finally {
      setBusy(false);
    }
  }

  function downloadZip(): void {
    if (zipBlobRef.current) downloadBlob('renamed-files.zip', zipBlobRef.current);
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="অনেক ফাইল একসাথে নতুন নাম দিন" titleEn="Batch Rename" descBn="অনেকগুলো ফাইল একসাথে নতুন নাম দিন — প্যাটার্ন, নম্বর, তারিখ, খুঁজে বদল আর অক্ষরের ধরন বদলে। আগে প্রিভিউ দেখুন, তারপর ZIP হিসেবে নিন।" descEn="Rename many files at once with a pattern, numbering, dates, find and replace and case changes. Preview the new names, then download them as a ZIP." />
      <PdfBatchLayout
        hasFile={files.length > 0}
        onRemoveFiles={() => { setFiles([]); clearResults(); }}
        onRun={() => void handleRename()}
        runDisabled={files.length === 0}
        busy={busy}
        runLabelBn="ফাইলগুলো নতুন নামে সাজান"
        runLabelEn="Rename the files"
        busyLabelBn="সাজানো হচ্ছে…"
        busyLabelEn="Renaming…"
        noteBn="নতুন নামের কপিগুলো ব্রাউজারেই ZIP-এ ভরা হয় — আসল ফাইল ছোঁয়া হয় না, আপলোডও হয় না।"
        noteEn="The renamed copies are packed in your browser. The originals are not touched or uploaded."
        dropZone={
          <MultiFileDropZone
            inputId="batch-rename-files"
            labelBn="ফাইলগুলো এখানে ছাড়ুন"
            labelEn="Drop the files here"
            hintBn="একসাথে যতগুলো খুশি যোগ করুন — নম্বর কোন ক্রমে বসবে, তা ডানদিকে ঠিক করুন।"
            hintEn="Add as many as you like at once — choose the numbering order on the right."
            onFiles={(list) => addFiles(list)}
            below={
              <>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={makeSamples}>
                    {t({ bn: 'নমুনা ফাইল দিয়ে চেষ্টা করুন', en: 'Try with sample files' })}
                  </button>
                </div>
                {files.length > 0 ? (
                  <ol style={{ margin: '12px 0 0', paddingLeft: 22, fontSize: 15, lineHeight: 1.9 }}>
                    {files.map((file, i) => (
                      <li key={`${file.name}-${i}`} style={{ marginBottom: 6 }}>
                        <span style={{ wordBreak: 'break-all' }}>{file.name} — {formatFileSize(file.size)}</span>
                        <button type="button" style={{ ...smallButtonStyle, marginLeft: 8 }} onClick={() => removeFile(i)} aria-label={t({ bn: 'সরান', en: 'Remove' })}>×</button>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </>
            }
          />
        }
        options={
          <>
            <label style={optionLabelStyle} htmlFor="rename-pattern">
              {t({ bn: 'নামের প্যাটার্ন', en: 'Rename pattern' })}
            </label>
            <input
              id="rename-pattern"
              style={{ ...inputStyle, fontFamily: 'monospace' }}
              type="text"
              value={pattern}
              placeholder="trip-{n:3}"
              onChange={(e) => { setPattern(e.target.value); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: '{name} পুরনো নাম (এক্সটেনশন ছাড়া), {n} কাউন্টার, {n:3} তিন অঙ্কে সাজানো কাউন্টার (001), {date} ফাইলের তারিখ (YYYY-MM-DD), {ext} পুরনো এক্সটেনশন। এক্সটেনশন শেষে নিজে থেকেই বসে যায়।',
                en: '{name} is the old name without its extension, {n} a counter, {n:3} the counter padded to three digits (001), {date} the file date as YYYY-MM-DD and {ext} the old extension. The extension is kept at the end automatically.',
              })}
            </p>
            <label style={optionLabelStyle} htmlFor="rename-order">
              {t({ bn: 'নম্বরের ক্রম', en: 'Numbering order' })}
            </label>
            <select
              id="rename-order"
              style={inputStyle}
              value={order}
              onChange={(e) => { setOrder(e.target.value as RenameOrder); clearResults(); }}
            >
              {(Object.keys(ORDER_LABELS) as RenameOrder[]).map((key) => (
                <option key={key} value={key}>{t(ORDER_LABELS[key])}</option>
              ))}
            </select>
            <label style={optionLabelStyle} htmlFor="rename-start">
              {t({ bn: 'প্রথম নম্বর', en: 'First number' })}
            </label>
            <input
              id="rename-start"
              style={inputStyle}
              type="number"
              min={0}
              value={startNumber}
              onChange={(e) => { setStartNumber(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="rename-find">
              {t({ bn: 'খুঁজুন (ঐচ্ছিক)', en: 'Find (optional)' })}
            </label>
            <input
              id="rename-find"
              style={inputStyle}
              type="text"
              value={find}
              placeholder="IMG_"
              onChange={(e) => { setFind(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="rename-replace">
              {t({ bn: 'বদলে লিখুন', en: 'Replace with' })}
            </label>
            <input
              id="rename-replace"
              style={inputStyle}
              type="text"
              value={replace}
              placeholder="photo-"
              onChange={(e) => { setReplace(e.target.value); clearResults(); }}
            />
            <label style={{ ...optionLabelStyle, marginTop: 14 }}>
              <input
                type="checkbox"
                checked={useRegex}
                onChange={(e) => { setUseRegex(e.target.checked); clearResults(); }}
                style={{ marginRight: 8 }}
              />
              {t({ bn: 'খোঁজাটি রেগুলার এক্সপ্রেশন হিসেবে নিন', en: 'Treat the find text as a regular expression' })}
            </label>
            <label style={optionLabelStyle} htmlFor="rename-case">
              {t({ bn: 'অক্ষরের ধরন বদলান', en: 'Change case' })}
            </label>
            <select
              id="rename-case"
              style={inputStyle}
              value={caseChange}
              onChange={(e) => { setCaseChange(e.target.value as CaseChange); clearResults(); }}
            >
              {(Object.keys(CASE_LABELS) as CaseChange[]).map((key) => (
                <option key={key} value={key}>{t(CASE_LABELS[key])}</option>
              ))}
            </select>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {preview?.error ? <p style={errorStyle} role="alert">{preview.error}</p> : null}
        {preview && preview.renamed.length > 0 ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 15, lineHeight: 1.7 }}>
              {t({ bn: 'প্রিভিউ — পুরনো নাম থেকে নতুন নাম:', en: 'Preview — old names to new names:' })}
            </p>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={cellStyle}>{t({ bn: 'পুরনো নাম', en: 'Old name' })}</th>
                  <th style={cellStyle}>{t({ bn: 'নতুন নাম', en: 'New name' })}</th>
                </tr>
              </thead>
              <tbody>
                {preview.renamed.map((row) => (
                  <tr key={row.oldName}>
                    <td style={cellStyle}>{row.oldName}</td>
                    <td style={cellStyle}>{row.newName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {done ? <p style={{ margin: '12px 0 0', fontSize: 15, lineHeight: 1.7 }}>{done}</p> : null}
            {zipReady ? (
              <div style={{ marginTop: 14 }}>
                <RewardedAdButton lang={lang} onFreeDownload={downloadZip} />
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'ফাইলগুলো ড্রপ জোনে ছাড়ুন — নম্বর যোগ করার ক্রম, পুরনো নাম, নাকি ফাইলের তারিখের ক্রমে বসবে, তা বেছে নিন।', en: 'Drop the files into Batch Rename Files. Choose whether numbering follows the order added, the old names or the file dates.' })}</li>
          <li>{t({ bn: 'প্যাটার্ন লিখুন — যেমন trip-{n:3} বা {date} {name}। খুঁজে বদল বা অক্ষরের ধরন বদলাতে চাইলে যোগ করুন।', en: 'Write the pattern. For example trip-{n:3} or {date} {name}. Add find and replace or a case change if you need them.' })}</li>
          <li>{t({ bn: 'প্রিভিউ দেখে নিন — পুরনো আর নতুন নাম পাশাপাশি থাকে — তারপর “ফাইলগুলো নতুন নামে সাজান” চাপুন, ZIP ডাউনলোড করুন।', en: 'Preview, then rename. Pick Only preview to check the old and new names, then switch to the ZIP and press Rename the files.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'প্যাটার্নে টোকেন বসানো যায়: {name} পুরনো নাম (এক্সটেনশন ছাড়া), {n} কাউন্টার, {n:3} তিন অঙ্কে সাজানো কাউন্টার (001), {date} ফাইলের তারিখ (YYYY-MM-DD), {ext} পুরনো এক্সটেনশন। খুঁজে বদল প্যাটার্ন বসানোর আগে পুরনো নামের ওপর চলে — সাধারণ লেখা হিসেবে, অথবা টিক দিলে রেগুলার এক্সপ্রেশন হিসেবে। দুটি ফাইলের নতুন নাম এক হয়ে গেলে দ্বিতীয়টিতে (2) যোগ হয় — কিছুই ওভাররাইট হয় না।', en: 'Batch Rename Files renames many files at once using a pattern with the old name, a counter, padded numbers and the file date, plus find and replace and case changes. Preview every new name first, then download the renamed files as one ZIP. If two files would end up with the same name, the second gets (2) added, so nothing is overwritten.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এটি কি আমার কম্পিউটারের ফাইলের নাম বদলে দেয়?', en: 'Does it rename the files on my computer?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। ব্রাউজার ডিস্কের ফাইল বদলাতে পারে না। নতুন নামের কপিগুলো একটি ZIP-এ পাবেন — যেখানে খুশি খুলে নিন।', en: 'No. Browsers cannot change files on your disk. You get a ZIP holding renamed copies, which you can extract wherever you like.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন অক্ষরগুলো বাদ যায়?', en: 'Which characters are removed?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'Windows আর macOS নামে যেগুলো মানে না — যেমন / \\ : * ? " < > | — সেগুলো আন্ডারস্কোর হয়ে যায়।', en: 'Characters Windows and macOS do not allow in names, such as / \\ : * ? " < > |, become underscores.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '{date} কোথা থেকে আসে?', en: 'Where does {date} come from?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ব্রাউজার যেমন জানায়, ফাইলের শেষ পরিবর্তনের তারিখ থেকে — ছবির EXIF ডেটা থেকে নয়।', en: 'From the file\u2019s last modified date as your browser reports it, not from photo EXIF data.' })}</p>
        </details>
      </div>
    </section>
  );
}
