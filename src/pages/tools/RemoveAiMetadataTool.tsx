// Eduvelto — Remove AI Metadata tool UI (6 Dec 2026, Images batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: detectMetadataMarkers() in src/lib/tools/imageMetadataStrip.ts
// (pure); the re-encode itself draws the visible pixels to a canvas
// and saves a fresh PNG/JPG/WebP, which leaves EXIF, IPTC, XMP and
// embedded C2PA / Content Credentials records behind. Visible pixels
// are kept; the original file is never changed. 100% in-browser.
import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import { ButtonRow } from './toolUi';
import RewardedAdButton from '../../components/RewardedAdButton';
import { canvasToBlob, loadImageFromFile } from '../../lib/tools/imageCanvas';
import { MAX_IMAGE_FILE_BYTES } from '../../lib/tools/imageTools';
import { makeSampleImageFile } from '../../lib/tools/imageRoundCorners';
import {
  detectMetadataMarkers, hasAnyMetadata, isSupportedStripImage, metadataSummary,
  stripMime, stripOutputName, type MetadataMarkers, type StripFormat,
} from '../../lib/tools/imageMetadataStrip';
import { downloadBlob } from '../../lib/tools/pdfSample';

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

interface StripResult {
  name: string;
  blob: Blob;
  url: string;
  bytes: number;
  markers: MetadataMarkers;
  width: number;
  height: number;
}

