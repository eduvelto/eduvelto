// Eduvelto — Extract ZIP tool UI (6 Dec 2026, Files batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: inspectZip() + extractZipEntry() + extractAllToZip() in
// src/lib/tools/zipExtract.ts (JSZip). Drop a .zip, see every file
// inside with its size, and download one file or all of them
// together. Locked files are listed but cannot be unpacked, ZIP64
// and split archives are refused, and only store/deflate entries
// are supported — as on the PrintxPDF Extract ZIP page. 100%
// in-browser; the archive is never uploaded.
import { useState, type CSSProperties } from 'react';
import JSZip from 'jszip';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  extractAllToZip, extractZipEntry, inspectZip, safeZipEntryName, zipStem,
  type ZipArchiveInfo, type ZipEntryInfo,
} from '../../lib/tools/zipExtract';
import { downloadBlob, formatFileSize } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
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
  verticalAlign: 'middle',
  wordBreak: 'break-all',
};

const badgeStyle: CSSProperties = {
  display: 'inline-block',
  padding: '2px 8px',
  borderRadius: 20,
  fontSize: 12,
  fontWeight: 700,
  background: '#fdf3d7',
  color: '#8a6d1b',
  whiteSpace: 'nowrap',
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
  whiteSpace: 'nowrap',
};

