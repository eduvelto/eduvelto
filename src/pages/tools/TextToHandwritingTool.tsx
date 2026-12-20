// Eduvelto — Text to Handwriting tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1). Text is drawn on
// a canvas in the browser — nothing is uploaded. English renders in the
// Caveat handwriting font; Bangla renders in a neat Bengali print font
// (said honestly in the UI — Bangla is not handwriting-style).
import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { ToolSection } from './eduToolUi';
import { errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, PrivacyNote, resultStyle } from './toolShared';
import { canvasToBlob, formatBytes } from '../../lib/tools/imageCanvas';
import { charsPerLineForWidth, computeHandwritingLayout } from '../../lib/tools/textToHandwriting';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';

const CANVAS_WIDTH = 1000;

async function ensureCaveatFont(fontSize: number): Promise<void> {
  if (typeof document === 'undefined') return;
  if (!document.querySelector('link[data-caveat-font]')) {
    const link = document.createElement('link');
    link.setAttribute('data-caveat-font', '1');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&display=swap';
    document.head.appendChild(link);
  }
  try {
    await document.fonts.load(`${fontSize}px Caveat`);
    await document.fonts.ready;
  } catch {
    // Font load failure is not fatal — canvas falls back to a neat font.
  }
}

export function TextToHandwritingTool() {
  const { t, lang } = useLanguage();
  const [text, setText] = useState('');
  const [ink, setInk] = useState<'blue' | 'black'>('blue');
  const [paper, setPaper] = useState<'white' | 'ruled'>('white');
  const [fontSize, setFontSize] = useState('32');
  const [lineHeight, setLineHeight] = useState('1.6');
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<{ width: number; height: number; size: number } | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  async function handleRender(): Promise<void> {
    if (!text.trim()) {
      setError('empty');
      return;
    }
    const size = parseLocalizedNumber(fontSize) ?? NaN;
    const lh = Number(lineHeight);
    if (!Number.isFinite(size) || size < 16 || size > 80 || !Number.isFinite(lh) || lh <= 0) {
      setError('bad-size');
      return;
    }
    setBusy(true);
    setError(null);
    setResultUrl(null);
    setResultInfo(null);
    try {
      await ensureCaveatFont(size);
      const layout = computeHandwritingLayout(text, charsPerLineForWidth(CANVAS_WIDTH, size), size, lh);
      const canvas = document.createElement('canvas');
      canvas.width = CANVAS_WIDTH;
      canvas.height = layout.heightPx;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('no context');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (paper === 'ruled') {
        ctx.strokeStyle = '#c8d8e8';
        ctx.lineWidth = 1;
        for (let y = 40 + size * lh; y < canvas.height - 20; y += size * lh) {
          ctx.beginPath();
          ctx.moveTo(40, y);
          ctx.lineTo(canvas.width - 40, y);
          ctx.stroke();
        }
      }
      ctx.fillStyle = ink === 'blue' ? '#1a3a8f' : '#222222';
      ctx.font = `${size}px Caveat, "Noto Sans Bengali", sans-serif`;
      ctx.textBaseline = 'top';
      layout.lines.forEach((line, i) => {
        ctx.fillText(line, 40, 40 + i * size * lh);
      });
      const blob = await canvasToBlob(canvas, format, 0.92);
      setResultInfo({ width: canvas.width, height: canvas.height, size: blob.size });
      setResultUrl(URL.createObjectURL(blob));
    } catch {
      setError('failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <ToolSection
      id="text-handwriting-title"
      titleBn="লেখাকে হাতের লেখায় বদলান"
      titleEn="Text to Handwriting"
      descBn="লেখা টাইপ করুন — হাতের লেখার মতো ছবি বানান। ইংরেজি হাতের লেখার স্টাইলে, বাংলা পরিষ্কার ছাপার অক্ষরে দেখাবে।"
      descEn="Type text and turn it into a handwriting-style image. English renders in a handwriting font; Bangla renders in neat print."
    >
      <div>
        <label style={labelStyle} htmlFor="hw-text">{t({ bn: 'লেখা', en: 'Text' })}</label>
        <textarea
          id="hw-text"
          style={{ ...inputStyle, minHeight: 120, resize: 'vertical' }}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t({ bn: 'এখানে লিখুন…', en: 'Write here…' })}
        />
      </div>
      <div style={{ ...gridStyle, marginTop: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="hw-ink">{t({ bn: 'কালির রং', en: 'Ink colour' })}</label>
          <select id="hw-ink" style={inputStyle} value={ink} onChange={(e) => setInk(e.target.value as 'blue' | 'black')}>
            <option value="blue">{t({ bn: 'নীল', en: 'Blue' })}</option>
            <option value="black">{t({ bn: 'কালো', en: 'Black' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="hw-paper">{t({ bn: 'কাগজ', en: 'Paper' })}</label>
          <select id="hw-paper" style={inputStyle} value={paper} onChange={(e) => setPaper(e.target.value as 'white' | 'ruled')}>
            <option value="white">{t({ bn: 'সাদা', en: 'White' })}</option>
            <option value="ruled">{t({ bn: 'দাগকাটা (রুলড)', en: 'Ruled' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="hw-size">{t({ bn: 'অক্ষরের আকার (পিক্সেল)', en: 'Font size (pixels)' })}</label>
          <input id="hw-size" style={inputStyle} type="text" inputMode="numeric" value={fontSize} onChange={(e) => setFontSize(e.target.value)} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="hw-lineheight">{t({ bn: 'লাইনের ফাঁক', en: 'Line height' })}</label>
          <select id="hw-lineheight" style={inputStyle} value={lineHeight} onChange={(e) => setLineHeight(e.target.value)}>
            <option value="1.4">1.4</option>
            <option value="1.6">1.6</option>
            <option value="2">2.0</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="hw-format">{t({ bn: 'ফরম্যাট', en: 'Format' })}</label>
          <select id="hw-format" style={inputStyle} value={format} onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')}>
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPG</option>
          </select>
        </div>
      </div>
      <p style={noteStyle}>
        {t({
          bn: 'সৎ কথা: ইংরেজি Caveat হাতের লেখার ফন্টে দেখাবে; বাংলা হাতের লেখার ফন্ট নেই বলে পরিষ্কার ছাপার অক্ষরে দেখাবে।',
          en: 'Honest note: English shows in the Caveat handwriting font; Bangla has no handwriting font here, so it shows in neat print.',
        })}
      </p>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleRender()} loading={busy} disabled={!text.trim()}>
          {t({ bn: 'ছবি বানান', en: 'Make image' })}
        </Button>
      </div>
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'empty'
            ? t({ bn: 'প্রথমে কিছু লেখা লিখুন।', en: 'Write some text first.' })
            : error === 'bad-size'
              ? t({ bn: 'অক্ষরের আকার ১৬–৮০ পিক্সেলের মধ্যে দিন।', en: 'Font size must be between 16 and 80 pixels.' })
              : t({ bn: 'ছবি বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the image — please try again.' })}
        </p>
      ) : null}
      {resultUrl && resultInfo ? (
        <div style={resultStyle} role="status">
          <p style={{ margin: '0 0 6px', fontSize: 16 }}>
            <strong>
              {t({ bn: 'ফলাফল: ', en: 'Result: ' })}
              {resultInfo.width}×{resultInfo.height}
              {t({ bn: ' পিক্সেল • ', en: ' px • ' })}
              {formatBytes(resultInfo.size)}
            </strong>
          </p>
          <img src={resultUrl} alt={t({ bn: 'হাতের লেখার ছবির প্রিভিউ', en: 'Handwriting image preview' })} style={{ display: 'block', maxWidth: '100%', marginTop: 12, borderRadius: 8, border: '1px solid var(--line)' }} />
          <a ref={downloadRef} href={resultUrl} download={format === 'image/png' ? 'handwriting.png' : 'handwriting.jpg'} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
      <PrivacyNote />
    </ToolSection>
  );
}
