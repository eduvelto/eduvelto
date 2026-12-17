// Eduvelto — Photo to Sketch tool UI (6 Dec 2026, Images batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: sketchImageData() in src/lib/tools/photoToSketch.ts —
// colour-dodge sketch: grey photo blended with an inverted, blurred
// copy of itself. Flat areas turn white like paper, only edges stay
// as pencil lines. A fixed filter, not AI: same photo + settings =
// same sketch. Softness (blur) and darkness sliders; PNG output.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle, ButtonRow } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { canvasToBlob, loadImageFromFile } from '../../lib/tools/imageCanvas';
import { MAX_IMAGE_FILE_BYTES } from '../../lib/tools/imageTools';
import { makeSampleImageFile } from '../../lib/tools/imageRoundCorners';
import {
  SKETCH_MAX_BLUR, SKETCH_MAX_DARKNESS, SKETCH_MIN_BLUR, SKETCH_MIN_DARKNESS, sketchImageData,
} from '../../lib/tools/photoToSketch';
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

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

interface SketchResult {
  name: string;
  blob: Blob;
  url: string;
  bytes: number;
  width: number;
  height: number;
}

export function PhotoToSketchTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [blur, setBlur] = useState(8);
  const [darkness, setDarkness] = useState(1);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [results, setResults] = useState<SketchResult[]>([]);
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
    const bad = picked.find((f) => f.size === 0 || !f.type.startsWith('image/'));
    if (bad) {
      setError(t({ bn: `“${bad.name}” ছবি নয় — একটি ছবির ফাইল বাছুন।`, en: `“${bad.name}” is not an image — choose an image file.` }));
      return;
    }
    const big = picked.find((f) => f.size > MAX_IMAGE_FILE_BYTES);
    if (big) {
      setError(t({ bn: 'একটি ফাইল ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'One file is over 10 MB — choose a smaller photo.' }));
      return;
    }
    setFiles((prev) => [...prev, ...picked]);
  }

  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const pasted = e.clipboardData?.files;
      if (!pasted || pasted.length === 0) return;
      e.preventDefault();
      addFiles(pasted);
    }
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => {
    for (const url of urlsRef.current) URL.revokeObjectURL(url);
  }, []);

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

  async function handleSketch(): Promise<void> {
    if (files.length === 0) return;
    clearResults();
    setBusy(true);
    const out: SketchResult[] = [];
    const usedNames = new Set<string>();
    try {
      for (const file of files) {
        setProgress(t({ bn: `স্কেচ বানানো হচ্ছে: ${file.name}…`, en: `Sketching: ${file.name}…` }));
        const img = await loadImageFromFile(file);
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        // A 10 MB file can still decode to 100+ megapixels; the pixel
        // loops would freeze/OOM the tab. Fail that file honestly.
        if (w * h > 40_000_000) throw new Error('too-many-pixels');
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('no-canvas');
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        sketchImageData(imageData.data, w, h, blur, darkness);
        ctx.putImageData(imageData, 0, 0);
        const blob = await canvasToBlob(canvas, 'image/png');
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        const stem = file.name.replace(/\.[^.]+$/, '') || 'photo';
        let name = `${stem.replace(/[\\/:*?"<>|]/g, '_')}-sketch.png`;
        // Two inputs with the same name used to collide as React keys
        // and overwrite each other on download.
        for (let n = 2; usedNames.has(name); n += 1) {
          name = `${stem.replace(/[\\/:*?"<>|]/g, '_')}-sketch-${n}.png`;
        }
        usedNames.add(name);
        out.push({
          name,
          blob,
          url,
          bytes: blob.size,
          width: w,
          height: h,
        });
      }
      setProgress('');
      setResults(out);
      setDone(
        t({
          bn: `${out.length}টি ছবি পেন্সিল স্কেচ হয়েছে — সমতল জায়গা কাগজের মতো সাদা, শুধু কিনারাগুলো লাইন হয়ে আছে।`,
          en: `${out.length} photo${out.length === 1 ? '' : 's'} sketched — flat areas are white like paper, only the edges remain as pencil lines.`,
        }),
      );
    } catch {
      setProgress('');
      // Keep the sketches that DID finish instead of discarding the
      // whole batch for one bad file (depth13).
      if (out.length > 0) {
        setResults(out);
        setDone(t({
          bn: `${out.length}টি ছবি স্কেচ হয়েছে, কিন্তু একটি ফাইল করা যায়নি — সেটি নষ্ট, অসমর্থিত বা অনেক বড় (৪ কোটি পিক্সেলের বেশি) হতে পারে।`,
          en: `${out.length} photo${out.length === 1 ? '' : 's'} sketched, but one file could not be done — it may be corrupt, unsupported or very large (over 40 megapixels).`,
        }));
      } else {
        setError(t({ bn: 'স্কেচ বানানো যায়নি — ছবিটি সঠিক কি না দেখুন। অনেক বড় ছবি (৪ কোটি পিক্সেলের বেশি) চলবে না।', en: 'Could not make the sketch — check the file is a valid image. Very large photos (over 40 megapixels) are not accepted.' }));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ছবি থেকে পেন্সিল স্কেচ" titleEn="Photo to Sketch" descBn="ছবিকে পেন্সিলে আঁকা স্কেচে বদলে নিন — লাইনের সূক্ষ্মতা ও গাঢ়ত্ব নিজের মতো করে ঠিক করুন।" descEn="Turn a photo into a pencil drawing effect, with control over how fine and how dark the lines are." />
      <PdfBatchLayout
        hasFile={files.length > 0}
        onRemoveFiles={removeFiles}
        onRun={() => void handleSketch()}
        runDisabled={files.length === 0}
        busy={busy}
        runLabelBn="স্কেচ বানান"
        runLabelEn="Make the sketch"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Sketching…"
        noteBn="একই ছবি ও সেটিংসে সবসময় একই স্কেচ হবে — এটি নির্দিষ্ট ফিল্টার, এআই নয়।"
        noteEn="The same photo and settings always give the same sketch — it is a fixed filter, not AI."
        dropZone={
          <PdfBatchDropZone
            inputId="sketch-files"
            labelBn="ছবিগুলো এখানে ছাড়ুন"
            labelEn="Drop your photos here"
            hintBn="পরিষ্কার, ভালো আলোর ছবি, যার কিনারা স্পষ্ট — সেগুলোই সবচেয়ে ভালো স্কেচ দেয়। একসাথে একাধিক চলবে, প্রতিটি সর্বোচ্চ ১০ MB।"
            hintEn="Clear, well-lit photos with distinct edges give the best drawings. Several at once, each at most 10 MB."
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
            <label style={optionLabelStyle} htmlFor="sketch-blur">
              {t({ bn: 'লাইনের নরমতা (সফটনেস)', en: 'Line softness' })} — {blur}
            </label>
            <input
              id="sketch-blur"
              style={{ width: '100%' }}
              type="range"
              min={SKETCH_MIN_BLUR}
              max={SKETCH_MAX_BLUR}
              value={blur}
              onChange={(e) => { setBlur(Number(e.target.value)); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="sketch-darkness">
              {t({ bn: 'লাইনের গাঢ়ত্ব', en: 'Line darkness' })} — {darkness.toFixed(1)}
            </label>
            <input
              id="sketch-darkness"
              style={{ width: '100%' }}
              type="range"
              min={SKETCH_MIN_DARKNESS}
              max={SKETCH_MAX_DARKNESS}
              step={0.1}
              value={darkness}
              onChange={(e) => { setDarkness(Number(e.target.value)); clearResults(); }}
            />
            <p style={noteStyle}>
              {t({
                bn: 'ছোট নরমতায় সরু পেন্সিলের লাইন হয়, বড় নরমতায় চওড়া ছায়া। গাঢ়ত্ব বাড়ালে লাইন আরও স্পষ্ট হয়।',
                en: 'Small softness gives fine pencil lines, larger values give broad shading. Raise darkness for bolder lines.',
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
                    <p style={{ margin: '0 0 8px', fontSize: 15 }}>
                      <strong>{r.name}</strong> — {r.width}×{r.height} px, {(r.bytes / 1024).toFixed(1)} KB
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
