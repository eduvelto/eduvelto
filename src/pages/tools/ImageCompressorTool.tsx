// Eduvelto — Image Compressor tool UI (100-Tools Project, Phase 2, Wave 3).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Images are downscaled and re-encoded via canvas. The UI reports
// the real before/after byte counts and never promises a ratio.
// Batch (18 Dec 2026, Phase 2 final): several images at once — the
// exact-KB target applies to each file separately — with per-file
// downloads plus one ZIP, progress, per-file honest errors and
// clear/reset. Stale results are invalidated on file/option change.
//
// REAL-DOM DEPS (important): the logic module's default loadImage
// resolves only { naturalWidth, naturalHeight } — a plain object a real
// canvas drawImage() cannot draw. So this component passes explicit
// deps whose loadImage resolves the REAL HTMLImageElement (which has
// naturalWidth/naturalHeight AND is a valid drawImage source), and a
// createCanvas backed by document.createElement('canvas').

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  assertImageFile,
  buildCompressedZip,
  compressImageBatch,
  isHeicImageFile,
  parseTargetBytes,
  IMAGE_COMPRESS_MAX_BATCH,
  IMAGE_COMPRESS_MAX_MB,
  IMAGE_TARGET_PRESETS_KB,
  type BatchCompressItem,
  type ImageDomDeps,
  type MinimalCanvas,
} from '../../lib/tools/imageCompressor';
import { localNum, usePasteFiles } from './imageToolShared';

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

const smallButtonStyle: CSSProperties = {
  minHeight: 36,
  padding: '6px 12px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  fontSize: 13,
  fontWeight: 600,
  cursor: 'pointer',
};

function fmtBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

/** Latin digits -> Bangla digits, for preset chip labels. */
function toBnDigits(n: number): string {
  return String(n).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]);
}

/** Real DOM deps: loadImage resolves the actual Image element. */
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

type CompressError = 'heic' | 'too-big' | 'not-image' | 'too-many' | 'bad-target' | 'failed' | null;

interface ResultRow extends BatchCompressItem {
  url: string | null;
}

