// Eduvelto — Image to ASCII Art tool UI (6 Dec 2026, Images batch).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Engine: imageDataToAscii() in src/lib/tools/imageToAscii.ts (pure
// luminance mapping); the page draws the image to a canvas and passes
// the pixels here. Width 20–300 characters, three character sets,
// invert for light text on a dark background. Copy the text or save
// it as a .txt file. Plain text only — no colour, only brightness.
// 100% in-browser; nothing is uploaded.
import { useState, type CSSProperties } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { ToolHero, noteStyle, ButtonRow } from './toolUi';
import { PdfBatchLayout, PdfBatchDropZone, infoSectionStyle, infoTitleStyle, infoTextStyle, infoListStyle, faqSummaryStyle, faqAnswerStyle } from './PdfBatchLayout';
import { CopyBtn } from './eduToolUi';
import RewardedAdButton from '../../components/RewardedAdButton';
import { loadImageFromFile } from '../../lib/tools/imageCanvas';
import { MAX_IMAGE_FILE_BYTES } from '../../lib/tools/imageTools';
import { makeSampleImageFile } from '../../lib/tools/imageRoundCorners';
import {
  ASCII_CHARSETS, ASCII_DEFAULT_WIDTH, ASCII_MAX_WIDTH, ASCII_MIN_WIDTH,
  imageDataToAscii, type AsciiCharsetId,
} from '../../lib/tools/imageToAscii';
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

const asciiPreStyle: CSSProperties = {
  margin: '10px 0 0',
  padding: 12,
  background: '#ffffff',
  border: '1px solid var(--line)',
  borderRadius: 8,
  overflow: 'auto',
  fontFamily: 'monospace',
  fontSize: 9,
  lineHeight: 1,
  letterSpacing: 0,
  whiteSpace: 'pre',
};

