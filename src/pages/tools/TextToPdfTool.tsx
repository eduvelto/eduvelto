// Eduvelto — Text to PDF tool UI (Batch 3, 27 Nov 2026).
// Renders inside ToolsDetailPage's PageShell (no own h1 / Breadcrumb).
// Logic in src/lib/tools/textPdf.ts (jsPDF, lazy).
// BANGLA (7 Dec 2026, coordinator #8): Bangla lines now render
// correctly — they are drawn on a canvas (the browser shapes Bangla)
// and embedded as pictures in the PDF. English/Latin lines stay real
// text. The UI states this plainly: Bangla lines look right, but
// their text cannot be selected or copied.

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { Button } from '../../components/ui';
import RewardedAdButton from '../../components/RewardedAdButton';
import { buildTextPdf, hasNonLatin1, TEXT_PDF_PAGE_SIZES, type TextPdfFont, type TextPdfPageSize } from '../../lib/tools/textPdf';
import { parseLocalizedNumber } from '../../lib/tools/banglaDigits';
import {
  cardStyle, errorStyle, gridStyle, headlineLabelStyle, headlineStyle,
  heroDescStyle, heroStyle, heroTitleStyle, inputStyle, labelStyle,
  noteStyle, resultStyle, Tile, tileGridStyle,
} from './toolShared';

const EXAMPLE_EN = 'Eduvelto — Learn Without Limits, Grow Beyond Horizons\n\nWrite your notes, assignment or letter here. This tool turns plain text into a clean PDF. Bangla lines are drawn as pictures, so they look right but cannot be selected; English lines stay real text.';

