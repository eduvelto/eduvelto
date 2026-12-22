// Eduvelto — Photo Collage Maker tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1). 2 or more photos are
// composed on a canvas. Depth-8: append/remove/reorder-free list,
// drag/drop + paste, empty-MIME + HEIC intake, Bangla-digit gap,
// layout/count error named honestly, stale-result invalidation, and
// cover-crop drawing that cannot spill into neighbouring cells.
import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { ToolSection } from './eduToolUi';
import { errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './toolShared';
import { canvasToBlob, formatBytes, loadImageFromFile } from '../../lib/tools/imageCanvas';
import { COLLAGE_LAYOUTS, computeCollageLayout, coverCropRect, type CollageLayoutName } from '../../lib/tools/photoCollage';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import {
  ClearButton, DropArea, ImageErrorText, isAcceptedImage, isHeicLike, localNum, usePasteFiles,
  type ImageToolError,
} from './imageToolShared';

const LAYOUTS: { name: CollageLayoutName; bn: string; en: string; w: number; h: number }[] = [
  { name: 'grid2x2', bn: 'গ্রিড ২×২', en: 'Grid 2×2', w: 1000, h: 1000 },
  { name: 'grid3x2', bn: 'গ্রিড ৩×২', en: 'Grid 3×2', w: 1200, h: 800 },
  { name: 'grid2x3', bn: 'গ্রিড ২×৩', en: 'Grid 2×3', w: 800, h: 1200 },
  { name: 'sideBySide', bn: 'পাশাপাশি', en: 'Side by side', w: 1200, h: 400 },
  { name: 'verticalStrip', bn: 'উল্লম্ব সারি', en: 'Vertical strip', w: 400, h: 1200 },
  { name: 'bigPlus2', bn: '১ বড় + ২ ছোট', en: '1 big + 2 small', w: 1200, h: 800 },
];

/** Draw an image cover-fitting a rect (centre-cropped source, no spill). */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number): void {
  const src = coverCropRect(img.naturalWidth, img.naturalHeight, w, h);
  ctx.drawImage(img, src.x, src.y, src.w, src.h, x, y, w, h);
}