export function ImageCompressorTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [outputType, setOutputType] = useState<'image/jpeg' | 'image/webp' | 'image/png'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [error, setError] = useState<CompressError>(null);
  const [rows, setRows] = useState<ResultRow[]>([]);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [zipBytes, setZipBytes] = useState(0);
  const rowRefs = useRef(new Map<string, HTMLAnchorElement>());
  const zipRef = useRef<HTMLAnchorElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const urlsRef = useRef<string[]>([]);
  const [dragOver, setDragOver] = useState(false);
  // Target-size mode (5 Dec 2026, pi7 model, owner order): the user
  // names the KB they need; the tool starts at the best quality and
  // only steps down as far as the target forces. In a batch the same
  // target applies to each image separately.
  const [targetEnabled, setTargetEnabled] = useState(false);
  const [targetValue, setTargetValue] = useState('');
  const [targetUnit, setTargetUnit] = useState<'KB' | 'MB'>('KB');

  function revokeAll(): void {
    urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = [];
  }

  function clearResult(): void {
    revokeAll();
    setRows([]);
    setZipUrl(null);
    setZipBytes(0);
  }

  useEffect(() => revokeAll, []);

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

  /** Add files to the batch; rejected ones get an honest error line
   *  while the accepted ones stay. */
  function addFiles(list: FileList | File[] | null): void {
    if (!list || list.length === 0) return;
    clearResult();
    const accepted: File[] = [];
    let problem: CompressError = null;
    for (const next of Array.from(list)) {
      if (isHeicImageFile(next)) {
        problem = 'heic';
        continue;
      }
      try {
        assertImageFile(next);
      } catch {
        problem = 'not-image';
        continue;
      }
      if (next.size > IMAGE_COMPRESS_MAX_MB * 1024 * 1024) {
        problem = 'too-big';
        continue;
      }
      accepted.push(next);
    }
    setFiles((prev) => {
      const merged = [...prev, ...accepted];
      if (merged.length > IMAGE_COMPRESS_MAX_BATCH) {
        setError('too-many');
        return merged.slice(0, IMAGE_COMPRESS_MAX_BATCH);
      }
      setError(problem);
      return merged;
    });
  }

  function removeFile(index: number): void {
    clearResult();
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }

  /** Clear/reset: back to the empty state, target and format included. */
  function handleClear(): void {
    clearResult();
    setFiles([]);
    setError(null);
    clearTarget();
    setTargetUnit('KB');
    setOutputType('image/jpeg');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  // Paste images anywhere on the tool: only when the clipboard
  // actually carries files, so pasting text into the target-size
  // input keeps working normally.
  usePasteFiles((pasted) => addFiles(pasted));

  async function handleCompress(): Promise<void> {
    if (files.length === 0) return;
    // A typed-but-invalid target must fail honestly, never silently
    // compress with no target and hand back oversized files.
    const target = targetEnabled ? parseTargetBytes(targetValue, targetUnit) : null;
    if (targetEnabled && target === null) {
      setError('bad-target');
      return;
    }
    setBusy(true);
    setError(null);
    clearResult();
    setProgress({ done: 0, total: files.length });
    try {
      // Option cut (P2-1, 7 Dec 2026): target KB + format only.
      // Target mode starts at the best quality (0.95) and steps down
      // only as far as the target forces; no-target mode uses the
      // old defaults (0.8, 1920 px), which are also the lib defaults.
      const items = await compressImageBatch(
        files,
        {
          quality: target === null ? 0.8 : 0.95,
          maxDimension: 1920,
          outputType,
          targetBytes: target,
        },
        realImageDeps(),
        (done, total) => setProgress({ done, total }),
      );
      const nextRows: ResultRow[] = items.map((item) => {
        const url = item.ok && item.result ? URL.createObjectURL(item.result.blob) : null;
        if (url) urlsRef.current.push(url);
        return { ...item, url };
      });
      setRows(nextRows);
      const okCount = nextRows.filter((r) => r.ok).length;
      if (okCount === 0) {
        setError(nextRows.some((r) => r.error === 'heic') ? 'heic' : 'failed');
      } else if (okCount > 1) {
        const zip = await buildCompressedZip(items);
        const url = URL.createObjectURL(zip);
        urlsRef.current.push(url);
        setZipBytes(zip.size);
        setZipUrl(url);
      }
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  const okRows = rows.filter((r) => r.ok && r.result);

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="image-compressor-title">
      <h2 id="image-compressor-title" style={{ fontSize: 19, color: 'var(--heading)', margin: '0 0 4px' }}>
        {t({ bn: 'ছবি ছোট করুন', en: 'Compress image' })}
      </h2>
      <p style={{ color: 'var(--muted)', fontSize: 14, margin: '0 0 14px' }}>
        {t({
          bn: 'এক বা একাধিক ছবি ছোট করে JPG/WebP-তে রূপান্তর করুন — প্রতিটি ছবির জন্য ২০, ৫০, ১০০, ২০০ KB বা নিজের মতো লক্ষ্য আকারে।',
          en: 'Shrink one or more images and convert them to JPG/WebP — each one to 20, 50, 100, 200 KB or your own custom target size.',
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
            bn: 'লক্ষ্য দিলে টুলটি সবচেয়ে ভালো মান থেকে শুরু করে মান কমিয়ে, প্রয়োজনে ছবির মাপও ছোট করে লক্ষ্যের নিচে আনার চেষ্টা করে — যতটুকু কমানো দরকার ততটুকুই কমায়। একাধিক ছবি দিলে একই লক্ষ্য প্রতিটি ছবির জন্য আলাদাভাবে প্রযোজ্য হয়। নিজের মতো আকার চাইলে ওপরে সংখ্যাটি লিখুন। কোনো ছবি লক্ষ্যে না পৌঁছালে তার সবচেয়ে ছোট সংস্করণটি দেওয়া হয় ও জানিয়ে দেওয়া হয়।',
            en: 'With a target, the tool starts from the best quality and lowers it — shrinking the image dimensions too when needed — to get under your target, only as far as necessary. With several images, the same target applies to each one separately. Type your own size above for a custom target. If an image cannot reach it, its smallest version is given and the result says so.',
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
            addFiles(e.dataTransfer.files);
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
            multiple
            onChange={(e) => addFiles(e.target.files)}
          />
          <p style={noteStyle}>
            {t({
              bn: `একসঙ্গে সর্বোচ্চ ${localNum(lang, IMAGE_COMPRESS_MAX_BATCH)}টি ছবি, প্রতিটি সর্বোচ্চ ${localNum(lang, IMAGE_COMPRESS_MAX_MB)} MB — ছবি টেনে এনে ছাড়তে বা পেস্টও (Ctrl+V) করতে পারেন।`,
              en: `Up to ${IMAGE_COMPRESS_MAX_BATCH} images at once, each at most ${IMAGE_COMPRESS_MAX_MB} MB — you can also drag & drop images here, or paste them (Ctrl+V).`,
            })}
          </p>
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
      {files.length > 0 ? (
        <div style={{ marginTop: 10 }}>
          <p style={noteStyle} role="status">
            {t({
              bn: `${localNum(lang, files.length)}টি ছবি বাছা হয়েছে`,
              en: `${files.length} image(s) chosen`,
            })}
          </p>
          <ul style={{ listStyle: 'none', padding: 0, margin: '8px 0 0', display: 'grid', gap: 6 }}>
            {files.map((f, i) => (
              <li
                key={`${f.name}-${f.size}-${i}`}
                style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, color: 'var(--heading)' }}
              >
                <span style={{ flex: 1, wordBreak: 'break-word' }}>
                  {f.name} — {fmtBytes(f.size)}
                </span>
                <button
                  type="button"
                  style={smallButtonStyle}
                  onClick={() => removeFile(i)}
                  disabled={busy}
                  aria-label={t({ bn: `${f.name} সরান`, en: `Remove ${f.name}` })}
                >
                  {t({ bn: 'সরান', en: 'Remove' })}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleCompress()} loading={busy} disabled={files.length === 0}>
          {t({ bn: 'ছোট করুন', en: 'Compress image' })}
        </Button>
        <button
          type="button"
          style={chipStyle(false)}
          onClick={handleClear}
          disabled={busy || (files.length === 0 && rows.length === 0 && !targetEnabled && !error)}
        >
          {t({ bn: 'মুছে আবার শুরু করুন', en: 'Clear / reset' })}
        </button>
      </div>
      {progress ? (
        <p style={noteStyle} role="status">
          {t({
            bn: `ছোট হচ্ছে: ${localNum(lang, progress.done)}/${localNum(lang, progress.total)}`,
            en: `Compressing: ${progress.done}/${progress.total}`,
          })}
        </p>
      ) : null}
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'heic'
            ? t({
                bn: 'HEIC ছবি এই টুলে চলে না — আগে HEIC to JPG টুল দিয়ে JPG করে নিন। বাকি ছবিগুলো রাখা হয়েছে।',
                en: 'HEIC images do not work in this tool — convert them to JPG first with the HEIC to JPG tool. Your other images were kept.',
              })
            : error === 'too-big'
              ? t({
                  bn: `একটি ছবি ${localNum(lang, IMAGE_COMPRESS_MAX_MB)} MB-এর বেশি — সেটি বাদ গেছে, বাকিগুলো রাখা হয়েছে।`,
                  en: `One image is over ${IMAGE_COMPRESS_MAX_MB} MB — it was skipped and the rest were kept.`,
                })
              : error === 'not-image'
                ? t({
                    bn: 'একটি ফাইল ছবি নয় — সেটি বাদ গেছে। JPG, PNG, WebP বা এ জাতীয় ছবি বাছুন।',
                    en: 'One file is not an image — it was skipped. Choose JPG, PNG, WebP or similar images.',
                  })
                : error === 'too-many'
                  ? t({
                      bn: `একসঙ্গে সর্বোচ্চ ${localNum(lang, IMAGE_COMPRESS_MAX_BATCH)}টি ছবি রাখা হয়েছে — বাকিগুলো বাদ গেছে।`,
                      en: `Only the first ${IMAGE_COMPRESS_MAX_BATCH} images were kept — the rest were skipped.`,
                    })
                  : error === 'bad-target'
                    ? t({
                        bn: 'লক্ষ্য আকার ঠিকমতো লিখুন — যেমন ২০, ৫০, ১০০ বা ২০০ KB।',
                        en: 'Enter a valid target size — for example 20, 50, 100 or 200 KB.',
                      })
                    : t({
                        bn: 'ছবিগুলো ছোট করা যায়নি — ফাইলগুলো নষ্ট বা অসমর্থিত ধরনের হতে পারে।',
                        en: 'Could not compress these images — they may be corrupt or in an unsupported format.',
                      })}
        </p>
      ) : null}
      {rows.length > 0 && okRows.length > 0 ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({
                bn: `তৈরি হয়েছে: ${localNum(lang, okRows.length)}টি ছবি`,
                en: `Ready: ${okRows.length} image(s)`,
              })}
              {rows.length > okRows.length
                ? t({
                    bn: ` (${localNum(lang, rows.length - okRows.length)}টি হয়নি)`,
                    en: ` (${rows.length - okRows.length} failed)`,
                  })
                : ''}
            </strong>
          </p>
          {zipUrl ? (
            <div style={{ marginBottom: 12 }}>
              <p style={{ margin: '0 0 6px', fontSize: 15 }}>
                {t({ bn: 'সব ছবি একসঙ্গে (ZIP): ', en: 'All images together (ZIP): ' })}
                {fmtBytes(zipBytes)}
              </p>
              <a ref={zipRef} href={zipUrl} download="compressed-images.zip" style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
              {/* Ads rollout B3 (27 Nov 2026): downloads go through RewardedAdButton (15s) — Free Download is live, the 15s Unlock stays disabled until AdSense approval (never a fake timer). */}
              <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => zipRef.current?.click()} />
            </div>
          ) : null}
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
            {rows.map((row, i) => (
              <li
                key={`${row.inputName}-${i}`}
                style={{ border: '1px solid var(--line)', borderRadius: 8, padding: '10px 12px', background: 'var(--surface)' }}
              >
                {row.ok && row.result && row.url ? (
                  <>
                    <p style={{ margin: '0 0 6px', fontSize: 15, wordBreak: 'break-word' }}>
                      <strong>{row.outputName}</strong>
                    </p>
                    <p style={{ margin: '0 0 6px', fontSize: 15 }}>
                      {t({ bn: 'আগে: ', en: 'Before: ' })}
                      {fmtBytes(row.result.originalBytes)}
                      {' · '}
                      {t({ bn: 'পরে: ', en: 'After: ' })}
                      {fmtBytes(row.result.newBytes)}
                      {' · '}
                      {t({ bn: 'আকার: ', en: 'Size: ' })}
                      {localNum(lang, row.result.width)}×{localNum(lang, row.result.height)}
                      {t({ bn: ' পিক্সেল', en: ' px' })}
                      {row.result.savedPercent > 0
                        ? ` · ${t({ bn: 'সাশ্রয়: ', en: 'Saved: ' })}${localNum(lang, row.result.savedPercent)}%`
                        : ` · ${t({ bn: 'আর ছোট হয়নি', en: 'No bytes saved' })}`}
                      {row.result.qualityUsed !== null
                        ? ` · ${t({ bn: 'মান: ', en: 'Quality: ' })}${localNum(lang, Math.round(row.result.qualityUsed * 100))}%`
                        : ''}
                    </p>
                    <p style={{ margin: '0 0 6px', fontSize: 15 }}>
                      <strong>
                        {t({ bn: 'অর্জিত আকার: ', en: 'Achieved size: ' })}
                        {fmtBytes(row.result.newBytes)}
                        {row.result.targetBytes !== null
                          ? ` (${t({ bn: 'লক্ষ্য: ', en: 'target: ' })}${fmtBytes(row.result.targetBytes)})`
                          : ''}
                      </strong>
                    </p>
                    {row.result.targetMet === false && row.result.targetBytes !== null ? (
                      <p style={{ margin: '0 0 6px', fontSize: 15, color: 'var(--danger, #b42318)' }}>
                        {t({
                          bn: `লক্ষ্য আকার ${fmtBytes(row.result.targetBytes)}-এর নিচে নামানো যায়নি — ${fmtBytes(row.result.newBytes)} পাওয়া গেছে, এটাই সবচেয়ে ছোট সংস্করণ।`,
                          en: `The target size of ${fmtBytes(row.result.targetBytes)} could not be reached — ${fmtBytes(row.result.newBytes)} is the smallest version we could make.`,
                        })}
                      </p>
                    ) : null}
                    {row.result.targetMet === true && row.result.targetBytes !== null ? (
                      <p style={{ margin: '0 0 6px', fontSize: 15 }}>
                        {t({
                          bn: `লক্ষ্য আকার ${fmtBytes(row.result.targetBytes)} অর্জিত হয়েছে।`,
                          en: `Target size of ${fmtBytes(row.result.targetBytes)} reached.`,
                        })}
                      </p>
                    ) : null}
                    {rows.length === 1 ? (
                      <img src={row.url} alt={t({ bn: 'ছোট করা ছবির প্রিভিউ', en: 'Preview of the compressed image' })} style={previewStyle} />
                    ) : null}
                    <a
                      ref={(el) => {
                        if (el) rowRefs.current.set(row.outputName, el);
                      }}
                      href={row.url}
                      download={row.outputName}
                      style={{ display: 'none' }}
                      aria-hidden="true"
                      tabIndex={-1}
                    />
                    <RewardedAdButton
                      lang={lang}
                      durationSeconds={15}
                      onFreeDownload={() => rowRefs.current.get(row.outputName)?.click()}
                    />
                  </>
                ) : (
                  <p style={{ margin: 0, fontSize: 14, wordBreak: 'break-word' }}>
                    {row.inputName} —{' '}
                    {row.error === 'heic'
                      ? t({
                          bn: 'HEIC ছবি — আগে HEIC to JPG টুল দিয়ে JPG করে নিন।',
                          en: 'HEIC image — convert it to JPG first with the HEIC to JPG tool.',
                        })
                      : row.error === 'too-big'
                        ? t({
                            bn: `ছবিটি ${localNum(lang, IMAGE_COMPRESS_MAX_MB)} MB-এর বেশি।`,
                            en: `The image is over ${IMAGE_COMPRESS_MAX_MB} MB.`,
                          })
                        : row.error === 'not-image'
                          ? t({ bn: 'এটি ছবির ফাইল নয়।', en: 'This is not an image file.' })
                          : t({
                              bn: 'ছোট করা যায়নি — ফাইলটি নষ্ট বা অসমর্থিত ধরনের হতে পারে।',
                              en: 'Could not compress — the file may be corrupt or in an unsupported format.',
                            })}
                  </p>
                )}
              </li>
            ))}
          </ul>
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
