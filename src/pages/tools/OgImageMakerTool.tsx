// Eduvelto — OG Image Maker tool UI (Social batch, 6 Dec 2026,
// PrintxPDF replication).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: drawOgImage() in src/lib/tools/ogImageMaker.ts — a 1200 by
// 630 link-preview card drawn on canvas from the title, subtitle and
// site name, in the user's own background, text and accent colours,
// with four layouts (left, centred, bottom band, left panel). Long
// titles wrap and shrink to fit, ending with an ellipsis only if very
// long. The image uses the device's standard system font, so it looks
// slightly different on a Mac, Windows or Android. No logo or photo —
// text cards only. Download is a PNG for the og:image tag.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle } from './toolUi';
import { PdfBatchLayout, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import RewardedAdButton from '../../components/RewardedAdButton';
import { drawOgImage, ogContrastRatio, OG_HEIGHT, OG_WIDTH, type OgLayout } from '../../lib/tools/ogImageMaker';
import { localNum } from './imageToolShared';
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
  color: 'var(--tool-primary, #0a3d2c)',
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

const colorInputStyle: CSSProperties = {
  width: 56,
  height: 44,
  padding: 4,
  borderRadius: 8,
  border: '1px solid var(--line)',
  background: 'var(--surface)',
  cursor: 'pointer',
};

const colorRowStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  marginTop: 8,
};

const resultStyle: CSSProperties = {
  marginTop: 14,
  padding: '18px 16px',
  borderRadius: 12,
  background: 'var(--teal-soft)',
  boxShadow: 'var(--shadow-sm)',
};

const previewStyle: CSSProperties = {
  width: '100%',
  height: 'auto',
  borderRadius: 10,
  border: '1px solid var(--line)',
  display: 'block',
};

const EXAMPLE_TITLE = 'ভর্তি পরীক্ষার প্রস্তুতি — এক জায়গায় সবকিছু';
const EXAMPLE_SUBTITLE = 'প্রশ্নব্যাংক, মডেল টেস্ট আর গাইডলাইন';
const EXAMPLE_SITE = 'eduvelto.com';
const EXAMPLE_TITLE_EN = 'Admission test preparation — everything in one place';
const EXAMPLE_SUBTITLE_EN = 'Question bank, model tests and guidelines';