export function ImageToAsciiTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [width, setWidth] = useState(ASCII_DEFAULT_WIDTH);
  const [charset, setCharset] = useState<AsciiCharsetId>('simple');
  const [invert, setInvert] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [ascii, setAscii] = useState<string | null>(null);
  const [lines, setLines] = useState(0);

  function clearResults(): void {
    setError(null);
    setDone(null);
    setAscii(null);
    setLines(0);
  }

  function handleFile(next: File | null): void {
    clearResults();
    if (!next) {
      setFile(null);
      return;
    }
    if (!next.type.startsWith('image/')) {
      setFile(null);
      setError(t({ bn: 'একটি ছবির ফাইল বাছুন।', en: 'Choose an image file.' }));
      return;
    }
    if (next.size > MAX_IMAGE_FILE_BYTES) {
      setFile(null);
      setError(t({ bn: 'ছবিটি ১০ MB-এর বেশি — ছোট ছবি বাছুন।', en: 'The photo is over 10 MB — choose a smaller photo.' }));
      return;
    }
    setFile(next);
  }

  function removeFiles(): void {
    setFile(null);
    clearResults();
  }

  async function makeSample(): Promise<void> {
    clearResults();
    try {
      const sample = await makeSampleImageFile();
      setFile(sample);
      setDone(t({ bn: 'নমুনা ছবি তৈরি হয়েছে — চালিয়ে দেখুন।', en: 'Sample photo created — run it to see the result.' }));
    } catch {
      setError(t({ bn: 'নমুনা ছবি বানানো যায়নি।', en: 'Could not create the sample photo.' }));
    }
  }

  async function handleConvert(): Promise<void> {
    if (!file) return;
    clearResults();
    setBusy(true);
    try {
      const img = await loadImageFromFile(file);
      const canvas = document.createElement('canvas');
      // Downscale wide images before sampling: ASCII needs at most a
      // few hundred pixels across, and this keeps it fast.
      const scale = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('no-canvas');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const text = imageDataToAscii(imageData.data, canvas.width, canvas.height, width, charset, invert);
      setAscii(text);
      setLines(text.split('\n').length);
      setDone(
        t({
          bn: `ASCII আর্ট তৈরি হয়েছে — ${width} অক্ষর চওড়া, ${text.split('\n').length} লাইন। কপি করুন বা .txt ফাইল হিসেবে সংরক্ষণ করুন।`,
          en: `ASCII art ready — ${width} characters wide, ${text.split('\n').length} lines. Copy it or save it as a .txt file.`,
        }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : t({ bn: 'ASCII আর্ট বানানো যায়নি — ছবিটি সঠিক কি না দেখুন।', en: 'Could not make the ASCII art — check the file is a valid image.' }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="ev-card" style={{ marginTop: 16, padding: '18px 16px' }}>
      <ToolHero titleBn="ছবি থেকে ASCII আর্ট" titleEn="Image to ASCII" descBn="ছবিকে অক্ষরের শিল্পে বদলে নিন — প্রস্থ, অক্ষরের সেট ও উল্টো মোড বেছে নিন, তারপর কপি বা ডাউনলোড করুন।" descEn="Turn a picture into ASCII art at the width you choose, with several character sets and an inverted mode for dark backgrounds." />
      <PdfBatchLayout
        hasFile={file !== null}
        onRemoveFiles={removeFiles}
        onRun={() => void handleConvert()}
        runDisabled={file === null}
        busy={busy}
        runLabelBn="ASCII আর্ট বানান"
        runLabelEn="Make ASCII art"
        busyLabelBn="বানানো হচ্ছে…"
        busyLabelEn="Making…"
        noteBn="সেটিংস বদলালে আবার চালান — লেখাটি নতুন করে তৈরি হবে।"
        noteEn="Change the settings and run again — the text is rebuilt."
        dropZone={
          <PdfBatchDropZone
            inputId="ascii-image-file"
            labelBn="ছবিটি এখানে ছাড়ুন"
            labelEn="Drop your image here"
            hintBn="যেকোনো ছবি চলবে, সর্বোচ্চ ১০ MB। বেশি কনট্রাস্টের ছবি ও সাধারণ আকার সবচেয়ে পরিষ্কার ফল দেয়। ছবি আপনার ডিভাইসেই থাকে, কোথাও আপলোড হয় না।"
            hintEn="Any image up to 10 MB. High-contrast pictures and simple shapes give the clearest results. Photos stay on your device; nothing is uploaded."
            accept="image/*"
            onFiles={(list) => handleFile(list[0] ?? null)}
            below={
              <>
                <ButtonRow>
                  <button type="button" style={{ minHeight: 40, padding: '0 14px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', cursor: 'pointer', fontWeight: 600 }} onClick={() => void makeSample()}>
                    {t({ bn: 'নমুনা ছবি দিয়ে চেষ্টা করুন', en: 'Try with a sample photo' })}
                  </button>
                </ButtonRow>
                {file ? (
                  <p style={{ ...noteStyle, marginTop: 12 }}>{t({ bn: 'ফাইল: ', en: 'File: ' })}{file.name}</p>
                ) : null}
              </>
            }
          />
        }
        options={
          <>
            <label style={optionLabelStyle} htmlFor="ascii-width">
              {t({ bn: 'প্রস্থ (অক্ষর)', en: 'Width (characters)' })} — {width}
            </label>
            <input
              id="ascii-width"
              style={{ width: '100%' }}
              type="range"
              min={ASCII_MIN_WIDTH}
              max={ASCII_MAX_WIDTH}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
            />
            <label style={optionLabelStyle} htmlFor="ascii-charset">
              {t({ bn: 'অক্ষরের সেট', en: 'Character set' })}
            </label>
            <select
              id="ascii-charset"
              style={inputStyle}
              value={charset}
              onChange={(e) => setCharset(e.target.value as AsciiCharsetId)}
            >
              {(Object.keys(ASCII_CHARSETS) as AsciiCharsetId[]).map((key) => (
                <option key={key} value={key}>{t({ bn: ASCII_CHARSETS[key].labelBn, en: ASCII_CHARSETS[key].labelEn })}</option>
              ))}
            </select>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, minHeight: 44, marginTop: 12 }}>
              <input type="checkbox" checked={invert} onChange={(e) => setInvert(e.target.checked)} />
              {t({ bn: 'উল্টো করুন — গাঢ় পটভূমিতে হালকা লেখার জন্য', en: 'Invert — for light text on a dark background' })}
            </label>
            <p style={noteStyle}>
              {t({
                bn: 'অক্ষরগুলো হালকা থেকে গাঢ় ক্রমে সাজানো — ফাঁকা জায়গা, বিন্দু, শেষে @। প্রতিটি কোষের উজ্জ্বলতা অনুযায়ী অক্ষর মেলে।',
                en: 'Characters run from light to dark — a space, a dot, and finally @. Each cell of the picture is matched to the character whose density fits its brightness.',
              })}
            </p>
          </>
        }
      >
        {error ? <p style={errorStyle} role="alert">{error}</p> : null}
        {done ? (
          <div style={resultStyle} role="status">
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7 }}>{done}</p>
            {ascii !== null ? (
              <>
                <pre style={asciiPreStyle}>{ascii}</pre>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
                  <CopyBtn text={ascii} labelBn="ASCII কপি করুন" labelEn="Copy ASCII" />
                </div>
                <div style={{ marginTop: 12 }}>
                  <RewardedAdButton
                    lang={lang}
                    onFreeDownload={() => downloadBlob('ascii-art.txt', new Blob([ascii], { type: 'text/plain;charset=utf-8' }))}
                  />
                </div>
                <p style={{ ...noteStyle, marginTop: 10 }}>
                  {t({
                    bn: `${lines} লাইন — মনোস্পেস ফন্টে দেখুন, নইলে অক্ষরগুলো বেঁকে যাবে।`,
                    en: `${lines} lines — view it in a monospaced font, or the characters will skew.`,
                  })}
                </p>
              </>
            ) : null}
          </div>
        ) : null}
      </PdfBatchLayout>
      <div style={infoSectionStyle}>
        <h3 style={infoTitleStyle}>{t({ bn: 'কীভাবে করবেন', en: 'How to do it' })}</h3>
        <ol style={infoListStyle}>
          <li>{t({ bn: 'ছবি ছাড়ুন — বেশি কনট্রাস্টের ছবি ও সাধারণ আকার সবচেয়ে পরিষ্কার ফল দেয়।', en: 'Add an image — high-contrast pictures and simple shapes give the clearest results.' })}</li>
          <li>{t({ bn: 'প্রস্থ ও অক্ষরের সেট ঠিক করুন — গাঢ় পটভূমিতে দেখাতে হলে উল্টো (Invert) টিক দিন।', en: 'Set the width and characters — tick Invert if it will be shown light on dark.' })}</li>
          <li>{t({ bn: 'চালান — লেখাটি কপি করুন বা .txt ফাইল হিসেবে সংরক্ষণ করুন।', en: 'Run it — copy the text or save it as a .txt file.' })}</li>
        </ol>
        <h3 style={infoTitleStyle}>{t({ bn: 'এই টুল সম্পর্কে', en: 'About this tool' })}</h3>
        <p style={infoTextStyle}>{t({ bn: 'ASCII আর্টে ছবির প্রতিটি ছোট অংশের উজ্জ্বলতা অনুযায়ী একটি অক্ষর বসে — হালকা জায়গায় ফাঁকা বা বিন্দু, গাঢ় জায়গায় # বা @। অক্ষরগুলো প্রায় দ্বিগুণ লম্বা বলে সারিগুলো অর্ধেক করা হয়, যাতে আর্টটি ছবির অনুপাত ধরে রাখে। স্বচ্ছ পিক্সেল সাদা ধরা হয়, তাই সেখানে ফাঁকা জায়গা আসে। কোডের মন্তব্য, README, টার্মিনাল টুলের লোগো বা চ্যাটে — সাধারণ লেখা যায় এমন যেকোনো জায়গায় এটি বসানো যায়। ছবি ডিকোড ও রূপান্তর — সবই এই ব্রাউজার ট্যাবেই হয়।', en: 'In ASCII art each small cell of the picture is matched to a character by its brightness — light areas get a space or a dot, dark areas get # or @. Rows are halved because characters are about twice as tall as wide, so the art keeps the picture’s proportions. Transparent pixels are treated as white, so they become spaces. It pastes anywhere that accepts plain text — code comments and READMEs, a terminal tool’s logo or banner, chats and posts. Decoding and converting all happen in this browser tab.' })}</p>
        <h3 style={infoTitleStyle}>{t({ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' })}</h3>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'আমার এডিটরে ছবিটা টানা-বাঁকা দেখাচ্ছে কেন?', en: 'Why does it look stretched in my editor?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'ASCII আর্টের জন্য মনোস্পেস ফন্ট দরকার — যেখানে প্রতিটি অক্ষর সমান চওড়া। সারিগুলো আগে থেকেই অর্ধেক করা আছে, কারণ অক্ষর প্রায় দ্বিগুণ লম্বা।', en: 'ASCII art needs a monospaced font, where every character is the same width. Rows are already halved to allow for characters being about twice as tall as wide.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'এতে কি রং থাকে?', en: 'Does it keep colour?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'না — এটি সাধারণ লেখা, যাতে রং থাকে না। শুধু উজ্জ্বলতাই ব্যবহার করা হয়।', en: 'No, it produces plain text, which has no colour. Only brightness is used.' })}</p>
        </details>
        <details>
          <summary style={faqSummaryStyle}>{t({ bn: 'স্বচ্ছ পিক্সেল কীভাবে ধরা হয়?', en: 'How are transparent pixels treated?' })}</summary>
          <p style={faqAnswerStyle}>{t({ bn: 'সাদা হিসেবে — তাই সাধারণ মোডে সেখানে ফাঁকা জায়গা আসে।', en: 'As white, so they become spaces in normal mode.' })}</p>
        </details>
      </div>
    </section>
  );
}
