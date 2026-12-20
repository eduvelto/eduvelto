// Eduvelto — LaTeX to Image tool UI (pi7 image-tools build, 5 Dec 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1). KaTeX +
// html2canvas are loaded ONLY by dynamic import() inside the render
// handler — never statically. Everything runs in the browser.
import { useRef, useState } from 'react';
import { normalizeBanglaDigits } from '../../lib/tools/banglaDigits';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { ToolSection } from './eduToolUi';
import { errorStyle, gridStyle, inputStyle, labelStyle, noteStyle, resultStyle } from './toolShared';
import { canvasToBlob, formatBytes } from '../../lib/tools/imageCanvas';
import { LATEX_EXAMPLES, validateLatex } from '../../lib/tools/latexToImage';

export function LatexToImageTool() {
  const { t, lang } = useLanguage();
  const [latex, setLatex] = useState('');
  const [fontSize, setFontSize] = useState('32');
  const [bg, setBg] = useState<'white' | 'transparent'>('white');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultInfo, setResultInfo] = useState<{ width: number; height: number; size: number } | null>(null);
  const renderRef = useRef<HTMLDivElement | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);

  async function handleRender(): Promise<void> {
    const check = validateLatex(latex);
    if (!check.valid) {
      setError(check.error === 'empty' ? 'empty' : 'unbalanced');
      return;
    }
    const size = Number(fontSize);
    if (!Number.isFinite(size) || size < 12 || size > 96) {
      setError('bad-size');
      return;
    }
    const node = renderRef.current;
    if (!node) {
      setError('failed');
      return;
    }
    setBusy(true);
    setError(null);
    setResultUrl(null);
    setResultInfo(null);
    try {
      const katex = await import('katex');
      await import('katex/dist/katex.min.css');
      const html2canvas = (await import('html2canvas')).default;
      node.innerHTML = katex.renderToString(latex.trim(), { throwOnError: false, displayMode: true });
      node.style.fontSize = `${size}px`;
      node.style.color = '#111111';
      node.style.backgroundColor = bg === 'white' ? '#ffffff' : 'transparent';
      await document.fonts.ready;
      const canvas = await html2canvas(node, {
        backgroundColor: bg === 'white' ? '#ffffff' : null,
        scale: 2,
      });
      const blob = await canvasToBlob(canvas, 'image/png');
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
      id="latex-image-title"
      titleBn="LaTeX থেকে ছবি"
      titleEn="LaTeX to Image"
      descBn="গাণিতিক সূত্র LaTeX-এ লিখুন — সুন্দর ছবি (PNG) বানান। KaTeX দিয়ে রেন্ডার হয়।"
      descEn="Write a maths formula in LaTeX and get a clean PNG image. Rendered with KaTeX."
    >
      <div>
        <label style={labelStyle} htmlFor="latex-input">{t({ bn: 'LaTeX সূত্র', en: 'LaTeX formula' })}</label>
        <textarea
          id="latex-input"
          style={{ ...inputStyle, minHeight: 80, resize: 'vertical', fontFamily: 'monospace' }}
          value={latex}
          onChange={(e) => setLatex(e.target.value)}
          placeholder="\frac{a}{b}"
        />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
        {LATEX_EXAMPLES.map((ex) => (
          <button
            key={ex.latex}
            type="button"
            style={{ minHeight: 36, padding: '6px 12px', borderRadius: 8, border: '1px solid var(--line)', background: 'var(--surface)', color: 'var(--heading)', fontSize: 14, cursor: 'pointer' }}
            onClick={() => setLatex(ex.latex)}
          >
            {ex.label}
          </button>
        ))}
      </div>
      <div style={{ ...gridStyle, marginTop: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="latex-size">{t({ bn: 'অক্ষরের আকার (পিক্সেল)', en: 'Font size (pixels)' })}</label>
          <input id="latex-size" style={inputStyle} type="text" inputMode="numeric" value={fontSize} onChange={(e) => setFontSize(normalizeBanglaDigits(e.target.value))} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="latex-bg">{t({ bn: 'পেছন', en: 'Background' })}</label>
          <select id="latex-bg" style={inputStyle} value={bg} onChange={(e) => setBg(e.target.value as 'white' | 'transparent')}>
            <option value="white">{t({ bn: 'সাদা', en: 'White' })}</option>
            <option value="transparent">{t({ bn: 'স্বচ্ছ (transparent)', en: 'Transparent' })}</option>
          </select>
        </div>
      </div>
      <p style={noteStyle}>{t({ bn: 'উদাহরণ: \\frac{a}{b} মানে a/b ভগ্নাংশ।', en: 'Example: \\frac{a}{b} means the fraction a over b.' })}</p>
      <div style={{ marginTop: 14 }}>
        <Button onClick={() => void handleRender()} loading={busy} disabled={!latex.trim()}>
          {t({ bn: 'ছবি বানান', en: 'Make image' })}
        </Button>
      </div>
      {/* Hidden render target for KaTeX + html2canvas (never shown as a result). */}
      <div ref={renderRef} aria-hidden="true" style={{ position: 'absolute', left: -9999, top: 0, padding: 24, display: 'inline-block' }} />
      {error ? (
        <p style={errorStyle} role="alert">
          {error === 'empty'
            ? t({ bn: 'প্রথমে একটি LaTeX সূত্র লিখুন।', en: 'Write a LaTeX formula first.' })
            : error === 'unbalanced'
              ? t({ bn: 'ব্র্যাকেট মিলছে না — { } [ ] ( ) ঠিক করে লিখুন।', en: 'Brackets do not balance — check your { } [ ] ( ).' })
              : error === 'bad-size'
                ? t({ bn: 'অক্ষরের আকার ১২–৯৬ পিক্সেলের মধ্যে দিন।', en: 'Font size must be between 12 and 96 pixels.' })
                : t({ bn: 'ছবি বানানো যায়নি — সূত্রটি ঠিক আছে কি না দেখুন।', en: 'Could not make the image — check the formula.' })}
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
          <img src={resultUrl} alt={t({ bn: 'সূত্রের ছবির প্রিভিউ', en: 'Formula image preview' })} style={{ display: 'block', maxWidth: '100%', marginTop: 12, borderRadius: 8, border: '1px solid var(--line)', background: '#fff' }} />
          <a ref={downloadRef} href={resultUrl} download="formula.png" style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          <RewardedAdButton lang={lang} durationSeconds={15} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </ToolSection>
  );
}