export function OgImageMakerTool() {
  const { t, lang } = useLanguage();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [siteName, setSiteName] = useState('');
  const [layout, setLayout] = useState<OgLayout>('left');
  const [background, setBackground] = useState('#0a3d2c');
  const [textColor, setTextColor] = useState('#ffffff');
  const [accentColor, setAccentColor] = useState('#d9a441');
  const [error, setError] = useState<'no-title' | null>(null);
  const [made, setMade] = useState(false);

  const layoutLabel: Record<OgLayout, { bn: string; en: string }> = {
    left: { bn: 'বামে সাজানো', en: 'Left aligned' },
    center: { bn: 'মাঝখানে সাজানো', en: 'Centred' },
    band: { bn: 'নিচে রঙের ব্যান্ড', en: 'Band along the bottom' },
    panel: { bn: 'বামে রঙের প্যানেল', en: 'Panel on the left' },
  };

  function draw(): void {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawOgImage(canvas, { title, subtitle, siteName, layout, background, textColor, accentColor });
  }

  // Live preview: redraw whenever any input changes.
  useEffect(() => {
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, subtitle, siteName, layout, background, textColor, accentColor]);

  function clearResults(): void {
    setError(null);
    setMade(false);
  }

  function loadExample(): void {
    clearResults();
    setTitle(lang === 'bn' ? EXAMPLE_TITLE : EXAMPLE_TITLE_EN);
    setSubtitle(lang === 'bn' ? EXAMPLE_SUBTITLE : EXAMPLE_SUBTITLE_EN);
    setSiteName(EXAMPLE_SITE);
    setLayout('left');
    setBackground('#0a3d2c');
    setTextColor('#ffffff');
    setAccentColor('#d9a441');
  }

  function handleRun(): void {
    setError(null);
    if (title.trim().length === 0) {
      setError('no-title');
      setMade(false);
      return;
    }
    draw();
    setMade(true);
  }

  function handleDownload(): void {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob('og-image.png', blob);
    }, 'image/png');
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ওজি ইমেজ মেকার" titleEn="OG Image Maker" descBn="১২০০ × ৬৩০ পিক্সেলের লিংক প্রিভিউ ছবি বানান — শিরোনাম, সাবটাইটেল ও সাইটের নাম দিয়ে, নিজের রং ও লেআউটে, সোশ্যাল শেয়ার ও og:image ট্যাগের জন্য।" descEn="Make a 1200 by 630 link preview image with your title, subtitle and colours, for social shares and the og:image tag." />
      <PdfBatchLayout
        hasFile={title.length > 0}
        onRemoveFiles={() => { setTitle(''); setSubtitle(''); setSiteName(''); clearResults(); }}
        onRun={handleRun}
        runDisabled={title.trim().length === 0}
        runLabelBn="ছবি বানান"
        runLabelEn="Make the image"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Making…"
        noteBn=""
        dropZone={
          <div>
            <label style={optionLabelStyle} htmlFor="og-image-maker-title">
              {t({ bn: 'শিরোনাম', en: 'Title' })}
            </label>
            <textarea
              id="og-image-maker-title"
              style={{ ...inputStyle, minHeight: 90, resize: 'vertical' }}
              value={title}
              placeholder={t({ bn: 'শিরোনাম লিখুন…', en: 'Type your title…' })}
              onChange={(e) => { setTitle(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="og-image-maker-subtitle">
              {t({ bn: 'সাবটাইটেল (ঐচ্ছিক)', en: 'Subtitle (optional)' })}
            </label>
            <input
              id="og-image-maker-subtitle"
              style={inputStyle}
              type="text"
              value={subtitle}
              placeholder={t({ bn: 'এক লাইনে ছোট বিবরণ…', en: 'A short one-line description…' })}
              onChange={(e) => { setSubtitle(e.target.value); clearResults(); }}
            />
            <label style={optionLabelStyle} htmlFor="og-image-maker-site">
              {t({ bn: 'সাইটের নাম (ঐচ্ছিক)', en: 'Site name (optional)' })}
            </label>
            <input
              id="og-image-maker-site"
              style={inputStyle}
              type="text"
              value={siteName}
              placeholder="eduvelto.com"
              onChange={(e) => { setSiteName(e.target.value); clearResults(); }}
            />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={loadExample}>
                {t({ bn: 'উদাহরণ দিয়ে চেষ্টা করুন', en: 'Try an example' })}
              </button>
            </div>
          </div>
        }
        options={
          <>
            <label style={optionLabelStyle} htmlFor="og-image-maker-layout">
              {t({ bn: 'লেআউট', en: 'Layout' })}
            </label>
            <select
              id="og-image-maker-layout"
              style={inputStyle}
              value={layout}
              onChange={(e) => { setLayout(e.target.value as OgLayout); clearResults(); }}
            >
              {(['left', 'center', 'band', 'panel'] as OgLayout[]).map((l) => (
                <option key={l} value={l}>{t(layoutLabel[l])}</option>
              ))}
            </select>
            <span style={{ ...optionLabelStyle, marginTop: 16 }}>{t({ bn: 'পেছনের রং', en: 'Background colour' })}</span>
            <div style={colorRowStyle}>
              <input id="og-image-maker-background" aria-label={t({ bn: 'পেছনের রং', en: 'Background colour' })} style={colorInputStyle} type="color" value={background} onChange={(e) => { setBackground(e.target.value); clearResults(); }} />
              <span style={{ fontSize: 14, color: 'var(--heading)' }}>{background}</span>
            </div>
            <span style={{ ...optionLabelStyle, marginTop: 16 }}>{t({ bn: 'লেখার রং', en: 'Text colour' })}</span>
            <div style={colorRowStyle}>
              <input id="og-image-maker-text" aria-label={t({ bn: 'লেখার রং', en: 'Text colour' })} style={colorInputStyle} type="color" value={textColor} onChange={(e) => { setTextColor(e.target.value); clearResults(); }} />
              <span style={{ fontSize: 14, color: 'var(--heading)' }}>{textColor}</span>
            </div>
            <span style={{ ...optionLabelStyle, marginTop: 16 }}>{t({ bn: 'অ্যাকসেন্ট রং', en: 'Accent colour' })}</span>
            <div style={colorRowStyle}>
              <input id="og-image-maker-accent" aria-label={t({ bn: 'অ্যাকসেন্ট রং', en: 'Accent colour' })} style={colorInputStyle} type="color" value={accentColor} onChange={(e) => { setAccentColor(e.target.value); clearResults(); }} />
              <span style={{ fontSize: 14, color: 'var(--heading)' }}>{accentColor}</span>
            </div>
            <p style={noteStyle}>
              {t({
                bn: 'লম্বা শিরোনাম কয়েক লাইনে ভেঙে যায় আর আকার ছোট হতে থাকে — খুব লম্বা হলে শেষে … বসে।',
                en: 'Long titles wrap onto several lines and the size steps down until they fit, ending with an ellipsis only if the title is very long.',
              })}
            </p>
          </>
        }
      >
        {error ? (
          <p style={errorStyle} role="alert">
            {t({ bn: 'আগে শিরোনাম লিখুন।', en: 'Enter a title first.' })}
          </p>
        ) : null}
        {(() => {
          const ratio = ogContrastRatio(textColor, background);
          return ratio !== null && ratio < 3 ? (
            <p style={errorStyle} role="alert">
              {t({
                bn: 'সতর্কতা: লেখার রং আর পেছনের রং খুব কাছাকাছি — শিরোনাম পড়া কঠিন হবে। একটি রং বদলে দিন।',
                en: 'Warning: the text and background colours are very close — the title will be hard to read. Change one of them.',
              })}
            </p>
          ) : null;
        })()}
        <div style={resultStyle}>
          <p style={{ margin: '0 0 12px', fontSize: 15, lineHeight: 1.7 }}>
            {t({ bn: `প্রিভিউ — ${localNum(lang, OG_WIDTH)} × ${localNum(lang, OG_HEIGHT)} পিক্সেল`, en: `Preview — ${OG_WIDTH} × ${OG_HEIGHT} pixels` })}
          </p>
          <canvas
            ref={canvasRef}
            width={OG_WIDTH}
            height={OG_HEIGHT}
            style={previewStyle}
            aria-label={t({ bn: 'লিংক প্রিভিউ ছবির প্রিভিউ', en: 'Link preview image preview' })}
          />
          {made ? (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
              <RewardedAdButton lang={lang} onFreeDownload={handleDownload} />
            </div>
          ) : null}
        </div>
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'শিরোনাম লিখুন — সাবটাইটেল ও সাইটের নাম চাইলে যোগ করুন।', en: 'Enter your title in Open Graph Image Maker. Add a subtitle and a site name if you like.' })}</li>
          <li>{t({ bn: 'লেআউট ও রং বেছে নিন — বামে সাজানো, মাঝখানে, নিচে ব্যান্ড, বা বামে প্যানেল।', en: 'Choose a layout and colours. Left aligned, centred, a band along the bottom or a panel on the left.' })}</li>
          <li>{t({ bn: 'ছবি বানান চাপুন ও PNG ডাউনলোড করুন — নিজের সাইটে আপলোড করে og:image ট্যাগে বসান।', en: 'Press Make the image and download the PNG. Upload it to your site and point the og:image tag at it.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'লিংক সোশ্যাল নেটওয়ার্কে বা চ্যাট অ্যাপে শেয়ার করলে যে ছবিটি দেখায়, সেটাই Open Graph ছবি। পাতায় og:image মেটা ট্যাগ দিয়ে এটি বসানো হয়। সাধারণ আকার ১২০০ × ৬৩০ পিক্সেল — Facebook, LinkedIn, X ও বেশিরভাগ মেসেঞ্জারে মানানসই অনুপাত। ছবি ছাড়া পাতা শুধু খালি লিংক হিসেবে শেয়ার হয়; পরিষ্কার শিরোনামের কার্ডে ক্লিক বেশি পড়ে।', en: 'The picture that appears when a link is shared on social networks and in chat apps. A page sets it with a meta tag, og:image. The common size is 1200 by 630 pixels, a ratio of about 1.91 to 1, which suits Facebook, LinkedIn, X and most messengers.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'কোন ফন্ট ব্যবহার হয়?', en: 'Which font does it use?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'আপনার ডিভাইসের সাধারণ সিস্টেম ফন্ট — তাই Mac, Windows বা Android-এ ছবিটি সামান্য আলাদা দেখাতে পারে।', en: "Your device's standard system font, so the image looks slightly different on a Mac, Windows or Android." })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'লোগো বা ছবি কি বসাতে পারব?', en: 'Can I add a logo or a photo?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'এই টুলে নয় — এটি শুধু লেখার কার্ড বানায়। ছবিকে ১২০০ × ৬৩০-এ বসাতে Social Media Image Resizer ব্যবহার করুন।', en: 'Not in this tool. It makes text cards. To fit a photo to 1200 by 630, use the Social Media Image Resizer with the Open Graph size.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এটি কি আমার সাইটে মেটা ট্যাগ বসিয়ে দেয়?', en: 'Does it add the meta tag to my site?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — ছবিটি নিজের সাইটে আপলোড করে নিজে og:image ট্যাগ বসান, বা CMS-এ সেট করুন।', en: 'No. Upload the image to your site and add the og:image tag yourself, or set it in your CMS.' })}</p>
        </details>
      </div>
    </section>
  );
}