export function ExtractZipTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [info, setInfo] = useState<ZipArchiveInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<string | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setInfo(null);
  }

  async function addFile(list: FileList | null): Promise<void> {
    const picked = list?.[0];
    if (!picked) return;
    clearResults();
    setFile(picked);
    if (!/\.zip$/i.test(picked.name) && picked.type !== 'application/zip') {
      setError(t({ bn: 'এটি ZIP ফাইল মনে হচ্ছে না — .zip দিয়ে শেষ হওয়া ফাইল বেছে নিন।', en: 'That does not look like a ZIP file — choose a file ending in .zip.' }));
      return;
    }
    setBusy(true);
    try {
      const bytes = new Uint8Array(await picked.arrayBuffer());
      const parsed = inspectZip(bytes);
      if (parsed.notAZip) {
        setError(t({ bn: 'এই ফাইলটি ZIP নয় — ফাইলটি ঠিক আছে কি না দেখুন।', en: 'This file is not a ZIP archive — check the file is intact.' }));
        return;
      }
      if (parsed.isZip64) {
        setError(t({ bn: 'এটি ZIP64 ফরম্যাটের আর্কাইভ (৪ GB-এর বেশি বা অনেক বেশি ফাইল) — ব্রাউজারে খোলা যায় না।', en: 'This is a ZIP64 archive (over 4 GB or very many files) — it cannot be opened in a browser.' }));
        return;
      }
      setInfo(parsed);
      const files = parsed.entries.filter((e) => !e.isDirectory).length;
      const locked = parsed.entries.filter((e) => e.encrypted).length;
      setDone(
        t({
          bn: `${files}টি ফাইল পাওয়া গেছে${locked > 0 ? ` — এর মধ্যে ${locked}টি পাসওয়ার্ড দিয়ে তালাবদ্ধ, সেগুলো শুধু দেখা যাবে` : ''}।`,
          en: `${files} file(s) found${locked > 0 ? ` — ${locked} of them are password-locked and can only be listed` : ''}.`,
        }),
      );
    } catch {
      setError(t({ bn: 'ZIP ফাইলটি পড়া যায়নি — ফাইলটি ক্ষতিগ্রস্ত হতে পারে।', en: 'The ZIP file could not be read — it may be damaged.' }));
    } finally {
      setBusy(false);
    }
  }

  async function makeSample(): Promise<void> {
    clearResults();
    const zip = new JSZip();
    zip.file('photos/paris-001.txt', 'A photo from the trip.\n');
    zip.file('photos/paris-002.txt', 'Another photo from the trip.\n');
    zip.file('notes.txt', 'Packing list: passport, camera, charger.\n');
    const blob = await zip.generateAsync({ type: 'blob' });
    await addFile([new File([blob], 'eduvelto-sample.zip', { type: 'application/zip' })] as unknown as FileList);
  }

  async function downloadOne(entry: ZipEntryInfo): Promise<void> {
    if (!file) return;
    setDownloading(entry.name);
    setError(null);
    try {
      const data = await file.arrayBuffer();
      const blob = await extractZipEntry(data, entry.name);
      downloadBlob(safeZipEntryName(entry.name), blob);
    } catch {
      setError(t({ bn: 'ফাইলটি বের করা যায়নি — এটি ক্ষতিগ্রস্ত বা তালাবদ্ধ হতে পারে।', en: 'That file could not be extracted — it may be damaged or locked.' }));
    } finally {
      setDownloading(null);
    }
  }

  async function downloadAll(): Promise<void> {
    if (!file || !info) return;
    setBusy(true);
    setError(null);
    try {
      const extractable = info.entries.filter((e) => e.extractable);
      if (extractable.length === 0) {
        setError(t({ bn: 'এই আর্কাইভে বের করার মতো কোনো ফাইল নেই।', en: 'There is nothing extractable in this archive.' }));
        return;
      }
      if (extractable.length === 1) {
        await downloadOne(extractable[0]);
        return;
      }
      const data = await file.arrayBuffer();
      const blob = await extractAllToZip(data, info.entries);
      downloadBlob(`${zipStem(file.name)}-extracted.zip`, blob);
    } catch {
      setError(t({ bn: 'সব ফাইল একসাথে বের করা যায়নি — একটি একটি করে চেষ্টা করুন।', en: 'The files could not be extracted together — try them one by one.' }));
    } finally {
      setBusy(false);
    }
  }

  const extractableCount = info?.entries.filter((e) => e.extractable).length ?? 0;

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ZIP ফাইল খুলুন" titleEn="Extract ZIP" descBn="ZIP ফাইলের ভেতরে কী আছে দেখুন — একটি ফাইল বা সবগুলো একসাথে ডাউনলোড করুন, ব্রাউজারেই।" descEn="See what is inside a ZIP file and download one file or all of them together, right in your browser." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={() => { setFile(null); clearResults(); }}
        onRun={() => void addFile(file ? [file] as unknown as FileList : null)}
        runDisabled={file === null}
        busy={busy}
        runLabelBn="ভেতরের ফাইল দেখুন"
        runLabelEn="List contents"
        busyLabelBn="পড়া হচ্ছে…"
        busyLabelEn="Reading…"
        noteBn="আর্কাইভ আপলোড হয় না — পড়া, খোলা আর যাচাই সব আপনার ডিভাইসেই হয়।"
        noteEn="The archive is never uploaded — reading, unpacking and checking all happen on your device."
        dropZone={
          <PdfBatchDropZone
            inputId="extract-zip-file"
            labelBn="ZIP ফাইল এখানে ছাড়ুন"
            labelEn="Drop your ZIP file here"
            hintBn="অথবা ক্লিক করে .zip ফাইল বাছুন। পাসওয়ার্ড দিয়ে তালাবদ্ধ ফাইল শুধু দেখা যাবে, খোলা যাবে না।"
            hintEn="Or click to choose a .zip file. Password-locked files are listed but cannot be unpacked."
            accept=".zip,application/zip"
            onFiles={(list) => void addFile(list)}
            below={
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                  {t({ bn: 'নমুনা ZIP দিয়ে চেষ্টা করুন', en: 'Try with a sample ZIP' })}
                </button>
              </div>
            }
          />
        }
        options={
          <>
            <p style={noteStyle}>
              {t({
                bn: 'প্রতিটি ফাইল বের করার সময় আর্কাইভে রাখা যাচাই নম্বরের সঙ্গে মিলিয়ে দেখা হয় — ক্ষতিগ্রস্ত ফাইল ধরা পড়ে। ফোল্ডারের বাইরে যাওয়ার চেষ্টা করা নাম নিরাপদ করে দেওয়া হয়।',
                en: 'Every file is checked against the number stored in the archive as it is unpacked, so a damaged file is caught. Names that try to point outside their folder are made safe.',
              })}
            </p>
            <p style={noteStyle}>
              {t({
                bn: 'সাধারণ ZIP আর্কাইভ (৪ GB-এর নিচে, ৬৫,৫৩৫টির কম ফাইল) সমর্থিত। ZIP64 ও কয়েক খণ্ডে ভাগ করা আর্কাইভ খোলা যায় না।',
                en: 'Standard ZIP archives (under 4 GB, fewer than 65,535 files) are supported. ZIP64 and split archives cannot be opened.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {info ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 4px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <table style={tableStyle}>
              <thead>
                <tr>
                  <th style={cellStyle}>{t({ bn: 'ফাইলের নাম', en: 'File name' })}</th>
                  <th style={cellStyle}>{t({ bn: 'আকার', en: 'Size' })}</th>
                  <th style={cellStyle}>{t({ bn: 'অবস্থা', en: 'Status' })}</th>
                  <th style={cellStyle}> </th>
                </tr>
              </thead>
              <tbody>
                {info.entries.map((entry) => (
                  <tr key={entry.name}>
                    <td style={cellStyle}>{entry.name}</td>
                    <td style={cellStyle}>{entry.isDirectory ? '—' : formatFileSize(entry.size)}</td>
                    <td style={cellStyle}>
                      {entry.isDirectory ? (
                        <span style={badgeStyle}>{t({ bn: 'ফোল্ডার', en: 'Folder' })}</span>
                      ) : entry.encrypted ? (
                        <span style={badgeStyle}>{t({ bn: 'তালাবদ্ধ', en: 'Locked' })}</span>
                      ) : entry.zip64 ? (
                        <span style={badgeStyle}>ZIP64</span>
                      ) : !entry.extractable ? (
                        <span style={badgeStyle}>{t({ bn: 'সমর্থিত নয়', en: 'Unsupported' })}</span>
                      ) : (
                        <span>{t({ bn: 'ঠিক আছে', en: 'Ready' })}</span>
                      )}
                    </td>
                    <td style={cellStyle}>
                      {entry.extractable ? (
                        <button type="button" style={smallButtonStyle} disabled={downloading === entry.name} onClick={() => void downloadOne(entry)}>
                          {downloading === entry.name
                            ? t({ bn: 'ডাউনলোড হচ্ছে…', en: 'Downloading…' })
                            : t({ bn: 'ডাউনলোড', en: 'Download' })}
                        </button>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {extractableCount > 0 ? (
              <div style={{ marginTop: 14 }}>
                <RewardedAdButton lang={lang} onFreeDownload={() => void downloadAll()} />
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'ZIP ফাইলটি ড্রপ জোনে ছাড়ুন বা ক্লিক করে বাছুন — ভেতরের তালিকা সঙ্গে সঙ্গে দেখা যাবে।', en: 'Drop the ZIP file onto the drop zone or click to browse — the contents list appears straight away.' })}</li>
          <li>{t({ bn: 'তালিকাটি দেখুন — ফোল্ডার, ফাইলের আকার, তালাবদ্ধ বা সমর্থিত নয় এমন ফাইল চিহ্নিত থাকে।', en: 'Review the contents — folders, file sizes, and locked or unsupported files are marked.' })}</li>
          <li>{t({ bn: 'যেকোনো ফাইলের পাশে ডাউনলোড চাপুন, অথবা সবগুলো একসাথে নিতে নিচের ডাউনলোড চাপুন।', en: 'Press Download next to any file, or use the download below to take everything at once.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'ZIP হলো অনেকগুলো ফাইল একসাথে গুঁজে রাখা একটি ফাইল — সাধারণত চেপে ছোট করা হয়। ডাউনলোড আর ইমেইলের সংযুক্তি এতদিন ধরে .zip হয়ে আসে বলেই প্রায় সব কম্পিউটার আর ফোনে এটি খোলা যায়। প্রতিটি ভেতরের ফাইলের নাম, তারিখ আর একটি ছোট যাচাই নম্বর আর্কাইভে থাকে, তাই খোলার সময় বোঝা যায় ফাইলটি ঠিকঠাক বেরিয়েছে কি না। এই টুল ব্রাউজারেই কাজ করে — কোনো সফটওয়্যার লাগে না, আর্কাইভ কোথাও আপলোড হয় না।', en: 'A ZIP is a single file that holds other files and folders, usually squeezed to take up less space. Downloads and email attachments so often arrive as .zip that every computer and phone has been able to open one for decades. Each file inside keeps its name, its date and a small check number, so the unpacker can tell whether the file came out exactly as it went in. This tool works in the browser — no software to install, and the archive is never uploaded.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পাসওয়ার্ড দেওয়া ZIP খোলা যায়?', en: 'Can I open a password-protected ZIP?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। তালাবদ্ধ ফাইলগুলো নামে দেখা যায়, কিন্তু খোলা যায় না — ব্রাউজারের পাসওয়ার্ড দেওয়া ডেটা খোলার কোনো উপায় নেই। পাসওয়ার্ড দিয়ে Windows বা macOS-এর নিজের আনজিপ টুলে খুলুন।', en: 'No. Locked files are listed by name but cannot be unpacked, because the browser has no way to unscramble password-protected data. Open the archive with the password in the unzip tool built into Windows or macOS instead.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ZIP কি সার্ভারে আপলোড হয়?', en: 'Is the ZIP uploaded to a server?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। আর্কাইভ আপনার ডিস্ক থেকে ব্রাউজারের ট্যাবে পড়া হয়, ফাইলগুলো ব্রাউজারের ভেতরেই খোলা হয়, আর ডাউনলোড আপনার কম্পিউটারেই তৈরি হয়। কিছুই কোথাও পাঠানো হয় না।', en: 'No. The archive is read from your disk into the browser tab, the files are unpacked using a feature built into the browser itself, and the downloads are made on your computer. Nothing is sent anywhere.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কত বড় আর্কাইভ চলবে?', en: 'What size of archive can it handle?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'সাধারণ ZIP আর্কাইভ — সংজ্ঞা অনুযায়ী ৪ GB-এর নিচে আর ৬৫,৫৩৫টির কম ফাইল। বড় আর্কাইভের ZIP64 রূপ আর কয়েক খণ্ডে ভাগ করা আর্কাইভ খোলা যায় না। আর্কাইভ ব্রাউজারের মেমোরিতে থাকে, তাই খুব বড় ফাইল ট্যাবের ফাঁকা মেমোরির ওপর নির্ভর করে।', en: 'Standard ZIP archives, which by definition are under 4 GB and hold fewer than 65,535 files. The extended ZIP64 form for bigger archives and archives split into several parts are refused. The archive is held in your browser\u2019s memory, so very large files depend on how much free memory your tab has.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: '“এই ফাইলটি বের করা যাবে না” কেন বলছে?', en: 'Why does it say a file cannot be extracted?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ফাইলটি পাসওয়ার্ড দিয়ে তালাবদ্ধ, ZIP64 দিয়ে অনেক বড় করা, অথবা চাপার পদ্ধতিটি সাধারণ দুটির (store আর deflate) বাইরে। এই টুল সেই দুটি পদ্ধতিই পারে — প্রায় সব আর্কাইভেই এগুলোই থাকে — বাকিগুলো ভাঙা ফাইল দেওয়ার বদলে বাদ দেয়।', en: 'The file is locked with a password, uses the ZIP64 extension for very large archives, or was packed with a method other than the two common ones (called store and deflate). The tool supports those two, which cover almost every archive you will meet, and skips the rest rather than give you a broken file.' })}</p>
        </details>
      </div>
    </section>
  );
}
