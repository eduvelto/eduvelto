// Eduvelto — Image Compressor tool UI (100-Tools Project, Phase 2, Wave 3).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// The image is downscaled and re-encoded via canvas. The UI reports
// the real before/after byte counts and never promises a ratio.
//
// REAL-DOM DEPS (important): the logic module's default loadImage
// resolves only { naturalWidth, naturalHeight } — a plain object a real
// canvas drawImage() cannot draw. So this component passes explicit
// deps whose loadImage resolves the REAL HTMLImageElement (which has
// naturalWidth/naturalHeight AND is a valid drawImage source), and a
// createCanvas backed by document.createElement('canvas').
// Real-browser canvas encoding itself was not verified in Node (no DOM
// there) — a live-browser encode check is still owed before ship.

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  assertImageFile,
  compressImage,
  parseTargetBytes,
  IMAGE_TARGET_PRESETS_KB,
  type ImageDomDeps,
  type MinimalCanvas,
} from '../../lib/tools/imageCompressor';

const inputStyle: CSSProperties = {
  width: '100%',
  minHeight: 44,
  padding: '10px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  fontSize: 15,
  boxSizing: 'border-box',
  background: 'var(--surface)',
  color: 'var(--heading)',
};

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--heading)',
  marginBottom: 6,
};

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 12,
};

const cardStyle: CSSProperties = {
  marginTop: 16,
  padding: '18px 16px',
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '14px 16px',
  borderRadius: 10,
  background: 'var(--teal-soft)',
};

const noteStyle: CSSProperties = {
  margin: '10px 0 0',
  fontSize: 13,
  color: 'var(--muted)',
};

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const previewStyle: CSSProperties = {
  display: 'block',
  maxWidth: '100%',
  maxHeight: 320,
  marginTop: 12,
  borderRadius: 8,
  border: '1px solid var(--line)',
};

const chipStyle = (active: boolean): CSSProperties => ({
  minHeight: 40,
  padding: '8px 14px',
  borderRadius: 999,
  border: '1px solid var(--teal)',
  background: active ? 'var(--teal-deep)' : 'var(--card)',
  color: active ? '#fff' : 'var(--teal-text)',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
});

function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

/** Latin digits -> Bangla digits, for preset chip labels. */
function toBnDigits(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

/** HEIC/HEIF is not supported yet (no converter) — fail honestly, never pretend. */
function isHeicFile(file: File): boolean {
  const name = file.name.toLowerCase();
  return (
    name.endsWith('.heic') ||
    name.endsWith('.heif') ||
    file.type === 'image/heic' ||
    file.type === 'image/heif'
  );
}

/** Real browser DOM deps: loadImage resolves the actual Image element. */
export function realImageDeps(): ImageDomDeps {
  return {
    loadImage: (file: Blob) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
          URL.revokeObjectURL(url);
          // The real element: valid drawImage source + natural size.
          resolve(img);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(
            new Error('Could not decode this image — it may be corrupt or in an unsupported format'),
          );
        };
        img.src = url;
      }),
    createCanvas: (width: number, height: number): MinimalCanvas => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      return canvas as unknown as MinimalCanvas;
    },
  };
}

