// Eduvelto — HEIC to WebP tool UI (6 Dec 2026, Images batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: convertHeicToWebp() in src/lib/tools/heicConvert.ts
// (heic2any 0.0.4, libheif WebAssembly, lazy). WebP is the compact
// web format: smaller files than PNG/JPG for websites and apps, keeps
// transparency, and takes a quality slider (40–100 on this page).
// The photo never leaves the device. Real conversion is verified in
// a live browser (Playwright) — heic2any needs `window` at import
// time and cannot run in Node.
import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { HEIC_CONVERT_MAX_MB, convertHeicToWebp, heicOutputFileName } from '../../lib/tools/heicConvert';
import { isHeicFile } from '../../lib/tools/heicToJpg';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { fmtBytes } from './toolShared';
import { localNum, usePasteFiles } from './imageToolShared';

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
  color: 'var(--tool-primary, #0a3d2c)',
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

export function HeicToWebpTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.85);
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
      const blob = await convertHeicToWebp(file, quality, file.name);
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
      <ToolHero titleBn="এইচইআইসি থেকে ওয়েবপি" titleEn="HEIC to WebP" descBn="আইফোনের HEIC ছবিকে ছোট WebP ছবিতে রূপান্তর করুন — ওয়েবসাইট ও অ্যাপের জন্য, কোয়ালিটি নিজের মতো করে।" descEn="Convert iPhone HEIC photos to smaller WebP images for websites and apps. Choose the quality to balance detail and file size." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleConvert()}
        runDisabled={file === null}
        busy={busy}
        runLabelBn="WebP-তে রূপান্তর করুন"
        runLabelEn="Convert to WebP"
        busyLabelBn="রূপান্তর করা হচ্ছে…"
        busyLabelEn="Converting…"
        noteBn="বেশি কোয়ালিটিতে বেশি বিস্তারিত থাকে, ফাইলও বড় হয়।"
        noteEn="Higher values keep more detail and create larger files."
        dropZone={
          <PdfBatchDropZone
            inputId="heic-webp-file"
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
          <>
            <label style={optionLabelStyle} htmlFor="heic-webp-quality">
              {t({ bn: 'WebP কোয়ালিটি', en: 'WebP quality' })} — {localNum(lang, Math.round(quality * 100))}%
            </label>
            <input
              id="heic-webp-quality"
              style={{ width: '100%', minHeight: 44 }}
              type="range"
              min={40}
              max={100}
              value={Math.round(quality * 100)}
              onChange={(e) => { clearResults(); setQuality(Number(e.target.value) / 100); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'WebP ছোট ওয়েব ফরম্যাট — স্বচ্ছতা ধরে রাখতে পারে, আবার কোয়ালিটিও বেছে নেওয়া যায়। ৪০–১০০-এর মধ্যে স্লাইডার ঘোরান।',
                en: 'WebP is a compact web format that can keep transparency and lets you choose the quality. Move the quality slider between 40 and 100.',
              })}
            </p>
          </>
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
            <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.7 }}>{t({ bn: 'WebP তৈরি হয়েছে — আগের ও নতুন আকার নিচে দেখুন।', en: 'WebP created — compare the original and new sizes below.' })}</p>
            <p style={{ margin: '0 0 8px', fontSize: 15 }}>
              <strong>{heicOutputFileName(file.name, 'webp')}</strong> — {fmtBytes(file.size)} → {fmtBytes(resultBytes)}
              {dims ? `, ${localNum(lang, dims.width)}×${localNum(lang, dims.height)} px` : ''}
            </p>
            <img src={resultUrl} alt={heicOutputFileName(file.name, 'webp')} style={{ width: '100%', maxWidth: 320, borderRadius: 8, display: 'block', marginBottom: 10 }} />
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(heicOutputFileName(file.name, 'webp'), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