export function PhotoCollageTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [layout, setLayout] = useState<CollageLayoutName>('grid2x2');
  const [gap, setGap] = useState('10');
  const [bg, setBg] = useState('#ffffff');
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ImageToolError | 'need-two' | 'bad-gap' | 'bad-count'>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<{ width: number; height: number; size: number; format: 'image/jpeg' | 'image/png' } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  function invalidate(): void {
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setResultInfo(null);
  }

  function handleFiles(picked: File[]): void {
    if (picked.length === 0) return;
    invalidate();
    setError(null);
    if (picked.some((f) => isHeicLike(f))) { setError('heic'); return; }
    if (picked.some((f) => !isAcceptedImage(f))) { setError('not-image'); return; }
    setFiles((prev) => [...prev, ...picked]);
  }

  usePasteFiles(handleFiles);

  async function handleMake(): Promise<void> {
    if (files.length < 2) {
      setError('need-two');
      return;
    }
    const gapPx = parseLocalizedNumber(gap);
    if (gapPx === null || gapPx < 0) {
      setError('bad-gap');
      return;
    }
    const countSpec = COLLAGE_LAYOUTS[layout];
    if (files.length < countSpec.min || files.length > countSpec.max) {
      setError('bad-count');
      return;
    }
    const spec = LAYOUTS.find((l) => l.name === layout) ?? LAYOUTS[0];
    setBusy(true);
    setError(null);
    setResultUrl(null);
    setResultInfo(null);
    try {
      const { rects } = computeCollageLayout(files.length, layout, spec.w, spec.h, gapPx);
      const canvas = document.createElement('canvas');
      canvas.width = spec.w;
      canvas.height = spec.h;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no context');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, spec.w, spec.h);
      const images: HTMLImageElement[] = [];
      for (const f of files) images.push(await loadImageFromFile(f));
      images.forEach((img, i) => {
        const r = rects[i];
        if (r) drawCover(ctx, img, r.x, r.y, r.width, r.height);
      });
      const blob = await canvasToBlob(canvas, format, 0.92);
      setResultInfo({ width: spec.w, height: spec.h, size: blob.size, format });
      setResultUrl(URL.createObjectURL(blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolSection
      id="photo-collage-title"
      titleBn="ছবির কোলাজ বানান"
      titleEn="Photo Collage Maker"
      descBn="যত খুশি ছবি (অন্তত ২টি) বেছে লেআউট দিন — একটাই কোলাজ ছবি বানান।"
      descEn="Pick as many photos as you like (at least 2) and a layout to make one collage image."
    >
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="collage-files">{t({ bn: 'ছবিগুলো (অন্তত ২টি, যত খুশি)', en: 'Photos (at least 2, as many as you like)' })}</label>
          <DropArea multiple onFiles={handleFiles}>
            <input id="collage-files" style={inputStyle} type="file" accept="image/*" multiple onChange={(e) => { handleFiles(Array.from(e.target.files ?? [])); e.target.value = ''; }} />
          </DropArea>
          {files.length > 0 ? (
            <>
              <p style={noteStyle}>{t({ bn: `${localNum(lang, files.length)}টি ছবি বাছা হয়েছে — আরও যোগ করা যায়, ক্রম অনুযায়ী বসবে।`, en: `${files.length} photo(s) selected — you can add more; they appear in this order.` })}</p>
              <ul style={{ margin: '6px 0', paddingLeft: 20, fontSize: 14, lineHeight: 1.9 }}>
                {files.map((f, i) => (
                  <li key={`${f.name}-${i}`}>
                    {f.name}{' '}
                    <button type="button" aria-label={t({ bn: `${f.name} সরান`, en: `Remove ${f.name}` })} style={{ minHeight: 36, padding: '2px 10px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer' }} onClick={() => { invalidate(); setFiles((prev) => prev.filter((_, j) => j !== i)); }}>
                      {t({ bn: 'সরান', en: 'Remove' })}
                    </button>
                  </li>
                ))}
              </ul>
              <ClearButton onClear={() => { invalidate(); setFiles([]); setError(null); }} />
            </>
          ) : null}
        </div>
        <div>
          <label style={labelStyle} htmlFor="collage-layout">{t({ bn: 'লেআউট', en: 'Layout' })}</label>
          <select id="collage-layout" style={inputStyle} value={layout} onChange={(e) => { invalidate(); setLayout(e.target.value as CollageLayoutName); }}>
            {LAYOUTS.map((l) => (
              <option key={l.name} value={l.name}>{t({ bn: l.bn, en: l.en })}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="collage-gap">{t({ bn: 'ফাঁক (পিক্সেল)', en: 'Gap (pixels)' })}</label>
          <input id="collage-gap" style={inputStyle} type="text" inputMode="numeric" value={gap} onChange={(e) => { invalidate(); setGap(e.target.value); }} />
          <p style={noteStyle}>{t({ bn: '০ বা তার বেশি পিক্সেল; বাংলা সংখ্যাও চলবে।', en: '0 or more pixels; Bangla digits work too.' })}</p>
        </div>
        <div>
          <label style={labelStyle} htmlFor="collage-bg">{t({ bn: 'পেছনের রং', en: 'Background colour' })}</label>
          <input id="collage-bg" style={{ ...inputStyle, padding: 4 }} type="color" value={bg} onChange={(e) => { invalidate(); setBg(e.target.value); }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="collage-format">{t({ bn: 'ফরম্যাট', en: 'Format' })}</label>
          <select id="collage-format" style={inputStyle} value={format} onChange={(e) => { invalidate(); setFormat(e.target.value as 'image/jpeg' | 'image/png'); }}>
            <option value="image/jpeg">JPG</option>
            <option value="image/png">PNG</option>
          </select>
        </div>
      </div>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleMake()} loading={busy} disabled={files.length < 2}>
          {t({ bn: 'কোলাজ বানান', en: 'Make collage' })}
        </Button>
      </div>
      {error === 'need-two' || error === 'bad-gap' || error === 'bad-count' ? (
        <p style={errorStyle} role="alert">
          {error === 'need-two'
            ? t({ bn: 'কোলাজের জন্য অন্তত ২টি ছবি লাগবে।', en: 'A collage needs at least 2 photos.' })
            : error === 'bad-gap'
              ? t({ bn: 'ফাঁক ০ বা তার বেশি পিক্সেল দিন।', en: 'Gap must be 0 or more pixels.' })
                : t({
                    bn: COLLAGE_LAYOUTS[layout].min === COLLAGE_LAYOUTS[layout].max
                      ? `এই নকশায় ঠিক ${localNum(lang, COLLAGE_LAYOUTS[layout].min)}টি ছবি লাগে — ছবি যোগ করুন, সরান, বা অন্য নকশা বাছুন।`
                      : `এই নকশায় অন্তত ${localNum(lang, COLLAGE_LAYOUTS[layout].min)}টি ছবি লাগে — আরও ছবি যোগ করুন।`,
                    en: COLLAGE_LAYOUTS[layout].min === COLLAGE_LAYOUTS[layout].max
                      ? `This layout needs exactly ${COLLAGE_LAYOUTS[layout].min} photos — add or remove photos, or pick another layout.`
                      : `This layout needs at least ${COLLAGE_LAYOUTS[layout].min} photos — add more photos.`,
                  })}
        </p>
      ) : (
        <ImageErrorText error={error} failedBn="কোলাজ বানানো যায়নি — ফাইলগুলো নষ্ট বা অসমর্থিত হতে পারে।" failedEn="Could not make the collage — the files may be corrupt or unsupported." />
      )}
      {resultUrl && resultInfo ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'ফলাফল: ', en: 'Result: ' })}
              {localNum(lang, resultInfo.width)}×{localNum(lang, resultInfo.height)}
              {t({ bn: ' পিক্সেল • ', en: ' px • ' })}
              {formatBytes(resultInfo.size)}
            </strong>
          </p>
          <img src={resultUrl} alt={t({ bn: 'কোলাজের প্রিভিউ', en: 'Collage preview' })} style={{ display: 'block', maxWidth: '100%', marginTop: 12, borderRadius: 8, border: '1px solid var(--line)' }} />
          <a ref={downloadRef} href={resultUrl} download={resultInfo.format === 'image/png' ? 'collage.png' : 'collage.jpg'} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
