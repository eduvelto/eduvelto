// Eduvelto — Round Corners tool UI (6 Dec 2026, Images batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: radiusPxFor() + applyRoundedCorners() in
// src/lib/tools/imageRoundCorners.ts (pure pixel math); the page
// draws each image to a canvas, rounds the corners, and saves a
// transparent PNG or WebP. JPG is not offered — it cannot store
// transparency, so the rounded corners would be filled with a colour.
// 100% in-browser; nothing is uploaded.
import { useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle, ButtonRow } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { canvasToBlob, loadImageFromFile } from '../../lib/tools/imageCanvas';
import { MAX_IMAGE_FILE_BYTES } from '../../lib/tools/imageTools';
import {
  applyRoundedCorners, makeSampleImageFile, radiusPxFor, roundedMime, roundedOutputName,
  type RadiusUnit, type RoundedFormat,
} from '../../lib/tools/imageRoundCorners';
import { downloadBlob } from '../../lib/tools/pdfSample';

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

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

interface RoundResult {
  name: string;
  blob: Blob;
  url: string;
  bytes: number;
  width: number;
  height: number;
}

export function RoundCornersTool() {
  const { t, lang } = useLanguage();
  const [files, setFiles] = useState<File[]>([]);
  const [radius, setRadius] = useState(20);
  const [unit, setUnit] = useState<RadiusUnit>('percent');
  const [format, setFormat] = useState<RoundedFormat>('png');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [results, setResults] = useState<RoundResult[]>([]);
  const urlsRef = useRef<string[]>([]);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setProgress('');
    for (const url of urlsRef.current) URL.revokeObjectURL(url);
    urlsRef.current = [];
    setResults([]);
  }

  function addFiles(list: FileList | null): void {
    const picked = list ? Array.from(list) : [];
    if (picked.length === 0) return;
    clearResults();
    const bad = picked.find((f) => !f.type.startsWith('image/'));
    if (bad) {
      setError(t({ bn: `“${bad.name}” ছবি নয় — একটি ছবির ফাইল বাছুন।`, en: `“${bad.name}” is not an image — choose an image file.` }));
      return;
    }
    const big = picked.find((f) => f.size > MAX_IMAGE_FILE_BYTES);
    if (big) {
      setError(t({ bn: 'একটি ফাইল ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'One file is over 10 MB — choose a smaller photo.' }));
      return;
    }
    setFiles((prev) => [...prev, ...picked]);
  }

  function removeFiles(): void {
    setFiles([]);
    clearResults();
  }

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const sample = await makeSampleImageFile();
      setFiles([sample]);
      setDone(t({ bn: 'নমুনা ছবি তৈরি হয়েছে — চালিয়ে দেখুন।', en: 'Sample photo created — run it to see the result.' }));
    } catch {
      setError(t({ bn: 'নমুনা ছবি বানানো যায়নি।', en: 'Could not create the sample photo.' }));
    }
  }

  async function handleRound(): Promise<void> {
    if (files.length === 0) return;
    clearResults();
    setBusy(true);
    try {
      const out: RoundResult[] = [];
      for (const file of files) {
        setProgress(t({ bn: `গোল করা হচ্ছে: ${file.name}…`, en: `Rounding: ${file.name}…` }));
        const img = await loadImageFromFile(file);
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const r = radiusPxFor(radius, unit, w, h);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('no-canvas');
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, w, h);
        applyRoundedCorners(imageData.data, w, h, r);
        ctx.putImageData(imageData, 0, 0);
        const blob = await canvasToBlob(canvas, roundedMime(format));
        const url = URL.createObjectURL(blob);
        urlsRef.current.push(url);
        out.push({ name: roundedOutputName(file.name, format), blob, url, bytes: blob.size, width: w, height: h });
      }
      setProgress('');
      setResults(out);
      setDone(
        t({
          bn: `${out.length}টি ছবির কোণা গোল করা হয়েছে — কোণাগুলো এখন সত্যিই স্বচ্ছ, সাদা নয়।`,
          en: `${out.length} image${out.length === 1 ? '' : 's'} rounded — the corners are truly transparent, not white.`,
        }),
      );
    } catch {
      setProgress('');
      setError(t({ bn: 'গোল করা যায়নি — ছবিটি সঠিক কি না দেখুন।', en: 'Could not round the corners — check the file is a valid image.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ছবির কোণা গোল করুন" titleEn="Round Corners" descBn="ছবির কোণাগুলো মসৃণভাবে গোল করে স্বচ্ছ PNG বা WebP হিসেবে সংরক্ষণ করুন — ৫০% দিলে বৃত্ত বা পিল আকার হবে।" descEn="Give images rounded corners with smooth, anti-aliased edges and save them as transparent PNG or WebP — 50% makes a circle or a pill shape." />
      <PdfBatchLayout
        hasFile={files.length > 0}
        onRemoveFiles={removeFiles}
        onRun={() => void handleRound()}
        runDisabled={files.length === 0}
        busy={busy}
        runLabelBn="কোণা গোল করুন"
        runLabelEn="Round the corners"
        busyLabelBn="গোল করা হচ্ছে…"
        busyLabelEn="Rounding…"
        noteBn="কোণার পিক্সেল আংশিক স্বচ্ছ হয়, তাই কিনারা কাঁটাযুক্ত দেখায় না।"
        noteEn="Corner pixels become partly transparent, so the edge does not look jagged."
        dropZone={
          <PdfBatchDropZone
            inputId="round-corners-files"
            labelBn="ছবিগুলো এখানে ছাড়ুন"
            labelEn="Drop your images here"
            hintBn="একসাথে একাধিক ছবি চলবে, প্রতিটি সর্বোচ্চ ১০ MB। ছবি আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
            hintEn="Several at once, each at most 10 MB. Photos stay on your device; nothing is uploaded."
            accept="image/*"
            onFiles={(list) => addFiles(list)}
            below={
              <>
                <ButtonRow>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                    {t({ bn: 'নমুনা ছবি দিয়ে চেষ্টা করুন', en: 'Try with a sample photo' })}
                  </button>
                </ButtonRow>
                {files.length > 0 ? (
                  <ul style={{ margin: '12px 0 0', paddingLeft: 22, fontSize: 15, lineHeight: 1.9 }}>
                    {files.map((f, i) => (
                      <li key={`${f.name}-${i}`}>{f.name} — {(f.size / 1024).toFixed(1)} KB</li>
                    ))}
                  </ul>
                ) : null}
              </>
            }
          />
        }
        options={
          <>
            <label style={optionLabelStyle} htmlFor="round-radius">
              {t({ bn: 'কোণার ব্যাসার্ধ', en: 'Corner radius' })} — {radius}{unit === 'percent' ? '%' : ' px'}
            </label>
            <input
              id="round-radius"
              style={{ width: '100%' }}
              type="range"
              min={0}
              max={unit === 'percent' ? 50 : 200}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
            />
            <label style={optionLabelStyle} htmlFor="round-unit">
              {t({ bn: 'মাপের একক', en: 'Radius unit' })}
            </label>
            <select
              id="round-unit"
              style={inputStyle}
              value={unit}
              onChange={(e) => {
                const next = e.target.value as RadiusUnit;
                setUnit(next);
                setRadius(next === 'percent' ? 20 : 40);
              }}
            >
              <option value="percent">{t({ bn: 'শতাংশ — ছোট বাহুর শতাংশ', en: 'Percent — of the shorter side' })}</option>
              <option value="px">{t({ bn: 'পিক্সেল', en: 'Pixels' })}</option>
            </select>
            <label style={optionLabelStyle} htmlFor="round-format">
              {t({ bn: 'আউটপুট ফরম্যাট', en: 'Output format' })}
            </label>
            <select
              id="round-format"
              style={inputStyle}
              value={format}
              onChange={(e) => setFormat(e.target.value as RoundedFormat)}
            >
              <option value="png">{t({ bn: 'PNG — স্বচ্ছ কোণা', en: 'PNG — transparent corners' })}</option>
              <option value="webp">{t({ bn: 'WebP — ছোট ফাইল, স্বচ্ছ কোণা', en: 'WebP — smaller file, transparent corners' })}</option>
            </select>
            <p style={noteStyle}>
              {t({
                bn: 'শতাংশে দিলে বিভিন্ন আকারের ছবিতেও একই রকম দেখায়। বর্গাকার ছবিতে ৫০% দিলে পূর্ণ বৃত্ত হবে; চওড়া ছবিতে পিল আকার হবে।',
                en: 'Percent scales with the picture, so a batch of different sizes gets the same look. 50% on a square image makes a full circle; on a wide image it makes a pill shape.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {progress ? <p style={noteStyle} role="status">{progress}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {results.length > 0 ? (
              <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {results.map((r) => (
                  <div key={r.name} style={{ borderTop: '1px solid var(--line)', paddingTop: 12 }}>
                    <p style={{ margin: '0 0 8px', fontSize: 15 }}>
                      <strong>{r.name}</strong> — {r.width}×{r.height} px, {(r.bytes / 1024).toFixed(1)} KB
                    </p>
                    <img src={r.url} alt={r.name} style={{ width: '100%', maxWidth: 320, borderRadius: 8, display: 'block', marginBottom: 10, background: 'repeating-conic-gradient(#e8e4d8 0% 25%, #ffffff 0% 50%) 0 0 / 16px 16px' }} />
                    <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(r.name, r.blob)} />
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'একটি বা একাধিক ছবি ছাড়ুন।', en: 'Drop one or more pictures.' })}</li>
          <li>{t({ bn: 'ব্যাসার্ধ ঠিক করুন — শতাংশ বা পিক্সেল, যেকোনো একভাবে।', en: 'Set the radius — in percent or in pixels.' })}</li>
          <li>{t({ bn: 'কোণা গোল করুন চাপুন — স্বচ্ছ PNG বা WebP ফাইলগুলো সংরক্ষণ করুন।', en: 'Press Round the corners and save the transparent PNG or WebP files.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'কোণার ব্যাসার্ধ মানে সেই বৃত্তের আকার, যা প্রতিটি কোণাকে গোল করে। শতাংশে দিলে তা ছবির ছোট বাহুর অনুপাতে বদলায়, তাই বিভিন্ন আকারের ছবিতেও একই রকম দেখায়। কোণার পিক্সেলগুলো বক্ররেখা কতটুকু ঢেকেছে, সেই অনুযায়ী আংশিক স্বচ্ছ হয় — তাই কিনারা মসৃণ দেখায়, কাঁটাযুক্ত নয়। অ্যাপ আইকন, কার্ড, স্লাইড ও সোশ্যাল কার্ডে গোল কোণা আধুনিক ইন্টারফেসের সঙ্গে মানায়। ছবি ডিকোড, সম্পাদনা ও সংরক্ষণ — সবই এই ব্রাউজার ট্যাবেই হয়; ব্যক্তিগত বা অপ্রকাশিত ছবি কোনো সার্ভারে যায় না।', en: 'The corner radius is the size of the circle that rounds each corner. In percent it scales with the shorter side of the picture, so a batch of different sizes gets the same look. Corner pixels are partly transparent according to how much of each the curve covers, so edges look smooth, not jagged. Rounded images match modern interfaces, slides and social cards — app icons and cards included. Decoding, editing and saving all happen in this browser tab; private or unreleased pictures never reach a server.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'JPG কেন দেওয়া হয় না?', en: 'Why is JPG not offered?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'JPG স্বচ্ছতা ধরে রাখতে পারে না — গোল কোণাগুলো কোনো রঙে ভরে যেত। PNG ও WebP কোণা পরিষ্কার রাখে।', en: 'JPG cannot store transparency, so the rounded corners would be filled with a colour. PNG and WebP keep them clear.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'পূর্ণ বৃত্ত কীভাবে বানাব?', en: 'How do I make a perfect circle?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'বর্গাকার ছবিতে ৫০% দিন — কোণাগুলো মিলে বৃত্ত হয়ে যাবে। বর্গাকার করে কাটতে চাইলে সার্কেল ক্রপ টুলটি ব্যবহার করুন।', en: 'Use 50% on a square image — the corners meet into a circle. To crop the square for you, use the Circle Crop tool.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোণাগুলো কি সত্যিই স্বচ্ছ, নাকি সাদা?', en: 'Are the corners really transparent or just white?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'সত্যিই স্বচ্ছ — পাতা বা স্লাইডে ছবির পেছনে যা আছে, তা-ই দেখা যাবে। প্রিভিউতে দাবার ছকের মতো পটভূমি দেখানো হয়েছে স্বচ্ছতা বোঝাতে।', en: 'Truly transparent. They show whatever is behind the image on a page or slide. The preview uses a chequered background so you can see the transparency.' })}</p>
        </details>
      </div>
    </section>
  );
}