export function RemoveAiMetadataTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<StripFormat>('png');
  const [quality, setQuality] = useState(0.92);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [results, setResults] = useState<StripResult[]>([]);
  const urlsRef = useRef<string[]>([]);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setProgress('');
    for (const url of urlsRef.current) URL.revokeObjectURL(url);
    urlsRef.current = [];
    setResults([]);
  }

  function addFiles(list: FileList | null): void {
    const picked = list ? Array.from(list) : [];
    if (picked.length === 0) return;
    clearResults();
    const bad = picked.find((f) => !isSupportedStripImage(f, f.name));
    if (bad) {
      setError(t({ bn: `“${bad.name}” চলবে না — PNG, JPG, WebP, GIF বা BMP ছবি বাছুন। HEIC ছবি আগে HEIC থেকে PNG টুলে রূপান্তর করে নিন।`, en: `“${bad.name}” will not work — choose a PNG, JPG, WebP, GIF or BMP photo. Convert HEIC photos first with the HEIC to PNG tool.` }));
      return;
    }
    const big = picked.find((f) => f.size > MAX_IMAGE_FILE_BYTES);
    if (big) {
      setError(t({ bn: 'একটি ফাইল ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'One file is over 10 MB — choose a smaller photo.' }));
      return;
    }
    setFiles((prev) => [...prev, ...picked]);
  }

  function removeFiles(): void {
    setFiles([]);
    clearResults();
  }

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const sample = await makeSampleImageFile();
      setFiles([sample]);
      setDone(t({ bn: 'নমুনা ছবি তৈরি হয়েছে — চালিয়ে দেখুন।', en: 'Sample photo created — run it to see the result.' }));
    } catch {
      setError(t({ bn: 'নমুনা ছবি বানানো যায়নি।', en: 'Could not create the sample photo.' }));
    }
  }

  async function handleStrip(): Promise<void> {
    if (files.length === 0) return;
    clearResults();
    setBusy(true);
    try {
      const out: StripResult[] = [];
      for (const file of files) {
        setProgress(t({ bn: `পরিষ্কার করা হচ্ছে: ${file.name}…`, en: `Cleaning: ${file.name}…` }));
        const bytes = new Uint8Array(await file.arrayBuffer());
        const markers = detectMetadataMarkers(bytes);
        const img = await loadImageFromFile(file);
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no-canvas');
        ctx.drawImage(img, 0, 0);
        const blob = await canvasToBlob(canvas, stripMime(format), format === 'png' ? undefined : quality);
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        out.push({
          name: stripOutputName(file.name, format),
          blob,
          url,
          bytes: blob.size,
          markers,
          width: img.naturalWidth,
          height: img.naturalHeight,
        });
      }
      setProgress('');
      setResults(out);
      setDone(
        t({
          bn: `${out.length}টি ছবির নতুন কপি তৈরি হয়েছে — দৃশ্যমান পিক্সেল একই আছে, লুকানো মেটাডেটা ফেলে দেওয়া হয়েছে।`,
          en: `${out.length} clean cop${out.length === 1 ? 'y' : 'ies'} created — the visible pixels are unchanged, the hidden metadata is gone.`,
        }),
      );
    } catch {
      setProgress('');
      setError(t({ bn: 'পরিষ্কার করা যায়নি — ছবিটি সঠিক কি না দেখুন।', en: 'Could not clean the photo — check the file is a valid image.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="এআই মেটাডেটা মুছুন" titleEn="Remove AI Metadata" descBn="ছবির লুকানো EXIF, IPTC, XMP ও C2PA / Content Credentials তথ্য ফেলে নতুন কপি বানান — শুধু দৃশ্যমান পিক্সেলটুকুই থাকবে।" descEn="Make a fresh copy of a photo without its hidden EXIF, IPTC, XMP and C2PA / Content Credentials records — only the visible pixels remain." />
      <PdfBatchLayout
        hasFile={files.length > 0}
        onRemoveFiles={removeFiles}
        onRun={() => void handleStrip()}
        runDisabled={files.length === 0}
        busy={busy}
        runLabelBn="মেটাডেটা মুছুন"
        runLabelEn="Remove metadata"
        busyLabelBn="পরিষ্কার করা হচ্ছে…"
        busyLabelEn="Cleaning…"
        noteBn="আসল ফাইল অপরিবর্তিত থাকে — নতুন কপির নামে -clean যোগ হয়।"
        noteEn="Your original file stays unchanged — the new copy gets -clean in its name."
        dropZone={
          <PdfBatchDropZone
            inputId="ai-metadata-files"
            labelBn="ছবিগুলো এখানে ছাড়ুন"
            labelEn="Drop your images here"
            hintBn="PNG, JPG, WebP, GIF বা BMP — একসাথে একাধিক ছবি চলবে, প্রতিটি সর্বোচ্চ ১০ MB। ছবি আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
            hintEn="PNG, JPG, WebP, GIF or BMP — several at once, each at most 10 MB. Photos stay on your device; nothing is uploaded."
            accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,.png,.jpg,.jpeg,.webp,.gif,.bmp"
            onFiles={(list) => addFiles(list)}
            below={
              <>
                <ButtonRow>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                    {t({ bn: 'নমুনা ছবি দিয়ে চেষ্টা করুন', en: 'Try with a sample photo' })}
                  </button>
                </ButtonRow>
                {files.length > 0 ? (
                  <ul style={{ margin: '12px 0 0', paddingLeft: 22, fontSize: 15, lineHeight: 1.9 }}>
                    {files.map((f, i) => (
                      <li key={`${f.name}-${i}`}>{f.name} — {(f.size / 1024).toFixed(1)} KB</li>
                    ))}
                  </ul>
                ) : null}
              </>
            }
          />
        }
        options={
          <>
            <label style={optionLabelStyle} htmlFor="strip-format">
              {t({ bn: 'আউটপুট ফরম্যাট', en: 'Output format' })}
            </label>
            <select
              id="strip-format"
              style={inputStyle}
              value={format}
              onChange={(e) => setFormat(e.target.value as StripFormat)}
            >
              <option value="png">{t({ bn: 'PNG — প্রতিটি পিক্সেল হুবহু', en: 'PNG — every pixel exact' })}</option>
              <option value="jpeg">{t({ bn: 'JPG — সাধারণ ছবির জন্য', en: 'JPG — for ordinary photos' })}</option>
              <option value="webp">{t({ bn: 'WebP — ছোট ফাইল', en: 'WebP — smaller file' })}</option>
            </select>
            {format !== 'png' ? (
              <>
                <label style={optionLabelStyle} htmlFor="strip-quality">
                  {t({ bn: 'কোয়ালিটি', en: 'Quality' })} — {Math.round(quality * 100)}%
                </label>
                <input
                  id="strip-quality"
                  style={{ width: '100%' }}
                  type="range"
                  min={50}
                  max={100}
                  value={Math.round(quality * 100)}
                  onChange={(e) => setQuality(Number(e.target.value) / 100)}
                />
              </>
            ) : null}
            <p style={noteStyle}>
              {t({
                bn: 'স্বচ্ছ (transparent) ছবি হলে PNG বা WebP রাখুন — JPG স্বচ্ছতা ধরে রাখতে পারে না। PNG আউটপুটে ডিকোড করা পিক্সেল হুবহু থাকে; JPG ও WebP সামান্য চাপ দেয়।',
                en: 'For transparent images keep PNG or WebP — JPG cannot store transparency. PNG output keeps the decoded pixels exactly; JPG and WebP compress slightly.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {results.length > 0 ? (
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {results.map((r) => (
                  <div key={r.name} style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                    <p style={{ margin: '0 0 6px', fontSize: 15 }}>
                      <strong>{r.name}</strong> — {r.width}×{r.height} px, {(r.bytes / 1024).toFixed(1)} KB
                    </p>
                    <p style={{ margin: '0 0 8px', fontSize: 14, lineHeight: 1.6 }}>
                      {hasAnyMetadata(r.markers)
                        ? t({ bn: `পাওয়া গিয়েছিল: ${metadataSummary(r.markers).join(', ')} — নতুন কপিতে আর নেই।`, en: `Found: ${metadataSummary(r.markers).join(', ')} — gone from the new copy.` })
                        : t({ bn: 'এই ছবিতে চেনা মেটাডেটা পাওয়া যায়নি — তবু নতুন কপিটি মেটাডেটামুক্ত।', en: 'No familiar metadata was found in this photo — the new copy is metadata-free all the same.' })}
                    </p>
                    <img src={r.url} alt={r.name} style={{ width: '100%', maxWidth: 320, borderRadius: 8, display: 'block', marginBottom: 10 }} />
                    <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(r.name, r.blob)} />
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
