// Eduvelto — SVG to PNG Converter tool UI (2 Dec 2026).
//
// Paste SVG code or upload an .svg file, pick an output size, and the
// browser rasterizes it to PNG on a canvas. The file never leaves the
// device. Invalid SVG gets a clear error. Size helpers live in
// src/lib/tools/imageTools.ts.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyBtn, LoadExampleBtn, Tiles, ToolSection, errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './eduToolUi';
import { MAX_IMAGE_FILE_BYTES, looksLikeSvg, parseSvgSize, svgPngSize } from '../../lib/tools/imageTools';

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

  const aspect = useMemo(() => parseSvgSize(svgText), [svgText]);
  const targetHeight = useMemo(() => {
    if (keepAspect && aspect) {
      const sized = svgPngSize(aspect.width, aspect.height, Number(width));
      if (sized) return String(sized.height);
    }
    return height;
  }, [keepAspect, aspect, width, height]);

  function handleFile(next: File | null): void {
    setError(null);
    setResultUrl(null);
    setResultDims(null);
    if (!next) return;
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
      (text) => setSvgText(text),
      () => setError('read-failed'),
    );
  }

  function loadExample() {
    setSvgText(EXAMPLE_SVG);
    setFileName('');
    setWidth('512');
    setHeight('512');
    setKeepAspect(true);
    setError(null);
    setResultUrl(null);
    setResultDims(null);
  }

  async function handleConvert(): Promise<void> {
    setError(null);
    setResultUrl(null);
    setResultDims(null);
    const targetWidth = Number(width);
    const targetHeightNum = Number(targetHeight);
    if (!Number.isFinite(targetWidth) || targetWidth < 1 || !Number.isFinite(targetHeightNum) || targetHeightNum < 1) {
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
      descBn="SVG ফাইল বা কোড থেকে PNG ছবি বানান — সাইজ বেছে নিন, ব্রাউজারেই।"
      descEn="Turn an SVG file or code into a PNG image — pick the size, in your browser.">
      <p style={noteStyle}>
        {t({
          bn: 'ফাইল বা কোড আপনার ডিভাইসেই থাকে — কোথাও আপলোড হয় না। PNG বানানো হয় আপনার ব্রাউজারেই।',
          en: 'Your file or code stays on your device — nothing is uploaded. The PNG is made in your browser.',
        })}
      </p>

      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="svg-file">
            {t({ bn: 'SVG ফাইল (ঐচ্ছিক)', en: 'SVG file (optional)' })}
          </label>
          <input id="svg-file" style={inputStyle} type="file" accept=".svg,image/svg+xml"
            onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
          {fileName ? (
            <p style={noteStyle}>{t({ bn: 'ফাইল: ', en: 'File: ' })}{fileName}</p>
          ) : null}
        </div>
        <div>
          <label style={labelStyle} htmlFor="svg-width">
            {t({ bn: 'প্রস্থ (পিক্সেল)', en: 'Width (pixels)' })}
          </label>
          <input id="svg-width" style={inputStyle} type="number" min="1" max="8192" step="1" value={width}
            onChange={(e) => setWidth(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="svg-height">
            {t({ bn: 'উচ্চতা (পিক্সেল)', en: 'Height (pixels)' })}
          </label>
          <input id="svg-height" style={inputStyle} type="number" min="1" max="8192" step="1" value={targetHeight}
            disabled={keepAspect && aspect !== null}
            onChange={(e) => setHeight(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
        {WIDTH_PRESETS.map((preset) => (
          <button key={preset} type="button" className="ev-btn ev-btn-outline" style={{ minHeight: 44 }}
            aria-pressed={width === String(preset)}
            onClick={() => setWidth(String(preset))}>
            {preset} px
          </button>
        ))}
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44 }}>
          <input type="checkbox" checked={keepAspect} onChange={(e) => setKeepAspect(e.target.checked)} />
          {t({ bn: 'অনুপাত ঠিক রাখুন', en: 'Keep aspect ratio' })}
        </label>
      </div>

      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="svg-code">
          {t({ bn: 'SVG কোড', en: 'SVG code' })}
        </label>
        <textarea id="svg-code" style={{ ...inputStyle, minHeight: 180, resize: 'vertical', fontFamily: 'monospace' }} value={svgText}
          placeholder="<svg …>…</svg>"
          onChange={(e) => { setSvgText(e.target.value); setFileName(''); }} />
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
                  ? t({ bn: 'সঠিক প্রস্থ ও উচ্চতা দিন — দুটোই ০-এর বেশি হতে হবে।', en: 'Enter a valid width and height — both must be above 0.' })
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
              href={resultUrl} download="image.png">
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
