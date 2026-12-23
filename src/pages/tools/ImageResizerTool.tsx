// Eduvelto — Image Resizer tool UI (100-Tools Project, Phase 2, Wave 3).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Resizing is canvas-based. Presets: Teletalk photo 300×300, Teletalk signature
// 300×80, Passport 600×600. HEIC is NOT supported yet (no converter) —
// a .heic file gets an honest "not supported yet" message.
//
// REAL-DOM DEPS (important): the logic module's default loadImage
// resolves only { naturalWidth, naturalHeight } — a plain object a real
// canvas drawImage() cannot draw. So this component passes explicit
// deps whose loadImage resolves the REAL HTMLImageElement (which has
// naturalWidth/naturalHeight AND is a valid drawImage source), and a
// createCanvas backed by document.createElement('canvas').
// Real-browser canvas encoding itself was not verified in Node (no DOM
// there) — a live-browser encode check is still owed before ship.
//
// Depth batch 3 (17 Dec 2026): source dimensions/size + original
// preview, percentage scaling, output format (JPG/PNG/WebP) + quality,
// planned-output preview, before/after sizes, drag-drop/paste,
// remove-file, stale-result invalidation, Bangla-digit text inputs.

import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  IMAGE_RESIZE_PRESETS,
  MAX_RESIZE_PX,
  computePercentDimensions,
  computeResizeDimensions,
  resizeImageDetailed,
  resizedFileName,
  type ImageResizePresetName,
} from '../../lib/tools/imageResizer';
import { normalizeBanglaDigits } from '../../lib/tools/pdfSplitter';
import {
  assertImageFile,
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
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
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

const errorStyle: CSSProperties = {
  marginTop: 14,
  color: '#b3261e',
  fontSize: 14,
};

const presetButtonStyle: CSSProperties = {
  minHeight: 44,
  padding: '8px 14px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
};

const previewStyle: CSSProperties = {
  display: 'block',
  maxWidth: '100%',
  maxHeight: 320,
  marginTop: 12,
  borderRadius: 8,
  border: '1px solid var(--line)',
};

const PRESETS: { name: ImageResizePresetName; bn: string; en: string }[] = [
  { name: 'teletalkPhoto', bn: 'টেলিটক ছবি (৩০০×৩০০)', en: 'Teletalk photo (300×300)' },
  { name: 'teletalkSignature', bn: 'টেলিটক স্বাক্ষর (৩০০×৮০)', en: 'Teletalk signature (300×80)' },
  { name: 'passport', bn: 'পাসপোর্ট ছবি (৬০০×৬০০)', en: 'Passport photo (600×600)' },
];

/** HEIC/HEIF is not supported yet (no converter) — fail honestly, never pretend. */
function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

type OutputType = 'image/jpeg' | 'image/png' | 'image/webp';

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
function realImageDeps(): ImageDomDeps {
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
            new Error('Could not decode this image — it may be corrupt, HEIC (not supported yet), or in an unsupported format'),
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

export function ImageResizerTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState('300');
  const [height, setHeight] = useState('300');
  const [lockAspect, setLockAspect] = useState(true);
  const [dontEnlarge, setDontEnlarge] = useState(true);
  const [targetEnabled, setTargetEnabled] = useState(false);
  const [targetKb, setTargetKb] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const [resultDims, setResultDims] = useState<{ width: number; height: number } | null>(null);
  const [resultTargetMet, setResultTargetMet] = useState<boolean | null>(null);
  const [resultTargetKb, setResultTargetKb] = useState<number | null>(null);
  const [resultDeliveredOriginal, setResultDeliveredOriginal] = useState(false);
  const [resultSize, setResultSize] = useState<number | null>(null);
  // True right after a preset click: the output must be exactly the
  // preset pixels (job forms reject other sizes), so lock-aspect,
  // don't-enlarge and never-bigger are all off until the user edits.
  const [exactPreset, setExactPreset] = useState(false);
  const [sourceDims, setSourceDims] = useState<{ width: number; height: number } | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [scaleMode, setScaleMode] = useState<'pixels' | 'percent'>('pixels');
  const [percent, setPercent] = useState('50');
  const [outputType, setOutputType] = useState<OutputType>('image/jpeg');
  const [qualityPct, setQualityPct] = useState(90);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function clearResult(): void {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl(null);
    setResultDims(null);
    setResultTargetMet(null);
    setResultTargetKb(null);
    setResultDeliveredOriginal(false);
    setResultSize(null);
  }

  // Any setting change makes a previous result stale.
  function invalidate(): void {
    clearResult();
    setError(null);
  }

  function handleFileChange(next: File | null): void {
    clearResult();
    setError(null);
    if (sourceUrl) URL.revokeObjectURL(sourceUrl);
    setSourceUrl(null);
    setSourceDims(null);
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
    setFile(next);
    setSourceUrl(URL.createObjectURL(next));
    // Read the real source size for the before/after display,
    // percentage scaling and the planned-output preview.
    void realImageDeps()
      .loadImage!(next)
      .then((img) => setSourceDims({ width: img.naturalWidth, height: img.naturalHeight }))
      .catch(() => setError('failed'));
  }

  function applyPreset(name: ImageResizePresetName): void {
    const preset = IMAGE_RESIZE_PRESETS[name];
    setWidth(String(preset.width));
    setHeight(String(preset.height));
    // A preset promises exact pixels: with lock-aspect on, a Teletalk
    // 300x300 photo preset on an 800x600 photo gave 300x225.
    setLockAspect(false);
    setDontEnlarge(false);
    setExactPreset(true);
    setScaleMode('pixels');
    invalidate();
  }

  async function handleResize(): Promise<void> {
    if (!file) return;
    let targetWidth: number;
    let targetHeight: number;
    if (scaleMode === 'percent') {
      const pct = Number(normalizeBanglaDigits(percent));
      if (!sourceDims || !Number.isFinite(pct) || pct <= 0) {
        setError('bad-percent');
        return;
      }
      try {
        const dims = computePercentDimensions(sourceDims.width, sourceDims.height, pct);
        targetWidth = dims.width;
        targetHeight = dims.height;
      } catch {
        setError('bad-percent');
        return;
      }
    } else {
      targetWidth = Number(normalizeBanglaDigits(width));
      targetHeight = Number(normalizeBanglaDigits(height));
      if (
        !Number.isInteger(targetWidth) || targetWidth < 1 || targetWidth > MAX_RESIZE_PX ||
        !Number.isInteger(targetHeight) || targetHeight < 1 || targetHeight > MAX_RESIZE_PX
      ) {
        setError('bad-size');
        return;
      }
    }
    const targetKbCheck = Number(normalizeBanglaDigits(targetKb));
    if (targetEnabled && (!Number.isFinite(targetKbCheck) || targetKbCheck <= 0)) {
      setError('bad-target');
      return;
    }
    setBusy(true);
    setError(null);
    clearResult();
    try {
      const targetKbValue = Number(normalizeBanglaDigits(targetKb));
      const targetBytes =
        targetEnabled && Number.isFinite(targetKbValue) && targetKbValue > 0
          ? Math.floor(targetKbValue * 1024)
          : null;
      const result = await resizeImageDetailed(
        file,
        {
          width: targetWidth,
          height: targetHeight,
          // Percentage scaling already keeps the ratio exactly.
          lockAspectRatio: scaleMode === 'pixels' ? lockAspect : false,
          outputType,
          quality: qualityPct / 100,
          targetBytes: targetBytes ?? undefined,
          dontEnlarge: scaleMode === 'pixels' ? dontEnlarge : false,
          // Never deliver the original instead when the user asked for
          // exact preset pixels or a different output format.
          neverBigger: !exactPreset && file.type === outputType,
          // A preset + KB target must keep the exact pixels (300x300
          // photo / 300x80 signature): quality drops, size does not.
          exactDimensions: exactPreset,
        },
        realImageDeps(),
      );
      setSourceDims({ width: result.sourceWidth, height: result.sourceHeight });
      setResultDims({ width: result.width, height: result.height });
      setResultTargetMet(result.targetMet);
      setResultTargetKb(targetBytes === null ? null : targetKbValue);
      setResultDeliveredOriginal(result.deliveredOriginal);
      setResultSize(result.blob.size);
      setResultUrl(URL.createObjectURL(result.blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  // Planned output size from the current settings (before resizing).
  let plannedDims: { width: number; height: number } | null = null;
  if (sourceDims) {
    try {
      plannedDims =
        scaleMode === 'percent'
          ? computePercentDimensions(
              sourceDims.width,
              sourceDims.height,
              Number(normalizeBanglaDigits(percent)),
            )
          : computeResizeDimensions(sourceDims.width, sourceDims.height, {
              width: Number(normalizeBanglaDigits(width)),
              height: Number(normalizeBanglaDigits(height)),
              lockAspectRatio: lockAspect,
              dontEnlarge,
            });
    } catch {
      plannedDims = null;
    }
  }

  return (
    <section
      className="ev-card"
      style={cardStyle}
      aria-labelledby="image-resizer-title"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        const dropped = e.dataTransfer.files?.[0];
        if (dropped) handleFileChange(dropped);
      }}
      onPaste={(e) => {
        const pasted = e.clipboardData.files?.[0];
        if (pasted) handleFileChange(pasted);
      }}
    >
      <h2 id="image-resizer-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 4px' }}>
        {t({ bn: 'ছবির আকার বদলান', en: 'Resize image' })}
      </h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 14px' }}>
        {t({
          bn: 'ছবির প্রস্থ ও উচ্চতা বা শতাংশে আকার বদলান — চাকরির আবেদনের ছবি ও স্বাক্ষরের মাপ আগে থেকে দেওয়া আছে। ছবি টেনে ছাড়া বা পেস্টও করা যায়।',
          en: 'Change an image’s width and height, or scale by percentage — job-application photo and signature sizes are preset. You can also drag-and-drop or paste an image.',
        })}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        {PRESETS.map((preset) => (
          <button
            key={preset.name}
            type="button"
            style={presetButtonStyle}
            onClick={() => applyPreset(preset.name)}
          >
            {t({ bn: preset.bn, en: preset.en })}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }} role="group" aria-label={t({ bn: 'আকার বদলের ধরন', en: 'Resize by' })}>
        {(
          [
            { value: 'pixels', bn: 'পিক্সেল দিয়ে', en: 'By pixels' },
            { value: 'percent', bn: 'শতাংশ দিয়ে', en: 'By percentage' },
          ] as const
        ).map((m) => (
          <button
            key={m.value}
            type="button"
            style={{
              ...presetButtonStyle,
              background: scaleMode === m.value ? 'var(--teal-deep)' : 'var(--surface)',
              color: scaleMode === m.value ? '#fff' : 'var(--heading)',
            }}
            aria-pressed={scaleMode === m.value}
            onClick={() => { setScaleMode(m.value); setExactPreset(false); invalidate(); }}
          >
            {t({ bn: m.bn, en: m.en })}
          </button>
        ))}
      </div>
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="img-resize-file">
            {t({ bn: 'ছবির ফাইল', en: 'Image file' })}
          </label>
          <input
            ref={fileInputRef}
            id="img-resize-file"
            style={inputStyle}
            type="file"
            accept="image/*"
            onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
          />
        </div>
        {scaleMode === 'percent' ? (
          <div>
            <label style={labelStyle} htmlFor="img-resize-percent">
              {t({ bn: 'শতাংশ (%)', en: 'Percentage (%)' })}
            </label>
            <input
              id="img-resize-percent"
              style={inputStyle}
              type="text"
              inputMode="decimal"
              value={percent}
              onChange={(e) => { setPercent(e.target.value); setExactPreset(false); invalidate(); }}
              placeholder="50"
            />
            <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              {t({
                bn: '৫০ মানে অর্ধেক আকার, ১৫০ মানে দেড় গুণ। অনুপাত ঠিক থাকে।',
                en: '50 means half size, 150 means one-and-a-half times. The ratio is kept.',
              })}
            </p>
          </div>
        ) : null}
        {scaleMode === 'pixels' ? (
        <>
        <div>
          <label style={labelStyle} htmlFor="img-resize-width">
            {t({ bn: 'প্রস্থ (পিক্সেল)', en: 'Width (pixels)' })}
          </label>
          <input
            id="img-resize-width"
            style={inputStyle}
            type="text"
            inputMode="numeric"
            value={width}
            onChange={(e) => { setWidth(e.target.value); setExactPreset(false); invalidate(); }}
            placeholder="300"
          />
        </div>
        <div>
          <label style={labelStyle} htmlFor="img-resize-height">
            {t({ bn: 'উচ্চতা (পিক্সেল)', en: 'Height (pixels)' })}
          </label>
          <input
            id="img-resize-height"
            style={inputStyle}
            type="text"
            inputMode="numeric"
            value={height}
            onChange={(e) => { setHeight(e.target.value); setExactPreset(false); invalidate(); }}
            placeholder="300"
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 4 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44 }}>
            <input
              type="checkbox"
              checked={lockAspect}
              onChange={(e) => { setLockAspect(e.target.checked); setExactPreset(false); invalidate(); }}
            />
            {t({ bn: 'অনুপাত ঠিক রাখুন', en: 'Keep aspect ratio' })}
          </label>
        </div>
        </>
        ) : null}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 14 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44 }}>
          <input
            type="checkbox"
            checked={dontEnlarge}
            onChange={(e) => { setDontEnlarge(e.target.checked); setExactPreset(false); invalidate(); }}
          />
          {t({ bn: 'ছোট ছবি বড় করবেন না', en: 'Don’t enlarge small images' })}
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44 }}>
          <input
            type="checkbox"
            checked={targetEnabled}
            onChange={(e) => { setTargetEnabled(e.target.checked); invalidate(); }}
          />
          {t({ bn: 'লক্ষ্য আকার (KB)', en: 'Target size (KB)' })}
        </label>
        {targetEnabled ? (
          <input
            id="img-resize-target"
            style={{ ...inputStyle, width: 140 }}
            type="text"
            inputMode="numeric"
            value={targetKb}
            onChange={(e) => { setTargetKb(e.target.value); invalidate(); }}
            placeholder="100"
            aria-label={t({ bn: 'লক্ষ্য আকার (KB)', en: 'Target size (KB)' })}
          />
        ) : null}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 14, alignItems: 'flex-end' }}>
        <div>
          <label style={labelStyle} htmlFor="img-resize-format">
            {t({ bn: 'আউটপুট ফরম্যাট', en: 'Output format' })}
          </label>
          <select
            id="img-resize-format"
            style={{ ...inputStyle, width: 160 }}
            value={outputType}
            onChange={(e) => { setOutputType(e.target.value as OutputType); invalidate(); }}
          >
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
            <option value="image/webp">WebP</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="img-resize-quality">
            {t({ bn: 'মান (quality)', en: 'Quality' })}: {qualityPct}%
          </label>
          <input
            id="img-resize-quality"
            type="range"
            min="50"
            max="100"
            step="5"
            value={qualityPct}
            disabled={outputType === 'image/png'}
            onChange={(e) => { setQualityPct(Number(e.target.value)); invalidate(); }}
            style={{ minHeight: 44, width: 180 }}
          />
        </div>
      </div>
      <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--muted)' }}>
        {outputType === 'image/png'
          ? t({
              bn: 'PNG-তে মানের স্লাইডার কাজ করে না; স্বচ্ছ পটভূমি থাকে।',
              en: 'The quality slider does not apply to PNG; transparency is kept.',
            })
          : outputType === 'image/jpeg'
            ? t({
                bn: 'JPG-তে স্বচ্ছ পটভূমি থাকে না। মান বেশি হলে ফাইল বড় হয়।',
                en: 'JPG does not keep a transparent background. Higher quality means a larger file.',
              })
            : t({
                bn: 'WebP-তে স্বচ্ছ পটভূমি থাকে। মান বেশি হলে ফাইল বড় হয়।',
                en: 'WebP keeps a transparent background. Higher quality means a larger file.',
              })}
      </p>
      {file && sourceDims ? (
        <div style={{ marginTop: 14 }} role="status">
          <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
            {t({ bn: 'আসল ছবি: ', en: 'Original: ' })}
            {file.name}
            {' · '}
            {sourceDims.width}×{sourceDims.height}
            {t({ bn: ' পিক্সেল', en: ' px' })}
            {' · '}
            {formatSize(file.size)}
            {plannedDims ? (
              <>
                {' → '}
                {t({ bn: 'নতুন আকার হবে ', en: 'new size will be ' })}
                {plannedDims.width}×{plannedDims.height}
                {t({ bn: ' পিক্সেল', en: ' px' })}
              </>
            ) : null}
          </p>
          {sourceUrl ? (
            <img src={sourceUrl} alt={t({ bn: 'আসল ছবির প্রিভিউ', en: 'Preview of the original image' })} style={{ ...previewStyle, maxHeight: 200 }} />
          ) : null}
        </div>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleResize()} loading={busy} disabled={!file}>
          {t({ bn: 'আকার বদলান', en: 'Resize image' })}
        </Button>
        {file ? (
          <Button
            variant="outline"
            onClick={() => {
              handleFileChange(null);
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
          >
            {t({ bn: 'ছবি সরান', en: 'Remove image' })}
          </Button>
        ) : null}
      </div>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'heic'
            ? t({
                bn: 'HEIC ছবি এখনো সমর্থিত নয় — JPG বা PNG ছবি বাছুন।',
                en: 'HEIC images are not supported yet — choose a JPG or PNG image.',
              })
            : error === 'not-image'
              ? t({ bn: 'একটি ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose an image file (JPG, PNG, WebP or similar).' })
              : error === 'bad-size'
                ? t({ bn: 'সঠিক প্রস্থ ও উচ্চতা দিন — দুটোই ১ থেকে ৮০০০ পিক্সেলের মধ্যে পূর্ণ সংখ্যা হতে হবে।', en: 'Enter a valid width and height — both must be whole numbers between 1 and 8000 pixels.' })
              : error === 'bad-percent'
                ? t({ bn: 'শতাংশ ঠিক নেই — ০-এর বেশি সংখ্যা দিন (যেমন 50 বা ৫০), আর ফলাফল ৮০০০ পিক্সেলের বেশি হতে পারবে না।', en: 'The percentage is not valid — enter a number above 0 (e.g. 50), and the result may not exceed 8000 pixels per side.' })
              : error === 'bad-target'
                ? t({ bn: 'লক্ষ্য আকার ঠিক নেই — ০-এর বেশি KB দিন (যেমন 100), অথবা লক্ষ্য আকারের টিক তুলে দিন।', en: 'The target size is not valid — enter a KB value above 0 (e.g. 100), or untick the target size.' })
                : t({ bn: 'ছবির আকার বদলানো যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not resize this image — it may be corrupt or in an unsupported format.' })}
        </p>
      ) : null}
      {resultUrl && resultDims ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'ফলাফল: ', en: 'Result: ' })}
              {resultDeliveredOriginal && file ? file.name : file ? resizedFileName(file.name, outputType) : ''}
              {' · '}
              {sourceDims && file
                ? `${sourceDims.width}×${sourceDims.height} (${formatSize(file.size)}) → `
                : ''}
              {resultDims.width}×{resultDims.height}
              {t({ bn: ' পিক্সেল', en: ' px' })}
              {resultSize !== null ? ` · ${formatSize(resultSize)}` : null}
            </strong>
          </p>
          {resultDeliveredOriginal ? (
            <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--muted)' }}>
              {t({
                bn: 'ছোট করলে ফাইলটি বড় হয়ে যেত, তাই আসল ফাইলটিই দেওয়া হয়েছে।',
                en: 'Resizing would have made the file bigger, so the original file was delivered instead.',
              })}
            </p>
          ) : null}
          {resultTargetMet === true && resultTargetKb !== null ? (
            <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--muted)' }}>
              {t({
                bn: `লক্ষ্য আকার ${resultTargetKb} KB অর্জিত হয়েছে।`,
                en: `Target size ${resultTargetKb} KB reached.`,
              })}
            </p>
          ) : null}
          {resultTargetMet === false && resultTargetKb !== null ? (
            <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--muted)' }}>
              {t({
                bn: `লক্ষ্য আকার ${resultTargetKb} KB-এর নিচে নামানো যায়নি — এটাই সবচেয়ে ছোট সংস্করণ।`,
                en: `Could not reach the ${resultTargetKb} KB target — this is the smallest version.`,
              })}
            </p>
          ) : null}
          {scaleMode === 'pixels' && lockAspect && !resultDeliveredOriginal ? (
            <p style={{ margin: '0 0 6px', fontSize: 14, color: 'var(--muted)' }}>
              {t({
                bn: 'অনুপাত ঠিক রাখা হয়েছে — ছবিটি দেওয়া বাক্সের ভেতরে ফিট করা হয়েছে, টেনে বড় করা হয়নি।',
                en: 'Aspect ratio kept — the image was fitted inside the box, not stretched.',
              })}
            </p>
          ) : null}
          <img src={resultUrl} alt={t({ bn: 'আকার বদলানো ছবির প্রিভিউ', en: 'Preview of the resized image' })} style={previewStyle} />
          <a ref={downloadRef} href={resultUrl} download={resultDeliveredOriginal && file ? file.name : file ? resizedFileName(file.name, outputType) : 'resized.jpg'} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          {/* Ads rollout B3 (27 Nov 2026): this image download goes through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). */}
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </section>
  );
}
