// Eduvelto — Join multiple images tool UI (pi7 image-tools build, 5 Dec 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Joins 2–6 images into one strip via canvas.
// Depth-4 (17 Dec 2026): images can be added in more than one pick,
// removed and reordered one by one; drag/drop + paste; clear/reset;
// stale-result invalidation; gap accepts Bangla digits; WebP +
// quality choice; empty-MIME acceptance; honest HEIC error;
// before (total) / after sizes.

import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { renderJoinedImages, JOIN_MIN_IMAGES, JOIN_MAX_IMAGES, type JoinDirection } from '../../lib/tools/joinImages';
import { formatBytes } from '../../lib/tools/imageCanvas';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import type { ImageMime } from '../../lib/tools/imageConvert';
import { ToolSection } from './eduToolUi';
import {
  inputStyle, labelStyle, gridStyle, noteStyle, errorStyle, resultStyle,
  Tile, tileGridStyle, PrivacyNote, isOverLimit, previewStyle,
} from './toolShared';
import {
  ClearButton, DropArea, isAcceptedImage, isHeicLike,
  imageOutputName, localNum, QualityField, usePasteFiles,
} from './imageToolShared';

type JoinError = 'too-many' | 'too-few' | 'not-image' | 'heic' | 'too-big' | 'bad-gap' | 'failed' | null;

const smallButtonStyle = {
  minWidth: 44,
  minHeight: 44,
  padding: '6px 10px',
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  color: 'var(--heading)',
  fontWeight: 600,
  cursor: 'pointer',
} as const;