export function ImageCompressorTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [outputType, setOutputType] = useState<'image/jpeg' | 'image/webp' | 'image/png'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [qualityUsed, setQualityUsed] = useState<number | null>(null);
  const [originalBytes, setOriginalBytes] = useState(0);
  const [newBytes, setNewBytes] = useState(0);
  const [savedPercent, setSavedPercent] = useState(0);
  const [resultDims, setResultDims] = useState<{ width: number; height: number } | null>(null);
  // Target-size mode (5 Dec 2026, pi7 model, owner order): the user
  // names the KB they need; the tool starts at the best quality and
  // only steps down as far as the target forces.
  const [targetEnabled, setTargetEnabled] = useState(false);
  const [targetValue, setTargetValue] = useState('');
  const [targetUnit, setTargetUnit] = useState<'KB' | 'MB'>('KB');
  const [targetMet, setTargetMet] = useState<boolean | null>(null);
  const [targetBytes, setTargetBytes] = useState<number | null>(null);
  const [resultName, setResultName] = useState('compressed.jpg');

  function applyTargetPreset(value: number, unit: 'KB' | 'MB'): void {
    setTargetValue(String(value));
    setTargetUnit(unit);
    setTargetEnabled(true);
    clearResult();
  }

  function clearTarget(): void {
    setTargetEnabled(false);
    setTargetValue('');
    clearResult();
  }

  function clearResult(): void {
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setResultDims(null);
    setTargetMet(null);
    setTargetBytes(null);
    setQualityUsed(null);
  }

  function handleFileChange(next: File | null): void {
    clearResult();
    setError(null);
    if (!next) {
      setFile(null);
      return;
    }
    if (isHeicFile(next)) {
      setFile(null);
      setError('heic');
      return;
    }
    try {
      assertImageFile(next);
    } catch {
      setFile(null);
      setError('not-image');
      return;
    }
    if (next.size > 10 * 1024 * 1024) {
      setFile(null);
      setError('too-big');
      return;
    }
    setFile(next);
  }

  /** Clear/reset: back to the empty state, target and format included. */
  function handleClear(): void {
    handleFileChange(null);
    clearTarget();
    setTargetUnit('KB');
    setOutputType('image/jpeg');
    setOriginalBytes(0);
    setNewBytes(0);
    setSavedPercent(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  // Paste an image anywhere on the tool (16 Dec 2026): only when the
  // clipboard actually carries a file, so pasting text into the
  // target-size input keeps working normally.
  useEffect(() => {
    function onPaste(e: ClipboardEvent): void {
      const pasted = e.clipboardData?.files?.[0];
      if (!pasted) return;
      e.preventDefault();
      handleFileChange(pasted);
    }
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
    // handleFileChange only sets state; safe to bind once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCompress(): Promise<void> {
    if (!file) return;
    // A typed-but-invalid target must fail honestly, never silently
    // compress with no target and hand back an oversized file.
    const target = targetEnabled ? parseTargetBytes(targetValue, targetUnit) : null;
    if (targetEnabled && target === null) {
      setError('bad-target');
      return;
    }
    setBusy(true);
    setError(null);
    clearResult();
    try {
      // Option cut (P2-1, 7 Dec 2026): target KB + format only. The
      // quality slider and max-dimension input are gone — target mode
      // starts at the best quality (0.95) and steps down only as far
      // as the target forces; no-target mode uses the old defaults
      // (0.8, 1920 px), which are also the lib defaults.
      const result = await compressImage(
        file,
        {
          quality: target === null ? 0.8 : 0.95,
          maxDimension: 1920,
          outputType,
          targetBytes: target,
        },
        realImageDeps(),
      );
      setOriginalBytes(result.originalBytes);
      setNewBytes(result.newBytes);
      setSavedPercent(result.savedPercent);
      setResultDims({ width: result.width, height: result.height });
      setTargetMet(result.targetMet);
      setTargetBytes(result.targetBytes);
      setQualityUsed(result.qualityUsed);
      // Name/extension from the ACTUAL delivered type: the original
      // file is sometimes delivered untouched (e.g. PNG bytes), and
      // naming it .jpg from the format selector was wrong (depth13).
      const ext = result.outputType === 'image/png' ? 'png' : result.outputType === 'image/webp' ? 'webp' : result.outputType === 'image/jpeg' ? 'jpg' : (file.name.split('.').pop() ?? 'jpg').toLowerCase();
      const stem = file.name.replace(/\.[^.]+$/, '').replace(/[\\/:*?"<>|]/g, '_').trim() || 'image';
      setResultName(`${stem}-compressed.${ext}`);
      setResultUrl(URL.createObjectURL(result.blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="image-compressor-title">
      <h2 id="image-compressor-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 4px' }}>
        {t({ bn: 'ছবি ছোট করুন', en: 'Compress image' })}
      </h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 14px' }}>
        {t({
          bn: 'ছবি ছোট করে JPG/WebP-তে রূপান্তর করুন — ২০, ৫০, ১০০, ২০০ KB বা নিজের মতো লক্ষ্য আকারে।',
          en: 'Shrink an image and convert it to JPG/WebP — to 20, 50, 100, 200 KB or your own custom target size.',
        })}
      </p>
      {/* Target size (5 Dec 2026, pi7 model, owner order): always
          visible — the user names the KB they need. */}
      <div style={{ marginBottom: 14 }}>
        <p style={{ margin: '0 0 8px', fontSize: 15, fontWeight: 700, color: 'var(--heading)' }}>
          {t({ bn: 'লক্ষ্য আকার', en: 'Target size' })}
        </p>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label={t({ bn: 'লক্ষ্য আকার', en: 'Target size' })}>
          <button
            type="button"
            style={chipStyle(!targetEnabled)}
            aria-pressed={!targetEnabled}
            onClick={clearTarget}
          >
            {t({ bn: 'লক্ষ্য ছাড়া', en: 'No target' })}
          </button>
          {(
            [
              // Exact-KB presets (16 Dec 2026): the sizes forms ask
              // for, then the older larger presets kept as they were.
              ...IMAGE_TARGET_PRESETS_KB.map((kb) => ({
                value: kb,
                unit: 'KB' as const,
                labelBn: `${toBnDigits(kb)} KB`,
                labelEn: `${kb} KB`,
              })),
              { value: 300, unit: 'KB', labelBn: '৩০০ KB', labelEn: '300 KB' },
              { value: 500, unit: 'KB', labelBn: '৫০০ KB', labelEn: '500 KB' },
              { value: 1, unit: 'MB', labelBn: '১ MB', labelEn: '1 MB' },
            ] as const
          ).map((p) => (
            <button
              key={`${p.value}-${p.unit}`}
              type="button"
              style={chipStyle(targetEnabled && targetValue === String(p.value) && targetUnit === p.unit)}
              aria-pressed={targetEnabled && targetValue === String(p.value) && targetUnit === p.unit}
              onClick={() => applyTargetPreset(p.value, p.unit)}
            >
              {t({ bn: p.labelBn, en: p.labelEn })}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <input
            id="img-compress-target"
            style={inputStyle}
            type="text"
            inputMode="decimal"
            value={targetValue}
            onChange={(e) => {
              setTargetValue(e.target.value);
              if (e.target.value) setTargetEnabled(true);
              clearResult();
            }}
            placeholder="200"
            aria-label={t({ bn: 'লক্ষ্য আকার', en: 'Target size' })}
          />
          <select
            style={{ ...inputStyle, maxWidth: 110 }}
            value={targetUnit}
            onChange={(e) => { setTargetUnit(e.target.value as 'KB' | 'MB'); clearResult(); }}
            aria-label={t({ bn: 'একক', en: 'Unit' })}
          >
            <option value="KB">KB</option>
            <option value="MB">MB</option>
          </select>
        </div>
        <p style={noteStyle}>
          {t({
            bn: 'লক্ষ্য দিলে টুলটি সবচেয়ে ভালো মান থেকে শুরু করে মান কমিয়ে, প্রয়োজনে ছবির মাপও ছোট করে লক্ষ্যের নিচে আনার চেষ্টা করে — যতটুকু কমানো দরকার ততটুকুই কমায়। নিজের মতো আকার চাইলে ওপরে সংখ্যাটি লিখুন। না পারলে সবচেয়ে ছোট সংস্করণটি দেয় ও জানিয়ে দেয়।',
            en: 'With a target, the tool starts from the best quality and lowers it — shrinking the image dimensions too when needed — to get under your target, only as far as necessary. Type your own size above for a custom target. If it cannot reach it, it gives the smallest version and says so.',
          })}
        </p>
      </div>
      <div style={gridStyle}>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFileChange(e.dataTransfer.files?.[0] ?? null);
          }}
          style={
            dragOver
              ? { outline: '2px dashed var(--teal)', outlineOffset: 4, borderRadius: 8 }
              : undefined
          }
        >
          <label style={labelStyle} htmlFor="img-compress-file">
            {t({ bn: 'ছবির ফাইল', en: 'Image file' })}
          </label>
          <input
            id="img-compress-file"
            ref={fileInputRef}
            style={inputStyle}
            type="file"
            accept="image/*"
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
          />
          <p style={noteStyle}>
            {t({
              bn: 'ছবি টেনে এনে ছাড়তে বা পেস্টও (Ctrl+V) করতে পারেন।',
              en: 'You can also drag & drop an image here, or paste one (Ctrl+V).',
            })}
          </p>
          {file ? (
            <p style={noteStyle} role="status">
              {file.name} — {fmtBytes(file.size)}
            </p>
          ) : null}
        </div>
        <div>
          <label style={labelStyle} htmlFor="img-compress-format">
            {t({ bn: 'আউটপুট ধরন', en: 'Output format' })}
          </label>
          <select
            id="img-compress-format"
            style={inputStyle}
            value={outputType}
            onChange={(e) => { setOutputType(e.target.value as 'image/jpeg' | 'image/webp' | 'image/png'); clearResult(); }}
          >
            <option value="image/jpeg">JPEG</option>
            <option value="image/webp">WebP</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleCompress()} loading={busy} disabled={!file}>
          {t({ bn: 'ছোট করুন', en: 'Compress image' })}
        </Button>
        <button
          type="button"
          style={chipStyle(false)}
          onClick={handleClear}
          disabled={busy || (!file && !resultUrl && !targetEnabled && !error)}
        >
          {t({ bn: 'মুছে আবার শুরু করুন', en: 'Clear / reset' })}
        </button>
      </div>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'heic'
            ? t({
                bn: 'HEIC ছবি এখনো সমর্থিত নয় — JPG বা PNG ছবি বাছুন।',
                en: 'HEIC images are not supported yet — choose a JPG or PNG image.',
              })
            : error === 'too-big'
              ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'The file is over 10 MB — choose a smaller image.' })
              : error === 'not-image'
              ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
              : error === 'bad-target'
                ? t({
                    bn: 'লক্ষ্য আকার ঠিকমতো লিখুন — যেমন ২০, ৫০, ১০০ বা ২০০ KB।',
                    en: 'Enter a valid target size — for example 20, 50, 100 or 200 KB.',
                  })
                : t({ bn: 'ছবিটি ছোট করা যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not compress this image — it may be corrupt or in an unsupported format.' })}
        </p>
      ) : null}
      {resultUrl && resultDims ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'আগে: ', en: 'Before: ' })}
              {fmtBytes(originalBytes)}
              {' · '}
              {t({ bn: 'পরে: ', en: 'After: ' })}
              {fmtBytes(newBytes)}
            </strong>
          </p>
          <p style={{ margin: '0 0 6px', fontSize: 15 }}>
            {t({ bn: 'আকার: ', en: 'Size: ' })}
            {resultDims.width}×{resultDims.height}
            {t({ bn: ' পিক্সেল', en: ' px' })}
            {savedPercent > 0
              ? ` · ${t({ bn: 'সাশ্রয়: ', en: 'Saved: ' })}${savedPercent}%`
              : ` · ${t({ bn: 'আর ছোট হয়নি', en: 'No bytes saved' })}`}
            {qualityUsed !== null
              ? ` · ${t({ bn: 'মান: ', en: 'Quality: ' })}${Math.round(qualityUsed * 100)}%`
              : ''}
          </p>
          <p style={{ margin: '0 0 6px', fontSize: 15 }}>
            <strong>
              {t({ bn: 'অর্জিত আকার: ', en: 'Achieved size: ' })}
              {fmtBytes(newBytes)}
              {targetBytes !== null
                ? ` (${t({ bn: 'লক্ষ্য: ', en: 'target: ' })}${fmtBytes(targetBytes)})`
                : ''}
            </strong>
          </p>
          {targetMet === false && targetBytes !== null ? (
            <p style={{ margin: '0 0 6px', fontSize: 15, color: 'var(--danger, #b42318)' }}>
              {t({
                bn: `লক্ষ্য আকার ${fmtBytes(targetBytes)}-এর নিচে নামানো যায়নি — ${fmtBytes(newBytes)} পাওয়া গেছে, এটাই সবচেয়ে ছোট সংস্করণ।`,
                en: `The target size of ${fmtBytes(targetBytes)} could not be reached — ${fmtBytes(newBytes)} is the smallest version we could make.`,
              })}
            </p>
          ) : null}
          {targetMet === true && targetBytes !== null ? (
            <p style={{ margin: '0 0 6px', fontSize: 15 }}>
              {t({
                bn: `লক্ষ্য আকার ${fmtBytes(targetBytes)} অর্জিত হয়েছে।`,
                en: `Target size of ${fmtBytes(targetBytes)} reached.`,
              })}
            </p>
          ) : null}
          <img src={resultUrl} alt={t({ bn: 'ছোট করা ছবির প্রিভিউ', en: 'Preview of the compressed image' })} style={previewStyle} />
          <a ref={downloadRef} href={resultUrl} download={resultName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          {/* Ads rollout B3 (27 Nov 2026): this image download goes through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). */}
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
          <p style={noteStyle}>
            {t({
              bn: 'কতটা ছোট হবে তা ছবির ওপর নির্ভর করে — কোনো নির্দিষ্ট হার দেওয়ার প্রতিশ্রুতি দেওয়া হয় না।',
              en: 'How much smaller it gets depends on the image — no fixed saving is promised.',
            })}
          </p>
        </div>
      ) : null}
    </section>
  );
}