export function TextToPdfTool() {
  const { t, lang } = useLanguage();
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [fontSize, setFontSize] = useState('12');
  const [font, setFont] = useState<TextPdfFont>('helvetica');
  const [pageSize, setPageSize] = useState<TextPdfPageSize>('a4');
  const [marginMm, setMarginMm] = useState('17');
  const [pageNumbers, setPageNumbers] = useState(true);
  const [fileName, setFileName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const downloadRef = useRef<HTMLAnchorElement | null>(null);
  const [resultBytes, setResultBytes] = useState(0);
  const [hadBanglaBuild, setHadBanglaBuild] = useState(false);

  const stats = useMemo(() => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return { words, chars: text.length, hadBangla: hasNonLatin1(text + title) };
  }, [text, title]);

  const urlsRef = useRef<string[]>([]);
  useEffect(() => () => { urlsRef.current.forEach((u) => URL.revokeObjectURL(u)); }, []);
  function clearResult(): void { setResultUrl(null); }

  async function handleBuild(): Promise<void> {
    if (!text.trim()) return;
    const size = parseLocalizedNumber(fontSize);
    const margin = parseLocalizedNumber(marginMm);
    if (size === null || size < 6 || size > 36 || margin === null || margin < 5 || margin > 60) {
      setError('bad-options');
      return;
    }
    setBusy(true); setError(null); setResultUrl(null);
    try {
      const blob = await buildTextPdf(text, {
        title: title.trim() || undefined,
        fontSize: size,
        font,
        pageSize,
        marginMm: margin,
        pageNumbers,
      });
      setResultBytes(blob.size);
      setHadBanglaBuild(stats.hadBangla);
      const url = URL.createObjectURL(blob);
      urlsRef.current.push(url);
      setResultUrl(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'failed');
    } finally {
      setBusy(false);
    }
  }

  const downloadName = `${(fileName.trim().replace(/\.pdf$/i, '') || 'text').replace(/[\\/:*?"<>|]/g, '_')}.pdf`;

  return (
    <section className="ev-card" style={cardStyle} aria-labelledby="text-to-pdf-title">
      <div style={heroStyle}>
        <h2 id="text-to-pdf-title" style={heroTitleStyle}>{t({ bn: 'লেখা থেকে পিডিএফ', en: 'Text to PDF' })}</h2>
        <p style={heroDescStyle}>{t({ bn: 'সাদা লেখা থেকে PDF ফাইল তৈরি করুন।', en: 'Create a PDF file from plain text.' })}</p>
      </div>
      <div style={gridStyle}>
        <div>
          <label style={labelStyle} htmlFor="text-pdf-title">{t({ bn: 'শিরোনাম (ঐচ্ছিক)', en: 'Title (optional)' })}</label>
          <input id="text-pdf-title" style={inputStyle} type="text" value={title} onChange={(e) => { setTitle(e.target.value); clearResult(); }} placeholder="My notes" />
        </div>
        <div>
          <label style={labelStyle} htmlFor="text-pdf-size">{t({ bn: 'অক্ষরের আকার (pt)', en: 'Font size (pt)' })}</label>
          <input id="text-pdf-size" style={inputStyle} type="text" inputMode="decimal" value={fontSize} onChange={(e) => { setFontSize(e.target.value); clearResult(); }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="text-pdf-font">{t({ bn: 'ফন্ট', en: 'Font' })}</label>
          <select id="text-pdf-font" style={inputStyle} value={font} onChange={(e) => { setFont(e.target.value as TextPdfFont); clearResult(); }}>
            <option value="helvetica">{t({ bn: 'স্যান্স (Helvetica)', en: 'Sans (Helvetica)' })}</option>
            <option value="times">{t({ bn: 'সেরিফ (Times)', en: 'Serif (Times)' })}</option>
            <option value="courier">{t({ bn: 'মনোস্পেস (Courier)', en: 'Monospaced (Courier)' })}</option>
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="text-pdf-page-size">{t({ bn: 'পাতার আকার', en: 'Page size' })}</label>
          <select id="text-pdf-page-size" style={inputStyle} value={pageSize} onChange={(e) => { setPageSize(e.target.value as TextPdfPageSize); clearResult(); }}>
            {(Object.keys(TEXT_PDF_PAGE_SIZES) as TextPdfPageSize[]).map((s) => (
              <option key={s} value={s}>{TEXT_PDF_PAGE_SIZES[s].labelEn}</option>
            ))}
          </select>
        </div>
        <div>
          <label style={labelStyle} htmlFor="text-pdf-margin">{t({ bn: 'মার্জিন (মিমি)', en: 'Margin (mm)' })}</label>
          <input id="text-pdf-margin" style={inputStyle} type="text" inputMode="decimal" value={marginMm} onChange={(e) => { setMarginMm(e.target.value); clearResult(); }} />
        </div>
        <div>
          <label style={labelStyle} htmlFor="text-pdf-filename">{t({ bn: 'ফাইলের নাম (ঐচ্ছিক)', en: 'File name (optional)' })}</label>
          <input id="text-pdf-filename" style={inputStyle} type="text" value={fileName} onChange={(e) => setFileName(e.target.value)} placeholder="text" />
        </div>
      </div>
      <label style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.6, color: 'var(--heading)', cursor: 'pointer', marginTop: 12 }}>
        <input
          type="checkbox"
          checked={pageNumbers}
          onChange={(e) => { setPageNumbers(e.target.checked); clearResult(); }}
          style={{ marginTop: 4 }}
        />
        <span>{t({ bn: 'পাতার নম্বর দিন', en: 'Number the pages' })}</span>
      </label>
      <div style={{ marginTop: 12 }}>
        <label style={labelStyle} htmlFor="text-pdf-text">{t({ bn: 'লেখা', en: 'Text' })}</label>
        <textarea
          id="text-pdf-text"
          style={{ ...inputStyle, minHeight: 180, resize: 'vertical', lineHeight: 1.6 }}
          value={text}
          onChange={(e) => { setText(e.target.value); clearResult(); }}
          placeholder={t({ bn: 'এখানে লিখুন…', en: 'Write here…' })}
        />
      </div>
      <p style={noteStyle} role="status">
        {t({ bn: 'শব্দ: ', en: 'Words: ' })}{stats.words}
        {' · '}
        {t({ bn: 'অক্ষর: ', en: 'Characters: ' })}{stats.chars}
      </p>
      {stats.hadBangla ? (
        <p style={{ ...noteStyle, color: '#8a5a00' }} role="status">
          {t({
            bn: 'নোট: বাংলা লাইনগুলো PDF-এ ছবি হিসেবে যাবে — দেখতে ঠিক থাকবে, তবে সেই লাইনের লেখা নির্বাচন বা কপি করা যাবে না। ইংরেজি লাইন আসল লেখাই থাকবে।',
            en: 'Note: Bangla lines go into the PDF as pictures — they look right, but that text cannot be selected or copied. English lines stay real text.',
          })}
        </p>
      ) : null}
      <div style={{ marginTop: 14, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <Button onClick={() => void handleBuild()} loading={busy} disabled={!text.trim()}>
          {t({ bn: 'পিডিএফ বানান', en: 'Make PDF' })}
        </Button>
        <Button onClick={() => { setTitle('Eduvelto Notes'); setText(EXAMPLE_EN); clearResult(); }}>
          {t({ bn: 'উদাহরণ লোড করুন', en: 'Load example' })}
        </Button>
      </div>
      {error ? (
        <p style={errorStyle} role="alert">{error === 'bad-options' ? t({ bn: 'অক্ষরের আকার ৬–৩৬ pt এবং মার্জিন ৫–৬০ মিমির মধ্যে সংখ্যা লিখুন। বাংলা সংখ্যাও চলবে।', en: 'Enter a font size of 6–36 pt and a margin of 5–60 mm. Bangla digits work too.' }) : t({ bn: 'পিডিএফ বানানো যায়নি — আবার চেষ্টা করুন।', en: 'Could not make the PDF — please try again.' })}</p>
      ) : null}
      {resultUrl ? (
        <div style={resultStyle} role="status">
          <p style={headlineLabelStyle}>{t({ bn: 'পিডিএফ তৈরি', en: 'PDF ready' })}</p>
          <p style={headlineStyle}>{title.trim() || 'Document'}</p>
          <div style={tileGridStyle}>
            <Tile label={t({ bn: 'শব্দ', en: 'Words' })} value={stats.words} />
            <Tile label={t({ bn: 'অক্ষর', en: 'Characters' })} value={stats.chars} />
            <Tile label={t({ bn: 'পিডিএফের আকার', en: 'PDF size' })} value={`${(resultBytes / 1024).toFixed(1)} KB`} />
          </div>
          {hadBanglaBuild ? (
            <p style={noteStyle}>{t({ bn: 'বাংলা লাইনগুলো ছবি হিসেবে গেছে — দেখতে ঠিক আছে, তবে সেই লাইনের লেখা নির্বাচন করা যায় না।', en: 'Bangla lines went in as pictures — they look right, but that text cannot be selected.' })}</p>
          ) : null}
          <a ref={downloadRef} href={resultUrl} download={downloadName} style={{ display: 'none' }} aria-hidden="true" tabIndex={-1} />
          {/* Ads rollout B2 (27 Nov 2026): this download goes through RewardedAdButton — Free Download is live, the 30s Unlock stays disabled until AdSense approval (never a fake timer). */}
          <RewardedAdButton lang={lang} onFreeDownload={() => downloadRef.current?.click()} />
        </div>
      ) : null}
    </section>
  );
}
