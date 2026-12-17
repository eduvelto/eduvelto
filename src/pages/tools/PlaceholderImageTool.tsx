// Eduvelto — Placeholder Image Generator tool UI (Design batch,
// 6 Dec 2026, PrintxPDF replication). Renders inside ToolsDetailPage's
// PageShell (no own h1 / Breadcrumb). Engine: buildPlaceholderSvg()
// in src/lib/tools/placeholderImage.ts. Make a placeholder image of
// any size with your own colours and text, as PNG, JPG or SVG.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { CopyButton, ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildPlaceholderSvg, placeholderLabel, placeholderFontSize, placeholderFileName, placeholderSvgDataUrl, PLACEHOLDER_MAX_SIDE, type PlaceholderFormat } from '../../lib/tools/placeholderImage';
import { downloadBlob } from '../../lib/tools/pdfSample';
import { parseLocalizedNumber, toBanglaDigits } from '../../lib/tools/banglaDigits';

const errorStyle: CSSProperties = { marginTop: 14, color: '#b3261e', fontSize: 14 };
const optionLabelStyle: CSSProperties = { display: 'block', margin: '12px 0 4px', fontSize: 14, fontWeight: 600, color: 'var(--tool-primary, #0a3d2c)' };
const inputStyle: CSSProperties = { width: '100%', minHeight: 40, padding: '0 10px', borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', color: 'var(--heading)', fontSize: 15 };
const resultStyle: CSSProperties = { marginTop: 14, padding: '18px 16px', borderRadius: 12, background: 'var(--teal-soft)', boxShadow: 'var(--shadow-sm)' };

export function PlaceholderImageTool() {
  const { t, lang } = useLanguage();
  const [widthText, setWidthText] = useState('800');
  const [heightText, setHeightText] = useState('600');
  const width = parseLocalizedNumber(widthText) ?? Number.NaN;
  const height = parseLocalizedNumber(heightText) ?? Number.NaN;
  const [bg, setBg] = useState('#cccccc');
  const [fg, setFg] = useState('#333333');
  const [text, setText] = useState('');
  const [format, setFormat] = useState<PlaceholderFormat>('png');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [made, setMade] = useState(false);
  const [outputName, setOutputName] = useState('');
  const invalidate = () => { setError(null); setDone(null); setMade(false); };

  const opts = { width, height, bg, fg, text };
  let previewUrl = '';
  let libError: string | null = null;
  try {
    previewUrl = placeholderSvgDataUrl(opts);
  } catch (err) {
    libError = err instanceof Error ? err.message : '';
  }

  function makeImage(): void {
    setError(null);
    setDone(null);
    if (libError) {
      setError(libError);
      return;
    }
    setMade(true);
    setDone(t({ bn: 'ছবি তৈরি হয়েছে — নিচে প্রিভিউ দেখুন।', en: 'The image is ready — see the preview below.' }));
  }

  function downloadRaster(fmt: 'png' | 'jpg'): void {
    if (typeof document === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setError(t({ bn: 'ছবি আঁকা যায়নি।', en: 'The image could not be drawn.' }));
      return;
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    const label = placeholderLabel(opts);
    ctx.fillStyle = fg;
    ctx.font = `${placeholderFontSize(width, height, label)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, width / 2, height / 2);
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(placeholderFileName(opts, fmt, outputName), blob);
      else setError(t({ bn: 'ছবি আঁকা যায়নি।', en: 'The image could not be drawn.' }));
    }, fmt === 'jpg' ? 'image/jpeg' : 'image/png');
  }

  function download(): void {
    if (format === 'svg') {
      downloadBlob(placeholderFileName(opts, 'svg', outputName), new Blob([buildPlaceholderSvg(opts)], { type: 'image/svg+xml;charset=utf-8' }));
    } else {
      downloadRaster(format);
    }
  }

  function colorRow(id: string, labelBn: string, labelEn: string, value: string, setValue: (v: string) => void) {
    return (
      <div>
        <label style={optionLabelStyle} htmlFor={id}>{t({ bn: labelBn, en: labelEn })}</label>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            id={id}
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000'}
            onChange={(e) => { setValue(e.target.value); invalidate(); }}
            style={{ width: 48, height: 40, padding: 2, borderRadius: 8, border: '1px solid var(--line)', background: '#ffffff', cursor: 'pointer' }}
          />
          <input
            type="text"
            value={value}
            onChange={(e) => { setValue(e.target.value); invalidate(); }}
            placeholder="#cccccc"
            aria-label={t({ bn: labelBn, en: labelEn })}
            style={inputStyle}
          />
        </div>
      </div>
    );
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="প্লেসহোল্ডার ছবি জেনারেটর" titleEn="Placeholder Image Generator" descBn="যেকোনো সাইজের প্লেসহোল্ডার ছবি বানান — নিজের রং আর লেখা দিয়ে, PNG, JPG বা SVG হিসেবে।" descEn="Make a placeholder image of any size with your own colours and text, as PNG, JPG or SVG." />
      <PdfBatchLayout
        hasFile={false}
        onRemoveFiles={() => {}}
        onRun={makeImage}
        runDisabled={previewUrl.length === 0}
        runLabelBn="ছবি তৈরি করুন"
        runLabelEn="Make the image"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Making…"
        noteBn="মকআপে আসল ছবির বদলে ঠিক মাপের অস্থায়ী ছবি বসান।"
        noteEn="Use an exact-size stand-in image in a mockup until the real artwork is ready."
        dropZone={
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 12px' }}>
              <div>
                <label style={optionLabelStyle} htmlFor="placeholder-width">{t({ bn: 'প্রস্থ (px)', en: 'Width (px)' })}</label>
                <input id="placeholder-width" type="text" inputMode="numeric" value={widthText} onChange={(e) => { setWidthText(e.target.value); invalidate(); }} style={inputStyle} />
              </div>
              <div>
                <label style={optionLabelStyle} htmlFor="placeholder-height">{t({ bn: 'উচ্চতা (px)', en: 'Height (px)' })}</label>
                <input id="placeholder-height" type="text" inputMode="numeric" value={heightText} onChange={(e) => { setHeightText(e.target.value); invalidate(); }} style={inputStyle} />
              </div>
            </div>
            {colorRow('placeholder-bg', 'পটভূমির রং', 'Background colour', bg, setBg)}
            {colorRow('placeholder-fg', 'লেখার রং', 'Text colour', fg, setFg)}
            <label style={optionLabelStyle} htmlFor="placeholder-text">{t({ bn: 'লেখা (খালি রাখলে সাইজ দেখাবে)', en: 'Label (blank shows the dimensions)' })}</label>
            <input
              id="placeholder-text"
              type="text"
              value={text}
              onChange={(e) => { setText(e.target.value); invalidate(); }}
              placeholder="Hero image"
              style={inputStyle}
            />
            {libError ? <p style={errorStyle} role="alert">{libError}</p> : null}
            {previewUrl ? (
              <div style={{ marginTop: 14, borderRadius: 12, border: '1px solid var(--line)', overflow: 'hidden', background: '#ffffff' }}>
                <img src={previewUrl} alt={placeholderLabel(opts)} style={{ display: 'block', width: '100%', height: 'auto', maxHeight: 320, objectFit: 'contain' }} />
              </div>
            ) : null}
            <p style={noteStyle}>{t({ bn: `এক পাশে সর্বোচ্চ ${toBanglaDigits(PLACEHOLDER_MAX_SIDE)} পিক্সেল। লম্বা লেখা প্রস্থের ভেতরে ধরাতে ছোট হয়ে যায়।`, en: `Up to ${PLACEHOLDER_MAX_SIDE} by ${PLACEHOLDER_MAX_SIDE} pixels. Long labels shrink to fit the width.` })}</p>
          </div>
        }
        options={
          <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
            <legend style={optionLabelStyle}>{t({ bn: 'ফরম্যাটের নিয়ম', en: 'Format options' })}</legend>
            <label style={optionLabelStyle} htmlFor="placeholder-format">{t({ bn: 'ফরম্যাট', en: 'Format' })}</label>
            <select id="placeholder-format" value={format} onChange={(e) => { setFormat(e.target.value as PlaceholderFormat); invalidate(); }} style={inputStyle}>
              <option value="png">PNG</option>
              <option value="jpg">JPG</option>
              <option value="svg">SVG</option>
            </select>
            <label style={optionLabelStyle} htmlFor="placeholder-output">{t({ bn: 'নতুন ফাইলের নাম', en: 'New file name' })}</label>
            <input id="placeholder-output" type="text" value={outputName} maxLength={110} onChange={(e) => setOutputName(e.target.value)} placeholder="placeholder.png" style={inputStyle} />
            <p style={noteStyle}>{t({ bn: 'SVG ছোট একটি টেক্সট ফাইল, যেকোনো সাইজে তীক্ষ্ণ থাকে; এটি দেখার প্রোগ্রামের সিস্টেম ফন্ট ব্যবহার করে, তাই অক্ষরগুলো কম্পিউটার ভেদে একটু আলাদা দেখাতে পারে।', en: 'SVG is a tiny text file that stays sharp at any size; it uses the viewer\'s system font, so the lettering can look slightly different between computers.' })}</p>
          </fieldset>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done && made && previewUrl ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: '0 0 8px', fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <CopyButton text={buildPlaceholderSvg(opts)} labelBn="SVG কপি করুন" labelEn="Copy SVG" />
              <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={download} />
            </div>
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'সাইজ ঠিক করুন — পিক্সেলে প্রস্থ আর উচ্চতা।', en: 'Set the size in Placeholder Image Generator. Width and height in pixels.' })}</li>
          <li>{t({ bn: 'রং, লেখা আর ফরম্যাট বেছে নিন — লেখা খালি রাখলে সাইজ দেখাবে। PNG, JPG বা SVG নিন।', en: 'Choose colours, text and format. Leave the text blank to show the dimensions. Pick PNG, JPG or SVG.' })}</li>
          <li>{t({ bn: 'ছবি তৈরি করে ডাউনলোড করুন — প্রিভিউ দেখা গেলে ডাউনলোড লিংক পাবেন।', en: 'Press Make the image and download it. A preview appears with a download link.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'প্লেসহোল্ডার ছবি হলো ঠিক সাইজের একটি সাধারণ ছবি, যা মকআপে বা তৈরির কাজ চলা পেজে ব্যবহার করা হয় যতক্ষণ না আসল ছবি বা আর্টওয়ার্ক তৈরি হয়। তার উপর সাইজ লেখা থাকলে সবাই বুঝতে পারে চূড়ান্ত ছবিটি কত বড় হতে হবে।', en: 'A plain image of the right size used in a mockup or a page under construction until the real photo or artwork is ready. Showing the size on it tells everyone what the final image must be.' })}</p>
        <p style={infoTextStyle}>{t({ bn: 'সোশ্যাল ব্যানার, বিজ্ঞাপনের জায়গা বা হিরো ছবি — ঠিক পিক্সেল সাইজে বানান। নিজের লেখা দিন, যেমন "Hero image" বা "Product photo", যাতে উদ্দেশ্য পরিষ্কার থাকে।', en: 'Make social banners, ad slots or hero images at the precise pixel size. Write your own label, such as "Hero image" or "Product photo", so the purpose is clear.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কত বড় ছবি বানানো যায়?', en: 'How big can the image be?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: `সর্বোচ্চ ${toBanglaDigits(PLACEHOLDER_MAX_SIDE)} × ${toBanglaDigits(PLACEHOLDER_MAX_SIDE)} পিক্সেল। লম্বা লেখা প্রস্থের ভেতরে ধরাতে ছোট হয়ে যায়।`, en: `Up to ${PLACEHOLDER_MAX_SIDE} by ${PLACEHOLDER_MAX_SIDE} pixels. Long labels shrink to fit the width.` })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন ফন্ট ব্যবহার হয়?', en: 'Which font is used?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'আপনার সিস্টেম ফন্ট, যেমন Segoe UI, San Francisco বা Roboto। SVG-তে ফন্ট বেছে নেয় সেটি যে প্রোগ্রাম খোলে।', en: 'Your system font, such as Segoe UI, San Francisco or Roboto. In the SVG, the font is chosen by whatever program opens it.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'ছবি বা আইকন কি যোগ করা যায়?', en: 'Can I add an image or icon?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না। এটি এক লাইন মাঝখানে লেখাসহ সমতল রং বানায়।', en: 'No. It makes a flat colour with one line of centred text.' })}</p>
        </details>
      </div>
    </section>
  );
}
