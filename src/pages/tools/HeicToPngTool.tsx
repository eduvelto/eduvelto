// Eduvelto — HEIC to PNG tool UI (6 Dec 2026, Images batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: convertHeicToPng() in src/lib/tools/heicConvert.ts
// (heic2any 0.0.4, libheif WebAssembly, lazy). PNG keeps every pixel
// exactly and can preserve transparency; there is no quality slider
// for PNG. The photo never leaves the device. Real conversion is
// verified in a live browser (Playwright) — heic2any needs `window`
// at import time and cannot run in Node.
import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { HEIC_CONVERT_MAX_MB, convertHeicToPng, heicOutputFileName } from '../../lib/tools/heicConvert';
import { isHeicFile } from '../../lib/tools/heicToJpg';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { fmtBytes } from './toolShared';
import { localNum, usePasteFiles } from './imageToolShared';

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

export function HeicToPngTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<'not-heic' | 'too-big' | 'failed' | null>(null);
  const [done, setDone] = useState<boolean>(false);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const urlRef = useRef<string | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(false);
    setDims(null);
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
    setResultUrl(null);
    setResultBlob(null);
  }

  function handleFile(next: File | null): void {
    clearResults();
    if (!next) {
      setFile(null);
      return;
    }
    if (!isHeicFile(next, next.name)) {
      setFile(null);
      setError('not-heic');
      return;
    }
    if (next.size > HEIC_CONVERT_MAX_MB * 1024 * 1024) {
      setFile(null);
      setError('too-big');
      return;
    }
    setFile(next);
  }

  usePasteFiles((files) => handleFile(files[0] ?? null));

  function removeFiles(): void {
    setFile(null);
    clearResults();
  }

  async function handleConvert(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const blob = await convertHeicToPng(file, file.name);
      const url = URL.createObjectURL(blob);
      urlRef.current = url;
      setResultUrl(url);
      setResultBlob(blob);
      setResultBytes(blob.size);
      const img = new Image();
      const size = await new Promise<{ width: number; height: number }>((resolve, reject) => {
        img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
        img.onerror = () => reject(new Error('unreadable'));
        img.src = url;
      });
      setDims(size);
      setDone(true);
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="এইচইআইসি থেকে পিএনজি" titleEn="HEIC to PNG" descBn="আইফোনের HEIC ছবিকে PNG-তে রূপান্তর করুন — প্রতিটি পিক্সেল হুবহু থাকবে, স্বচ্ছতাও ধরে রাখা যাবে।" descEn="Convert an iPhone HEIC photo to PNG — every pixel kept exactly, transparency preserved." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleConvert()}
        runDisabled={file === null}
        busy={busy}
        runLabelBn="PNG-তে রূপান্তর করুন"
        runLabelEn="Convert to PNG"
        busyLabelBn="রূপান্তর করা হচ্ছে…"
        busyLabelEn="Converting…"
        noteBn="PNG-তে কোয়ালিটি স্লাইডার থাকে না — পিক্সেল হুবহু সংরক্ষণ হয়।"
        noteEn="PNG has no quality slider — the source pixels are preserved exactly."
        dropZone={
          <PdfBatchDropZone
            inputId="heic-png-file"
            labelBn="HEIC ছবি এখানে ছাড়ুন"
            labelEn="Drop your HEIC photo here"
            hintBn="একটি .heic বা .heif ফাইল, সর্বোচ্চ ১০ MB।"
            hintEn="One .heic or .heif file, at most 10 MB. You can also paste one (Ctrl+V)."
            accept=".heic,.heif,image/heic,image/heif"
            onFiles={(list) => handleFile(list[0] ?? null)}
            below={
              file ? (
                <p style={{ ...noteStyle, marginTop: 12 }}>{t({ bn: 'ফাইল: ', en: 'File: ' })}{file.name} — {fmtBytes(file.size)}</p>
              ) : null
            }
          />
        }
        options={
          <p style={noteStyle}>
            {t({
              bn: 'HEIC ফাইল ফোন, ওয়েবসাইট ও ডিজাইন টুলে খুবই সাধারণ। PNG হলো সেই ফাইল, যা প্রায় সব ফর্ম, অ্যাপ ও সম্পাদক গ্রহণ করে। PNG পিক্সেলের মান হুবহু রাখে এবং স্বচ্ছতা ধরে রাখতে পারে। আইফোনে নতুন ছবি সরাসরি JPG-তে তুলতে চাইলে সেটিংসে ক্যামেরা ফরম্যাট "Most Compatible" করে নিন।',
              en: 'HEIC files are common in phones, websites, design tools and upload workflows. PNG is the file almost every form, app and editor accepts. PNG keeps exact pixel values and can preserve transparency. To take new iPhone photos directly as JPG, set the camera format to "Most Compatible" in Settings.',
            })}
          </p>
        }
      >
        {error ? (
            <p style={errorStyle} role="alert">
              {error === 'not-heic'
                ? t({ bn: 'শুধু HEIC/HEIF ছবি চলবে — .heic বা .heif ফাইল বাছুন।', en: 'Only HEIC/HEIF photos work — choose a .heic or .heif file.' })
                : error === 'too-big'
                  ? t({ bn: 'ছবিটি ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'The photo is over 10 MB — choose a smaller photo.' })
                  : t({ bn: 'রূপান্তর করা যায়নি — ছবিটি নষ্ট হতে পারে বা HEIC নয়। আবার চেষ্টা করুন।', en: 'Could not convert — the photo may be corrupt or not a HEIC file. Please try again.' })}
            </p>
          ) : null}
        {done && resultUrl && resultBlob && file ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.7 }}>{t({ bn: 'PNG তৈরি হয়েছে — প্রতিটি পিক্সেল হুবহু আছে।', en: 'PNG created — every pixel kept exactly.' })}</p>
            <p style={{ margin: '0 0 8px', fontSize: 15 }}>
              <strong>{heicOutputFileName(file.name, 'png')}</strong> — {fmtBytes(file.size)} → {fmtBytes(resultBytes)}
              {dims ? `, ${localNum(lang, dims.width)}×${localNum(lang, dims.height)} px` : ''}
            </p>
            <img src={resultUrl} alt={heicOutputFileName(file.name, 'png')} style={{ width: '100%', maxWidth: 320, borderRadius: 8, display: 'block', marginBottom: 10 }} />
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(heicOutputFileName(file.name, 'png'), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
