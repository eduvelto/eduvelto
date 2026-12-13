// Eduvelto — Color Blindness Simulator tool UI (Design batch, 6 Dec 2026,
// PrintxPDF replication). Renders inside ToolsDetailPage's PageShell
// (no own h1 / Breadcrumb). Engine: simulatePixels() in
// src/lib/tools/colorBlindness.ts. See how an image looks with
// protanopia, deuteranopia, tritanopia and achromatopsia, one picture
// for each. All in your browser — the image is never uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import {
  simulatePixels,
  clampSimulationDimensions,
  MAX_SIMULATION_SIDE,
  BLINDNESS_TYPES,
  type BlindnessType,
} from '../../lib/tools/colorBlindness';
import { MAX_IMAGE_FILE_BYTES } from '../../lib/tools/imageTools';
import { downloadBlob } from '../../lib/tools/pdfSample';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };

const TYPE_LABEL: Record<BlindnessType, { bn: string; en: string }> = {
  protanopia: { bn: 'প্রোটানোপিয়া (লাল দেখা যায় না)', en: 'Protanopia (no red)' },
  deuteranopia: { bn: 'ডিউটেরানোপিয়া (সবুজ দেখা যায় না)', en: 'Deuteranopia (no green)' },
  tritanopia: { bn: 'ট্রাইটানোপিয়া (নীল দেখা যায় না)', en: 'Tritanopia (no blue)' },
  achromatopsia: { bn: 'অ্যাক্রোমাটোপসিয়া (কোনো রং নয়)', en: 'Achromatopsia (no colour)' },
};

type MaxSide = '512' | '1024' | '2048' | 'full';

