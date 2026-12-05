// Eduvelto — SVG to JPG Converter tool UI (6 Dec 2026, Images batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: rasterizeSvgToJpeg() in src/lib/tools/svgToJpg.ts —
// DOMParser + canvas, white background fill (JPG cannot store
// transparency, so transparent areas become white), JPEG quality
// 0.1–1. Paste SVG code or upload an .svg file, pick an output size.
// The file never leaves the device. The PNG sibling is the SVG to
// PNG Converter tool.
import { useMemo, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import { LoadExampleBtn } from './eduToolUi';
import RewardedAdButton from '../../components/RewardedAdButton';
import { MAX_IMAGE_FILE_BYTES, looksLikeSvg, parseSvgSize, svgPngSize } from '../../lib/tools/imageTools';
import {
  rasterizeSvgToJpeg, svgJpgFileName, validateSvgJpgQuality, validateSvgJpgSize,
} from '../../lib/tools/svgToJpg';
import { downloadBlob } from '../../lib/tools/pdfSample';
import type { CSSProperties } from 'react';

const EXAMPLE_SVG = `<svg width="400" height="300" viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
  <rect width="400" height="300" rx="24" fill="#0b6e5d"/>
  <circle cx="200" cy="130" r="70" fill="#f2b705"/>
  <text x="200" y="250" font-size="36" text-anchor="middle" fill="#ffffff" font-family="sans-serif">Eduvelto</text>
</svg>`;

const WIDTH_PRESETS = [512, 1024, 2048];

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
  color: '#0a3d2c',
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

const gridStyle: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: 12,
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

export function SvgToJpgTool() {
  const { t, lang } = useLanguage();
  const [svgText, setSvgText] = useState('');
  const [fileName, setFileName] = useState('');
  const [width, setWidth] = useState('512');
  const [height, setHeight] = useState('512');
  const [keepAspect, setKeepAspect] = useState(true);
  const [quality, setQuality] = useState(0.9);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  const [resultDims, setResultDims] = useState<{ width: number; height: number } | null>(null);

  const aspect = useMemo(() => parseSvgSize(svgText), [svgText]);
  const targetHeight = useMemo(() => {
    if (keepAspect && aspect) {
      const sized = svgPngSize(aspect.width, aspect.height, Number(width));
      if (sized) return String(sized.height);
    }
    return height;
  }, [keepAspect, aspect, width, height]);

  function clearResults(): void {
    setError(null);
    setDone(null);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl(null);
    setResultBlob(null);
    setResultDims(null);
  }

  function handleFile(next: File | null): void {
    clearResults();
    if (!next) return;
    if (next.size > MAX_IMAGE_FILE_BYTES) {
      setError(t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' }));
      return;
    }
    const name = next.name.toLowerCase();
    if (!name.endsWith('.svg') && next.type !== 'image/svg+xml') {
      setError(t({ bn: 'একটি .svg ফাইল বাছুন।', en: 'Choose a .svg file.' }));
      return;
    }
    setFileName(next.name);
    void next.text().then(
      (text) => setSvgText(text),
      () => setError(t({ bn: 'ফাইলটি পড়া যায়নি — আবার চেষ্টা করুন।', en: 'Could not read the file — try again.' })),
    );
  }

  function loadExample(): void {
    clearResults();
    setSvgText(EXAMPLE_SVG);
    setFileName('');
    setWidth('512');
    setHeight('512');
    setKeepAspect(true);
    setQuality(0.9);
  }

  async function handleConvert(): Promise<void> {
    clearResults();
    const targetWidth = Number(width);
    const targetHeightNum = Number(targetHeight);
    try {
      validateSvgJpgSize(targetWidth, targetHeightNum);
      validateSvgJpgQuality(quality);
    } catch {
      setError(t({ bn: 'সঠিক প্রস্থ, উচ্চতা ও কোয়ালিটি দিন — প্রস্থ ও উচ্চতা ১–৮১৯২ পিক্সেলের মধ্যে হতে হবে।', en: 'Enter a valid width, height and quality — width and height must be 1–8192 pixels.' }));
      return;
    }
    if (!looksLikeSvg(svgText)) {
      setError(t({ bn: 'এটি সঠিক SVG নয় — কোডে <svg>…</svg> আছে কি না দেখুন।', en: 'This is not valid SVG — check that the code has <svg>…</svg>.' }));
      return;
    }
    setBusy(true);
    try {
      const blob = await rasterizeSvgToJpeg(svgText, targetWidth, targetHeightNum, quality);
      setResultDims({ width: targetWidth, height: targetHeightNum });
      setResultBytes(blob.size);
      setResultBlob(blob);
      setResultUrl(URL.createObjectURL(blob));
      setDone(
        t({
          bn: `JPG তৈরি হয়েছে — ${targetWidth}×${targetHeightNum} পিক্সেল, স্বচ্ছ জায়গাগুলো সাদা হয়েছে।`,
          en: `JPG ready — ${targetWidth}×${targetHeightNum} px, transparent areas rendered white.`,
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'JPG বানানো যায়নি — SVG-টি ব্রাউজারে আঁকা যায় কি না দেখুন।', en: 'Could not make the JPG — check that the browser can draw this SVG.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="এসভিজি থেকে জেপিজি" titleEn="SVG to JPG" descBn="SVG লোগো বা আঁকা ছবিকে JPG-তে রূপান্তর করুন — ফর্ম, ইমেইল বা অ্যাপের জন্য, সাইজ ও কোয়ালিটি নিজের মতো করে।" descEn="Convert an SVG logo or drawing into a JPG for forms, email, or apps that do not accept vector files. Choose the output size and quality." />
      <PdfBatchLayout
        hasFile={svgText.trim().length > 0}
        onRemoveFiles={() => { setSvgText(''); setFileName(''); clearResults(); }}
        onRun={() => void handleConvert()}
        runDisabled={svgText.trim().length === 0}
        busy={busy}
        runLabelBn="JPG বানান"
        runLabelEn="Make JPG"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Converting…"
        noteBn="JPG স্বচ্ছতা ধরে রাখতে পারে না — স্বচ্ছ জায়গা সাদা হবে। স্বচ্ছ পটভূমি দরকার হলে SVG থেকে PNG টুলটি ব্যবহার করুন।"
        noteEn="JPG cannot store transparency, so transparent areas become white. Choose PNG or WebP when the transparent background matters."
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="svg-jpg-file">
              {t({ bn: 'SVG ফাইল (ঐচ্ছিক)', en: 'SVG file (optional)' })}
            </label>
            <input id="svg-jpg-file" style={inputStyle} type="file" accept=".svg,image/svg+xml"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)} />
            {fileName ? (
              <p style={noteStyle}>{t({ bn: 'ফাইল: ', en: 'File: ' })}{fileName}</p>
            ) : null}
            <label style={{ ...optionLabelStyle, marginTop: 16 }} htmlFor="svg-jpg-code">
              {t({ bn: 'SVG কোড', en: 'SVG code' })}
            </label>
            <textarea id="svg-jpg-code" style={{ ...inputStyle, minHeight: 180, resize: 'vertical', fontFamily: 'monospace' }} value={svgText}
              placeholder="<svg …>…</svg>"
              onChange={(e) => { setSvgText(e.target.value); setFileName(''); clearResults(); }} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <LoadExampleBtn onLoad={loadExample} />
            </div>
          </div>
        }
        options={
          <>
            <div style={gridStyle}>
              <div>
                <label style={optionLabelStyle} htmlFor="svg-jpg-width">
                  {t({ bn: 'প্রস্থ (পিক্সেল)', en: 'Width (pixels)' })}
                </label>
                <input id="svg-jpg-width" style={inputStyle} type="number" min="1" max="8192" step="1" value={width}
                  onChange={(e) => setWidth(e.target.value)} />
              </div>
              <div>
                <label style={optionLabelStyle} htmlFor="svg-jpg-height">
                  {t({ bn: 'উচ্চতা (পিক্সেল)', en: 'Height (pixels)' })}
                </label>
                <input id="svg-jpg-height" style={inputStyle} type="number" min="1" max="8192" step="1" value={targetHeight}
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
            <label style={optionLabelStyle} htmlFor="svg-jpg-quality">
              {t({ bn: 'JPG কোয়ালিটি', en: 'JPG quality' })} — {Math.round(quality * 100)}%
            </label>
            <input
              id="svg-jpg-quality"
              style={{ width: '100%' }}
              type="range"
              min={10}
              max={100}
              value={Math.round(quality * 100)}
              onChange={(e) => setQuality(Number(e.target.value) / 100)}
            />
            <p style={noteStyle}>
              {t({
                bn: 'SVG-এর নির্দিষ্ট পিক্সেল আকার নেই — তাই রাস্টার করার আগে প্রস্থ বেছে নিন। বেশি কোয়ালিটিতে বেশি বিস্তারিত থাকে, ফাইলও বড় হয়।',
                en: 'SVG has no fixed pixel size, so choose a width before creating the JPG. Higher quality keeps more detail and creates a larger file.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && resultUrl && resultBlob && resultDims ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 6px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <p style={{ margin: '0 0 8px', fontSize: 15 }}>
              <strong>{svgJpgFileName(fileName || 'image.svg')}</strong> — {resultDims.width}×{resultDims.height} px, {(resultBytes / 1024).toFixed(1)} KB
            </p>
            <img src={resultUrl} alt={t({ bn: 'JPG প্রিভিউ', en: 'JPG preview' })}
              style={{ display: 'block', maxWidth: '100%', maxHeight: 320, marginBottom: 12, borderRadius: 8, border: '1px solid var(--line)' }} />
            <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(svgJpgFileName(fileName || 'image.svg'), resultBlob)} />
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'SVG ফাইল ছাড়ুন বা কোড বসান।', en: 'Drop your SVG files or paste the code.' })}</li>
          <li>{t({ bn: 'JPG আউটপুট ঠিক আছে কি না দেখুন — এই পাতায় JPG-ই নির্ধারিত।', en: 'Check the JPG output — JPG is the selected output for this page.' })}</li>
          <li>{t({ bn: 'রাস্টার সাইজ ঠিক করুন — স্কেল বা নির্দিষ্ট প্রস্থ লিখুন।', en: 'Set the raster size — choose a scale or enter an exact width in pixels.' })}</li>
          <li>{t({ bn: 'JPG বানান চাপুন — প্রিভিউ দেখে ফাইলটি ডাউনলোড করুন।', en: 'Click Make JPG. The preview shows the result, then download the file.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'SVG ভেক্টর ফাইল — লোগো ও আঁকা ছবির জন্য দারুণ, কিন্তু অনেক ফর্ম, ইমেইল ও অ্যাপ ভেক্টর ফাইল নেয় না। JPG প্রায় সব জায়গায় খোলে, আর কোয়ালিটি বেছে নেওয়া যায় — তবে স্বচ্ছ পিক্সেল ধরে রাখতে পারে না, তাই স্বচ্ছ জায়গাগুলো সাদা হয়ে যায়। স্বচ্ছ পটভূমি দরকার হলে PNG বাছুন। রূপান্তর আপনার ব্রাউজারেই হয় — ফাইল বা কোড কোথাও পাঠানো হয় না।', en: 'SVG files are common in phones, websites, design tools and upload workflows. JPG is the output selected for this page. It opens almost everywhere and has a quality setting, but it cannot store transparent pixels — transparent areas become white. Choose PNG or WebP when the transparent background matters. The conversion runs in your browser; your file or code is never sent anywhere.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আমার SVG ফাইল কি আপলোড হয়?', en: 'Are my SVG files uploaded?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — রূপান্তর আপনার ব্রাউজারেই হয়। ফাইল আপনার ডিভাইসেই থাকে, কোথাও পাঠানো হয় না।', en: 'No. This conversion runs in your browser. The files stay on your device and are not sent anywhere.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'একসাথে একাধিক SVG ফাইল রূপান্তর করা যায়?', en: 'Can I convert more than one SVG file?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এই পাতায় একটি করে ফাইল রূপান্তর হয় — প্রতিটি ফাইল আলাদা করে ছাড়ুন ও ডাউনলোড করুন।', en: 'This page converts one file at a time — drop and download each file separately.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'স্বচ্ছতা JPG-তে কী হয়?', en: 'What happens to transparency when converting to JPG?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'JPG স্বচ্ছতা ধরে রাখতে পারে না, তাই স্বচ্ছ জায়গাগুলো সাদা হয়ে যায়। স্বচ্ছ পটভূমি দরকার হলে PNG বা WebP বাছুন।', en: 'JPG cannot store transparency, so transparent areas become white. Choose PNG or WebP when the transparent background matters.' })}</p>
        </details>
      </div>
    </section>
  );
}
