// Eduvelto — Round Corners tool UI (6 Dec 2026, Images batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: radiusPxFor() + applyRoundedCorners() in
// src/lib/tools/imageRoundCorners.ts (pure pixel math); the page
// draws each image to a canvas, rounds the corners, and saves a
// transparent PNG or WebP. JPG is not offered — it cannot store
// transparency, so the rounded corners would be filled with a colour.
import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle, ButtonRow } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { canvasToBlob, loadImageFromFile } from '../../lib/tools/imageCanvas';
import { MAX_IMAGE_FILE_BYTES } from '../../lib/tools/imageTools';
import {
  applyRoundedCorners, makeSampleImageFile, radiusPxFor, roundedMime, roundedOutputName,
  type RadiusUnit, type RoundedFormat,
} from '../../lib/tools/imageRoundCorners';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { isAcceptedImage, isHeicLike, localNum, usePasteFiles } from './imageToolShared';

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

interface RoundResult {
  name: string;
  blob: Blob;
  url: string;
  bytes: number;
  width: number;
  height: number;
}

export function RoundCornersTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [radius, setRadius] = useState(20);
  const [unit, setUnit] = useState<RadiusUnit>('percent');
  const [format, setFormat] = useState<RoundedFormat>('png');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<
    | { kind: 'not-image'; name: string }
    | { kind: 'heic'; name: string }
    | { kind: 'too-big' }
    | { kind: 'sample' }
    | { kind: 'failed'; names: string[] }
    | null
  >(null);
  const [done, setDone] = useState<{ count: number; radius: number } | { kind: 'sample' } | null>(null);
  const [results, setResults] = useState<RoundResult[]>([]);
  const urlsRef = useRef<string[]>([]);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setProgress('');
    for (const url of urlsRef.current) URL.revokeObjectURL(url);
    urlsRef.current = [];
    setResults([]);
  }

  function addFiles(list: FileList | File[] | null): void {
    const picked = list ? Array.from(list) : [];
    if (picked.length === 0) return;
    clearResults();
    const heic = picked.find((f) => isHeicLike(f));
    if (heic) { setError({ kind: 'heic', name: heic.name }); return; }
    const bad = picked.find((f) => !isAcceptedImage(f));
    if (bad) { setError({ kind: 'not-image', name: bad.name }); return; }
    const big = picked.find((f) => f.size > MAX_IMAGE_FILE_BYTES);
    if (big) { setError({ kind: 'too-big' }); return; }
    setFiles((prev) => [...prev, ...picked]);
  }

  usePasteFiles((files) => addFiles(files));

  function removeFiles(): void {
    setFiles([]);
    clearResults();
  }

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const sample = await makeSampleImageFile();
      setFiles([sample]);
      setDone({ kind: 'sample' });
    } catch {
      setError({ kind: 'sample' });
    }
  }

  async function handleRound(): Promise<void> {
    if (files.length === 0) return;
    clearResults();
    setBusy(true);
    const out: RoundResult[] = [];
    const failed: string[] = [];
    const usedNames = new Set<string>();
    try {
      for (const file of files) {
       try {
        setProgress(t({ bn: `গোল করা হচ্ছে: ${file.name}…`, en: `Rounding: ${file.name}…` }));
        const img = await loadImageFromFile(file);
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const r = radiusPxFor(radius, unit, w, h);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('no-canvas');
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        applyRoundedCorners(imageData.data, w, h, r);
        ctx.putImageData(imageData, 0, 0);
        const blob = await canvasToBlob(canvas, roundedMime(format));
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        // Two inputs with the same name must not produce two downloads
        // with one name (or one React key).
        let name = roundedOutputName(file.name, format);
        if (usedNames.has(name)) {
          const dot = name.lastIndexOf('.');
          let n = 2;
          while (usedNames.has(`${name.slice(0, dot)}-${n}${name.slice(dot)}`)) n += 1;
          name = `${name.slice(0, dot)}-${n}${name.slice(dot)}`;
        }
        usedNames.add(name);
        out.push({ name, blob, url, bytes: blob.size, width: w, height: h });
       } catch {
        failed.push(file.name);
       }
      }
      setProgress('');
      setResults(out);
      if (out.length > 0) setDone({ count: out.length, radius });
      if (failed.length > 0) setError({ kind: 'failed', names: failed });
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ছবির কোণা গোল করুন" titleEn="Round Corners" descBn="ছবির কোণাগুলো মসৃণভাবে গোল করে স্বচ্ছ PNG বা WebP হিসেবে সংরক্ষণ করুন — ৫০% দিলে বৃত্ত বা পিল আকার হবে।" descEn="Give images rounded corners with smooth, anti-aliased edges and save them as transparent PNG or WebP — 50% makes a circle or a pill shape." />
      <PdfBatchLayout
        hasFile={files.length > 0}
        onRemoveFiles={removeFiles}
        onRun={() => void handleRound()}
        runDisabled={files.length === 0}
        busy={busy}
        runLabelBn="কোণা গোল করুন"
        runLabelEn="Round the corners"
        busyLabelBn="গোল করা হচ্ছে…"
        busyLabelEn="Rounding…"
        noteBn="কোণার পিক্সেল আংশিক স্বচ্ছ হয়, তাই কিনারা কাঁটাযুক্ত দেখায় না।"
        noteEn="Corner pixels become partly transparent, so the edge does not look jagged."
        dropZone={
          <PdfBatchDropZone
            inputId="round-corners-files"
            labelBn="ছবিগুলো এখানে ছাড়ুন"
            labelEn="Drop your images here"
            hintBn="একসাথে একাধিক ছবি চলবে, প্রতিটি সর্বোচ্চ ১০ MB।"
            hintEn="Several at once, each at most 10 MB."
            accept="image/*"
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
            <label style={optionLabelStyle} htmlFor="round-radius">
              {t({ bn: 'কোণার ব্যাসার্ধ', en: 'Corner radius' })} — {radius}{unit === 'percent' ? '%' : ' px'}
            </label>
            <input
              id="round-radius"
              style={{ width: '100%' }}
              type="range"
              min={0}
              max={unit === 'percent' ? 50 : 200}
              value={radius}
              onChange={(e) => { clearResults(); setRadius(Number(e.target.value)); }}
            />
            <label style={optionLabelStyle} htmlFor="round-unit">
              {t({ bn: 'মাপের একক', en: 'Radius unit' })}
            </label>
            <select
              id="round-unit"
              style={inputStyle}
              value={unit}
              onChange={(e) => {
                clearResults();
                const next = e.target.value as RadiusUnit;
                setUnit(next);
                setRadius(next === 'percent' ? 20 : 40);
              }}
            >
              <option value="percent">{t({ bn: 'শতাংশ — ছোট বাহুর শতাংশ', en: 'Percent — of the shorter side' })}</option>
              <option value="px">{t({ bn: 'পিক্সেল', en: 'Pixels' })}</option>
            </select>
            <label style={optionLabelStyle} htmlFor="round-format">
              {t({ bn: 'আউটপুট ফরম্যাট', en: 'Output format' })}
            </label>
            <select
              id="round-format"
              style={inputStyle}
              value={format}
              onChange={(e) => { clearResults(); setFormat(e.target.value as RoundedFormat); }}
            >
              <option value="png">{t({ bn: 'PNG — স্বচ্ছ কোণা', en: 'PNG — transparent corners' })}</option>
              <option value="webp">{t({ bn: 'WebP — স্বচ্ছ কোণা', en: 'WebP — transparent corners' })}</option>
            </select>
            <p style={noteStyle}>
              {t({
                bn: 'শতাংশে দিলে বিভিন্ন আকারের ছবিতেও একই রকম দেখায়। বর্গাকার ছবিতে ৫০% দিলে পূর্ণ বৃত্ত হবে; চওড়া ছবিতে পিল আকার হবে।',
                en: 'Percent scales with the picture, so a batch of different sizes gets the same look. 50% on a square image makes a full circle; on a wide image it makes a pill shape.',
              })}
            </p>
          </>
        }
      >
        {error ? (
          <p style={errorStyle} role="alert">
            {error.kind === 'not-image'
              ? t({ bn: `“${error.name}” ছবি নয় — একটি ছবির ফাইল বাছুন।`, en: `“${error.name}” is not an image — choose an image file.` })
              : error.kind === 'heic'
                ? t({ bn: `“${error.name}” HEIC ছবি — আগে HEIC to JPG টুল দিয়ে JPG করে নিন।`, en: `“${error.name}” is a HEIC photo — convert it to JPG first with the HEIC to JPG tool.` })
                : error.kind === 'too-big'
                  ? t({ bn: 'একটি ফাইল ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'One file is over 10 MB — choose a smaller photo.' })
                  : error.kind === 'sample'
                    ? t({ bn: 'নমুনা ছবি বানানো যায়নি।', en: 'Could not create the sample photo.' })
                    : t({
                        bn: `এই ছবিগুলো গোল করা যায়নি: ${error.names.join(', ')} — ফাইল নষ্ট বা অসমর্থিত হতে পারে। বাকিগুলো তৈরি হয়েছে।`,
                        en: `These images could not be rounded: ${error.names.join(', ')} — the files may be corrupt or unsupported. The rest are ready.`,
                      })}
          </p>
        ) : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>
              {'kind' in done
                ? t({ bn: 'নমুনা ছবি তৈরি হয়েছে — চালিয়ে দেখুন।', en: 'Sample photo created — run it to see the result.' })
                : done.radius === 0
                  ? t({
                      bn: `${localNum(lang, done.count)}টি ছবি তৈরি — ব্যাসার্ধ ০, তাই কোণা আগের মতোই চারকোনা।`,
                      en: `${done.count} image${done.count === 1 ? '' : 's'} ready — radius 0, so the corners stay square.`,
                    })
                  : t({
                      bn: `${localNum(lang, done.count)}টি ছবির কোণা গোল করা হয়েছে — কোণাগুলো এখন সত্যিই স্বচ্ছ, সাদা নয়।`,
                      en: `${done.count} image${done.count === 1 ? '' : 's'} rounded — the corners are truly transparent, not white.`,
                    })}
            </p>
            {results.length > 0 ? (
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {results.map((r) => (
                  <div key={r.name} style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                    <p style={{ margin: '0 0 8px', fontSize: 15 }}>
                      <strong>{r.name}</strong> — {r.width}×{r.height} px, {(r.bytes / 1024).toFixed(1)} KB
                    </p>
                    <img src={r.url} alt={r.name} style={{ width: '100%', maxWidth: 320, borderRadius: 8, display: 'block', marginBottom: 10, background: 'repeating-conic-gradient(#e8e4d8 0% 25%, #ffffff 0% 50%) 0 0 / 16px 16px' }} />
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
