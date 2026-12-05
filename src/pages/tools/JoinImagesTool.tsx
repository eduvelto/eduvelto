// Eduvelto — Join multiple images tool UI (pi7 image-tools build, 5 Dec 2026).
//
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Joins 2–6 images into one strip via canvas — 100% in the browser,
// the images never leave the device. No AI involved.

import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { renderJoinedImages, JOIN_MIN_IMAGES, JOIN_MAX_IMAGES, type JoinDirection } from '../../lib/tools/joinImages';
import { formatBytes } from '../../lib/tools/imageCanvas';
import { ToolSection } from './eduToolUi';
import {
  inputStyle, labelStyle, gridStyle, noteStyle, errorStyle, resultStyle,
  Tile, tileGridStyle, PrivacyNote, isOverLimit, previewStyle,
} from './toolShared';

function baseName(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name || 'image';
}

export function JoinImagesTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [direction, setDirection] = useState<JoinDirection>('horizontal');
  const [gap, setGap] = useState('8');
  const [background, setBackground] = useState('#ffffff');
  const [outputType, setOutputType] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  const [dims, setDims] = useState<{ width: number; height: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  function handleFiles(list: FileList | null): void {
    setResultUrl(null);
    setDims(null);
    setError(null);
    if (!list || list.length === 0) {
      setFiles([]);
      return;
    }
    const picked = Array.from(list);
    if (picked.length > JOIN_MAX_IMAGES) {
      setFiles([]);
      setError('too-many');
      return;
    }
    if (picked.some((f) => !f.type.startsWith('image/'))) {
      setFiles([]);
      setError('not-image');
      return;
    }
    if (picked.some((f) => isOverLimit(f))) {
      setFiles([]);
      setError('too-big');
      return;
    }
    setFiles(picked);
  }

  async function handleJoin(): Promise<void> {
    if (files.length < JOIN_MIN_IMAGES) {
      setError('too-few');
      return;
    }
    const gapPx = Number(gap);
    if (!Number.isFinite(gapPx) || gapPx < 0 || gapPx > 100) {
      setError('bad-gap');
      return;
    }
    setBusy(true);
    setError(null);
    setResultUrl(null);
    setDims(null);
    try {
      const result = await renderJoinedImages(files, {
        direction,
        gap: gapPx,
        background,
        outputType,
      });
      setResultBytes(result.blob.size);
      setDims({ width: result.width, height: result.height });
      setResultUrl(URL.createObjectURL(result.blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  const ext = outputType === 'image/png' ? 'png' : 'jpg';
  const downloadName = files.length > 0 ? `${baseName(files[0].name)}-joined.${ext}` : `joined-images.${ext}`;

  return (
    <ToolSection
      id="join-images-title"
      titleBn="একাধিক ছবি জোড়া দিন"
      titleEn="Join multiple images"
      descBn="২ থেকে ৬টি ছবি পাশাপাশি বা উপর-নিচে এক ফাইলে জোড়া দিন। ছবি আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
      descEn="Join 2 to 6 images into one file, side by side or stacked. The images stay on your device and are never uploaded."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="join-images-files">{t({ bn: 'ছবির ফাইল (২–৬টি)', en: 'Image files (2–6)' })}</label>
          <input id="join-images-files" style={inputStyle} type="file" accept="image/*" multiple onChange={(e) => handleFiles(e.target.files)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="join-images-direction">{t({ bn: 'জোড়ার দিক', en: 'Join direction' })}</label>
          <select id="join-images-direction" style={inputStyle} value={direction} onChange={(e) => setDirection(e.target.value as JoinDirection)}>
            <option value="horizontal">{t({ bn: 'পাশাপাশি (আড়াআড়ি)', en: 'Side by side (horizontal)' })}</option>
            <option value="vertical">{t({ bn: 'উপর-নিচে (খাড়া)', en: 'Stacked (vertical)' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="join-images-gap">{t({ bn: 'ছবির মাঝে ফাঁক (পিক্সেল)', en: 'Gap between images (pixels)' })}</label>
          <input id="join-images-gap" style={inputStyle} type="number" min="0" max="100" step="1" inputMode="numeric" value={gap} onChange={(e) => setGap(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="join-images-bg">{t({ bn: 'পটভূমির রং', en: 'Background colour' })}</label>
          <input id="join-images-bg" style={{ ...inputStyle, padding: 6, height: 44 }} type="color" value={background} onChange={(e) => setBackground(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="join-images-output">{t({ bn: 'ডাউনলোডের ধরন', en: 'Download format' })}</label>
          <select id="join-images-output" style={inputStyle} value={outputType} onChange={(e) => setOutputType(e.target.value as 'image/jpeg' | 'image/png')}>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>
      {files.length > 0 ? (
        <p style={noteStyle}>
          {t({ bn: 'বাছা ছবি: ', en: 'Chosen images: ' })}
          {files.map((f) => f.name).join(', ')}
        </p>
      ) : null}
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleJoin()} loading={busy} disabled={files.length < JOIN_MIN_IMAGES}>
          {t({ bn: 'জোড়া দিন', en: 'Join images' })}
        </Button>
      </div>
      <PrivacyNote />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'too-many'
            ? t({ bn: 'একবারে সর্বোচ্চ ৬টি ছবি জোড়া যায় — ৬টি বা কম বাছুন।', en: 'At most 6 images can be joined at once — choose 6 or fewer.' })
            : error === 'too-few'
              ? t({ bn: 'জোড়া দিতে কমপক্ষে ২টি ছবি লাগবে।', en: 'At least 2 images are needed to join.' })
              : error === 'not-image'
                ? t({ bn: 'শুধু ছবির ফাইল বাছুন (JPG, PNG, WebP বা এ জাতীয়)।', en: 'Choose image files only (JPG, PNG, WebP or similar).' })
                : error === 'too-big'
                  ? t({ bn: 'একটি ফাইল ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'One file is over 10 MB — choose smaller files.' })
                  : error === 'bad-gap'
                    ? t({ bn: 'ফাঁক ০ থেকে ১০০ পিক্সেলের মধ্যে দিন।', en: 'Gap must be between 0 and 100 pixels.' })
                    : t({ bn: 'জোড়া দেওয়া যায়নি — ফাইলগুলো নষ্ট বা অসমর্থিত ধরনের হতে পারে।', en: 'Could not join — the files may be corrupt or in an unsupported format.' })}
        </p>
      ) : null}
      {resultUrl && dims ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'তৈরি হয়েছে: ', en: 'Ready: ' })}
              {dims.width}×{dims.height}
              {t({ bn: ' পিক্সেল', en: ' px' })}
            </strong>
          </p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'ছবির সংখ্যা', en: 'Image count' })} value={String(files.length)} />
            <Tile label={t({ bn: 'নতুন আকার', en: 'New size' })} value={formatBytes(resultBytes)} />
            <Tile label={t({ bn: 'আকার (পিক্সেল)', en: 'Dimensions (px)' })} value={`${dims.width}×${dims.height}`} />
          </div>
          <img src={resultUrl} alt={t({ bn: 'জোড়া দেওয়া ছবির প্রিভিউ', en: 'Preview of the joined image' })} style={previewStyle} />
          <a ref={downloadRef} href={resultUrl} download={downloadName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