export function JoinImagesTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [direction, setDirection] = useState<JoinDirection>('horizontal');
  const [gap, setGap] = useState('8');
  const [background, setBackground] = useState('#ffffff');
  const [outputType, setOutputType] = useState<ImageMime>('image/jpeg');
  const [quality, setQuality] = useState(0.92);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<JoinError>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [result, setResult] = useState<{ bytes: number; width: number; height: number; count: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function invalidate(): void {
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setResult(null);
  }

  /** Append picked images to the current list (up to the max). */
  function addFiles(picked: File[]): void {
    if (picked.length === 0) return;
    invalidate();
    setError(null);
    if (picked.some((f) => isHeicLike(f))) { setError('heic'); return; }
    if (picked.some((f) => !isAcceptedImage(f))) { setError('not-image'); return; }
    if (picked.some((f) => isOverLimit(f))) { setError('too-big'); return; }
    if (files.length + picked.length > JOIN_MAX_IMAGES) { setError('too-many'); return; }
    setFiles([...files, ...picked]);
  }

  usePasteFiles(addFiles);

  function removeFile(index: number): void {
    invalidate();
    setError(null);
    setFiles(files.filter((_, i) => i !== index));
  }

  function moveFile(index: number, delta: -1 | 1): void {
    const target = index + delta;
    if (target < 0 || target >= files.length) return;
    invalidate();
    const next = [...files];
    [next[index], next[target]] = [next[target], next[index]];
    setFiles(next);
  }

  function handleClear(): void {
    invalidate();
    setError(null);
    setFiles([]);
    setDirection('horizontal');
    setGap('8');
    setBackground('#ffffff');
    setOutputType('image/jpeg');
    setQuality(0.92);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleJoin(): Promise<void> {
    if (files.length < JOIN_MIN_IMAGES) {
      setError('too-few');
      return;
    }
    const gapPx = parseLocalizedNumber(gap);
    if (gapPx === null || gapPx < 0 || gapPx > 100) {
      setError('bad-gap');
      return;
    }
    setBusy(true);
    setError(null);
    invalidate();
    try {
      const out = await renderJoinedImages(files, {
        direction,
        gap: Math.round(gapPx),
        background,
        outputType,
        quality,
      });
      setResult({ bytes: out.blob.size, width: out.width, height: out.height, count: files.length });
      setResultUrl(URL.createObjectURL(out.blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const ext = outputType === 'image/png' ? 'png' : outputType === 'image/webp' ? 'webp' : 'jpg';
  const downloadName = files.length > 0 ? imageOutputName(files[0].name, '-joined', ext) : `joined-images.${ext}`;
  const totalBytes = files.reduce((sum, f) => sum + f.size, 0);

  return (
    <ToolSection
      id="join-images-title"
      titleBn="একাধিক ছবি জোড়া দিন"
      titleEn="Join multiple images"
      descBn="২ থেকে ৬টি ছবি পাশাপাশি বা উপর-নিচে এক ফাইলে জোড়া দিন।"
      descEn="Join 2 to 6 images into one file, side by side or stacked."
    >
      <div style={gridStyle}>
        <DropArea multiple onFiles={addFiles}>
          <label style={labelStyle} htmlFor="join-images-files">{t({ bn: 'ছবির ফাইল (২–৬টি)', en: 'Image files (2–6)' })}</label>
          <input
            id="join-images-files"
            ref={fileInputRef}
            style={inputStyle}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              addFiles(Array.from(e.target.files ?? []));
              // Reset so the same files can be picked again to append.
              e.target.value = '';
            }}
          />
        </DropArea>
        <div>
          <label style={labelStyle} htmlFor="join-images-direction">{t({ bn: 'জোড়ার দিক', en: 'Join direction' })}</label>
          <select id="join-images-direction" style={inputStyle} value={direction} onChange={(e) => { invalidate(); setDirection(e.target.value as JoinDirection); }}>
            <option value="horizontal">{t({ bn: 'পাশাপাশি (আড়াআড়ি)', en: 'Side by side (horizontal)' })}</option>
            <option value="vertical">{t({ bn: 'উপর-নিচে (খাড়া)', en: 'Stacked (vertical)' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="join-images-gap">{t({ bn: 'ছবির মাঝে ফাঁক (পিক্সেল)', en: 'Gap between images (pixels)' })}</label>
          <input
            id="join-images-gap"
            style={inputStyle}
            type="text"
            inputMode="numeric"
            value={gap}
            onChange={(e) => { invalidate(); setGap(e.target.value); }}
            aria-describedby="join-images-gap-hint"
          />
          <p id="join-images-gap-hint" style={noteStyle}>
            {t({ bn: '০ থেকে ১০০ — বাংলা সংখ্যাও চলবে।', en: '0 to 100 — Bangla digits work too.' })}
          </p>
        </div>
        <div>
          <label style={labelStyle} htmlFor="join-images-bg">{t({ bn: 'পটভূমির রং', en: 'Background colour' })}</label>
          <input id="join-images-bg" style={{ ...inputStyle, padding: 6, height: 44 }} type="color" value={background} onChange={(e) => { invalidate(); setBackground(e.target.value); }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="join-images-output">{t({ bn: 'ডাউনলোডের ধরন', en: 'Download format' })}</label>
          <select id="join-images-output" style={inputStyle} value={outputType} onChange={(e) => { invalidate(); setOutputType(e.target.value as ImageMime); }}>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
            <option value="image/webp">WebP</option>
          </select>
          {outputType !== 'image/png' ? (
            <QualityField id="join-images-quality" quality={quality} onChange={(q) => { invalidate(); setQuality(q); }} />
          ) : null}
        </div>
      </div>
      {files.length > 0 ? (
        <div style={{ marginTop: 12 }}>
          <p style={noteStyle} role="status">
            {t({ bn: 'বাছা ছবি: ', en: 'Chosen images: ' })}
            {localNum(lang, files.length)}
            {' · '}
            {t({ bn: 'মোট আকার: ', en: 'Total size: ' })}
            {formatBytes(totalBytes)}
          </p>
          <ol style={{ margin: '8px 0 0', paddingLeft: 20 }}>
            {files.map((f, i) => (
              <li key={`${f.name}-${f.size}-${i}`} style={{ marginBottom: 6 }}>
                <span style={{ fontSize: 14, color: 'var(--heading)' }}>
                  {f.name} — {formatBytes(f.size)}
                </span>{' '}
                <button
                  type="button"
                  style={smallButtonStyle}
                  disabled={i === 0}
                  onClick={() => moveFile(i, -1)}
                  aria-label={t({ bn: `${f.name} আগে নিন`, en: `Move ${f.name} earlier` })}
                >
                  ↑
                </button>{' '}
                <button
                  type="button"
                  style={smallButtonStyle}
                  disabled={i === files.length - 1}
                  onClick={() => moveFile(i, 1)}
                  aria-label={t({ bn: `${f.name} পরে নিন`, en: `Move ${f.name} later` })}
                >
                  ↓
                </button>{' '}
                <button
                  type="button"
                  style={smallButtonStyle}
                  onClick={() => removeFile(i)}
                  aria-label={t({ bn: `${f.name} সরান`, en: `Remove ${f.name}` })}
                >
                  {t({ bn: 'সরান', en: 'Remove' })}
                </button>
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleJoin()} loading={busy} disabled={files.length < JOIN_MIN_IMAGES}>
          {t({ bn: 'জোড়া দিন', en: 'Join images' })}
        </Button>
        {files.length > 0 ? <ClearButton onClear={handleClear} /> : null}
      </div>
      <PrivacyNote />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'too-many'
            ? t({ bn: 'একবারে সর্বোচ্চ ৬টি ছবি জোড়া যায় — ৬টি বা কম রাখুন।', en: 'At most 6 images can be joined at once — keep 6 or fewer.' })
            : error === 'too-few'
              ? t({ bn: 'জোড়া দিতে কমপক্ষে ২টি ছবি লাগবে।', en: 'At least 2 images are needed to join.' })
              : error === 'heic'
                ? t({ bn: 'HEIC ছবি এই টুলে সরাসরি খোলে না — আগে HEIC to JPG টুল দিয়ে JPG করে নিন।', en: 'HEIC photos do not open directly in this tool — convert to JPG first with the HEIC to JPG tool.' })
                : error === 'not-image'
                  ? t({ bn: 'শুধু ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose image files only (JPG, PNG, WebP or similar).' })
                  : error === 'too-big'
                    ? t({ bn: 'একটি ফাইল ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'One file is over 10 MB — choose smaller files.' })
                    : error === 'bad-gap'
                      ? t({ bn: 'ফাঁক ০ থেকে ১০০ পিক্সেলের মধ্যে দিন।', en: 'Gap must be between 0 and 100 pixels.' })
                      : t({ bn: 'জোড়া দেওয়া যায়নি — ফাইলগুলো নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not join — the files may be corrupt or in an unsupported format.' })}
        </p>
      ) : null}
      {resultUrl && result ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'তৈরি হয়েছে: ', en: 'Ready: ' })}
              {localNum(lang, result.width)}×{localNum(lang, result.height)}
              {t({ bn: ' পিক্সেল', en: ' px' })}
            </strong>
          </p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'ছবির সংখ্যা', en: 'Image count' })} value={localNum(lang, result.count)} />
            <Tile label={t({ bn: 'আগের মোট আকার', en: 'Original total size' })} value={formatBytes(totalBytes)} />
            <Tile label={t({ bn: 'নতুন ফাইলের আকার', en: 'New file size' })} value={formatBytes(result.bytes)} />
            <Tile label={t({ bn: 'আকার (পিক্সেল)', en: 'Dimensions (px)' })} value={`${localNum(lang, result.width)}×${localNum(lang, result.height)}`} />
          </div>
          <img src={resultUrl} alt={t({ bn: 'জোড়া দেওয়া ছবির প্রিভিউ', en: 'Preview of the joined image' })} style={previewStyle} />
          <a ref={downloadRef} href={resultUrl} download={downloadName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
