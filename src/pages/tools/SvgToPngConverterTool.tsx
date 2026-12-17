// Eduvelto — SVG to PNG Converter tool UI (2 Dec 2026).
//
// Paste SVG code or upload an .svg file, pick an output size, and it
// is rasterized to PNG on a canvas. Invalid SVG gets a clear error.
// Size helpers live in src/lib/tools/imageTools.ts.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { MAX_IMAGE_FILE_BYTES, looksLikeSvg, parseSvgSize, svgPngSize } from '../../lib/tools/imageTools';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

const EXAMPLE_SVG = `<svg width="400" height="300" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="300" rx="24" fill="#0b6e5d"/>
  <circle cx="200" cy="130" r="70" fill="#f2b705"/>
  <text x="200" y="250" font-size="36" text-anchor="middle" fill="#ffffff" font-family="sans-serif">Eduvelto</text>
</svg>`;

const WIDTH_PRESETS = [512, 1024, 2048];

export function SvgToPngConverterTool() {
  const { t } = useLanguage();
  const [svgText, setSvgText] = useState('');
  const [fileName, setFileName] = useState('');
  const [width, setWidth] = useState('512');
  const [height, setHeight] = useState('512');
  const [keepAspect, setKeepAspect] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultDims, setResultDims] = useState<{ width: number; height: number } | null>(null);

  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const readSeq = useRef(0);

  /** Any input change invalidates the previous PNG (depth13). */
  function clearResult(): void {
    setResultUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    setResultDims(null);
  }

  useEffect(() => () => { if (resultUrl) URL.revokeObjectURL(resultUrl); }, [resultUrl]);

  const aspect = useMemo(() => parseSvgSize(svgText), [svgText]);
  const targetHeight = useMemo(() => {
    if (keepAspect && aspect) {
      const w = parseLocalizedNumber(width);
      const sized = w === null ? null : svgPngSize(aspect.width, aspect.height, w);
      if (sized) return String(sized.height);
    }
    return height;
  }, [keepAspect, aspect, width, height]);

  function handleFile(next: File | null): void {
    setError(null);
    clearResult();
    const seq = ++readSeq.current;
    if (!next) return;
    if (next.size === 0) { setError('invalid-svg'); return; }
    if (next.size > MAX_IMAGE_FILE_BYTES) {
      setError('too-big');
      return;
    }
    const name = next.name.toLowerCase();
    if (!name.endsWith('.svg') && next.type !== 'image/svg+xml') {
      setError('not-svg');
      return;
    }
    setFileName(next.name);
    void next.text().then(
      (text) => { if (readSeq.current === seq) setSvgText(text); },
      () => { if (readSeq.current === seq) setError('read-failed'); },
    );
  }

  function loadExample() {
    setSvgText(EXAMPLE_SVG);
    setFileName('');
    setWidth('512');
    setHeight('512');
    setKeepAspect(true);
    setError(null);
    clearResult();
  }

  function handleClear(): void {
    setSvgText(''); setFileName(''); setWidth('512'); setHeight('512');
    setKeepAspect(true); setError(null); clearResult();
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleConvert(): Promise<void> {
    setError(null);
    clearResult();
    const targetWidth = parseLocalizedNumber(width);
    const targetHeightNum = parseLocalizedNumber(targetHeight);
    // Whole pixels, 1–8192 each (the max attribute alone did not stop
    // a typed 100000, and 512.5 was reported while the canvas
    // silently truncated it — depth13).
    if (
      targetWidth === null || targetHeightNum === null ||
      !Number.isInteger(targetWidth) || !Number.isInteger(targetHeightNum) ||
      targetWidth < 1 || targetWidth > 8192 || targetHeightNum < 1 || targetHeightNum > 8192
    ) {
      setError('bad-size');
      return;
    }
    if (!looksLikeSvg(svgText)) {
      setError('invalid-svg');
      return;
    }
    setBusy(true);
    try {
      const doc = new DOMParser().parseFromString(svgText, 'image/svg+xml');
      if (doc.querySelector('parsererror')) {
        setError('invalid-svg');
        return;
      }
      const root = doc.documentElement;
      root.setAttribute('width', String(targetWidth));
      root.setAttribute('height', String(targetHeightNum));
      const serialized = new XMLSerializer().serializeToString(doc);
      const blob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      try {
        const img = await new Promise<HTMLImageElement>((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => reject(new Error('image-load'));
          image.src = url;
        });
        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeightNum;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('no-canvas');
        ctx.drawImage(img, 0, 0, targetWidth, targetHeightNum);
        const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
        if (!pngBlob) throw new Error('encode-failed');
        setResultDims({ width: targetWidth, height: targetHeightNum });
        setResultUrl(URL.createObjectURL(pngBlob));
      } finally {
        URL.revokeObjectURL(url);
      }
    } catch {
      setError('rasterize');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolSection id="svg-to-png-converter-title" titleBn="এসভিজি থেকে পিএনজি" titleEn="SVG to PNG Converter"
      descBn="SVG ফাইল বা কোড থেকে PNG ছবি বানান — সাইজ বেছে নিন"
      descEn="Turn an SVG file or code into a PNG image — pick the size">

      <div style={gridStyle}>
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files?.[0] ?? null); }}
          style={dragOver ? { outline: '2px dashed var(--teal)', outlineOffset: 4, borderRadius: 8 } : undefined}
        >
          <label style={labelStyle} htmlFor="svg-file">
            {t({ bn: 'SVG ফাইল (ঐচ্ছিক)', en: 'SVG file (optional)' })}
          </label>
          <input id="svg-file" ref={fileInputRef} style={inputStyle} type="file" accept=".svg,image/svg+xml"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
          <p style={noteStyle}>{t({ bn: 'ফাইল টেনে এনে ছাড়তেও পারেন।', en: 'You can also drag & drop the file here.' })}</p>
          {fileName ? (
            <p style={noteStyle}>{t({ bn: 'ফাইল: ', en: 'File: ' })}{fileName}</p>
          ) : null}
        </div>
        <div>
          <label style={labelStyle} htmlFor="svg-width">
            {t({ bn: 'প্রস্থ (পিক্সেল)', en: 'Width (pixels)' })}
          </label>
          <input id="svg-width" style={inputStyle} type="text" inputMode="numeric" value={width}
            onChange={(e) => { setWidth(e.target.value); clearResult(); }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="svg-height">
            {t({ bn: 'উচ্চতা (পিক্সেল)', en: 'Height (pixels)' })}
          </label>
          <input id="svg-height" style={inputStyle} type="text" inputMode="numeric" value={targetHeight}
            disabled={keepAspect && aspect !== null}
            onChange={(e) => { setHeight(e.target.value); clearResult(); }} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {WIDTH_PRESETS.map((preset) => (
          <button key={preset} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            aria-pressed={width === String(preset)}
            onClick={() => { setWidth(String(preset)); clearResult(); }}>
            {preset} px
          </button>
        ))}
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44 }}>
          <input type="checkbox" checked={keepAspect} onChange={(e) => { setKeepAspect(e.target.checked); clearResult(); }} />
          {t({ bn: 'অনুপাত ঠিক রাখুন', en: 'Keep aspect ratio' })}
        </label>
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="svg-code">
          {t({ bn: 'SVG কোড', en: 'SVG code' })}
        </label>
        <textarea id="svg-code" style={{ ...inputStyle, minHeight: 180, resize: 'vertical', fontFamily: 'monospace' }} value={svgText}
          placeholder="<svg …>…</svg>"
          onChange={(e) => { setSvgText(e.target.value); setFileName(''); clearResult(); }} />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        <LoadExampleBtn onLoad={loadExample} />
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          disabled={busy || svgText.trim() === ''}
          onClick={() => void handleConvert()}>
          {busy
            ? t({ bn: 'বানানো হচ্ছে…', en: 'Converting…' })
            : t({ bn: 'PNG বানান', en: 'Make PNG' })}
        </button>
        <button type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
          disabled={busy || (svgText === '' && !resultUrl && !error)}
          onClick={handleClear}>
          {t({ bn: 'মুছে আবার শুরু করুন', en: 'Clear / reset' })}
        </button>
      </div>

      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'too-big'
            ? t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' })
            : error === 'not-svg'
              ? t({ bn: 'একটি .svg ফাইল বাছুন।', en: 'Choose a .svg file.' })
              : error === 'read-failed'
                ? t({ bn: 'ফাইলটি পড়া যায়নি — আবার চেষ্টা করুন।', en: 'Could not read the file — try again.' })
                : error === 'bad-size'
                  ? t({ bn: 'সঠিক প্রস্থ ও উচ্চতা দিন — দুটোই ১ থেকে ৮১৯২-এর মধ্যে পূর্ণসংখ্যা হতে হবে।', en: 'Enter a valid width and height — both must be whole numbers from 1 to 8192.' })
                  : error === 'invalid-svg'
                    ? t({ bn: 'এটি সঠিক SVG নয় — কোডে <svg>…</svg> আছে কি না দেখুন।', en: 'This is not valid SVG — check that the code has <svg>…</svg>.' })
                    : t({ bn: 'PNG বানানো যায়নি — SVG-টি ব্রাউজারে আঁকা যায় কি না দেখুন।', en: 'Could not make the PNG — check that the browser can draw this SVG.' })}
        </p>
      ) : null}

      {resultUrl && resultDims ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'PNG তৈরি — আকার: ', en: 'PNG ready — size: ' })}
              {resultDims.width}×{resultDims.height}
              {t({ bn: ' পিক্সেল', en: ' px' })}
            </strong>
          </p>
          <Tiles items={[
            { label: t({ bn: 'প্রস্থ', en: 'Width' }), value: `${resultDims.width} px` },
            { label: t({ bn: 'উচ্চতা', en: 'Height' }), value: `${resultDims.height} px` },
          ]} />
          <img src={resultUrl} alt={t({ bn: 'PNG প্রিভিউ', en: 'PNG preview' })}
            style={{ display: 'block', maxWidth: '100%', maxHeight: 320, marginTop: 12, borderRadius: 8, border: '1px solid var(--line)' }} />
          <div style={{ marginTop: 12 }}>
            <a className="ev-btn ev-btn-outline" style={{ minHeight: 44, display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }}
              href={resultUrl} download={`${(fileName.replace(/\.svg$/i, '').replace(/[\\/:*?"<>|]/g, '_').trim() || 'image')}.png`}>
              {t({ bn: 'PNG ডাউনলোড করুন', en: 'Download PNG' })}
            </a>
          </div>
          <div style={{ marginTop: 12 }}>
            <CopyBtn text={svgText} labelBn="SVG কোড কপি করুন" labelEn="Copy SVG code" />
          </div>
        </div>
      ) : null}
    </ToolSection>
  );
}