export function ColorBlindnessTool() {
  const { t, lang } = useLanguage();
  const [fileName, setFileName] = useState<string | null>(null);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [maxSide, setMaxSide] = useState<MaxSide>('1024');
  const [results, setResults] = useState<Record<BlindnessType, string> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setResults(null);
  }

  function loadFiles(files: FileList): void {
    const file = files[0];
    if (!file) return;
    clearResults();
    if (file.size > MAX_IMAGE_FILE_BYTES) {
      setOriginalUrl(null);
      setFileName(null);
      setError(t({
        bn: 'ছবিটি ১০ MB-এর চেয়ে বড় — ছোট ছবি দিন, যাতে ব্রাউজার আটকে না যায়।',
        en: 'The image is larger than 10 MB — use a smaller image so the browser does not freeze.',
      }));
      return;
    }
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setOriginalUrl(reader.result);
      else setError(t({ bn: 'ফাইলটি পড়া যায়নি।', en: 'The file could not be read.' }));
    };
    reader.onerror = () => setError(t({ bn: 'ফাইলটি পড়া যায়নি।', en: 'The file could not be read.' }));
    reader.readAsDataURL(file);
  }

  function simulate(): void {
    if (!originalUrl) {
      setError(t({ bn: 'আগে একটি ছবি দিন।', en: 'Add an image first.' }));
      return;
    }
    clearResults();
    setBusy(true);
    const img = new Image();
    img.onload = () => {
      try {
        // Clamp both the longest side and total pixels. "Full" is
        // therefore full up to the crash-safe cap, never an unbounded
        // multi-megapixel allocation times four output images.
        const { width: w, height: h } = clampSimulationDimensions(
          img.naturalWidth,
          img.naturalHeight,
          maxSide === 'full' ? undefined : Number(maxSide),
        );
        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = w;
        srcCanvas.height = h;
        const srcCtx = srcCanvas.getContext('2d');
        if (!srcCtx) throw new Error('canvas');
        srcCtx.drawImage(img, 0, 0, w, h);
        const imageData = srcCtx.getImageData(0, 0, w, h);
        const next = {} as Record<BlindnessType, string>;
        for (const type of BLINDNESS_TYPES) {
          const simulated = simulatePixels(imageData.data, type);
          const outCanvas = document.createElement('canvas');
          outCanvas.width = w;
          outCanvas.height = h;
          const outCtx = outCanvas.getContext('2d');
          if (!outCtx) throw new Error('canvas');
          outCtx.putImageData(new ImageData(simulated, w, h), 0, 0);
          next[type] = outCanvas.toDataURL('image/png');
        }
        setResults(next);
        setDone(t({ bn: 'চারটি সংস্করণ তৈরি হয়েছে — নিচে তুলনা করুন।', en: 'Four versions are ready — compare them below.' }));
      } catch {
        setError(t({ bn: 'ছবিটি সিমুলেট করা যায়নি।', en: 'The image could not be simulated.' }));
      } finally {
        setBusy(false);
      }
    };
    img.onerror = () => {
      setBusy(false);
      setError(t({ bn: 'ছবিটি খোলা যায়নি।', en: 'The image could not be opened.' }));
    };
    try {
      img.src = originalUrl;
    } catch {
      setBusy(false);
      setError(t({ bn: 'ছবিটি খোলা যায়নি।', en: 'The image could not be opened.' }));
    }
  }

  function downloadType(type: BlindnessType): void {
    const url = results?.[type];
    if (!url) return;
    fetch(url)
      .then((res) => res.blob())
      .then((blob) => downloadBlob(`${type}.png`, blob))
      .catch(() => setError(t({ bn: 'ডাউনলোড করা যায়নি।', en: 'The download failed.' })));
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="কালার ব্লাইন্ডনেস সিমুলেটর" titleEn="Color Blindness Simulator" descBn="প্রোটানোপিয়া, ডিউটেরানোপিয়া, ট্রাইটানোপিয়া আর অ্যাক্রোমাটোপসিয়ায় ছবি কেমন দেখায় — প্রতিটির জন্য একটি করে ছবি দেখুন।" descEn="See how an image looks with protanopia, deuteranopia, tritanopia and achromatopsia, one picture for each." />
      <PdfBatchLayout
        hasFile={originalUrl !== null}
        onRemoveFiles={() => { setOriginalUrl(null); setFileName(null); clearResults(); }}
        onRun={simulate}
        runDisabled={originalUrl === null}
        runLabelBn="সিমুলেট করুন"
        runLabelEn="Simulate"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Simulating…"
        busy={busy}
        noteBn="ছবি কখনো আপলোড হয় না — চারটি PNG এই ট্যাবেই বানানো হয়।"
        noteEn="The image is never uploaded — the four PNGs are made in this tab."
        dropZone={
          <PdfBatchDropZone
            inputId="colorblind-input"
            labelBn="ছবি এখানে ছাড়ুন"
            labelEn="Drop an image here"
            hintBn="JPG, PNG, WebP বা GIF — স্ক্রিনশট বা চার্টের মতো ছবি দিন।"
            hintEn="Drop a JPG, PNG, WebP or GIF, such as a screenshot or chart."
            accept="image/*,.jpg,.jpeg,.png,.webp,.gif"
            onFiles={loadFiles}
            below={
              originalUrl ? (
                <div style={{ marginTop: 12 }}>
                  <p style={{ margin: '0 0 8px', fontSize: 14, color: 'var(--muted)' }}>{fileName}</p>
                  <img src={originalUrl} alt={t({ bn: 'মূল ছবি', en: 'Original image' })} style={{ display: 'block', width: '100%', height: 'auto', maxHeight: 320, objectFit: 'contain', borderRadius: 12, border: '1px solid var(--line)' }} />
                </div>
              ) : null
            }
          />
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'সিমুলেশনের নিয়ম', en: 'Simulation options' })}</legend>
            <label style={optionLabelStyle} htmlFor="colorblind-max">{t({ bn: 'সবচেয়ে বড় পাশ', en: 'Largest side' })}</label>
            <select id="colorblind-max" value={maxSide} onChange={(e) => setMaxSide(e.target.value as MaxSide)} style={inputStyle}>
              <option value="512">512px</option>
              <option value="1024">1024px</option>
              <option value="2048">2048px</option>
              <option value="full">{t({ bn: `পুরো সাইজ (সর্বোচ্চ ${MAX_SIMULATION_SIDE}px)`, en: `Full size (up to ${MAX_SIMULATION_SIDE}px)` })}</option>
            </select>
            <p style={noteStyle}>{t({ bn: 'বড় ছবি আগে এই সাইজে ছোট করা হয়, যাতে চারটি সংস্করণ দ্রুত বানানো যায়। ব্রাউজার আটকে যাওয়া ঠেকাতে পুরো সাইজও নিরাপদ সীমার মধ্যে রাখা হয়।', en: 'Big photos are scaled down to this size first so the four versions are made quickly. Full size is also kept within a safe limit so the browser does not freeze.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && results ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {BLINDNESS_TYPES.map((type) => (
                <div key={type} style={{ background: '#ffffff', borderRadius: 12, border: '1px solid var(--line)', padding: 12 }}>
                  <p style={{ margin: '0 0 8px', fontSize: 14, fontWeight: 700, color: 'var(--tool-primary, #0a3d2c)' }}>
                    {t({ bn: TYPE_LABEL[type].bn, en: TYPE_LABEL[type].en })}
                  </p>
                  <img src={results[type]} alt={t({ bn: TYPE_LABEL[type].bn, en: TYPE_LABEL[type].en })} style={{ display: 'block', width: '100%', height: 'auto', borderRadius: 8 }} />
                  <div style={{ marginTop: 10 }}>
                    <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadType(type)} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
    </section>
  );
}
