// Eduvelto — PDF Watermark tool UI (Batch 3, 27 Nov 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/pdfPageOps.ts (pdf-lib, lazy).
// HONEST LIMIT: the watermark uses pdf-lib's built-in Helvetica font,
// which has no Bangla glyphs — Bangla letters become '?' in the PDF.
// The UI states this plainly and shows the Latin-safe preview.

import { useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { getPdfPageCount, latinSafeText, sanitizePdfFileName, stampPdfWatermark, type WatermarkColor, type WatermarkPosition } from '../../lib/tools/pdfPageOps';
import { downloadBlob, formatFileSize, pdfOutputName } from '../../lib/tools/pdfSample';
import { localizePdfError, looksLikePdf } from '../../lib/tools/pdfErrorText';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import { PdfFilePicker, PdfOutputNameField } from './pdfSingleFileShared';
import { parsePageSelection } from '../../lib/tools/pdfSplitter';
import {
  cardStyle, errorStyle, gridStyle, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, inputStyle, isOverLimit, labelStyle,
  noteStyle, PrivacyNote, resultStyle, Tile, tileGridStyle, trustChipStyle,
} from './toolShared';

const POSITIONS: { value: WatermarkPosition; bn: string; en: string }[] = [
  { value: 'center', bn: 'মাঝখানে (তির্যক)', en: 'Centre (diagonal)' },
  { value: 'tiled', bn: 'টাইলড (সব জায়গায়)', en: 'Tiled (all over)' },
  { value: 'top-left', bn: 'ওপরে বামে', en: 'Top left' },
  { value: 'top-right', bn: 'ওপরে ডানে', en: 'Top right' },
  { value: 'bottom-left', bn: 'নিচে বামে', en: 'Bottom left' },
  { value: 'bottom-right', bn: 'নিচে ডানে', en: 'Bottom right' },
];

const COLORS: { value: WatermarkColor; bn: string; en: string }[] = [
  { value: 'grey', bn: 'ধূসর', en: 'Grey' },
  { value: 'red', bn: 'লাল', en: 'Red' },
  { value: 'blue', bn: 'নীল', en: 'Blue' },
  { value: 'black', bn: 'কালো', en: 'Black' },
];

export function PdfWatermarkTool() {
  const { t, lang } = useLanguage();
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [text, setText] = useState('');
  const [opacity, setOpacity] = useState('0.3');
  const [fontSize, setFontSize] = useState('48');
  const [position, setPosition] = useState<WatermarkPosition>('center');
  const [rotation, setRotation] = useState('45');
  const [color, setColor] = useState<WatermarkColor>('grey');
  const [pageList, setPageList] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ blob: Blob; text: string; opacityPct: number; stampedPages: number; originalPages: number; originalBytes: number } | null>(null);
  const [outputName, setOutputName] = useState('');

  // Any option change makes a finished result stale.
  function invalidate(): void { setResult(null); }

  function clearFile(): void {
    setFile(null); setPageCount(null); setResult(null); setError(null); setOutputName(''); setPageList('');
  }

  async function handleFile(next: File): Promise<void> {
    setResult(null); setPageCount(null); setError(null);
    if (!looksLikePdf(next)) {
      setFile(null);
      setError(t({ bn: 'শুধু পিডিএফ ফাইল চলবে — একটি .pdf ফাইল বাছুন।', en: 'Only PDF files work — choose a .pdf file.' }));
      return;
    }
    if (isOverLimit(next)) {
      setFile(null);
      setError(t({ bn: 'ফাইলটি ১০ MB-এর বেশি — ছোট ফাইল বাছুন।', en: 'The file is over 10 MB — choose a smaller file.' }));
      return;
    }
    try {
      const pages = await getPdfPageCount(next);
      setFile(next);
      setPageCount(pages);
      setOutputName(pdfOutputName(next.name, 'watermarked'));
    } catch (e) {
      setFile(null);
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    }
  }

  async function handleStamp(): Promise<void> {
    if (!file || !text.trim() || pageCount === null) return;
    const size = parseLocalizedNumber(fontSize);
    if (size === null || size < 8 || size > 200) {
      setError(t({ bn: 'অক্ষরের আকার ৮ থেকে ২০০ পয়েন্টের মধ্যে লিখুন (বাংলা সংখ্যাও চলবে)।', en: 'Write a font size between 8 and 200 points (Bangla digits work too).' }));
      return;
    }
    setBusy(true); setError(null); setResult(null);
    try {
      const pages =
        pageList.trim() ? parsePageSelection(pageList, pageCount) : undefined;
      const blob = await stampPdfWatermark(file, {
        text,
        opacity: Number(opacity),
        fontSize: size,
        position,
        angleDeg: Number(rotation),
        color,
        pages,
      });
      setResult({
        blob,
        text: latinSafeText(text.trim()),
        opacityPct: Math.round(Number(opacity) * 100),
        stampedPages: pages ? pages.length : pageCount,
        originalPages: pageCount,
        originalBytes: file.size,
      });
    } catch (e) {
      setError(localizePdfError(e, lang === 'bn' ? 'bn' : 'en'));
    } finally {
      setBusy(false);
    }
  }

  const safePreview = latinSafeText(text);

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="pdf-watermark-title">
      <div style={heroStyle}>
        <h2 id="pdf-watermark-title" style={heroTitleStyle}>{t({ bn: 'পিডিএফ ওয়াটারমার্ক', en: 'PDF Watermark' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'PDF-এর পাতায় নিজের নাম বা লেখা ওয়াটারমার্ক হিসেবে বসান — সব পাতায় বা বাছা পাতায়।', en: 'Add your name or text as a watermark on PDF pages — every page or only the ones you choose.' })}</p>
        <span style={trustChipStyle}>{t({ bn: '১০ MB পর্যন্ত', en: 'Up to 10 MB' })}</span>
      </div>
      <PdfFilePicker id="pdf-wm-file" labelBn="পিডিএফ ফাইল" labelEn="PDF file" file={file} pageCount={pageCount} maxMb={10} onFile={(f) => void handleFile(f)} onClear={clearFile} />
      <div style={{ ...gridStyle, marginTop: 12 }}>
        <div>
          <label style={labelStyle} htmlFor="pdf-wm-text">{t({ bn: 'ওয়াটারমার্কের লেখা', en: 'Watermark text' })}</label>
          <input id="pdf-wm-text" style={inputStyle} type="text" value={text} maxLength={60} onChange={(e) => { setText(e.target.value); invalidate(); }} placeholder="Eduvelto" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="pdf-wm-position">{t({ bn: 'অবস্থান', en: 'Position' })}</label>
          <select id="pdf-wm-position" style={inputStyle} value={position} onChange={(e) => { setPosition(e.target.value as WatermarkPosition); invalidate(); }}>
            {POSITIONS.map((p) => (
              <option key={p.value} value={p.value}>{t({ bn: p.bn, en: p.en })}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="pdf-wm-opacity">{t({ bn: 'অস্বচ্ছতা (opacity): ', en: 'Opacity: ' })}{Math.round(Number(opacity) * 100)}%</label>
          <input id="pdf-wm-opacity" style={inputStyle} type="range" min="0.1" max="1" step="0.05" value={opacity} onChange={(e) => { setOpacity(e.target.value); invalidate(); }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="pdf-wm-size">{t({ bn: 'অক্ষরের আকার (pt, ৮–২০০; বাংলা সংখ্যাও চলবে)', en: 'Font size (pt, 8–200; Bangla digits work)' })}</label>
          <input id="pdf-wm-size" style={inputStyle} type="text" inputMode="numeric" value={fontSize} onChange={(e) => { setFontSize(e.target.value); invalidate(); }} aria-describedby="pdf-wm-size-hint" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="pdf-wm-rotation">{t({ bn: 'ঘোরানো (ডিগ্রি): ', en: 'Rotation (degrees): ' })}{rotation}°</label>
          <input id="pdf-wm-rotation" style={inputStyle} type="range" min="-90" max="90" step="5" value={rotation} onChange={(e) => { setRotation(e.target.value); invalidate(); }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="pdf-wm-color">{t({ bn: 'রং', en: 'Colour' })}</label>
          <select id="pdf-wm-color" style={inputStyle} value={color} onChange={(e) => { setColor(e.target.value as WatermarkColor); invalidate(); }}>
            {COLORS.map((c) => (
              <option key={c.value} value={c.value}>{t({ bn: c.bn, en: c.en })}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="pdf-wm-pages">{t({ bn: 'কোন পাতায় (যেমন 1, 3-5; খালি রাখলে সব পাতায়)', en: 'Pages (e.g. 1, 3-5; leave empty for all pages)' })}</label>
          <input id="pdf-wm-pages" style={inputStyle} type="text" inputMode="numeric" value={pageList} onChange={(e) => { setPageList(e.target.value); invalidate(); }} placeholder="1, 3-5" disabled={pageCount === null} />
        </div>
      </div>
      {text.trim() ? (
        <p style={noteStyle} role="status">
          {t({ bn: 'পিডিএফে যেভাবে বসবে: ', en: 'How it will appear in the PDF: ' })}
          <strong>{safePreview}</strong>
          {safePreview !== text.trim() ? ` — ${t({ bn: 'বাংলা অক্ষর PDF-এর ফন্টে নেই, তাই "?" দেখাবে। ইংরেজি লেখা ব্যবহার করুন।', en: 'Bangla letters are not in the PDF font, so they show as "?". Please use English text.' })}` : ''}
        </p>
      ) : null}
      {pageCount !== null && file ? (
        <p style={noteStyle}>{t({ bn: 'এই পিডিএফে মোট পাতা: ', en: 'This PDF has ' })}{pageCount}{pageList.trim() ? t({ bn: 'টি — ওয়াটারমার্ক শুধু বাছা পাতাগুলোতে বসবে।', en: ' page(s) — the watermark goes only on the chosen pages.' }) : t({ bn: 'টি — ওয়াটারমার্ক সব পাতায় বসবে।', en: ' page(s) — the watermark goes on every page.' })}</p>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleStamp()} loading={busy} disabled={!file || !text.trim()}>
          {busy ? t({ bn: 'ওয়াটারমার্ক বসানো হচ্ছে…', en: 'Adding watermark…' }) : t({ bn: 'ওয়াটারমার্ক বসান', en: 'Add watermark' })}
        </Button>
        <Button onClick={() => { setText('Eduvelto'); invalidate(); }}>{t({ bn: 'উদাহরণ লোড করুন', en: 'Load example' })}</Button>
      </div>
      {file ? <PdfOutputNameField id="pdf-wm-output-name" value={outputName} onChange={setOutputName} /> : null}
      <PrivacyNote />
      {error ? <p style={errorStyle} role="alert">{error}</p> : null}
      {result ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'ওয়াটারমার্ক', en: 'Watermark' })}</p>
          <p style={headlineStyle}>{result.text}</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'ছাপ পড়া পাতা', en: 'Pages stamped' })} value={`${result.stampedPages} / ${result.originalPages}`} />
            <Tile label={t({ bn: 'অস্বচ্ছতা', en: 'Opacity' })} value={`${result.opacityPct}%`} />
            <Tile label={t({ bn: 'মূল ফাইলের আকার', en: 'Original file size' })} value={formatFileSize(result.originalBytes)} />
            <Tile label={t({ bn: 'নতুন ফাইলের আকার', en: 'New file size' })} value={formatFileSize(result.blob.size)} />
          </div>
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadBlob(sanitizePdfFileName(outputName, 'watermarked.pdf'), result.blob)} />
        </div>
      ) : null}
    </section>
  );
}
